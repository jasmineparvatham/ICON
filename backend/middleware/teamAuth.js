const Team = require('../models/Team');

const isTeamAdmin = async (req, res, next) => {
  try {
    const teamId = req.params.teamId || req.params.id; // Support both route styles
    const team = await Team.findById(teamId);
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    const member = team.members.find(m => m.user.toString() === req.user._id.toString());
    
    if (!member || (member.role !== 'Owner' && member.role !== 'Admin')) {
      return res.status(403).json({ message: 'Not authorized as a Team Admin' });
    }

    // Attach team to req object for downstream controllers to avoid re-fetching
    req.team = team;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error authorizing team admin', error: error.message });
  }
};

const isTeamOwner = async (req, res, next) => {
  try {
    const teamId = req.params.teamId || req.params.id;
    const team = await Team.findById(teamId);
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    if (team.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized as Team Owner' });
    }

    req.team = team;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error authorizing team owner', error: error.message });
  }
};

module.exports = { isTeamAdmin, isTeamOwner };
