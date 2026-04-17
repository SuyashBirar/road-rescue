import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './env.js';
import { logger } from '../utils/logger.util.js';

export let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST', 'PUT'],
      credentials: true
    }
  });

  // 🔐 Authentication Middleware
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication error: No token'));
      }

      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);

      // Attach user to socket
      socket.data.user = decoded;

      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // 🔌 Connection
  io.on('connection', (socket) => {
    const user = socket.data.user;

    logger.info(`✅ User connected: ${socket.id} (${user.id})`);

    // ✅ Join personal room (for direct notifications)
    socket.join(user.id.toString());

    // ✅ Join providers room
    if (user.role === 'provider') {
      socket.join('providers');
      logger.info(`🧑‍🔧 Provider joined providers room: ${user.id}`);
    }

    // ✅ Join request-specific room
    socket.on('user:joinRequestRoom', ({ requestId }) => {
      socket.join(`request_${requestId}`);
      logger.info(
        `📦 User ${user.id} joined room: request_${requestId}`
      );
    });

    // 📍 Provider live location update
    socket.on('provider:updateLocation', ({ lat, lng }) => {
      logger.info(
        `📍 Provider ${user.id} location: ${lat}, ${lng}`
      );

      // Emit location to listeners (like user tracking provider)
      io.emit(`provider:location:${user.id}`, { lat, lng });
    });

    // ❌ Disconnect
    socket.on('disconnect', () => {
      logger.info(`❌ User disconnected: ${socket.id}`);
    });
  });

  return io;
};