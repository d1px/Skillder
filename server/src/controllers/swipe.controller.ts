import { type SwipeInput } from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as swipeService from '../services/swipe.service.js';
import { sendOk } from '../utils/respond.js';

export const create = async (req: Request, res: Response): Promise<void> => {
  const result = await swipeService.createSwipe(req.user!.id, req.body as SwipeInput);
  sendOk(res, result, result.match ? "It's a match!" : 'Swipe recorded', 201);
};

export const matches = async (req: Request, res: Response): Promise<void> => {
  const result = await swipeService.listMatches(req.user!.id);
  sendOk(res, result);
};
