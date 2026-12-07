import { Router } from 'express';
import {
  getMe,
  updateMe,
  deleteFcmToken,
} from '../controllers/auth.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/auth.validators.js';

const router = Router();

router.use(verifyToken, loadMongoUser, requireActiveUser);

router.get('/me', getMe);
router.patch('/me', validate(updateProfileSchema), updateMe);
router.delete('/me/fcm-token', deleteFcmToken);

export default router;
