import { z } from 'zod';
import type { NotificationDto } from './notification.js';
import type { SessionDto } from './session.js';
import type { DiscoverProfile } from './swipe.js';

/**
 * Chat contract, 1:1 messaging between matched users, delivered over
 * Socket.io and persisted via REST.
 */

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1, 'Say something').max(2000, 'Message is too long'),
});
export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export interface MessageDto {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

/** A match plus its chat metadata, one row in the conversations list. */
export interface ConversationDto {
  matchId: string;
  partner: DiscoverProfile;
  lastMessage: MessageDto | null;
  unreadCount: number;
  /** Whether the partner currently has a live socket connection. */
  partnerOnline: boolean;
}

/* ----------------------------- socket events ---------------------------- */

/** Server → client events and their payloads. */
export interface ServerToClientEvents {
  'message:new': (message: MessageDto) => void;
  'message:read': (payload: { matchId: string; readerId: string; readAt: string }) => void;
  'typing:update': (payload: { matchId: string; userId: string; typing: boolean }) => void;
  'presence:update': (payload: { userId: string; online: boolean }) => void;
  'match:new': (payload: { matchId: string; partner: DiscoverProfile; matchedAt: string }) => void;
  /** The other person removed the match, close any open chat with them. */
  'match:removed': (payload: { matchId: string }) => void;
  /** A session was proposed or its status changed. */
  'session:update': (session: SessionDto) => void;
  /** A persistent notification was created for this user (bell badge). */
  'notification:new': (notification: NotificationDto) => void;
  /** The admin changed the app-wide theme, applies to everyone, live. */
  'settings:theme': (payload: { forcedTheme: 'light' | 'dark' | null }) => void;
}

/** Client → server events. */
export interface ClientToServerEvents {
  'conversation:join': (matchId: string) => void;
  'conversation:leave': (matchId: string) => void;
  'typing:start': (matchId: string) => void;
  'typing:stop': (matchId: string) => void;
}

/** Socket handshake auth payload. */
export interface SocketAuth {
  token: string;
}
