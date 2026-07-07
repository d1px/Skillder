import {
  type ApiEnvelope,
  type AuthResponse,
  type ReputationDto,
  type SessionDto,
  type SwipeResult,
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

const matchUsers = async (
  a: { token: string; id: string },
  b: { token: string; id: string },
): Promise<string> => {
  await request(app)
    .post('/api/swipes')
    .set('Authorization', `Bearer ${a.token}`)
    .send({ targetId: b.id, direction: 'like' });
  const res = await request(app)
    .post('/api/swipes')
    .set('Authorization', `Bearer ${b.token}`)
    .send({ targetId: a.id, direction: 'like' });
  return ((res.body as ApiEnvelope<SwipeResult>).data as SwipeResult).match!.id;
};

const propose = (token: string, matchId: string) =>
  request(app)
    .post(`/api/matches/${matchId}/sessions`)
    .set('Authorization', `Bearer ${token}`)
    .send({
      offeredSkill: 'React',
      wantedSkill: 'Spanish',
      scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
      format: 'Online',
      note: 'Evenings work best',
    });

const respond = (token: string, sessionId: string, action: string) =>
  request(app)
    .post(`/api/sessions/${sessionId}/respond`)
    .set('Authorization', `Bearer ${token}`)
    .send({ action });

describe('POST /api/matches/:id/sessions — propose', () => {
  it('lets a matched user propose a session', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    const res = await propose(maya.token, matchId);
    const body = res.body as ApiEnvelope<SessionDto>;

    expect(res.status).toBe(201);
    expect(body.data).toMatchObject({
      matchId,
      proposedById: maya.id,
      status: 'proposed',
      partner: { id: diego.id, name: 'Diego' },
    });
  });

  it('rejects a non-member', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const eve = await makeUser('Eve', 'eve@test.dev');
    const matchId = await matchUsers(maya, diego);

    expect((await propose(eve.token, matchId)).status).toBe(403);
  });
});

describe('session lifecycle', () => {
  it('walks proposed → accepted → completed and enforces the state machine', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    const sessionId = ((await propose(maya.token, matchId)).body as ApiEnvelope<SessionDto>).data!
      .id;

    // The proposer can't accept their own proposal
    expect((await respond(maya.token, sessionId, 'accept')).status).toBe(403);

    // The partner accepts
    expect((await respond(diego.token, sessionId, 'accept')).status).toBe(200);

    // Can't accept again (not a legal transition from 'accepted')
    expect((await respond(diego.token, sessionId, 'accept')).status).toBe(400);

    // Either party completes
    const completed = await respond(maya.token, sessionId, 'complete');
    expect(completed.status).toBe(200);
    expect((completed.body as ApiEnvelope<SessionDto>).data?.status).toBe('completed');

    // Nothing follows completion
    expect((await respond(maya.token, sessionId, 'cancel')).status).toBe(400);
  });

  it('allows declining a proposal but not completing it', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);
    const sessionId = ((await propose(maya.token, matchId)).body as ApiEnvelope<SessionDto>).data!
      .id;

    expect((await respond(maya.token, sessionId, 'complete')).status).toBe(400); // still proposed
    expect((await respond(diego.token, sessionId, 'decline')).status).toBe(200);
    expect((await respond(diego.token, sessionId, 'accept')).status).toBe(400); // declined is terminal
  });
});

describe('reviews and rating', () => {
  const completeSession = async (
    maya: { token: string; id: string },
    diego: { token: string; id: string },
    matchId: string,
  ): Promise<string> => {
    const sessionId = ((await propose(maya.token, matchId)).body as ApiEnvelope<SessionDto>).data!
      .id;
    await respond(diego.token, sessionId, 'accept');
    await respond(maya.token, sessionId, 'complete');
    return sessionId;
  };

  const review = (token: string, sessionId: string, rating: number) =>
    request(app)
      .post(`/api/sessions/${sessionId}/review`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating, text: 'Great session!' });

  it('only allows reviewing a completed session, once, and recomputes the rating', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    // Can't review before completion
    const pending = ((await propose(maya.token, matchId)).body as ApiEnvelope<SessionDto>).data!.id;
    expect((await review(maya.token, pending, 5)).status).toBe(400);

    const sessionId = await completeSession(maya, diego, matchId);

    // Maya reviews Diego 4 stars
    expect((await review(maya.token, sessionId, 4)).status).toBe(201);
    // Can't review the same session twice
    expect((await review(maya.token, sessionId, 2)).status).toBe(409);

    // Diego's denormalized rating updated
    const rep = await request(app).get(`/api/users/${diego.id}/reputation`);
    const data = (rep.body as ApiEnvelope<ReputationDto>).data as ReputationDto;
    expect(data.rating).toEqual({ average: 4, count: 1 });
    expect(data.reviews[0]).toMatchObject({ reviewerId: maya.id, rating: 4 });
    expect(data.sessionsCompleted).toBe(1);
  });

  it('averages multiple reviews', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const eve = await makeUser('Eve', 'eve@test.dev');
    const m1 = await matchUsers(maya, diego);
    const m2 = await matchUsers(eve, diego);

    const s1 = await completeSession(maya, diego, m1);
    const s2 = await completeSession(eve, diego, m2);
    await review(maya.token, s1, 5);
    await review(eve.token, s2, 4);

    const rep = await request(app).get(`/api/users/${diego.id}/reputation`);
    expect((rep.body as ApiEnvelope<ReputationDto>).data?.rating).toEqual({
      average: 4.5,
      count: 2,
    });
  });
});

describe('endorsements', () => {
  const endorse = (token: string, subjectId: string, skill: string) =>
    request(app)
      .post(`/api/users/${subjectId}/endorse`)
      .set('Authorization', `Bearer ${token}`)
      .send({ skill });

  it('requires a match, is idempotent, and rejects self-endorsement', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const stranger = await makeUser('Stranger', 'stranger@test.dev');
    await matchUsers(maya, diego);

    // No match with the stranger
    expect((await endorse(stranger.token, diego.id, 'React')).status).toBe(403);
    // Can't endorse yourself
    expect((await endorse(diego.token, diego.id, 'React')).status).toBe(400);

    // Matched — endorse twice, second is a no-op (still 200), count stays 1
    expect((await endorse(maya.token, diego.id, 'React')).status).toBe(200);
    expect((await endorse(maya.token, diego.id, 'react')).status).toBe(200); // case-insensitive dup

    const rep = await request(app)
      .get(`/api/users/${diego.id}/reputation`)
      .set('Authorization', `Bearer ${maya.token}`);
    const data = (rep.body as ApiEnvelope<ReputationDto>).data as ReputationDto;
    expect(data.endorsements).toEqual([{ skill: 'react', count: 1, endorsedByMe: true }]);
  });
});
