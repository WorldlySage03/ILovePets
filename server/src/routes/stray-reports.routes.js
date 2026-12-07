import { Router } from 'express';
import {
  createStrayReport,
  listStrayReports,
  getStrayReport,
  listMyStrayReports,
  updateStrayReportStatus,
} from '../controllers/stray-report.controller.js';
import { verifyToken, optionalAuth, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import {
  createStrayReportSchema,
  updateStrayReportStatusSchema,
} from '../validators/stray-report.validators.js';
import { strayReportLimiter } from '../middleware/rateLimiters.js';

const router = Router();

// Public list
router.get('/', optionalAuth, listStrayReports);

// Authenticated: create / my reports
router.post(
  '/',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  strayReportLimiter,
  validate(createStrayReportSchema),
  createStrayReport
);
router.get('/mine', verifyToken, loadMongoUser, requireActiveUser, listMyStrayReports);
router.get('/:id', optionalAuth, getStrayReport);

// Admin or assigned rescuer can update status
router.patch(
  '/:id/status',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  validate(updateStrayReportStatusSchema),
  updateStrayReportStatus
);

export default router;
