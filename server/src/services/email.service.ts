import nodemailer, { type SentMessageInfo } from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

/**
 * Transactional email behind the same env-gated seam as uploads and payments.
 * With SMTP_URL set (Mailpit locally via docker, a real provider in prod) mail
 * actually sends; without it, nodemailer's jsonTransport serialises the message
 * and we log it, the code path is identical and fully testable, no SMTP needed.
 *
 * Every send is fire-and-forget at the call site: email failure must never fail
 * the request that triggered it.
 */
export const emailEnabled = Boolean(env.SMTP_URL);

const transport = env.SMTP_URL
  ? nodemailer.createTransport(env.SMTP_URL)
  : nodemailer.createTransport({ jsonTransport: true });

const send = async (to: string, subject: string, text: string): Promise<SentMessageInfo> => {
  const info = await transport.sendMail({ from: env.EMAIL_FROM, to, subject, text });
  if (!emailEnabled) {
    logger.debug({ to, subject }, 'Email captured (SMTP_URL unset, not sent)');
  }
  return info;
};

/** Sent right after registration. */
export const sendWelcomeEmail = (to: string, name: string): Promise<SentMessageInfo> =>
  send(
    to,
    'Welcome to Skillder',
    `Hi ${name.split(' ')[0]},\n\n` +
      `Welcome to Skillder, swipe, match, and trade skills.\n\n` +
      `Finish your profile, then head to Discover to find your first trade. ` +
      `When someone you like likes you back, it's a match and you can start scheduling sessions.\n\n` +
      `Happy trading,\nThe Skillder team`,
  );

/** The reset link. Sent only when the address actually has an account. */
export const sendPasswordResetEmail = (
  to: string,
  name: string,
  resetUrl: string,
): Promise<SentMessageInfo> =>
  send(
    to,
    'Reset your Skillder password',
    `Hi ${name.split(' ')[0]},\n\n` +
      `Someone asked to reset the password for this account. If it was you, ` +
      `set a new password here (the link works once and expires in 1 hour):\n\n` +
      `${resetUrl}\n\n` +
      `If it wasn't you, ignore this email, your password is unchanged.\n\n` +
      `The Skillder team`,
  );

/** The email-verification link. Confirming it earns the Verified badge. */
export const sendVerifyEmail = (
  to: string,
  name: string,
  verifyUrl: string,
): Promise<SentMessageInfo> =>
  send(
    to,
    'Verify your Skillder email',
    `Hi ${name.split(' ')[0]},\n\n` +
      `Confirm this is your email address and earn the Verified badge on your profile. ` +
      `The link works once and expires in 24 hours:\n\n` +
      `${verifyUrl}\n\n` +
      `If you didn't ask for this, you can ignore this email.\n\n` +
      `The Skillder team`,
  );

/** Sent to a user when a mutual like creates a match. */
export const sendMatchEmail = (
  to: string,
  name: string,
  partnerName: string,
): Promise<SentMessageInfo> =>
  send(
    to,
    `It's a match, you and ${partnerName}`,
    `Hi ${name.split(' ')[0]},\n\n` +
      `You and ${partnerName} both want to trade. Say hello and set up your first session.\n\n` +
      `Open your matches: ${env.CLIENT_ORIGIN}/matches\n\n` +
      `The Skillder team`,
  );
