const mongoose = require('mongoose');
const taskController = require('./controllers/taskController');
console.log('Loaded taskController successfully');
process.exit(0);
  .then(async () => {
    console.log('Connected');
    try {
      // Just test the Task creation with mock ids to see if schema validation fails
      const task = await Task.create({
        title: 'imp',
        description: 'hello',
        project: new mongoose.Types.ObjectId(),
        createdBy: new mongoose.Types.ObjectId(),
        assignedTo: new mongoose.Types.ObjectId(), // simulating Vamshi selected
        priority: 'Medium',
        deadline: null
      });
      console.log('Task created successfully', task);
    } catch (err) {
      console.error('Error creating task:', err);
    }
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
