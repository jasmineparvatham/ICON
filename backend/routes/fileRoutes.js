const express = require('express');
const router = express.Router({ mergeParams: true });
const { createFileRecord, getProjectFiles, deleteFile } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

// Route path relative to /api/projects/:projectId/files
router.route('/')
  .post(protect, checkPermission('EDIT_FILES'), createFileRecord)
  .get(protect, getProjectFiles);

router.route('/:id')
  .delete(protect, checkPermission('DELETE_RESOURCES'), deleteFile);

module.exports = router;
