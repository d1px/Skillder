import {
  type ApiEnvelope,
  type AuthResponse,
  type SessionDto,
  type SwipeResult,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { sweepSessionReminders } from '../src/jobs/session-reminders.js';
import { Notification } from '../src/models/notification.model.js';
import { Session } from '../src/models/session.model.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const makeUser = async (name: string, email: string): Promise<{ token: string; id: string }> => {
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

/** Propose (as a) + accept (as b), then rewind scheduledAt so it is due. */
const acceptedDueSession = async (
  a: { token: string },
  b: { token: string },
  matchId: string,
): Promise<string> => {
  const proposed = await request(app)
    .post(`/api/matches/${matchId}/sessions`)
    .set('Authorization', `Bearer ${a.token}`)
    .send({
      offeredSkill: 'React',
      wantedSkill: 'Spanish',
      scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
      format: 'Online',
      note: '',
    });
  const sessionId = ((proposed.body as ApiEnvelope<SessionDto>).data as SessionDto).id;

  await request(app)
    .post(`/api/sessions/${sessionId}/respond`)
    .set('Authorization', `Bearer ${b.token}`)
    .send({ action: 'accept' });

  await Session.updateOne({ _id: sessionId }, { scheduledAt: new Date(Date.now() - 60_000) });
  return sessionId;
};

describe('session reminders', () => {
  it('notifies BOTH people once their accepted session is due — exactly once', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);
    const sessionId = await acceptedDueSession(maya, diego, matchId);

    const before = await Notification.countDocuments({ type: 'session' });
    expect(await sweepSessionReminders()).toBe(1);

    // One reminder for each participant, on top of the propose/accept ones.
    const after = await Notification.countDocuments({ type: 'session' });
    expect(after - before).toBe(2);
    const reminded = await Session.findById(sessionId);
    expect(reminded?.reminderSentAt).not.toBeNull();

    // Idempotent: the next sweep finds nothing.
    expect(await sweepSessionReminders()).toBe(0);
  });

  it('ignores proposed (unaccepted) and future sessions', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);

    // Proposed-only session, already due.
    const proposed = await request(app)
      .post(`/api/matches/${matchId}/sessions`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({
        offeredSkill: 'React',
        wantedSkill: 'Spanish',
        scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
        format: 'Online',
        note: '',
      });
    const sessionId = ((proposed.body as ApiEnvelope<SessionDto>).data as SessionDto).id;
    await Session.updateOne({ _id: sessionId }, { scheduledAt: new Date(Date.now() - 60_000) });

    expect(await sweepSessionReminders()).toBe(0);
  });
});
