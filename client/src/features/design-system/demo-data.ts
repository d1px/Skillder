import { type ListingCardData } from '@/components/skill-listing-card';
import { type MiniUser } from '@/components/user-profile-mini';
import { AVATAR_GRADIENTS } from '@/lib/categories';

/** Sample content for the design reference page only — mirrors the prototype's mock data. */
const maya: MiniUser = {
  name: 'Maya Chen',
  initials: 'MC',
  rating: 4.9,
  city: 'London, UK',
  gradient: AVATAR_GRADIENTS[0],
};

export const DEMO_USERS: MiniUser[] = [
  maya,
  {
    name: 'Diego Alvarez',
    initials: 'DA',
    rating: 4.8,
    city: 'Madrid, ES',
    gradient: AVATAR_GRADIENTS[1],
  },
  {
    name: 'Priya Raman',
    initials: 'PR',
    rating: 5.0,
    city: 'Manchester, UK',
    gradient: AVATAR_GRADIENTS[2],
  },
  {
    name: 'Tomás Becker',
    initials: 'TB',
    rating: 4.7,
    city: 'Berlin, DE',
    gradient: AVATAR_GRADIENTS[3],
  },
  {
    name: 'Aisha Mensah',
    initials: 'AM',
    rating: 4.9,
    city: 'Edinburgh, UK',
    gradient: AVATAR_GRADIENTS[4],
  },
];

export const DEMO_LISTING: ListingCardData = {
  title: 'React & TypeScript mentoring for product engineers',
  category: 'tech',
  format: 'Online',
  looking: ['Conversational Spanish'],
  user: maya,
};
