import { type ServerToClientEvents } from '@skillder/shared';
import { userRoom, type IoServer } from './types.js';

/**
 * The one place services reach the realtime layer. Holds the io instance and
 * an in-memory presence map, so business logic can notify users without
 * importing socket.io or knowing about rooms.
 *
 * Presence is per-process (fine for a single node). Scaling to multiple nodes
 * would swap this Map for the socket.io Redis adapter, the emitToUser API
 * stays identical.
 */
let io: IoServer | null = null;

/** userId → count of live sockets. A user is "online" while the count > 0. */
const connectionCounts = new Map<string, number>();

export const setIo = (server: IoServer): void => {
  io = server;
};

/** Emits an event to every socket a user has open (all their tabs/devices). */
export const emitToUser = <E extends keyof ServerToClientEvents>(
  userId: string,
  event: E,
  ...args: Parameters<ServerToClientEvents[E]>
): void => {
  io?.to(userRoom(userId)).emit(event, ...args);
};

/** Broadcasts an event to every connected socket (app-wide announcements). */
export const emitToAll = <E extends keyof ServerToClientEvents>(
  event: E,
  ...args: Parameters<ServerToClientEvents[E]>
): void => {
  io?.emit(event, ...args);
};

export const isOnline = (userId: string): boolean => (connectionCounts.get(userId) ?? 0) > 0;

/** Records a new connection; returns true if this is the user's FIRST (went online). */
export const addConnection = (userId: string): boolean => {
  const next = (connectionCounts.get(userId) ?? 0) + 1;
  connectionCounts.set(userId, next);
  return next === 1;
};

/** Records a disconnect; returns true if this was the user's LAST (went offline). */
export const removeConnection = (userId: string): boolean => {
  const next = (connectionCounts.get(userId) ?? 1) - 1;
  if (next <= 0) {
    connectionCounts.delete(userId);
    return true;
  }
  connectionCounts.set(userId, next);
  return false;
};

/** Test/shutdown helper. */
export const resetRegistry = (): void => {
  io = null;
  connectionCounts.clear();
};
