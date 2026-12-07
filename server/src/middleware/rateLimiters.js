import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const isDev = env.NODE_ENV === 'development';

export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: isDev ? Math.max(env.RATE_LIMIT_MAX, 1000) : Math.max(env.RATE_LIMIT_MAX, 300),
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: isDev ? 60 : 20,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: env.CHAT_RATE_LIMIT_MAX,
  message: {
    success: false,
    message: 'Chat rate limit exceeded (20 messages per 10 minutes).',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const strayReportLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: 10,
  message: {
    success: false,
    message: 'Too many stray reports, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
