import {
  type AdminListingsQuery,
  type AdminUsersQuery,
  type SuspendUserInput,
  type UpdateForcedThemeInput,
} from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as adminService from '../services/admin.service.js';
import * as settingsService from '../services/settings.service.js';
import { sendOk } from '../utils/respond.js';

export const stats = async (_req: Request, res: Response): Promise<void> => {
  sendOk(res, await adminService.getStats());
};

export const users = async (req: Request, res: Response): Promise<void> => {
  const query = req.validatedQuery as AdminUsersQuery;
  sendOk(res, await adminService.listUsers(query));
};

export const suspendUser = async (req: Request, res: Response): Promise<void> => {
  const { suspended } = req.body as SuspendUserInput;
  const row = await adminService.setUserSuspended(req.user!.id, req.params.id as string, suspended);
  sendOk(res, row, suspended ? 'User suspended' : 'User reactivated');
};

export const listings = async (req: Request, res: Response): Promise<void> => {
  const query = req.validatedQuery as AdminListingsQuery;
  sendOk(res, await adminService.listListings(query));
};

export const removeListing = async (req: Request, res: Response): Promise<void> => {
  await adminService.removeListing(req.params.id as string);
  sendOk(res, null, 'Listing removed');
};

export const setForcedTheme = async (req: Request, res: Response): Promise<void> => {
  const { forcedTheme } = req.body as UpdateForcedThemeInput;
  const settings = await settingsService.setForcedTheme(forcedTheme);
  sendOk(
    res,
    settings,
    forcedTheme ? `Everyone now sees the ${forcedTheme} theme` : 'Users choose their own theme',
  );
};
