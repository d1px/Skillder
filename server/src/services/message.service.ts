import { type ConversationDto, type MessageDto, type SendMessageInput } from '@skillder/shared';
import { Types } from 'mongoose';
import { Match, type MatchDocument } from '../models/match.model.js';
import { Message, type MessageDocument } from '../models/message.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { emitToUser, isOnline } from '../socket/registry.js';
import { compatibilityScore } from './compatibility.service.js';
import { toDiscoverProfile } from './discover.service.js';
import { notify } from './notification.service.js';

const toMessageDto = (message: MessageDocument): MessageDto => ({
  id: message.id as string,
  matchId: message.match.toString(),
  senderId: message.sender.toString(),
  body: message.body,
  createdAt: message.createdAt.toISOString(),
  readAt: message.readAt ? message.readAt.toISOString() : null,
});

export interface MatchContext {
  match: MatchDocument;
  partnerId: Types.ObjectId;
}

/**
 * Loads a match and proves the user belongs to it. Every chat/session
 * operation goes through here first — you can only act on a match you're part
 * of, and the check is a fresh DB read, never trust of the client.
 */
export const requireMatchMember = async (
  matchId: string,
  userId: string,
): Promise<MatchContext> => {
  if (!Types.ObjectId.isValid(matchId)) throw ApiError.notFound('Conversation not found');

  const match = await Match.findById(matchId);
  if (!match) throw ApiError.notFound('Conversation not found');

  const me = userId;
  const a = match.userA.toString();
  const b = match.userB.toString();
  if (me !== a && me !== b) {
    throw ApiError.forbidden('You are not part of this conversation');
  }

  return { match, partnerId: me === a ? match.userB : match.userA };
};

export const sendMessage = async (
  matchId: string,
  senderId: string,
  input: SendMessageInput,
): Promise<MessageDto> => {
  const { partnerId } = await requireMatchMember(matchId, senderId);

  const message = await Message.create({
    match: new Types.ObjectId(matchId),
    sender: new Types.ObjectId(senderId),
    body: input.body,
  });

  const dto = toMessageDto(message);

  // Deliver to both participants (the sender's other tabs included) so every
  // open client stays in sync without a refetch.
  emitToUser(partnerId.toString(), 'message:new', dto);
  emitToUser(senderId, 'message:new', dto);

  // Offline partners get a durable notification; online ones are already
  // watching the thread (or the inbox badge), so a bell entry would be noise.
  if (!isOnline(partnerId.toString())) {
    const sender = await User.findById(senderId);
    await notify(partnerId, {
      type: 'message',
      title: `New message from ${sender?.name ?? 'your match'}`,
      body: input.body.length > 80 ? `${input.body.slice(0, 77)}…` : input.body,
      link: `/messages/${matchId}`,
    });
  }

  return dto;
};

/**
 * Message history, newest first, cursor-paginated by `before` (an ISO
 * timestamp). Returned oldest-first so the client can append directly.
 */
export const getMessages = async (
  matchId: string,
  userId: string,
  options: { before?: string; limit: number },
): Promise<MessageDto[]> => {
  await requireMatchMember(matchId, userId);

  const filter: Record<string, unknown> = { match: new Types.ObjectId(matchId) };
  if (options.before) {
    const beforeDate = new Date(options.before);
    if (!Number.isNaN(beforeDate.getTime())) filter.createdAt = { $lt: beforeDate };
  }

  const page = await Message.find(filter).sort({ createdAt: -1 }).limit(options.limit);
  return page.reverse().map(toMessageDto);
};

/** Marks the partner's messages in this match as read; notifies the partner. */
export const markRead = async (matchId: string, userId: string): Promise<void> => {
  const { partnerId } = await requireMatchMember(matchId, userId);

  const result = await Message.updateMany(
    { match: new Types.ObjectId(matchId), sender: partnerId, readAt: null },
    { readAt: new Date() },
  );

  if (result.modifiedCount > 0) {
    emitToUser(partnerId.toString(), 'message:read', {
      matchId,
      readerId: userId,
      readAt: new Date().toISOString(),
    });
  }
};

/**
 * The conversations list: one row per match, with the partner's profile, the
 * last message, unread count, and live presence.
 */
export const listConversations = async (userId: string): Promise<ConversationDto[]> => {
  const meId = new Types.ObjectId(userId);
  const me = await User.findById(meId);
  if (!me) throw ApiError.unauthorized('Account no longer exists');

  const matches = await Match.find({ $or: [{ userA: meId }, { userB: meId }] })
    .sort({ updatedAt: -1 })
    .populate<{ userA: UserDocument; userB: UserDocument }>('userA userB');

  const conversations = await Promise.all(
    matches.map(async (match) => {
      const partner = match.userA.id === me.id ? match.userB : match.userA;

      const [lastMessage, unreadCount] = await Promise.all([
        Message.findOne({ match: match._id }).sort({ createdAt: -1 }),
        Message.countDocuments({ match: match._id, sender: partner._id, readAt: null }),
      ]);

      return {
        matchId: match.id as string,
        partner: toDiscoverProfile(partner, compatibilityScore(me, partner)),
        lastMessage: lastMessage ? toMessageDto(lastMessage) : null,
        unreadCount,
        partnerOnline: isOnline(partner.id as string),
      } satisfies ConversationDto;
    }),
  );

  // Most-recently-active conversations first (by last message, else match time).
  return conversations.sort((x, y) => {
    const xt = x.lastMessage?.createdAt ?? '';
    const yt = y.lastMessage?.createdAt ?? '';
    return yt.localeCompare(xt);
  });
};

/** True if the two users share a match — used by socket room joins. */
export const usersAreMatched = async (matchId: string, userId: string): Promise<boolean> => {
  try {
    await requireMatchMember(matchId, userId);
    return true;
  } catch {
    return false;
  }
};
