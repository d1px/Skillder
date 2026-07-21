import { Router } from 'express';
import * as certificateController from '../controllers/certificate.controller.js';
import { requireAuth } from '../middleware/auth.js';

/**
 * Completion certificates (diplomas). Auto-issued on session completion, so
 * there is no create endpoint — only reads, and only of your own diplomas.
 */
export const certificatesRouter: Router = Router();

certificatesRouter.use(requireAuth);

certificatesRouter.get('/', certificateController.listMine);
certificatesRouter.get('/:serial', certificateController.getOne);
