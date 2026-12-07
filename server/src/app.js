import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiters.js';
import { env } from './config/env.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import petRoutes from './routes/pets.routes.js';
import favoriteRoutes from './routes/favorites.routes.js';
import applicationRoutes from './routes/applications.routes.js';
import strayReportRoutes from './routes/stray-reports.routes.js';
import notificationRoutes from './routes/notifications.routes.js';
import chatRoutes from './routes/chat.routes.js';
import adminRoutes from './routes/admin.routes.js';
import uploadRoutes from './routes/uploads.routes.js';
import messagesRoutes from './routes/messages.routes.js';
import userReportRoutes from './routes/user-reports.routes.js';

export function createApp() {
  const app = express();

  // Trust Vercel / reverse proxy headers for express-rate-limit and client IP detection.
  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        const configuredOrigins = (env.CLIENT_ORIGIN || '')
          .split(',')
          .map((value) => value.trim().replace(/\/+$/, ''))
          .filter(Boolean);
        const allowed = [
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          ...configuredOrigins,
        ];
        const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : origin;
        if (!normalizedOrigin || allowed.includes(normalizedOrigin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(mongoSanitize());
  app.use('/api', generalLimiter);

  // Health check
  app.get('/', (_req, res) => {
    res.json({ success: true, message: 'ILovePets API is running' });
  });
  app.get('/health', (_req, res) => {
    res.json({ success: true, message: 'ILovePets API is running' });
  });

  // API routes (base path /api)
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/pets', petRoutes);
  app.use('/api/favorites', favoriteRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/stray-reports', strayReportRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/uploads', uploadRoutes);
  app.use('/api/messages', messagesRoutes);
  app.use('/api/user-reports', userReportRoutes);

  // 404
  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  // Central error handler
  app.use(errorHandler);

  return app;
}
