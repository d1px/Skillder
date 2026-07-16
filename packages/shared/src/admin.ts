import { z } from 'zod';
import type { CategoryId, SessionFormat } from './profile.js';
import type { Paginated } from './listing.js';
import type { UserRole } from './index.js';

/**
 * Admin/moderation contract. Everything here is behind `requireRole('admin')`
 * on the server; the client mirrors that with a role guard on the routes.
 */

/** Platform overview for the admin dashboard. */
export interface AdminStats {
  users: {
    total: number;
    premium: number;
    suspended: number;
    admins: number;
    newThisWeek: number;
  };
  listings: { total: number; active: number };
  matches: number;
  sessions: { total: number; completed: number };
  reviews: number;
  /** Reports awaiting review — the moderation queue's headline number. */
  reportsOpen: number;
}

/** One row in the admin user table. */
export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isPremium: boolean;
  suspended: boolean;
  onboardingCompleted: boolean;
  rating: { average: number; count: number };
  createdAt: string;
}

/** One row in the admin listing-moderation table. */
export interface AdminListingRow {
  id: string;
  title: string;
  category: CategoryId;
  format: SessionFormat;
  isActive: boolean;
  createdAt: string;
  owner: { id: string; name: string; email: string };
}

export const adminUsersQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>;

export const adminListingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type AdminListingsQuery = z.infer<typeof adminListingsQuerySchema>;

export const suspendUserSchema = z.object({ suspended: z.boolean() });
export type SuspendUserInput = z.infer<typeof suspendUserSchema>;

export type AdminUserPage = Paginated<AdminUserRow>;
export type AdminListingPage = Paginated<AdminListingRow>;
