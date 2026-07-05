import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Ephemeral MongoDB for machines without Docker: boots a real mongod on the
 * default port so the API's default MONGO_URI works unchanged. Data lives in
 * memory and dies with the process — fine for development, useless for
 * anything else. `pnpm --filter @skillder/server dev:db`
 */
const start = async (): Promise<void> => {
  const mongod = await MongoMemoryServer.create({
    instance: { port: 27017, dbName: 'skillder' },
  });

  process.stdout.write(`Ephemeral MongoDB running at ${mongod.getUri()} — Ctrl-C to stop\n`);

  const stop = (): void => {
    void mongod.stop().then(() => process.exit(0));
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
};

start().catch((err: unknown) => {
  process.stderr.write(`Failed to start ephemeral MongoDB: ${String(err)}\n`);
  process.exit(1);
});
