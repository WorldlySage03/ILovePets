import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

let adminApp;

export function initFirebaseAdmin() {
  if (getApps().length > 0) {
    adminApp = getApps()[0];
    return { app: adminApp, auth: getAuth(adminApp) };
  }

  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
    throw new Error(
      '[firebase-admin] Missing Firebase Admin credentials. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env'
    );
  }

  adminApp = initializeApp({
    credential: cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY,
    }),
  });

  console.log('[firebase-admin] Initialized');
  return { app: adminApp, auth: getAuth(adminApp) };
}

export function getFirebaseAuth() {
  if (!adminApp) {
    throw new Error('[firebase-admin] Firebase Admin not initialized. Call initFirebaseAdmin() first.');
  }
  return getAuth(adminApp);
}
