import {
  type ApiEnvelope,
  type AuthResponse,
  type ConversationDto,
  type MessageDto,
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

/** Two users like each other → returns the created match id. */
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
  const result = (res.body as ApiEnvelope<SwipeResult>).data as SwipeResult;
  return result.match!.id;
};

const send = (token: string, matchId: string, body: string) =>
  request(app)
    .post(`/api/matches/${matchId}/messages`)
    .set('Authorization', `Bearer ${token}`)
    .send({ body });

describe('POST /api/matches/:id/messages', () => {
  it('lets a matched user send a message', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    const res = await send(maya.token, matchId, 'Hola Diego!');
    const body = res.body as ApiEnvelope<MessageDto>;

    expect(res.status).toBe(201);
    expect(body.data).toMatchObject({
      matchId,
      senderId: maya.id,
      body: 'Hola Diego!',
      readAt: null,
    });
  });

  it('rejects a non-member (403) and validates the body', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const eve = await makeUser('Eve', 'eve@test.dev');
    const matchId = await matchUsers(maya, diego);

    expect((await send(eve.token, matchId, 'let me in')).status).toBe(403);
    expect((await send(maya.token, matchId, '')).status).toBe(400);
  });

  it('404s for an unknown or malformed conversation', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    expect((await send(maya.token, '0'.repeat(24), 'hi')).status).toBe(404);
    expect((await send(maya.token, 'not-an-id', 'hi')).status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app)
      .post(`/api/matches/${'0'.repeat(24)}/messages`)
      .send({ body: 'hi' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/matches/:id/messages', () => {
  it('returns history oldest-first and paginates with `before`', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    for (const text of ['one', 'two', 'three']) {
      await send(maya.token, matchId, text);
    }

    const all = await request(app)
      .get(`/api/matches/${matchId}/messages`)
      .set('Authorization', `Bearer ${diego.token}`);
    const messages = (all.body as ApiEnvelope<MessageDto[]>).data as MessageDto[];
    expect(messages.map((m) => m.body)).toEqual(['one', 'two', 'three']);

    // Page before the last message → the two older ones
    const older = await request(app)
      .get(`/api/matches/${matchId}/messages`)
      .query({ before: messages[2]?.createdAt, limit: 10 })
      .set('Authorization', `Bearer ${diego.token}`);
    const olderMessages = (older.body as ApiEnvelope<MessageDto[]>).data as MessageDto[];
    expect(olderMessages.map((m) => m.body)).toEqual(['one', 'two']);
  });
});

describe('GET /api/conversations', () => {
  it('lists matches with the partner, last message and unread count', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    await send(maya.token, matchId, 'first');
    await send(maya.token, matchId, 'second unread');

    const res = await request(app)
      .get('/api/conversations')
      .set('Authorization', `Bearer ${diego.token}`);
    const conversations = (res.body as ApiEnvelope<ConversationDto[]>).data as ConversationDto[];

    expect(conversations).toHaveLength(1);
    expect(conversations[0]).toMatchObject({
      matchId,
      partner: { id: maya.id, name: 'Maya' },
      unreadCount: 2,
      partnerOnline: false,
    });
    expect(conversations[0]?.lastMessage?.body).toBe('second unread');
  });
});

describe('POST /api/matches/:id/read', () => {
  it('clears the unread count for the reader', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    await send(maya.token, matchId, 'unread 1');
    await send(maya.token, matchId, 'unread 2');

    await request(app)
      .post(`/api/matches/${matchId}/read`)
      .set('Authorization', `Bearer ${diego.token}`);

    const res = await request(app)
      .get('/api/conversations')
      .set('Authorization', `Bearer ${diego.token}`);
    const conversations = (res.body as ApiEnvelope<ConversationDto[]>).data as ConversationDto[];
    expect(conversations[0]?.unreadCount).toBe(0);

    // Maya's own view: her sent messages aren't "unread" for her
    const mayaRes = await request(app)
      .get('/api/conversations')
      .set('Authorization', `Bearer ${maya.token}`);
    expect((mayaRes.body as ApiEnvelope<ConversationDto[]>).data?.[0]?.unreadCount).toBe(0);
  });
});
