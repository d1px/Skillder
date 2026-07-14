import { type NotificationsResponse, type NotificationType } from '@skillder/shared';
import { Types } from 'mongoose';
import { logger } from '../config/logger.js';
import { Notification, type NotificationDocument } from '../models/notification.model.js';
import { emitToUser } from '../socket/registry.js';

/** How many rows the bell dropdown fetches. */
const FEED_LIMIT = 30;

const toDto = (doc: NotificationDocument) => ({
  id: doc.id as string,
  type: doc.type,
  title: doc.title,
  body: doc.body,
  link: doc.link,
  read: doc.readAt !== null,
  createdAt: doc.createdAt.toISOString(),
});

export interface NotifyInput {
  type: NotificationType;
  title: string;
  body: string;
  link: string;
}

/**
 * THE way anything in the app notifies a user: persist the notification, then
 * push it over the socket so open tabs update the bell live. Never throws —
 * a failed notification must not fail the action that caused it (the match
 * still happened, the message still sent).
 */
export const notify = async (
  userId: string | Types.ObjectId,
  input: NotifyInput,
): Promise<void> => {
  try {
    const doc = await Notification.create({
      user: new Types.ObjectId(userId),
      type: input.type,
      title: input.title,
      body: input.body,
      link: input.link,
    });
    emitToUser(userId.toString(), 'notification:new', toDto(doc));
  } catch (err) {
    logger.warn(
      { err, userId: userId.toString(), type: input.type },
      'Failed to create notification',
    );
  }
};

/** The bell feed: latest notifications plus the unread count. */
export const listNotifications = async (userId: string): Promise<NotificationsResponse> => {
  const user = new Types.ObjectId(userId);
  const [docs, unread] = await Promise.all([
    Notification.find({ user }).sort({ createdAt: -1, _id: -1 }).limit(FEED_LIMIT),
    Notification.countDocuments({ user, readAt: null }),
  ]);
  return { items: docs.map(toDto), unread };
};

/** Opening the bell reads everything — one write, unread drops to zero. */
export const markAllRead = async (userId: string): Promise<void> => {
  await Notification.updateMany(
    { user: new Types.ObjectId(userId), readAt: null },
    { readAt: new Date() },
  );
};
