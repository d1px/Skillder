import { z } from 'zod';
import type { Paginated } from './listing.js';

/**
 * Reporting contract — members flag users or listings; reports queue in the
 * admin console for review. Submitting is deliberately cheap (a reason + an
 * optional note); acting on a report is an admin decision, never automatic.
 */

export const REPORT_REASONS = ['spam', 'inappropriate', 'scam', 'harassment', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_TARGET_TYPES = ['user', 'listing'] as const;
export type ReportTargetType = (typeof REPORT_TARGET_TYPES)[number];

/** `open` awaits review; `resolved` = acted on; `dismissed` = no action needed. */
export const REPORT_STATUSES = ['open', 'resolved', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const createReportSchema = z.object({
  targetType: z.enum(REPORT_TARGET_TYPES),
  targetId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid target id'),
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(500, 'Keep details under 500 characters').optional(),
});
export type CreateReportInput = z.infer<typeof createReportSchema>;

/** One row in the admin moderation queue. */
export interface AdminReportRow {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  /** Human label resolved at read time: user name or listing title. */
  targetLabel: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  reporter: { id: string; name: string; email: string };
  createdAt: string;
}

export const adminReportsQuerySchema = z.object({
  status: z.enum(REPORT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type AdminReportsQuery = z.infer<typeof adminReportsQuerySchema>;

export const resolveReportSchema = z.object({
  status: z.enum(['resolved', 'dismissed']),
});
export type ResolveReportInput = z.infer<typeof resolveReportSchema>;

export type AdminReportPage = Paginated<AdminReportRow>;
