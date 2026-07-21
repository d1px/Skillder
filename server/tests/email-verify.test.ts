import { type ApiEnvelope, type AuthResponse, type UserProfile } from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { EmailVerifyToken } from '../src/models/email-verify-token.model.js';
import { requestEmailVerification } from '../src/services/auth.service.js';

const app = createApp();

const register = async (email: string): Promise<{ token: string; id: string }> => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Maya Chen', email, password: 'Password-123' });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  return { token: data.accessToken, id: data.user.id };
};

describe('POST /api/auth/verify-email/request', () => {
  it('requires a session and creates a hashed, single token', async () => {
    expect((await request(app).post('/api/auth/verify-email/request')).status).toBe(401);

    const me = await register('maya@test.dev');
    const res = await request(app)
      .post('/api/auth/verify-email/request')
      .set('Authorization', `Bearer ${me.token}`);

    expect(res.status).toBe(200);
    expect(await EmailVerifyToken.countDocuments()).toBe(1);
  });

  it('stores only a hash of the token', async () => {
    const me = await register('maya@test.dev');
    const raw = await requestEmailVerification(me.id);

    const doc = await EmailVerifyToken.findOne({});
    expect(doc?.tokenHash).toBeDefined();
    expect(doc?.tokenHash).not.toBe(raw);
  });
});

describe('POST /api/auth/verify-email', () => {
  it('verifies once, earns the badge, and rejects reuse', async () => {
    const me = await register('maya@test.dev');
    const raw = await requestEmailVerification(me.id);

    const ok = await request(app).post('/api/auth/verify-email').send({ token: raw });
    expect(ok.status).toBe(200);

    // The flag and the badge both show on the profile.
    const profile = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${me.token}`);
    const data = (profile.body as ApiEnvelope<UserProfile>).data as UserProfile;
    expect(data.emailVerified).toBe(true);
    expect(data.badges).toContain('verified');

    // Single use.
    const again = await request(app).post('/api/auth/verify-email').send({ token: raw });
    expect(again.status).toBe(400);
  });

  it('rejects a bogus token and refuses re-request once verified', async () => {
    const me = await register('maya@test.dev');

    const bogus = await request(app)
      .post('/api/auth/verify-email')
      .send({ token: 'f'.repeat(64) });
    expect(bogus.status).toBe(400);

    const raw = await requestEmailVerification(me.id);
    await request(app).post('/api/auth/verify-email').send({ token: raw });

    const rerequest = await request(app)
      .post('/api/auth/verify-email/request')
      .set('Authorization', `Bearer ${me.token}`);
    expect(rerequest.status).toBe(400);
  });
});
