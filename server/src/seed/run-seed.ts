import bcrypt from 'bcrypt';
import { isProd } from '../config/env.js';
import { logger } from '../config/logger.js';
import { Endorsement } from '../models/endorsement.model.js';
import { Listing } from '../models/listing.model.js';
import { Match } from '../models/match.model.js';
import { Message } from '../models/message.model.js';
import { RefreshToken } from '../models/refresh-token.model.js';
import { Review } from '../models/review.model.js';
import { Session } from '../models/session.model.js';
import { Swipe } from '../models/swipe.model.js';
import { User } from '../models/user.model.js';
import { SEED_LISTINGS, SEED_PASSWORD, SEED_USERS } from './seed-data.js';

export interface SeedResult {
  users: number;
  listings: number;
}

/**
 * Wipes and repopulates the database with the demo cast. Exported as a
 * function so tests can run it against mongodb-memory-server; the CLI entry
 * (index.ts) wraps it with a real connection.
 */
export const runSeed = async (): Promise<SeedResult> => {
  if (isProd) {
    throw new Error('Refusing to seed a production database');
  }

  // Reset the entire world so a re-seed is a clean slate.
  await Promise.all([
    User.deleteMany({}),
    RefreshToken.deleteMany({}),
    Listing.deleteMany({}),
    Swipe.deleteMany({}),
    Match.deleteMany({}),
    Message.deleteMany({}),
    Session.deleteMany({}),
    Review.deleteMany({}),
    Endorsement.deleteMany({}),
  ]);

  // One hash for the shared demo password — hashing 15 times to identical
  // effect would just make the seed slow. (Real signups hash per-user.)
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  // Premium seed accounts carry a matching active subscription so the billing
  // page looks real on the demo; free accounts stay at 'none'.
  const thirtyDaysOut = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const users = await User.insertMany(
    SEED_USERS.map((seed) => ({
      name: seed.name,
      email: seed.email,
      passwordHash,
      role: seed.role,
      isPremium: seed.isPremium,
      subscription: seed.isPremium
        ? { status: 'active', provider: 'mock', currentPeriodEnd: thirtyDaysOut }
        : { status: 'none', provider: null, currentPeriodEnd: null },
      bio: seed.bio,
      city: seed.city,
      skillsOffered: seed.skillsOffered,
      skillsWanted: seed.skillsWanted,
      preferences: { format: seed.format, availability: seed.availability },
      onboardingCompleted: true,
      rating: seed.rating,
    })),
  );

  const idByEmail = new Map(users.map((u) => [u.email, u._id]));

  const listings = await Listing.insertMany(
    SEED_LISTINGS.map(({ ownerEmail, ...listing }, index) => {
      const owner = idByEmail.get(ownerEmail);
      if (!owner) throw new Error(`Seed listing references unknown user ${ownerEmail}`);
      return {
        ...listing,
        user: owner,
        // Stagger creation dates so "Most recent" sorting looks alive.
        createdAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000),
      };
    }),
  );

  logger.info({ users: users.length, listings: listings.length }, 'Seed complete');
  return { users: users.length, listings: listings.length };
};
