import {
  type AdminListingPage,
  type AdminStats,
  type AdminUserPage,
  type ApiEnvelope,
  type AuthResponse,
  type Listing,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const PASSWORD = 'password-123';

const register = async (name: string, email: string): Promise<{ token: string; id: string }> => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: PASSWORD });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  return { token: data.accessToken, id: data.user.id };
};

/** Promote to admin, then log in so the JWT actually carries the admin role. */
const makeAdmin = async (name: string, email: string): Promise<{ token: string; id: string }> => {
  const { id } = await register(name, email);
  await User.updateOne({ _id: id }, { role: 'admin' });
  const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  return { token: data.accessToken, id };
};

const login = (email: string) =>
  request(app).post('/api/auth/login').send({ email, password: PASSWORD });

describe('admin authorization', () => {
  it('gates every route behind the admin role', async () => {
    const user = await register('User', 'user@test.dev');
    const admin = await makeAdmin('Admin', 'admin@test.dev');

    expect((await request(app).get('/api/admin/stats')).status).toBe(401);
    expect(
      (await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${user.token}`))
        .status,
    ).toBe(403);
    expect(
      (await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${admin.token}`))
        .status,
    ).toBe(200);
  });
});

describe('GET /api/admin/stats', () => {
  it('reports platform counts', async () => {
    await register('Alice', 'alice@test.dev');
    const admin = await makeAdmin('Admin', 'admin@test.dev');

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${admin.token}`);
    const stats = (res.body as ApiEnvelope<AdminStats>).data as AdminStats;

    expect(stats.users.total).toBe(2);
    expect(stats.users.admins).toBe(1);
    expect(stats.users.suspended).toBe(0);
  });
});

describe('GET /api/admin/users', () => {
  it('paginates and searches by name or email', async () => {
    await register('Zoe Zebra', 'zoe@test.dev');
    await register('Quinn Fox', 'quinn@test.dev');
    const admin = await makeAdmin('Admin', 'admin@test.dev');

    const all = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${admin.token}`);
    expect((all.body as ApiEnvelope<AdminUserPage>).data?.total).toBe(3);

    const search = await request(app)
      .get('/api/admin/users?q=quinn')
      .set('Authorization', `Bearer ${admin.token}`);
    const page = (search.body as ApiEnvelope<AdminUserPage>).data as AdminUserPage;
    expect(page.items).toHaveLength(1);
    expect(page.items[0]?.email).toBe('quinn@test.dev');
  });
});

describe('suspension', () => {
  const suspend = (token: string, id: string, suspended: boolean) =>
    request(app)
      .patch(`/api/admin/users/${id}/suspend`)
      .set('Authorization', `Bearer ${token}`)
      .send({ suspended });

  it('blocks a suspended user from logging in, and reactivation restores it', async () => {
    const victim = await register('Victim', 'victim@test.dev');
    const admin = await makeAdmin('Admin', 'admin@test.dev');

    expect((await suspend(admin.token, victim.id, true)).status).toBe(200);
    // Suspended → can't log in
    expect((await login('victim@test.dev')).status).toBe(403);

    expect((await suspend(admin.token, victim.id, false)).status).toBe(200);
    // Reactivated → can log in again
    expect((await login('victim@test.dev')).status).toBe(200);
  });

  it('refuses to suspend yourself or another admin', async () => {
    const admin = await makeAdmin('Admin', 'admin@test.dev');
    const otherAdmin = await makeAdmin('Other', 'other@test.dev');

    expect((await suspend(admin.token, admin.id, true)).status).toBe(400);
    expect((await suspend(admin.token, otherAdmin.id, true)).status).toBe(403);
  });
});

describe('DELETE /api/admin/listings/:id', () => {
  it('removes any listing and it disappears from browse', async () => {
    const owner = await register('Owner', 'owner@test.dev');
    await User.updateOne(
      { _id: owner.id },
      {
        onboardingCompleted: true,
        city: 'London, UK',
        skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'expert' }],
        skillsWanted: [{ name: 'Spanish', category: 'language' }],
      },
    );
    const admin = await makeAdmin('Admin', 'admin@test.dev');

    const created = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'React mentoring for beginners',
        blurb: 'Hooks, components, and code review in friendly sessions.',
        category: 'tech',
        format: 'Online',
        looking: ['Spanish'],
      });
    const listingId = (created.body as ApiEnvelope<Listing>).data?.id as string;

    const listRes = await request(app)
      .get('/api/admin/listings')
      .set('Authorization', `Bearer ${admin.token}`);
    expect((listRes.body as ApiEnvelope<AdminListingPage>).data?.total).toBe(1);

    expect(
      (
        await request(app)
          .delete(`/api/admin/listings/${listingId}`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(200);

    const browse = await request(app).get('/api/listings');
    expect((browse.body as ApiEnvelope<{ total: number }>).data?.total).toBe(0);
  });
});
