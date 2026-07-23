import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

/** The header browsers actually gate on. Absent means the request is refused. */
const allowOriginFor = async (origin?: string): Promise<string | undefined> => {
  const req = request(app).get('/api/health');
  if (origin) req.set('Origin', origin);
  const res = await req;
  return res.headers['access-control-allow-origin'];
};

describe('CORS allowlist', () => {
  it('allows the configured web client origin', async () => {
    expect(await allowOriginFor('http://localhost:5173')).toBe('http://localhost:5173');
  });

  it('allows native wrapper origins so Capacitor builds can reach the API', async () => {
    expect(await allowOriginFor('capacitor://localhost')).toBe('capacitor://localhost');
    expect(await allowOriginFor('ionic://localhost')).toBe('ionic://localhost');
    expect(await allowOriginFor('http://localhost')).toBe('http://localhost');
  });

  it('refuses an unknown origin', async () => {
    expect(await allowOriginFor('https://evil.example.com')).toBeUndefined();
  });

  it('allows requests with no Origin header (same origin, curl, health probes)', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  it('never answers with a wildcard, because the API is used with credentials', async () => {
    expect(await allowOriginFor('http://localhost:5173')).not.toBe('*');
  });
});
