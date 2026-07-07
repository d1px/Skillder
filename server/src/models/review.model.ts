import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * A post-session review. `subject` is the person being reviewed. The unique
 * (session, reviewer) index enforces "one review per person per session" at
 * the database level.
 */
export interface IReview {
  session: Types.ObjectId;
  reviewer: Types.ObjectId;
  subject: Types.ObjectId;
  rating: number;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

export type ReviewDocument = HydratedDocument<IReview>;

const reviewSchema = new Schema<IReview>(
  {
    session: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
    reviewer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, default: '', trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

reviewSchema.index({ session: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ subject: 1, createdAt: -1 });

export const Review = model<IReview>('Review', reviewSchema);
