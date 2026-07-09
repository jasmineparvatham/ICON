const express = require('express');
const router = express.Router({ mergeParams: true }); // Access params from parent route
const { getWorkspaceByProjectId, addNote, updateNote, addResource } = require('../controllers/workspaceController');
const { protect } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

// Route path relative to /api/projects/:projectId/workspace
router.route('/')
  .get(protect, getWorkspaceByProjectId);

router.route('/notes')
  .post(protect, checkPermission('EDIT_DOCUMENT'), addNote)
  .put(protect, checkPermission('EDIT_DOCUMENT'), updateNote);

router.route('/resources')
  .post(protect, checkPermission('EDIT_FILES'), addResource);

module.exports = router;
