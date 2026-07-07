import { z } from 'zod';
import type { Preferences, SkillOffered, SkillWanted } from './profile.js';

/**
 * Swipe & match contract — the core loop: discover → swipe → mutual like →
 * match.
 */

export const SWIPE_DIRECTIONS = ['like', 'pass', 'super'] as const;
export type SwipeDirection = (typeof SWIPE_DIRECTIONS)[number];

/** Free-plan cap. Premium accounts have no cap (remaining = null). */
export const SWIPE_DAILY_LIMIT = 10;

export const swipeSchema = z.object({
  targetId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid target id'),
  direction: z.enum(SWIPE_DIRECTIONS),
});
export type SwipeInput = z.infer<typeof swipeSchema>;

/** A candidate card in the discovery deck. */
export interface DiscoverProfile {
  id: string;
  name: string;
  city: string;
  bio: string;
  avatarUrl: string | null;
  isPremium: boolean;
  rating: { average: number; count: number };
  skillsOffered: SkillOffered[];
  skillsWanted: SkillWanted[];
  preferences: Preferences;
  /** 0–100 — how well this person and the viewer trade skills. */
  compatibility: number;
}

export interface DiscoverResponse {
  profiles: DiscoverProfile[];
  /** null = unlimited (premium). */
  swipesRemaining: number | null;
}

export interface MatchDto {
  id: string;
  /** The OTHER person in the match. */
  user: DiscoverProfile;
  matchedAt: string;
}

export interface SwipeResult {
  targetId: string;
  direction: SwipeDirection;
  /** Set when this swipe completed a mutual like. */
  match: MatchDto | null;
  swipesRemaining: number | null;
}
