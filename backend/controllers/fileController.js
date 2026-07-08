const File = require('../models/File');
const Project = require('../models/Project');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

const createFileRecord = async (req, res) => {
  const { name, originalName, size, type, folder, url } = req.body;
  try {
    const file = await File.create({
      name,
      originalName,
      size,
      type,
      folder: folder || 'Uncategorized',
      url,
      project: req.params.projectId,
      uploadedBy: req.user._id
    });

    await file.populate('uploadedBy', 'username name profilePicture');

    await Activity.create({
      project: req.params.projectId,
      user: req.user._id,
      action: 'uploaded file',
      metadata: { name }
    });

    const project = await Project.findById(req.params.projectId);
    if (project) {
      const notifications = project.members
        .filter(m => m.user.toString() !== req.user._id.toString())
        .map(m => ({
          user: m.user,
          content: `${req.user.name} uploaded a file: ${name}`,
          type: 'File',
          relatedId: file._id
        }));
      
      if (project.creator.toString() !== req.user._id.toString()) {
        notifications.push({
          user: project.creator,
          content: `${req.user.name} uploaded a file: ${name}`,
          type: 'File',
          relatedId: file._id
        });
      }
      
      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    res.status(201).json(file);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectFiles = async (req, res) => {
  try {
    const files = await File.find({ project: req.params.projectId })
      .populate('uploadedBy', 'username name profilePicture')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    await Activity.create({
      project: file.project,
      user: req.user._id,
      action: 'deleted file',
      metadata: { name: file.name }
    });

    await file.deleteOne();
    res.json({ message: 'File removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createFileRecord, getProjectFiles, deleteFile };
