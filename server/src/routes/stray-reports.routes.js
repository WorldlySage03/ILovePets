import { Router } from 'express';
import {
  createStrayReport,
  listStrayReports,
  getStrayReport,
  listMyStrayReports,
  updateStrayReportStatus,
  submitStatusRequest,
  reviewStatusRequest,
} from '../controllers/stray-report.controller.js';
import { verifyToken, optionalAuth, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import {
  createStrayReportSchema,
  updateStrayReportStatusSchema,
  createStatusRequestSchema,
  reviewStatusRequestSchema,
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

// Authenticated users: submit rescue proof & status change request to admin
router.post(
  '/:id/status-requests',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  validate(createStatusRequestSchema),
  submitStatusRequest
);

// Admin: approve or reject a rescue status change request
router.patch(
  '/:id/status-requests/:requestId',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  requireRole('admin'),
  validate(reviewStatusRequestSchema),
  reviewStatusRequest
);

// Admin or assigned rescuer can update status directly
router.patch(
  '/:id/status',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  validate(updateStrayReportStatusSchema),
  updateStrayReportStatus
);

export default router;
