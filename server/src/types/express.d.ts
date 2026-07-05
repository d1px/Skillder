import { type UserRole } from '@skillder/shared';

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth after verifying the access token. */
      user?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

export {};
