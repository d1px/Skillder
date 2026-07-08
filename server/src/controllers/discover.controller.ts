import { type Request, type Response } from 'express';
import { z } from 'zod';
import * as discoverService from '../services/discover.service.js';
import { sendOk } from '../utils/respond.js';

export const discoverQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(25).default(10),
});

export const queue = async (req: Request, res: Response): Promise<void> => {
  const { limit } = req.validatedQuery as z.infer<typeof discoverQuerySchema>;
  const result = await discoverService.discoverQueue(req.user!.id, limit);
  sendOk(res, result);
};

export const likes = async (req: Request, res: Response): Promise<void> => {
  const result = await discoverService.likesReceived(req.user!.id);
  sendOk(res, result);
};
