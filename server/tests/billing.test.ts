import {
  type ApiEnvelope,
  type AuthResponse,
  type DiscoverResponse,
  type LikesResponse,
  type SubscriptionDto,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const makeUser = async (name: string, email: string): Promise<{ token: string; id: string }> => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'password-123' });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  await User.updateOne(
    { _id: data.user.id },
    {
      onboardingCompleted: true,
      city: 'London, UK',
      skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'expert' }],
      skillsWanted: [{ name: 'Spanish', category: 'language' }],
      preferences: { format: 'Online', availability: ['evenings'] },
    },
  );
  return { token: data.accessToken, id: data.user.id };
};

const auth = (token: string) => `Bearer ${token}`;

const status = (token: string) =>
  request(app).get('/api/billing/status').set('Authorization', auth(token));
const subscribe = (token: string) =>
  request(app).post('/api/billing/subscribe').set('Authorization', auth(token));
const cancel = (token: string) =>
  request(app).post('/api/billing/cancel').set('Authorization', auth(token));
const likes = (token: string) =>
  request(app).get('/api/discover/likes').set('Authorization', auth(token));
const swipe = (token: string, targetId: string, direction: string) =>
  request(app).post('/api/swipes').set('Authorization', auth(token)).send({ targetId, direction });

describe('billing subscribe / cancel', () => {
  it('starts as free, upgrades to premium, then downgrades', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');

    // Free by default
    const before = (await status(maya.token)).body as ApiEnvelope<SubscriptionDto>;
    expect(before.data).toMatchObject({ isPremium: false, status: 'none', provider: null });

    // Subscribe — premium, active, mock provider, a real period end
    const subRes = await subscribe(maya.token);
    expect(subRes.status).toBe(200);
    const sub = (subRes.body as ApiEnvelope<SubscriptionDto>).data as SubscriptionDto;
    expect(sub).toMatchObject({ isPremium: true, status: 'active', provider: 'mock' });
    expect(sub.currentPeriodEnd).not.toBeNull();

    // Premium removes the daily swipe cap (discover reports unlimited)
    const deck = await request(app).get('/api/discover').set('Authorization', auth(maya.token));
    expect((deck.body as ApiEnvelope<DiscoverResponse>).data?.swipesRemaining).toBeNull();

    // Cancel — back to free, status distinguishes "canceled" from "none"
    const cancelRes = await cancel(maya.token);
    expect(cancelRes.status).toBe(200);
    expect((cancelRes.body as ApiEnvelope<SubscriptionDto>).data).toMatchObject({
      isPremium: false,
      status: 'canceled',
      provider: null,
      currentPeriodEnd: null,
    });
  });

  it('is idempotent to subscribe twice and rejects cancelling when free', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');

    // Nothing to cancel yet
    expect((await cancel(maya.token)).status).toBe(400);

    expect((await subscribe(maya.token)).status).toBe(200);
    // Subscribing again is a no-op, still premium
    const second = await subscribe(maya.token);
    expect(second.status).toBe(200);
    expect((second.body as ApiEnvelope<SubscriptionDto>).data?.isPremium).toBe(true);
  });
});

describe('GET /api/discover/likes — premium gating', () => {
  it('gives free users the count only and premium users the profiles', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');

    // Diego likes Maya; Maya hasn't swiped back
    expect((await swipe(diego.token, maya.id, 'like')).status).toBe(201);

    // Free Maya sees the teaser count but no faces
    const free = (await likes(maya.token)).body as ApiEnvelope<LikesResponse>;
    expect(free.data).toEqual({ count: 1, profiles: [] });

    // Premium Maya sees who it is
    await subscribe(maya.token);
    const premium = (await likes(maya.token)).body as ApiEnvelope<LikesResponse>;
    expect(premium.data?.count).toBe(1);
    expect(premium.data?.profiles).toHaveLength(1);
    expect(premium.data?.profiles[0]).toMatchObject({ id: diego.id, name: 'Diego' });

    // Once Maya swipes back (a match), the like is no longer pending
    expect((await swipe(maya.token, diego.id, 'like')).status).toBe(201);
    const after = (await likes(maya.token)).body as ApiEnvelope<LikesResponse>;
    expect(after.data).toEqual({ count: 0, profiles: [] });
  });
});
