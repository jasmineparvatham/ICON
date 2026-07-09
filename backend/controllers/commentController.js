const Comment = require('../models/Comment');
const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const DiscussionChannel = require('../models/DiscussionChannel');
const { canSendInChannel, canAccessChannel } = require('../utils/permissions');

const createComment = async (req, res) => {
  const { content, parentComment, channelId } = req.body;
  const projectId = req.params.projectId;

  try {
    if (channelId) {
      const project = await Project.findById(projectId);
      const channel = await DiscussionChannel.findById(channelId);
      if (!project || !channel) {
        return res.status(404).json({ message: 'Project or channel not found' });
      }
      
      if (!canAccessChannel(req.user, project, channel)) {
        return res.status(403).json({ message: 'Channel access denied' });
      }
      if (!canSendInChannel(req.user, project, channel)) {
        return res.status(403).json({ message: 'You do not have permission to post in this discussion space' });
      }
    }

    const comment = await Comment.create({
      project: projectId,
      discussionChannel: channelId || null,
      user: req.user._id,
      content,
      parentComment: parentComment || null
    });

    await comment.populate('user', 'username name profilePicture');
    if (comment.parentComment) {
      await comment.populate({
        path: 'parentComment',
        populate: { path: 'user', select: 'username name' }
      });
    }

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
    const query = { project: req.params.projectId };
    if (req.query.channelId) {
      query.discussionChannel = req.query.channelId;
    }
    const comments = await Comment.find(query)
      .populate('user', 'username name profilePicture')
      .populate('reactions.user', 'username name profilePicture')
      .populate({
        path: 'parentComment',
        populate: { path: 'user', select: 'username name' }
      })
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

const toggleReaction = async (req, res) => {
  try {
    const { emoji } = req.body;
    if (!emoji) return res.status(400).json({ message: 'Emoji is required' });

    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const existingReactionIndex = comment.reactions.findIndex(
      (r) => r.user.toString() === req.user._id.toString() && r.emoji === emoji
    );

    if (existingReactionIndex > -1) {
      comment.reactions.splice(existingReactionIndex, 1);
    } else {
      comment.reactions.push({ user: req.user._id, emoji });
    }

    await comment.save();
    await comment.populate('reactions.user', 'username name profilePicture');

    res.json(comment.reactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const removeReaction = async (req, res) => {
  try {
    const { emoji } = req.params;
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    comment.reactions = comment.reactions.filter(
      (r) => !(r.user.toString() === req.user._id.toString() && r.emoji === emoji)
    );

    await comment.save();
    await comment.populate('reactions.user', 'username name profilePicture');

    res.json(comment.reactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getReplies = async (req, res) => {
  try {
    const replies = await Comment.find({ parentComment: req.params.id })
      .populate('user', 'username name profilePicture')
      .populate('reactions.user', 'username name profilePicture')
      .sort({ createdAt: 1 });
    
    res.json(replies);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addReply = async (req, res) => {
  try {
    const parentComment = await Comment.findById(req.params.id);
    if (!parentComment) return res.status(404).json({ message: 'Parent comment not found' });

    const reply = await Comment.create({
      project: parentComment.project,
      discussionChannel: parentComment.discussionChannel,
      user: req.user._id,
      content: req.body.content,
      parentComment: parentComment._id
    });

    await reply.populate('user', 'username name profilePicture');

    if (parentComment.user.toString() !== req.user._id.toString()) {
      const Notification = require('../models/Notification');
      await Notification.create({
        user: parentComment.user,
        content: `${req.user.name} replied to your comment in a discussion`,
        type: 'Reply',
        relatedId: parentComment.project
      });
    }

    res.status(201).json(reply);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createComment, getComments, deleteComment, toggleReaction, removeReaction, getReplies, addReply };
