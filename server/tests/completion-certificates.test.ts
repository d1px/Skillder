import {
  type ApiEnvelope,
  type AuthResponse,
  type CompletionCertificateDto,
  type SessionDto,
  type SwipeResult,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { CompletionCertificate } from '../src/models/completion-certificate.model.js';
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

/** Maya proposes teaching React and learning Spanish; Diego accepts + both complete. */
const completedSession = async (
  proposer: { token: string },
  accepter: { token: string },
  matchId: string,
): Promise<string> => {
  const proposed = await request(app)
    .post(`/api/matches/${matchId}/sessions`)
    .set('Authorization', `Bearer ${proposer.token}`)
    .send({
      offeredSkill: 'React',
      wantedSkill: 'Spanish',
      scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
      format: 'Online',
      note: '',
    });
  const id = ((proposed.body as ApiEnvelope<SessionDto>).data as SessionDto).id;

  await request(app)
    .post(`/api/sessions/${id}/respond`)
    .set('Authorization', `Bearer ${accepter.token}`)
    .send({ action: 'accept' });
  await request(app)
    .post(`/api/sessions/${id}/respond`)
    .set('Authorization', `Bearer ${proposer.token}`)
    .send({ action: 'complete' });
  return id;
};

const listCerts = async (token: string): Promise<CompletionCertificateDto[]> => {
  const res = await request(app).get('/api/certificates').set('Authorization', `Bearer ${token}`);
  return (res.body as ApiEnvelope<{ certificates: CompletionCertificateDto[] }>).data!.certificates;
};

describe('completion certificates', () => {
  it('mints one diploma per participant for the skill they learned', async () => {
    const maya = await makeUser('Maya Chen', 'maya@test.dev');
    const diego = await makeUser('Diego Alvarez', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);
    await completedSession(maya, diego, matchId);

    expect(await CompletionCertificate.countDocuments()).toBe(2);

    // Maya proposed, wanting Spanish → she learned Spanish, mentored by Diego.
    const mayaCerts = await listCerts(maya.token);
    expect(mayaCerts).toHaveLength(1);
    expect(mayaCerts[0]).toMatchObject({
      recipientName: 'Maya Chen',
      mentorName: 'Diego Alvarez',
      skill: 'Spanish',
    });

    // Diego learned what Maya offered (React), mentored by Maya.
    const diegoCerts = await listCerts(diego.token);
    expect(diegoCerts).toHaveLength(1);
    expect(diegoCerts[0]).toMatchObject({
      recipientName: 'Diego Alvarez',
      mentorName: 'Maya Chen',
      skill: 'React',
    });
  });

  it('does not issue certificates for an unaccepted or cancelled session', async () => {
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
        note: '',
      });
    const id = ((proposed.body as ApiEnvelope<SessionDto>).data as SessionDto).id;
    await request(app)
      .post(`/api/sessions/${id}/respond`)
      .set('Authorization', `Bearer ${diego.token}`)
      .send({ action: 'decline' });

    expect(await CompletionCertificate.countDocuments()).toBe(0);
  });

  it('lets the recipient fetch their diploma by serial but blocks everyone else', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const outsider = await makeUser('Nia', 'nia@test.dev');
    const matchId = await matchUsers(maya, diego);
    await completedSession(maya, diego, matchId);

    const serial = (await listCerts(maya.token))[0]!.id;

    const owner = await request(app)
      .get(`/api/certificates/${serial}`)
      .set('Authorization', `Bearer ${maya.token}`);
    expect(owner.status).toBe(200);
    expect((owner.body as ApiEnvelope<CompletionCertificateDto>).data?.skill).toBe('Spanish');

    const stranger = await request(app)
      .get(`/api/certificates/${serial}`)
      .set('Authorization', `Bearer ${outsider.token}`);
    expect(stranger.status).toBe(404);
  });

  it('is idempotent — re-issuing does not duplicate', async () => {
    const maya = await makeUser('Maya', 'maya@test.dev');
    const diego = await makeUser('Diego', 'diego@test.dev');
    const matchId = await matchUsers(maya, diego);
    const sessionId = await completedSession(maya, diego, matchId);

    // Re-run issuance directly (simulating a retry) — count must stay at 2.
    const { issueForSession } = await import('../src/services/completion-certificate.service.js');
    const { Session } = await import('../src/models/session.model.js');
    const session = await Session.findById(sessionId);
    await issueForSession(session!);

    expect(await CompletionCertificate.countDocuments()).toBe(2);
  });
});
