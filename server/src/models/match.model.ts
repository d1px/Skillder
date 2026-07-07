import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * A mutual like. The pair is stored CANONICALLY — userA is always the lower
 * ObjectId — so (A,B) and (B,A) are the same document and the unique compound
 * index makes double-matching impossible, even under racing swipes.
 */
export interface IMatch {
  userA: Types.ObjectId;
  userB: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type MatchDocument = HydratedDocument<IMatch>;

const matchSchema = new Schema<IMatch>(
  {
    userA: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userB: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

matchSchema.index({ userA: 1, userB: 1 }, { unique: true });
// "My matches" is queried from either side.
matchSchema.index({ userB: 1, createdAt: -1 });
matchSchema.index({ userA: 1, createdAt: -1 });

/** Orders two ids canonically (lexicographic on the hex string). */
export const canonicalPair = (
  a: Types.ObjectId,
  b: Types.ObjectId,
): { userA: Types.ObjectId; userB: Types.ObjectId } =>
  a.toString() < b.toString() ? { userA: a, userB: b } : { userA: b, userB: a };

export const Match = model<IMatch>('Match', matchSchema);
