import { type AuthUser, type LoginInput, type RegisterInput } from '@skillder/shared';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { EmailVerifyToken } from '../models/email-verify-token.model.js';
import { PasswordResetToken } from '../models/password-reset-token.model.js';
import { RefreshToken } from '../models/refresh-token.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { sendPasswordResetEmail, sendVerifyEmail, sendWelcomeEmail } from './email.service.js';
import {
  generateRefreshToken,
  hashRefreshToken,
  newFamilyId,
  refreshTokenExpiry,
  signAccessToken,
} from './token.service.js';
import { toAuthUser } from './user.service.js';

export interface AuthResult {
  user: AuthUser;
  accessToken: string;
  /** Raw refresh token, the controller puts it in the cookie; it is never stored raw. */
  refreshToken: string;
}

/** Issues a fresh access token + refresh token, persisting only the refresh hash. */
const issueTokens = async (user: UserDocument, familyId: string): Promise<AuthResult> => {
  const refreshToken = generateRefreshToken();
  await RefreshToken.create({
    user: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    familyId,
    expiresAt: refreshTokenExpiry(),
  });

  return {
    user: toAuthUser(user),
    accessToken: signAccessToken({ sub: user.id as string, role: user.role }),
    refreshToken,
  };
};

export const register = async (input: RegisterInput): Promise<AuthResult> => {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
  const user = await User.create({ name: input.name, email: input.email, passwordHash });

  // Fire-and-forget: a mail hiccup must never fail a signup.
  void sendWelcomeEmail(user.email, user.name).catch((err: unknown) => {
    logger.warn({ err, userId: user.id as string }, 'Welcome email failed');
  });

  return issueTokens(user, newFamilyId());
};

export const login = async (input: LoginInput): Promise<AuthResult> => {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');

  // Same error for "no such user" and "wrong password", a different message
  // would let attackers probe which emails have accounts.
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Checked AFTER the password so it can't be used to probe which emails exist.
  if (user.suspended) {
    throw ApiError.forbidden('Your account has been suspended');
  }

  return issueTokens(user, newFamilyId());
};

/**
 * Rotation with reuse detection:
 *  - unknown token          → 401 (expired docs are TTL-deleted, so also lands here)
 *  - revoked token          → REUSE. Someone (victim or attacker) already spent
 *                             it, so the copy being presented now is stolen.
 *                             Revoke the entire family and force a re-login.
 *  - valid token            → revoke it, issue a sibling in the same family.
 */
export const refresh = async (rawToken: string): Promise<AuthResult> => {
  const tokenDoc = await RefreshToken.findOne({ tokenHash: hashRefreshToken(rawToken) });

  if (!tokenDoc) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  if (tokenDoc.revokedAt !== null) {
    await RefreshToken.updateMany(
      { familyId: tokenDoc.familyId, revokedAt: null },
      { revokedAt: new Date() },
    );
    logger.warn(
      { userId: tokenDoc.user.toString() },
      'Refresh token reuse detected, family revoked',
    );
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(tokenDoc.user);
  if (!user) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  // Suspending a user revokes their tokens, so a live session dies at its next
  // refresh (≤ the access-token TTL), this is the belt to that braces.
  if (user.suspended) {
    throw ApiError.forbidden('Your account has been suspended');
  }

  tokenDoc.revokedAt = new Date();
  await tokenDoc.save();

  return issueTokens(user, tokenDoc.familyId);
};

/** Revokes the whole family the presented token belongs to (all rotations of this session). */
export const logout = async (rawToken: string): Promise<void> => {
  const tokenDoc = await RefreshToken.findOne({ tokenHash: hashRefreshToken(rawToken) });
  if (tokenDoc) {
    await RefreshToken.updateMany(
      { familyId: tokenDoc.familyId, revokedAt: null },
      { revokedAt: new Date() },
    );
  }
};

export const getAuthUser = async (userId: string): Promise<AuthUser> => {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.unauthorized('Account no longer exists');
  }
  return toAuthUser(user);
};

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Start a password reset. ALWAYS succeeds from the caller's perspective,
 * whether or not the email has an account, so the endpoint can't be used to
 * probe which addresses are registered. Reuses the refresh-token primitives:
 * an opaque random token, only its sha256 hash persisted.
 *
 * Returns the raw token for internal use (tests); the HTTP layer never sends
 * it anywhere except the email.
 */
export const requestPasswordReset = async (email: string): Promise<string | null> => {
  const user = await User.findOne({ email });
  if (!user) return null;

  const rawToken = generateRefreshToken();
  await PasswordResetToken.create({
    user: user._id,
    tokenHash: hashRefreshToken(rawToken),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  });

  const resetUrl = `${env.CLIENT_ORIGIN}/reset-password?token=${rawToken}`;
  // Fire-and-forget: an SMTP hiccup must not change the endpoint's answer.
  void sendPasswordResetEmail(user.email, user.name, resetUrl).catch((err: unknown) => {
    logger.warn({ err, userId: user.id as string }, 'Password reset email failed');
  });

  return rawToken;
};

/**
 * Finish a reset: the token must exist, be unused, and be inside its hour.
 * One error message for every failure mode, a reset link is not an oracle.
 * Changing the password revokes every refresh token, so any session an
 * attacker (or old device) holds dies at its next refresh.
 */
export const resetPassword = async (rawToken: string, password: string): Promise<void> => {
  const tokenDoc = await PasswordResetToken.findOne({ tokenHash: hashRefreshToken(rawToken) });

  if (!tokenDoc || tokenDoc.usedAt !== null || tokenDoc.expiresAt < new Date()) {
    throw ApiError.badRequest('This reset link is invalid or has expired');
  }

  const user = await User.findById(tokenDoc.user);
  if (!user) {
    throw ApiError.badRequest('This reset link is invalid or has expired');
  }

  user.passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  await user.save();

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  await RefreshToken.updateMany({ user: user._id, revokedAt: null }, { revokedAt: new Date() });

  logger.info({ userId: user.id as string }, 'Password reset completed, sessions revoked');
};

const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Email the logged-in user a verification link. Mirrors the reset flow: an
 * opaque random token, only its sha256 hash persisted. Returns the raw token
 * for internal use (tests); the HTTP layer only ever emails it.
 */
export const requestEmailVerification = async (userId: string): Promise<string> => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  if (user.emailVerified) {
    throw ApiError.badRequest('Your email is already verified');
  }

  const rawToken = generateRefreshToken();
  await EmailVerifyToken.create({
    user: user._id,
    tokenHash: hashRefreshToken(rawToken),
    expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
  });

  const verifyUrl = `${env.CLIENT_ORIGIN}/verify-email?token=${rawToken}`;
  // Fire-and-forget: an SMTP hiccup must not change the endpoint's answer.
  void sendVerifyEmail(user.email, user.name, verifyUrl).catch((err: unknown) => {
    logger.warn({ err, userId: user.id as string }, 'Verification email failed');
  });

  return rawToken;
};

/**
 * Confirm a verification link: the token must exist, be unused, and be inside
 * its 24 hours. One error message for every failure mode.
 */
export const verifyEmail = async (rawToken: string): Promise<void> => {
  const tokenDoc = await EmailVerifyToken.findOne({ tokenHash: hashRefreshToken(rawToken) });

  if (!tokenDoc || tokenDoc.usedAt !== null || tokenDoc.expiresAt < new Date()) {
    throw ApiError.badRequest('This verification link is invalid or has expired');
  }

  const user = await User.findById(tokenDoc.user);
  if (!user) {
    throw ApiError.badRequest('This verification link is invalid or has expired');
  }

  user.emailVerified = true;
  await user.save();

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  logger.info({ userId: user.id as string }, 'Email verified');
};
