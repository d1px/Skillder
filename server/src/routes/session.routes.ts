import { proposeSessionSchema, respondSessionSchema, reviewSchema } from '@skillder/shared';
import { Router } from 'express';
import { z } from 'zod';
import * as sessionController from '../controllers/session.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const matchParams = z.object({
  matchId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid conversation id'),
});
const idParams = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid session id'),
});

/** Mounted at /api/matches — sessions belonging to a conversation. */
export const matchSessionsRouter: Router = Router();
matchSessionsRouter.get(
  '/:matchId/sessions',
  requireAuth,
  validate({ params: matchParams }),
  sessionController.list,
);
matchSessionsRouter.post(
  '/:matchId/sessions',
  requireAuth,
  validate({ params: matchParams, body: proposeSessionSchema }),
  sessionController.propose,
);

/** Mounted at /api/sessions — acting on a single session. */
export const sessionsRouter: Router = Router();
sessionsRouter.post(
  '/:id/respond',
  requireAuth,
  validate({ params: idParams, body: respondSessionSchema }),
  sessionController.respond,
);
sessionsRouter.post(
  '/:id/review',
  requireAuth,
  validate({ params: idParams, body: reviewSchema }),
  sessionController.review,
);
