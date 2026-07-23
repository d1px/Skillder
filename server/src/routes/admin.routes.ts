import {
  adminListingsQuerySchema,
  adminReportsQuerySchema,
  adminUsersQuerySchema,
  resolveReportSchema,
  suspendUserSchema,
  updateForcedThemeSchema,
} from '@skillder/shared';
import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import * as reportController from '../controllers/report.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectIdParams } from '../utils/params.js';

/**
 * Admin/moderation API. Every route is gated by requireAuth → requireRole,
 * applied once at the router level so no handler can be reached without the
 * admin role.
 */
export const adminRouter: Router = Router();

adminRouter.use(requireAuth, requireRole('admin'));

adminRouter.get('/stats', adminController.stats);

// App wide theme: force light/dark on everyone, or null to hand the choice back.
adminRouter.patch(
  '/theme',
  validate({ body: updateForcedThemeSchema }),
  adminController.setForcedTheme,
);

adminRouter.get('/users', validate({ query: adminUsersQuerySchema }), adminController.users);
adminRouter.patch(
  '/users/:id/suspend',
  validate({ params: objectIdParams, body: suspendUserSchema }),
  adminController.suspendUser,
);

adminRouter.get(
  '/listings',
  validate({ query: adminListingsQuerySchema }),
  adminController.listings,
);
adminRouter.delete(
  '/listings/:id',
  validate({ params: objectIdParams }),
  adminController.removeListing,
);

adminRouter.get('/reports', validate({ query: adminReportsQuerySchema }), reportController.list);
adminRouter.patch(
  '/reports/:id',
  validate({ params: objectIdParams, body: resolveReportSchema }),
  reportController.resolve,
);
