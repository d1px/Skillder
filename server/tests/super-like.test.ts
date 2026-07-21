import {
  SUPER_LIKE_LIMIT_FREE,
  SUPER_LIKE_LIMIT_PREMIUM,
  type ApiEnvelope,
  type AuthResponse,
  type DiscoverResponse,
  type MessageDto,
  type SwipeResult,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Match } from '../src/models/match.model.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const makeUser = async (
  name: string,
  email: string,
  overrides: Record<string, unknown> = {},
): Promise<{ token: string; id: string }> => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'Password-123' });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  await User.updateOne(
    { _id: data.user.id },
    {
      onboardingCompleted: true,
      city: 'London, UK',
      skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'expert' }],
      skillsWanted: [{ name: 'Spanish', category: 'language' }],
      preferences: { format: 'Online', availability: ['evenings'] },
      ...overrides,
    },
  );
  return { token: data.accessToken, id: data.user.id };
};

const swipe = (token: string, targetId: string, direction: string) =>
  request(app)
    .post('/api/swipes')
    .set('Authorization', `Bearer ${token}`)
    .send({ targetId, direction });

describe('Super Like', () => {
  it('opens a direct chat without a reciprocal like', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');

    const res = await swipe(maya.token, diego.id, 'super');
    const result = (res.body as ApiEnvelope<SwipeResult>).data as SwipeResult;

    expect(res.status).toBe(201);
    expect(result.mutual).toBe(false);
    expect(result.match).not.toBeNull();
    expect(await Match.countDocuments()).toBe(1);

    // The super-liker can message the person straight away.
    const matchId = result.match!.id;
    const sent = await request(app)
      .post(`/api/matches/${matchId}/messages`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ body: 'Hi! I would love to trade skills.' });
    expect(sent.status).toBe(201);
    expect(((sent.body as ApiEnvelope<MessageDto>).data as MessageDto).body).toContain('trade');
  });

  it('enforces the free budget of 1 per rolling 48h', async () => {
    const free = await makeUser('Free', 'free@test.dev');
    const a = await makeUser('Ada', 'ada@test.dev');
    const b = await makeUser('Bo', 'bo@test.dev');

    const first = await swipe(free.token, a.id, 'super');
    const result = (first.body as ApiEnvelope<SwipeResult>).data as SwipeResult;
    expect(first.status).toBe(201);
    expect(result.superLikesRemaining).toBe(SUPER_LIKE_LIMIT_FREE - 1);

    const second = await swipe(free.token, b.id, 'super');
    expect(second.status).toBe(429);
    expect((second.body as ApiEnvelope<null>).error?.details).toMatchObject({
      superLikesRemaining: 0,
    });

    // A regular like still works — only the super budget is spent.
    expect((await swipe(free.token, b.id, 'like')).status).toBe(201);
  });

  it('gives premium 5 per rolling 48h', async () => {
    const prem = await makeUser('Prem', 'prem@test.dev', { isPremium: true });
    const targets = await Promise.all(
      Array.from({ length: SUPER_LIKE_LIMIT_PREMIUM + 1 }, (_, i) =>
        makeUser(`T${i}`, `t${i}@test.dev`),
      ),
    );

    for (let i = 0; i < SUPER_LIKE_LIMIT_PREMIUM; i += 1) {
      expect((await swipe(prem.token, targets[i]!.id, 'super')).status).toBe(201);
    }
    expect((await swipe(prem.token, targets[SUPER_LIKE_LIMIT_PREMIUM]!.id, 'super')).status).toBe(
      429,
    );
  });

  it('reports the budget in the discover response and marks mutual supers', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');

    const deck = await request(app)
      .get('/api/discover')
      .set('Authorization', `Bearer ${maya.token}`);
    expect(
      ((deck.body as ApiEnvelope<DiscoverResponse>).data as DiscoverResponse).superLikesRemaining,
    ).toBe(SUPER_LIKE_LIMIT_FREE);

    // Diego likes Maya first; her super like back is a real mutual match.
    await swipe(diego.token, maya.id, 'like');
    const res = await swipe(maya.token, diego.id, 'super');
    const result = (res.body as ApiEnvelope<SwipeResult>).data as SwipeResult;
    expect(result.mutual).toBe(true);
    expect(result.match).not.toBeNull();
    expect(await Match.countDocuments()).toBe(1);
  });
});
