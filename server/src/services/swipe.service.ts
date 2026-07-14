import {
  SWIPE_DAILY_LIMIT,
  type MatchDto,
  type SwipeInput,
  type SwipeResult,
} from '@skillder/shared';
import { logger } from '../config/logger.js';
import { canonicalPair, Match, type MatchDocument } from '../models/match.model.js';
import { Swipe } from '../models/swipe.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { emitToUser } from '../socket/registry.js';
import { ApiError } from '../utils/api-error.js';
import { compatibilityScore } from './compatibility.service.js';
import { loadOnboardedUser, swipesRemaining, toDiscoverProfile } from './discover.service.js';
import { sendMatchEmail } from './email.service.js';
import { notify } from './notification.service.js';

const isDuplicateKeyError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

const nextUtcMidnight = (): Date => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
};

const toMatchDto = (match: MatchDocument, me: UserDocument, other: UserDocument): MatchDto => ({
  id: match.id as string,
  user: toDiscoverProfile(other, compatibilityScore(me, other)),
  matchedAt: match.createdAt.toISOString(),
});

/**
 * The core write of the whole product:
 *   1. enforce the free-plan daily limit
 *   2. record the decision (unique index = one decision per person, ever)
 *   3. on like/super, check for a reciprocal like → upsert the Match
 *
 * The match upsert uses $setOnInsert on the canonical pair, so even if two
 * reciprocal swipes land simultaneously, exactly one Match document exists.
 */
export const createSwipe = async (userId: string, input: SwipeInput): Promise<SwipeResult> => {
  const me = await loadOnboardedUser(userId);

  if (input.targetId === userId) {
    throw ApiError.badRequest('You cannot swipe on yourself');
  }

  const target = await User.findById(input.targetId);
  if (!target || !target.onboardingCompleted) {
    throw ApiError.notFound('Profile not found');
  }

  if (!me.isPremium) {
    const remaining = await swipesRemaining(me);
    if (remaining !== null && remaining <= 0) {
      throw new ApiError(
        429,
        `You're out of swipes for today (${SWIPE_DAILY_LIMIT}/day on the free plan)`,
        {
          swipesRemaining: 0,
          resetsAt: nextUtcMidnight().toISOString(),
        },
      );
    }
  }

  try {
    await Swipe.create({ swiper: me._id, target: target._id, direction: input.direction });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw ApiError.conflict('You already swiped on this person');
    }
    throw err;
  }

  let match: MatchDto | null = null;

  if (input.direction !== 'pass') {
    const reciprocal = await Swipe.findOne({
      swiper: target._id,
      target: me._id,
      direction: { $in: ['like', 'super'] },
    });

    if (reciprocal) {
      const pair = canonicalPair(me._id, target._id);
      const matchDoc = await Match.findOneAndUpdate(
        pair,
        { $setOnInsert: pair },
        { upsert: true, new: true },
      );
      match = toMatchDto(matchDoc, me, target);
      logger.info(
        { matchId: matchDoc.id as string, users: [me.id, target.id] },
        'Mutual like — match created',
      );

      // The swiper (me) sees the match in the API response. The target liked
      // first and may be elsewhere in the app, so push them a live notification.
      emitToUser(target.id as string, 'match:new', {
        matchId: matchDoc.id as string,
        partner: toDiscoverProfile(me, compatibilityScore(target, me)),
        matchedAt: matchDoc.createdAt.toISOString(),
      });

      // The actor sees the result; the affected party gets the durable record.
      await notify(target.id as string, {
        type: 'match',
        title: "It's a match!",
        body: `You and ${me.name} both want to trade skills. Say hello!`,
        link: '/matches',
      });
      // Email is fire-and-forget: a mail failure must never fail the swipe.
      void sendMatchEmail(target.email, target.name, me.name).catch((err: unknown) => {
        logger.warn({ err, to: target.id as string }, 'Match email failed');
      });
    }
  }

  return {
    targetId: target.id as string,
    direction: input.direction,
    match,
    swipesRemaining: await swipesRemaining(me),
  };
};

/** All my matches, newest first, each carrying the other person's profile. */
export const listMatches = async (userId: string): Promise<MatchDto[]> => {
  const me = await loadOnboardedUser(userId);

  const matches = await Match.find({ $or: [{ userA: me._id }, { userB: me._id }] })
    .sort({ createdAt: -1 })
    .populate<{ userA: UserDocument; userB: UserDocument }>('userA userB');

  return matches.map((match) => {
    const other = match.userA.id === me.id ? match.userB : match.userA;
    return {
      id: match.id as string,
      user: toDiscoverProfile(other, compatibilityScore(me, other)),
      matchedAt: match.createdAt.toISOString(),
    };
  });
};
