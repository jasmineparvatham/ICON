const Project = require('../models/Project');
const Task = require('../models/Task');
const Document = require('../models/Document');
const File = require('../models/File');
const Workspace = require('../models/Workspace');
const Activity = require('../models/Activity');
const DataTable = require('../models/DataTable');

const createProject = async (req, res) => {
  const { name, description, motto, domain, tags, isPublic } = req.body;

  try {
    const project = await Project.create({
      name,
      description,
      motto,
      domain,
      tags,
      isPublic,
      creator: req.user._id,
      members: [{ user: req.user._id, role: 'Admin' }]
    });

    // Auto-create workspace
    const workspace = await Workspace.create({
      project: project._id,
      notes: [],
      resources: []
    });

    project.workspace = workspace._id;
    await project.save();

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const { discover, user } = req.query;
    let query = {};
    if (user) {
      query = { isPublic: true, creator: user };
    } else if (discover === 'true') {
      query = { isPublic: true };
    } else {
      query = {
        $or: [
          { creator: req.user._id },
          { 'members.user': req.user._id }
        ]
      };
    }

    const projects = await Project.find(query)
      .populate('creator', 'username name profilePicture')
      .populate('members.user', 'name username profilePicture')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('creator', 'username name profilePicture')
      .populate('members.user', 'username name profilePicture')
      .populate('workspace');

    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Check visibility
    const isMember = project.creator.toString() === req.user._id.toString() || project.members.some(m => m.user._id.toString() === req.user._id.toString());
    if (!project.isPublic && !isMember) {
      return res.status(403).json({ message: 'Private project' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.name = req.body.name || project.name;
    project.description = req.body.description || project.description;
    project.motto = req.body.motto || project.motto;
    project.domain = req.body.domain || project.domain;
    project.tags = req.body.tags || project.tags;
    project.isPublic = req.body.isPublic !== undefined ? req.body.isPublic : project.isPublic;

    const updatedProject = await project.save();
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addMember = async (req, res) => {
  const { userId, role } = req.body;
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const alreadyMember = project.members.find(m => m.user.toString() === userId);
    if (alreadyMember) {
      return res.status(400).json({ message: 'User already a member' });
    }

    project.members.push({ user: userId, role: role || 'Member' });
    await project.save();

    res.json(project.members);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateMemberRole = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const { role } = req.body;
    
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    const member = project.members.find(m => m.user.toString() === memberId);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    
    member.role = role;
    await project.save();

    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: `changed a member's role to ${role}`
    });

    const Notification = require('../models/Notification');
    await Notification.create({
      user: memberId,
      content: `${req.user.name} changed your role to ${role} in ${project.name}`,
      type: 'System',
      relatedId: project._id
    });

    res.json(project.members);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.members = project.members.filter(m => m.user.toString() !== memberId);
    await project.save();

    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: `removed a member from the project`
    });

    const Notification = require('../models/Notification');
    await Notification.create({
      user: memberId,
      content: `${req.user.name} removed you from ${project.name}`,
      type: 'System',
      relatedId: project._id
    });

    res.json(project.members);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Only allow Creator to delete
    if (project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the project creator can delete it' });
    }

    // Delete associated workspace
    const Workspace = require('../models/Workspace');
    await Workspace.findOneAndDelete({ project: project._id });

    // If part of a team, remove from team's projects array
    if (project.team) {
      const Team = require('../models/Team');
      await Team.findByIdAndUpdate(project.team, {
        $pull: { projects: project._id }
      });
    }

    await Project.findByIdAndDelete(req.params.projectId);
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ project: req.params.projectId })
      .populate('user', 'name username profilePicture')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectOverview = async (req, res) => {
  try {
    const projectId = req.params.projectId;
    const totalTasks = await Task.countDocuments({ project: projectId });
    const completedTasks = await Task.countDocuments({ project: projectId, status: 'Completed' });
    const documentCount = await Document.countDocuments({ project: projectId });
    const fileCount = await File.countDocuments({ project: projectId });
    const tableCount = await DataTable.countDocuments({ project: projectId });
    const memberCount = await Project.findById(projectId).then(p => p.members.length);

    res.json({
      totalTasks,
      completedTasks,
      documentCount,
      fileCount,
      tableCount,
      memberCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createProject, getProjects, getProjectById, updateProject, addMember, updateMemberRole, removeMember, deleteProject, getProjectActivities, getProjectOverview };
