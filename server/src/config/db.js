import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise = null;

/**
 * Connect to MongoDB Atlas, reusing an active or in-flight connection
 * across serverless invocations.
 */
export async function connectDB({ exitOnError = true } = {}) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.MONGODB_URI, {
        autoIndex: env.NODE_ENV === 'development',
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log(
          `[db] Connected to MongoDB (${env.NODE_ENV}) — database: ${conn.connection.name}`
        );
        return conn.connection;
      })
      .catch((error) => {
        console.error('[db] MongoDB connection error:', error.message);
        if (exitOnError) {
          process.exit(1);
        }
        throw error;
      })
      .finally(() => {
        connectionPromise = null;
      });
  }

  return connectionPromise;
}

export function disconnectDB() {
  return mongoose.disconnect();
}
