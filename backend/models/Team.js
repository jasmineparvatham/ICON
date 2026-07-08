const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
  teamName: {
    type: String,
    required: true,
    trim: true
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  logo: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true
  },
  college: {
    type: String,
    default: ''
  },
  domain: {
    type: String,
    default: ''
  },
  skillsRequired: [{
    type: String
  }],
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['Owner', 'Admin', 'Member'],
      default: 'Member'
    }
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  }],
  visibility: {
    type: String,
    enum: ['Public', 'Private'],
    default: 'Public'
  }
}, { timestamps: true });

module.exports = mongoose.model('Team', TeamSchema);
