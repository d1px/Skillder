import bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import { isProd } from '../config/env.js';
import { logger } from '../config/logger.js';
import { Endorsement } from '../models/endorsement.model.js';
import { Listing } from '../models/listing.model.js';
import { canonicalPair, Match } from '../models/match.model.js';
import { Message } from '../models/message.model.js';
import { Notification } from '../models/notification.model.js';
import { RefreshToken } from '../models/refresh-token.model.js';
import { Report } from '../models/report.model.js';
import { Review } from '../models/review.model.js';
import { Session } from '../models/session.model.js';
import { Swipe } from '../models/swipe.model.js';
import { User } from '../models/user.model.js';
import { recomputeRating } from '../services/review.service.js';
import {
  SEED_CONVERSATIONS,
  SEED_ENDORSEMENTS,
  SEED_LISTINGS,
  SEED_LIKES,
  SEED_MATCHES,
  SEED_PASSWORD,
  SEED_SESSIONS,
  SEED_USERS,
} from './seed-data.js';

export interface SeedResult {
  users: number;
  listings: number;
  swipes: number;
  matches: number;
  messages: number;
  sessions: number;
  reviews: number;
  endorsements: number;
  notifications: number;
  reports: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_MS = 60 * 1000;
const daysAgo = (n: number): Date => new Date(Date.now() - n * DAY_MS);
const minutesAgo = (n: number): Date => new Date(Date.now() - n * MIN_MS);
const fromNow = (days: number): Date => new Date(Date.now() + days * DAY_MS);

/** Stable key for a match, independent of which side asked. */
const pairKey = (a: Types.ObjectId, b: Types.ObjectId): string => {
  const { userA, userB } = canonicalPair(a, b);
  return `${userA.toString()}:${userB.toString()}`;
};

/**
 * Wipes and repopulates the database with the demo cast AND a deterministic
 * web of swipes, matches, conversations, sessions, reviews and endorsements —
 * so every screen (discover, matches, messages, reputation, who-liked-you) is
 * populated on a fresh seed. Exported as a function so tests can run it against
 * mongodb-memory-server; the CLI entry (index.ts) wraps it with a connection.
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
    Notification.deleteMany({}),
    Report.deleteMany({}),
  ]);

  // One hash for the shared demo password — hashing 33 times to identical
  // effect would just make the seed slow. (Real signups hash per-user.)
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  // Premium seed accounts carry a matching active subscription so the billing
  // page looks real on the demo; free accounts stay at 'none'.
  const thirtyDaysOut = fromNow(30);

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
  const id = (email: string): Types.ObjectId => {
    const _id = idByEmail.get(email);
    if (!_id) throw new Error(`Seed relationship references unknown user ${email}`);
    return _id;
  };

  const listings = await Listing.insertMany(
    SEED_LISTINGS.map(({ ownerEmail, ...listing }, index) => ({
      ...listing,
      user: id(ownerEmail),
      // Stagger creation dates so "Most recent" sorting looks alive.
      createdAt: daysAgo(index * 1.5),
    })),
  );

  // --- Swipes + matches ---------------------------------------------------
  const swipeDocs: {
    swiper: Types.ObjectId;
    target: Types.ObjectId;
    direction: string;
    createdAt: Date;
  }[] = [];

  for (const m of SEED_MATCHES) {
    const a = id(m.a);
    const b = id(m.b);
    // Both liked each other (that's what makes it a match).
    swipeDocs.push({ swiper: a, target: b, direction: 'like', createdAt: daysAgo(m.daysAgo) });
    swipeDocs.push({ swiper: b, target: a, direction: 'like', createdAt: daysAgo(m.daysAgo) });
  }
  for (const l of SEED_LIKES) {
    swipeDocs.push({
      swiper: id(l.from),
      target: id(l.to),
      direction: l.direction ?? 'like',
      createdAt: daysAgo(1),
    });
  }
  await Swipe.insertMany(swipeDocs);

  const matches = await Match.insertMany(
    SEED_MATCHES.map((m) => ({
      ...canonicalPair(id(m.a), id(m.b)),
      createdAt: daysAgo(m.daysAgo),
      updatedAt: daysAgo(m.daysAgo),
    })),
  );

  const matchIdByPair = new Map(
    matches.map((match) => [pairKey(match.userA, match.userB), match._id]),
  );
  const matchId = (a: string, b: string): Types.ObjectId => {
    const _id = matchIdByPair.get(pairKey(id(a), id(b)));
    if (!_id)
      throw new Error(`Seed references a session/conversation for unmatched pair ${a} + ${b}`);
    return _id;
  };

  // --- Messages -----------------------------------------------------------
  const messageDocs = SEED_CONVERSATIONS.flatMap((conv) =>
    conv.messages.map((msg) => {
      const createdAt = minutesAgo(msg.minutesAgo);
      return {
        match: matchId(conv.a, conv.b),
        sender: id(msg.from),
        body: msg.body,
        // Read on arrival unless flagged unread (leaves an inbox badge).
        readAt: msg.unread ? null : createdAt,
        createdAt,
        updatedAt: createdAt,
      };
    }),
  );
  await Message.insertMany(messageDocs);

  // --- Sessions + reviews -------------------------------------------------
  const sessions = await Session.insertMany(
    SEED_SESSIONS.map((s) => ({
      match: matchId(s.a, s.b),
      proposedBy: id(s.proposedBy),
      offeredSkill: s.offeredSkill,
      wantedSkill: s.wantedSkill,
      scheduledAt: fromNow(s.daysFromNow),
      format: s.format,
      status: s.status,
      note: s.note ?? '',
    })),
  );

  const reviewDocs: {
    session: Types.ObjectId;
    reviewer: Types.ObjectId;
    subject: Types.ObjectId;
    rating: number;
    text: string;
  }[] = [];
  const reviewedSubjects = new Set<string>();

  sessions.forEach((sessionDoc, i) => {
    const def = SEED_SESSIONS[i];
    if (!def?.review) return;
    const reviewer = id(def.review.reviewer);
    // The subject is the OTHER member of the pair.
    const subject = reviewer.equals(id(def.a)) ? id(def.b) : id(def.a);
    reviewDocs.push({
      session: sessionDoc._id,
      reviewer,
      subject,
      rating: def.review.rating,
      text: def.review.text,
    });
    reviewedSubjects.add(subject.toString());
  });
  await Review.insertMany(reviewDocs);

  // Recompute the denormalized rating for everyone who got a real review, so
  // the placeholder is superseded by truth — exactly as a live review would.
  for (const subjectId of reviewedSubjects) {
    await recomputeRating(new Types.ObjectId(subjectId));
  }

  // --- Endorsements -------------------------------------------------------
  const endorsements = await Endorsement.insertMany(
    SEED_ENDORSEMENTS.map((e) => ({
      endorser: id(e.endorser),
      subject: id(e.subject),
      skill: e.skill,
    })),
  );

  // --- Notifications --------------------------------------------------------
  // Mirror the unread seeded activity so the demo bell has something to show
  // the moment you log in (unread) plus a little read history beneath it.
  const notifications = await Notification.insertMany([
    {
      user: id('user@skillder.app'),
      type: 'message',
      title: 'New message from Diego Alvarez',
      body: 'That is a great start. Let us book a first session.',
      link: `/messages/${matchId('user@skillder.app', 'diego@skillder.app').toString()}`,
      readAt: null,
      createdAt: minutesAgo(45),
    },
    {
      user: id('user@skillder.app'),
      type: 'review',
      title: 'You received a review',
      body: 'Marco Bianchi rated you 4★',
      link: '/app/profile',
      readAt: daysAgo(2),
      createdAt: daysAgo(3),
    },
    {
      user: id('premium@skillder.app'),
      type: 'message',
      title: 'New message from Hana Kim',
      body: 'Shall we start next week?',
      link: `/messages/${matchId('premium@skillder.app', 'hana@skillder.app').toString()}`,
      readAt: null,
      createdAt: minutesAgo(30),
    },
    {
      user: id('premium@skillder.app'),
      type: 'match',
      title: "It's a match!",
      body: 'You and Rahul Mehta both want to trade skills. Say hello!',
      link: '/matches',
      readAt: null,
      createdAt: daysAgo(5),
    },
  ]);

  // --- Reports ---------------------------------------------------------------
  // Two open flags so the admin moderation queue has something to demo.
  const reports = await Report.insertMany([
    {
      reporter: id('sam@skillder.app'),
      targetType: 'listing',
      targetId: listings[11]!._id,
      reason: 'spam',
      details: 'Reads like an ad — keeps linking out to a paid course.',
    },
    {
      reporter: id('elena@skillder.app'),
      targetType: 'user',
      targetId: id('jonas@skillder.app'),
      reason: 'scam',
      details: 'Asked to move the session payment off-platform.',
    },
  ]);

  const result: SeedResult = {
    users: users.length,
    listings: listings.length,
    swipes: swipeDocs.length,
    matches: matches.length,
    messages: messageDocs.length,
    sessions: sessions.length,
    reviews: reviewDocs.length,
    endorsements: endorsements.length,
    notifications: notifications.length,
    reports: reports.length,
  };
  logger.info(result, 'Seed complete');
  return result;
};
