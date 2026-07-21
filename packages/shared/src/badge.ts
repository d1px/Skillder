/**
 * Reputation badges, standout signals computed dynamically on the server from
 * ratings, sessions, matches, certificates and join date, then attached to the
 * discover/profile DTOs. Computed, never stored, so they can never go stale.
 */

export const BADGE_IDS = [
  'verified',
  'top-rated',
  'super-teacher',
  'super-learner',
  'certified',
  'pioneer',
] as const;
export type BadgeId = (typeof BADGE_IDS)[number];

export const BADGE_META: Record<BadgeId, { label: string; description: string }> = {
  verified: { label: 'Verified', description: 'Confirmed their email address' },
  'top-rated': { label: 'Top Rated', description: '4.7★ or higher across 3+ reviews' },
  'super-teacher': { label: 'Super Teacher', description: 'Completed 3 or more skill sessions' },
  'super-learner': { label: 'Super Learner', description: 'Matched with 3 or more members' },
  certified: { label: 'Certified', description: 'Has an uploaded certificate' },
  pioneer: { label: 'Pioneer', description: 'One of the earliest Skillder members' },
};
