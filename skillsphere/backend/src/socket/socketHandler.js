const { verifyAccessToken } = require('../utils/tokenUtils');
const User = require('../models/User');
const { Message, Conversation } = require('../models/Message');
const Notification = require('../models/Notification');
const logger = require('../utils/logger');

const connectedUsers = new Map(); // userId -> socketId

const socketHandler = (io) => {
  // Auth middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers['authorization']?.split(' ')[1];
      if (!token) return next(new Error('Authentication error'));
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId);
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    connectedUsers.set(userId, socket.id);
    
    // Update online status
    await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
    socket.broadcast.emit('user:online', { userId });
    logger.info(`Socket connected: ${socket.user.name} (${userId})`);

    // Join personal notification room
    socket.join(`user:${userId}`);

    // Join conversation rooms
    socket.on('conversation:join', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
    });

    socket.on('conversation:leave', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    // Typing indicator
    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('typing:start', {
        userId, userName: socket.user.name,
      });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conversation:${conversationId}`).emit('typing:stop', { userId });
    });

    // Send message via socket
    socket.on('message:send', async ({ conversationId, content, type = 'text' }) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !conversation.participants.includes(socket.user._id)) return;

        const message = await Message.create({
          conversation: conversationId,
          sender: socket.user._id,
          content,
          type,
        });
        await message.populate('sender', 'name avatar');

        // Update conversation
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageAt: new Date(),
        });

        io.to(`conversation:${conversationId}`).emit('message:new', message);

        // Push notification to offline participants
        const otherParticipants = conversation.participants.filter(p => p.toString() !== userId);
        for (const participantId of otherParticipants) {
          const pId = participantId.toString();
          if (!connectedUsers.has(pId)) {
            await Notification.create({
              recipient: participantId,
              sender: socket.user._id,
              type: 'new_message',
              title: `New message from ${socket.user.name}`,
              body: content.substring(0, 100),
              link: `/chat/${conversationId}`,
            });
          } else {
            io.to(`user:${pId}`).emit('notification:new', {
              type: 'new_message',
              title: `New message from ${socket.user.name}`,
              body: content.substring(0, 100),
            });
          }
        }
      } catch (error) {
        logger.error('Socket message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Mark messages as read
    socket.on('message:read', async ({ conversationId }) => {
      await Message.updateMany(
        { conversation: conversationId, sender: { $ne: socket.user._id }, isRead: false },
        { isRead: true, readAt: new Date() }
      );
      socket.to(`conversation:${conversationId}`).emit('message:read', { conversationId, userId });
    });

    // Disconnect
    socket.on('disconnect', async () => {
      connectedUsers.delete(userId);
      await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() });
      socket.broadcast.emit('user:offline', { userId });
      logger.info(`Socket disconnected: ${socket.user.name}`);
    });
  });

  return { connectedUsers };
};

module.exports = socketHandler;
