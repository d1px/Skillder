import {
  type ApiEnvelope,
  type AuthResponse,
  type Listing,
  type Paginated,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { runSeed } from '../src/seed/run-seed.js';
import { SEED_LISTINGS, SEED_PASSWORD, SEED_USERS } from '../src/seed/seed-data.js';

const app = createApp();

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
