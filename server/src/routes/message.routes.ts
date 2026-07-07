import { sendMessageSchema } from '@skillder/shared';
import { Router } from 'express';
import { z } from 'zod';
import * as messageController from '../controllers/message.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const matchParams = z.object({
  matchId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid conversation id'),
});

/** GET /api/conversations — the inbox list. */
export const conversationsRouter: Router = Router();
conversationsRouter.get('/', requireAuth, messageController.listConversations);

/** Mounted at /api/matches — the per-conversation message endpoints. */
export const messagesRouter: Router = Router();

messagesRouter.get(
  '/:matchId/messages',
  requireAuth,
  validate({ params: matchParams, query: messageController.messagesQuerySchema }),
  messageController.getMessages,
);

messagesRouter.post(
  '/:matchId/messages',
  requireAuth,
  validate({ params: matchParams, body: sendMessageSchema }),
  messageController.sendMessage,
);

messagesRouter.post(
  '/:matchId/read',
  requireAuth,
  validate({ params: matchParams }),
  messageController.markRead,
);
