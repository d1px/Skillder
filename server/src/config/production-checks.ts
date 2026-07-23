/**
 * Production readiness checks.
 *
 * Every managed service in this app sits behind an env gate that falls back to
 * a dev friendly default: no SMTP_URL logs emails instead of sending them, no
 * CLOUDINARY_URL writes uploads to local disk. That is exactly right for
 * development and dangerous in production, because the app keeps working while
 * quietly losing things:
 *
 *   - no SMTP  -> email verification and password reset silently do nothing
 *   - no Cloudinary -> avatars and certificates land on an ephemeral container
 *     disk and disappear on the next restart
 *
 * So we fail fast at boot instead of discovering it from a confused user.
 *
 * Kept as a pure function, separate from env.ts, so it can be tested without
 * spawning a process or stubbing process.exit.
 */

export interface ProductionCheckInput {
  MONGO_URI: string;
  CLIENT_ORIGIN: string;
  /** Optional in the schema: unset is the dev default, and the whole point. */
  SMTP_URL: string | undefined;
  CLOUDINARY_URL: string | undefined;
  JWT_ACCESS_SECRET: string;
  ALLOW_INCOMPLETE_PRODUCTION: boolean;
}

const isLocalHost = (value: string): boolean =>
  /(^|\/\/|@)(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|\/|$)/.test(value);

/**
 * Problems that must stop a production boot. Empty array means good to go.
 * `devSecret` is passed in so the caller owns the one literal.
 */
export const productionReadinessErrors = (
  input: ProductionCheckInput,
  devSecret: string,
): string[] => {
  const errors: string[] = [];

  // Never bypassable: shipping the dev signing key would let anyone mint a
  // valid session for any account.
  if (input.JWT_ACCESS_SECRET === devSecret) {
    errors.push(
      'JWT_ACCESS_SECRET is still the development default. Generate one:\n' +
        "  node -e \"console.log(require('crypto').randomBytes(48).toString('base64url'))\"",
    );
  }

  // The rest describe an incomplete deployment rather than an insecure one, so
  // they can be waived deliberately.
  if (input.ALLOW_INCOMPLETE_PRODUCTION) return errors;

  if (isLocalHost(input.MONGO_URI)) {
    errors.push('MONGO_URI still points at localhost. Point it at your managed database.');
  }

  if (isLocalHost(input.CLIENT_ORIGIN)) {
    errors.push('CLIENT_ORIGIN still points at localhost. Set it to your real domain.');
  }

  if (!input.SMTP_URL) {
    errors.push(
      'SMTP_URL is not set, so email would be written to the log instead of sent. ' +
        'Email verification and password reset would silently do nothing.',
    );
  }

  if (!input.CLOUDINARY_URL) {
    errors.push(
      'CLOUDINARY_URL is not set, so uploads would be written to the container disk ' +
        'and lost on the next restart.',
    );
  }

  return errors;
};

/** Human readable block for stderr, including how to waive the soft checks. */
export const formatReadinessErrors = (errors: string[]): string =>
  [
    'Refusing to start in production. Fix the following:',
    ...errors.map((e, i) => `  ${i + 1}. ${e}`),
    '',
    'If you are knowingly deploying without the managed services (a throwaway',
    'demo, for example), set ALLOW_INCOMPLETE_PRODUCTION=true. The',
    'JWT_ACCESS_SECRET check is never waived.',
    '',
  ].join('\n');
