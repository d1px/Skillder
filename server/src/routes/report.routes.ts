import { createReportSchema } from '@skillder/shared';
import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

/** Members file reports here; admins review them under /api/admin/reports. */
export const reportsRouter: Router = Router();

reportsRouter.post(
  '/',
  requireAuth,
  validate({ body: createReportSchema }),
  reportController.create,
);
