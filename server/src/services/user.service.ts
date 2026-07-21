import {
  type AuthUser,
  type CertificateDto,
  type UpdateProfileInput,
  type UserProfile,
} from '@skillder/shared';
import { User, type ICertificate, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';
import { computeUserBadges } from './badge.service.js';
import {
  deleteAvatar,
  deleteCertificate,
  storeAvatar,
  storeCertificate,
  type StoredAvatar,
} from './upload.service.js';

/** Identity + routing info, what auth endpoints return. */
export const toAuthUser = (user: UserDocument): AuthUser => ({
  id: user.id as string,
  name: user.name,
  email: user.email,
  role: user.role,
  isPremium: user.isPremium,
  emailVerified: user.emailVerified,
  onboardingCompleted: user.onboardingCompleted,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt.toISOString(),
});

const toCertificateDto = (cert: ICertificate & { _id?: unknown }): CertificateDto => ({
  id: String(cert._id),
  name: cert.name,
  url: cert.url,
  uploadedAt: cert.uploadedAt.toISOString(),
});

/**
 * The full profile, what /api/users/me returns. Async because badges are
 * computed from live session/match data, not stored.
 */
export const toUserProfile = async (user: UserDocument): Promise<UserProfile> => ({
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
  certificates: user.certificates.map(toCertificateDto),
  badges: await computeUserBadges(user),
});

const loadUser = async (userId: string): Promise<UserDocument> => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthorized('Account no longer exists');
  return user;
};

export const getProfile = async (userId: string): Promise<UserProfile> =>
  await toUserProfile(await loadUser(userId));

/**
 * Partial update, only the keys present in the (already Zod-validated)
 * input are touched, so each onboarding step can save its own slice.
 */
export const updateProfile = async (
  userId: string,
  input: UpdateProfileInput,
): Promise<UserProfile> => {
  const user = await loadUser(userId);
  user.set(input);
  await user.save();
  return await toUserProfile(user);
};

/**
 * Onboarding is complete when the profile can actually be matched against:
 * a city, at least one skill each way, and availability. Bio and photo are
 * optional. The server re-checks, the client wizard is UX, not enforcement.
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
  return await toUserProfile(user);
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

  return await toUserProfile(user);
};

const MAX_CERTIFICATES = 10;

/** Uploads a certificate file and attaches it to the profile. */
export const addCertificate = async (
  userId: string,
  input: { name: string; buffer: Buffer; mimetype: string },
): Promise<UserProfile> => {
  const user = await loadUser(userId);
  if (user.certificates.length >= MAX_CERTIFICATES) {
    throw ApiError.badRequest(`You can upload at most ${MAX_CERTIFICATES} certificates`);
  }

  const stored = await storeCertificate(input.buffer, input.mimetype);
  user.certificates.push({
    name: input.name,
    url: stored.url,
    publicId: stored.publicId,
    uploadedAt: new Date(),
  });
  await user.save();

  return await toUserProfile(user);
};

/** Removes a certificate (owner only) and best-effort deletes the stored file. */
export const removeCertificate = async (
  userId: string,
  certificateId: string,
): Promise<UserProfile> => {
  const user = await loadUser(userId);
  const index = user.certificates.findIndex(
    (c) => String((c as ICertificate & { _id: unknown })._id) === certificateId,
  );
  if (index === -1) throw ApiError.notFound('Certificate not found');

  const cert = user.certificates[index]!;
  const stored: StoredAvatar = { url: cert.url, publicId: cert.publicId };
  user.certificates.splice(index, 1);
  await user.save();

  await deleteCertificate(stored);
  return await toUserProfile(user);
};
