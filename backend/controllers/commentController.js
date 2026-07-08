const Comment = require('../models/Comment');
const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');

const createComment = async (req, res) => {
  const { content } = req.body;
  const projectId = req.params.projectId;

  try {
    const comment = await Comment.create({
      project: projectId,
      user: req.user._id,
      content
    });

    await comment.populate('user', 'username name profilePicture');

    // Mention detection
    const mentionRegex = /@(\w+)/g;
    let match;
    const mentionedUsernames = [];
    while ((match = mentionRegex.exec(content)) !== null) {
      mentionedUsernames.push(match[1]);
    }

    if (mentionedUsernames.length > 0) {
      const mentionedUsers = await User.find({ username: { $in: mentionedUsernames } });
      const notifications = mentionedUsers.map(u => ({
        user: u._id,
        content: `${req.user.name} mentioned you in a discussion on project`,
        type: 'Mention',
        relatedId: projectId
      }));
      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    await Activity.create({
      project: projectId,
      user: req.user._id,
      action: 'posted a discussion comment',
      metadata: { content: content.substring(0, 50) }
    });

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ project: req.params.projectId })
      .populate('user', 'username name profilePicture')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    // Assuming RBAC middleware ensures only Admin/Owner or the creator can reach here,
    // but let's double check creator
    const project = await Project.findById(comment.project);
    const isOwner = project && project.creator.toString() === req.user._id.toString();
    const isCommentOwner = comment.user.toString() === req.user._id.toString();

    if (!isOwner && !isCommentOwner) {
      // Check if admin role
      const member = project.members.find(m => m.user.toString() === req.user._id.toString());
      if (!member || member.role !== 'Admin') {
        return res.status(403).json({ message: 'Not authorized to delete this comment' });
      }
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createComment, getComments, deleteComment };
