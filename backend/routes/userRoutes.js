const express = require('express');
const router = express.Router();
const { searchUsers, getUserById, pinProject, unpinProject } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, searchUsers);
router.route('/:id').get(protect, getUserById);

router.post('/pin/:projectId', protect, pinProject);
router.delete('/pin/:projectId', protect, unpinProject);

module.exports = router;
