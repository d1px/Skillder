import {
  CATEGORY_IDS,
  SESSION_FORMATS,
  type CategoryId,
  type SessionFormat,
} from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

export interface IListing {
  user: Types.ObjectId;
  title: string;
  blurb: string;
  category: CategoryId;
  format: SessionFormat;
  /** Skill names the owner wants in return — free text, shown as pills. */
  looking: string[];
  /** Paused listings stay owned/editable but vanish from browse. */
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ListingDocument = HydratedDocument<IListing>;

const listingSchema = new Schema<IListing>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    blurb: { type: String, default: '', trim: true, maxlength: 1000 },
    category: { type: String, enum: CATEGORY_IDS, required: true },
    format: { type: String, enum: SESSION_FORMATS, required: true },
    looking: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Weighted text index — the scaling path for search (browse currently uses
// case-insensitive regex for partial-word matching; see listing.service).
listingSchema.index(
  { title: 'text', looking: 'text', blurb: 'text' },
  { weights: { title: 10, looking: 5, blurb: 1 } },
);
// The common browse access pattern: filter by category, newest first.
listingSchema.index({ category: 1, createdAt: -1 });

export const Listing = model<IListing>('Listing', listingSchema);
