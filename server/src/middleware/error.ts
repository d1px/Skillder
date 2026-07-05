import { type ApiEnvelope } from '@skillder/shared';
import { type NextFunction, type Request, type Response } from 'express';
import { MulterError } from 'multer';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/api-error.js';

/** Multer throws its own error type; translate the common cases into 400s. */
const fromMulterError = (err: MulterError): ApiError =>
  err.code === 'LIMIT_FILE_SIZE'
    ? ApiError.badRequest('Image must be 5MB or smaller')
    : ApiError.badRequest(err.message);

/** Mounted after all routes: turns unknown paths into a 404 ApiError. */
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

/**
 * The single place errors become HTTP responses. Express 5 identifies an
 * error handler by its 4-argument signature, so `_next` must stay even
 * though it is unused.
 */
export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const apiError =
    err instanceof ApiError
      ? err
      : err instanceof MulterError
        ? fromMulterError(err)
        : ApiError.internal();

  if (apiError.statusCode >= 500) {
    logger.error({ err, method: req.method, url: req.originalUrl }, 'Unhandled error');
  }

  const body: ApiEnvelope<null> = {
    success: false,
    data: null,
    message: apiError.message,
    error: { code: apiError.statusCode, details: apiError.details },
  };
  res.status(apiError.statusCode).json(body);
};
