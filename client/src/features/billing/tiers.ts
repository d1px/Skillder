/**
 * The single source of truth for what each membership level offers.
 *
 * Both the header dropdown and the public `/subscription` page read from here,
 * so the short perk list and the long description can never drift apart.
 */
export interface TierFeature {
  title: string;
  detail: string;
}

export interface Tier {
  id: 'free' | 'gold' | 'platinum';
  name: string;
  badge: string;
  price: string;
  period: string;
  tagline: string;
  /** Gradient + border classes for the compact dropdown card. */
  color: string;
  barColor: string;
  /** Relative match velocity, shown as a meter. */
  matchScore: number;
  /** Short labels for the dropdown. Keep these to a few words. */
  perks: string[];
  /** The full breakdown, used on the subscription page. */
  features: TierFeature[];
  limits: { label: string; value: string }[];
  featured?: boolean;
}

export const TIERS: Tier[] = [
  {
    id: 'free',
    name: 'Skillder Free',
    badge: 'Standard',
    price: '$0',
    period: 'free forever',
    tagline: 'Essential tools to start trading skills.',
    color: 'from-slate-500/20 to-zinc-500/10 border-slate-500/30 text-slate-300',
    barColor: 'bg-slate-400',
    matchScore: 65,
    perks: ['Unlimited Local Discovery', 'Skill Compatibility Score', 'Standard Messaging'],
    features: [
      {
        title: 'Unlimited local discovery',
        detail: 'Browse nearby profiles with daily deck refreshes based on skill alignment.',
      },
      {
        title: 'Skill compatibility scoring',
        detail: 'Real-time scoring based on mutual teaching and learning preferences.',
      },
      {
        title: 'Direct messaging & scheduling',
        detail: 'Connect with matches, schedule session slots, and exchange feedback.',
      },
      {
        title: 'Verified peer reviews',
        detail: 'Build authentic reputation through verified session endorsements.',
      },
    ],
    limits: [
      { label: 'Super Likes', value: 'None' },
      { label: 'Profile boosts', value: 'None' },
      { label: 'See who liked you', value: 'Not included' },
      { label: 'Location', value: 'Your city only' },
    ],
  },
  {
    id: 'gold',
    name: 'Skillder Gold',
    badge: 'Most Popular',
    price: '$12',
    period: 'per month',
    tagline: 'Expanded reach and priority tools for active swappers.',
    color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-300',
    barColor: 'bg-amber-400',
    matchScore: 88,
    featured: true,
    perks: [
      '5x Super Likes / 48 hrs',
      '1x Monthly Profile Boost',
      'Global Location Switcher',
      'See Who Liked You',
    ],
    features: [
      {
        title: 'All Free Tier features',
        detail: 'Complete access to swiping, matching, messaging, and reviews.',
      },
      {
        title: '5 Super Likes every 48 hours',
        detail: 'Send high-priority alerts highlighting your skill offer at the top of decks.',
      },
      {
        title: 'Monthly profile boost',
        detail:
          'Feature your profile at top local visibility for 30 minutes to triple match velocity.',
      },
      {
        title: 'See who liked you',
        detail: 'Instantly view members who have liked your profile and match back directly.',
      },
      {
        title: 'Global location switcher',
        detail: 'Explore profiles in any city worldwide for remote skill exchanges.',
      },
    ],
    limits: [
      { label: 'Super Likes', value: '5 per 48 hours' },
      { label: 'Profile boosts', value: '1 per month' },
      { label: 'See who liked you', value: 'Included' },
      { label: 'Location', value: 'Anywhere' },
    ],
  },
  {
    id: 'platinum',
    name: 'Skillder Platinum',
    badge: 'Ultimate Tier',
    price: '$24',
    period: 'per month',
    tagline: 'Maximum visibility and AI insights for dedicated mentors.',
    color: 'from-violet-500/20 to-indigo-500/10 border-violet-500/30 text-violet-300',
    barColor: 'bg-violet-400',
    matchScore: 98,
    perks: [
      'Priority Message Previews',
      'Unlimited Profile Boosts',
      'Verified Badge Status',
      'Custom AI Match Digest',
    ],
    features: [
      {
        title: 'All Gold Tier features',
        detail: 'Complete access to all Gold benefits with limit caps removed.',
      },
      {
        title: 'Unlimited profile boosts',
        detail: 'Activate profile boosts whenever needed during peak discovery hours.',
      },
      {
        title: 'Priority message previews',
        detail: 'Include custom offer notes with your likes before members swipe.',
      },
      {
        title: 'Verified checkmark status',
        detail: 'Display verified credential badges for enhanced member trust.',
      },
      {
        title: 'Custom AI match digest',
        detail: 'Weekly AI summary of top recommended matches tailored to your goals.',
      },
    ],
    limits: [
      { label: 'Super Likes', value: 'Unlimited' },
      { label: 'Profile boosts', value: 'Unlimited' },
      { label: 'See who liked you', value: 'Included' },
      { label: 'Location', value: 'Anywhere' },
    ],
  },
];
