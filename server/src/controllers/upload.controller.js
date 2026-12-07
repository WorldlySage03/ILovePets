import crypto from 'node:crypto';
import { env } from '../config/env.js';

const ALLOWED_FOLDERS = {
  pets: 'ilovepets/pets',
  strays: 'ilovepets/strays',
  avatars: 'ilovepets/avatars',
  reports: 'ilovepets/reports',
};

function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

/**
 * Return a short-lived signed payload so the browser can upload
 * directly to Cloudinary without exposing CLOUDINARY_API_SECRET.
 */
export async function createUploadSignature(req, res) {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({
      success: false,
      message:
        'Cloudinary is not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.',
    });
  }

  const folderKey = req.body?.folder || 'pets';
  const folder = ALLOWED_FOLDERS[folderKey] || ALLOWED_FOLDERS.pets;
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary signs parameters sorted alphabetically, followed by the API secret.
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  return res.json({
    success: true,
    data: {
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      timestamp,
      folder,
      signature,
    },
  });
}
