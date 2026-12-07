import { Router } from 'express';
import { chat } from '../controllers/chat.controller.js';
import { chatLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/', chatLimiter, chat);

export default router;
