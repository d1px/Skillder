import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type ApiEnvelope } from '@skillder/shared';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

/**
 * The production single-container mode: when CLIENT_DIST is set the server also
 * serves the built SPA. Exercised here against a throwaway dist dir so the
 * behaviour is covered without a Docker build.
 */
describe('production SPA serving (CLIENT_DIST)', () => {
  const dist = mkdtempSync(join(tmpdir(), 'skillder-dist-'));
  const indexHtml = '<!doctype html><title>Skillder</title><div id="root">app shell</div>';
  const original = env.CLIENT_DIST;

  beforeAll(() => {
    writeFileSync(join(dist, 'index.html'), indexHtml);
    writeFileSync(join(dist, 'app.js'), 'console.log("asset")');
    (env as { CLIENT_DIST?: string }).CLIENT_DIST = dist;
  });

  afterAll(() => {
    (env as { CLIENT_DIST?: string }).CLIENT_DIST = original;
  });

  it('serves index.html at the root and hashed assets directly', async () => {
    const app = createApp();

    const root = await request(app).get('/');
    expect(root.status).toBe(200);
    expect(root.text).toContain('id="root"');

    const asset = await request(app).get('/app.js');
    expect(asset.status).toBe(200);
    expect(asset.text).toContain('asset');
  });

  it('falls back to index.html on a deep client route (SPA refresh)', async () => {
    const res = await request(createApp()).get('/app/likes');
    expect(res.status).toBe(200);
    expect(res.text).toContain('id="root"');
  });

  it('still returns a JSON 404 for unknown API routes, not the SPA', async () => {
    const res = await request(createApp()).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toContain('application/json');
    expect((res.body as ApiEnvelope<null>).success).toBe(false);
  });
});
