const mongoose = require('mongoose');
const User = require('./backend/models/User');
const Project = require('./backend/models/Project');
const { createChatChannel } = require('./backend/controllers/channelController');
const connectDB = require('./backend/config/db');

async function test() {
  await connectDB();
  const user = await User.findOne({ username: 'jasmine' }) || await User.findOne();
  const project = await Project.findOne();

  const req = {
    params: { projectId: project._id },
    user: user,
    body: {
      name: 'Test Channel',
      description: 'Test Description',
      channelType: 'Text',
      allowedRoles: ['Owner', 'Admin', 'Lead', 'Editor', 'Member', 'Viewer'],
      canSendRoles: ['Owner', 'Admin', 'Lead', 'Editor', 'Member']
    }
  };

  const res = {
    status: (code) => {
      console.log('Status:', code);
      return {
        json: (data) => {
          console.log('Response:', data);
        }
      }
    },
    json: (data) => {
      console.log('Response:', data);
    }
  };

  try {
    await createChatChannel(req, res);
  } catch (error) {
    console.error('Test script caught error:', error);
  }
  process.exit();
}

test();
