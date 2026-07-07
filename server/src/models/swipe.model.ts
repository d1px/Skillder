import { SWIPE_DIRECTIONS, type SwipeDirection } from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * One document per swipe decision, ever. The unique compound index is the
 * business rule "you only get one decision per person" enforced by the
 * database itself — two racing requests can't both insert.
 */
export interface ISwipe {
  swiper: Types.ObjectId;
  target: Types.ObjectId;
  direction: SwipeDirection;
  createdAt: Date;
  updatedAt: Date;
}

export type SwipeDocument = HydratedDocument<ISwipe>;

const swipeSchema = new Schema<ISwipe>(
  {
    swiper: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    target: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    direction: { type: String, enum: SWIPE_DIRECTIONS, required: true },
  },
  { timestamps: true },
);

swipeSchema.index({ swiper: 1, target: 1 }, { unique: true });
// Daily-limit counting: "my swipes since UTC midnight".
swipeSchema.index({ swiper: 1, createdAt: -1 });
// Mutual-like lookup: "did the target ever like me?"
swipeSchema.index({ target: 1, direction: 1 });

export const Swipe = model<ISwipe>('Swipe', swipeSchema);
