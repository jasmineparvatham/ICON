const User = require('../models/User');
const Task = require('../models/Task');
const Notification = require('../models/Notification');

const searchUsers = async (req, res) => {
  const escapedQuery = req.query.search ? req.query.search.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&') : '';
  const searchRegex = new RegExp('\\b' + escapedQuery, 'i');

  const keyword = req.query.search ? {
    $or: [
      { name: { $regex: searchRegex } },
      { username: { $regex: searchRegex } },
      { domain: { $regex: searchRegex } },
      { bio: { $regex: searchRegex } }
    ]
  } : {};

  try {
    const users = await User.find(keyword).find({ _id: { $ne: req.user._id } }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserByUsername = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const pinProject = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const projectId = req.params.projectId;

    if (user.pinnedProjects.length >= 3 && !user.pinnedProjects.includes(projectId)) {
      return res.status(400).json({ message: 'You can pin up to 3 projects.' });
    }

    if (!user.pinnedProjects.includes(projectId)) {
      user.pinnedProjects.push(projectId);
      await user.save();
    }

    const updatedUser = await User.findById(req.user._id).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const unpinProject = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const projectId = req.params.projectId;

    user.pinnedProjects = user.pinnedProjects.filter(id => id.toString() !== projectId);
    await user.save();

    const updatedUser = await User.findById(req.user._id).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserTaskStats = async (req, res) => {
  try {
    const activeTasks = await Task.countDocuments({ assignedTo: req.user._id, status: { $ne: 'Completed' } });
    const pendingTasks = await Task.countDocuments({ assignedTo: req.user._id, status: 'Todo' });
    const completedTasks = await Task.countDocuments({ assignedTo: req.user._id, status: 'Completed' });
    
    res.json({ activeTasks, pendingTasks, completedTasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
const getUserTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name')
      .populate('createdBy', 'username name profilePicture')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Not found' });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ message: 'All marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { searchUsers, getUserById, getUserByUsername, pinProject, unpinProject, getUserTaskStats, getUserTasks, getNotifications, markNotificationRead, markAllNotificationsRead };
