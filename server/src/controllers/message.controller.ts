import { type SendMessageInput } from '@skillder/shared';
import { type Request, type Response } from 'express';
import { z } from 'zod';
import * as messageService from '../services/message.service.js';
import { sendOk } from '../utils/respond.js';

export const messagesQuerySchema = z.object({
  before: z.iso.datetime().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(30),
});

export const listConversations = async (req: Request, res: Response): Promise<void> => {
  const conversations = await messageService.listConversations(req.user!.id);
  sendOk(res, conversations);
};

export const getMessages = async (req: Request, res: Response): Promise<void> => {
  const query = req.validatedQuery as z.infer<typeof messagesQuerySchema>;
  const messages = await messageService.getMessages(req.params.matchId as string, req.user!.id, {
    before: query.before,
    limit: query.limit,
  });
  sendOk(res, messages);
};

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  const message = await messageService.sendMessage(
    req.params.matchId as string,
    req.user!.id,
    req.body as SendMessageInput,
  );
  sendOk(res, message, 'Message sent', 201);
};

export const markRead = async (req: Request, res: Response): Promise<void> => {
  await messageService.markRead(req.params.matchId as string, req.user!.id);
  sendOk(res, null, 'Marked as read');
};
