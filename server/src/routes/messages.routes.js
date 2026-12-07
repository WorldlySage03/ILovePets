import { Router } from 'express';
import {
  createOrGetConversation,
  getConversationMessages,
  getUnreadMessageCount,
  listConversations,
  sendMessage,
} from '../controllers/message.controller.js';
import { verifyToken, loadMongoUser, requireActiveUser } from '../middleware/verifyToken.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { createConversationSchema, sendMessageSchema } from '../validators/message.validators.js';

const router = Router();

router.use(verifyToken, loadMongoUser, requireActiveUser, requireRole('buyer', 'seller'));

router.get('/unread-count', getUnreadMessageCount);
router.get('/conversations', listConversations);
router.post('/conversations', validate(createConversationSchema), createOrGetConversation);
router.get('/conversations/:id', getConversationMessages);
router.post('/conversations/:id', validate(sendMessageSchema), sendMessage);

export default router;
