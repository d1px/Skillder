import { type EndorseInput } from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as endorsementService from '../services/endorsement.service.js';
import * as reviewService from '../services/review.service.js';
import { sendOk } from '../utils/respond.js';

export const reputation = async (req: Request, res: Response): Promise<void> => {
  const data = await reviewService.getReputation(req.params.id as string, req.user?.id);
  sendOk(res, data);
};

export const endorse = async (req: Request, res: Response): Promise<void> => {
  const { skill } = req.body as EndorseInput;
  await endorsementService.endorseSkill(req.params.id as string, req.user!.id, skill);
  sendOk(res, null, 'Endorsed');
};
