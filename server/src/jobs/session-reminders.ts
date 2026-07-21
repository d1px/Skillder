import { logger } from '../config/logger.js';
import { type MatchDocument } from '../models/match.model.js';
import { Session } from '../models/session.model.js';
import { notify } from '../services/notification.service.js';

/**
 * "It's session time" reminders. A one-minute sweep (not per-session timers)
 * so reminders survive restarts: anything due and unreminded gets picked up by
 * the next sweep, and `reminderSentAt` makes the sweep idempotent.
 */

const SWEEP_INTERVAL_MS = 60 * 1000;

/** Notifies both sides of every accepted session whose start time has arrived. */
export const sweepSessionReminders = async (): Promise<number> => {
  const due = await Session.find({
    status: 'accepted',
    reminderSentAt: null,
    scheduledAt: { $lte: new Date() },
  }).populate<{ match: MatchDocument }>('match');

  for (const session of due) {
    const when = session.scheduledAt.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const title = "It's session time ⏰";
    const body = `Your ${session.offeredSkill} for ${session.wantedSkill} session (${when}) starts now. Jump into the chat!`;
    const link = `/messages/${session.match.id as string}`;

    // notify() never throws, a failed reminder must not wedge the sweep.
    await notify(session.match.userA, { type: 'session', title, body, link });
    await notify(session.match.userB, { type: 'session', title, body, link });

    session.reminderSentAt = new Date();
    await session.save();
  }

  if (due.length > 0) {
    logger.info({ count: due.length }, 'Session reminders sent');
  }
  return due.length;
};

/** Starts the recurring sweep; returns a stop function for shutdown. */
export const startSessionReminders = (): (() => void) => {
  const timer = setInterval(() => {
    void sweepSessionReminders().catch((err: unknown) => {
      logger.warn({ err }, 'Session reminder sweep failed');
    });
  }, SWEEP_INTERVAL_MS);
  timer.unref();
  return () => clearInterval(timer);
};
