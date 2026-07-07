import {
  type ProposeSessionInput,
  type RespondSessionInput,
  type ReviewInput,
} from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as reviewService from '../services/review.service.js';
import * as sessionService from '../services/session.service.js';
import { sendOk } from '../utils/respond.js';

export const propose = async (req: Request, res: Response): Promise<void> => {
  const session = await sessionService.proposeSession(
    req.params.matchId as string,
    req.user!.id,
    req.body as ProposeSessionInput,
  );
  sendOk(res, session, 'Session proposed', 201);
};

export const list = async (req: Request, res: Response): Promise<void> => {
  const sessions = await sessionService.listSessions(req.params.matchId as string, req.user!.id);
  sendOk(res, sessions);
};

export const respond = async (req: Request, res: Response): Promise<void> => {
  const session = await sessionService.respondToSession(
    req.params.id as string,
    req.user!.id,
    req.body as RespondSessionInput,
  );
  sendOk(res, session, 'Session updated');
};

export const review = async (req: Request, res: Response): Promise<void> => {
  const result = await reviewService.createReview(
    req.params.id as string,
    req.user!.id,
    req.body as ReviewInput,
  );
  sendOk(res, result, 'Review submitted', 201);
};
