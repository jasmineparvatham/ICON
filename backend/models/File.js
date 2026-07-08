const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  size: {
    type: Number, // In bytes
    required: true
  },
  type: {
    type: String, // Mime type
    required: true
  },
  folder: {
    type: String,
    default: 'Uncategorized',
    trim: true
  },
  url: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('File', FileSchema);
