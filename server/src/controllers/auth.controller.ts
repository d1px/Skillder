import { type AuthResponse, type LoginInput, type RegisterInput } from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as authService from '../services/auth.service.js';
import { REFRESH_COOKIE, refreshCookieOptions } from '../services/token.service.js';
import { ApiError } from '../utils/api-error.js';
import { sendOk } from '../utils/respond.js';

/**
 * Controllers stay thin: pull validated input, call the service, shape the
 * HTTP response (status, cookie, envelope). All decisions live in the service.
 */

const sendAuthResult = (
  res: Response,
  result: authService.AuthResult,
  message: string,
  statusCode = 200,
): void => {
  res.cookie(REFRESH_COOKIE, result.refreshToken, refreshCookieOptions);
  const body: AuthResponse = { user: result.user, accessToken: result.accessToken };
  sendOk(res, body, message, statusCode);
};

export const register = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.register(req.body as RegisterInput);
  sendAuthResult(res, result, 'Account created', 201);
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.login(req.body as LoginInput);
  sendAuthResult(res, result, 'Logged in');
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  const rawToken = (req.cookies as Record<string, string | undefined>)[REFRESH_COOKIE];
  if (!rawToken) {
    throw ApiError.unauthorized('No refresh token');
  }
  const result = await authService.refresh(rawToken);
  sendAuthResult(res, result, 'Session refreshed');
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  const rawToken = (req.cookies as Record<string, string | undefined>)[REFRESH_COOKIE];
  if (rawToken) {
    await authService.logout(rawToken);
  }
  res.clearCookie(REFRESH_COOKIE, { ...refreshCookieOptions, maxAge: 0 });
  sendOk(res, null, 'Logged out');
};

export const me = async (req: Request, res: Response): Promise<void> => {
  // requireAuth guarantees req.user here
  const user = await authService.getAuthUser(req.user!.id);
  sendOk(res, user);
};
