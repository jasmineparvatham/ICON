const Project = require('../models/Project');
const { hasPermission } = require('../utils/permissions');

const checkPermission = (permission) => {
  return async (req, res, next) => {
    try {
      const project = await Project.findById(req.params.projectId || req.body.projectId);
      if (!project) return res.status(404).json({ message: 'Project not found' });

      // Use the centralized hasPermission utility
      if (!hasPermission(req.user, project, permission)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }

      next();
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  };
};

module.exports = { checkPermission };
