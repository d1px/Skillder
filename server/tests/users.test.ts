import { type ApiEnvelope, type AuthResponse, type UserProfile } from '@skillder/shared';
import { rm } from 'node:fs/promises';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { uploadDir } from '../src/services/upload.service.js';

const app = createApp();

afterAll(async () => {
  await rm(uploadDir, { recursive: true, force: true });
});

/** Registers a fresh user and returns their access token. */
const freshToken = async (email = `user-${Date.now()}-${Math.random()}@test.dev`) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'password-123' });
  return ((res.body as ApiEnvelope<AuthResponse>).data as AuthResponse).accessToken;
};

const COMPLETE_PROFILE = {
  bio: 'I teach React and want to learn Spanish.',
  city: 'London, UK',
  skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'advanced' }],
  skillsWanted: [{ name: 'Spanish', category: 'language' }],
  preferences: { format: 'Online', availability: ['evenings', 'weekends'] },
};

// 1×1 transparent PNG
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

describe('GET /api/users/me', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/users/me');
    expect(res.status).toBe(401);
  });

  it('returns the profile with sensible defaults for a fresh account', async () => {
    const token = await freshToken();
    const res = await request(app).get('/api/users/me').set('Authorization', `Bearer ${token}`);
    const body = res.body as ApiEnvelope<UserProfile>;

    expect(res.status).toBe(200);
    expect(body.data).toMatchObject({
      onboardingCompleted: false,
      bio: '',
      city: '',
      avatarUrl: null,
      skillsOffered: [],
      skillsWanted: [],
      preferences: { format: 'Both', availability: [] },
    });
  });
});

describe('PATCH /api/users/me', () => {
  it('applies partial updates per onboarding step', async () => {
    const token = await freshToken();

    const step1 = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ bio: 'Hello', city: 'Berlin, DE' });
    expect(step1.status).toBe(200);

    const step2 = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ skillsOffered: COMPLETE_PROFILE.skillsOffered });
    const body = step2.body as ApiEnvelope<UserProfile>;

    // Step 2 must not have clobbered step 1
    expect(body.data).toMatchObject({
      bio: 'Hello',
      city: 'Berlin, DE',
      skillsOffered: COMPLETE_PROFILE.skillsOffered,
    });
  });

  it('rejects an unknown category and out-of-range lists', async () => {
    const token = await freshToken();

    const badCategory = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ skillsOffered: [{ name: 'Alchemy', category: 'magic', proficiency: 'expert' }] });
    expect(badCategory.status).toBe(400);

    const tooMany = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        skillsWanted: Array.from({ length: 11 }, (_, i) => ({
          name: `Skill ${i}`,
          category: 'tech',
        })),
      });
    expect(tooMany.status).toBe(400);
  });

  it('updates the display name (profile editing) but rejects a blank one', async () => {
    const token = await freshToken();

    const renamed = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Maya Chen-Rivera' });
    expect(renamed.status).toBe(200);
    expect((renamed.body as ApiEnvelope<UserProfile>).data?.name).toBe('Maya Chen-Rivera');

    const blank = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: ' ' });
    expect(blank.status).toBe(400);
  });

  it('strips privilege-escalation attempts — role and isPremium are untouchable', async () => {
    const token = await freshToken();

    const res = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'admin', isPremium: true, bio: 'sneaky' });
    const body = res.body as ApiEnvelope<UserProfile>;

    expect(res.status).toBe(200);
    expect(body.data).toMatchObject({ role: 'user', isPremium: false, bio: 'sneaky' });
  });
});

describe('POST /api/users/me/onboarding', () => {
  it('refuses an incomplete profile and names the missing fields', async () => {
    const token = await freshToken();
    const res = await request(app)
      .post('/api/users/me/onboarding')
      .set('Authorization', `Bearer ${token}`);
    const body = res.body as ApiEnvelope<null>;

    expect(res.status).toBe(400);
    const details = body.error?.details as { missing: string[] };
    expect(details.missing).toEqual(
      expect.arrayContaining(['city', 'skillsOffered', 'skillsWanted', 'availability']),
    );
  });

  it('completes once the profile is matchable', async () => {
    const token = await freshToken();
    await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send(COMPLETE_PROFILE);

    const res = await request(app)
      .post('/api/users/me/onboarding')
      .set('Authorization', `Bearer ${token}`);
    const body = res.body as ApiEnvelope<UserProfile>;

    expect(res.status).toBe(200);
    expect(body.data?.onboardingCompleted).toBe(true);
  });
});

describe('POST /api/users/me/avatar', () => {
  it('stores a PNG and returns the new URL', async () => {
    const token = await freshToken();
    const res = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${token}`)
      .attach('avatar', TINY_PNG, { filename: 'me.png', contentType: 'image/png' });
    const body = res.body as ApiEnvelope<UserProfile>;

    expect(res.status).toBe(200);
    expect(body.data?.avatarUrl).toMatch(/^\/uploads\/[a-f0-9]{32}\.png$/);
  });

  it('serves the uploaded file back', async () => {
    const token = await freshToken();
    const upload = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${token}`)
      .attach('avatar', TINY_PNG, { filename: 'me.png', contentType: 'image/png' });
    const url = (upload.body as ApiEnvelope<UserProfile>).data?.avatarUrl as string;

    const res = await request(app).get(url);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('image/png');
  });

  it('rejects non-image mimetypes', async () => {
    const token = await freshToken();
    const res = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${token}`)
      .attach('avatar', Buffer.from('#!/bin/sh\necho pwned'), {
        filename: 'script.sh',
        contentType: 'text/x-shellscript',
      });
    expect(res.status).toBe(400);
  });

  it('rejects oversized images', async () => {
    const token = await freshToken();
    const res = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${token}`)
      .attach('avatar', Buffer.alloc(6 * 1024 * 1024), {
        filename: 'huge.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(400);
  });

  it('rejects a missing file', async () => {
    const token = await freshToken();
    const res = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
});
