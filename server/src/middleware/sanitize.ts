import { type NextFunction, type Request, type Response } from 'express';

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (typeof value !== 'object' || value === null) return false;
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

const clean = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(clean);
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith('$') && !key.includes('.'))
        .map(([key, val]) => [key, clean(val)]),
    );
  }
  return value;
};

/**
 * NoSQL-injection guard: strips `$`-prefixed and dotted keys from the request
 * body so payloads like `{ "email": { "$gt": "" } }` can never reach a
 * Mongo query as an operator.
 *
 * This replaces the abandoned `express-mongo-sanitize`, which crashes on
 * Express 5 (it assigns to `req.query`, now a read-only getter). Query
 * strings don't need this treatment: the app uses Express's "simple" query
 * parser, so query values are always flat strings — and every route
 * additionally validates query/params/body through Zod schemas that
 * whitelist expected keys.
 */
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body !== undefined) {
    req.body = clean(req.body);
  }
  next();
};
