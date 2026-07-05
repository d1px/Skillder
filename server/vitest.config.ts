import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    env: {
      NODE_ENV: 'test',
    },
    // First run downloads the mongod binary for mongodb-memory-server.
    hookTimeout: 120_000,
    testTimeout: 15_000,
  },
});
