import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * One emailed verification link. Mirrors the password-reset token exactly:
 * only the sha256 hash is stored, each token is single-use (`usedAt`), and the
 * TTL index deletes expired docs on Mongo's schedule, the service still
 * checks `expiresAt` itself, since TTL sweeps run about once a minute.
 */
export interface IEmailVerifyToken {
  user: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type EmailVerifyTokenDocument = HydratedDocument<IEmailVerifyToken>;

const emailVerifyTokenSchema = new Schema<IEmailVerifyToken>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

emailVerifyTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const EmailVerifyToken = model<IEmailVerifyToken>(
  'EmailVerifyToken',
  emailVerifyTokenSchema,
);
