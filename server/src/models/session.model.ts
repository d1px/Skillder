import { SESSION_FORMATS, SESSION_STATUSES, type SessionStatus } from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * A proposed/scheduled skill-exchange meeting between the two users of a
 * match. Participants are derived from the Match, never stored here — authz
 * always re-checks membership.
 */
export interface ISession {
  match: Types.ObjectId;
  proposedBy: Types.ObjectId;
  offeredSkill: string;
  wantedSkill: string;
  scheduledAt: Date;
  format: (typeof SESSION_FORMATS)[number];
  status: SessionStatus;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

export type SessionDocument = HydratedDocument<ISession>;

const sessionSchema = new Schema<ISession>(
  {
    match: { type: Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
    proposedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    offeredSkill: { type: String, required: true, trim: true, maxlength: 60 },
    wantedSkill: { type: String, required: true, trim: true, maxlength: 60 },
    scheduledAt: { type: Date, required: true },
    format: { type: String, enum: SESSION_FORMATS, required: true },
    status: { type: String, enum: SESSION_STATUSES, default: 'proposed' },
    note: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

sessionSchema.index({ match: 1, createdAt: -1 });

export const Session = model<ISession>('Session', sessionSchema);
