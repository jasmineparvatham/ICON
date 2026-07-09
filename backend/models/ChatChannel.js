const mongoose = require('mongoose');

const ChatChannelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  channelType: {
    type: String,
    default: 'Text',
    enum: ['Text', 'Announcement']
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  allowedRoles: [{
    type: String,
    enum: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer']
  }],
  canSendRoles: [{
    type: String,
    enum: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer']
  }]
}, { timestamps: true });

module.exports = mongoose.model('ChatChannel', ChatChannelSchema);
