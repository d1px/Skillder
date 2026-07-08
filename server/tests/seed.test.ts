import {
  type ApiEnvelope,
  type AuthResponse,
  type Listing,
  type LikesResponse,
  type MatchDto,
  type Paginated,
  type ReputationDto,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/seed/run-seed.js';
import {
  SEED_ENDORSEMENTS,
  SEED_LISTINGS,
  SEED_MATCHES,
  SEED_LIKES,
  SEED_PASSWORD,
  SEED_SESSIONS,
  SEED_USERS,
} from '../src/seed/seed-data.js';

const app = createApp();

const login = async (email: string): Promise<AuthResponse> => {
  const res = await request(app).post('/api/auth/login').send({ email, password: SEED_PASSWORD });
  return (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
};

describe('seed', () => {
  it('populates users and listings that the browse API can serve', async () => {
    const result = await runSeed();
    expect(result.users).toBe(SEED_USERS.length);
    expect(result.listings).toBe(SEED_LISTINGS.length);

    const res = await request(app).get('/api/listings?limit=50');
    const page = (res.body as ApiEnvelope<Paginated<Listing>>).data as Paginated<Listing>;
    expect(page.total).toBe(SEED_LISTINGS.length);
    // Every listing resolved its owner through the $lookup
    expect(page.items.every((l) => l.owner.name.length > 0)).toBe(true);
  });

  it('builds the deterministic relationship graph', async () => {
    const result = await runSeed();
    expect(result.matches).toBe(SEED_MATCHES.length);
    // Each match is two like swipes; each pending like is one more.
    expect(result.swipes).toBe(SEED_MATCHES.length * 2 + SEED_LIKES.length);
    expect(result.sessions).toBe(SEED_SESSIONS.length);
    expect(result.endorsements).toBe(SEED_ENDORSEMENTS.length);
  });

  it('seeds working matches, who-liked-you, and reputation', async () => {
    await runSeed();

    // The free demo user has real matches and conversations.
    const user = await login('user@skillder.app');
    const matchesRes = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${user.accessToken}`);
    const matches = (matchesRes.body as ApiEnvelope<MatchDto[]>).data as MatchDto[];
    expect(matches.length).toBe(3);

    // Seeded reviews superseded the placeholder rating with real, consistent data.
    const repRes = await request(app).get(`/api/users/${user.user.id}/reputation`);
    const rep = (repRes.body as ApiEnvelope<ReputationDto>).data as ReputationDto;
    expect(rep.rating.count).toBe(3);
    expect(rep.reviews.length).toBe(3);
    expect(rep.sessionsCompleted).toBe(3);

    // Premium sees the faces of everyone who liked them; free sees only a count.
    const premium = await login('premium@skillder.app');
    const premiumLikes = await request(app)
      .get('/api/discover/likes')
      .set('Authorization', `Bearer ${premium.accessToken}`);
    const premiumData = (premiumLikes.body as ApiEnvelope<LikesResponse>).data as LikesResponse;
    expect(premiumData.count).toBe(5);
    expect(premiumData.profiles).toHaveLength(5);

    const freeLikes = await request(app)
      .get('/api/discover/likes')
      .set('Authorization', `Bearer ${user.accessToken}`);
    const freeData = (freeLikes.body as ApiEnvelope<LikesResponse>).data as LikesResponse;
    expect(freeData.count).toBe(2);
    expect(freeData.profiles).toEqual([]);
  });

  it('creates working demo accounts', async () => {
    await runSeed();

    for (const email of ['admin@skillder.app', 'user@skillder.app', 'premium@skillder.app']) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email, password: SEED_PASSWORD });
      expect(res.status, `login for ${email}`).toBe(200);
    }

    const admin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@skillder.app', password: SEED_PASSWORD });
    const adminUser = ((admin.body as ApiEnvelope<AuthResponse>).data as AuthResponse).user;
    expect(adminUser.role).toBe('admin');
    expect(adminUser.onboardingCompleted).toBe(true);
  });

  it('is idempotent — re-running does not duplicate data', async () => {
    await runSeed();
    const second = await runSeed();
    expect(second.users).toBe(SEED_USERS.length);
    expect(second.listings).toBe(SEED_LISTINGS.length);
  });
});
