import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  CheckCircle2,
  ExternalLink,
  Heart,
  type LucideIcon,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';

const LinkedInIcon = ({ size = 22, className = '' }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const GitHubIcon = ({ size = 22, className = '' }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
  </svg>
);
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { FloatingPaths } from '@/components/ui/background-paths';
import { Logo } from '@/components/logo';
import { SplineScene } from '@/components/spline-scene';
import { Spotlight } from '@/components/spotlight';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GlowingEffect } from '@/components/ui/glowing-effect';
import { ParallaxCard, ScrollReveal } from '@/components/ui/gsap';
import { StarRating } from '@/components/ui/star-rating';
import { MegaHeaderNav } from '@/components/mega-header-menu';
import { useAuthStore } from '@/stores/auth-store';

/* ---------------------------------------------------------------- header --- */

const SiteHeader = ({ ctaLabel, ctaHref }: { ctaLabel: string; ctaHref: string }) => (
  <header className="relative z-40 border-b border-border bg-canvas/80 backdrop-blur-md">
    <div className="container-page flex items-center justify-between py-4">
      <Logo size={34} />
      <div className="hidden md:flex">
        <MegaHeaderNav />
      </div>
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

const HeroPreviewCard = () => (
  <Card className="relative overflow-hidden w-full max-w-[340px] p-6 shadow-2xl backdrop-blur-xl border border-white/10">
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
        <Badge className="ml-auto self-start bg-primary-50 text-primary-700 font-extrabold">
          92%
        </Badge>
      </div>

      <div className="mt-4">
        <p className="m-0 mb-1.5 text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
          Teaches
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['React 19', 'TypeScript', 'UI design'].map((skill) => (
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
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-muted shadow-sm">
          ✕
        </span>
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-info-bg text-info shadow-md">
          <Star size={20} aria-hidden />
        </span>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-primary text-white shadow-glow">
          <Heart size={18} aria-hidden />
        </span>
      </div>
    </div>
  </Card>
);

/* ------------------------------------------------ TINDER POWER-UPS BLOCK --- */

const POWERUPS = [
  {
    icon: Zap,
    title: 'Profile Boost',
    badge: '30 min Priority',
    color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400',
    description:
      'Elevate your profile to top visibility in local discovery decks for 30 minutes to triple your match rate.',
  },
  {
    icon: Star,
    title: 'Super Likes',
    badge: 'Priority Alert',
    color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400',
    description:
      'Send high-priority match notifications highlighting your specific skill offer to stand out.',
  },
  {
    icon: RotateCcw,
    title: 'Swipe Rewind',
    badge: 'Instant Undo',
    color: 'from-pink-500/20 to-violet-500/10 border-pink-500/30 text-pink-400',
    description:
      'Instantly undo accidental passes to restore potential mentor profiles directly to your feed.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Badges',
    badge: 'Credential Check',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    description:
      'Upload credentials and certifications to display verified badges and build instant trust.',
  },
];

const PowerUpsSection = () => (
  <section
    id="powerups"
    className="relative overflow-hidden border-t border-border bg-surface-2 py-20 dark:bg-black/80"
  >
    <AnimatedGradient colors={['#FFB547', '#6E45F2', '#FB5E40']} speed={0.04} blur="heavy" />
    <FloatingPaths position={1} />
    <FloatingPaths position={-1} />
    <div className="container-page relative z-10">
      <ScrollReveal>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-[0.06em] text-amber-400 uppercase shadow-lg shadow-amber-500/10">
            <Zap size={13} />
            Skillder Accelerators
          </span>
          <h2 className="mt-4 mb-0 font-display text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl">
            Accelerate your connections
          </h2>
          <p className="mt-3 mb-0 text-lg leading-relaxed text-muted">
            Specialized tools to expand your reach, highlight your offers, and discover top mentors
            faster.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
        {POWERUPS.map((pu) => {
          const Icon = pu.icon;
          return (
            <ParallaxCard key={pu.title} tiltAmount={10}>
              <Card
                className={`relative h-full overflow-hidden border bg-gradient-to-br p-6 backdrop-blur-xl ${pu.color}`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-black/40 text-white shadow-md">
                    <Icon size={22} />
                  </span>
                  <Badge className="bg-black/5 text-ink border border-black/10 text-[10px] font-extrabold uppercase dark:bg-white/10 dark:text-white dark:border-white/20">
                    {pu.badge}
                  </Badge>
                </div>
                <h3 className="mt-5 mb-2 text-lg font-bold text-ink">{pu.title}</h3>
                <p className="m-0 text-xs leading-relaxed text-ink-2 dark:text-muted">
                  {pu.description}
                </p>
              </Card>
            </ParallaxCard>
          );
        })}
      </ScrollReveal>
    </div>
  </section>
);

/* ------------------------------------------------ SAFETY & TRUST CENTER --- */

const SafetySection = () => (
  <section
    id="safety"
    className="relative overflow-hidden border-t border-border bg-surface-2 py-20 dark:bg-black/80"
  >
    <AnimatedGradient colors={['#34D7A8', '#6E45F2', '#00E5FF']} speed={0.04} blur="heavy" />
    <FloatingPaths position={-1} />
    <div className="container-page relative z-10">
      <ScrollReveal>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold tracking-[0.06em] text-emerald-400 uppercase shadow-lg shadow-emerald-500/10">
            <Shield size={13} />
            Trust & Safety
          </span>
          <h2 className="mt-4 mb-0 font-display text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl">
            Built for verified, safe peer exchanges
          </h2>
          <p className="mt-3 mb-0 text-lg leading-relaxed text-muted">
            Strict privacy controls, identity verification, and authentic peer ratings ensure a safe
            community.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal className="grid gap-6 md:grid-cols-3" stagger={0.08}>
        <Card className="relative overflow-hidden p-6 border border-black/10 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/30">
          <AnimatedGradient colors={['#34D7A8', '#6E45F2']} speed={0.05} blur="medium" />
          <div className="relative z-10 backdrop-blur-sm">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-4">
              <CheckCircle2 size={24} />
            </span>
            <h3 className="text-lg font-bold text-ink">Photo & Credential Verification</h3>
            <p className="mt-2 text-xs text-ink-2 leading-relaxed dark:text-muted">
              Verified members upload documentation or degree certificates to earn trusted blue
              badges.
            </p>
          </div>
        </Card>

        <Card className="relative overflow-hidden p-6 border border-black/10 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/30">
          <AnimatedGradient colors={['#6E45F2', '#FB5E40']} speed={0.05} blur="medium" />
          <div className="relative z-10 backdrop-blur-sm">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-400 border border-violet-500/30 mb-4">
              <ShieldCheck size={24} />
            </span>
            <h3 className="text-lg font-bold text-ink">Mutual Match Privacy</h3>
            <p className="mt-2 text-xs text-ink-2 leading-relaxed dark:text-muted">
              No unsolicited messages. Conversations open exclusively when both members express
              mutual interest.
            </p>
          </div>
        </Card>

        <Card className="relative overflow-hidden p-6 border border-black/10 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/30">
          <AnimatedGradient colors={['#FB5E40', '#34D7A8']} speed={0.05} blur="medium" />
          <div className="relative z-10 backdrop-blur-sm">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 mb-4">
              <Star size={24} />
            </span>
            <h3 className="text-lg font-bold text-ink">Peer-Reviewed Reputation</h3>
            <p className="mt-2 text-xs text-ink-2 leading-relaxed dark:text-muted">
              Reputation ratings are earned solely through completed, verified skill exchange
              sessions.
            </p>
          </div>
        </Card>
      </ScrollReveal>
    </div>
  </section>
);

/* ----------------------------------------------- FEATURES DATA --- */

const FEATURES: {
  icon: LucideIcon;
  title: string;
  body: string;
  colors: string[];
}[] = [
  {
    icon: Zap,
    title: 'Smart Discovery Deck',
    body: 'Explore nearby member profiles algorithmically ranked by skill overlap. Swipe right to offer a swap or send a Super Like.',
    colors: ['#6E45F2', '#8E6BFF', '#B098FF'],
  },
  {
    icon: Heart,
    title: 'Mutual Compatibility',
    body: 'Matches are created only when interest is mutual. Live compatibility scores highlight shared teaching and learning goals.',
    colors: ['#B65EE3', '#FB5E40', '#8E6BFF'],
  },
  {
    icon: MessageCircle,
    title: 'Real-Time Messaging',
    body: 'Coordinate sessions directly through live messaging with typing indicators, read receipts, and online status.',
    colors: ['#6E45F2', '#34D7A8', '#B098FF'],
  },
  {
    icon: CalendarCheck,
    title: 'Structured Scheduling',
    body: 'Propose session times, specify exchange topics, and set automated reminders so both partners stay aligned.',
    colors: ['#8E6BFF', '#B65EE3', '#D1C2FF'],
  },
  {
    icon: Star,
    title: 'Verified Endorsements',
    body: 'Build authentic reputation. Rate completed sessions and endorse specific skills verified during your exchange.',
    colors: ['#FB5E40', '#B65EE3', '#FF8870'],
  },
  {
    icon: ShieldCheck,
    title: 'Credential Verification',
    body: 'Verify your email and upload certifications to earn trusted badges, including Top Rated and Verified Mentor.',
    colors: ['#14B987', '#34D7A8', '#6E45F2'],
  },
];

const STEPS: { title: string; body: string; colors: string[] }[] = [
  {
    title: 'Build Your Profile',
    body: 'Define your location, the skills you can teach, and what you want to learn in return.',
    colors: ['#6E45F2', '#B098FF', '#8E6BFF'],
  },
  {
    title: 'Discover & Match',
    body: 'Browse curated profiles and connect instantly when mutual interest is confirmed.',
    colors: ['#8E6BFF', '#B65EE3', '#D1C2FF'],
  },
  {
    title: 'Schedule & Coordinate',
    body: 'Connect via chat to agree on exchange topics and lock in a convenient session time.',
    colors: ['#B65EE3', '#FB5E40', '#FF8870'],
  },
  {
    title: 'Exchange & Endorse',
    body: 'Complete your session, exchange feedback, and grow your verified reputation score.',
    colors: ['#FB5E40', '#14B987', '#34D7A8'],
  },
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

const RobotExperienceSection = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '50px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-t border-border bg-black/90 py-24 text-white"
    >
      <AnimatedGradient colors={['#6E45F2', '#34D7A8', '#FB5E40']} speed={0.04} blur="heavy" />
      <Spotlight className="opacity-80" size={360} />

      <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col justify-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-pill border border-violet-500/40 bg-violet-500/15 px-4 py-1.5 text-xs font-extrabold tracking-widest text-violet-300 uppercase shadow-lg shadow-violet-500/20">
            <Sparkles size={14} className="text-violet-400" />
            Intelligent AI Skill Matching Engine
          </span>

          <h2 className="mt-5 font-display text-4xl font-black text-white sm:text-5xl leading-[1.15] tracking-tight">
            Smart AI Skill Matching Engine
          </h2>

          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Skillder intelligently pairs you with compatible peer mentors based on mutual skills
            offered, proficiency overlap, location proximity, and verified session reputation
            ratings.
          </p>

          {/* 3 Metric Cards Grid */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="font-display text-2xl font-black text-violet-400">98.4%</div>
              <div className="mt-1 text-[11px] font-bold text-slate-300">Match Accuracy</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Vector compatibility</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="font-display text-2xl font-black text-emerald-400">Instant</div>
              <div className="mt-1 text-[11px] font-bold text-slate-300">Peer Pairing</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Realtime socket queue</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
              <div className="font-display text-2xl font-black text-amber-400">100%</div>
              <div className="mt-1 text-[11px] font-bold text-slate-300">Verified Reputation</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Double blind privacy</div>
            </div>
          </div>

          {/* Feature Badges */}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Badge className="bg-violet-500/20 text-violet-300 border border-violet-500/30 px-3.5 py-1.5 text-xs font-extrabold">
              ⚡ Real-time Skill Compatibility Engine
            </Badge>
            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3.5 py-1.5 text-xs font-extrabold">
              🤖 Intelligent Peer Matching
            </Badge>
            <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3.5 py-1.5 text-xs font-extrabold">
              🎯 Automated Skill Gap Analysis
            </Badge>
          </div>

          {/* CTA Button */}
          <div className="mt-8">
            <Button
              asChild
              size="lg"
              className="bg-gradient-primary text-white shadow-glow px-7 py-3 text-sm font-bold"
            >
              <Link to="/app/discover">
                Try AI Skill Matching
                {/* No ml-2: the button already applies gap-2, and the extra
                    margin knocks the label off centre. */}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative h-[480px] w-full overflow-hidden rounded-3xl border border-white/20 bg-black/60 shadow-2xl backdrop-blur-2xl">
          {isVisible ? (
            <SplineScene
              scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
              className="h-full w-full"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-center p-6 bg-gradient-to-b from-indigo-950/40 to-black/80">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 shadow-lg animate-pulse">
                <Sparkles size={28} />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">
                  Interactive 3D Robot Ready
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Scroll into view to activate 3D animation
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/* ----------------------------------------------------------- about us section --- */

const AboutUsSection = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    void navigator.clipboard.writeText('dipx2019@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="about"
      className="py-20 border-t border-border bg-surface relative overflow-hidden"
    >
      <div className="container-page">
        <ScrollReveal>
          <SectionHeading
            kicker="About Us & Visionary Founder"
            title="Building the World's First True Skill Economy"
            subtitle="Skillder was created to make personal growth, mentorship, and high value skill exchange accessible to everyone—without financial barriers."
          />
        </ScrollReveal>

        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Main Founder Bio Card */}
          <ScrollReveal className="lg:col-span-7">
            <ParallaxCard tiltAmount={6} className="h-full">
              <div className="relative h-full rounded-2xl overflow-hidden border border-black/10 shadow-2xl dark:border-white/15">
                <GlowingEffect
                  spread={40}
                  glow
                  proximity={64}
                  inactiveZone={0.01}
                  borderWidth={2}
                />
                <Card className="relative h-full p-8 border-none bg-white/75 backdrop-blur-xl flex flex-col justify-between dark:bg-black/60">
                  <AnimatedGradient
                    colors={['#6E45F2', '#B65EE3', '#34D7A8']}
                    speed={0.04}
                    blur="heavy"
                  />
                  <div className="relative z-10 backdrop-blur-sm space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-purple-500 font-display text-2xl font-black text-white shadow-lg shadow-indigo-500/40 ring-4 ring-white/10">
                        D
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="m-0 font-display text-2xl font-black text-ink">Dip</h3>
                          <Badge className="bg-indigo-500/15 text-indigo-800 border border-indigo-500/30 text-xs font-bold dark:bg-indigo-500/20 dark:text-indigo-300">
                            Founder & Lead Architect
                          </Badge>
                        </div>
                        <p className="m-0 mt-1 text-sm font-semibold text-ink-2 flex items-center gap-1.5 dark:text-muted">
                          <Sparkles size={14} className="text-amber-400" />
                          Skillder Platform Creator
                        </p>
                      </div>
                    </div>

                    <p className="m-0 text-base leading-relaxed text-ink-2 font-normal">
                      "Skillder was born out of a simple belief: everyone possesses a skill someone
                      else is desperate to learn. Whether it's coding, digital design, music
                      production, or language fluency—financial constraints should never stop people
                      from expanding their knowledge. We built Skillder to connect passionate
                      learners with skilled mentors through reciprocal bartering."
                    </p>

                    <div className="grid grid-cols-3 gap-3 border-t border-black/10 pt-6 text-center dark:border-white/10">
                      <div className="rounded-xl border border-black/10 bg-black/[0.03] p-3 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
                        <div className="font-display text-xl font-black text-indigo-700 dark:text-indigo-400">
                          100%
                        </div>
                        <div className="text-[11px] font-bold text-ink-2 uppercase mt-0.5 dark:text-muted">
                          Peer Barter
                        </div>
                      </div>
                      <div className="rounded-xl border border-black/10 bg-black/[0.03] p-3 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
                        <div className="font-display text-xl font-black text-violet-700 dark:text-violet-400">
                          $0.00
                        </div>
                        <div className="text-[11px] font-bold text-ink-2 uppercase mt-0.5 dark:text-muted">
                          Zero Fees
                        </div>
                      </div>
                      <div className="rounded-xl border border-black/10 bg-black/[0.03] p-3 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
                        <div className="font-display text-xl font-black text-emerald-700 dark:text-emerald-400">
                          Global
                        </div>
                        <div className="text-[11px] font-bold text-ink-2 uppercase mt-0.5 dark:text-muted">
                          Network
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </ParallaxCard>
          </ScrollReveal>

          {/* Contact Details & Links Column */}
          <ScrollReveal className="lg:col-span-5 flex flex-col gap-4">
            {/* Email / Gmail Contact Card */}
            <div className="relative rounded-2xl overflow-hidden border border-black/10 shadow-xl dark:border-white/15">
              <GlowingEffect spread={30} glow proximity={50} inactiveZone={0.01} borderWidth={2} />
              <Card className="relative p-6 border-none bg-white/75 backdrop-blur-xl dark:bg-black/60">
                <AnimatedGradient colors={['#FB5E40', '#6E45F2']} speed={0.05} blur="medium" />
                <div className="relative z-10 backdrop-blur-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-indigo-600 text-white shadow-md">
                      <Mail size={22} />
                    </span>
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-ink-2 dark:text-muted">
                        Direct Email
                      </div>
                      <div className="text-sm font-bold text-ink mt-0.5 select-all">
                        dipx2019@gmail.com
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCopyEmail}
                    className="shrink-0 border border-black/10 bg-black/5 text-ink hover:bg-black/10 text-xs font-bold dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                  >
                    {copied ? 'Copied!' : 'Copy Email'}
                  </Button>
                </div>
              </Card>
            </div>

            {/* LinkedIn Card */}
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="relative rounded-2xl overflow-hidden border border-black/10 shadow-xl dark:border-white/15 group no-underline block"
            >
              <GlowingEffect spread={30} glow proximity={50} inactiveZone={0.01} borderWidth={2} />
              <Card className="relative p-6 border-none bg-white/75 backdrop-blur-xl transition-all group-hover:bg-white/90 dark:bg-black/60 dark:group-hover:bg-black/80">
                <AnimatedGradient colors={['#0077B5', '#6E45F2']} speed={0.05} blur="medium" />
                <div className="relative z-10 backdrop-blur-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
                      <LinkedInIcon size={22} />
                    </span>
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-ink-2 dark:text-muted">
                        LinkedIn Network
                      </div>
                      <div className="text-sm font-bold text-ink mt-0.5 flex items-center gap-1 dark:text-white">
                        Connect on LinkedIn
                        <ExternalLink
                          size={13}
                          className="text-blue-400 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-ink group-hover:bg-blue-600 group-hover:text-white transition-colors dark:bg-white/10 dark:text-white">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Card>
            </a>

            {/* GitHub Card */}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="relative rounded-2xl overflow-hidden border border-black/10 shadow-xl dark:border-white/15 group no-underline block"
            >
              <GlowingEffect spread={30} glow proximity={50} inactiveZone={0.01} borderWidth={2} />
              <Card className="relative p-6 border-none bg-white/75 backdrop-blur-xl transition-all group-hover:bg-white/90 dark:bg-black/60 dark:group-hover:bg-black/80">
                <AnimatedGradient colors={['#24292E', '#B65EE3']} speed={0.05} blur="medium" />
                <div className="relative z-10 backdrop-blur-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-purple-700 text-white shadow-md">
                      <GitHubIcon size={22} />
                    </span>
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-ink-2 dark:text-muted">
                        GitHub Repositories
                      </div>
                      <div className="text-sm font-bold text-ink mt-0.5 flex items-center gap-1 dark:text-white">
                        Explore GitHub Codebase
                        <ExternalLink
                          size={13}
                          className="text-purple-400 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-ink group-hover:bg-purple-600 group-hover:text-white transition-colors dark:bg-white/10 dark:text-white">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Card>
            </a>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------- page --- */

const HomePage = () => {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');
  const isAdmin = user?.role === 'admin';
  const primaryHref = isAuthenticated ? (isAdmin ? '/admin' : '/app') : '/auth';
  const primaryLabel = isAuthenticated
    ? isAdmin
      ? 'Open Admin Cockpit'
      : 'Open your dashboard'
    : 'Get started';

  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader
        ctaLabel={isAuthenticated ? (isAdmin ? 'Admin Cockpit' : 'Dashboard') : 'Log in'}
        ctaHref={primaryHref}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <AnimatedGradient
          colors={['#6E45F2', '#B65EE3', '#FB5E40', '#14B987']}
          speed={0.05}
          blur="medium"
        />
        <FloatingPaths position={1} />
        <FloatingPaths position={-1} />
        <div className="container-page relative z-10 grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="text-center lg:text-left">
            <span className="mb-6 inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-1.5 text-sm font-bold text-black dark:text-white shadow-sm">
              <Sparkles size={15} aria-hidden />
              Peer to peer skill exchange
            </span>
            <h1 className="m-0 font-display text-4xl leading-[1.05] font-black text-black dark:text-white sm:text-6xl">
              Swipe. Match. Trade skills.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg font-semibold leading-relaxed text-black/90 dark:text-white/90 lg:mx-0">
              Find people who teach what you want to learn and learn what you already know. Match,
              chat, and grow together, one skill at a time.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg">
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
              <ParallaxCard key={title} tiltAmount={8}>
                <div className="relative h-full rounded-2xl overflow-hidden border border-black/10 shadow-xl dark:border-white/10">
                  <GlowingEffect
                    spread={40}
                    glow
                    proximity={64}
                    inactiveZone={0.01}
                    borderWidth={2}
                  />
                  <Card className="relative h-full overflow-hidden p-6 border-none bg-white/70 backdrop-blur-xl dark:bg-black/40">
                    <AnimatedGradient colors={colors} speed={0.05} blur="medium" />
                    <div className="relative z-10 backdrop-blur-sm">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black/5 text-primary-600 border border-black/10 shadow-md dark:bg-white/10 dark:text-primary-400 dark:border-white/15">
                        <Icon size={22} aria-hidden />
                      </span>
                      <h3 className="mt-5 mb-2 text-lg font-bold text-ink">{title}</h3>
                      <p className="m-0 text-sm leading-relaxed text-ink-2 dark:text-muted">
                        {body}
                      </p>
                    </div>
                  </Card>
                </div>
              </ParallaxCard>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 3D Robot Interactive Experience Section */}
      <RobotExperienceSection />

      {/* Skillder Power-Ups Section */}
      <PowerUpsSection />

      {/* Safety & Trust Section */}
      <SafetySection />

      {/* How it works */}
      <section id="how" className="py-20 border-t border-border">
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
              <ParallaxCard key={step.title} tiltAmount={8}>
                <div className="relative h-full rounded-2xl overflow-hidden border border-black/10 shadow-xl dark:border-white/10">
                  <GlowingEffect
                    spread={40}
                    glow
                    proximity={64}
                    inactiveZone={0.01}
                    borderWidth={2}
                  />
                  <Card className="relative h-full overflow-hidden p-6 border-none bg-white/70 backdrop-blur-xl dark:bg-black/40">
                    <AnimatedGradient colors={step.colors} speed={0.05} blur="medium" />
                    <div className="relative z-10 backdrop-blur-sm">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-primary font-display text-base font-extrabold text-white shadow-glow">
                        {i + 1}
                      </span>
                      <h3 className="mt-5 mb-2 text-base font-bold text-ink">{step.title}</h3>
                      <p className="m-0 text-sm leading-relaxed text-ink-2 dark:text-muted">
                        {step.body}
                      </p>
                    </div>
                  </Card>
                </div>
              </ParallaxCard>
            ))}
          </ScrollReveal>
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

      {/* About Us & Visionary Founder Section (Bottom) */}
      <AboutUsSection />

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
          <Logo size={28} />
          <p className="m-0 text-sm text-muted">Swipe. Match. Trade skills.</p>
          <nav className="flex items-center gap-5 text-sm text-muted">
            <Link to="/#features" className="no-underline transition-colors hover:text-ink">
              Features
            </Link>
            <Link to="/#passport" className="no-underline transition-colors hover:text-ink">
              Passport
            </Link>
            <Link to="/#powerups" className="no-underline transition-colors hover:text-ink">
              Power-Ups
            </Link>
            <Link to="/#safety" className="no-underline transition-colors hover:text-ink">
              Safety
            </Link>
            <Link to="/#about" className="no-underline transition-colors hover:text-ink">
              About Us
            </Link>
            <Link to="/browse" className="transition-colors hover:text-ink">
              Browse
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-ink">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-ink">
              Terms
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
