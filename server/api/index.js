import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { requireEnv } from '../src/config/env.js';
import { initFirebaseAdmin } from '../src/config/firebaseAdmin.js';
import { initMessaging } from '../src/services/notification.service.js';

const app = createApp();
let initPromise = null;

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      requireEnv();
      await connectDB({ exitOnError: false });
      initFirebaseAdmin();
      await initMessaging();
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  try {
    await ensureInitialized();
  } catch (error) {
    console.error('[api] Initialization failed:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server initialization failed',
    });
  }
  return app(req, res);
}
