import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { runSeed } from './run-seed.js';

/** CLI entry: `pnpm seed` (root) or `pnpm --filter @skillder/server seed`. */
const main = async (): Promise<void> => {
  await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const result = await runSeed();
  logger.info(result, `Seeded ${env.MONGO_URI}`);
  await mongoose.disconnect();
};

main().catch((err: unknown) => {
  logger.fatal({ err }, 'Seed failed');
  process.exit(1);
});
