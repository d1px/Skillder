import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '@skillder/shared';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as authController from '../controllers/auth.controller.js';
import { isTest } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ApiError } from '../utils/api-error.js';

/**
 * Strict limiter for credential endpoints: 20 attempts / 15 min per IP slows
 * password stuffing to uselessness. Refresh gets its own, looser limiter,
 * every open tab refreshes every ~15 min, so it must not starve real users.
 * Skipped under test: rate limiting is config, not logic worth flaky tests.
 */
const credentialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
  handler: (_req, _res, next) =>
    next(ApiError.tooManyRequests('Too many attempts, try again later')),
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTest,
  handler: (_req, _res, next) =>
    next(ApiError.tooManyRequests('Too many attempts, try again later')),
});

export const authRouter: Router = Router();

authRouter.post(
  '/register',
  credentialLimiter,
  validate({ body: registerSchema }),
  authController.register,
);
authRouter.post('/login', credentialLimiter, validate({ body: loginSchema }), authController.login);
authRouter.post('/refresh', refreshLimiter, authController.refresh);
authRouter.post('/logout', refreshLimiter, authController.logout);
authRouter.get('/me', requireAuth, authController.me);

// Password reset, both behind the strict limiter: forgot sends email (spam
// vector), reset accepts guesses (brute-force vector).
authRouter.post(
  '/forgot',
  credentialLimiter,
  validate({ body: forgotPasswordSchema }),
  authController.forgotPassword,
);
authRouter.post(
  '/reset',
  credentialLimiter,
  validate({ body: resetPasswordSchema }),
  authController.resetPassword,
);

// Email verification, request needs a session (we email the account's own
// address); confirm is public (the link lands wherever the email was opened).
// Both behind the strict limiter: send is a spam vector, confirm accepts guesses.
authRouter.post(
  '/verify-email/request',
  credentialLimiter,
  requireAuth,
  authController.requestEmailVerification,
);
authRouter.post(
  '/verify-email',
  credentialLimiter,
  validate({ body: verifyEmailSchema }),
  authController.verifyEmail,
);
