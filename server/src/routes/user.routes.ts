import { updateProfileSchema, uploadCertificateSchema } from '@skillder/shared';
import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { avatarUpload, certificateUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { objectIdParams } from '../utils/params.js';

export const usersRouter: Router = Router();

// Everything under /api/users concerns the logged-in account.
usersRouter.use(requireAuth);

usersRouter.get('/me', userController.getMe);
usersRouter.patch('/me', validate({ body: updateProfileSchema }), userController.updateMe);
usersRouter.post('/me/avatar', avatarUpload.single('avatar'), userController.uploadAvatar);
usersRouter.post('/me/onboarding', userController.completeOnboarding);
// Certificates (multipart: file field "certificate" + a "name" text field).
usersRouter.post(
  '/me/certificates',
  certificateUpload.single('certificate'),
  validate({ body: uploadCertificateSchema }),
  userController.uploadCertificate,
);
usersRouter.delete(
  '/me/certificates/:id',
  validate({ params: objectIdParams }),
  userController.deleteCertificate,
);
