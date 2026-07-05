import { type NextFunction, type Request, type Response } from 'express';
import { z, type ZodType } from 'zod';
import { ApiError } from '../utils/api-error.js';

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
}

/**
 * Every route validates its inputs through this middleware — no handler ever
 * reads a raw, unvalidated value. On success, req.body/req.params are
 * REPLACED with the parsed output, so Zod transforms (trim, toLowerCase)
 * apply and unknown keys are stripped (Zod objects strip by default).
 * On failure: 400 with per-field details the client can map onto form errors.
 *
 * Query strings will get their own treatment when the first query-validated
 * route lands (Express 5 makes req.query read-only, so parsed queries live
 * elsewhere).
 */
export const validate =
  (schemas: ValidationSchemas) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        next(ApiError.badRequest('Validation failed', z.flattenError(result.error).fieldErrors));
        return;
      }
      req.body = result.data;
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        next(ApiError.badRequest('Validation failed', z.flattenError(result.error).fieldErrors));
        return;
      }
      Object.assign(req.params, result.data);
    }

    next();
  };
