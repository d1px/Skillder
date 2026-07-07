import { Types } from 'mongoose';
import { canonicalPair, Match } from '../models/match.model.js';
import { Endorsement } from '../models/endorsement.model.js';
import { User } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';

/**
 * Endorse a matched peer's skill. Requires an existing match (you can only
 * vouch for people you've actually connected with), never yourself, and is
 * idempotent — endorsing the same skill twice is a no-op, not an error.
 */
export const endorseSkill = async (
  subjectId: string,
  endorserId: string,
  skill: string,
): Promise<void> => {
  if (!Types.ObjectId.isValid(subjectId)) throw ApiError.notFound('User not found');
  if (subjectId === endorserId) throw ApiError.badRequest('You cannot endorse yourself');

  const subject = await User.findById(subjectId);
  if (!subject) throw ApiError.notFound('User not found');

  const pair = canonicalPair(new Types.ObjectId(endorserId), subject._id);
  const match = await Match.findOne(pair);
  if (!match) throw ApiError.forbidden('You can only endorse people you have matched with');

  // Upsert = idempotent: the unique index means a repeat endorsement changes nothing.
  await Endorsement.updateOne(
    { endorser: new Types.ObjectId(endorserId), subject: subject._id, skill: skill.toLowerCase() },
    { $setOnInsert: { skill: skill.toLowerCase() } },
    { upsert: true },
  );
};
