import { type ApiEnvelope, type AuthResponse, type MessageDto } from '@skillder/shared';
import { createServer, type Server as HttpServer } from 'node:http';
import { type AddressInfo } from 'node:net';
import { io as ioClient, type Socket } from 'socket.io-client';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';
import { resetRegistry } from '../src/socket/registry.js';
import { createSocketServer } from '../src/socket/io.js';

const app = createApp();

let httpServer: HttpServer;
let port: number;

beforeAll(async () => {
  httpServer = createServer(app);
  createSocketServer(httpServer);
  await new Promise<void>((resolve) => {
    httpServer.listen(0, () => {
      port = (httpServer.address() as AddressInfo).port;
      resolve();
    });
  });
});

afterAll(async () => {
  resetRegistry();
  await new Promise<void>((resolve) => httpServer.close(() => resolve()));
});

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
  const data = res.body as ApiEnvelope<{ match: { id: string } }>;
  return data.data!.match.id;
};

const connect = (token: string): Promise<Socket> =>
  new Promise((resolve, reject) => {
    const socket = ioClient(`http://localhost:${port}`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: false,
    });
    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', (err) => reject(err));
  });

describe('socket auth', () => {
  it('rejects a connection with no token', async () => {
    await expect(
      new Promise((_resolve, reject) => {
        const socket = ioClient(`http://localhost:${port}`, {
          transports: ['websocket'],
          reconnection: false,
        });
        socket.on('connect', () => reject(new Error('should not connect')));
        socket.on('connect_error', (err) => reject(err));
      }),
    ).rejects.toThrow(/token/i);
  });

  it('rejects an invalid token and accepts a valid one', async () => {
    await expect(connect('garbage.token.here')).rejects.toThrow();

    const maya = await makeUser('Maya', 'maya@test.dev');
    const socket = await connect(maya.token);
    expect(socket.connected).toBe(true);
    socket.disconnect();
  });
});

describe('realtime delivery', () => {
  it('pushes a new message to the recipient in real time', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    const diegoSocket = await connect(diego.token);

    const received = new Promise<MessageDto>((resolve) => {
      diegoSocket.on('message:new', (message) => resolve(message as MessageDto));
    });

    // Maya sends over REST; the service emits to Diego's socket room.
    await request(app)
      .post(`/api/matches/${matchId}/messages`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ body: 'Live hello' });

    const message = await received;
    expect(message).toMatchObject({ matchId, senderId: maya.id, body: 'Live hello' });

    diegoSocket.disconnect();
  });

  it('notifies a user of a new match while they are online', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');

    // Diego likes Maya first, then connects and waits.
    await request(app)
      .post('/api/swipes')
      .set('Authorization', `Bearer ${diego.token}`)
      .send({ targetId: maya.id, direction: 'like' });

    const diegoSocket = await connect(diego.token);
    const matched = new Promise<{ partner: { id: string } }>((resolve) => {
      diegoSocket.on('match:new', (payload) => resolve(payload as { partner: { id: string } }));
    });

    // Maya likes back → match → Diego gets the live push.
    await request(app)
      .post('/api/swipes')
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ targetId: diego.id, direction: 'like' });

    const payload = await matched;
    expect(payload.partner.id).toBe(maya.id);

    diegoSocket.disconnect();
  });
});
