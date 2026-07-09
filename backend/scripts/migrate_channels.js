require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('../models/Project');
const ChatChannel = require('../models/ChatChannel');
const DiscussionChannel = require('../models/DiscussionChannel');
const Message = require('../models/Message');
const Comment = require('../models/Comment');

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/icon');
    console.log('Connected to Database');

    const projects = await Project.find();
    let projectsMigrated = 0;
    let messagesMigrated = 0;
    let commentsMigrated = 0;

    for (const project of projects) {
      // 1. Check if General Chat already exists
      let generalChat = await ChatChannel.findOne({ project: project._id, name: 'General Chat' });
      if (!generalChat) {
        generalChat = await ChatChannel.create({
          name: 'General Chat',
          description: 'Main communication channel for the project',
          project: project._id,
          createdBy: project.creator,
          channelType: 'Text',
          allowedRoles: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'],
          canSendRoles: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'] // Everyone can send in General by default
        });
        projectsMigrated++;
      }

      // 2. Check if General Discussion already exists
      let generalDiscussion = await DiscussionChannel.findOne({ project: project._id, title: 'General Discussion' });
      if (!generalDiscussion) {
        generalDiscussion = await DiscussionChannel.create({
          title: 'General Discussion',
          description: 'Main discussion space for the project',
          project: project._id,
          createdBy: project.creator,
          allowedRoles: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'],
          visibility: 'Public'
        });
      }

      // 3. Migrate Messages
      // Only migrate messages that are linked to the Project directly
      const messagesToMigrate = await Message.find({ chatId: project._id, chatModel: 'Project' });
      
      for (const msg of messagesToMigrate) {
        msg.chatId = generalChat._id;
        msg.chatModel = 'ChatChannel';
        msg.chatChannel = generalChat._id;
        await msg.save();
        messagesMigrated++;
      }

      // 4. Migrate Comments
      // Only migrate comments that don't already have a discussionChannel
      const commentsToMigrate = await Comment.find({ project: project._id, discussionChannel: null });
      
      for (const cmt of commentsToMigrate) {
        cmt.discussionChannel = generalDiscussion._id;
        await cmt.save();
        commentsMigrated++;
      }
    }

    console.log('\n==================================');
    console.log('Migration completed');
    console.log(`Projects migrated: ${projectsMigrated}`);
    console.log(`Messages migrated: ${messagesMigrated}`);
    console.log(`Comments migrated: ${commentsMigrated}`);
    console.log('==================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();
