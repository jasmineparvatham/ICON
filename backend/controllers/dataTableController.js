const DataTable = require('../models/DataTable');
const Project = require('../models/Project');
const Activity = require('../models/Activity');

// @route   POST /api/projects/:projectId/tables
// @desc    Create a new table
// @access  Private
const createTable = async (req, res) => {
  try {
    const { name, description, columns, rows, visibility } = req.body;
    const project = await Project.findById(req.params.projectId);
    
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Assuming RBAC is handled by middleware
    const table = await DataTable.create({
      name,
      description,
      project: project._id,
      createdBy: req.user._id,
      columns: columns || [],
      rows: rows || [],
      visibility: visibility || 'Public'
    });

    await Activity.create({
      project: project._id,
      user: req.user._id,
      action: `created ${table.name} table`,
      metadata: { tableId: table._id }
    });

    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/projects/:projectId/tables
// @desc    Get all tables for a project
// @access  Private
const getTables = async (req, res) => {
  try {
    const tables = await DataTable.find({ project: req.params.projectId })
      .populate('createdBy', 'username name profilePicture')
      .sort({ updatedAt: -1 });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   GET /api/tables/:id
// @desc    Open a table
// @access  Private
const getTable = async (req, res) => {
  try {
    const table = await DataTable.findById(req.params.id)
      .populate('createdBy', 'username name profilePicture');
    if (!table) return res.status(404).json({ message: 'Table not found' });
    res.json(table);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   PUT /api/tables/:id
// @desc    Update a table
// @access  Private
const updateTable = async (req, res) => {
  try {
    const { name, description, columns, rows, visibility } = req.body;
    const table = await DataTable.findById(req.params.id);
    
    if (!table) return res.status(404).json({ message: 'Table not found' });

    table.name = name !== undefined ? name : table.name;
    table.description = description !== undefined ? description : table.description;
    table.columns = columns !== undefined ? columns : table.columns;
    table.rows = rows !== undefined ? rows : table.rows;
    table.visibility = visibility !== undefined ? visibility : table.visibility;

    await table.save();

    // Log Activity (maybe throttle this in production if auto-saving)
    await Activity.create({
      project: table.project,
      user: req.user._id,
      action: `updated ${table.name} table`,
      metadata: { tableId: table._id }
    });

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(table.project.toString()).emit('table_updated', { tableId: table._id });
    }

    res.json(table);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   DELETE /api/tables/:id
// @desc    Delete a table
// @access  Private
const deleteTable = async (req, res) => {
  try {
    const table = await DataTable.findById(req.params.id);
    if (!table) return res.status(404).json({ message: 'Table not found' });

    await Activity.create({
      project: table.project,
      user: req.user._id,
      action: `deleted ${table.name} table`
    });

    await table.deleteOne();

    const io = req.app.get('io');
    if (io) {
      io.to(table.project.toString()).emit('refresh_workspace');
    }

    res.json({ message: 'Table removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route   POST /api/tables/:id/export
// @desc    Export table to CSV
// @access  Private
const exportTable = async (req, res) => {
  try {
    const table = await DataTable.findById(req.params.id);
    if (!table) return res.status(404).json({ message: 'Table not found' });

    // Generate CSV
    const headers = table.columns.map(c => `"${c.name.replace(/"/g, '""')}"`).join(',');
    const rows = table.rows.map(row => {
      return table.columns.map(col => {
        const val = row[col.name] !== undefined ? row[col.name] : '';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(',');
    });

    const csvData = [headers, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${table.name.replace(/\s+/g, '_')}.csv`);
    
    res.send(csvData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createTable,
  getTables,
  getTable,
  updateTable,
  deleteTable,
  exportTable
};
