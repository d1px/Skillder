import { BADGE_IDS } from '@skillder/shared';
import { type Request, type Response } from 'express';
import { z } from 'zod';
import * as discoverService from '../services/discover.service.js';
import { sendOk } from '../utils/respond.js';

export const discoverQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(25).default(10),
  // Free skill search.
  search: z.string().trim().max(60).optional(),
  // Advanced (premium) filters, accepted here, enforced in the service.
  city: z.string().trim().max(80).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  certifiedOnly: z.coerce.boolean().optional(),
  badge: z.enum(BADGE_IDS).optional(),
});

export const queue = async (req: Request, res: Response): Promise<void> => {
  const { limit, ...filters } = req.validatedQuery as z.infer<typeof discoverQuerySchema>;
  const result = await discoverService.discoverQueue(req.user!.id, limit, filters);
  sendOk(res, result);
};

export const likes = async (req: Request, res: Response): Promise<void> => {
  const result = await discoverService.likesReceived(req.user!.id);
  sendOk(res, result);
};
