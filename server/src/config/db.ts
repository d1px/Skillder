import mongoose from 'mongoose';
import { env, isProd } from './env.js';
import { logger } from './logger.js';

const RETRY_DELAY_MS = 5000;

export const connectDb = async (): Promise<void> => {
  mongoose.connection.on('connected', () => logger.info('MongoDB connected'));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => logger.error({ err }, 'MongoDB connection error'));

  const attempt = async (): Promise<void> => {
    try {
      await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    } catch (err) {
      // In production a dead database means a dead process: fail fast and let
      // the orchestrator restart us. In development keep the API up (health
      // endpoint reports "disconnected") and retry in the background.
      if (isProd) throw err;
      logger.error({ err }, `MongoDB unreachable, retrying in ${RETRY_DELAY_MS / 1000}s`);
      setTimeout(() => void attempt(), RETRY_DELAY_MS);
    }
  };

  await attempt();
};

export const disconnectDb = (): Promise<void> => mongoose.disconnect();
