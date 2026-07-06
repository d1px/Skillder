import {
  type BrowseListingsQuery,
  type CategoryId,
  type CreateListingInput,
  type Listing as ListingDto,
  type ListingDetail,
  type Paginated,
  type SessionFormat,
  type UpdateListingInput,
  type UserRole,
} from '@skillder/shared';
import { Types, type PipelineStage } from 'mongoose';
import { Listing, type ListingDocument } from '../models/listing.model.js';
import { User, type IUser } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';

/** Escape user input before embedding it in a $regex — kills ReDoS and operator tricks. */
const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ------------------------------ mappers ------------------------------ */

interface OwnerLean {
  _id: Types.ObjectId;
  name: string;
  city: string;
  avatarUrl: string | null;
  rating: { average: number; count: number };
}

interface BrowseLean {
  _id: Types.ObjectId;
  title: string;
  blurb: string;
  category: CategoryId;
  format: SessionFormat;
  looking: string[];
  isActive: boolean;
  createdAt: Date;
  owner: OwnerLean;
}

const toListingDto = (doc: BrowseLean): ListingDto => ({
  id: doc._id.toString(),
  title: doc.title,
  blurb: doc.blurb,
  category: doc.category,
  format: doc.format,
  looking: doc.looking,
  isActive: doc.isActive,
  createdAt: doc.createdAt.toISOString(),
  owner: {
    id: doc.owner._id.toString(),
    name: doc.owner.name,
    city: doc.owner.city,
    avatarUrl: doc.owner.avatarUrl,
    rating: doc.owner.rating,
  },
});

/* ------------------------------- browse ------------------------------ */

const SORT_STAGES: Record<BrowseListingsQuery['sort'], Record<string, 1 | -1>> = {
  recent: { createdAt: -1, _id: -1 },
  rating: { 'owner.rating.average': -1, 'owner.rating.count': -1, _id: -1 },
  reviews: { 'owner.rating.count': -1, _id: -1 },
};

/**
 * Browse is an aggregation because half the filters live on the OWNER
 * (city, rating), not the listing. Pipeline:
 *   match listings → $lookup owner → match owner fields → sort → $facet
 * The $facet runs pagination and the total count over the same filtered set
 * in one round-trip.
 *
 * Search uses anchored-nowhere case-insensitive regex (escaped) rather than
 * the $text index: $text only matches whole stemmed words, which makes
 * type-ahead searches ("reac", "spani") return nothing. Regex scans are fine
 * at this scale; the weighted text index stays on the schema as the
 * documented scaling path.
 */
export const browseListings = async (
  query: BrowseListingsQuery,
): Promise<Paginated<ListingDto>> => {
  const listingMatch: Record<string, unknown> = { isActive: true };

  if (query.categories && query.categories.length > 0) {
    listingMatch.category = { $in: query.categories };
  }
  if (query.format) {
    // Filtering "Online" should include people open to both formats.
    listingMatch.format = query.format === 'Both' ? 'Both' : { $in: [query.format, 'Both'] };
  }
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    listingMatch.$or = [{ title: rx }, { blurb: rx }, { looking: rx }];
  }

  const ownerMatch: Record<string, unknown> = {};
  if (query.city) {
    ownerMatch['owner.city'] = new RegExp(escapeRegex(query.city), 'i');
  }
  if (query.minRating !== undefined) {
    ownerMatch['owner.rating.average'] = { $gte: query.minRating };
  }

  const pipeline: PipelineStage[] = [
    { $match: listingMatch },
    {
      $lookup: {
        from: User.collection.name,
        localField: 'user',
        foreignField: '_id',
        as: 'owner',
        pipeline: [{ $project: { name: 1, city: 1, avatarUrl: 1, rating: 1 } }],
      },
    },
    { $unwind: '$owner' },
    ...(Object.keys(ownerMatch).length > 0 ? [{ $match: ownerMatch }] : []),
    { $sort: SORT_STAGES[query.sort] },
    {
      $facet: {
        items: [{ $skip: (query.page - 1) * query.limit }, { $limit: query.limit }],
        total: [{ $count: 'count' }],
      },
    },
  ];

  const [result] = (await Listing.aggregate(pipeline)) as [
    { items: BrowseLean[]; total: [{ count: number }?] },
  ];

  const total = result.total[0]?.count ?? 0;
  return {
    items: result.items.map(toListingDto),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
};

/* ------------------------------- detail ------------------------------ */

export const getListing = async (id: string): Promise<ListingDetail> => {
  const listing = await Listing.findById(id).populate<{ user: IUser & { _id: Types.ObjectId } }>(
    'user',
  );
  if (!listing || !listing.isActive) {
    throw ApiError.notFound('Listing not found');
  }

  const owner = listing.user;
  return {
    id: listing.id as string,
    title: listing.title,
    blurb: listing.blurb,
    category: listing.category,
    format: listing.format,
    looking: listing.looking,
    isActive: listing.isActive,
    createdAt: listing.createdAt.toISOString(),
    owner: {
      id: owner._id.toString(),
      name: owner.name,
      city: owner.city,
      avatarUrl: owner.avatarUrl,
      rating: owner.rating,
      bio: owner.bio,
      memberSince: owner.createdAt.toISOString(),
      skillsOffered: owner.skillsOffered.map(({ name, category, proficiency }) => ({
        name,
        category,
        proficiency,
      })),
      skillsWanted: owner.skillsWanted.map(({ name, category }) => ({ name, category })),
      preferences: {
        format: owner.preferences.format,
        availability: [...owner.preferences.availability],
      },
    },
  };
};

/* -------------------------------- CRUD ------------------------------- */

const toOwnListingDto = async (listing: ListingDocument): Promise<ListingDto> => {
  const owner = await User.findById(listing.user);
  if (!owner) throw ApiError.internal();
  return toListingDto({
    _id: listing._id,
    title: listing.title,
    blurb: listing.blurb,
    category: listing.category,
    format: listing.format,
    looking: listing.looking,
    isActive: listing.isActive,
    createdAt: listing.createdAt,
    owner: {
      _id: owner._id,
      name: owner.name,
      city: owner.city,
      avatarUrl: owner.avatarUrl,
      rating: owner.rating,
    },
  });
};

export const createListing = async (
  userId: string,
  input: CreateListingInput,
): Promise<ListingDto> => {
  const listing = await Listing.create({ ...input, user: new Types.ObjectId(userId) });
  return toOwnListingDto(listing);
};

/** Loads the listing and enforces owner-or-admin — shared by update/delete. */
const loadOwned = async (id: string, userId: string, role: UserRole): Promise<ListingDocument> => {
  const listing = await Listing.findById(id);
  if (!listing) throw ApiError.notFound('Listing not found');
  if (listing.user.toString() !== userId && role !== 'admin') {
    throw ApiError.forbidden('You can only manage your own listings');
  }
  return listing;
};

export const updateListing = async (
  id: string,
  userId: string,
  role: UserRole,
  input: UpdateListingInput,
): Promise<ListingDto> => {
  const listing = await loadOwned(id, userId, role);
  listing.set(input);
  await listing.save();
  return toOwnListingDto(listing);
};

export const deleteListing = async (id: string, userId: string, role: UserRole): Promise<void> => {
  const listing = await loadOwned(id, userId, role);
  await listing.deleteOne();
};
