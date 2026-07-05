import { updateProfileSchema } from '@skillder/shared';
import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { avatarUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';

export const usersRouter: Router = Router();

// Everything under /api/users concerns the logged-in account.
usersRouter.use(requireAuth);

usersRouter.get('/me', userController.getMe);
usersRouter.patch('/me', validate({ body: updateProfileSchema }), userController.updateMe);
usersRouter.post('/me/avatar', avatarUpload.single('avatar'), userController.uploadAvatar);
usersRouter.post('/me/onboarding', userController.completeOnboarding);
