import { type ApiEnvelope, type AuthResponse, type AuthUser } from '@skillder/shared';
import request, { type Response } from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

const CREDS = { name: 'Maya Chen', email: 'maya@skillder.app', password: 'sup3r-secret' };

const registerUser = (overrides: Partial<typeof CREDS> = {}): Promise<Response> =>
  request(app)
    .post('/api/auth/register')
    .send({ ...CREDS, ...overrides });

/** Extracts the `skillder_rt=...` pair from a response's Set-Cookie header. */
const refreshCookieOf = (res: Response): string => {
  const cookies = res.headers['set-cookie'] as unknown as string[] | undefined;
  const cookie = cookies?.find((c) => c.startsWith('skillder_rt='));
  expect(cookie, 'expected a skillder_rt cookie').toBeDefined();
  return (cookie as string).split(';')[0] as string;
};

describe('POST /api/auth/register', () => {
  it('creates the account, returns the auth payload and sets the refresh cookie', async () => {
    const res = await registerUser();
    const body = res.body as ApiEnvelope<AuthResponse>;

    expect(res.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data?.user).toMatchObject({
      name: CREDS.name,
      email: CREDS.email,
      role: 'user',
      isPremium: false,
    });
    expect(typeof body.data?.accessToken).toBe('string');
    // The password hash must never leave the API
    expect(JSON.stringify(body)).not.toContain('passwordHash');

    const rawCookie = (res.headers['set-cookie'] as unknown as string[]).find((c) =>
      c.startsWith('skillder_rt='),
    ) as string;
    expect(rawCookie).toContain('HttpOnly');
    expect(rawCookie).toContain('SameSite=Strict');
    expect(rawCookie).toContain('Path=/api/auth');
  });

  it('normalizes the email casing via the shared schema', async () => {
    const res = await registerUser({ email: 'MAYA@Skillder.APP' });
    const body = res.body as ApiEnvelope<AuthResponse>;
    expect(body.data?.user.email).toBe('maya@skillder.app');
  });

  it('rejects a duplicate email with 409', async () => {
    await registerUser();
    const res = await registerUser();
    expect(res.status).toBe(409);
  });

  it('rejects invalid input with 400 and per-field details', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'M', email: 'not-an-email', password: 'short' });
    const body = res.body as ApiEnvelope<null>;

    expect(res.status).toBe(400);
    const details = body.error?.details as Record<string, string[]>;
    expect(Object.keys(details)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects NoSQL operator payloads at validation', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: { $gt: '' }, password: { $ne: '' } });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials', async () => {
    await registerUser();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: CREDS.email, password: CREDS.password });
    const body = res.body as ApiEnvelope<AuthResponse>;

    expect(res.status).toBe(200);
    expect(body.data?.user.email).toBe(CREDS.email);
    expect(typeof body.data?.accessToken).toBe('string');
  });

  it('returns the same 401 for wrong password and unknown email', async () => {
    await registerUser();
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: CREDS.email, password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ghost@skillder.app', password: CREDS.password });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect((wrongPassword.body as ApiEnvelope<null>).message).toBe(
      (unknownEmail.body as ApiEnvelope<null>).message,
    );
  });
});

describe('GET /api/auth/me', () => {
  it('returns the current user with a valid access token', async () => {
    const reg = await registerUser();
    const { accessToken } = (reg.body as ApiEnvelope<AuthResponse>).data as AuthResponse;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    const body = res.body as ApiEnvelope<AuthUser>;

    expect(res.status).toBe(200);
    expect(body.data?.email).toBe(CREDS.email);
  });

  it('rejects missing and malformed tokens', async () => {
    const missing = await request(app).get('/api/auth/me');
    const garbage = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-real-token');

    expect(missing.status).toBe(401);
    expect(garbage.status).toBe(401);
  });
});

describe('POST /api/auth/refresh — rotation', () => {
  it('issues a new access token and a DIFFERENT refresh cookie', async () => {
    const reg = await registerUser();
    const cookie1 = refreshCookieOf(reg);

    const res = await request(app).post('/api/auth/refresh').set('Cookie', cookie1);
    const body = res.body as ApiEnvelope<AuthResponse>;

    expect(res.status).toBe(200);
    expect(typeof body.data?.accessToken).toBe('string');
    expect(refreshCookieOf(res)).not.toBe(cookie1);
  });

  it('rejects a request without a cookie', async () => {
    const res = await request(app).post('/api/auth/refresh');
    expect(res.status).toBe(401);
  });

  it('detects reuse of a rotated token and revokes the whole family', async () => {
    const reg = await registerUser();
    const cookie1 = refreshCookieOf(reg);

    // Legitimate rotation: cookie1 spent, cookie2 issued
    const first = await request(app).post('/api/auth/refresh').set('Cookie', cookie1);
    const cookie2 = refreshCookieOf(first);

    // Replay of the spent cookie1 — this is what a stolen token looks like
    const replay = await request(app).post('/api/auth/refresh').set('Cookie', cookie1);
    expect(replay.status).toBe(401);

    // The family is dead: even the "legitimate" cookie2 no longer works
    const afterBreach = await request(app).post('/api/auth/refresh').set('Cookie', cookie2);
    expect(afterBreach.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('clears the cookie and revokes the session', async () => {
    const reg = await registerUser();
    const cookie = refreshCookieOf(reg);

    const out = await request(app).post('/api/auth/logout').set('Cookie', cookie);
    expect(out.status).toBe(200);

    const cleared = (out.headers['set-cookie'] as unknown as string[]).find((c) =>
      c.startsWith('skillder_rt='),
    ) as string;
    expect(cleared).toMatch(/skillder_rt=;/);

    // The revoked token can no longer refresh
    const res = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
    expect(res.status).toBe(401);
  });
});
