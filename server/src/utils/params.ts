import { z } from 'zod';

/**
 * Route-param schema for MongoDB ids. Validating the shape up front turns
 * "GET /api/listings/banana" into a clean 400 instead of a Mongoose
 * CastError bubbling up as an opaque 500.
 */
export const objectIdParams = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id'),
});
