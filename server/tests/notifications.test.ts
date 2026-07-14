import {
  type ApiEnvelope,
  type AuthResponse,
  type NotificationsResponse,
  type SessionDto,
  type SwipeResult,
} from '@skillder/shared';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';
import { addConnection, resetRegistry } from '../src/socket/registry.js';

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

const swipe = (token: string, targetId: string, direction = 'like') =>
  request(app).post('/api/swipes').set('Authorization', `Bearer ${token}`).send({
    targetId,
    direction,
  });

const matchUsers = async (
  a: { token: string; id: string },
  b: { token: string; id: string },
): Promise<string> => {
  await swipe(a.token, b.id);
  const res = await swipe(b.token, a.id);
  return ((res.body as ApiEnvelope<SwipeResult>).data as SwipeResult).match!.id;
};

const feed = async (token: string): Promise<NotificationsResponse> => {
  const res = await request(app).get('/api/notifications').set('Authorization', `Bearer ${token}`);
  return (res.body as ApiEnvelope<NotificationsResponse>).data as NotificationsResponse;
};

afterEach(() => {
  resetRegistry();
});

describe('GET /api/notifications', () => {
  it('requires auth', async () => {
    expect((await request(app).get('/api/notifications')).status).toBe(401);
  });

  it('notifies the person who liked first when a match forms', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');

    await matchUsers(maya, diego);

    // Maya liked first — the match happened TO her, so she gets the record.
    const mayaFeed = await feed(maya.token);
    expect(mayaFeed.unread).toBe(1);
    expect(mayaFeed.items[0]).toMatchObject({
      type: 'match',
      title: "It's a match!",
      link: '/matches',
      read: false,
    });
    expect(mayaFeed.items[0]?.body).toContain('Diego');

    // Diego performed the closing swipe and saw the match in the response.
    expect((await feed(diego.token)).unread).toBe(0);
  });
});

describe('message notifications', () => {
  it('notifies an OFFLINE partner with a preview, but not an online one', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    // Diego is offline (no socket connections in REST tests) → notification.
    await request(app)
      .post(`/api/matches/${matchId}/messages`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ body: 'Hola! Ready to trade?' });

    const offlineFeed = await feed(diego.token);
    const messageNote = offlineFeed.items.find((n) => n.type === 'message');
    expect(messageNote).toMatchObject({
      title: 'New message from Maya',
      body: 'Hola! Ready to trade?',
      link: `/messages/${matchId}`,
    });

    // Now Diego is online — a second message must NOT add a bell entry.
    addConnection(diego.id);
    await request(app)
      .post(`/api/matches/${matchId}/messages`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ body: 'Are you there?' });

    const onlineFeed = await feed(diego.token);
    expect(onlineFeed.items.filter((n) => n.type === 'message')).toHaveLength(1);
  });
});

describe('session and review notifications', () => {
  it('notifies the partner on propose, respond, and review', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    const proposed = await request(app)
      .post(`/api/matches/${matchId}/sessions`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({
        offeredSkill: 'React',
        wantedSkill: 'Spanish',
        scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
        format: 'Online',
      });
    const sessionId = ((proposed.body as ApiEnvelope<SessionDto>).data as SessionDto).id;

    // Proposal lands in Diego's feed.
    expect((await feed(diego.token)).items[0]).toMatchObject({
      type: 'session',
      title: 'New session proposal',
      link: `/messages/${matchId}`,
    });

    // Diego accepts + completes → Maya is notified of both transitions.
    await request(app)
      .post(`/api/sessions/${sessionId}/respond`)
      .set('Authorization', `Bearer ${diego.token}`)
      .send({ action: 'accept' });
    await request(app)
      .post(`/api/sessions/${sessionId}/respond`)
      .set('Authorization', `Bearer ${diego.token}`)
      .send({ action: 'complete' });

    const mayaTitles = (await feed(maya.token)).items.map((n) => n.title);
    expect(mayaTitles).toContain('Session accepted');
    expect(mayaTitles).toContain('Session completed');

    // Maya reviews Diego → Diego gets the review notification.
    await request(app)
      .post(`/api/sessions/${sessionId}/review`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ rating: 5, text: 'Great session!' });

    expect((await feed(diego.token)).items[0]).toMatchObject({
      type: 'review',
      title: 'You received a review',
      body: 'Maya rated you 5★',
      link: '/app/profile',
    });
  });
});

describe('POST /api/notifications/read', () => {
  it('marks the whole feed read and zeroes the unread count', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    await matchUsers(maya, diego);

    expect((await feed(maya.token)).unread).toBe(1);

    await request(app).post('/api/notifications/read').set('Authorization', `Bearer ${maya.token}`);

    const after = await feed(maya.token);
    expect(after.unread).toBe(0);
    expect(after.items.every((n) => n.read)).toBe(true);
  });
});
