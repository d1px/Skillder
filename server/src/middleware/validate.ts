import { type NextFunction, type Request, type Response } from 'express';
import { z, type ZodType } from 'zod';
import { ApiError } from '../utils/api-error.js';

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

/**
 * Every route validates its inputs through this middleware — no handler ever
 * reads a raw, unvalidated value. On success, req.body/req.params are
 * REPLACED with the parsed output, so Zod transforms (trim, toLowerCase,
 * coercion) apply and unknown keys are stripped (Zod objects strip by
 * default). Query strings can't be written back (Express 5 makes req.query a
 * read-only getter), so their parsed result lands on req.validatedQuery.
 * On failure: 400 with per-field details the client can map onto form errors.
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

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        next(ApiError.badRequest('Validation failed', z.flattenError(result.error).fieldErrors));
        return;
      }
      req.validatedQuery = result.data;
    }

    next();
  };
