import { type UpdateProfileInput } from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as userService from '../services/user.service.js';
import { ApiError } from '../utils/api-error.js';
import { sendOk } from '../utils/respond.js';

export const getMe = async (req: Request, res: Response): Promise<void> => {
  const profile = await userService.getProfile(req.user!.id);
  sendOk(res, profile);
};

export const updateMe = async (req: Request, res: Response): Promise<void> => {
  const profile = await userService.updateProfile(req.user!.id, req.body as UpdateProfileInput);
  sendOk(res, profile, 'Profile updated');
};

export const completeOnboarding = async (req: Request, res: Response): Promise<void> => {
  const profile = await userService.completeOnboarding(req.user!.id);
  sendOk(res, profile, 'Onboarding complete');
};

export const uploadAvatar = async (req: Request, res: Response): Promise<void> => {
  if (!req.file) {
    throw ApiError.badRequest('Attach an image in the "avatar" field');
  }
  const profile = await userService.updateAvatar(req.user!.id, {
    buffer: req.file.buffer,
    mimetype: req.file.mimetype,
  });
  sendOk(res, profile, 'Photo updated');
};
