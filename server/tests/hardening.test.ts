import { type ApiEnvelope, type HealthStatus } from '@skillder/shared';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

afterEach(() => {
  vi.restoreAllMocks();
});

describe('health as a readiness probe', () => {
  it('answers 200 while the database is reachable', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect((res.body as ApiEnvelope<HealthStatus>).data?.db).toBe('connected');
  });

  it('answers 503 when the database is unreachable, so the instance is pulled from rotation', async () => {
    // The shared test setup always has a live in-memory Mongo, so the failure
    // path only exists if we simulate it. Orchestrators route on the STATUS
    // CODE, which is exactly what this asserts.
    vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(
      mongoose.ConnectionStates.disconnected,
    );

    const res = await request(app).get('/api/health');
    const body = res.body as ApiEnvelope<HealthStatus>;

    expect(res.status).toBe(503);
    expect(body.data?.db).toBe('disconnected');
    expect(body.message).toBe('Database unreachable');
  });
});
