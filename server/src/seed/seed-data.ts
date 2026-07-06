import {
  type AvailabilitySlot,
  type CategoryId,
  type CreateListingInput,
  type ProficiencyLevel,
  type SessionFormat,
  type UserRole,
} from '@skillder/shared';

/**
 * Seed v1 — the design prototype's cast (data.js) as structured records,
 * plus the three documented demo accounts. The "seed polish" phase expands
 * this to 30+ users with swipes/matches/messages once those models exist.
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

export const SEED_USERS: SeedUser[] = [
  user(
    'Maya Chen',
    'maya@skillder.app',
    'London, UK',
    'Two years shipping a design-tooling startup. I pair on component architecture, hooks and code reviews — and I really want to order coffee in Madrid without pointing.',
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
    'Madrid native, patient with absolute beginners. We work through real scenarios — ordering coffee in Andalusia, job interviews, telenovela slang.',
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
    'Botanical illustrator, six years teaching. Bring a small pad and three brushes — I supply paints and demos.',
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
    'Ex-analytics lead at a fintech. Pandas, polars, light viz — we cover one of your real datasets end-to-end.',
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
    'Certified 500hr yoga teacher. Slow, structural, restorative — mornings or evenings near Leith. Props provided.',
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
    'Pâtisserie school grad. Three-hour bake-along sessions in my Paris kitchen — we start with a perfect chouquette.',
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
    'Nonna-taught; opinions are strong. Tagliatelle, cacio e pepe, and a ragù base you can riff on for months.',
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
    'Born in Aarhus. We tame stød, glottal stops, and the seven nearly-identical vowel sounds. Bring patience.',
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
    'Ex-recruiter. We rehearse rate conversations, scope creep, and saying no without burning bridges.',
    [
      { name: 'Arabic conversation', category: 'language', proficiency: 'expert' },
      { name: 'Middle-eastern cooking', category: 'cooking', proficiency: 'advanced' },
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
    'Free-plan demo account — 10 swipes a day, standard visibility.',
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
    'Premium demo account — unlimited swipes, boosted visibility, sees who liked them.',
    [{ name: 'Photography', category: 'creative', proficiency: 'advanced' }],
    [{ name: 'Japanese', category: 'language' }],
    'Online',
    ['weekends'],
    { average: 4.5, count: 11 },
    { isPremium: true },
  ),
];

/** Listings keyed by owner email — from the prototype's data.js. */
export const SEED_LISTINGS: (CreateListingInput & { ownerEmail: string })[] = [
  {
    ownerEmail: 'maya@skillder.app',
    title: 'React & TypeScript mentoring for product engineers',
    blurb:
      'Two years shipping a design-tooling startup. I will pair on your component architecture, hooks, performance, and code reviews. Sessions run 45–60 min.',
    category: 'tech',
    format: 'Online',
    looking: ['Conversational Spanish'],
  },
  {
    ownerEmail: 'diego@skillder.app',
    title: 'Native Spanish conversation, slang to formal',
    blurb:
      'Madrid native. We will work through scenarios — ordering coffee in Andalusia, job interviews, telenovela slang. Patient with absolute beginners.',
    category: 'language',
    format: 'Online',
    looking: ['React mentoring', 'Figma'],
  },
  {
    ownerEmail: 'priya@skillder.app',
    title: 'Watercolour fundamentals: layers, blooms, washes',
    blurb:
      'Botanical illustrator, 6 yrs teaching. Bring a small pad and three brushes — I supply paints and demos.',
    category: 'creative',
    format: 'In-Person',
    looking: ['French conversation'],
  },
  {
    ownerEmail: 'tomas@skillder.app',
    title: 'Python for data: from CSV to clean dashboards',
    blurb:
      'Ex-analytics lead at a fintech. Pandas, polars, light viz. We cover one of your real datasets end-to-end.',
    category: 'tech',
    format: 'Both',
    looking: ['German pronunciation'],
  },
  {
    ownerEmail: 'aisha@skillder.app',
    title: 'Hatha & Yin yoga — slow, structural, restorative',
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
      'Pâtisserie school grad. Three-hour bake-along sessions in my Paris kitchen. We start with a perfect chouquette.',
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
      'Nonna-taught, opinions are strong. We make tagliatelle, cacio e pepe, and a ragù base you can riff on for months.',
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
      'Born in Aarhus. We will tame stød, glottal stops, and the seven nearly-identical vowel sounds. Bring patience.',
    category: 'language',
    format: 'Online',
    looking: ['Swift & iOS'],
  },
  {
    ownerEmail: 'yara@skillder.app',
    title: 'Negotiation playbook for freelancers',
    blurb:
      'Ex-recruiter. We rehearse rate conversations, scope creep, and saying no without burning bridges.',
    category: 'business',
    format: 'Online',
    looking: ['Public speaking'],
  },
];
