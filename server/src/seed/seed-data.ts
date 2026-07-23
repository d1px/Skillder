import {
  type AvailabilitySlot,
  type CategoryId,
  type CreateListingInput,
  type ProficiencyLevel,
  type SessionFormat,
  type SessionStatus,
  type SwipeDirection,
  type UserRole,
} from '@skillder/shared';

/**
 * Seed data, the design prototype's cast (data.js) as structured records, the
 * three documented demo accounts, plus a "volume" cast (EXTRA_USERS) and a
 * deterministic relationship graph (matches, likes, conversations, sessions,
 * reviews, endorsements) so every screen is populated on a fresh seed.
 */

export const SEED_PASSWORD = 'skillder123';

interface SeedSkill {
  name: string;
  category: CategoryId;
  proficiency: ProficiencyLevel;
}

export interface SeedUser {
  name: string;
  email: string;
  role: UserRole;
  isPremium: boolean;
  bio: string;
  city: string;
  skillsOffered: SeedSkill[];
  skillsWanted: { name: string; category: CategoryId }[];
  format: SessionFormat;
  availability: AvailabilitySlot[];
  rating: { average: number; count: number };
}

const user = (
  name: string,
  email: string,
  city: string,
  bio: string,
  skillsOffered: SeedSkill[],
  skillsWanted: { name: string; category: CategoryId }[],
  format: SessionFormat,
  availability: AvailabilitySlot[],
  rating: { average: number; count: number },
  extra: Partial<Pick<SeedUser, 'role' | 'isPremium'>> = {},
): SeedUser => ({
  name,
  email,
  city,
  bio,
  skillsOffered,
  skillsWanted,
  format,
  availability,
  rating,
  role: extra.role ?? 'user',
  isPremium: extra.isPremium ?? false,
});

/**
 * Compact builder for the "volume" cast behind the hero users, enough real
 * profiles that the discover deck, matches, and who-liked-you screens look
 * alive. One skill each way keeps the data terse; the bio is generated.
 */
const extra = (
  name: string,
  email: string,
  city: string,
  offered: [string, CategoryId, ProficiencyLevel],
  wanted: [string, CategoryId],
  format: SessionFormat,
  availability: AvailabilitySlot[],
  rating: [number, number],
): SeedUser => ({
  name,
  email,
  role: 'user',
  isPremium: false,
  bio: `${city.split(',')[0]}-based, happy to trade ${offered[0].toLowerCase()} for help with ${wanted[0].toLowerCase()}.`,
  city,
  skillsOffered: [{ name: offered[0], category: offered[1], proficiency: offered[2] }],
  skillsWanted: [{ name: wanted[0], category: wanted[1] }],
  format,
  availability,
  rating: { average: rating[0], count: rating[1] },
});

const EXTRA_USERS: SeedUser[] = [
  extra(
    'Marco Bianchi',
    'marco@skillder.app',
    'Turin, IT',
    ['Italian conversation', 'language', 'expert'],
    ['Guitar basics', 'music'],
    'Online',
    ['weekdays', 'evenings'],
    [4.6, 12],
  ),
  extra(
    'Elena Popova',
    'elena@skillder.app',
    'Sofia, BG',
    ['Watercolour', 'creative', 'advanced'],
    ['Spanish', 'language'],
    'Both',
    ['weekends'],
    [4.7, 9],
  ),
  extra(
    'Sam Okoro',
    'sam@skillder.app',
    'Manchester, UK',
    ['Guitar', 'music', 'advanced'],
    ['Public speaking', 'business'],
    'In-Person',
    ['evenings'],
    [4.5, 7],
  ),
  extra(
    'Hana Kim',
    'hana@skillder.app',
    'Seoul, KR',
    ['Korean conversation', 'language', 'expert'],
    ['Photography', 'creative'],
    'Online',
    ['mornings', 'evenings'],
    [4.9, 15],
  ),
  extra(
    'Lucas Silva',
    'lucas@skillder.app',
    'Lisbon, PT',
    ['Portuguese', 'language', 'expert'],
    ['React', 'tech'],
    'Online',
    ['evenings', 'weekends'],
    [4.8, 20],
  ),
  extra(
    'Fatima Zahra',
    'fatima@skillder.app',
    'Casablanca, MA',
    ['French tutoring', 'language', 'advanced'],
    ['Yoga', 'fitness'],
    'Online',
    ['afternoons'],
    [4.6, 11],
  ),
  extra(
    'Oliver Bennett',
    'oliver@skillder.app',
    'Leeds, UK',
    ['Public speaking', 'business', 'advanced'],
    ['Japanese', 'language'],
    'Both',
    ['weekdays'],
    [4.4, 6],
  ),
  extra(
    'Ingrid Johansson',
    'ingrid@skillder.app',
    'Oslo, NO',
    ['Swedish', 'language', 'expert'],
    ['Watercolour painting', 'creative'],
    'Online',
    ['evenings'],
    [4.7, 13],
  ),
  extra(
    'Rahul Mehta',
    'rahul@skillder.app',
    'Bangalore, IN',
    ['Node.js', 'tech', 'expert'],
    ['Spanish', 'language'],
    'Online',
    ['weekdays', 'evenings'],
    [4.8, 22],
  ),
  extra(
    'Chloe Martin',
    'chloe@skillder.app',
    'Lyon, FR',
    ['Pastry basics', 'cooking', 'intermediate'],
    ['Product strategy', 'business'],
    'In-Person',
    ['weekends', 'afternoons'],
    [4.5, 8],
  ),
  extra(
    'Daniel Cohen',
    'daniel@skillder.app',
    'Tel Aviv, IL',
    ['Product strategy', 'business', 'advanced'],
    ['Jazz piano', 'music'],
    'Online',
    ['mornings'],
    [4.6, 10],
  ),
  extra(
    'Amara Nwosu',
    'amara@skillder.app',
    'Abuja, NG',
    ['Voice coaching', 'creative', 'advanced'],
    ['SQL', 'tech'],
    'Online',
    ['afternoons', 'evenings'],
    [4.7, 14],
  ),
  extra(
    'Sven Meyer',
    'sven@skillder.app',
    'Hamburg, DE',
    ['German conversation', 'language', 'expert'],
    ['Bouldering', 'fitness'],
    'Both',
    ['weekends'],
    [4.8, 18],
  ),
  extra(
    'Beatriz Costa',
    'bea@skillder.app',
    'Porto, PT',
    ['Illustration', 'creative', 'advanced'],
    ['French conversation', 'language'],
    'In-Person',
    ['weekends'],
    [4.6, 9],
  ),
  extra(
    'Tom Harris',
    'tomh@skillder.app',
    'Cardiff, UK',
    ['Photography', 'creative', 'advanced'],
    ['Japanese', 'language'],
    'Both',
    ['evenings', 'weekends'],
    [4.5, 7],
  ),
  extra(
    'Mei Lin',
    'mei@skillder.app',
    'Taipei, TW',
    ['Mandarin conversation', 'language', 'expert'],
    ['UI design', 'creative'],
    'Online',
    ['mornings', 'evenings'],
    [4.9, 16],
  ),
  extra(
    'Jonas Weber',
    'jonas@skillder.app',
    'Zurich, CH',
    ['Chess strategy', 'academic', 'advanced'],
    ['Spanish', 'language'],
    'Online',
    ['evenings'],
    [4.4, 5],
  ),
  extra(
    'Isabella Ferrari',
    'isabella@skillder.app',
    'Florence, IT',
    ['Italian cooking', 'cooking', 'expert'],
    ['Photography', 'creative'],
    'In-Person',
    ['weekends', 'afternoons'],
    [4.8, 19],
  ),
];

export const SEED_USERS: SeedUser[] = [
  user(
    'Maya Chen',
    'maya@skillder.app',
    'London, UK',
    'Two years shipping a design tooling startup. I pair on component architecture, hooks and code reviews, and I really want to order coffee in Madrid without pointing.',
    [
      { name: 'React & TypeScript', category: 'tech', proficiency: 'expert' },
      { name: 'Next.js', category: 'tech', proficiency: 'advanced' },
      { name: 'UI Engineering', category: 'tech', proficiency: 'advanced' },
    ],
    [
      { name: 'Conversational Spanish', category: 'language' },
      { name: 'Portuguese basics', category: 'language' },
    ],
    'Online',
    ['weekdays', 'evenings'],
    { average: 4.9, count: 28 },
    { isPremium: true },
  ),
  user(
    'Diego Alvarez',
    'diego@skillder.app',
    'Madrid, ES',
    'Madrid native, patient with absolute beginners. We work through real scenarios, ordering coffee in Andalusia, job interviews, telenovela slang.',
    [
      { name: 'Spanish (Castilian)', category: 'language', proficiency: 'expert' },
      { name: 'Latin guitar', category: 'music', proficiency: 'advanced' },
    ],
    [
      { name: 'Frontend mentoring', category: 'tech' },
      { name: 'Figma', category: 'creative' },
    ],
    'Online',
    ['evenings', 'weekends'],
    { average: 4.8, count: 41 },
  ),
  user(
    'Priya Raman',
    'priya@skillder.app',
    'Manchester, UK',
    'Botanical illustrator, six years teaching. Bring a small pad and three brushes, I supply paints and demos.',
    [
      { name: 'Watercolour painting', category: 'creative', proficiency: 'expert' },
      { name: 'Botanical illustration', category: 'creative', proficiency: 'advanced' },
    ],
    [{ name: 'French conversation', category: 'language' }],
    'In-Person',
    ['weekends', 'mornings'],
    { average: 5.0, count: 17 },
  ),
  user(
    'Tomás Becker',
    'tomas@skillder.app',
    'Berlin, DE',
    'Former analytics lead at a fintech. Pandas, polars, light viz, we cover one of your real datasets end to end.',
    [
      { name: 'Python for data', category: 'tech', proficiency: 'advanced' },
      { name: 'SQL fundamentals', category: 'tech', proficiency: 'advanced' },
    ],
    [
      { name: 'German pronunciation', category: 'language' },
      { name: 'Bouldering basics', category: 'fitness' },
    ],
    'Both',
    ['weekdays', 'evenings'],
    { average: 4.7, count: 33 },
  ),
  user(
    'Aisha Mensah',
    'aisha@skillder.app',
    'Edinburgh, UK',
    'Certified 500hr yoga teacher. Slow, structural, restorative, mornings or evenings near Leith. Props provided.',
    [
      { name: 'Yoga (Hatha & Yin)', category: 'fitness', proficiency: 'expert' },
      { name: 'Breathwork', category: 'fitness', proficiency: 'advanced' },
    ],
    [
      { name: 'Public speaking', category: 'business' },
      { name: 'Italian', category: 'language' },
    ],
    'In-Person',
    ['mornings', 'evenings'],
    { average: 4.9, count: 22 },
  ),
  user(
    'Kenji Watanabe',
    'kenji@skillder.app',
    'Bristol, UK',
    'Translator by day. Drilling kana, basic kanji, and listening practice with manga and short clips. Homework optional.',
    [
      { name: 'Japanese conversation', category: 'language', proficiency: 'expert' },
      { name: 'Calligraphy', category: 'creative', proficiency: 'intermediate' },
    ],
    [
      { name: 'React Native', category: 'tech' },
      { name: 'Product strategy', category: 'business' },
    ],
    'Online',
    ['evenings'],
    { average: 4.8, count: 19 },
  ),
  user(
    'Léa Dubois',
    'lea@skillder.app',
    'Paris, FR',
    'Pâtisserie school grad. Three hour baking sessions in my Paris kitchen, we start with a perfect chouquette.',
    [
      { name: 'French (native)', category: 'language', proficiency: 'expert' },
      { name: 'Pastry baking', category: 'cooking', proficiency: 'advanced' },
    ],
    [
      { name: 'Figma', category: 'creative' },
      { name: 'UX writing', category: 'creative' },
    ],
    'In-Person',
    ['weekends', 'afternoons'],
    { average: 4.9, count: 36 },
    { isPremium: true },
  ),
  user(
    'Noah Patel',
    'noah@skillder.app',
    'Dublin, IE',
    "You read music? Great. You don't? Also great. We'll get you through Autumn Leaves with rootless voicings.",
    [
      { name: 'Jazz piano', category: 'music', proficiency: 'advanced' },
      { name: 'Music theory', category: 'music', proficiency: 'advanced' },
    ],
    [
      { name: 'Spanish', category: 'language' },
      { name: 'Photography', category: 'creative' },
    ],
    'Both',
    ['evenings', 'weekends'],
    { average: 4.6, count: 14 },
  ),
  user(
    'Sofia Romano',
    'sofia@skillder.app',
    'Milan, IT',
    'Taught by my nonna; opinions are strong. Tagliatelle, cacio e pepe, and a ragù base you can riff on for months.',
    [
      { name: 'Italian conversation', category: 'language', proficiency: 'expert' },
      { name: 'Pasta from scratch', category: 'cooking', proficiency: 'expert' },
    ],
    [
      { name: 'Brand strategy', category: 'business' },
      { name: 'Illustrator', category: 'creative' },
    ],
    'In-Person',
    ['weekends'],
    { average: 5.0, count: 24 },
  ),
  user(
    'Adaeze Okafor',
    'adaeze@skillder.app',
    'Lagos, NG',
    'PM turned analyst. We instrument a real flow, build a funnel, and actually interpret the results.',
    [
      { name: 'Product analytics', category: 'business', proficiency: 'advanced' },
      { name: 'SQL & dashboards', category: 'tech', proficiency: 'advanced' },
    ],
    [{ name: 'Voice & accent coaching', category: 'creative' }],
    'Online',
    ['weekdays', 'afternoons'],
    { average: 4.8, count: 29 },
  ),
  user(
    'Henrik Larsen',
    'henrik@skillder.app',
    'Copenhagen, DK',
    'Born in Aarhus. We tame stød, glottal stops, and the seven vowel sounds that all sound the same. Bring patience.',
    [
      { name: 'Danish for beginners', category: 'language', proficiency: 'expert' },
      { name: 'Cycling mechanics', category: 'fitness', proficiency: 'intermediate' },
    ],
    [{ name: 'Swift & iOS', category: 'tech' }],
    'Online',
    ['evenings'],
    { average: 4.9, count: 31 },
  ),
  user(
    'Yara Haddad',
    'yara@skillder.app',
    'Amsterdam, NL',
    'Former recruiter. We rehearse rate conversations, scope creep, and saying no without burning bridges.',
    [
      { name: 'Arabic conversation', category: 'language', proficiency: 'expert' },
      { name: 'Middle eastern cooking', category: 'cooking', proficiency: 'advanced' },
    ],
    [
      { name: 'Public speaking', category: 'business' },
      { name: 'Negotiation', category: 'business' },
    ],
    'Online',
    ['weekdays', 'evenings'],
    { average: 4.7, count: 26 },
  ),

  /* ------------------------- demo accounts ------------------------- */
  user(
    'Skillder Admin',
    'admin@skillder.app',
    'London, UK',
    'Keeping the trade floor safe and the charts honest.',
    [{ name: 'Community moderation', category: 'business', proficiency: 'expert' }],
    [{ name: 'Data visualisation', category: 'tech' }],
    'Online',
    ['weekdays'],
    { average: 0, count: 0 },
    { role: 'admin' },
  ),
  user(
    'Demo User',
    'user@skillder.app',
    'London, UK',
    'Free plan demo account, 10 swipes a day, standard visibility.',
    [{ name: 'Guitar basics', category: 'music', proficiency: 'intermediate' }],
    [{ name: 'Spanish', category: 'language' }],
    'Both',
    ['evenings', 'weekends'],
    { average: 4.2, count: 5 },
  ),
  user(
    'Demo Premium',
    'premium@skillder.app',
    'Berlin, DE',
    'Premium demo account, unlimited swipes, boosted visibility, sees who liked them.',
    [{ name: 'Photography', category: 'creative', proficiency: 'advanced' }],
    [{ name: 'Japanese', category: 'language' }],
    'Online',
    ['weekends'],
    { average: 4.5, count: 11 },
    { isPremium: true },
  ),

  ...EXTRA_USERS,
];

/** Listings keyed by owner email, from the prototype's data.js. */
export const SEED_LISTINGS: (CreateListingInput & { ownerEmail: string })[] = [
  {
    ownerEmail: 'maya@skillder.app',
    title: 'React & TypeScript mentoring for product engineers',
    blurb:
      'Two years shipping a design tooling startup. I will pair on your component architecture, hooks, performance, and code reviews. Sessions run 45–60 min.',
    category: 'tech',
    format: 'Online',
    looking: ['Conversational Spanish'],
  },
  {
    ownerEmail: 'diego@skillder.app',
    title: 'Native Spanish conversation, slang to formal',
    blurb:
      'Madrid native. We will work through scenarios, ordering coffee in Andalusia, job interviews, telenovela slang. Patient with absolute beginners.',
    category: 'language',
    format: 'Online',
    looking: ['React mentoring', 'Figma'],
  },
  {
    ownerEmail: 'priya@skillder.app',
    title: 'Watercolour fundamentals: layers, blooms, washes',
    blurb:
      'Botanical illustrator, 6 yrs teaching. Bring a small pad and three brushes, I supply paints and demos.',
    category: 'creative',
    format: 'In-Person',
    looking: ['French conversation'],
  },
  {
    ownerEmail: 'tomas@skillder.app',
    title: 'Python for data: from CSV to clean dashboards',
    blurb:
      'Former analytics lead at a fintech. Pandas, polars, light viz. We cover one of your real datasets end to end.',
    category: 'tech',
    format: 'Both',
    looking: ['German pronunciation'],
  },
  {
    ownerEmail: 'aisha@skillder.app',
    title: 'Hatha & Yin yoga, slow, structural, restorative',
    blurb: 'Certified 500hr teacher. Mornings or evenings near Leith. Bring a mat; props provided.',
    category: 'fitness',
    format: 'In-Person',
    looking: ['Public speaking', 'Italian'],
  },
  {
    ownerEmail: 'kenji@skillder.app',
    title: 'Japanese (N5–N3): grammar that actually sticks',
    blurb:
      'Translator by day. Drilling kana, basic kanji, listening with manga and short clips. Homework optional.',
    category: 'language',
    format: 'Online',
    looking: ['React Native'],
  },
  {
    ownerEmail: 'lea@skillder.app',
    title: 'French pastry: croissants, tarts, choux',
    blurb:
      'Pâtisserie school grad. Three hour baking sessions in my Paris kitchen. We start with a perfect chouquette.',
    category: 'cooking',
    format: 'In-Person',
    looking: ['Figma', 'UX writing'],
  },
  {
    ownerEmail: 'noah@skillder.app',
    title: 'Jazz piano: comping, voicings, your first standard',
    blurb:
      "You read music? Great. You don't? Also great. We will get you through Autumn Leaves with rootless voicings.",
    category: 'music',
    format: 'Both',
    looking: ['Photography'],
  },
  {
    ownerEmail: 'sofia@skillder.app',
    title: 'Pasta from scratch: dough, shapes, sauces',
    blurb:
      'Taught by my nonna, opinions are strong. We make tagliatelle, cacio e pepe, and a ragù base you can riff on for months.',
    category: 'cooking',
    format: 'In-Person',
    looking: ['Illustrator', 'Brand strategy'],
  },
  {
    ownerEmail: 'adaeze@skillder.app',
    title: 'Product analytics: events, funnels, retention',
    blurb:
      'PM turned analyst. We will instrument a real flow, build a funnel in Amplitude/Mixpanel, and interpret the results.',
    category: 'business',
    format: 'Online',
    looking: ['Voice coaching'],
  },
  {
    ownerEmail: 'henrik@skillder.app',
    title: 'Survival Danish: pronunciation that won’t betray you',
    blurb:
      'Born in Aarhus. We will tame stød, glottal stops, and the seven vowel sounds that all sound the same. Bring patience.',
    category: 'language',
    format: 'Online',
    looking: ['Swift & iOS'],
  },
  {
    ownerEmail: 'yara@skillder.app',
    title: 'Negotiation playbook for freelancers',
    blurb:
      'Former recruiter. We rehearse rate conversations, scope creep, and saying no without burning bridges.',
    category: 'business',
    format: 'Online',
    looking: ['Public speaking'],
  },
];

/* ------------------- relationships (seed polish) -------------------
 * Deterministic, email-keyed interaction graph. run-seed resolves the
 * emails to ids and inserts the underlying swipes/matches/messages/
 * sessions/reviews/endorsements, so the demo screens are populated and
 * every rule (unique swipe, canonical match, review-recompute) is exercised
 * by real data, not just tests.
 */

/** A mutual like → one Match plus the two underlying like swipes. */
export interface SeedMatch {
  a: string;
  b: string;
  daysAgo: number;
}

export const SEED_MATCHES: SeedMatch[] = [
  { a: 'maya@skillder.app', b: 'diego@skillder.app', daysAgo: 20 },
  { a: 'user@skillder.app', b: 'diego@skillder.app', daysAgo: 12 },
  { a: 'user@skillder.app', b: 'marco@skillder.app', daysAgo: 8 },
  { a: 'user@skillder.app', b: 'lucas@skillder.app', daysAgo: 14 },
  { a: 'premium@skillder.app', b: 'hana@skillder.app', daysAgo: 10 },
  { a: 'premium@skillder.app', b: 'mei@skillder.app', daysAgo: 16 },
  { a: 'premium@skillder.app', b: 'rahul@skillder.app', daysAgo: 5 },
  { a: 'tomas@skillder.app', b: 'sven@skillder.app', daysAgo: 18 },
  { a: 'aisha@skillder.app', b: 'fatima@skillder.app', daysAgo: 22 },
  { a: 'kenji@skillder.app', b: 'tomh@skillder.app', daysAgo: 9 },
  { a: 'lea@skillder.app', b: 'chloe@skillder.app', daysAgo: 15 },
  { a: 'noah@skillder.app', b: 'daniel@skillder.app', daysAgo: 7 },
  { a: 'sofia@skillder.app', b: 'isabella@skillder.app', daysAgo: 11 },
  { a: 'adaeze@skillder.app', b: 'amara@skillder.app', daysAgo: 6 },
  { a: 'priya@skillder.app', b: 'bea@skillder.app', daysAgo: 13 },
  { a: 'henrik@skillder.app', b: 'ingrid@skillder.app', daysAgo: 17 },
];

/** A one-way like with no reciprocation → a pending "who liked you" entry. */
export interface SeedLike {
  from: string;
  to: string;
  direction?: SwipeDirection;
}

export const SEED_LIKES: SeedLike[] = [
  // Loaded toward the premium demo account so its "who liked you" grid is full.
  { from: 'oliver@skillder.app', to: 'premium@skillder.app', direction: 'super' },
  { from: 'tomh@skillder.app', to: 'premium@skillder.app' },
  { from: 'lucas@skillder.app', to: 'premium@skillder.app' },
  { from: 'jonas@skillder.app', to: 'premium@skillder.app' },
  { from: 'elena@skillder.app', to: 'premium@skillder.app', direction: 'super' },
  // A couple for the free demo account (it only sees the count).
  { from: 'sam@skillder.app', to: 'user@skillder.app' },
  { from: 'ingrid@skillder.app', to: 'user@skillder.app', direction: 'super' },
  // A little background volume.
  { from: 'oliver@skillder.app', to: 'maya@skillder.app' },
  { from: 'daniel@skillder.app', to: 'aisha@skillder.app' },
];

export interface SeedMessage {
  from: string;
  body: string;
  minutesAgo: number;
  /** Leave the partner's latest line unread so the inbox shows a badge. */
  unread?: boolean;
}

export interface SeedConversation {
  a: string;
  b: string;
  messages: SeedMessage[];
}

export const SEED_CONVERSATIONS: SeedConversation[] = [
  {
    a: 'user@skillder.app',
    b: 'diego@skillder.app',
    messages: [
      {
        from: 'user@skillder.app',
        body: 'Hola Diego! Keen to swap guitar for some Spanish practice.',
        minutesAgo: 2880,
      },
      {
        from: 'diego@skillder.app',
        body: '¡Perfecto! I can do evenings this week. What is your level?',
        minutesAgo: 2820,
      },
      {
        from: 'user@skillder.app',
        body: 'Total beginner, I can order a coffee and that is about it.',
        minutesAgo: 2760,
      },
      {
        from: 'diego@skillder.app',
        body: 'That is a great start. Let us book a first session.',
        minutesAgo: 45,
        unread: true,
      },
    ],
  },
  {
    a: 'user@skillder.app',
    b: 'marco@skillder.app',
    messages: [
      {
        from: 'marco@skillder.app',
        body: 'Ciao! Guitar for Italian sounds like a fair trade to me.',
        minutesAgo: 1440,
      },
      { from: 'user@skillder.app', body: 'Deal! Weekends work best for me.', minutesAgo: 1380 },
    ],
  },
  {
    a: 'premium@skillder.app',
    b: 'hana@skillder.app',
    messages: [
      {
        from: 'premium@skillder.app',
        body: 'Hi Hana, I would love to trade photography for Korean.',
        minutesAgo: 4320,
      },
      {
        from: 'hana@skillder.app',
        body: 'Sounds wonderful! I have always wanted to shoot better street photos.',
        minutesAgo: 4260,
      },
      {
        from: 'hana@skillder.app',
        body: 'Shall we start next week?',
        minutesAgo: 30,
        unread: true,
      },
    ],
  },
  {
    a: 'maya@skillder.app',
    b: 'diego@skillder.app',
    messages: [
      { from: 'maya@skillder.app', body: 'Diego! React for Spanish, I am in.', minutesAgo: 5760 },
      {
        from: 'diego@skillder.app',
        body: 'Vale! Send me a time that suits you.',
        minutesAgo: 5700,
      },
    ],
  },
  {
    a: 'premium@skillder.app',
    b: 'mei@skillder.app',
    messages: [
      {
        from: 'mei@skillder.app',
        body: 'Photography lessons for Mandarin? Yes please!',
        minutesAgo: 2000,
      },
      {
        from: 'premium@skillder.app',
        body: 'Great, I will bring some exercises for framing.',
        minutesAgo: 1950,
      },
    ],
  },
];

export interface SeedReview {
  reviewer: string;
  rating: number;
  text: string;
}

/** A session between a matched pair; a completed one may carry a review. */
export interface SeedSession {
  a: string;
  b: string;
  proposedBy: string;
  offeredSkill: string;
  wantedSkill: string;
  format: SessionFormat;
  status: SessionStatus;
  /** Negative = past (completed), positive = upcoming. */
  daysFromNow: number;
  note?: string;
  review?: SeedReview;
}

export const SEED_SESSIONS: SeedSession[] = [
  {
    a: 'user@skillder.app',
    b: 'diego@skillder.app',
    proposedBy: 'user@skillder.app',
    offeredSkill: 'Guitar basics',
    wantedSkill: 'Spanish (Castilian)',
    format: 'Online',
    status: 'completed',
    daysFromNow: -6,
    note: 'First Spanish session',
    review: {
      reviewer: 'diego@skillder.app',
      rating: 5,
      text: 'Enthusiastic learner, picked up the basics fast.',
    },
  },
  {
    a: 'user@skillder.app',
    b: 'marco@skillder.app',
    proposedBy: 'marco@skillder.app',
    offeredSkill: 'Italian conversation',
    wantedSkill: 'Guitar basics',
    format: 'Online',
    status: 'completed',
    daysFromNow: -3,
    review: { reviewer: 'marco@skillder.app', rating: 4, text: 'Great energy and came prepared.' },
  },
  {
    a: 'user@skillder.app',
    b: 'lucas@skillder.app',
    proposedBy: 'user@skillder.app',
    offeredSkill: 'Guitar basics',
    wantedSkill: 'Portuguese',
    format: 'Online',
    status: 'completed',
    daysFromNow: -10,
    review: { reviewer: 'lucas@skillder.app', rating: 5, text: 'Patient and a quick study.' },
  },
  {
    a: 'premium@skillder.app',
    b: 'hana@skillder.app',
    proposedBy: 'hana@skillder.app',
    offeredSkill: 'Korean conversation',
    wantedSkill: 'Photography',
    format: 'Online',
    status: 'completed',
    daysFromNow: -5,
    review: { reviewer: 'hana@skillder.app', rating: 5, text: 'Brilliant eye and so encouraging.' },
  },
  {
    a: 'premium@skillder.app',
    b: 'mei@skillder.app',
    proposedBy: 'premium@skillder.app',
    offeredSkill: 'Photography',
    wantedSkill: 'Mandarin conversation',
    format: 'Online',
    status: 'completed',
    daysFromNow: -8,
    review: {
      reviewer: 'mei@skillder.app',
      rating: 4,
      text: 'Clear explanations, learned a lot about composition.',
    },
  },
  {
    a: 'premium@skillder.app',
    b: 'rahul@skillder.app',
    proposedBy: 'rahul@skillder.app',
    offeredSkill: 'Node.js',
    wantedSkill: 'Photography',
    format: 'Online',
    status: 'completed',
    daysFromNow: -2,
    review: {
      reviewer: 'rahul@skillder.app',
      rating: 5,
      text: 'Top notch session, highly recommend.',
    },
  },
  {
    a: 'user@skillder.app',
    b: 'marco@skillder.app',
    proposedBy: 'marco@skillder.app',
    offeredSkill: 'Italian conversation',
    wantedSkill: 'Guitar basics',
    format: 'Online',
    status: 'proposed',
    daysFromNow: 3,
    note: 'Round two?',
  },
  {
    a: 'maya@skillder.app',
    b: 'diego@skillder.app',
    proposedBy: 'maya@skillder.app',
    offeredSkill: 'React & TypeScript',
    wantedSkill: 'Spanish (Castilian)',
    format: 'Online',
    status: 'accepted',
    daysFromNow: 5,
  },
  {
    a: 'premium@skillder.app',
    b: 'hana@skillder.app',
    proposedBy: 'premium@skillder.app',
    offeredSkill: 'Photography',
    wantedSkill: 'Korean conversation',
    format: 'Online',
    status: 'proposed',
    daysFromNow: 4,
  },
];

export interface SeedEndorsement {
  endorser: string;
  subject: string;
  skill: string;
}

export const SEED_ENDORSEMENTS: SeedEndorsement[] = [
  { endorser: 'diego@skillder.app', subject: 'user@skillder.app', skill: 'Guitar basics' },
  { endorser: 'marco@skillder.app', subject: 'user@skillder.app', skill: 'Guitar basics' },
  { endorser: 'hana@skillder.app', subject: 'premium@skillder.app', skill: 'Photography' },
  { endorser: 'mei@skillder.app', subject: 'premium@skillder.app', skill: 'Photography' },
  { endorser: 'rahul@skillder.app', subject: 'premium@skillder.app', skill: 'Photography' },
  { endorser: 'maya@skillder.app', subject: 'diego@skillder.app', skill: 'Spanish (Castilian)' },
  { endorser: 'diego@skillder.app', subject: 'maya@skillder.app', skill: 'React & TypeScript' },
  { endorser: 'sven@skillder.app', subject: 'tomas@skillder.app', skill: 'Python for data' },
  { endorser: 'fatima@skillder.app', subject: 'aisha@skillder.app', skill: 'Yoga (Hatha & Yin)' },
  { endorser: 'chloe@skillder.app', subject: 'lea@skillder.app', skill: 'Pastry baking' },
  { endorser: 'daniel@skillder.app', subject: 'noah@skillder.app', skill: 'Jazz piano' },
  { endorser: 'isabella@skillder.app', subject: 'sofia@skillder.app', skill: 'Pasta from scratch' },
];
