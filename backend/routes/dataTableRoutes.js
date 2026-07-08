const express = require('express');
const router = express.Router({ mergeParams: true });
const { createTable, getTables, getTable, updateTable, deleteTable, exportTable } = require('../controllers/dataTableController');
const { protect } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

// Base route: /api/projects/:projectId/tables (when merged) or /api/tables

// If route has projectId (mounted via projectRoutes):
router.route('/')
  .post(protect, checkRole(['Admin', 'Owner', 'Lead']), createTable)
  .get(protect, getTables);

// If route has only table ID (mounted directly):
router.route('/:id')
  .get(protect, getTable)
  .put(protect, checkRole(['Admin', 'Owner', 'Lead', 'Editor', 'Member']), updateTable)
  .delete(protect, checkRole(['Admin', 'Owner', 'Lead']), deleteTable);

router.post('/:id/export', protect, exportTable);

module.exports = router;
