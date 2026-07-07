import { type SocketAuth } from '@skillder/shared';
import { type Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { Match } from '../models/match.model.js';
import { usersAreMatched } from '../services/message.service.js';
import { verifyAccessToken } from '../services/token.service.js';
import { addConnection, emitToUser, removeConnection, setIo } from './registry.js';
import { conversationRoom, userRoom, type AppSocket, type IoServer } from './types.js';

/** Ids of everyone this user has matched with (for presence fan-out). */
const partnerIds = async (userId: string): Promise<string[]> => {
  const matches = await Match.find({ $or: [{ userA: userId }, { userB: userId }] }).select(
    'userA userB',
  );
  return matches.map((m) =>
    m.userA.toString() === userId ? m.userB.toString() : m.userA.toString(),
  );
};

const broadcastPresence = async (userId: string, online: boolean): Promise<void> => {
  const partners = await partnerIds(userId);
  for (const partnerId of partners) {
    emitToUser(partnerId, 'presence:update', { userId, online });
  }
};

/** Attaches a JWT-authenticated Socket.io server to the HTTP server. */
export const createSocketServer = (httpServer: HttpServer): IoServer => {
  const io: IoServer = new Server(httpServer, {
    cors: { origin: env.CLIENT_ORIGIN, credentials: true },
  });

  // Handshake auth: no valid access token, no connection.
  io.use((socket, next) => {
    const { token } = socket.handshake.auth as Partial<SocketAuth>;
    if (!token) {
      next(new Error('Missing token'));
      return;
    }
    try {
      const payload = verifyAccessToken(token);
      socket.data.userId = payload.sub;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AppSocket) => {
    const { userId } = socket.data;
    void socket.join(userRoom(userId));

    if (addConnection(userId)) {
      void broadcastPresence(userId, true);
    }
    logger.debug({ userId, socketId: socket.id }, 'Socket connected');

    // Join a conversation room (for typing indicators) — only if you're in the match.
    socket.on('conversation:join', (matchId) => {
      void usersAreMatched(matchId, userId).then((ok) => {
        if (ok) void socket.join(conversationRoom(matchId));
      });
    });

    socket.on('conversation:leave', (matchId) => {
      void socket.leave(conversationRoom(matchId));
    });

    // Typing indicators fan out to the room the partner joined — never persisted.
    socket.on('typing:start', (matchId) => {
      socket.to(conversationRoom(matchId)).emit('typing:update', { matchId, userId, typing: true });
    });
    socket.on('typing:stop', (matchId) => {
      socket
        .to(conversationRoom(matchId))
        .emit('typing:update', { matchId, userId, typing: false });
    });

    socket.on('disconnect', () => {
      if (removeConnection(userId)) {
        void broadcastPresence(userId, false);
      }
      logger.debug({ userId, socketId: socket.id }, 'Socket disconnected');
    });
  });

  setIo(io);
  return io;
};
