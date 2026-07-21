import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export interface StoredAvatar {
  url: string;
  /** Cloudinary public id; null when stored on local disk. */
  publicId: string | null;
}

/**
 * Env-gated storage: with CLOUDINARY_URL set, images go to Cloudinary
 * (resized server-side to 512², face-centred). Without it, local dev,
 * they land on disk under UPLOAD_DIR and are served at /uploads.
 * Swapping providers is invisible to callers; both return a URL.
 */
const cloudinaryEnabled = Boolean(env.CLOUDINARY_URL);

if (cloudinaryEnabled) {
  // The SDK reads CLOUDINARY_URL from process.env by itself; this call just
  // enforces https URLs.
  cloudinary.config({ secure: true });
}

export const uploadDir = resolve(process.cwd(), env.UPLOAD_DIR);

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const ALLOWED_IMAGE_MIMES = new Set(Object.keys(EXTENSION_BY_MIME));

const uploadToCloudinary = (buffer: Buffer): Promise<StoredAvatar> =>
  new Promise((resolvePromise, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'skillder/avatars',
        transformation: { width: 512, height: 512, crop: 'fill', gravity: 'face' },
      },
      (error, result) => {
        if (error || !result) {
          reject(
            error instanceof Error
              ? error
              : new Error(`Cloudinary upload failed: ${JSON.stringify(error ?? 'no result')}`),
          );
          return;
        }
        resolvePromise({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });

const uploadToDisk = async (buffer: Buffer, mimetype: string): Promise<StoredAvatar> => {
  await mkdir(uploadDir, { recursive: true });
  // Random name + extension derived from the VALIDATED mimetype, the
  // client-supplied filename never touches the filesystem (path traversal,
  // weird characters, double extensions all die here).
  const filename = `${randomBytes(16).toString('hex')}.${EXTENSION_BY_MIME[mimetype] ?? 'bin'}`;
  await writeFile(join(uploadDir, filename), buffer);
  return { url: `/uploads/${filename}`, publicId: null };
};

export const storeAvatar = (buffer: Buffer, mimetype: string): Promise<StoredAvatar> =>
  cloudinaryEnabled ? uploadToCloudinary(buffer) : uploadToDisk(buffer, mimetype);

/** Best-effort cleanup of a replaced avatar, failures are logged, not thrown. */
export const deleteAvatar = async (stored: StoredAvatar): Promise<void> => {
  try {
    if (stored.publicId) {
      await cloudinary.uploader.destroy(stored.publicId);
    } else if (stored.url.startsWith('/uploads/')) {
      await unlink(join(uploadDir, stored.url.slice('/uploads/'.length)));
    }
  } catch (err) {
    logger.warn({ err, url: stored.url }, 'Failed to delete previous avatar');
  }
};

/* --------------------------- certificates --------------------------- */

const CERT_EXTENSION_BY_MIME: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/** Certificates accept PDFs on top of the image types avatars allow. */
export const ALLOWED_CERTIFICATE_MIMES = new Set(Object.keys(CERT_EXTENSION_BY_MIME));

const certToCloudinary = (buffer: Buffer, isPdf: boolean): Promise<StoredAvatar> =>
  new Promise((resolvePromise, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      // PDFs must upload as `raw`; images keep the default image pipeline.
      { folder: 'skillder/certificates', resource_type: isPdf ? 'raw' : 'image' },
      (error, result) => {
        if (error || !result) {
          reject(
            error instanceof Error
              ? error
              : new Error(`Cloudinary upload failed: ${JSON.stringify(error ?? 'no result')}`),
          );
          return;
        }
        resolvePromise({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });

const certToDisk = async (buffer: Buffer, mimetype: string): Promise<StoredAvatar> => {
  await mkdir(uploadDir, { recursive: true });
  const filename = `${randomBytes(16).toString('hex')}.${CERT_EXTENSION_BY_MIME[mimetype] ?? 'bin'}`;
  await writeFile(join(uploadDir, filename), buffer);
  return { url: `/uploads/${filename}`, publicId: null };
};

export const storeCertificate = (buffer: Buffer, mimetype: string): Promise<StoredAvatar> =>
  cloudinaryEnabled
    ? certToCloudinary(buffer, mimetype === 'application/pdf')
    : certToDisk(buffer, mimetype);

/** Best-effort cleanup of a removed certificate. */
export const deleteCertificate = async (stored: StoredAvatar): Promise<void> => {
  try {
    if (stored.publicId) {
      // `raw` (PDF) deletes need the resource_type hint; images are the default.
      await cloudinary.uploader.destroy(stored.publicId, {
        resource_type: stored.url.endsWith('.pdf') ? 'raw' : 'image',
      });
    } else if (stored.url.startsWith('/uploads/')) {
      await unlink(join(uploadDir, stored.url.slice('/uploads/'.length)));
    }
  } catch (err) {
    logger.warn({ err, url: stored.url }, 'Failed to delete certificate');
  }
};
