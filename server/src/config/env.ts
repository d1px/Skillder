import { config } from 'dotenv';
import { z } from 'zod';
import { formatReadinessErrors, productionReadinessErrors } from './production-checks.js';

config({ quiet: true });

/**
 * Dev-only fallback so `pnpm dev` works without a .env file. The guard below
 * kills the process if this ever reaches production.
 */
const DEV_ACCESS_SECRET = 'skillder-dev-access-secret-change-me-in-production!!';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  // 4000, not 5000, macOS AirPlay Receiver (ControlCenter) squats on 5000
  // and answers HTTP 403, which cost this project an hour of debugging.
  PORT: z.coerce.number().int().positive().default(4000),
  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/skillder'),
  CLIENT_ORIGIN: z.url().default('http://localhost:5173'),
  /**
   * Extra origins allowed by CORS, comma separated. Native wrapper origins are
   * always allowed (see app.ts); this is for anything else, such as a staging
   * front end pointed at this API.
   */
  CORS_EXTRA_ORIGINS: z.string().default(''),
  /**
   * Waives the production readiness checks for managed services (database,
   * SMTP, Cloudinary). Intended for throwaway demos. The JWT secret check is
   * never waived. See config/production-checks.ts.
   */
  ALLOW_INCOMPLETE_PRODUCTION: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

  /** Signs the 15-minute access JWTs. Min 32 chars of entropy. */
  JWT_ACCESS_SECRET: z.string().min(32).default(DEV_ACCESS_SECRET),
  /** Access token lifetime in seconds (default 15 minutes). */
  ACCESS_TOKEN_TTL_SEC: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60),
  /** Refresh token lifetime in days (default 7). */
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(7),
  /** bcrypt cost factor. 12 ≈ 250ms per hash, slow for attackers, fine for logins. */
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),

  /**
   * Cloudinary connection string (cloudinary://key:secret@cloud). When unset,
   * avatar uploads fall back to local disk under UPLOAD_DIR.
   */
  CLOUDINARY_URL: z.string().startsWith('cloudinary://').optional(),
  /** Local-disk fallback directory for uploads, relative to the server cwd. */
  UPLOAD_DIR: z.string().min(1).default('uploads'),

  /**
   * Stripe secret key. When unset (local/dev), billing uses the mock payment
   * provider that activates premium instantly, no payment account required.
   */
  STRIPE_SECRET_KEY: z.string().startsWith('sk_').optional(),

  /**
   * Absolute (or cwd-relative) path to the built client (`client/dist`). When
   * set, the production single-container deploy, the server serves the SPA
   * and its assets, so the whole app runs same-origin on one port. Unset in
   * dev/test, where Vite serves the client and proxies /api.
   */
  CLIENT_DIST: z.string().min(1).optional(),

  /**
   * SMTP connection string for transactional email (smtp://localhost:1025 for
   * the docker Mailpit; a real provider in production). When unset, emails are
   * serialised + logged instead of sent, same code path, no SMTP required.
   */
  SMTP_URL: z.string().startsWith('smtp').optional(),
  /** From header on every email. */
  EMAIL_FROM: z.string().min(3).default('Skillder <hello@skillder.app>'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // The logger depends on a valid env, so this bootstrap failure writes to
  // stderr directly, the one place console-style output is unavoidable.
  process.stderr.write(`Invalid environment variables:\n${z.prettifyError(parsed.error)}\n`);
  process.exit(1);
}

export const env = parsed.data;

export const isDev = env.NODE_ENV === 'development';
export const isTest = env.NODE_ENV === 'test';
export const isProd = env.NODE_ENV === 'production';

if (isProd) {
  const problems = productionReadinessErrors(
    {
      MONGO_URI: env.MONGO_URI,
      CLIENT_ORIGIN: env.CLIENT_ORIGIN,
      SMTP_URL: env.SMTP_URL,
      CLOUDINARY_URL: env.CLOUDINARY_URL,
      JWT_ACCESS_SECRET: env.JWT_ACCESS_SECRET,
      ALLOW_INCOMPLETE_PRODUCTION: env.ALLOW_INCOMPLETE_PRODUCTION,
    },
    DEV_ACCESS_SECRET,
  );

  if (problems.length > 0) {
    process.stderr.write(formatReadinessErrors(problems));
    process.exit(1);
  }
}
