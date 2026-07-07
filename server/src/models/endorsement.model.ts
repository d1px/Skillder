import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * A peer endorsement of a specific skill. The unique (endorser, subject,
 * skill) index means you can vouch for someone's "React" exactly once.
 */
export interface IEndorsement {
  endorser: Types.ObjectId;
  subject: Types.ObjectId;
  skill: string;
  createdAt: Date;
  updatedAt: Date;
}

export type EndorsementDocument = HydratedDocument<IEndorsement>;

const endorsementSchema = new Schema<IEndorsement>(
  {
    endorser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Normalized lowercase for the uniqueness constraint; display uses the review/profile casing.
    skill: { type: String, required: true, trim: true, lowercase: true, maxlength: 60 },
  },
  { timestamps: true },
);

endorsementSchema.index({ endorser: 1, subject: 1, skill: 1 }, { unique: true });

export const Endorsement = model<IEndorsement>('Endorsement', endorsementSchema);
