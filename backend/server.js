const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const workspaceRoutes = require('./routes/workspaceRoutes');
const userRoutes = require('./routes/userRoutes');
const teamRoutes = require('./routes/teamRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const requestRoutes = require('./routes/requestRoutes');
const taskRoutes = require('./routes/taskRoutes');
const searchRoutes = require('./routes/searchRoutes');
const messageRoutes = require('./routes/messageRoutes');
const dataTableRoutes = require('./routes/dataTableRoutes');
const channelRoutes = require('./routes/channelRoutes');
const path = require('path');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Attach io to app for use in controllers
app.set('io', io);

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects/:projectId/workspace', workspaceRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/tables', dataTableRoutes);
app.use('/api', channelRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.send('ICON API is running...');
});

const Message = require('./models/Message');

// Socket.io setup
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_channel', async ({ projectId, channelId }) => {
    const room = `${projectId}_${channelId}`;
    socket.join(room);
    console.log(`User joined channel room: ${room}`);
    
    try {
      const messages = await Message.find({ chatChannel: channelId, chatModel: 'ChatChannel' })
        .populate('sender', 'username name profilePicture')
        .populate('reactions.user', 'username name')
        .populate({
          path: 'parentMessage',
          populate: { path: 'sender', select: 'username name' }
        })
        .sort({ createdAt: 1 });
      
      const formattedMessages = messages.map(msg => ({
        _id: msg._id,
        projectId: msg.chatId,
        channelId: msg.chatChannel,
        sender: msg.sender.username,
        senderAvatar: msg.sender.profilePicture,
        content: msg.content,
        timestamp: msg.createdAt,
        reactions: msg.reactions,
        parentMessage: msg.parentMessage ? {
          _id: msg.parentMessage._id,
          content: msg.parentMessage.content,
          sender: msg.parentMessage.sender?.username
        } : null
      }));
      
      socket.emit('load_messages', formattedMessages);
    } catch (error) {
      console.error('Error fetching channel messages:', error);
    }
  });

  socket.on('leave_channel', ({ projectId, channelId }) => {
    const room = `${projectId}_${channelId}`;
    socket.leave(room);
    console.log(`User left channel room: ${room}`);
  });

  socket.on('send_message', async (data) => {
    try {
      console.log('Received send_message:', data);
      const User = require('./models/User');
      const Project = require('./models/Project');
      const ChatChannel = require('./models/ChatChannel');
      const { canSendInChannel, canAccessChannel } = require('./utils/permissions');

      const user = await User.findOne({ username: data.sender });
      
      if (user) {
        const isChannel = !!data.channelId;
        const room = isChannel ? `${data.projectId}_${data.channelId}` : data.projectId;

        // Perform RBAC Checks
        if (isChannel) {
          const project = await Project.findById(data.projectId);
          const channel = await ChatChannel.findById(data.channelId);
          if (!project || !channel) return;
          
          if (!canAccessChannel(user, project, channel)) {
            return socket.emit('error_message', { message: 'Channel access denied' });
          }
          if (!canSendInChannel(user, project, channel)) {
            return socket.emit('error_message', { message: 'You do not have permission to send messages in this channel' });
          }
        }

        const message = await Message.create({
          chatId: isChannel ? data.channelId : data.projectId,
          chatModel: isChannel ? 'ChatChannel' : 'Project',
          chatChannel: isChannel ? data.channelId : null,
          sender: user._id,
          content: data.content,
          parentMessage: data.parentMessage || null
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'username name profilePicture')
          .populate('reactions.user', 'username name')
          .populate({
            path: 'parentMessage',
            populate: { path: 'sender', select: 'username name' }
          });
          
        const formattedMessage = {
          _id: populatedMessage._id,
          projectId: data.projectId,
          channelId: data.channelId,
          sender: populatedMessage.sender.username,
          senderAvatar: populatedMessage.sender.profilePicture,
          content: populatedMessage.content,
          timestamp: populatedMessage.createdAt,
          reactions: populatedMessage.reactions,
          parentMessage: populatedMessage.parentMessage ? {
            _id: populatedMessage.parentMessage._id,
            content: populatedMessage.parentMessage.content,
            sender: populatedMessage.parentMessage.sender?.username
          } : null
        };

        const mentionRegex = /@(\w+)/g;
        let match;
        const mentionedUsernames = [];
        while ((match = mentionRegex.exec(data.content)) !== null) {
          mentionedUsernames.push(match[1]);
        }

        if (mentionedUsernames.length > 0) {
          const mentionedUsers = await User.find({ username: { $in: mentionedUsernames } });
          const Notification = require('./models/Notification');
          const notifications = mentionedUsers.map(u => ({
            user: u._id,
            content: `${user.name} mentioned you in chat`,
            type: 'Mention',
            relatedId: data.projectId
          }));
          if (notifications.length > 0) {
            await Notification.insertMany(notifications);
          }
        }
        
        io.to(room).emit('receive_message', formattedMessage);
      }
    } catch (error) {
      console.error('Error saving message:', error);
    }
  });

  // Event to trigger workspace refresh for notes and files
  socket.on('trigger_workspace_refresh', (projectId) => {
    // Broadcast to everyone else in the room
    socket.to(projectId).emit('refresh_workspace');
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
