import { Router } from 'express';
import {
  getStats,
  listAdminPets,
  approvePet,
  hidePet,
  deleteAdminPet,
  listAdminUsers,
  updateUserRole,
  toggleUserActive,
  listAdminStrayReports,
} from '../controllers/admin.controller.js';
import {
  listAdminUserReports,
  updateAdminUserReport,
} from '../controllers/user-report.controller.js';
import { validate } from '../middleware/validate.js';
import { updateUserReportSchema } from '../validators/user-report.validators.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

// All admin routes require admin role
router.use(verifyToken, loadMongoUser, requireActiveUser, requireRole('admin'));

router.get('/stats', getStats);
router.get('/pets', listAdminPets);
router.patch('/pets/:id/approve', approvePet);
router.patch('/pets/:id/hide', hidePet);
router.delete('/pets/:id', deleteAdminPet);
router.get('/users', listAdminUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/active', toggleUserActive);
router.get('/stray-reports', listAdminStrayReports);
router.get('/user-reports', listAdminUserReports);
router.patch('/user-reports/:id', validate(updateUserReportSchema), updateAdminUserReport);

export default router;
