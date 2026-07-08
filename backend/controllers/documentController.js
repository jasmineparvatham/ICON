const Document = require('../models/Document');
const Project = require('../models/Project');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

const createDocument = async (req, res) => {
  const { title, content, visibility } = req.body;
  try {
    const document = await Document.create({
      title,
      content,
      project: req.params.projectId,
      createdBy: req.user._id,
      visibility: visibility || 'Private'
    });

    await document.populate('createdBy', 'username name profilePicture');

    await Activity.create({
      project: req.params.projectId,
      user: req.user._id,
      action: 'created documentation',
      metadata: { title }
    });

    // Notify all members
    const project = await Project.findById(req.params.projectId);
    if (project) {
      const notifications = project.members
        .filter(m => m.user.toString() !== req.user._id.toString())
        .map(m => ({
          user: m.user,
          content: `${req.user.name} created a new document: ${title}`,
          type: 'Document',
          relatedId: document._id
        }));
      
      if (project.creator.toString() !== req.user._id.toString()) {
        notifications.push({
          user: project.creator,
          content: `${req.user.name} created a new document: ${title}`,
          type: 'Document',
          relatedId: document._id
        });
      }
      
      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ project: req.params.projectId })
      .populate('createdBy', 'username name profilePicture')
      .populate('updatedBy', 'username name profilePicture')
      .sort({ updatedAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('createdBy', 'username name profilePicture')
      .populate('updatedBy', 'username name profilePicture');

    if (!document) return res.status(404).json({ message: 'Document not found' });
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateDocument = async (req, res) => {
  const { title, content, visibility } = req.body;
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    document.title = title || document.title;
    document.content = content !== undefined ? content : document.content;
    if (visibility) document.visibility = visibility;
    document.updatedBy = req.user._id;

    await document.save();
    await document.populate('updatedBy', 'username name profilePicture');
    await document.populate('createdBy', 'username name profilePicture');

    await Activity.create({
      project: document.project,
      user: req.user._id,
      action: 'updated documentation',
      metadata: { title: document.title }
    });

    res.json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    await Activity.create({
      project: document.project,
      user: req.user._id,
      action: 'deleted documentation',
      metadata: { title: document.title }
    });

    await document.deleteOne();
    res.json({ message: 'Document removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createDocument, getProjectDocuments, getDocumentById, updateDocument, deleteDocument };
