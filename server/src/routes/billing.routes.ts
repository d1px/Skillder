import { Router } from 'express';
import * as billingController from '../controllers/billing.controller.js';
import { requireAuth } from '../middleware/auth.js';

/** Premium subscription: check status, subscribe, cancel. All require a login. */
export const billingRouter: Router = Router();

billingRouter.get('/status', requireAuth, billingController.status);
billingRouter.post('/subscribe', requireAuth, billingController.subscribe);
billingRouter.post('/cancel', requireAuth, billingController.cancel);
