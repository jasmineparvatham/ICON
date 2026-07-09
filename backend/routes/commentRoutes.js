const express = require('express');
const router = express.Router({ mergeParams: true });
const { createComment, getComments, deleteComment, toggleReaction, removeReaction, getReplies, addReply } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

router.route('/')
  .post(protect, checkPermission('COMMENT'), createComment)
  .get(protect, getComments);

router.route('/:id')
  .delete(protect, deleteComment);

router.post('/:id/reaction', protect, toggleReaction);
router.delete('/:id/reaction/:emoji', protect, removeReaction);
router.get('/:id/replies', protect, getReplies);
router.post('/:id/replies', protect, addReply);

module.exports = router;
