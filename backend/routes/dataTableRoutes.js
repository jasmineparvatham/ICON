const express = require('express');
const router = express.Router({ mergeParams: true });
const { createTable, getTables, getTable, updateTable, deleteTable, exportTable } = require('../controllers/dataTableController');
const { protect } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

// Base route: /api/projects/:projectId/tables (when merged) or /api/tables

// If route has projectId (mounted via projectRoutes):
router.route('/')
  .post(protect, checkPermission('EDIT_PROJECT'), createTable)
  .get(protect, getTables);

// If route has only table ID (mounted directly):
router.route('/:id')
  .get(protect, getTable)
  .put(protect, checkPermission('EDIT_TABLES'), updateTable)
  .delete(protect, checkPermission('EDIT_PROJECT'), deleteTable);

router.post('/:id/export', protect, exportTable);

module.exports = router;
