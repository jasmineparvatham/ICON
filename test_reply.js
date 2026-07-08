const io = require('socket.io-client');
const axios = require('axios');

async function test() {
  try {
    const socket = io('http://localhost:5000');
    
    // Join project
    socket.emit('join_project', '6a4e21b2329fe5ff728778c5');

    socket.on('load_messages', (messages) => {
      console.log('Loaded messages:', messages.slice(-2));
      process.exit(0);
    });
  } catch (error) {
    console.error(error);
  }
}

test();
