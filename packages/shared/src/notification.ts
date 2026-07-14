/**
 * Notification contract — the persistent inbox behind the header bell. Live
 * sockets deliver moments; notifications are the durable record of them, so
 * nothing that happened while you were away is lost.
 */

export const NOTIFICATION_TYPES = ['match', 'message', 'session', 'review'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  /** Client route this notification navigates to. */
  link: string;
  read: boolean;
  createdAt: string;
}

/** Payload of GET /api/notifications. */
export interface NotificationsResponse {
  items: NotificationDto[];
  unread: number;
}
