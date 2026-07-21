import { z } from 'zod';
import type { BadgeId } from './badge.js';
import type { Preferences, SkillOffered, SkillWanted } from './profile.js';

/**
 * Swipe & match contract, the core loop: discover → swipe → mutual like →
 * match.
 */

export const SWIPE_DIRECTIONS = ['like', 'pass', 'super'] as const;
export type SwipeDirection = (typeof SWIPE_DIRECTIONS)[number];

/** Free-plan cap. Premium accounts have no cap (remaining = null). */
export const SWIPE_DAILY_LIMIT = 10;

/**
 * Super Likes: a rolling 48-hour budget on both tiers. A super like opens a
 * conversation with the person right away, no need to wait for a match.
 */
export const SUPER_LIKE_WINDOW_HOURS = 48;
export const SUPER_LIKE_LIMIT_FREE = 1;
export const SUPER_LIKE_LIMIT_PREMIUM = 5;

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
  /** 0–100, how well this person and the viewer trade skills. */
  compatibility: number;
  /** Has at least one uploaded certificate. */
  verified: boolean;
  /** Standout reputation badges, computed server-side. */
  badges: BadgeId[];
}

export interface DiscoverResponse {
  profiles: DiscoverProfile[];
  /** null = unlimited (premium). */
  swipesRemaining: number | null;
  /** Rolling 48h Super Like budget (1 free / 5 premium). */
  superLikesRemaining: number;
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
  /** Set on a mutual like, or any super like, which opens the chat directly. */
  match: MatchDto | null;
  /** True only when both people liked each other (drives the celebration). */
  mutual: boolean;
  swipesRemaining: number | null;
  /** Rolling 48h Super Like budget after this swipe. */
  superLikesRemaining: number;
}
