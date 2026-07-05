import { type UserRole } from '@skillder/shared';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';

export interface AccessTokenPayload {
  /** User id. `sub` is the JWT-standard claim name for the principal. */
  sub: string;
  role: UserRole;
}

/** Name of the refresh-token cookie. */
export const REFRESH_COOKIE = 'skillder_rt';

/**
 * Cookie scope is the whole auth router (refresh + logout need it), and
 * nothing else — the browser never attaches it to ordinary API calls.
 * SameSite=Strict means no cross-site request can carry it (CSRF defence);
 * httpOnly means no JavaScript can read it (XSS defence).
 */
export const refreshCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'strict',
  path: '/api/auth',
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
} as const;

export const signAccessToken = (payload: AccessTokenPayload): string =>
  jwt.sign({ role: payload.role }, env.JWT_ACCESS_SECRET, {
    subject: payload.sub,
    expiresIn: env.ACCESS_TOKEN_TTL_SEC,
  });

/** Throws (JsonWebTokenError / TokenExpiredError) on anything invalid. */
export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
  return { sub: decoded.sub as string, role: decoded.role as UserRole };
};

/**
 * Refresh tokens are opaque random strings, not JWTs: they can't be forged
 * offline, carry no data, and revoking one is just a database write.
 */
export const generateRefreshToken = (): string => randomBytes(48).toString('base64url');

/** Only the hash is persisted; a DB leak alone can't produce a valid token. */
export const hashRefreshToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

export const newFamilyId = (): string => randomUUID();

export const refreshTokenExpiry = (): Date =>
  new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
