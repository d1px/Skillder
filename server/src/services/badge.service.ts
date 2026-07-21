import { type BadgeId } from '@skillder/shared';
import { Match } from '../models/match.model.js';
import { Session } from '../models/session.model.js';
import { User, type UserDocument } from '../models/user.model.js';

/**
 * Reputation badges, computed (never stored) so they can't go stale. Everything
 * here is derived from data the app already keeps:
 *   verified     , confirmed email address
 *   top-rated    , 4.7★ average across 3+ reviews (denormalized on the user)
 *   super-teacher, 3+ completed skill sessions
 *   super-learner, 3+ matches formed
 *   certified    , 1+ uploaded certificate
 *   pioneer      , among the 20 earliest members
 *
 * The session/match/pioneer signals need the database, so they're computed in
 * ONE batched pass for a whole list of users, never a query per card.
 */

const bump = (map: Map<string, number>, id: string, by = 1): void => {
  map.set(id, (map.get(id) ?? 0) + by);
};

/** Badges for a batch of users, keyed by user id. */
export const computeBadges = async (users: UserDocument[]): Promise<Map<string, BadgeId[]>> => {
  const result = new Map<string, BadgeId[]>();
  if (users.length === 0) return result;

  const ids = users.map((u) => u._id);

  // Matches each user belongs to (one query), and the completed-session count
  // per match (one aggregation) attributed back to both members.
  const [matches, pioneerDocs] = await Promise.all([
    Match.find({ $or: [{ userA: { $in: ids } }, { userB: { $in: ids } }] }).select('userA userB'),
    User.find().select('_id').sort({ createdAt: 1 }).limit(20),
  ]);

  const matchCount = new Map<string, number>();
  for (const m of matches) {
    bump(matchCount, m.userA.toString());
    bump(matchCount, m.userB.toString());
  }

  const completed = await Session.aggregate<{ _id: unknown; count: number }>([
    { $match: { match: { $in: matches.map((m) => m._id) }, status: 'completed' } },
    { $group: { _id: '$match', count: { $sum: 1 } } },
  ]);
  const completedByMatch = new Map(completed.map((c) => [String(c._id), c.count]));

  const sessionCount = new Map<string, number>();
  for (const m of matches) {
    const c = completedByMatch.get(m._id.toString()) ?? 0;
    if (c > 0) {
      bump(sessionCount, m.userA.toString(), c);
      bump(sessionCount, m.userB.toString(), c);
    }
  }

  const pioneers = new Set(pioneerDocs.map((u) => u.id as string));

  for (const user of users) {
    const id = user.id as string;
    const badges: BadgeId[] = [];
    if (user.emailVerified) badges.push('verified');
    if (user.rating.average >= 4.7 && user.rating.count >= 3) badges.push('top-rated');
    if ((sessionCount.get(id) ?? 0) >= 3) badges.push('super-teacher');
    if ((matchCount.get(id) ?? 0) >= 3) badges.push('super-learner');
    if (user.certificates.length >= 1) badges.push('certified');
    if (pioneers.has(id)) badges.push('pioneer');
    result.set(id, badges);
  }

  return result;
};

/** Convenience for a single user (profile/dashboard views). */
export const computeUserBadges = async (user: UserDocument): Promise<BadgeId[]> =>
  (await computeBadges([user])).get(user.id as string) ?? [];
