const Team = require('../models/Team');
const User = require('../models/User');
const Request = require('../models/Request');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

const createTeam = async (req, res) => {
  try {
    const { teamName, username, description, college, domain, visibility, skillsRequired, logo } = req.body;

    // Check username availability
    const existing = await Team.findOne({ username: username.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Team username is already taken' });
    }

    const team = await Team.create({
      teamName,
      username: username.toLowerCase(),
      description,
      college,
      domain,
      visibility,
      skillsRequired: skillsRequired || [],
      logo,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'Owner' }]
    });

    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create team', error: error.message });
  }
};

const getMyTeams = async (req, res) => {
  try {
    const teams = await Team.find({ 'members.user': req.user._id })
      .populate('members.user', 'name username profilePicture')
      .populate('projects');
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getTeamByUsername = async (req, res) => {
  try {
    const team = await Team.findOne({ username: req.params.username.toLowerCase() })
      .populate('owner', 'name username profilePicture')
      .populate('members.user', 'name username profilePicture domain')
      .populate('projects');
      
    if (!team) return res.status(404).json({ message: 'Team not found' });
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const searchTeams = async (req, res) => {
  try {
    const escapedQuery = req.query.search ? req.query.search.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&') : '';
    const searchRegex = new RegExp('\\b' + escapedQuery, 'i');

    const keyword = req.query.search ? {
      $and: [
        { visibility: 'Public' },
        {
          $or: [
            { teamName: { $regex: searchRegex } },
            { username: { $regex: searchRegex } },
            { domain: { $regex: searchRegex } },
            { description: { $regex: searchRegex } }
          ]
        }
      ]
    } : { visibility: 'Public' };

    const teams = await Team.find(keyword).select('-members'); // exclude members for quick search
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update team', error: error.message });
  }
};

const deleteTeam = async (req, res) => {
  try {
    await Team.findByIdAndDelete(req.params.id);
    // Note: In a full system, you would also delete/reassign associated projects.
    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete team', error: error.message });
  }
};

const inviteMember = async (req, res) => {
  try {
    const { username, message, role } = req.body;
    const targetUser = await User.findOne({ username: username.toLowerCase() });
    
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    // Check if already member
    const isMember = req.team.members.find(m => m.user.toString() === targetUser._id.toString());
    if (isMember) return res.status(400).json({ message: 'User is already a team member' });

    // Check if request already pending
    const existingReq = await Request.findOne({
      sender: req.user._id,
      receiverUser: targetUser._id,
      receiverTeam: req.team._id,
      status: 'Pending',
      type: 'TeamInvite'
    });

    if (existingReq) return res.status(400).json({ message: 'Invitation already sent' });

    const invite = await Request.create({
      sender: req.user._id,
      receiverUser: targetUser._id,
      receiverTeam: req.team._id,
      type: 'TeamInvite',
      message: message || `Invited you to join team ${req.team.teamName}`,
      role: role || 'Member'
    });

    res.status(201).json(invite);
  } catch (error) {
    res.status(500).json({ message: 'Failed to send invite', error: error.message });
  }
};

const respondToInvite = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action } = req.body; // 'Accept' or 'Reject'

    const invite = await Request.findById(requestId).populate('receiverTeam');
    if (!invite || invite.type !== 'TeamInvite') {
      return res.status(404).json({ message: 'Invite not found' });
    }

    if (invite.receiverUser.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to respond to this invite' });
    }

    invite.status = action === 'Accept' ? 'Accepted' : 'Rejected';
    await invite.save();

    if (action === 'Accept') {
      const team = await Team.findById(invite.receiverTeam._id);
      if (!team.members.find(m => m.user.toString() === req.user._id.toString())) {
        team.members.push({ user: req.user._id, role: invite.role || 'Member' });
        await team.save();
      }
    }

    res.json({ message: `Invite ${action.toLowerCase()}ed` });
  } catch (error) {
    res.status(500).json({ message: 'Failed to respond to invite', error: error.message });
  }
};

const createTeamProject = async (req, res) => {
  try {
    const { name, description, motto, domain, tags, isPublic } = req.body;

    const projectMembers = req.team.members.map(m => {
      let projectRole = 'Member';
      if (m.role === 'Owner' || m.role === 'Admin') projectRole = 'Admin';
      return { user: m.user, role: projectRole };
    });

    const project = await Project.create({
      name,
      description,
      motto,
      domain,
      tags,
      isPublic,
      creator: req.team.owner, // Team Owner becomes Project Owner
      team: req.team._id,
      members: projectMembers
    });

    const Workspace = require('../models/Workspace');
    const workspace = await Workspace.create({
      project: project._id,
      notes: [],
      resources: []
    });

    project.workspace = workspace._id;
    await project.save();

    // Add project to team's projects array
    req.team.projects.push(project._id);
    await req.team.save();

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create team project', error: error.message });
  }
};

const requestToJoinTeam = async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  try {
    const team = await Team.findById(id);
    if (!team) return res.status(404).json({ message: 'Team not found' });

    if (team.visibility !== 'Public') {
      return res.status(403).json({ message: 'Cannot request to join a private team' });
    }

    const isMember = team.members.some(m => m.user.toString() === req.user._id.toString());
    if (isMember) {
      return res.status(400).json({ message: 'You are already a member of this team' });
    }

    const existingRequest = await Request.findOne({
      sender: req.user._id,
      receiverTeam: team._id,
      type: 'Join',
      status: 'Pending'
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'Request already sent' });
    }

    const request = new Request({
      sender: req.user._id,
      receiverUser: team.owner, // Notification goes to owner
      receiverTeam: team._id,
      type: 'Join',
      message
    });

    await request.save();
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getTeamInsights = async (req, res) => {
  try {
    const team = await Team.findOne({ username: req.params.username.toLowerCase() });
    if (!team) return res.status(404).json({ message: 'Team not found' });

    // Active projects (projects that exist)
    const activeProjects = await Project.countDocuments({ team: team._id });
    
    // Tasks completed
    const projects = await Project.find({ team: team._id }).select('_id');
    const projectIds = projects.map(p => p._id);
    
    const completedTasks = await Task.countDocuments({ project: { $in: projectIds }, status: 'Completed' });
    const totalTasks = await Task.countDocuments({ project: { $in: projectIds } });

    // Leaderboard logic: count tasks completed by each user
    const completedTasksList = await Task.find({ project: { $in: projectIds }, status: 'Completed' }).populate('assignedTo', 'username name profilePicture');
    const leaderboardMap = {};
    
    completedTasksList.forEach(task => {
      if (task.assignedTo) {
        const userId = task.assignedTo._id.toString();
        if (!leaderboardMap[userId]) {
          leaderboardMap[userId] = {
            user: task.assignedTo,
            completedCount: 0
          };
        }
        leaderboardMap[userId].completedCount++;
      }
    });

    const leaderboard = Object.values(leaderboardMap).sort((a, b) => b.completedCount - a.completedCount).slice(0, 5);

    res.json({
      activeProjects,
      totalProjects: team.projects.length,
      completedTasks,
      totalTasks,
      leaderboard
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createTeam, getMyTeams, getTeamByUsername, searchTeams,
  updateTeam, deleteTeam, inviteMember, respondToInvite, createTeamProject, requestToJoinTeam, getTeamInsights
};
