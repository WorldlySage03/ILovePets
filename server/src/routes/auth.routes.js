import { Router } from 'express';
import { registerAdmin, syncUser } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/verifyToken.js';
import { validate } from '../middleware/validate.js';
import { adminRegisterSchema, syncUserSchema } from '../validators/auth.validators.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const router = Router();

// Test endpoint to verify connectivity
router.get('/test', (_req, res) => {
  res.json({ success: true, message: 'Backend is reachable', timestamp: new Date().toISOString() });
});

// After Firebase signup/login, create or sync the MongoDB user record.
router.post('/sync', authLimiter, verifyToken, validate(syncUserSchema), syncUser);

// Hidden admin registration (requires valid Firebase token + ADMIN_SETUP_SECRET)
router.post(
  '/admin/register',
  authLimiter,
  verifyToken,
  validate(adminRegisterSchema),
  registerAdmin
);

export default router;
