import { type ClientToServerEvents, type ServerToClientEvents } from '@skillder/shared';
import { type Server, type Socket } from 'socket.io';

/** Per-socket data attached after JWT auth. */
export interface SocketData {
  userId: string;
}

/** Fully-typed Socket.io server for this app. */
export type IoServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

export type AppSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  SocketData
>;

/** Room helpers — one private room per user, one per conversation. */
export const userRoom = (userId: string): string => `user:${userId}`;
export const conversationRoom = (matchId: string): string => `conversation:${matchId}`;
