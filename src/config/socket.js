const { Server } = require('socket.io');

let io;
let onlineUsers = 0;

// called once from server.js
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    onlineUsers++;
    // tell everyone (including the new user) how many are online
    io.emit('online_users', onlineUsers);

    socket.on('disconnect', () => {
      onlineUsers--;
      io.emit('online_users', onlineUsers);
    });
  });

  return io;
};

// used by controllers to emit events
const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO is not initialized');
  }
  return io;
};

module.exports = { initSocket, getIO };
