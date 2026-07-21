import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * A diploma Skillder auto-issues when a session is marked complete. One is
 * minted per participant, for the skill THAT person learned. Names are
 * denormalized so the certificate reads correctly forever, even if someone
 * later renames their account. `serial` is a deterministic, unguessable public
 * id (see completion-certificate.service) used in the certificate URL.
 */
export interface ICompletionCertificate {
  session: Types.ObjectId;
  recipient: Types.ObjectId;
  mentor: Types.ObjectId;
  recipientName: string;
  mentorName: string;
  skill: string;
  serial: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CompletionCertificateDocument = HydratedDocument<ICompletionCertificate>;

const completionCertificateSchema = new Schema<ICompletionCertificate>(
  {
    session: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipientName: { type: String, required: true },
    mentorName: { type: String, required: true },
    skill: { type: String, required: true },
    serial: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

// One diploma per participant per session — makes issuance idempotent.
completionCertificateSchema.index({ session: 1, recipient: 1 }, { unique: true });

export const CompletionCertificate = model<ICompletionCertificate>(
  'CompletionCertificate',
  completionCertificateSchema,
);
