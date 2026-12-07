import { Router } from 'express';
import { z } from 'zod';
import { createUploadSignature } from '../controllers/upload.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const signatureSchema = z.object({
  body: z.object({
    folder: z.enum(['pets', 'strays', 'avatars', 'reports']).default('pets'),
  }),
});

router.post(
  '/signature',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  validate(signatureSchema),
  createUploadSignature
);

export default router;
