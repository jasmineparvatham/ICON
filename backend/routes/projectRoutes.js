const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProjectById, updateProject, addMember, deleteProject, getProjectActivities, getProjectOverview } = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { checkRole } = require('../middleware/rbac');

router.route('/')
  .post(protect, createProject)
  .get(protect, getProjects);

router.route('/:id')
  .get(protect, getProjectById);

router.route('/:projectId')
  .put(protect, checkRole(['Admin', 'Lead']), updateProject)
  .delete(protect, deleteProject);

router.route('/:projectId/members')
  .post(protect, checkRole(['Admin', 'Lead']), addMember);

const { createTask, getProjectTasks } = require('../controllers/taskController');

router.route('/:projectId/activities').get(protect, getProjectActivities);
router.route('/:projectId/overview').get(protect, getProjectOverview);

router.route('/:projectId/tasks')
  .post(protect, checkRole(['Admin', 'Lead']), createTask)
  .get(protect, getProjectTasks);

const documentRoutes = require('./documentRoutes');
router.use('/:projectId/documents', documentRoutes);

const fileRoutes = require('./fileRoutes');
router.use('/:projectId/files', fileRoutes);

const commentRoutes = require('./commentRoutes');
router.use('/:projectId/comments', commentRoutes);

const dataTableRoutes = require('./dataTableRoutes');
router.use('/:projectId/tables', dataTableRoutes);

module.exports = router;
