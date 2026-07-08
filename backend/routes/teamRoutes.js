const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { isTeamAdmin, isTeamOwner } = require('../middleware/teamAuth');
const { 
  createTeam, getMyTeams, getTeamByUsername, searchTeams,
  updateTeam, deleteTeam, inviteMember, respondToInvite, createTeamProject
} = require('../controllers/teamController');

// Basic CRUD
router.post('/', protect, createTeam);
router.get('/my-teams', protect, getMyTeams);
router.get('/search', protect, searchTeams);
router.get('/:username', protect, getTeamByUsername);

// Protected Team Management
router.put('/:id', protect, isTeamAdmin, updateTeam);
router.delete('/:id', protect, isTeamOwner, deleteTeam);

// Invites & Projects (Admin rights required to initiate)
router.post('/:id/invite', protect, isTeamAdmin, inviteMember);
router.post('/:id/projects', protect, isTeamAdmin, createTeamProject);

// Respond to Invites (The invited user responds)
router.post('/requests/:requestId/respond', protect, respondToInvite);

module.exports = router;
