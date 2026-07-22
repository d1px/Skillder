import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Crown,
  Heart,
  type LucideIcon,
  LogIn,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { Logo } from '@/components/logo';
import { SplineScene } from '@/components/spline-scene';
import { Spotlight } from '@/components/spotlight';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GlowingEffect } from '@/components/ui/glowing-effect';
import { ScrollReveal } from '@/components/ui/gsap/scroll-reveal';
import { StarRating } from '@/components/ui/star-rating';
import { useAuthStore } from '@/stores/auth-store';

/* ---------------------------------------------------------------- header --- */

const SiteHeader = ({ ctaLabel, ctaHref }: { ctaLabel: string; ctaHref: string }) => (
  <header className="border-b border-border">
    <div className="container-page flex items-center justify-between py-4">
      <Logo size={34} />
      <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
        <a href="#features" className="transition-colors hover:text-ink">
          Features
        </a>
        <a href="#how" className="transition-colors hover:text-ink">
          How it works
        </a>
        <a href="#premium" className="transition-colors hover:text-ink">
          Premium
        </a>
      </nav>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Button asChild size="sm">
          <Link to={ctaHref}>{ctaLabel}</Link>
        </Button>
      </div>
    </div>
  </header>
);

/* ------------------------------------------------------------- hero card --- */

/** A static mock of a Discover card, built from the real UI primitives. */
const HeroPreviewCard = () => (
  <Card className="relative overflow-hidden w-full max-w-[340px] p-6">
    <AnimatedGradient colors={['#6E45F2', '#8E6BFF', '#34D7A8']} speed={0.05} blur="medium" />
    <div className="relative z-10 backdrop-blur-sm">
      <div className="flex items-center gap-3.5">
        <Avatar name="Maya Chen" initials="MC" gradient={gradientFor('Maya Chen')} size={60} ring />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="m-0 truncate text-lg font-bold text-ink">Maya Chen</h3>
            <BadgeCheck size={16} className="shrink-0 text-primary-500" aria-hidden />
          </div>
          <p className="m-0 mt-0.5 flex items-center gap-1 text-xs text-muted">
            <MapPin size={12} aria-hidden />
            London, UK
          </p>
          <div className="mt-1">
            <StarRating value={4.9} size={12} />
          </div>
        </div>
        <Badge className="ml-auto self-start bg-primary-50 text-primary-700">92%</Badge>
      </div>

      <div className="mt-4">
        <p className="m-0 mb-1.5 text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
          Teaches
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['React', 'TypeScript', 'UI design'].map((skill) => (
            <Badge key={skill} className="bg-success-bg text-success-fg">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mt-3.5">
        <p className="m-0 mb-1.5 text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
          Wants to learn
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['Spanish', 'Piano'].map((skill) => (
            <Badge key={skill} className="bg-surface-2 text-ink-2">
              {skill}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-muted">
          ✕
        </span>
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-info-bg text-info">
          <Star size={20} aria-hidden />
        </span>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-primary text-white shadow-glow">
          <Heart size={18} aria-hidden />
        </span>
      </div>
    </div>
  </Card>
);

/* ---------------------------------------------------------------- content --- */

/**
 * Each box carries its own drifting gradient, all drawn from the brand ramp
 * (violet, magenta, coral, teal) so the grid reads as one family.
 */
const FEATURES: { icon: LucideIcon; title: string; body: string; colors: string[] }[] = [
  {
    icon: Zap,
    title: 'Swipe to discover',
    body: 'A card deck of people near you, ranked by how well your skills fit theirs. Swipe right to trade, left to pass, up to Super Like.',
    colors: ['#6E45F2', '#8E6BFF', '#B098FF'],
  },
  {
    icon: Heart,
    title: 'Smart matching',
    body: 'When two people like each other it is a match. Every card shows a live compatibility score based on what each of you teaches and wants.',
    colors: ['#B65EE3', '#FB5E40', '#8E6BFF'],
  },
  {
    icon: MessageCircle,
    title: 'Real time chat',
    body: 'Matches open a private conversation with typing indicators, read receipts, and presence, so you can plan your first trade in minutes.',
    colors: ['#6E45F2', '#34D7A8', '#B098FF'],
  },
  {
    icon: CalendarCheck,
    title: 'Session scheduling',
    body: 'Propose a time, pick what each of you teaches, and confirm. Skillder reminds you both the moment your session is due.',
    colors: ['#8E6BFF', '#B65EE3', '#D1C2FF'],
  },
  {
    icon: Star,
    title: 'Reviews and endorsements',
    body: 'Rate a session when it wraps and endorse the skills you saw first hand. Reputation is earned from real trades, never bought.',
    colors: ['#FB5E40', '#B65EE3', '#FF8870'],
  },
  {
    icon: ShieldCheck,
    title: 'Verified and badged',
    body: 'Confirm your email for a verified badge, upload certificates, and earn standout badges like Top Rated and Super Teacher.',
    colors: ['#14B987', '#34D7A8', '#6E45F2'],
  },
];

const STEPS: { title: string; body: string; colors: string[] }[] = [
  {
    title: 'Build your profile',
    body: 'Add your city, the skills you teach, and the skills you want to learn. A photo and short bio are optional.',
    colors: ['#6E45F2', '#B098FF', '#8E6BFF'],
  },
  {
    title: 'Swipe and match',
    body: 'Work through your Discover deck. When someone you like likes you back, you match instantly.',
    colors: ['#8E6BFF', '#B65EE3', '#D1C2FF'],
  },
  {
    title: 'Chat and schedule',
    body: 'Break the ice, agree on a skill swap, and lock in a session time that works for both of you.',
    colors: ['#B65EE3', '#FB5E40', '#FF8870'],
  },
  {
    title: 'Trade and review',
    body: 'Meet, teach, learn, then leave a review and endorse the skills you traded. Your reputation grows with every session.',
    colors: ['#FB5E40', '#14B987', '#34D7A8'],
  },
];

const PREMIUM_PERKS = [
  'Unlimited swipes every day',
  'See everyone who already liked you',
  'Advanced Discover filters: city, rating, and badges',
  'Five Super Likes every 48 hours',
  'A visibility boost in other people’s decks',
];

const SectionHeading = ({
  kicker,
  title,
  subtitle,
}: {
  kicker: string;
  title: string;
  subtitle: string;
}) => (
  <div className="mx-auto mb-12 max-w-2xl text-center">
    <span className="inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-3.5 py-1 text-xs font-semibold tracking-[0.06em] text-primary-600 uppercase">
      {kicker}
    </span>
    <h2 className="mt-4 mb-0 font-display text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl">
      {title}
    </h2>
    <p className="mt-3 mb-0 text-lg leading-relaxed text-muted">{subtitle}</p>
  </div>
);

/* ------------------------------------------------------------------- page --- */

/**
 * Landing page: a full description of the product. Calm and content-first, with
 * a single ambient animated-gradient behind the hero for life. Built from the
 * existing design tokens and `components/ui` primitives.
 */
const HomePage = () => {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');
  const primaryHref = isAuthenticated ? '/app' : '/auth';
  const primaryLabel = isAuthenticated ? 'Open your dashboard' : 'Get started';

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader ctaLabel={isAuthenticated ? 'Dashboard' : 'Log in'} ctaHref={primaryHref} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Ambient animated colour behind the hero — brand palette, calm drift. */}
        <AnimatedGradient
          colors={['#6E45F2', '#B65EE3', '#FB5E40', '#14B987']}
          speed={0.05}
          blur="medium"
        />
        <div className="container-page relative z-10 grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="text-center lg:text-left">
            <span className="mb-6 inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-1.5 text-sm font-medium text-muted">
              <Sparkles size={15} aria-hidden />
              Peer to peer skill exchange
            </span>
            <h1 className="m-0 font-display text-4xl leading-[1.05] font-bold text-ink sm:text-6xl">
              Swipe. Match. Trade skills.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted lg:mx-0">
              Find people who teach what you want to learn and learn what you already know. Match,
              chat, and grow together, one skill at a time.
            </p>
            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              {/* `solid` auto-inverts per theme (near-white on dark, near-black
                  on light), so the primary action is the highest-contrast thing
                  on a page otherwise full of violet gradients. */}
              <Button asChild variant="solid" size="lg">
                <Link to={primaryHref}>
                  <LogIn size={18} aria-hidden />
                  {primaryLabel}
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to="/browse">
                  <Search size={18} aria-hidden />
                  Browse skill listings
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <Users size={15} aria-hidden />
                1,200+ members
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles size={15} aria-hidden />
                40+ skill categories
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={15} aria-hidden />
                Free to join
              </span>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <HeroPreviewCard />
          </div>
        </div>
      </section>

      {/* Interactive 3D showcase — deliberately dark in BOTH themes, a "space"
          panel. The spotlight follows the cursor; the Spline scene only loads
          once it scrolls into view. */}
      <section className="pb-20">
        <div className="container-page">
          <ScrollReveal animation="scale">
            <Card className="relative overflow-hidden border-white/10 bg-[#08060F] p-0">
              <Spotlight className="-top-24 left-0 md:top-0 md:left-1/3" size={340} />

              <div className="flex min-h-[520px] flex-col md:flex-row">
                <div className="relative z-10 flex flex-1 flex-col justify-center p-8 sm:p-12">
                  <span className="inline-flex w-fit items-center gap-2 rounded-pill border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-[0.06em] text-primary-300 uppercase">
                    <Sparkles size={13} aria-hidden />
                    Built to feel alive
                  </span>
                  <h2 className="mt-4 mb-0 bg-gradient-to-b from-white to-white/45 bg-clip-text font-display text-4xl font-extrabold tracking-[-0.02em] text-transparent sm:text-5xl">
                    Learning, in motion
                  </h2>
                  <p className="mt-4 mb-0 max-w-md leading-relaxed text-white/65">
                    Skillder is a living deck of people. Swipe through real members, match on skills
                    that fit each other, and turn a first message into a booked session.
                  </p>
                  <div className="mt-8">
                    {/* Always-dark panel, so pin the button white for contrast. */}
                    <Button
                      asChild
                      size="lg"
                      className="border-white bg-white text-primary-700 hover:bg-white/90"
                    >
                      <Link to={primaryHref}>
                        {primaryLabel}
                        <ArrowRight size={18} aria-hidden />
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="relative min-h-[280px] flex-1 md:min-h-0">
                  <SplineScene scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />
                </div>
              </div>
            </Card>
          </ScrollReveal>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border bg-surface py-20">
        <div className="container-page">
          <ScrollReveal>
            <SectionHeading
              kicker="What you get"
              title="Everything you need to trade a skill"
              subtitle="From the first swipe to the final review, Skillder carries the whole exchange."
            />
          </ScrollReveal>
          <ScrollReveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
            {FEATURES.map(({ icon: Icon, title, body, colors }) => (
              // Wrapper carries the glow: it must NOT clip, while the Card
              // inside still needs overflow-hidden for its gradient.
              <div key={title} className="relative h-full rounded-lg">
                <GlowingEffect
                  spread={40}
                  glow
                  proximity={64}
                  inactiveZone={0.01}
                  borderWidth={2}
                />
                <Card className="relative h-full overflow-hidden p-6">
                  <AnimatedGradient colors={colors} speed={0.05} blur="medium" />
                  <div className="relative z-10 backdrop-blur-sm">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-soft text-primary-600">
                      <Icon size={20} aria-hidden />
                    </span>
                    <h3 className="mt-4 mb-2 text-lg font-bold text-ink">{title}</h3>
                    <p className="m-0 text-sm leading-relaxed text-muted">{body}</p>
                  </div>
                </Card>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20">
        <div className="container-page">
          <ScrollReveal>
            <SectionHeading
              kicker="How it works"
              title="Four steps to your first trade"
              subtitle="No lessons to buy, no credits to earn. You teach what you know and learn what you want in return."
            />
          </ScrollReveal>
          <ScrollReveal className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative h-full rounded-lg">
                <GlowingEffect
                  spread={40}
                  glow
                  proximity={64}
                  inactiveZone={0.01}
                  borderWidth={2}
                />
                <Card className="relative h-full overflow-hidden p-6">
                  <AnimatedGradient colors={step.colors} speed={0.05} blur="medium" />
                  <div className="relative z-10 backdrop-blur-sm">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-primary font-display text-base font-bold text-white shadow-glow">
                      {i + 1}
                    </span>
                    <h3 className="mt-4 mb-2 text-base font-bold text-ink">{step.title}</h3>
                    <p className="m-0 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                </Card>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Premium */}
      <section id="premium" className="border-t border-border bg-surface py-20">
        <div className="container-page">
          <Card className="relative overflow-hidden p-0">
            <AnimatedGradient
              colors={['#6E45F2', '#B65EE3', '#FB5E40']}
              speed={0.05}
              blur="medium"
            />
            <div className="relative z-10 grid lg:grid-cols-2 backdrop-blur-sm">
              <div className="p-8 sm:p-10">
                <span className="inline-flex items-center gap-2 rounded-pill bg-gradient-primary px-3.5 py-1 text-xs font-bold tracking-[0.06em] text-white uppercase">
                  <Crown size={13} aria-hidden />
                  Premium
                </span>
                <h2 className="mt-4 mb-2 font-display text-3xl font-extrabold tracking-[-0.02em] text-ink">
                  Go further, faster
                </h2>
                <p className="m-0 mb-6 text-muted">
                  Skillder is free forever. Upgrade when you want more reach and more control over
                  who you meet.
                </p>
                <ul className="m-0 mb-8 flex list-none flex-col gap-3 p-0">
                  {PREMIUM_PERKS.map((perk) => (
                    <li key={perk} className="flex items-start gap-3 text-sm text-ink-2">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-bg text-success-fg">
                        <Check size={13} aria-hidden />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
                <Button asChild size="lg">
                  <Link to={isAuthenticated ? '/app/premium' : '/auth'}>
                    <Crown size={18} aria-hidden />
                    Go Premium
                  </Link>
                </Button>
              </div>
              <div className="flex items-center justify-center bg-gradient-soft/50 p-8 sm:p-10 backdrop-blur-md">
                <div className="flex flex-col items-center gap-4 text-center">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
                    <Zap size={30} aria-hidden />
                  </span>
                  <p className="m-0 font-display text-5xl font-extrabold text-ink">Unlimited</p>
                  <p className="m-0 max-w-[240px] text-sm text-muted">
                    Swipe as much as you like and never miss someone who already liked you.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-primary px-6 py-14 text-center shadow-glow-strong">
            <AnimatedGradient
              colors={['#EC4899', '#F472B6', '#3B82F6']}
              speed={0.05}
              blur="medium"
            />
            <div className="relative z-10 backdrop-blur-sm">
              <h2 className="m-0 font-display text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl">
                Ready to trade your first skill?
              </h2>
              <p className="mx-auto mt-3 mb-8 max-w-xl text-base text-white/85">
                Join a community that learns from each other. It takes two minutes to set up your
                profile.
              </p>
              <Button
                asChild
                size="lg"
                className="border-white bg-white text-primary-700 hover:bg-white/90"
              >
                <Link to={primaryHref}>
                  {primaryLabel}
                  <ArrowRight size={18} aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
          <Logo size={28} />
          <p className="m-0 text-sm text-muted">Swipe. Match. Trade skills.</p>
          <nav className="flex items-center gap-5 text-sm text-muted">
            <a href="#features" className="transition-colors hover:text-ink">
              Features
            </a>
            <a href="#how" className="transition-colors hover:text-ink">
              How it works
            </a>
            <Link to="/browse" className="transition-colors hover:text-ink">
              Browse
            </Link>
          </nav>
        </div>
        <div className="container-page pb-8">
          <p className="m-0 text-center text-xs text-muted">
            © {new Date().getFullYear()} Skillder. A peer to peer skill exchange.
          </p>
        </div>
      </footer>
    </div>
  );
};

export { HomePage };
