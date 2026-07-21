import {
  SUPER_LIKE_LIMIT_FREE,
  SUPER_LIKE_LIMIT_PREMIUM,
  SUPER_LIKE_WINDOW_HOURS,
  SWIPE_DAILY_LIMIT,
  type BadgeId,
  type DiscoverProfile,
  type DiscoverResponse,
  type LikesResponse,
} from '@skillder/shared';
import { Swipe } from '../models/swipe.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { computeBadges } from './badge.service.js';
import { compatibilityScore } from './compatibility.service.js';

/** How many candidates we score before cutting to the requested page size. */
const CANDIDATE_POOL = 60;

/** Extra ranking weight for premium members, the "visibility boost". */
const PREMIUM_BOOST = 10;

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const toDiscoverProfile = (
  user: UserDocument,
  compatibility: number,
  badges: BadgeId[] = [],
): DiscoverProfile => ({
  id: user.id as string,
  name: user.name,
  city: user.city,
  bio: user.bio,
  avatarUrl: user.avatarUrl,
  isPremium: user.isPremium,
  rating: { average: user.rating.average, count: user.rating.count },
  skillsOffered: user.skillsOffered.map(({ name, category, proficiency }) => ({
    name,
    category,
    proficiency,
  })),
  skillsWanted: user.skillsWanted.map(({ name, category }) => ({ name, category })),
  preferences: {
    format: user.preferences.format,
    availability: [...user.preferences.availability],
  },
  compatibility,
  // The blue-check meaning of "verified": a confirmed email address.
  verified: user.emailVerified,
  badges,
});

/**
 * Discover filters. Skill `search` is free for everyone; the rest are premium-
 * only and stripped server-side for free users (never trusted from the client).
 */
export interface DiscoverFilters {
  search?: string;
  city?: string;
  minRating?: number;
  certifiedOnly?: boolean;
  badge?: BadgeId;
}

export const loadOnboardedUser = async (userId: string): Promise<UserDocument> => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  if (!user.onboardingCompleted) {
    throw ApiError.forbidden('Complete onboarding before swiping');
  }
  return user;
};

const startOfUtcDay = (): Date => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

/** Swipes left today: null = unlimited (premium). */
export const swipesRemaining = async (user: UserDocument): Promise<number | null> => {
  if (user.isPremium) return null;
  const used = await Swipe.countDocuments({
    swiper: user._id,
    createdAt: { $gte: startOfUtcDay() },
  });
  return Math.max(0, SWIPE_DAILY_LIMIT - used);
};

/** Super Likes left in the rolling 48h window (1 free / 5 premium). */
export const superLikesRemaining = async (user: UserDocument): Promise<number> => {
  const limit = user.isPremium ? SUPER_LIKE_LIMIT_PREMIUM : SUPER_LIKE_LIMIT_FREE;
  const windowStart = new Date(Date.now() - SUPER_LIKE_WINDOW_HOURS * 60 * 60 * 1000);
  const used = await Swipe.countDocuments({
    swiper: user._id,
    direction: 'super',
    createdAt: { $gte: windowStart },
  });
  return Math.max(0, limit - used);
};

/**
 * The deck: onboarded strangers I haven't swiped on, scored against my
 * profile and ranked by compatibility, with a flat premium boost on top
 * (ranking only; the displayed score stays honest).
 *
 * Scoring happens in JS over a bounded candidate pool: transparent, unit-
 * testable, and plenty at this scale. The scaling path (documented, not
 * built) is precomputed scores or an $function/$scoreFusion pipeline.
 */
export const discoverQueue = async (
  userId: string,
  limit: number,
  filters: DiscoverFilters = {},
): Promise<DiscoverResponse> => {
  const me = await loadOnboardedUser(userId);

  // Premium gating: free accounts keep the basic skill search; the advanced
  // filters are dropped here so a crafted query can't bypass the paywall.
  const search = filters.search?.trim();
  const city = me.isPremium ? filters.city?.trim() : undefined;
  const minRating = me.isPremium ? filters.minRating : undefined;
  const certifiedOnly = me.isPremium ? filters.certifiedOnly : undefined;
  const badge = me.isPremium ? filters.badge : undefined;

  const swipedTargets = await Swipe.find({ swiper: me._id }).distinct('target');

  const query: Record<string, unknown> = {
    _id: { $ne: me._id, $nin: swipedTargets },
    onboardingCompleted: true,
  };
  if (search) query['skillsOffered.name'] = { $regex: escapeRegex(search), $options: 'i' };
  if (city) query.city = { $regex: escapeRegex(city), $options: 'i' };
  if (minRating !== undefined) query['rating.average'] = { $gte: minRating };
  if (certifiedOnly) query['certificates.0'] = { $exists: true };

  const candidates = await User.find(query).limit(CANDIDATE_POOL);

  // Badges are computed once for the whole pool, used to attach to cards AND
  // to honour the `badge` filter (which can't be a Mongo query since badges
  // are derived, not stored).
  const badgeMap = await computeBadges(candidates);
  const pool = badge
    ? candidates.filter((c) => (badgeMap.get(c.id as string) ?? []).includes(badge))
    : candidates;

  const ranked = pool
    .map((candidate) => {
      const compatibility = compatibilityScore(me, candidate);
      return {
        profile: toDiscoverProfile(
          candidate,
          compatibility,
          badgeMap.get(candidate.id as string) ?? [],
        ),
        rank: compatibility + (candidate.isPremium ? PREMIUM_BOOST : 0),
      };
    })
    .sort((a, b) => b.rank - a.rank || a.profile.id.localeCompare(b.profile.id))
    .slice(0, limit)
    .map((entry) => entry.profile);

  return {
    profiles: ranked,
    swipesRemaining: await swipesRemaining(me),
    superLikesRemaining: await superLikesRemaining(me),
  };
};

/**
 * "See who liked you", the headline premium feature. People who liked/super-
 * liked me that I haven't swiped back on yet (so it's still an actionable
 * pending like, not an existing match). Free accounts get the `count` only,
 * the teaser that sells the upgrade; premium accounts also get the profiles.
 */
export const likesReceived = async (userId: string): Promise<LikesResponse> => {
  const me = await loadOnboardedUser(userId);

  const likerIds = await Swipe.find({
    target: me._id,
    direction: { $in: ['like', 'super'] },
  }).distinct('swiper');

  const iSwiped = new Set((await Swipe.find({ swiper: me._id }).distinct('target')).map(String));
  const pendingIds = likerIds.filter((id) => !iSwiped.has(String(id)));

  // Only onboarded likers can be shown/swiped, so count them, not raw swipes,
  // this keeps the free teaser count consistent with the premium list length.
  const likers = await User.find({ _id: { $in: pendingIds }, onboardingCompleted: true });
  const count = likers.length;

  if (!me.isPremium) return { count, profiles: [] };

  const badgeMap = await computeBadges(likers);
  const profiles = likers
    .map((liker) =>
      toDiscoverProfile(
        liker,
        compatibilityScore(me, liker),
        badgeMap.get(liker.id as string) ?? [],
      ),
    )
    .sort((a, b) => b.compatibility - a.compatibility || a.id.localeCompare(b.id));

  return { count, profiles };
};
