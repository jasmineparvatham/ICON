const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  chatId: {
    type: mongoose.Schema.Types.ObjectId, // Could be Project ID or a direct Chat ID
    required: true,
    refPath: 'chatModel'
  },
  chatModel: {
    type: String,
    required: true,
    enum: ['Project', 'User', 'ChatChannel']
  },
  chatChannel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatChannel',
    default: null
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  readBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reactions: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    emoji: String
  }],
  parentMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);
