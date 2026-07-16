import {
  type AdminListingPage,
  type AdminListingsQuery,
  type AdminStats,
  type AdminUserPage,
  type AdminUserRow,
  type AdminUsersQuery,
} from '@skillder/shared';
import { Types } from 'mongoose';
import { Listing, type ListingDocument } from '../models/listing.model.js';
import { Match } from '../models/match.model.js';
import { RefreshToken } from '../models/refresh-token.model.js';
import { Report } from '../models/report.model.js';
import { Review } from '../models/review.model.js';
import { Session } from '../models/session.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Platform overview — a handful of counts run in parallel. */
export const getStats = async (): Promise<AdminStats> => {
  const weekAgo = new Date(Date.now() - WEEK_MS);

  const [
    totalUsers,
    premium,
    suspended,
    admins,
    newThisWeek,
    totalListings,
    activeListings,
    matches,
    totalSessions,
    completedSessions,
    reviews,
    reportsOpen,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ isPremium: true }),
    User.countDocuments({ suspended: true }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    Listing.countDocuments({}),
    Listing.countDocuments({ isActive: true }),
    Match.countDocuments({}),
    Session.countDocuments({}),
    Session.countDocuments({ status: 'completed' }),
    Review.countDocuments({}),
    Report.countDocuments({ status: 'open' }),
  ]);

  return {
    users: { total: totalUsers, premium, suspended, admins, newThisWeek },
    listings: { total: totalListings, active: activeListings },
    matches,
    sessions: { total: totalSessions, completed: completedSessions },
    reviews,
    reportsOpen,
  };
};

const toUserRow = (user: UserDocument): AdminUserRow => ({
  id: user.id as string,
  name: user.name,
  email: user.email,
  role: user.role,
  isPremium: user.isPremium,
  suspended: user.suspended,
  onboardingCompleted: user.onboardingCompleted,
  rating: { average: user.rating.average, count: user.rating.count },
  createdAt: user.createdAt.toISOString(),
});

/** Paginated user list, newest first, with an optional name/email search. */
export const listUsers = async (query: AdminUsersQuery): Promise<AdminUserPage> => {
  const filter: Record<string, unknown> = {};
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    User.countDocuments(filter),
  ]);

  return {
    items: users.map(toUserRow),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
};

/**
 * Suspend or reactivate a user. You can't suspend yourself or another admin —
 * moderation can't lock the platform's own operators out. Suspending revokes
 * the target's refresh tokens so their live session dies at its next refresh.
 */
export const setUserSuspended = async (
  adminId: string,
  targetId: string,
  suspended: boolean,
): Promise<AdminUserRow> => {
  if (!Types.ObjectId.isValid(targetId)) throw ApiError.notFound('User not found');
  if (targetId === adminId) throw ApiError.badRequest('You cannot suspend your own account');

  const target = await User.findById(targetId);
  if (!target) throw ApiError.notFound('User not found');
  if (target.role === 'admin') throw ApiError.forbidden('Admins cannot be suspended');

  target.suspended = suspended;
  await target.save();

  if (suspended) {
    await RefreshToken.updateMany({ user: target._id, revokedAt: null }, { revokedAt: new Date() });
  }

  return toUserRow(target);
};

/** Paginated listing list — includes paused listings, which browse hides. */
export const listListings = async (query: AdminListingsQuery): Promise<AdminListingPage> => {
  const [listings, total] = await Promise.all([
    Listing.find({})
      .sort({ createdAt: -1, _id: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate<{ user: { _id: Types.ObjectId; name: string; email: string } }>(
        'user',
        'name email',
      ),
    Listing.countDocuments({}),
  ]);

  return {
    items: listings.map((listing) => ({
      id: listing.id as string,
      title: listing.title,
      category: listing.category,
      format: listing.format,
      isActive: listing.isActive,
      createdAt: listing.createdAt.toISOString(),
      owner: {
        id: listing.user._id.toString(),
        name: listing.user.name,
        email: listing.user.email,
      },
    })),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
};

/** Remove any listing (moderation). Missing id → 404. */
export const removeListing = async (listingId: string): Promise<void> => {
  if (!Types.ObjectId.isValid(listingId)) throw ApiError.notFound('Listing not found');
  const listing: ListingDocument | null = await Listing.findById(listingId);
  if (!listing) throw ApiError.notFound('Listing not found');
  await listing.deleteOne();
};
