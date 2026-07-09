const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiverUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  receiverProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  receiverTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  type: {
    type: String,
    enum: ['Invite', 'Collab', 'Join', 'TeamInvite'],
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Rejected'],
    default: 'Pending'
  },
  message: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['Admin', 'Lead', 'Editor', 'Member', 'Viewer'],
    default: 'Member'
  }
}, { timestamps: true });

module.exports = mongoose.model('Request', RequestSchema);
