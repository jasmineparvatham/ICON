const ChatChannel = require('../models/ChatChannel');
const DiscussionChannel = require('../models/DiscussionChannel');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const { hasPermission, PERMISSIONS, canAccessChannel } = require('../utils/permissions');

// ---------------- Chat Channels ---------------- //

const getChatChannels = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const channels = await ChatChannel.find({ project: projectId }).populate('createdBy', 'name username');
    
    // Filter out channels the user is not allowed to view
    const accessibleChannels = channels.filter(channel => canAccessChannel(req.user, project, channel));
    
    res.json(accessibleChannels);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createChatChannel = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    
    // Permission check: Only Owner/Admin/Lead
    if (!hasPermission(req.user, project, PERMISSIONS.MANAGE_TASKS)) { 
      // Using MANAGE_TASKS as a proxy for Lead/Admin/Owner, but let's be explicit
      const member = project.members.find(m => m.user.toString() === req.user._id.toString());
      const isOwner = project.creator.toString() === req.user._id.toString();
      const role = isOwner ? 'Owner' : (member ? member.role : null);
      if (!['Owner', 'Admin', 'Lead'].includes(role)) {
        return res.status(403).json({ message: 'Not authorized to create channels' });
      }
    }

    const { name, description, channelType, allowedRoles, canSendRoles } = req.body;

    const channel = await ChatChannel.create({
      name,
      description,
      project: projectId,
      createdBy: req.user._id,
      channelType: channelType || 'Text',
      allowedRoles: allowedRoles || ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'],
      canSendRoles: canSendRoles || ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer']
    });

    // Activity
    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: `created Chat Channel: ${name}`
    });

    res.status(201).json(channel);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateChatChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await ChatChannel.findById(id).populate('project');
    if (!channel) return res.status(404).json({ message: 'Channel not found' });

    const project = channel.project;
    const member = project.members.find(m => m.user.toString() === req.user._id.toString());
    const isOwner = project.creator.toString() === req.user._id.toString();
    const role = isOwner ? 'Owner' : (member ? member.role : null);
    
    if (!['Owner', 'Admin'].includes(role)) {
      return res.status(403).json({ message: 'Not authorized to update channels' });
    }

    const updatedChannel = await ChatChannel.findByIdAndUpdate(id, req.body, { new: true });
    res.json(updatedChannel);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteChatChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await ChatChannel.findById(id).populate('project');
    if (!channel) return res.status(404).json({ message: 'Channel not found' });

    const project = channel.project;
    const member = project.members.find(m => m.user.toString() === req.user._id.toString());
    const isOwner = project.creator.toString() === req.user._id.toString();
    const role = isOwner ? 'Owner' : (member ? member.role : null);
    
    if (!['Owner', 'Admin'].includes(role)) {
      return res.status(403).json({ message: 'Not authorized to delete channels' });
    }

    if (channel.name === 'General Chat') {
      return res.status(400).json({ message: 'Cannot delete default General Chat channel' });
    }

    await ChatChannel.findByIdAndDelete(id);
    res.json({ message: 'Channel deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ---------------- Discussion Channels ---------------- //

const getDiscussionChannels = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const channels = await DiscussionChannel.find({ project: projectId }).populate('createdBy', 'name username');
    
    const accessibleChannels = channels.filter(channel => canAccessChannel(req.user, project, channel));
    
    res.json(accessibleChannels);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createDiscussionChannel = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    
    const member = project.members.find(m => m.user.toString() === req.user._id.toString());
    const isOwner = project.creator.toString() === req.user._id.toString();
    const role = isOwner ? 'Owner' : (member ? member.role : null);
    if (!['Owner', 'Admin', 'Lead'].includes(role)) {
      return res.status(403).json({ message: 'Not authorized to create channels' });
    }

    const { title, description, allowedRoles, canSendRoles, visibility } = req.body;

    const channel = await DiscussionChannel.create({
      title,
      description,
      project: projectId,
      createdBy: req.user._id,
      allowedRoles: allowedRoles || ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'],
      canSendRoles: canSendRoles || ['Owner', 'Admin', 'Lead', 'Editor', 'Member'],
      visibility: visibility || 'Public'
    });

    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: `created Discussion Space: ${title}`
    });

    res.status(201).json(channel);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateDiscussionChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await DiscussionChannel.findById(id).populate('project');
    if (!channel) return res.status(404).json({ message: 'Channel not found' });

    const project = channel.project;
    const member = project.members.find(m => m.user.toString() === req.user._id.toString());
    const isOwner = project.creator.toString() === req.user._id.toString();
    const role = isOwner ? 'Owner' : (member ? member.role : null);
    
    if (!['Owner', 'Admin'].includes(role)) {
      return res.status(403).json({ message: 'Not authorized to update channels' });
    }

    const updatedChannel = await DiscussionChannel.findByIdAndUpdate(id, req.body, { new: true });
    res.json(updatedChannel);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteDiscussionChannel = async (req, res) => {
  try {
    const { id } = req.params;
    const channel = await DiscussionChannel.findById(id).populate('project');
    if (!channel) return res.status(404).json({ message: 'Channel not found' });

    const project = channel.project;
    const member = project.members.find(m => m.user.toString() === req.user._id.toString());
    const isOwner = project.creator.toString() === req.user._id.toString();
    const role = isOwner ? 'Owner' : (member ? member.role : null);
    
    if (!['Owner', 'Admin'].includes(role)) {
      return res.status(403).json({ message: 'Not authorized to delete channels' });
    }

    if (channel.title === 'General Discussion') {
      return res.status(400).json({ message: 'Cannot delete default General Discussion channel' });
    }

    await DiscussionChannel.findByIdAndDelete(id);
    res.json({ message: 'Channel deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getChatChannels,
  createChatChannel,
  updateChatChannel,
  deleteChatChannel,
  getDiscussionChannels,
  createDiscussionChannel,
  updateDiscussionChannel,
  deleteDiscussionChannel
};
