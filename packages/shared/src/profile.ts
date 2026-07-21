import { z } from 'zod';
import type { AuthUser } from './auth.js';
import type { BadgeId } from './badge.js';
import type { CertificateDto } from './certificate.js';

/**
 * The canonical skills taxonomy and profile contract. The Mongoose schema
 * enums, the API validation, and the client forms all derive from these
 * constants, one place to add a category, everywhere updates or fails to
 * compile.
 */

export const CATEGORY_IDS = [
  'tech',
  'language',
  'creative',
  'music',
  'fitness',
  'cooking',
  'business',
  'academic',
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export const PROFICIENCY_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'] as const;
export type ProficiencyLevel = (typeof PROFICIENCY_LEVELS)[number];

export const SESSION_FORMATS = ['Online', 'In-Person', 'Both'] as const;
export type SessionFormat = (typeof SESSION_FORMATS)[number];

export const AVAILABILITY_SLOTS = [
  'weekdays',
  'weekends',
  'mornings',
  'afternoons',
  'evenings',
] as const;
export type AvailabilitySlot = (typeof AVAILABILITY_SLOTS)[number];

/* ------------------------------ schemas ------------------------------ */

export const skillOfferedSchema = z.object({
  name: z.string().trim().min(2, 'Skill name is too short').max(40, 'Skill name is too long'),
  category: z.enum(CATEGORY_IDS),
  proficiency: z.enum(PROFICIENCY_LEVELS),
});
export type SkillOffered = z.infer<typeof skillOfferedSchema>;

export const skillWantedSchema = skillOfferedSchema.omit({ proficiency: true });
export type SkillWanted = z.infer<typeof skillWantedSchema>;

export const profileBasicsSchema = z.object({
  bio: z.string().trim().max(500, 'Bio must be 500 characters or fewer'),
  city: z.string().trim().min(2, 'Tell us your city').max(80),
});

export const skillsOfferedListSchema = z
  .array(skillOfferedSchema)
  .min(1, 'Add at least one skill you can teach')
  .max(10, 'Keep it to your 10 strongest skills');

export const skillsWantedListSchema = z
  .array(skillWantedSchema)
  .min(1, 'Add at least one skill you want to learn')
  .max(10, 'Keep it to 10 skills');

export const preferencesSchema = z.object({
  format: z.enum(SESSION_FORMATS),
  availability: z.array(z.enum(AVAILABILITY_SLOTS)).min(1, 'Pick at least one time slot'),
});
export type Preferences = z.infer<typeof preferencesSchema>;

/** PATCH /api/users/me, every field optional, unknown keys stripped. */
export const updateProfileSchema = z
  .object({
    /** Display name, editable after signup (profile editing phase). */
    name: z.string().trim().min(2, 'Name needs at least 2 characters').max(80),
    ...profileBasicsSchema.shape,
    skillsOffered: skillsOfferedListSchema,
    skillsWanted: skillsWantedListSchema,
    preferences: preferencesSchema,
  })
  .partial();
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/* -------------------------------- DTOs ------------------------------- */

/** Payload of GET /api/users/me, the AuthUser identity plus the full profile. */
export interface UserProfile extends AuthUser {
  bio: string;
  city: string;
  skillsOffered: SkillOffered[];
  skillsWanted: SkillWanted[];
  preferences: Preferences;
  certificates: CertificateDto[];
  badges: BadgeId[];
}
