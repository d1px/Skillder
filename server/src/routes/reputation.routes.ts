import { endorseSchema } from '@skillder/shared';
import { Router } from 'express';
import { z } from 'zod';
import * as reputationController from '../controllers/reputation.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const idParams = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid user id'),
});

/**
 * Mounted at /api/users BEFORE the /me router. Reputation is public (with
 * viewer-aware endorsement flags); endorsing requires auth.
 */
export const reputationRouter: Router = Router();

reputationRouter.get(
  '/:id/reputation',
  optionalAuth,
  validate({ params: idParams }),
  reputationController.reputation,
);

reputationRouter.post(
  '/:id/endorse',
  requireAuth,
  validate({ params: idParams, body: endorseSchema }),
  reputationController.endorse,
);
