const io = require('socket.io-client');

async function test() {
  try {
    const socket = io('http://localhost:5000');
    
    // Join project
    socket.emit('join_project', '6a4e21b2329fe5ff728778c5');

    socket.on('load_messages', (messages) => {
      console.log('Loaded messages count:', messages.length);
      const lastMsg = messages[messages.length - 1];
      console.log('Last message:', lastMsg);
      
      // Now send a reply
      const replyData = {
        projectId: '6a4e21b2329fe5ff728778c5',
        sender: 'Jasmin', // Need a valid sender
        content: 'This is a test reply to ' + lastMsg.sender,
        parentMessage: lastMsg._id,
        timestamp: new Date().toISOString()
      };
      
      console.log('Emitting send_message:', replyData);
      socket.emit('send_message', replyData);
    });

    socket.on('receive_message', (msg) => {
      console.log('Received broadcast message:', msg);
      process.exit(0);
    });
  } catch (error) {
    console.error(error);
  }
}

test();
