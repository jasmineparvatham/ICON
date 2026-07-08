const express = require('express');
const router = express.Router();
const { toggleReaction, removeReaction, getReplies, addReply } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.post('/:messageId/reaction', protect, toggleReaction);
router.delete('/:messageId/reaction/:emoji', protect, removeReaction);
router.get('/:messageId/replies', protect, getReplies);
router.post('/:messageId/replies', protect, addReply);

module.exports = router;
