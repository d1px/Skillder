import { type UserRole } from '@skillder/shared';
import { type NextFunction, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { verifyAccessToken } from '../services/token.service.js';
import { ApiError } from '../utils/api-error.js';

/**
 * Verifies the Bearer access token and attaches `req.user`.
 * Distinguishes "expired" from "invalid" in the message so the client
 * interceptor knows a refresh is worth attempting — the status is 401 either
 * way, and both fail closed.
 */
export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(ApiError.unauthorized('Missing access token'));
    return;
  }

  try {
    const payload = verifyAccessToken(header.slice('Bearer '.length));
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    next(
      err instanceof jwt.TokenExpiredError
        ? ApiError.unauthorized('Access token expired')
        : ApiError.unauthorized('Invalid access token'),
    );
  }
};

/**
 * Attaches `req.user` if a valid token is present, but never rejects. For
 * routes that are public yet richer when signed in (e.g. a profile's
 * reputation showing "you endorsed this").
 */
export const optionalAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const payload = verifyAccessToken(header.slice('Bearer '.length));
      req.user = { id: payload.sub, role: payload.role };
    } catch {
      // Ignore — an invalid/expired token just means "treat as anonymous".
    }
  }
  next();
};

/** Role gate — mount AFTER requireAuth. 403, not 401: we know who you are, you just can't do this. */
export const requireRole =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized('Missing access token'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(ApiError.forbidden('You do not have permission to do this'));
      return;
    }
    next();
  };
