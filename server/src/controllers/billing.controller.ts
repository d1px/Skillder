import { type Request, type Response } from 'express';
import * as billingService from '../services/billing.service.js';
import { sendOk } from '../utils/respond.js';

export const status = async (req: Request, res: Response): Promise<void> => {
  const subscription = await billingService.getSubscription(req.user!.id);
  sendOk(res, subscription);
};

export const subscribe = async (req: Request, res: Response): Promise<void> => {
  const subscription = await billingService.subscribe(req.user!.id);
  sendOk(res, subscription, 'Welcome to Premium');
};

export const cancel = async (req: Request, res: Response): Promise<void> => {
  const subscription = await billingService.cancel(req.user!.id);
  sendOk(res, subscription, 'Subscription canceled');
};
