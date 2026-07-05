import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * One document per issued refresh token. Only the SHA-256 hash is stored —
 * a database leak alone can never yield a usable token.
 *
 * `familyId` groups every token descended from one login. Rotation marks the
 * old token revoked and issues a sibling in the same family; if a revoked
 * token is ever presented again (i.e. it was stolen and someone — attacker or
 * victim — already spent it), the whole family is revoked and that session
 * dies everywhere.
 */
export interface IRefreshToken {
  user: Types.ObjectId;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type RefreshTokenDocument = HydratedDocument<IRefreshToken>;

const refreshTokenSchema = new Schema<IRefreshToken>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    familyId: { type: String, required: true, index: true },
    // TTL index: MongoDB deletes the document itself once expired,
    // so the collection never accumulates dead tokens.
    expiresAt: { type: Date, required: true, expires: 0 },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export const RefreshToken = model<IRefreshToken>('RefreshToken', refreshTokenSchema);
