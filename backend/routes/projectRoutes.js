const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProjectById, updateProject, addMember, updateMemberRole, removeMember, deleteProject, getProjectActivities, getProjectOverview } = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

router.route('/')
  .post(protect, createProject)
  .get(protect, getProjects);

router.route('/:id')
  .get(protect, getProjectById);

router.route('/:projectId')
  .put(protect, checkPermission('EDIT_PROJECT'), updateProject)
  .delete(protect, deleteProject);

router.route('/:projectId/members')
  .post(protect, checkPermission('MANAGE_MEMBERS'), addMember);

router.route('/:projectId/members/:memberId')
  .put(protect, checkPermission('MANAGE_MEMBERS'), updateMemberRole)
  .delete(protect, checkPermission('MANAGE_MEMBERS'), removeMember);

const { createTask, getProjectTasks } = require('../controllers/taskController');

router.route('/:projectId/activities').get(protect, getProjectActivities);
router.route('/:projectId/overview').get(protect, getProjectOverview);

router.route('/:projectId/tasks')
  .post(protect, checkPermission('CREATE_TASK'), createTask)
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
