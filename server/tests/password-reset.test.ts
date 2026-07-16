import { type ApiEnvelope } from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { PasswordResetToken } from '../src/models/password-reset-token.model.js';
import { requestPasswordReset } from '../src/services/auth.service.js';
import { sendPasswordResetEmail } from '../src/services/email.service.js';

const app = createApp();

const register = (email: string) =>
  request(app)
    .post('/api/auth/register')
    .send({ name: 'Maya Chen', email, password: 'original-pass-1' });

const login = (email: string, password: string) =>
  request(app).post('/api/auth/login').send({ email, password });

describe('POST /api/auth/forgot', () => {
  it('answers identically for known and unknown emails', async () => {
    await register('maya@test.dev');

    const known = await request(app).post('/api/auth/forgot').send({ email: 'maya@test.dev' });
    const unknown = await request(app).post('/api/auth/forgot').send({ email: 'ghost@test.dev' });

    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect((known.body as ApiEnvelope<null>).message).toBe(
      (unknown.body as ApiEnvelope<null>).message,
    );

    // …but only the real account got a token.
    expect(await PasswordResetToken.countDocuments({})).toBe(1);
  });

  it('stores only a hash of the token', async () => {
    await register('maya@test.dev');
    const raw = await requestPasswordReset('maya@test.dev');

    const doc = await PasswordResetToken.findOne({});
    expect(raw).toBeTruthy();
    expect(doc?.tokenHash).toBeTruthy();
    expect(doc?.tokenHash).not.toBe(raw);
  });
});

describe('POST /api/auth/reset', () => {
  it('changes the password once and kills existing sessions', async () => {
    await register('maya@test.dev');
    // A live session whose refresh cookie should die with the reset.
    const session = await login('maya@test.dev', 'original-pass-1');
    const cookie = session.headers['set-cookie']![0]!;

    const raw = (await requestPasswordReset('maya@test.dev'))!;

    const reset = await request(app)
      .post('/api/auth/reset')
      .send({ token: raw, password: 'brand-new-pass-2' });
    expect(reset.status).toBe(200);

    // Old password dead, new one works.
    expect((await login('maya@test.dev', 'original-pass-1')).status).toBe(401);
    expect((await login('maya@test.dev', 'brand-new-pass-2')).status).toBe(200);

    // The pre-reset refresh token was revoked.
    const refresh = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
    expect(refresh.status).toBe(401);

    // The link only works once.
    const again = await request(app)
      .post('/api/auth/reset')
      .send({ token: raw, password: 'third-pass-3' });
    expect(again.status).toBe(400);
  });

  it('rejects expired and unknown tokens with one uniform message', async () => {
    await register('maya@test.dev');
    const raw = (await requestPasswordReset('maya@test.dev'))!;
    await PasswordResetToken.updateOne({}, { expiresAt: new Date(Date.now() - 1000) });

    const expired = await request(app)
      .post('/api/auth/reset')
      .send({ token: raw, password: 'whatever-pass-1' });
    const unknown = await request(app)
      .post('/api/auth/reset')
      .send({ token: 'f'.repeat(64), password: 'whatever-pass-1' });

    expect(expired.status).toBe(400);
    expect(unknown.status).toBe(400);
    expect((expired.body as ApiEnvelope<null>).message).toBe(
      (unknown.body as ApiEnvelope<null>).message,
    );
  });
});

describe('password reset email', () => {
  it('carries the reset link and the one-hour warning', async () => {
    const info = (await sendPasswordResetEmail(
      'maya@test.dev',
      'Maya Chen',
      'http://localhost:5173/reset-password?token=abc123',
    )) as { message: string };
    const mail = JSON.parse(info.message) as { to: { address: string }[]; text: string };

    expect(mail.to[0]?.address).toBe('maya@test.dev');
    expect(mail.text).toContain('/reset-password?token=abc123');
    expect(mail.text).toContain('expires in 1 hour');
  });
});
