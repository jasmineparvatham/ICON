const express = require('express');
const router = express.Router({ mergeParams: true });
const { createComment, getComments, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

router.route('/')
  .post(protect, checkRole(['Admin', 'Owner', 'Lead', 'Editor', 'Member']), createComment)
  .get(protect, getComments);

router.route('/:id')
  .delete(protect, deleteComment);

module.exports = router;
