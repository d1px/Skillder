import { type AuthUser, type LoginInput, type RegisterInput } from '@skillder/shared';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { RefreshToken } from '../models/refresh-token.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { sendWelcomeEmail } from './email.service.js';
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
  /** Raw refresh token — the controller puts it in the cookie; it is never stored raw. */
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

  // Same error for "no such user" and "wrong password" — a different message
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
      'Refresh token reuse detected — family revoked',
    );
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(tokenDoc.user);
  if (!user) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  // Suspending a user revokes their tokens, so a live session dies at its next
  // refresh (≤ the access-token TTL) — this is the belt to that braces.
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
