import { Router } from 'express';
import { type Request, type Response } from 'express';
import * as settingsService from '../services/settings.service.js';
import { sendOk } from '../utils/respond.js';

/**
 * Public, read-only app settings. Every client (guests included) reads this on
 * boot so an admin-forced theme applies before login.
 */
export const settingsRouter: Router = Router();

settingsRouter.get('/', async (_req: Request, res: Response): Promise<void> => {
  sendOk(res, await settingsService.getAppSettings());
});
