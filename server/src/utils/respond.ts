import { type ApiEnvelope } from '@skillder/shared';
import { type Response } from 'express';

/** Sends the standard success envelope. Every 2xx response goes through here. */
export const sendOk = <T>(res: Response, data: T, message = 'OK', statusCode = 200): void => {
  const body: ApiEnvelope<T> = { success: true, data, message, error: null };
  res.status(statusCode).json(body);
};
