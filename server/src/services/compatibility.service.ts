import {
  type AvailabilitySlot,
  type SessionFormat,
  type SkillOffered,
  type SkillWanted,
} from '@skillder/shared';

/**
 * The slice of a user profile the scorer needs — kept structural so both
 * Mongoose documents and plain test fixtures fit.
 */
export interface CompatibilityProfile {
  city: string;
  skillsOffered: SkillOffered[];
  skillsWanted: SkillWanted[];
  preferences: {
    format: SessionFormat;
    availability: AvailabilitySlot[];
  };
}

/**
 * Weights, exported so tests assert against the contract instead of magic
 * numbers. Skill reciprocity dominates: this is a barter platform — nothing
 * matters more than "can we actually trade".
 */
export const WEIGHTS = {
  skills: 60,
  format: 15,
  location: 15,
  availability: 10,
} as const;

const normalize = (value: string): string => value.trim().toLowerCase();

/**
 * How well one wanted skill is covered by an offer:
 *  - name overlap (either contains the other) → full credit
 *    ("react" matches "React & TypeScript")
 *  - same category only → half credit
 *    (wants "Portuguese basics", offer "Spanish" — both language: related,
 *     not the thing itself)
 */
const wantCoverage = (want: SkillWanted, offers: SkillOffered[]): number => {
  const wantName = normalize(want.name);
  let best = 0;
  for (const offer of offers) {
    const offerName = normalize(offer.name);
    if (offerName.includes(wantName) || wantName.includes(offerName)) return 1;
    if (offer.category === want.category) best = Math.max(best, 0.5);
  }
  return best;
};

/** Average coverage of `wants` by `offers`, 0..1. */
const coverage = (wants: SkillWanted[], offers: SkillOffered[]): number => {
  if (wants.length === 0) return 0;
  const sum = wants.reduce((acc, want) => acc + wantCoverage(want, offers), 0);
  return sum / wants.length;
};

const formatsCompatible = (a: SessionFormat, b: SessionFormat): boolean =>
  a === b || a === 'Both' || b === 'Both';

const sameCity = (a: string, b: string): boolean => a !== '' && normalize(a) === normalize(b);

const sharedAvailability = (a: AvailabilitySlot[], b: AvailabilitySlot[]): boolean =>
  a.some((slot) => b.includes(slot));

/**
 * 0–100. Symmetric by construction: swapping the arguments returns the same
 * score, so both sides of a match see the same number.
 *
 *   skills (60)      — average of "they teach what I want" and
 *                      "I teach what they want": reciprocity, not one-way fit
 *   format (15)      — can the sessions actually happen (Both bridges)
 *   location (15)    — same city (matters even for online: timezones, meetups)
 *   availability (10) — at least one shared slot
 */
export const compatibilityScore = (
  me: CompatibilityProfile,
  other: CompatibilityProfile,
): number => {
  const theyTeachMe = coverage(me.skillsWanted, other.skillsOffered);
  const iTeachThem = coverage(other.skillsWanted, me.skillsOffered);
  const skillScore = ((theyTeachMe + iTeachThem) / 2) * WEIGHTS.skills;

  const formatScore = formatsCompatible(me.preferences.format, other.preferences.format)
    ? WEIGHTS.format
    : 0;

  const locationScore = sameCity(me.city, other.city) ? WEIGHTS.location : 0;

  const availabilityScore = sharedAvailability(
    me.preferences.availability,
    other.preferences.availability,
  )
    ? WEIGHTS.availability
    : 0;

  return Math.round(skillScore + formatScore + locationScore + availabilityScore);
};
