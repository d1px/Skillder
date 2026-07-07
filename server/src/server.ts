import { createServer } from 'node:http';
import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { createSocketServer } from './socket/io.js';

const start = async (): Promise<void> => {
  await connectDb();

  const app = createApp();
  // An explicit HTTP server so Express and Socket.io share one port.
  const httpServer = createServer(app);
  const io = createSocketServer(httpServer);

  httpServer.listen(env.PORT, () => {
    logger.info(`Skillder API + realtime listening on http://localhost:${env.PORT}`);
  });

  const shutdown = (signal: string): void => {
    logger.info({ signal }, 'Shutting down');
    void io.close();
    httpServer.close(() => {
      void disconnectDb().then(() => process.exit(0));
    });
    // If open connections refuse to drain, leave anyway.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

start().catch((err: unknown) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
