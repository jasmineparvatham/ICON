const express = require('express');
const router = express.Router({ mergeParams: true });
const { createFileRecord, getProjectFiles, deleteFile } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// Route path relative to /api/projects/:projectId/files
router.route('/')
  .post(protect, checkRole(['Admin', 'Lead', 'Editor', 'Member']), createFileRecord)
  .get(protect, getProjectFiles);

router.route('/:id')
  .delete(protect, checkRole(['Admin', 'Lead', 'Editor', 'Member']), deleteFile);

module.exports = router;
