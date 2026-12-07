import { Router } from 'express';
import {
  createApplication,
  listMyApplications,
  listReceivedApplications,
  updateApplication,
} from '../controllers/application.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
} from '../validators/application.validators.js';

const router = Router();

router.post(
  '/',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  validate(createApplicationSchema),
  createApplication
);
router.get('/mine', verifyToken, loadMongoUser, requireActiveUser, listMyApplications);
router.get('/received', verifyToken, loadMongoUser, requireActiveUser, listReceivedApplications);
router.patch(
  '/:id',
  verifyToken,
  loadMongoUser,
  requireActiveUser,
  validate(updateApplicationSchema),
  updateApplication
);

export default router;
