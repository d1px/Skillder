import {
  type ApiEnvelope,
  type AuthResponse,
  type Listing as ListingDto,
  type ListingDetail,
  type Paginated,
} from '@skillder/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Listing } from '../src/models/listing.model.js';
import { User } from '../src/models/user.model.js';

const app = createApp();

const registerUser = async (name: string, email: string) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'Password-123' });
  const data = (res.body as ApiEnvelope<AuthResponse>).data as AuthResponse;
  return { token: data.accessToken, id: data.user.id };
};

const createListing = async (token: string, overrides: Record<string, unknown> = {}) => {
  const res = await request(app)
    .post('/api/listings')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'React mentoring for product engineers',
      blurb: 'Pairing on hooks and architecture.',
      category: 'tech',
      format: 'Online',
      looking: ['Spanish'],
      ...overrides,
    });
  return res;
};

const browse = async (query = '') => {
  const res = await request(app).get(`/api/listings${query}`);
  expect(res.status).toBe(200);
  return (res.body as ApiEnvelope<Paginated<ListingDto>>).data as Paginated<ListingDto>;
};

describe('POST /api/listings', () => {
  it('requires auth', async () => {
    const res = await request(app).post('/api/listings').send({});
    expect(res.status).toBe(401);
  });

  it('creates a listing and returns the DTO with owner info', async () => {
    const { token } = await registerUser('Maya Chen', 'maya@test.dev');
    const res = await createListing(token);
    const body = res.body as ApiEnvelope<ListingDto>;

    expect(res.status).toBe(201);
    expect(body.data).toMatchObject({
      title: 'React mentoring for product engineers',
      category: 'tech',
      isActive: true,
      owner: { name: 'Maya Chen' },
    });
  });

  it('rejects an unknown category', async () => {
    const { token } = await registerUser('Maya Chen', 'maya@test.dev');
    const res = await createListing(token, { category: 'magic' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/listings — browse', () => {
  const seedThree = async () => {
    const maya = await registerUser('Maya Chen', 'maya@test.dev');
    const diego = await registerUser('Diego Alvarez', 'diego@test.dev');

    await createListing(maya.token); // tech / Online
    await createListing(diego.token, {
      title: 'Native Spanish conversation for beginners',
      category: 'language',
      format: 'Both',
      looking: ['React'],
    });
    await createListing(diego.token, {
      title: 'Latin guitar rhythms and technique',
      category: 'music',
      format: 'In-Person',
      looking: ['Photography'],
    });

    // Owner-level fields the API can't set: city + denormalized rating
    await User.updateOne(
      { email: 'maya@test.dev' },
      { city: 'London, UK', 'rating.average': 4.9, 'rating.count': 20 },
    );
    await User.updateOne(
      { email: 'diego@test.dev' },
      { city: 'Madrid, ES', 'rating.average': 4.2, 'rating.count': 5 },
    );

    return { maya, diego };
  };

  it('returns paginated items, newest first by default', async () => {
    await seedThree();
    const page = await browse();

    expect(page.total).toBe(3);
    expect(page.totalPages).toBe(1);
    expect(page.items).toHaveLength(3);
  });

  it('searches partial words across title, blurb and looking', async () => {
    await seedThree();
    // "spani" hits Diego's title AND Maya's `looking: ['Spanish']` — searching
    // what people want in return is deliberate.
    expect((await browse('?q=spani')).items).toHaveLength(2);
    expect((await browse('?q=guitar')).items).toHaveLength(1); // title only
    expect((await browse('?q=photog')).items).toHaveLength(1); // `looking` only
    expect((await browse('?q=zzz')).items).toHaveLength(0);
  });

  it('filters by category CSV and by format with Both-inclusion', async () => {
    await seedThree();

    const cats = await browse('?categories=language,music');
    expect(cats.total).toBe(2);

    // "Online" filter should include the Both listing
    const online = await browse('?format=Online');
    expect(online.total).toBe(2);

    const inPerson = await browse('?format=In-Person');
    expect(inPerson.total).toBe(2);
  });

  it('filters by owner city and rating, sorts by rating', async () => {
    await seedThree();

    expect((await browse('?city=madrid')).total).toBe(2);
    expect((await browse('?minRating=4.5')).total).toBe(1);

    const byRating = await browse('?sort=rating');
    expect(byRating.items[0]?.owner.name).toBe('Maya Chen');
  });

  it('paginates with a stable total', async () => {
    await seedThree();
    const page1 = await browse('?limit=2&page=1');
    const page2 = await browse('?limit=2&page=2');

    expect(page1.items).toHaveLength(2);
    expect(page2.items).toHaveLength(1);
    expect(page1.totalPages).toBe(2);
    const ids = [...page1.items, ...page2.items].map((l) => l.id);
    expect(new Set(ids).size).toBe(3);
  });

  it('hides paused listings', async () => {
    const { maya } = await seedThree();
    const listingId = (await browse('?categories=tech')).items[0]?.id as string;

    await request(app)
      .patch(`/api/listings/${listingId}`)
      .set('Authorization', `Bearer ${maya.token}`)
      .send({ isActive: false });

    expect((await browse()).total).toBe(2);
  });
});

describe('GET /api/listings/:id — detail', () => {
  it('returns the listing with the owner profile', async () => {
    const { token } = await registerUser('Maya Chen', 'maya@test.dev');
    const created = await createListing(token);
    const id = ((created.body as ApiEnvelope<ListingDto>).data as ListingDto).id;

    const res = await request(app).get(`/api/listings/${id}`);
    const body = res.body as ApiEnvelope<ListingDetail>;

    expect(res.status).toBe(200);
    expect(body.data?.owner).toMatchObject({ name: 'Maya Chen' });
    expect(body.data?.owner.skillsOffered).toBeDefined();
  });

  it('400s on a malformed id and 404s on a missing one', async () => {
    expect((await request(app).get('/api/listings/banana')).status).toBe(400);
    expect((await request(app).get('/api/listings/aaaaaaaaaaaaaaaaaaaaaaaa')).status).toBe(404);
  });
});

describe('ownership', () => {
  it('blocks other users from updating or deleting, allows the owner and admins', async () => {
    const owner = await registerUser('Maya Chen', 'maya@test.dev');
    const stranger = await registerUser('Eve Attacker', 'eve@test.dev');

    const created = await createListing(owner.token);
    const id = ((created.body as ApiEnvelope<ListingDto>).data as ListingDto).id;

    const strangerUpdate = await request(app)
      .patch(`/api/listings/${id}`)
      .set('Authorization', `Bearer ${stranger.token}`)
      .send({ title: 'Hijacked listing title here' });
    expect(strangerUpdate.status).toBe(403);

    const ownerUpdate = await request(app)
      .patch(`/api/listings/${id}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Updated by the rightful owner' });
    expect(ownerUpdate.status).toBe(200);

    // Promote a user to admin directly (no admin API yet) and delete
    await User.updateOne({ email: 'eve@test.dev' }, { role: 'admin' });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'eve@test.dev', password: 'Password-123' });
    const adminToken = ((adminLogin.body as ApiEnvelope<AuthResponse>).data as AuthResponse)
      .accessToken;

    const adminDelete = await request(app)
      .delete(`/api/listings/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDelete.status).toBe(200);
    expect(await Listing.countDocuments()).toBe(0);
  });
});
