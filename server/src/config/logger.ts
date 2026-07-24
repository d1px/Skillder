import { pino } from 'pino';
import { env, isDev } from './env.js';

export const logger = pino({
  level: env.LOG_LEVEL,
  // pino-http logs the full request, which includes the Authorization header
  // (a bearer access token) and the Cookie header (the refresh token). Left
  // alone, every request would write live credentials into the logs. Redact
  // them at the source so no call site can leak one by accident.
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
    censor: '[redacted]',
  },
  // Pretty output is a dev-only affordance; production emits raw JSON lines
  // that log aggregators can ingest.
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'HH:MM:ss' },
    },
  }),
});
