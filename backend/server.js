const app = require('./src/app');
const connectDB = require('./src/config/database');
const config = require('./src/config/env');
const logger = require('./src/utils/logger');
const http = require('http');
const socketIo = require('socket.io');

// Handle uncaught exceptions
process.on('uncaughtException', err => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error('Error:', err);
  console.error('Stack:', err.stack);
  process.exit(1);
});

// Connect to database
connectDB();

// Create HTTP server and Socket.io instance
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: config.corsOrigin || '*',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Make io accessible globally
global.io = io;

// Socket.io connection handling
io.on('connection', (socket) => {
  logger.info(`🔌 Socket connected: ${socket.id}`);

  // Join user-specific room for notifications and chat
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    socket.userId = userId; // Store userId on socket for reference
    logger.info(`👤 User ${userId} joined room`);
    
    // Broadcast user online status to relevant conversations
    socket.broadcast.emit('user:online', { userId });
  });

  // Leave user-specific room
  socket.on('leave', (userId) => {
    socket.leave(`user_${userId}`);
    logger.info(`👤 User ${userId} left room`);
    
    // Broadcast user offline status
    socket.broadcast.emit('user:offline', { userId });
  });

  // Typing indicator - user started typing
  socket.on('typing:start', ({ conversationId, userId }) => {
    socket.to(`conversation_${conversationId}`).emit('typing:start', { 
      conversationId, 
      userId 
    });
  });

  // Typing indicator - user stopped typing
  socket.on('typing:stop', ({ conversationId, userId }) => {
    socket.to(`conversation_${conversationId}`).emit('typing:stop', { 
      conversationId, 
      userId 
    });
  });

  // Join conversation room for real-time messaging
  socket.on('conversation:join', (conversationId) => {
    socket.join(`conversation_${conversationId}`);
    logger.info(`💬 User joined conversation ${conversationId}`);
  });

  // Leave conversation room
  socket.on('conversation:leave', (conversationId) => {
    socket.leave(`conversation_${conversationId}`);
    logger.info(`💬 User left conversation ${conversationId}`);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    logger.info(`🔌 Socket disconnected: ${socket.id}`);
    
    // Broadcast user offline if userId was set
    if (socket.userId) {
      socket.broadcast.emit('user:offline', { userId: socket.userId });
    }
  });
});

// Start server
server.listen(config.port, () => {
  logger.info(`🚀 Server running in ${config.env} mode on port ${config.port}`);
  logger.info(`📡 API: http://localhost:${config.port}/api/v1`);
  logger.info(`🏥 Health Check: http://localhost:${config.port}/api/v1/health`);
  logger.info(`⚡ Socket.io enabled for real-time notifications`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', err => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    logger.info('💥 Process terminated!');
  });
});
