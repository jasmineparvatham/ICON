const Request = require('../models/Request');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

const getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ receiverUser: req.user._id, status: 'Pending' })
      .populate('sender', 'username name profilePicture')
      .populate('receiverProject', 'name')
      .populate('receiverTeam', 'teamName');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMyOutgoingRequests = async (req, res) => {
  try {
    const requests = await Request.find({ sender: req.user._id, status: 'Pending' });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const sendJoinRequest = async (req, res) => {
  const { projectId, message } = req.body;
  try {
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Ensure not already a member
    const isMember = project.members.some(m => m.user.toString() === req.user._id.toString());
    if (isMember) return res.status(400).json({ message: 'Already a member' });

    const existingRequest = await Request.findOne({
      sender: req.user._id,
      receiverUser: project.creator,
      receiverProject: projectId,
      status: 'Pending'
    });
    if (existingRequest) return res.status(400).json({ message: 'Request already sent' });

    const request = await Request.create({
      sender: req.user._id,
      receiverUser: project.creator, // the admin handles it
      receiverProject: projectId,
      type: 'Join',
      message
    });

    await Notification.create({
      user: project.creator,
      content: `${req.user.name} requested to join ${project.name}`,
      type: 'Invite',
      relatedId: request._id
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const sendInvite = async (req, res) => {
  const { projectId, targetUserId, message, role } = req.body;
  try {
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some(m => m.user.toString() === targetUserId);
    if (isMember) return res.status(400).json({ message: 'User is already a member' });

    const existingRequest = await Request.findOne({
      sender: req.user._id,
      receiverUser: targetUserId,
      receiverProject: projectId,
      status: 'Pending'
    });
    if (existingRequest) return res.status(400).json({ message: 'Invite already sent' });

    const request = await Request.create({
      sender: req.user._id,
      receiverUser: targetUserId,
      receiverProject: projectId,
      type: 'Invite',
      message,
      role: role || 'Member'
    });

    await Notification.create({
      user: targetUserId,
      content: `${req.user.name} invited you to join ${project.name}`,
      type: 'Invite',
      relatedId: request._id
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const sendCollabRequest = async (req, res) => {
  const { targetUserId, message } = req.body;
  try {
    if (targetUserId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot request collaboration with yourself' });
    }

    const existingRequest = await Request.findOne({
      sender: req.user._id,
      receiverUser: targetUserId,
      type: 'Collab',
      status: 'Pending'
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'Collaboration request already pending' });
    }

    const request = new Request({
      sender: req.user._id,
      receiverUser: targetUserId,
      type: 'Collab',
      message
    });

    await request.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const respondToRequest = async (req, res) => {
  const { requestId } = req.params;
  const { action } = req.body; // 'Accept' or 'Reject'

  try {
    const request = await Request.findById(requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.receiverUser.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (action === 'Accept') {
      if (request.type === 'Collab') {
        // Just accept Collab
      } else if (request.type === 'Join' && request.receiverTeam) {
        const Team = require('../models/Team');
        const team = await Team.findById(request.receiverTeam);
        if (!team) return res.status(404).json({ message: 'Team not found' });
        
        const alreadyMember = team.members.some(m => m.user.toString() === request.sender.toString());
        if (!alreadyMember) {
          team.members.push({ user: request.sender, role: 'Member' });
          await team.save();
        }
      } else {
        const Project = require('../models/Project');
        const project = await Project.findById(request.receiverProject);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const newUserId = request.type === 'Invite' ? request.receiverUser : request.sender;
        
        const alreadyMember = project.members.some(m => m.user.toString() === newUserId.toString());
        if (!alreadyMember) {
          const assignedRole = request.type === 'Invite' && request.role ? request.role : 'Member';
          project.members.push({ user: newUserId, role: assignedRole });
          await project.save();
          
          const Activity = require('../models/Activity');
          await Activity.create({
            project: project._id,
            user: newUserId,
            action: `joined project as ${assignedRole}`
          });
        }
      }
      request.status = 'Accepted';
    } else {
      request.status = 'Rejected';
    }

    await request.save();
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getMyRequests,
  getMyOutgoingRequests,
  sendJoinRequest, sendInvite, sendCollabRequest, respondToRequest };
