import {
  type AdminReportPage,
  type AdminStats,
  type ApiEnvelope,
  type AuthResponse,
  type Listing,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const PASSWORD = 'Password-123';

const register = async (name: string, email: string): Promise<{ token: string; id: string }> => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: PASSWORD });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  return { token: data.accessToken, id: data.user.id };
};

const makeAdmin = async (name: string, email: string): Promise<{ token: string; id: string }> => {
  const { id } = await register(name, email);
  await User.updateOne({ _id: id }, { role: 'admin' });
  const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  return { token: ((res.body as ApiEnvelope<AuthResponse>).data as AuthResponse).accessToken, id };
};

const makeListing = async (token: string): Promise<string> => {
  const res = await request(app)
    .post('/api/listings')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Totally legitimate mentoring',
      blurb: 'Definitely not spam. Sessions run about an hour each.',
      category: 'tech',
      format: 'Online',
      looking: ['Spanish'],
    });
  return (res.body as ApiEnvelope<Listing>).data!.id;
};

const report = (token: string, body: Record<string, unknown>) =>
  request(app).post('/api/reports').set('Authorization', `Bearer ${token}`).send(body);

describe('POST /api/reports', () => {
  it('requires auth and validates the target', async () => {
    const maya = await register('Maya', 'maya@test.dev');

    expect(
      (
        await request(app)
          .post('/api/reports')
          .send({ targetType: 'user', targetId: maya.id, reason: 'spam' })
      ).status,
    ).toBe(401);

    // Unknown target id → 404
    expect(
      (
        await report(maya.token, {
          targetType: 'user',
          targetId: 'ffffffffffffffffffffffff',
          reason: 'spam',
        })
      ).status,
    ).toBe(404);
  });

  it('blocks self-reports and duplicate reports', async () => {
    const maya = await register('Maya', 'maya@test.dev');
    const diego = await register('Diego', 'diego@test.dev');
    const listingId = await makeListing(maya.token);

    // Can't report yourself or your own listing
    expect(
      (await report(maya.token, { targetType: 'user', targetId: maya.id, reason: 'spam' })).status,
    ).toBe(400);
    expect(
      (await report(maya.token, { targetType: 'listing', targetId: listingId, reason: 'spam' }))
        .status,
    ).toBe(400);

    // First report lands; the identical second one is a 409
    expect(
      (
        await report(diego.token, {
          targetType: 'listing',
          targetId: listingId,
          reason: 'spam',
          details: 'Keeps linking to a paid course.',
        })
      ).status,
    ).toBe(201);
    expect(
      (await report(diego.token, { targetType: 'listing', targetId: listingId, reason: 'other' }))
        .status,
    ).toBe(409);
  });
});

describe('admin moderation queue', () => {
  it('lists reports with resolved labels and closes them exactly once', async () => {
    const maya = await register('Maya', 'maya@test.dev');
    const diego = await register('Diego', 'diego@test.dev');
    const admin = await makeAdmin('Admin', 'admin@test.dev');
    const listingId = await makeListing(maya.token);

    await report(diego.token, { targetType: 'listing', targetId: listingId, reason: 'spam' });
    await report(diego.token, {
      targetType: 'user',
      targetId: maya.id,
      reason: 'scam',
      details: 'Asked to pay off-platform.',
    });

    // Non-admins can't see the queue
    expect(
      (await request(app).get('/api/admin/reports').set('Authorization', `Bearer ${diego.token}`))
        .status,
    ).toBe(403);

    const queue = await request(app)
      .get('/api/admin/reports?status=open')
      .set('Authorization', `Bearer ${admin.token}`);
    const page = (queue.body as ApiEnvelope<AdminReportPage>).data as AdminReportPage;
    expect(page.total).toBe(2);
    const labels = page.items.map((r) => r.targetLabel);
    expect(labels).toContain('Totally legitimate mentoring');
    expect(labels).toContain('Maya');
    expect(page.items.every((r) => r.reporter.name === 'Diego')).toBe(true);

    // Open reports show in the stats
    const stats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${admin.token}`);
    expect((stats.body as ApiEnvelope<AdminStats>).data?.reportsOpen).toBe(2);

    // Resolve one, dismiss is then invalid on the same report
    const reportId = page.items[0]!.id;
    expect(
      (
        await request(app)
          .patch(`/api/admin/reports/${reportId}`)
          .set('Authorization', `Bearer ${admin.token}`)
          .send({ status: 'resolved' })
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .patch(`/api/admin/reports/${reportId}`)
          .set('Authorization', `Bearer ${admin.token}`)
          .send({ status: 'dismissed' })
      ).status,
    ).toBe(400);

    // The open filter now shows one; the stat follows
    const after = await request(app)
      .get('/api/admin/reports?status=open')
      .set('Authorization', `Bearer ${admin.token}`);
    expect((after.body as ApiEnvelope<AdminReportPage>).data?.total).toBe(1);
  });
});
