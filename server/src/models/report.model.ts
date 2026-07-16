import {
  REPORT_REASONS,
  REPORT_STATUSES,
  REPORT_TARGET_TYPES,
  type ReportReason,
  type ReportStatus,
  type ReportTargetType,
} from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * A member flagging a user or listing for moderation. The unique
 * (reporter, targetType, targetId) index is the business rule "one open flag
 * per person per thing" — re-reporting is a 409, not a way to spam the queue.
 */
export interface IReport {
  reporter: Types.ObjectId;
  targetType: ReportTargetType;
  /** The reported user's or listing's id — resolved to a label at read time. */
  targetId: Types.ObjectId;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  /** Which admin closed it (resolved/dismissed), null while open. */
  resolvedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ReportDocument = HydratedDocument<IReport>;

const reportSchema = new Schema<IReport>(
  {
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: REPORT_TARGET_TYPES, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, default: '', trim: true, maxlength: 500 },
    status: { type: String, enum: REPORT_STATUSES, default: 'open' },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

reportSchema.index({ reporter: 1, targetType: 1, targetId: 1 }, { unique: true });
// The queue: newest first, filterable by status.
reportSchema.index({ status: 1, createdAt: -1 });

export const Report = model<IReport>('Report', reportSchema);
