import multer from 'multer';
import { ALLOWED_CERTIFICATE_MIMES, ALLOWED_IMAGE_MIMES } from '../services/upload.service.js';
import { ApiError } from '../utils/api-error.js';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/**
 * Memory storage on purpose: the buffer goes to Cloudinary or is written to
 * disk with a server-generated name, multer never persists anything itself.
 * 5MB cap; only real image mimetypes pass the filter.
 */
export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      callback(null, true);
    } else {
      callback(ApiError.badRequest('Only JPEG, PNG or WebP images are allowed'));
    }
  },
});

/** Certificates additionally accept PDFs. */
export const certificateUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_CERTIFICATE_MIMES.has(file.mimetype)) {
      callback(null, true);
    } else {
      callback(ApiError.badRequest('Only PDF, JPEG, PNG or WebP files are allowed'));
    }
  },
});
