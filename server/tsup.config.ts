import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts'],
  format: 'esm',
  target: 'node22',
  clean: true,
  sourcemap: true,
  // @skillder/shared ships raw TypeScript (internal-package pattern),
  // so it must be compiled into the bundle rather than left as an import.
  noExternal: ['@skillder/shared'],
});
