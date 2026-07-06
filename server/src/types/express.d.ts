import { type UserRole } from '@skillder/shared';

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth after verifying the access token. */
      user?: {
        id: string;
        role: UserRole;
      };
      /**
       * Parsed output of the validate middleware's query schema. Express 5
       * makes req.query a read-only getter, so the validated result lives
       * here instead; controllers cast it to the schema's inferred type.
       */
      validatedQuery?: unknown;
    }
  }
}

export {};
