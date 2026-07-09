const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getChatChannels,
  createChatChannel,
  updateChatChannel,
  deleteChatChannel,
  getDiscussionChannels,
  createDiscussionChannel,
  updateDiscussionChannel,
  deleteDiscussionChannel
} = require('../controllers/channelController');

// Chat Channels
router.route('/projects/:projectId/chat-channels')
  .get(protect, getChatChannels)
  .post(protect, createChatChannel);

router.route('/chat-channels/:id')
  .put(protect, updateChatChannel)
  .delete(protect, deleteChatChannel);

// Discussion Channels
router.route('/projects/:projectId/discussion-channels')
  .get(protect, getDiscussionChannels)
  .post(protect, createDiscussionChannel);

router.route('/discussion-channels/:id')
  .put(protect, updateDiscussionChannel)
  .delete(protect, deleteDiscussionChannel);

module.exports = router;
