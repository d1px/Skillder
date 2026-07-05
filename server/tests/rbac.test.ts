import express from 'express';
import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { requireAuth, requireRole } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/error.js';
import { signAccessToken } from '../src/services/token.service.js';

/**
 * RBAC is pure middleware (no DB), so it gets a minimal host app with one
 * admin-gated route — the same wiring every future admin route will use.
 */
const app = express();
app.get('/admin-only', requireAuth, requireRole('admin'), (_req, res) => {
  res.json({ ok: true });
});
app.use(errorHandler);

const tokenFor = (role: 'user' | 'admin'): string =>
  signAccessToken({ sub: new Types.ObjectId().toString(), role });

describe('requireAuth + requireRole', () => {
  it('rejects anonymous requests with 401', async () => {
    const res = await request(app).get('/admin-only');
    expect(res.status).toBe(401);
  });

  it('rejects authenticated non-admins with 403 (not 401)', async () => {
    const res = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${tokenFor('user')}`);
    expect(res.status).toBe(403);
  });

  it('admits admins', async () => {
    const res = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${tokenFor('admin')}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
