import { USER_ROLES, type UserRole } from '@skillder/shared';
import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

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
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;
export type UserId = Types.ObjectId;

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
  },
  { timestamps: true },
);

export const User = model<IUser>('User', userSchema);
