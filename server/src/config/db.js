import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB Atlas.
 * Call once at application startup.
 */
export async function connectDB() {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV === 'development',
    });
    console.log(`[db] Connected to MongoDB (${env.NODE_ENV}) — database: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('[db] MongoDB connection error:', error.message);
    process.exit(1);
  }
}

export function disconnectDB() {
  return mongoose.disconnect();
}
