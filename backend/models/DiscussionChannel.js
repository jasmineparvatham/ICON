const mongoose = require('mongoose');

const DiscussionChannelSchema = new mongoose.Schema({
  title: {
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
  allowedRoles: [{
    type: String,
    enum: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer']
  }],
  canSendRoles: [{
    type: String,
    enum: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer']
  }],
  visibility: {
    type: String,
    enum: ['Public', 'Private'],
    default: 'Public' // Public relative to the project members
  }
}, { timestamps: true });

module.exports = mongoose.model('DiscussionChannel', DiscussionChannelSchema);
