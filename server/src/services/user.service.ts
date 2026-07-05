import { type AuthUser, type UpdateProfileInput, type UserProfile } from '@skillder/shared';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { deleteAvatar, storeAvatar, type StoredAvatar } from './upload.service.js';

/** Identity + routing info — what auth endpoints return. */
export const toAuthUser = (user: UserDocument): AuthUser => ({
  id: user.id as string,
  name: user.name,
  email: user.email,
  role: user.role,
  isPremium: user.isPremium,
  onboardingCompleted: user.onboardingCompleted,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt.toISOString(),
});

/** The full profile — what /api/users/me returns. */
export const toUserProfile = (user: UserDocument): UserProfile => ({
  ...toAuthUser(user),
  bio: user.bio,
  city: user.city,
  skillsOffered: user.skillsOffered.map(({ name, category, proficiency }) => ({
    name,
    category,
    proficiency,
  })),
  skillsWanted: user.skillsWanted.map(({ name, category }) => ({ name, category })),
  preferences: {
    format: user.preferences.format,
    availability: [...user.preferences.availability],
  },
});

const loadUser = async (userId: string): Promise<UserDocument> => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  return user;
};

export const getProfile = async (userId: string): Promise<UserProfile> =>
  toUserProfile(await loadUser(userId));

/**
 * Partial update — only the keys present in the (already Zod-validated)
 * input are touched, so each onboarding step can save its own slice.
 */
export const updateProfile = async (
  userId: string,
  input: UpdateProfileInput,
): Promise<UserProfile> => {
  const user = await loadUser(userId);
  user.set(input);
  await user.save();
  return toUserProfile(user);
};

/**
 * Onboarding is complete when the profile can actually be matched against:
 * a city, at least one skill each way, and availability. Bio and photo are
 * optional. The server re-checks — the client wizard is UX, not enforcement.
 */
export const completeOnboarding = async (userId: string): Promise<UserProfile> => {
  const user = await loadUser(userId);

  const missing: string[] = [];
  if (!user.city) missing.push('city');
  if (user.skillsOffered.length === 0) missing.push('skillsOffered');
  if (user.skillsWanted.length === 0) missing.push('skillsWanted');
  if (user.preferences.availability.length === 0) missing.push('availability');

  if (missing.length > 0) {
    throw ApiError.badRequest('Your profile is not complete yet', { missing });
  }

  user.onboardingCompleted = true;
  await user.save();
  return toUserProfile(user);
};

/** Stores the new image, points the user at it, then cleans up the old one. */
export const updateAvatar = async (
  userId: string,
  file: { buffer: Buffer; mimetype: string },
): Promise<UserProfile> => {
  const user = await User.findById(userId).select('+avatarPublicId');
  if (!user) throw ApiError.unauthorized('Account no longer exists');

  const previous: StoredAvatar | null = user.avatarUrl
    ? { url: user.avatarUrl, publicId: user.avatarPublicId }
    : null;

  const stored = await storeAvatar(file.buffer, file.mimetype);
  user.avatarUrl = stored.url;
  user.avatarPublicId = stored.publicId;
  await user.save();

  // Best-effort: a stale orphan file is not worth failing the request over.
  if (previous) await deleteAvatar(previous);

  return toUserProfile(user);
};
