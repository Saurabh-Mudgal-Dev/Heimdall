const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { jwtAccessSecret, clientUrl } = require('./env');
const User = require('../models/User');
const ChatMessage = require('../models/ChatMessage');

let io;

const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: clientUrl, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, jwtAccessSecret);
      const user = await User.findById(decoded.id).populate('department');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user-${socket.user._id}`);
    if (socket.user.department) {
      socket.join(`dept-${socket.user.department.code}`);
    }

    socket.on('join_room', ({ room }) => socket.join(room));
    socket.on('leave_room', ({ room }) => socket.leave(room));

    socket.on('send_message', async ({ room, message, type }) => {
      try {
        if (!room || !message || !String(message).trim()) {
          socket.emit('message_error', { message: 'Room and message are required' });
          return;
        }

        const chatMsg = await ChatMessage.create({
          room,
          sender: socket.user._id,
          message,
          type: type || 'text',
        });
        const populated = await chatMsg.populate('sender', 'name role badgeNumber');
        io.to(room).emit('new_message', populated);
      } catch (err) {
        socket.emit('message_error', { message: err.message });
      }
    });

    socket.on('typing', ({ room, userName }) => {
      socket.to(room).emit('user_typing', { room, userName });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};

const emitActivity = (payload) => {
  if (io) io.emit('activity_update', payload);
};

const emitToRoom = (room, event, payload) => {
  if (io) io.to(room).emit(event, payload);
};

const notifyUser = (userId, payload) => {
  if (io && userId) io.to(`user-${userId}`).emit('notification', payload);
};

module.exports = { initializeSocket, getIO, emitActivity, emitToRoom, notifyUser };
