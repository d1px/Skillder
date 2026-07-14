import { NOTIFICATION_TYPES, type NotificationType } from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * One persistent notification. Socket events deliver the live moment; this is
 * the durable record behind the bell, so activity that happened while a user
 * was offline survives until they read it. `readAt: null` = unread.
 */
export interface INotification {
  user: Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  /** Client route the notification links to. */
  link: string;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type NotificationDocument = HydratedDocument<INotification>;

const notificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, default: '', trim: true, maxlength: 300 },
    link: { type: String, required: true, maxlength: 200 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// The feed: "my notifications, newest first" — and the unread count filter.
notificationSchema.index({ user: 1, createdAt: -1 });
// Old notifications self-clean after 30 days; the bell is an inbox, not an archive.
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export const Notification = model<INotification>('Notification', notificationSchema);
