import {
  type EndorsementSummary,
  type ReputationDto,
  type ReviewDto,
  type ReviewInput,
} from '@skillder/shared';
import { Types } from 'mongoose';
import { Endorsement } from '../models/endorsement.model.js';
import { Match } from '../models/match.model.js';
import { Review, type ReviewDocument } from '../models/review.model.js';
import { Session } from '../models/session.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { requireMatchMember } from './message.service.js';
import { notify } from './notification.service.js';

const isDuplicateKeyError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

/**
 * Recomputes a user's denormalized rating from all their reviews. Called after
 * every new review, so browse/discover always read a fresh average without
 * joining the reviews collection. Rounded to 1 dp.
 */
export const recomputeRating = async (subjectId: Types.ObjectId): Promise<void> => {
  const [stats] = await Review.aggregate<{ average: number; count: number }>([
    { $match: { subject: subjectId } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await User.updateOne(
    { _id: subjectId },
    {
      rating: {
        average: stats ? Math.round(stats.average * 10) / 10 : 0,
        count: stats ? stats.count : 0,
      },
    },
  );
};

/**
 * Review your session partner. Only allowed once the session is COMPLETED,
 * only by a participant, only about the OTHER participant, and only once
 * (unique index). Recomputes the subject's rating on success.
 */
export const createReview = async (
  sessionId: string,
  reviewerId: string,
  input: ReviewInput,
): Promise<ReviewDto> => {
  if (!Types.ObjectId.isValid(sessionId)) throw ApiError.notFound('Session not found');
  const session = await Session.findById(sessionId);
  if (!session) throw ApiError.notFound('Session not found');

  if (session.status !== 'completed') {
    throw ApiError.badRequest('You can only review a completed session');
  }

  const { partnerId } = await requireMatchMember(session.match.toString(), reviewerId);

  let review: ReviewDocument;
  try {
    review = await Review.create({
      session: session._id,
      reviewer: new Types.ObjectId(reviewerId),
      subject: partnerId,
      rating: input.rating,
      text: input.text,
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw ApiError.conflict('You already reviewed this session');
    }
    throw err;
  }

  await recomputeRating(partnerId);

  const reviewer = await User.findById(reviewerId);

  await notify(partnerId, {
    type: 'review',
    title: 'You received a review',
    body: `${reviewer?.name ?? 'Your match'} rated you ${input.rating}★`,
    link: '/app/profile',
  });

  return toReviewDto(review, reviewer);
};

const toReviewDto = (review: ReviewDocument, reviewer: UserDocument | null): ReviewDto => ({
  id: review.id as string,
  reviewerId: review.reviewer.toString(),
  reviewerName: reviewer?.name ?? 'Former member',
  reviewerAvatarUrl: reviewer?.avatarUrl ?? null,
  rating: review.rating,
  text: review.text,
  createdAt: review.createdAt.toISOString(),
});

/**
 * Public reputation for a profile: rating, recent reviews, endorsement
 * summary (with whether the viewer endorsed each skill), and completed-session
 * count.
 */
export const getReputation = async (
  subjectId: string,
  viewerId?: string,
): Promise<ReputationDto> => {
  if (!Types.ObjectId.isValid(subjectId)) throw ApiError.notFound('User not found');
  const subject = await User.findById(subjectId);
  if (!subject) throw ApiError.notFound('User not found');

  const subjectObjId = subject._id;

  const [reviewDocs, endorsementAgg, matchIds] = await Promise.all([
    Review.find({ subject: subjectObjId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate<{ reviewer: UserDocument }>('reviewer'),
    Endorsement.aggregate<{ _id: string; count: number; endorsers: Types.ObjectId[] }>([
      { $match: { subject: subjectObjId } },
      { $group: { _id: '$skill', count: { $sum: 1 }, endorsers: { $push: '$endorser' } } },
      { $sort: { count: -1 } },
    ]),
    Match.find({ $or: [{ userA: subjectObjId }, { userB: subjectObjId }] }).distinct('_id'),
  ]);

  const sessionsCompleted = await Session.countDocuments({
    match: { $in: matchIds },
    status: 'completed',
  });

  const endorsements: EndorsementSummary[] = endorsementAgg.map((group) => ({
    skill: group._id,
    count: group.count,
    endorsedByMe: viewerId
      ? group.endorsers.some((endorser) => endorser.toString() === viewerId)
      : false,
  }));

  return {
    rating: { average: subject.rating.average, count: subject.rating.count },
    // `reviewer` is populated here, so the ids/names come straight off it.
    reviews: reviewDocs.map((review) => ({
      id: review.id as string,
      reviewerId: review.reviewer._id.toString(),
      reviewerName: review.reviewer.name,
      reviewerAvatarUrl: review.reviewer.avatarUrl,
      rating: review.rating,
      text: review.text,
      createdAt: review.createdAt.toISOString(),
    })),
    endorsements,
    sessionsCompleted,
  };
};
