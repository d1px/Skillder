import { type Request, type Response } from 'express';
import * as certificateService from '../services/completion-certificate.service.js';
import { sendOk } from '../utils/respond.js';

export const listMine = async (req: Request, res: Response): Promise<void> => {
  const certificates = await certificateService.listForUser(req.user!.id);
  sendOk(res, { certificates });
};

export const getOne = async (req: Request, res: Response): Promise<void> => {
  const certificate = await certificateService.getForUser(
    req.user!.id,
    req.params.serial as string,
  );
  sendOk(res, certificate);
};
