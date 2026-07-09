const User = require('../models/User');
const Team = require('../models/Team');
const Project = require('../models/Project');
const Document = require('../models/Document');
const Task = require('../models/Task');

const globalSearch = async (req, res) => {
  const query = req.query.q || '';
  if (!query) {
    return res.json({ users: [], teams: [], projects: [], documents: [], tasks: [] });
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp('\\b' + escapedQuery, 'i');

  try {
    // Get projects the user is a member or creator of
    const userProjects = await Project.find({
      $or: [
        { creator: req.user._id },
        { 'members.user': req.user._id }
      ]
    }).select('_id');
    const userProjectIds = userProjects.map(p => p._id);

    const [users, teams, projects, documents, tasks] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { username: regex }]
      }).limit(5).select('name username profilePicture'),
      
      Team.find({
        $and: [
          { visibility: 'Public' },
          { $or: [{ teamName: regex }, { username: regex }] }
        ]
      }).limit(5).select('teamName username logo'),

      Project.find({
        $and: [
          { isPublic: true },
          { $or: [{ name: regex }, { description: regex }, { tags: regex }] }
        ]
      }).limit(5).select('name description tags'),

      Document.find({
        title: regex,
        project: { $in: userProjectIds }
      }).limit(5).select('title project'),

      Task.find({
        title: regex,
        project: { $in: userProjectIds }
      }).limit(5).select('title status project')
    ]);

    res.json({ users, teams, projects, documents, tasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { globalSearch };
