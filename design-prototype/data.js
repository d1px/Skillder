// SkillForge mock data
window.SF_DATA = (() => {
  const categories = [
    { id: 'tech',      name: 'Technology',        icon: 'Code2',         tone: 'cat-tech',     count: 412, blurb: 'Code, AI, hardware, dev tools' },
    { id: 'language',  name: 'Languages',         icon: 'Languages',     tone: 'cat-language', count: 387, blurb: 'Fluency partners and tutors' },
    { id: 'creative',  name: 'Creative Arts',     icon: 'Palette',       tone: 'cat-creative', count: 326, blurb: 'Design, illustration, photo' },
    { id: 'music',     name: 'Music',             icon: 'Music2',        tone: 'cat-music',    count: 218, blurb: 'Instruments, theory, production' },
    { id: 'fitness',   name: 'Fitness & Wellness',icon: 'HeartPulse',    tone: 'cat-fitness',  count: 184, blurb: 'Movement, yoga, nutrition' },
    { id: 'cooking',   name: 'Cooking',           icon: 'ChefHat',       tone: 'cat-cooking',  count: 142, blurb: 'Cuisines, baking, knife skills' },
    { id: 'business',  name: 'Business',          icon: 'Briefcase',     tone: 'cat-business', count: 211, blurb: 'Marketing, finance, ops' },
    { id: 'academic',  name: 'Academic',          icon: 'GraduationCap', tone: 'cat-academic', count: 167, blurb: 'Maths, sciences, writing' },
  ];

  const avatarColors = [
    'linear-gradient(135deg,#6E45F2,#B65EE3)',
    'linear-gradient(135deg,#FB5E40,#FFA663)',
    'linear-gradient(135deg,#14B987,#34D7A8)',
    'linear-gradient(135deg,#3B82F6,#60A5FA)',
    'linear-gradient(135deg,#E49B17,#F5B528)',
    'linear-gradient(135deg,#E5484D,#F97066)',
    'linear-gradient(135deg,#322F6E,#6E45F2)',
    'linear-gradient(135deg,#0B7A57,#34D7A8)',
  ];

  const users = [
    { id: 'u1', name: 'Maya Chen',        initials: 'MC', city: 'London, UK',       rating: 4.9, reviews: 28, member: 'Jan 2025', completion: 96, offers: ['React & TypeScript','Next.js','UI Engineering'], wants: ['Conversational Spanish','Portuguese basics'] },
    { id: 'u2', name: 'Diego Alvarez',    initials: 'DA', city: 'Madrid, ES',       rating: 4.8, reviews: 41, member: 'Aug 2024', completion: 94, offers: ['Spanish (Castilian)','Latin guitar'], wants: ['Frontend mentoring','Figma'] },
    { id: 'u3', name: 'Priya Raman',      initials: 'PR', city: 'Manchester, UK',   rating: 5.0, reviews: 17, member: 'Mar 2025', completion: 100, offers: ['Watercolour painting','Botanical illustration'], wants: ['French conversation'] },
    { id: 'u4', name: 'Tomás Becker',     initials: 'TB', city: 'Berlin, DE',       rating: 4.7, reviews: 33, member: 'Nov 2024', completion: 89, offers: ['Python for data','SQL fundamentals'], wants: ['German pronunciation','Bouldering basics'] },
    { id: 'u5', name: 'Aisha Mensah',     initials: 'AM', city: 'Edinburgh, UK',    rating: 4.9, reviews: 22, member: 'Feb 2025', completion: 98, offers: ['Yoga (Hatha & Yin)','Breathwork'], wants: ['Public speaking','Italian'] },
    { id: 'u6', name: 'Kenji Watanabe',   initials: 'KW', city: 'Bristol, UK',      rating: 4.8, reviews: 19, member: 'Oct 2024', completion: 92, offers: ['Japanese conversation','Calligraphy'], wants: ['React Native','Product strategy'] },
    { id: 'u7', name: 'Léa Dubois',       initials: 'LD', city: 'Paris, FR',        rating: 4.9, reviews: 36, member: 'Jul 2024', completion: 95, offers: ['French (native)','Pastry baking'], wants: ['Figma','UX writing'] },
    { id: 'u8', name: 'Noah Patel',       initials: 'NP', city: 'Dublin, IE',       rating: 4.6, reviews: 14, member: 'Apr 2025', completion: 86, offers: ['Jazz piano','Music theory'], wants: ['Spanish','Photography'] },
    { id: 'u9', name: 'Sofia Romano',     initials: 'SR', city: 'Milan, IT',        rating: 5.0, reviews: 24, member: 'Sep 2024', completion: 100, offers: ['Italian conversation','Pasta from scratch'], wants: ['Brand strategy','Illustrator'] },
    { id: 'u10',name: 'Adaeze Okafor',    initials: 'AO', city: 'Lagos, NG',        rating: 4.8, reviews: 29, member: 'Dec 2024', completion: 93, offers: ['Product analytics','SQL & dashboards'], wants: ['Voice & accent coaching'] },
    { id: 'u11',name: 'Henrik Larsen',    initials: 'HL', city: 'Copenhagen, DK',   rating: 4.9, reviews: 31, member: 'Jun 2024', completion: 97, offers: ['Danish for beginners','Cycling mechanics'], wants: ['Swift & iOS'] },
    { id: 'u12',name: 'Yara Haddad',      initials: 'YH', city: 'Amsterdam, NL',    rating: 4.7, reviews: 26, member: 'Mar 2025', completion: 91, offers: ['Arabic conversation','Middle-eastern cooking'], wants: ['Public speaking','Negotiation'] },
  ].map((u, i) => ({ ...u, color: avatarColors[i % avatarColors.length] }));

  const listings = [
    { id: 'l1',  userId: 'u1',  category: 'tech',     title: 'React & TypeScript mentoring for product engineers', format: 'Online',    looking: ['Conversational Spanish'], blurb: 'Two years shipping a design-tooling startup. I will pair on your component architecture, hooks, performance, and code reviews. Sessions run 45–60 min.' },
    { id: 'l2',  userId: 'u2',  category: 'language', title: 'Native Spanish conversation, slang to formal',         format: 'Online',    looking: ['React mentoring','Figma'],  blurb: 'Madrid native. We will work through scenarios — ordering coffee in Andalusia, job interviews, telenovela slang. Patient with absolute beginners.' },
    { id: 'l3',  userId: 'u3',  category: 'creative', title: 'Watercolour fundamentals: layers, blooms, washes',     format: 'In-Person', looking: ['French conversation'],      blurb: 'Botanical illustrator, 6 yrs teaching. Bring a small pad and three brushes — I supply paints and demos.' },
    { id: 'l4',  userId: 'u4',  category: 'tech',     title: 'Python for data: from CSV to clean dashboards',        format: 'Both',      looking: ['German pronunciation'],     blurb: 'Ex-analytics lead at a fintech. Pandas, polars, light viz. We cover one of your real datasets end-to-end.' },
    { id: 'l5',  userId: 'u5',  category: 'fitness',  title: 'Hatha & Yin yoga — slow, structural, restorative',     format: 'In-Person', looking: ['Public speaking','Italian'], blurb: 'Certified 500hr teacher. Mornings or evenings near Leith. Bring a mat; props provided.' },
    { id: 'l6',  userId: 'u6',  category: 'language', title: 'Japanese (N5–N3): grammar that actually sticks',       format: 'Online',    looking: ['React Native'],             blurb: 'Translator by day. Drilling kana, basic kanji, listening with manga and short clips. Homework optional.' },
    { id: 'l7',  userId: 'u7',  category: 'cooking',  title: 'French pastry: croissants, tarts, choux',              format: 'In-Person', looking: ['Figma','UX writing'],       blurb: 'Pâtisserie school grad. Three-hour bake-along sessions in my Paris kitchen. We start with a perfect chouquette.' },
    { id: 'l8',  userId: 'u8',  category: 'music',    title: 'Jazz piano: comping, voicings, your first standard',   format: 'Both',      looking: ['Photography'],              blurb: 'You read music? Great. You don\u2019t? Also great. We will get you through Autumn Leaves with rootless voicings.' },
    { id: 'l9',  userId: 'u9',  category: 'cooking',  title: 'Pasta from scratch: dough, shapes, sauces',            format: 'In-Person', looking: ['Illustrator','Brand strategy'], blurb: 'Nonna-taught, opinions are strong. We make tagliatelle, cacio e pepe, and a ragù base you can riff on for months.' },
    { id: 'l10', userId: 'u10', category: 'business', title: 'Product analytics: events, funnels, retention',        format: 'Online',    looking: ['Voice coaching'],           blurb: 'PM turned analyst. We will instrument a real flow, build a funnel in Amplitude/Mixpanel, and interpret the results.' },
    { id: 'l11', userId: 'u11', category: 'language', title: 'Survival Danish: pronunciation that won\u2019t betray you', format: 'Online', looking: ['Swift & iOS'],            blurb: 'Born in Aarhus. We will tame stød, glottal stops, and the seven nearly-identical vowel sounds. Bring patience.' },
    { id: 'l12', userId: 'u12', category: 'business', title: 'Negotiation playbook for freelancers',                 format: 'Online',    looking: ['Public speaking'],          blurb: 'Ex-recruiter. We rehearse rate conversations, scope creep, and saying no without burning bridges.' },
  ];

  const reviews = [
    { id: 'r1', listingId: 'l1', reviewerId: 'u2', date: 'Apr 12, 2026', rating: 5, text: 'Maya unblocked a hooks pattern I had been wrestling with for a week. Patient, concrete, and her notes after were gold.' },
    { id: 'r2', listingId: 'l1', reviewerId: 'u7', date: 'Mar 28, 2026', rating: 5, text: 'Three sessions and I shipped a feature I thought was out of reach. We traded React for French — she\u2019s a great learner too.' },
    { id: 'r3', listingId: 'l1', reviewerId: 'u11',date: 'Feb 15, 2026', rating: 4, text: 'Excellent on the architecture side. Would love slightly longer sessions next time.' },
    { id: 'r4', listingId: 'l1', reviewerId: 'u9', date: 'Jan 30, 2026', rating: 5, text: 'Pragmatic, kind, and shows up prepared. The way teaching should feel.' },
  ];

  // Exchange requests for the current user (Maya, u1)
  const exchanges = [
    { id: 'e1', partnerId: 'u2',  offered: 'React mentoring',  wanted: 'Spanish conversation',     status: 'accepted',  date: 'May 14, 2026' },
    { id: 'e2', partnerId: 'u7',  offered: 'UI Engineering',   wanted: 'French conversation',      status: 'pending',   date: 'May 17, 2026' },
    { id: 'e3', partnerId: 'u4',  offered: 'TypeScript review',wanted: 'German pronunciation',     status: 'completed', date: 'Apr 28, 2026' },
    { id: 'e4', partnerId: 'u9',  offered: 'Next.js intro',    wanted: 'Pasta workshop',           status: 'completed', date: 'Apr 11, 2026' },
    { id: 'e5', partnerId: 'u12', offered: 'React patterns',   wanted: 'Negotiation playbook',     status: 'rejected',  date: 'Apr 03, 2026' },
    { id: 'e6', partnerId: 'u3',  offered: 'Portfolio site',   wanted: 'Watercolour basics',       status: 'pending',   date: 'May 19, 2026' },
  ];

  // Admin: flagged listings
  const flagged = [
    { id: 'f1', title: 'Free crypto signals every morning',      reporter: 'Henrik L.',  reason: 'Spam / off-topic',     date: 'May 18, 2026' },
    { id: 'f2', title: 'Tarot reading exchange — energy work',   reporter: 'Sofia R.',   reason: 'Outside skill scope',   date: 'May 17, 2026' },
    { id: 'f3', title: 'Resume writing for $20',                  reporter: 'Maya C.',    reason: 'Monetary exchange',     date: 'May 15, 2026' },
  ];

  const newUsers = [
    { id: 'n1', name: 'Olivia Park',  email: 'olivia.park@uni.ac',     joined: 'May 19', listings: 1 },
    { id: 'n2', name: 'Marcus Hayes', email: 'm.hayes@studio.io',      joined: 'May 18', listings: 2 },
    { id: 'n3', name: 'Renata Costa', email: 'renata.costa@dev.br',    joined: 'May 18', listings: 0 },
    { id: 'n4', name: 'Ibrahim Khan', email: 'ibrahim.k@hello.com',    joined: 'May 17', listings: 3 },
    { id: 'n5', name: 'Elina Aalto',  email: 'elina@helsinki.fi',      joined: 'May 17', listings: 1 },
  ];

  // Time series for admin
  const signups30d = [
    14, 22, 18, 31, 26, 35, 41, 38, 29, 45, 52, 48, 56, 49, 61, 58, 67, 72, 64, 78, 81, 76, 88, 92, 84, 97, 103, 95, 110, 118
  ];

  const offeredSkills = [
    { name: 'React',        count: 142 },
    { name: 'Spanish',      count: 128 },
    { name: 'Python',       count: 116 },
    { name: 'Figma',        count:  98 },
    { name: 'French',       count:  87 },
    { name: 'Photography',  count:  74 },
    { name: 'Guitar',       count:  61 },
    { name: 'Yoga',         count:  54 },
    { name: 'Japanese',     count:  47 },
    { name: 'Cooking',      count:  42 },
  ];
  const wantedSkills = [
    { name: 'Spanish',      count: 156 },
    { name: 'React',        count: 134 },
    { name: 'French',       count: 121 },
    { name: 'Figma',        count: 104 },
    { name: 'Public speaking', count: 89 },
    { name: 'Photography',  count:  78 },
    { name: 'Italian',      count:  66 },
    { name: 'Negotiation',  count:  58 },
    { name: 'German',       count:  51 },
    { name: 'Piano',        count:  44 },
  ];

  // Recommended matches for dashboard
  const recommended = [listings[1], listings[6], listings[10]];

  const testimonials = [
    { userId: 'u3', text: 'I learned Figma in three sessions while teaching Python. The pairing model just works — no awkward money conversations, just two people genuinely showing up.', rating: 5 },
    { userId: 'u8', text: 'Found a French tutor in Paris while I taught him piano voicings over video. We have been swapping for four months. Still mind-blowing.', rating: 5 },
    { userId: 'u10',text: 'As a non-native English speaker, the voice coaching I got in exchange for analytics help changed how I show up in meetings. Worth more than any course I paid for.', rating: 5 },
  ];

  return {
    categories, users, listings, reviews, exchanges, flagged, newUsers,
    signups30d, offeredSkills, wantedSkills, recommended, testimonials,
    me: users[0],  // logged-in user
    findUser: (id) => users.find(u => u.id === id),
    findListing: (id) => listings.find(l => l.id === id),
    findCategory: (id) => categories.find(c => c.id === id),
  };
})();
