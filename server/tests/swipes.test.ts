import {
  SWIPE_DAILY_LIMIT,
  type ApiEnvelope,
  type AuthResponse,
  type DiscoverResponse,
  type MatchDto,
  type SwipeResult,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Match } from '../src/models/match.model.js';
import { Message } from '../src/models/message.model.js';
import { Swipe } from '../src/models/swipe.model.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

/** A complete, onboarded, swipe-ready account. Returns token + id. */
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

const swipe = (token: string, targetId: string, direction = 'like') =>
  request(app)
    .post('/api/swipes')
    .set('Authorization', `Bearer ${token}`)
    .send({ targetId, direction });

describe('GET /api/discover', () => {
  it('requires authentication', async () => {
    expect((await request(app).get('/api/discover')).status).toBe(401);
  });

  it('403s until onboarding is complete', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Fresh', email: 'fresh@test.dev', password: 'Password-123' });
    const token = ((res.body as ApiEnvelope<AuthResponse>).data as AuthResponse).accessToken;

    expect(
      (await request(app).get('/api/discover').set('Authorization', `Bearer ${token}`)).status,
    ).toBe(403);
  });

  it('returns onboarded strangers, excluding self and already-swiped', async () => {
    const me = await makeUser('Me', 'me@test.dev');
    const a = await makeUser('Ada', 'ada@test.dev');
    await makeUser('Bo', 'bo@test.dev');

    await swipe(me.token, a.id, 'pass');

    const res = await request(app).get('/api/discover').set('Authorization', `Bearer ${me.token}`);
    const data = (res.body as ApiEnvelope<DiscoverResponse>).data as DiscoverResponse;

    const ids = data.profiles.map((p) => p.id);
    expect(ids).not.toContain(me.id);
    expect(ids).not.toContain(a.id); // already passed
    expect(ids).toHaveLength(1); // just Bo
    expect(data.profiles[0]?.compatibility).toBeGreaterThan(0);
  });

  it('reports swipesRemaining for free users and null for premium', async () => {
    const free = await makeUser('Free', 'free@test.dev');
    const premium = await makeUser('Prem', 'prem@test.dev', { isPremium: true });

    const freeRes = await request(app)
      .get('/api/discover')
      .set('Authorization', `Bearer ${free.token}`);
    const premRes = await request(app)
      .get('/api/discover')
      .set('Authorization', `Bearer ${premium.token}`);

    expect((freeRes.body as ApiEnvelope<DiscoverResponse>).data?.swipesRemaining).toBe(
      SWIPE_DAILY_LIMIT,
    );
    expect((premRes.body as ApiEnvelope<DiscoverResponse>).data?.swipesRemaining).toBeNull();
  });
});

describe('POST /api/swipes', () => {
  it('records a swipe and decrements the remaining count', async () => {
    const me = await makeUser('Me', 'me@test.dev');
    const target = await makeUser('Target', 'target@test.dev');

    const res = await swipe(me.token, target.id, 'like');
    const data = (res.body as ApiEnvelope<SwipeResult>).data as SwipeResult;

    expect(res.status).toBe(201);
    expect(data.match).toBeNull();
    expect(data.swipesRemaining).toBe(SWIPE_DAILY_LIMIT - 1);
    expect(await Swipe.countDocuments()).toBe(1);
  });

  it('rejects swiping on yourself and on unknown targets', async () => {
    const me = await makeUser('Me', 'me@test.dev');
    expect((await swipe(me.token, me.id)).status).toBe(400);
    expect((await swipe(me.token, '0'.repeat(24))).status).toBe(404);
  });

  it('rejects a second swipe on the same person (unique index)', async () => {
    const me = await makeUser('Me', 'me@test.dev');
    const target = await makeUser('Target', 'target@test.dev');

    expect((await swipe(me.token, target.id, 'like')).status).toBe(201);
    expect((await swipe(me.token, target.id, 'pass')).status).toBe(409);
  });

  it('creates a match on a mutual like — and both directions see it', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');

    // Maya likes Diego first — no match yet (one-sided)
    const first = await swipe(maya.token, diego.id, 'like');
    expect((first.body as ApiEnvelope<SwipeResult>).data?.match).toBeNull();

    // Diego likes back — match!
    const second = await swipe(diego.token, maya.id, 'super');
    const result = (second.body as ApiEnvelope<SwipeResult>).data as SwipeResult;
    expect(result.match).not.toBeNull();
    expect(result.match?.user.id).toBe(maya.id);

    // Exactly one Match document (canonical pair, no duplicate)
    expect(await Match.countDocuments()).toBe(1);

    // Both users list the match, each seeing the OTHER person
    const mayaMatches = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${maya.token}`);
    const diegoMatches = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${diego.token}`);

    const mayaList = (mayaMatches.body as ApiEnvelope<MatchDto[]>).data as MatchDto[];
    const diegoList = (diegoMatches.body as ApiEnvelope<MatchDto[]>).data as MatchDto[];
    expect(mayaList[0]?.user.id).toBe(diego.id);
    expect(diegoList[0]?.user.id).toBe(maya.id);
  });

  it('does NOT match when the reciprocal swipe was a pass', async () => {
    const me = await makeUser('Me', 'me@test.dev');
    const them = await makeUser('Them', 'them@test.dev');

    await swipe(them.token, me.id, 'pass');
    const res = await swipe(me.token, them.id, 'like');

    expect((res.body as ApiEnvelope<SwipeResult>).data?.match).toBeNull();
    expect(await Match.countDocuments()).toBe(0);
  });

  it('enforces the free-plan daily limit but not for premium', async () => {
    const free = await makeUser('Free', 'free@test.dev');
    // Pre-fill the day with the max number of swipes
    const targets = await Promise.all(
      Array.from({ length: SWIPE_DAILY_LIMIT }, (_, i) => makeUser(`T${i}`, `t${i}@test.dev`)),
    );
    for (const t of targets) {
      expect((await swipe(free.token, t.id, 'pass')).status).toBe(201);
    }

    const oneMore = await makeUser('OneMore', 'onemore@test.dev');
    const blocked = await swipe(free.token, oneMore.id, 'like');
    expect(blocked.status).toBe(429);
    expect((blocked.body as ApiEnvelope<null>).error?.details).toMatchObject({
      swipesRemaining: 0,
    });

    // Premium has no ceiling
    const premium = await makeUser('Prem', 'prem@test.dev', { isPremium: true });
    for (const t of targets) {
      expect((await swipe(premium.token, t.id, 'like')).status).toBe(201);
    }
    expect((await swipe(premium.token, oneMore.id, 'like')).status).toBe(201);
  });
});

describe('DELETE /api/matches/:id', () => {
  const makeMatch = async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    await swipe(maya.token, diego.id, 'like');
    const second = await swipe(diego.token, maya.id, 'like');
    const matchId = ((second.body as ApiEnvelope<SwipeResult>).data as SwipeResult).match!.id;
    return { maya, diego, matchId };
  };

  it('lets a party remove the match and deletes the conversation', async () => {
    const { maya, matchId } = await makeMatch();
    await Message.create({ match: matchId, sender: maya.id, body: 'hi' });

    const res = await request(app)
      .delete(`/api/matches/${matchId}`)
      .set('Authorization', `Bearer ${maya.token}`);

    expect(res.status).toBe(200);
    expect(await Match.countDocuments()).toBe(0);
    expect(await Message.countDocuments()).toBe(0);
  });

  it('404s for someone who is not part of the match, leaving it intact', async () => {
    const { matchId } = await makeMatch();
    const stranger = await makeUser('Eve', 'eve@test.dev');

    const res = await request(app)
      .delete(`/api/matches/${matchId}`)
      .set('Authorization', `Bearer ${stranger.token}`);

    expect(res.status).toBe(404);
    expect(await Match.countDocuments()).toBe(1);
  });

  it('requires authentication', async () => {
    const { matchId } = await makeMatch();
    expect((await request(app).delete(`/api/matches/${matchId}`)).status).toBe(401);
  });
});
