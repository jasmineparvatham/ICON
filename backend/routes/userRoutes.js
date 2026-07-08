const express = require('express');
const router = express.Router();
const { searchUsers, getUserById, getUserByUsername, pinProject, unpinProject, getUserTaskStats, getUserTasks, getNotifications, markNotificationRead, markAllNotificationsRead } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.route('/me/tasks/stats').get(protect, getUserTaskStats);
router.route('/me/tasks').get(protect, getUserTasks);

router.route('/notifications').get(protect, getNotifications);
router.route('/notifications/read-all').put(protect, markAllNotificationsRead);
router.route('/notifications/:id/read').put(protect, markNotificationRead);

router.route('/').get(protect, searchUsers);
router.route('/profile/:username').get(protect, getUserByUsername);
router.route('/:id').get(protect, getUserById);

router.post('/pin/:projectId', protect, pinProject);
router.delete('/pin/:projectId', protect, unpinProject);

module.exports = router;
