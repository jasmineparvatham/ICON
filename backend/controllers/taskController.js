const Task = require('../models/Task');
const Activity = require('../models/Activity');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

const createTask = async (req, res) => {
  const { title, description, assignedTo, priority, deadline } = req.body;
  const { projectId } = req.params;

  try {
    const task = await Task.create({
      title,
      description,
      project: projectId,
      createdBy: req.user._id,
      assignedTo: assignedTo || null,
      priority,
      deadline
    });

    await task.populate('assignedTo', 'username name profilePicture');
    await task.populate('createdBy', 'username name profilePicture');

    // Generate Activity
    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: `created task`,
      metadata: { title }
    });

    if (assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      await Activity.create({
        project: projectId,
        user: req.user._id,
        action: `assigned task`,
        metadata: { title, assignedTo }
      });
      await Notification.create({
        user: assignedTo,
        content: `${req.user.name} assigned you to task: ${title}`,
        type: 'Task',
        relatedId: task._id
      });
    }

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'username name profilePicture')
      .populate('createdBy', 'username name profilePicture')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateTask = async (req, res) => {
  const { taskId } = req.params;
  const { title, description, status, priority, assignedTo, deadline } = req.body;

  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Validate permission for updating
    const project = await Project.findById(task.project);
    const { hasPermission } = require('../utils/permissions');
    
    const canManageTasks = hasPermission(req.user, project, 'MANAGE_TASKS');

    if (!canManageTasks) {
      if (!hasPermission(req.user, project, 'UPDATE_ASSIGNED_TASKS')) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }

      // Members can only update status if they are assigned to the task
      if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Members can only update their assigned tasks' });
      }
      // Members can only update status
      if (title || description || priority || assignedTo || deadline) {
        return res.status(403).json({ message: 'Members can only update task status' });
      }
    }

    const oldStatus = task.status;

    task.title = title || task.title;
    task.description = description !== undefined ? description : task.description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (assignedTo !== undefined) task.assignedTo = assignedTo;
    if (deadline !== undefined) task.deadline = deadline;

    await task.save();
    await task.populate('assignedTo', 'username name profilePicture');
    await task.populate('createdBy', 'username name profilePicture');

    if (status && status !== oldStatus) {
      await Activity.create({
        project: task.project,
        user: req.user._id,
        action: `moved task to ${status}`,
        metadata: { title: task.title }
      });

      if (status === 'Completed' && task.createdBy.toString() !== req.user._id.toString()) {
        await Notification.create({
          user: task.createdBy,
          content: `${req.user.name} completed task: ${task.title}`,
          type: 'Task',
          relatedId: task._id
        });
      }
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteTask = async (req, res) => {
  const { taskId } = req.params;

  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await Project.findById(task.project);
    const { hasPermission } = require('../utils/permissions');
    if (!hasPermission(req.user, project, 'MANAGE_TASKS')) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    await Task.findByIdAndDelete(taskId);

    await Activity.create({
      project: task.project,
      user: req.user._id,
      action: `deleted task`,
      metadata: { title: task.title }
    });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createTask, getProjectTasks, updateTask, deleteTask };
