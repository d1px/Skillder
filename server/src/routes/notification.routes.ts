import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller.js';
import { requireAuth } from '../middleware/auth.js';

/** The bell: fetch the feed, mark everything read. */
export const notificationsRouter: Router = Router();

notificationsRouter.get('/', requireAuth, notificationController.list);
notificationsRouter.post('/read', requireAuth, notificationController.markAllRead);
