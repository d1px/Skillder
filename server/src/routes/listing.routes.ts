import {
  browseListingsQuerySchema,
  createListingSchema,
  updateListingSchema,
} from '@skillder/shared';
import { Router } from 'express';
import * as listingController from '../controllers/listing.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectIdParams } from '../utils/params.js';

export const listingsRouter: Router = Router();

// Browse + detail are public: listings are the shop window (and later, SEO).
listingsRouter.get('/', validate({ query: browseListingsQuerySchema }), listingController.browse);
listingsRouter.get('/:id', validate({ params: objectIdParams }), listingController.detail);

// Managing listings requires an account; ownership is enforced in the service.
listingsRouter.post(
  '/',
  requireAuth,
  validate({ body: createListingSchema }),
  listingController.create,
);
listingsRouter.patch(
  '/:id',
  requireAuth,
  validate({ params: objectIdParams, body: updateListingSchema }),
  listingController.update,
);
listingsRouter.delete(
  '/:id',
  requireAuth,
  validate({ params: objectIdParams }),
  listingController.remove,
);
