import { z } from 'zod';
import { SESSION_FORMATS } from './profile.js';

/**
 * Sessions, reviews and endorsements — the "did the exchange actually happen,
 * and how did it go" half of the product.
 */

export const SESSION_STATUSES = [
  'proposed',
  'accepted',
  'declined',
  'completed',
  'cancelled',
] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

/** The legal state transitions — the server is the only authority on these. */
export const SESSION_TRANSITIONS: Record<SessionStatus, SessionStatus[]> = {
  proposed: ['accepted', 'declined', 'cancelled'],
  accepted: ['completed', 'cancelled'],
  declined: [],
  completed: [],
  cancelled: [],
};

/* ------------------------------ schemas ------------------------------ */

export const proposeSessionSchema = z.object({
  /** Skill the proposer will TEACH. */
  offeredSkill: z.string().trim().min(2).max(60),
  /** Skill the proposer wants to LEARN. */
  wantedSkill: z.string().trim().min(2).max(60),
  scheduledAt: z.iso.datetime(),
  format: z.enum(SESSION_FORMATS),
  note: z.string().trim().max(500).default(''),
});
export type ProposeSessionInput = z.infer<typeof proposeSessionSchema>;

export const respondSessionSchema = z.object({
  action: z.enum(['accept', 'decline', 'complete', 'cancel']),
});
export type RespondSessionInput = z.infer<typeof respondSessionSchema>;

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().max(1000).default(''),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

export const endorseSchema = z.object({
  skill: z.string().trim().min(2).max(60),
});
export type EndorseInput = z.infer<typeof endorseSchema>;

/* -------------------------------- DTOs ------------------------------- */

export interface SessionPartner {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface SessionDto {
  id: string;
  matchId: string;
  proposedById: string;
  partner: SessionPartner;
  offeredSkill: string;
  wantedSkill: string;
  scheduledAt: string;
  format: (typeof SESSION_FORMATS)[number];
  status: SessionStatus;
  note: string;
  createdAt: string;
  /** For a completed session: has the requesting user already reviewed it? */
  reviewedByMe: boolean;
}

export interface ReviewDto {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatarUrl: string | null;
  rating: number;
  text: string;
  createdAt: string;
}

export interface EndorsementSummary {
  skill: string;
  count: number;
  /** Whether the requesting user is one of the endorsers. */
  endorsedByMe: boolean;
}

/** Aggregated public reputation for a user's profile. */
export interface ReputationDto {
  rating: { average: number; count: number };
  reviews: ReviewDto[];
  endorsements: EndorsementSummary[];
  sessionsCompleted: number;
}
