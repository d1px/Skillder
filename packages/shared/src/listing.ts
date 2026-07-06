import { z } from 'zod';
import {
  CATEGORY_IDS,
  SESSION_FORMATS,
  type CategoryId,
  type Preferences,
  type SkillOffered,
  type SkillWanted,
} from './profile.js';

/* ------------------------------ schemas ------------------------------ */

export const createListingSchema = z.object({
  title: z.string().trim().min(8, 'Give it a fuller title').max(120),
  blurb: z.string().trim().max(1000, 'Keep the blurb under 1000 characters').default(''),
  category: z.enum(CATEGORY_IDS),
  format: z.enum(SESSION_FORMATS),
  looking: z
    .array(z.string().trim().min(2).max(40))
    .min(1, 'Say what you want in return')
    .max(5, 'Up to five skills'),
});
export type CreateListingInput = z.infer<typeof createListingSchema>;

export const updateListingSchema = z
  .object({ ...createListingSchema.shape, isActive: z.boolean() })
  .partial();
export type UpdateListingInput = z.infer<typeof updateListingSchema>;

export const LISTING_SORTS = ['recent', 'rating', 'reviews'] as const;
export type ListingSort = (typeof LISTING_SORTS)[number];

/** CSV of category ids — unknown entries are dropped, not rejected. */
const csvCategories = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((part) => part.trim())
      .filter((part): part is CategoryId => (CATEGORY_IDS as readonly string[]).includes(part)),
  )
  .optional();

/**
 * GET /api/listings query contract. Everything arrives as strings (the API
 * uses Express's simple query parser), so coercion happens here.
 */
export const browseListingsQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  categories: csvCategories,
  format: z.enum(SESSION_FORMATS).optional(),
  city: z.string().trim().max(80).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(LISTING_SORTS).default('recent'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
export type BrowseListingsQuery = z.infer<typeof browseListingsQuerySchema>;

/* -------------------------------- DTOs ------------------------------- */

export interface ListingOwner {
  id: string;
  name: string;
  city: string;
  avatarUrl: string | null;
  rating: { average: number; count: number };
}

export interface Listing {
  id: string;
  title: string;
  blurb: string;
  category: CategoryId;
  format: (typeof SESSION_FORMATS)[number];
  looking: string[];
  isActive: boolean;
  createdAt: string;
  owner: ListingOwner;
}

/** Detail page payload — the owner comes with their full public profile. */
export interface ListingDetail extends Listing {
  owner: ListingOwner & {
    bio: string;
    memberSince: string;
    skillsOffered: SkillOffered[];
    skillsWanted: SkillWanted[];
    preferences: Preferences;
  };
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
