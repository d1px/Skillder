import { type Request, type Response } from 'express';
import * as notificationService from '../services/notification.service.js';
import { sendOk } from '../utils/respond.js';

export const list = async (req: Request, res: Response): Promise<void> => {
  sendOk(res, await notificationService.listNotifications(req.user!.id));
};

export const markAllRead = async (req: Request, res: Response): Promise<void> => {
  await notificationService.markAllRead(req.user!.id);
  sendOk(res, null, 'Notifications marked read');
};
