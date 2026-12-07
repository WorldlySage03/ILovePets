import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';
import { initMessaging } from './services/notification.service.js';
import { env } from './config/env.js';

async function start() {
  requireEnv();
  await connectDB();
  initFirebaseAdmin();
  initMessaging();

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`[server] Running on http://localhost:${env.PORT}`);
    console.log(`[server] Environment: ${env.NODE_ENV}`);
    console.log(`[server] CORS origin: ${env.CLIENT_ORIGIN}`);
  });
}

function requireEnv() {
  if (!env.MONGODB_URI) {
    console.error('[server] Missing MONGODB_URI in .env');
    process.exit(1);
  }
}

start().catch((error) => {
  console.error('[server] Startup failed:', error.message);
  process.exit(1);
});
