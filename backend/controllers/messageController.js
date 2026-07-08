const Message = require('../models/Message');

// @route   POST /api/messages/:messageId/reaction
// @desc    Add or toggle reaction on a message
// @access  Private
const toggleReaction = async (req, res) => {
  try {
    const { emoji } = req.body;
    if (!emoji) return res.status(400).json({ message: 'Emoji is required' });

    const message = await Message.findById(req.params.messageId);
    if (!message) return res.status(404).json({ message: 'Message not found' });

    const existingReactionIndex = message.reactions.findIndex(
      (r) => r.user.toString() === req.user._id.toString() && r.emoji === emoji
    );

    if (existingReactionIndex > -1) {
      // Remove reaction if it already exists (toggle off)
      message.reactions.splice(existingReactionIndex, 1);
    } else {
      // Add reaction
      message.reactions.push({ user: req.user._id, emoji });
    }

    await message.save();

    // Populate reactions users for frontend
    await message.populate('reactions.user', 'username name profilePicture');

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(message.chatId.toString()).emit('message_updated', {
        messageId: message._id,
        reactions: message.reactions
      });
    }

    res.json(message.reactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   DELETE /api/messages/:messageId/reaction/:emoji
// @desc    Remove reaction
// @access  Private
const removeReaction = async (req, res) => {
  try {
    const { emoji } = req.params;
    const message = await Message.findById(req.params.messageId);
    
    if (!message) return res.status(404).json({ message: 'Message not found' });

    message.reactions = message.reactions.filter(
      (r) => !(r.user.toString() === req.user._id.toString() && r.emoji === emoji)
    );

    await message.save();
    await message.populate('reactions.user', 'username name profilePicture');

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(message.chatId.toString()).emit('message_updated', {
        messageId: message._id,
        reactions: message.reactions
      });
    }

    res.json(message.reactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/messages/:messageId/replies
// @desc    Get all replies to a specific message
// @access  Private
const getReplies = async (req, res) => {
  try {
    const replies = await Message.find({ parentMessage: req.params.messageId })
      .populate('sender', 'username name profilePicture')
      .populate('reactions.user', 'username name profilePicture')
      .sort({ createdAt: 1 });
    
    res.json(replies);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   POST /api/messages/:messageId/replies
// @desc    Add a reply to a message
// @access  Private
const addReply = async (req, res) => {
  try {
    const parentMessage = await Message.findById(req.params.messageId);
    if (!parentMessage) return res.status(404).json({ message: 'Parent message not found' });

    const reply = await Message.create({
      chatId: parentMessage.chatId,
      chatModel: parentMessage.chatModel,
      sender: req.user._id,
      content: req.body.content,
      parentMessage: parentMessage._id
    });

    await reply.populate('sender', 'username name profilePicture');

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(parentMessage.chatId.toString()).emit('receive_message', {
        _id: reply._id,
        projectId: reply.chatId,
        sender: reply.sender.username,
        senderAvatar: reply.sender.profilePicture,
        content: reply.content,
        timestamp: reply.createdAt,
        reactions: reply.reactions,
        parentMessage: reply.parentMessage
      });
    }

    res.status(201).json(reply);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  toggleReaction,
  removeReaction,
  getReplies,
  addReply
};
