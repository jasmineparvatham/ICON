const Workspace = require('../models/Workspace');
const Project = require('../models/Project');
const Activity = require('../models/Activity');
const fs = require('fs');
const path = require('path');

const getWorkspaceByProjectId = async (req, res) => {
  try {
    let workspace = await Workspace.findOne({ project: req.params.projectId })
      .populate({ 
        path: 'project', 
        populate: [
          { path: 'creator', select: '-password' },
          { path: 'team' },
          { path: 'members.user', select: '-password' }
        ] 
      })
      .populate('notes.createdBy', 'username name profilePicture')
      .populate('resources.uploadedBy', 'username name profilePicture');

    if (!workspace) {
      workspace = await Workspace.create({
        project: req.params.projectId,
        notes: [],
        resources: []
      });
      await Project.findByIdAndUpdate(req.params.projectId, { workspace: workspace._id });
      
      workspace = await Workspace.findById(workspace._id)
        .populate({ 
          path: 'project', 
          populate: [
            { path: 'creator', select: '-password' },
            { path: 'team' },
            { path: 'members.user', select: '-password' }
          ] 
        })
        .populate('notes.createdBy', 'username name profilePicture')
        .populate('resources.uploadedBy', 'username name profilePicture');
    }
    
    let workspaceObj = workspace.toObject();
    
    // Dynamically calculate size for legacy resources from disk
    if (workspaceObj.resources && workspaceObj.resources.length > 0) {
      workspaceObj.resources = workspaceObj.resources.map(res => {
        let size = 0;
        try {
          if (res.url && res.url.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, '..', res.url);
            if (fs.existsSync(filePath)) {
              size = fs.statSync(filePath).size;
            }
          }
        } catch (e) {
          // Ignore
        }
        return { ...res, size };
      });
    }
    
    res.json(workspaceObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addNote = async (req, res) => {
  const { title, content } = req.body;
  try {
    const workspace = await Workspace.findOne({ project: req.params.projectId });
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    workspace.notes.push({
      title,
      content,
      createdBy: req.user._id
    });

    await workspace.save();

    await Activity.create({
      project: req.params.projectId,
      user: req.user._id,
      action: 'created documentation',
      metadata: { title }
    });

    res.json(workspace.notes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateNote = async (req, res) => {
  const { noteId, title, content } = req.body;
  try {
    const workspace = await Workspace.findOne({ project: req.params.projectId });
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    const note = workspace.notes.id(noteId);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    note.title = title || note.title;
    note.content = content || note.content;
    note.updatedAt = Date.now();

    await workspace.save();

    await Activity.create({
      project: req.params.projectId,
      user: req.user._id,
      action: 'updated documentation',
      metadata: { title: note.title }
    });

    res.json(workspace.notes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addResource = async (req, res) => {
  // Assuming a file upload middleware handled the upload and placed the URL in req.body.url
  const { name, url, type } = req.body;
  try {
    const workspace = await Workspace.findOne({ project: req.params.projectId });
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    workspace.resources.push({
      name,
      url,
      type,
      uploadedBy: req.user._id
    });

    await workspace.save();

    await Activity.create({
      project: req.params.projectId,
      user: req.user._id,
      action: 'uploaded file',
      metadata: { name }
    });

    res.json(workspace.resources);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getWorkspaceByProjectId, addNote, updateNote, addResource };
