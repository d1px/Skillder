import {
  SUPER_LIKE_WINDOW_HOURS,
  SWIPE_DAILY_LIMIT,
  type MatchDto,
  type SwipeInput,
  type SwipeResult,
} from '@skillder/shared';
import { logger } from '../config/logger.js';
import { canonicalPair, Match, type MatchDocument } from '../models/match.model.js';
import { Message } from '../models/message.model.js';
import { Swipe } from '../models/swipe.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { emitToUser } from '../socket/registry.js';
import { ApiError } from '../utils/api-error.js';
import { compatibilityScore } from './compatibility.service.js';
import {
  loadOnboardedUser,
  superLikesRemaining,
  swipesRemaining,
  toDiscoverProfile,
} from './discover.service.js';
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

  // Super Likes have their own rolling 48h budget, on BOTH tiers.
  if (input.direction === 'super') {
    const superRemaining = await superLikesRemaining(me);
    if (superRemaining <= 0) {
      throw new ApiError(
        429,
        `You're out of Super Likes, the budget refills over ${SUPER_LIKE_WINDOW_HOURS} hours`,
        { superLikesRemaining: 0 },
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
  let mutual = false;

  if (input.direction !== 'pass') {
    const reciprocal = await Swipe.findOne({
      swiper: target._id,
      target: me._id,
      direction: { $in: ['like', 'super'] },
    });
    mutual = reciprocal !== null;

    // A match document is created on a mutual like, or on ANY super like,
    // which opens the conversation directly without waiting for the other side.
    if (mutual || input.direction === 'super') {
      const pair = canonicalPair(me._id, target._id);
      const matchDoc = await Match.findOneAndUpdate(
        pair,
        { $setOnInsert: pair },
        { upsert: true, new: true },
      );
      match = toMatchDto(matchDoc, me, target);
      logger.info(
        { matchId: matchDoc.id as string, users: [me.id, target.id], mutual },
        mutual ? 'Mutual like, match created' : 'Super like, direct chat opened',
      );

      // The swiper (me) sees the match in the API response. The target may be
      // elsewhere in the app, so push them a live notification.
      emitToUser(target.id as string, 'match:new', {
        matchId: matchDoc.id as string,
        partner: toDiscoverProfile(me, compatibilityScore(target, me)),
        matchedAt: matchDoc.createdAt.toISOString(),
      });

      // The actor sees the result; the affected party gets the durable record.
      await notify(target.id as string, {
        type: 'match',
        title: mutual ? "It's a match!" : `${me.name} super liked you ⭐`,
        body: mutual
          ? `You and ${me.name} both want to trade skills. Say hello!`
          : `${me.name} used a Super Like on you, your chat is already open.`,
        link: '/matches',
      });
      if (mutual) {
        // Email is fire-and-forget: a mail failure must never fail the swipe.
        void sendMatchEmail(target.email, target.name, me.name).catch((err: unknown) => {
          logger.warn({ err, to: target.id as string }, 'Match email failed');
        });
      }
    }
  }

  return {
    targetId: target.id as string,
    direction: input.direction,
    match,
    mutual,
    swipesRemaining: await swipesRemaining(me),
    superLikesRemaining: await superLikesRemaining(me),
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

/**
 * Unmatch: either party can remove the match. The match document and the whole
 * conversation go with it. The prior swipes are left in place on purpose, so a
 * removed person does not resurface in the deck. The other side is told live so
 * their open chat closes.
 */
export const removeMatch = async (userId: string, matchId: string): Promise<void> => {
  const me = await loadOnboardedUser(userId);

  const match = await Match.findOne({
    _id: matchId,
    $or: [{ userA: me._id }, { userB: me._id }],
  });
  if (!match) throw ApiError.notFound('Match not found');

  const otherId =
    match.userA.toString() === me.id ? match.userB.toString() : match.userA.toString();

  await Message.deleteMany({ match: match._id });
  await match.deleteOne();

  logger.info({ matchId, by: me.id }, 'Match removed');
  emitToUser(otherId, 'match:removed', { matchId });
};
