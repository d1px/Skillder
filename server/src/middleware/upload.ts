import multer from 'multer';
import { ALLOWED_IMAGE_MIMES } from '../services/upload.service.js';
import { ApiError } from '../utils/api-error.js';

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

/**
 * Memory storage on purpose: the buffer goes to Cloudinary or is written to
 * disk with a server-generated name — multer never persists anything itself.
 * 5MB cap; only real image mimetypes pass the filter.
 */
export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      callback(null, true);
    } else {
      callback(ApiError.badRequest('Only JPEG, PNG or WebP images are allowed'));
    }
  },
});
