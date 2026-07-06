import {
  AVAILABILITY_SLOTS,
  CATEGORY_IDS,
  PROFICIENCY_LEVELS,
  SESSION_FORMATS,
  USER_ROLES,
  type AvailabilitySlot,
  type CategoryId,
  type ProficiencyLevel,
  type SessionFormat,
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

export interface IUser {
  name: string;
  email: string;
  /** bcrypt hash — `select: false` keeps it out of every query by default. */
  passwordHash: string;
  role: UserRole;
  /**
   * Premium is a subscription flag, not a role: upgrading never touches
   * authorization logic, and the payment provider can flip it freely.
   */
  isPremium: boolean;

  /* Profile (filled during onboarding) */
  bio: string;
  city: string;
  avatarUrl: string | null;
  /** Cloudinary public id — internal bookkeeping for deletes, never sent to clients. */
  avatarPublicId: string | null;
  skillsOffered: ISkillOffered[];
  skillsWanted: ISkillWanted[];
  preferences: {
    format: SessionFormat;
    availability: AvailabilitySlot[];
  };
  onboardingCompleted: boolean;

  /**
   * Denormalized review stats — kept on the user so browse can filter/sort by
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
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true },
);

export const User = model<IUser>('User', userSchema);
