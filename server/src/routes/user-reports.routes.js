import { Router } from 'express';
import {
  createUserReport,
  listMyUserReports,
} from '../controllers/user-report.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { validate } from '../middleware/validate.js';
import { strayReportLimiter } from '../middleware/rateLimiters.js';
import { createUserReportSchema } from '../validators/user-report.validators.js';

const router = Router();

router.use(verifyToken, loadMongoUser, requireActiveUser);

router.post('/', strayReportLimiter, validate(createUserReportSchema), createUserReport);
router.get('/mine', listMyUserReports);

export default router;
