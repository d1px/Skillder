import { swipeSchema } from '@skillder/shared';
import { Router } from 'express';
import * as discoverController from '../controllers/discover.controller.js';
import * as swipeController from '../controllers/swipe.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectIdParams } from '../utils/params.js';

/** The matching loop: deck → swipe → matches. All require a logged-in, onboarded user. */

export const discoverRouter: Router = Router();
discoverRouter.get(
  '/',
  requireAuth,
  validate({ query: discoverController.discoverQuerySchema }),
  discoverController.queue,
);
// "See who liked you", premium sees profiles, free sees the count only.
discoverRouter.get('/likes', requireAuth, discoverController.likes);

export const swipesRouter: Router = Router();
swipesRouter.post('/', requireAuth, validate({ body: swipeSchema }), swipeController.create);

export const matchesRouter: Router = Router();
matchesRouter.get('/', requireAuth, swipeController.matches);
matchesRouter.delete(
  '/:id',
  requireAuth,
  validate({ params: objectIdParams }),
  swipeController.removeMatch,
);
