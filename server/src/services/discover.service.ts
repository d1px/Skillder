import { SWIPE_DAILY_LIMIT, type DiscoverProfile, type DiscoverResponse } from '@skillder/shared';
import { Swipe } from '../models/swipe.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { compatibilityScore } from './compatibility.service.js';

/** How many candidates we score before cutting to the requested page size. */
const CANDIDATE_POOL = 60;

/** Extra ranking weight for premium members — the "visibility boost". */
const PREMIUM_BOOST = 10;

export const toDiscoverProfile = (user: UserDocument, compatibility: number): DiscoverProfile => ({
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
});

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

/**
 * The deck: onboarded strangers I haven't swiped on, scored against my
 * profile and ranked by compatibility — with a flat premium boost on top
 * (ranking only; the displayed score stays honest).
 *
 * Scoring happens in JS over a bounded candidate pool: transparent, unit-
 * testable, and plenty at this scale. The scaling path (documented, not
 * built) is precomputed scores or an $function/$scoreFusion pipeline.
 */
export const discoverQueue = async (userId: string, limit: number): Promise<DiscoverResponse> => {
  const me = await loadOnboardedUser(userId);

  const swipedTargets = await Swipe.find({ swiper: me._id }).distinct('target');

  const candidates = await User.find({
    _id: { $ne: me._id, $nin: swipedTargets },
    onboardingCompleted: true,
  }).limit(CANDIDATE_POOL);

  const ranked = candidates
    .map((candidate) => {
      const compatibility = compatibilityScore(me, candidate);
      return {
        profile: toDiscoverProfile(candidate, compatibility),
        rank: compatibility + (candidate.isPremium ? PREMIUM_BOOST : 0),
      };
    })
    .sort((a, b) => b.rank - a.rank || a.profile.id.localeCompare(b.profile.id))
    .slice(0, limit)
    .map((entry) => entry.profile);

  return {
    profiles: ranked,
    swipesRemaining: await swipesRemaining(me),
  };
};
