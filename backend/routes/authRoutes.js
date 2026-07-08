const express = require('express');
const router = express.Router();
const { registerUser, loginUser, logoutUser, refreshAccessToken, getUserProfile, updateUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', protect, logoutUser);
router.get('/refresh', refreshAccessToken);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);

module.exports = router;
