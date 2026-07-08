const mongoose = require('mongoose');

const DataTableSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  columns: [{
    name: String,
    type: { type: String, default: 'text' }
  }],
  rows: [{ type: mongoose.Schema.Types.Mixed }],
  visibility: { type: String, enum: ['Public', 'Private'], default: 'Public' }
}, { timestamps: true });

module.exports = mongoose.model('DataTable', DataTableSchema);
