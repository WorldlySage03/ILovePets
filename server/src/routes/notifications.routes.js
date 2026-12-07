import { Router } from 'express';
import {
  registerFcmToken,
  listNotifications,
  markNotificationRead,
  markAllRead,
} from '../controllers/notification.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';

const router = Router();

router.post('/token', verifyToken, loadMongoUser, requireActiveUser, registerFcmToken);
router.get('/', verifyToken, loadMongoUser, requireActiveUser, listNotifications);
router.patch('/read-all', verifyToken, loadMongoUser, requireActiveUser, markAllRead);
router.patch('/:id/read', verifyToken, loadMongoUser, requireActiveUser, markNotificationRead);

export default router;
