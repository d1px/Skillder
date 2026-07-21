import { z } from 'zod';
// `import type` (not inline `{ type … }`) so the statement is fully erased at
// compile time, avoids a runtime circular import with index.ts's re-export.
import type { UserRole } from './index.js';

/**
 * Auth request schemas, the single source of truth for what the API accepts.
 * The server validates requests with them (validate middleware) and the client
 * wires them into react-hook-form resolvers, so both sides always agree on
 * what "valid" means.
 */

/**
 * Strong-password policy, shared by sign-up and reset so both enforce the same
 * bar: at least 10 characters with a lowercase letter, an uppercase letter, a
 * number and a symbol. Login stays lenient, the account already exists.
 */
export const strongPasswordSchema = z
  .string()
  .min(10, 'Password needs at least 10 characters')
  .max(128, 'Password is too long')
  .regex(/[a-z]/, 'Add at least one lowercase letter')
  .regex(/[A-Z]/, 'Add at least one uppercase letter')
  .regex(/[0-9]/, 'Add at least one number')
  .regex(/[^A-Za-z0-9]/, 'Add at least one symbol (like ! ? @ #)');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name needs at least 2 characters').max(80, 'Name is too long'),
  email: z.email('Enter a valid email address').max(254).toLowerCase(),
  password: strongPasswordSchema,
});

export const loginSchema = z.object({
  email: z.email('Enter a valid email address').max(254).toLowerCase(),
  password: z.string().min(1, 'Enter your password').max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/** POST /api/auth/forgot, always answers 200, never reveals if the email exists. */
export const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address').max(254).toLowerCase(),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

/** POST /api/auth/reset, the token arrives via the emailed link. */
export const resetPasswordSchema = z.object({
  token: z.string().min(32, 'Invalid reset link').max(200),
  password: strongPasswordSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/** POST /api/auth/verify-email, the token arrives via the emailed link. */
export const verifyEmailSchema = z.object({
  token: z.string().min(32, 'Invalid verification link').max(200),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

/** The user object the API sends to clients, never includes the password hash. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isPremium: boolean;
  /** True once the emailed verification link is confirmed, earns the badge. */
  emailVerified: boolean;
  /** Gates the app shell: false → the client routes to /onboarding. */
  onboardingCompleted: boolean;
  avatarUrl: string | null;
  createdAt: string;
}

/** Payload of POST /api/auth/register, /login and /refresh. */
export interface AuthResponse {
  user: AuthUser;
  /** Short-lived JWT, kept in memory on the client, never in storage. */
  accessToken: string;
}
