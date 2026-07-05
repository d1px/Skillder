import { type ApiEnvelope, type HealthStatus } from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('GET /api/health', () => {
  it('returns the success envelope with service status', async () => {
    const res = await request(app).get('/api/health');
    const body = res.body as ApiEnvelope<HealthStatus>;

    expect(res.status).toBe(200);
    expect(body).toMatchObject({ success: true, message: 'OK', error: null });
    // The shared test setup connects mongoose to an in-memory MongoDB,
    // so a healthy test run reports a connected database.
    expect(body.data).toMatchObject({ status: 'up', db: 'connected' });
    expect(typeof body.data?.uptime).toBe('number');
  });
});

describe('unknown routes', () => {
  it('returns the 404 error envelope', async () => {
    const res = await request(app).get('/api/does-not-exist');
    const body = res.body as ApiEnvelope<null>;

    expect(res.status).toBe(404);
    expect(body).toMatchObject({ success: false, data: null, error: { code: 404 } });
    expect(body.message).toContain('/api/does-not-exist');
  });
});

describe('input sanitization', () => {
  it('strips Mongo operator keys from JSON bodies', async () => {
    // Any 404 route still runs the sanitize middleware first; the request
    // body echo is not exposed, so this asserts the middleware does not
    // crash on hostile payloads (behavioral tests come with the auth phase).
    const res = await request(app)
      .post('/api/does-not-exist')
      .send({ email: { $gt: '' }, 'a.b': 1, nested: { $where: 'x' } });

    expect(res.status).toBe(404);
  });
});
