import { join, resolve } from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { env, isProd, isTest } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { sanitizeInput } from './middleware/sanitize.js';
import { adminRouter } from './routes/admin.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { billingRouter } from './routes/billing.routes.js';
import { certificatesRouter } from './routes/certificate.routes.js';
import { discoverRouter, matchesRouter, swipesRouter } from './routes/discover.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { listingsRouter } from './routes/listing.routes.js';
import { conversationsRouter, messagesRouter } from './routes/message.routes.js';
import { notificationsRouter } from './routes/notification.routes.js';
import { reportsRouter } from './routes/report.routes.js';
import { reputationRouter } from './routes/reputation.routes.js';
import { matchSessionsRouter, sessionsRouter } from './routes/session.routes.js';
import { settingsRouter } from './routes/settings.routes.js';
import { usersRouter } from './routes/user.routes.js';
import { uploadDir } from './services/upload.service.js';

/**
 * Builds the Express app without binding a port or touching the database,
 * so tests can drive it directly through supertest.
 */
export const createApp = (): Express => {
  const app = express();

  app.disable('x-powered-by');
  // Behind a TLS-terminating proxy (Render/Fly/etc.) in production, trust the
  // first hop so `secure` cookies and req.protocol reflect the real HTTPS.
  if (isProd) app.set('trust proxy', 1);
  // Flat string query values only, closes the nested-object injection
  // vector that the "extended" parser (qs) opens up.
  app.set('query parser', 'simple');

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());
  app.use(sanitizeInput);

  if (!isTest) {
    app.use(pinoHttp({ logger }));
  }

  app.use('/api/health', healthRouter);
  app.use('/api/settings', settingsRouter);
  app.use('/api/auth', authRouter);
  // Reputation (public :id/reputation, authed :id/endorse) BEFORE the /me router.
  app.use('/api/users', reputationRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/listings', listingsRouter);
  app.use('/api/discover', discoverRouter);
  app.use('/api/swipes', swipesRouter);
  app.use('/api/matches', matchesRouter);
  app.use('/api/matches', messagesRouter);
  app.use('/api/matches', matchSessionsRouter);
  app.use('/api/sessions', sessionsRouter);
  app.use('/api/conversations', conversationsRouter);
  app.use('/api/billing', billingRouter);
  app.use('/api/certificates', certificatesRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/reports', reportsRouter);

  // Local-disk avatars (dev fallback). With Cloudinary configured, avatar
  // URLs are absolute and this mount simply never matches.
  app.use('/uploads', express.static(uploadDir, { dotfiles: 'deny', maxAge: '7d' }));

  // Production single-container mode: serve the built SPA same-origin so the
  // whole app runs on one port with no CORS. Hashed assets get a long cache;
  // any non-API GET falls back to index.html so client-side routing works on
  // deep links and refreshes. Unset in dev/test, Vite serves the client.
  if (env.CLIENT_DIST) {
    const clientDist = resolve(env.CLIENT_DIST);
    app.use(express.static(clientDist, { index: false, maxAge: '1h' }));

    const spaFallback = (req: Request, res: Response, next: NextFunction): void => {
      if (
        req.method !== 'GET' ||
        req.path.startsWith('/api') ||
        req.path.startsWith('/uploads') ||
        req.path.startsWith('/socket.io')
      ) {
        next();
        return;
      }
      res.sendFile(join(clientDist, 'index.html'));
    };
    app.use(spaFallback);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
