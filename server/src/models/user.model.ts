import {
  AVAILABILITY_SLOTS,
  CATEGORY_IDS,
  PROFICIENCY_LEVELS,
  SESSION_FORMATS,
  SUBSCRIPTION_STATUSES,
  USER_ROLES,
  type AvailabilitySlot,
  type CategoryId,
  type ProficiencyLevel,
  type SessionFormat,
  type SubscriptionStatus,
  type UserRole,
} from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

export interface ISkillOffered {
  name: string;
  category: CategoryId;
  proficiency: ProficiencyLevel;
}

export interface ISkillWanted {
  name: string;
  category: CategoryId;
}

/** A credential a member uploaded (PDF/image) to prove a skill. */
export interface ICertificate {
  name: string;
  url: string;
  /** Cloudinary public id for cleanup; null on local-disk storage. */
  publicId: string | null;
  uploadedAt: Date;
}

/**
 * Billing state. `isPremium` stays the single flag the rest of the app reads
 * (authz, discover boost, swipe limits), this subdoc holds the payment detail
 * behind it, kept in sync by the billing service.
 */
export interface ISubscription {
  status: SubscriptionStatus;
  /** Which provider backs it ('mock', 'stripe'), null when never subscribed. */
  provider: string | null;
  currentPeriodEnd: Date | null;
}

export interface IUser {
  name: string;
  email: string;
  /** bcrypt hash, `select: false` keeps it out of every query by default. */
  passwordHash: string;
  role: UserRole;
  /**
   * Premium is a subscription flag, not a role: upgrading never touches
   * authorization logic, and the payment provider can flip it freely.
   */
  isPremium: boolean;
  subscription: ISubscription;
  /** Moderation flag: a suspended account can't log in or refresh its session. */
  suspended: boolean;
  /** True once the emailed verification link was confirmed, earns the badge. */
  emailVerified: boolean;

  /* Profile (filled during onboarding) */
  bio: string;
  city: string;
  avatarUrl: string | null;
  /** Cloudinary public id, internal bookkeeping for deletes, never sent to clients. */
  avatarPublicId: string | null;
  skillsOffered: ISkillOffered[];
  skillsWanted: ISkillWanted[];
  preferences: {
    format: SessionFormat;
    availability: AvailabilitySlot[];
  };
  onboardingCompleted: boolean;
  /** Uploaded skill credentials, powers the "verified"/"Certified" signals. */
  certificates: ICertificate[];

  /**
   * Denormalized review stats, kept on the user so browse can filter/sort by
   * rating without joining reviews. The reviews phase recomputes these on
   * every new review; until then the seed provides realistic values.
   */
  rating: {
    average: number;
    count: number;
  };

  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;
export type UserId = Types.ObjectId;

const skillOfferedSchema = new Schema<ISkillOffered>(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    category: { type: String, enum: CATEGORY_IDS, required: true },
    proficiency: { type: String, enum: PROFICIENCY_LEVELS, required: true },
  },
  { _id: false },
);

const skillWantedSchema = new Schema<ISkillWanted>(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    category: { type: String, enum: CATEGORY_IDS, required: true },
  },
  { _id: false },
);

const certificateSchema = new Schema<ICertificate>({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  url: { type: String, required: true },
  publicId: { type: String, default: null },
  uploadedAt: { type: Date, default: Date.now },
});

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'user' },
    isPremium: { type: Boolean, default: false },
    subscription: {
      status: { type: String, enum: SUBSCRIPTION_STATUSES, default: 'none' },
      provider: { type: String, default: null },
      currentPeriodEnd: { type: Date, default: null },
    },
    suspended: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },

    bio: { type: String, default: '', maxlength: 500 },
    city: { type: String, default: '', maxlength: 80 },
    avatarUrl: { type: String, default: null },
    avatarPublicId: { type: String, default: null, select: false },
    skillsOffered: { type: [skillOfferedSchema], default: [] },
    skillsWanted: { type: [skillWantedSchema], default: [] },
    preferences: {
      format: { type: String, enum: SESSION_FORMATS, default: 'Both' },
      availability: { type: [String], enum: AVAILABILITY_SLOTS, default: [] },
    },
    onboardingCompleted: { type: Boolean, default: false },
    certificates: { type: [certificateSchema], default: [] },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true },
);

export const User = model<IUser>('User', userSchema);
