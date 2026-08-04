import { ArrowRight, Check, Crown, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { PublicNavbar } from '@/components/public-navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollReveal } from '@/components/ui/gsap';
import { ShaderAnimation } from '@/components/ui/shader-lines';
import { useAuthStore } from '@/stores/auth-store';
import { TIERS } from './tiers';

const FAQ = [
  {
    q: 'Can I change tier later?',
    a: 'Yes. Upgrades apply immediately and downgrades take effect at the end of the period you have already paid for.',
  },
  {
    q: 'What happens if I cancel?',
    a: 'You keep the paid benefits until the end of the current period, then the account returns to Free. Nothing is deleted, and your matches, messages and reviews all stay.',
  },
  {
    q: 'Do I have to pay to trade skills?',
    a: 'No. Swiping, matching, chatting, scheduling and reviewing are all free forever. The paid tiers only add reach and speed.',
  },
];

export const SubscriptionPage = () => {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');
  // Signed out visitors have to authenticate before they can pay for anything.
  const upgradeHref = isAuthenticated ? '/app/premium' : '/auth';

  return (
    <div className="min-h-screen bg-canvas">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border py-16">
        <ShaderAnimation />
        <AnimatedGradient colors={['#6E45F2', '#B65EE3', '#FB5E40']} speed={0.04} blur="heavy" />
        <div className="container-page relative z-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-1.5 text-sm font-bold text-black dark:text-white shadow-sm">
            <Crown size={15} className="text-amber-500" aria-hidden />
            Membership Tiers
          </span>
          <h1 className="mx-auto mt-5 mb-0 max-w-[16ch] font-display text-4xl leading-[1.1] font-black text-black dark:text-white sm:text-5xl">
            Choose the tier that fits your learning goals
          </h1>
          <p className="mx-auto mt-4 mb-0 max-w-xl text-lg font-semibold leading-relaxed text-black/90 dark:text-white/90">
            Skillder is free forever. Upgrade to unlock expanded reach, instant profile boosts, and
            priority matchmaking.
          </p>
        </div>
      </section>

      {/* The three tiers */}
      <section className="relative overflow-hidden border-b border-border bg-surface py-16">
        <ShaderAnimation />
        <AnimatedGradient colors={['#6E45F2', '#34D7A8', '#B65EE3']} speed={0.04} blur="heavy" />
        <div className="container-page relative z-10">
          <ScrollReveal className="grid items-start gap-6 lg:grid-cols-3" stagger={0.1}>
            {TIERS.map((tier) => (
              <Card
                key={tier.id}
                className={
                  tier.featured
                    ? 'group/tier relative flex h-full flex-col justify-between rounded-2xl border-2 border-primary-500/70 bg-gradient-to-b from-primary-500/10 via-surface/90 to-surface p-7 shadow-glow transition-all duration-300 hover:-translate-y-2.5 hover:scale-[1.025] hover:border-primary-400 hover:shadow-glow-strong cursor-pointer'
                    : 'group/tier relative flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-surface/80 p-7 shadow-md backdrop-blur-xl transition-all duration-300 hover:-translate-y-2.5 hover:scale-[1.025] hover:border-primary-500/50 hover:bg-surface hover:shadow-glow cursor-pointer dark:border-border-strong dark:bg-surface/40'
                }
              >
                {tier.featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-primary text-white shadow-glow px-3 py-1 font-bold text-xs uppercase tracking-wider">
                      <Sparkles size={12} className="mr-1 inline" aria-hidden />
                      {tier.badge}
                    </Badge>
                  </span>
                )}

                <div>
                  <h2 className="m-0 font-display text-2xl font-extrabold text-ink">{tier.name}</h2>
                  <p className="mt-1.5 mb-0 text-sm text-muted">{tier.tagline}</p>

                  {/* Stylized price button box inside card */}
                  <div className="mt-5 flex items-center justify-between rounded-xl border border-border/60 bg-surface-2/60 px-4 py-3 transition-all duration-300 group-hover/tier:border-primary-500/40 group-hover/tier:bg-primary-500/5 dark:border-white/10 dark:bg-black/30">
                    <div className="flex items-baseline gap-1.5 group/price cursor-pointer">
                      <span className="price-shine font-display text-4xl font-black">
                        {tier.price}
                      </span>
                      <span className="text-sm font-semibold text-muted">{tier.period}</span>
                    </div>
                    <Badge className="bg-primary-500/10 text-primary-600 border border-primary-500/20 text-[10px] uppercase font-bold tracking-wider dark:bg-primary-400/20 dark:text-primary-300">
                      {tier.id === 'free' ? 'Standard' : 'Accelerated'}
                    </Badge>
                  </div>

                  {/* Match velocity meter */}
                  <div className="mt-5">
                    <div className="mb-1.5 flex justify-between text-[11px] font-bold text-muted">
                      <span>Match velocity</span>
                      <span className="text-primary-600 dark:text-primary-400 font-extrabold">
                        {tier.matchScore}%
                      </span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-surface-2"
                      role="img"
                      aria-label={`Match velocity ${tier.matchScore} percent`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${tier.barColor}`}
                        style={{ width: `${tier.matchScore}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    asChild
                    variant={tier.featured ? 'primary' : 'secondary'}
                    className="mt-6 w-full shadow-md transition-transform duration-200 group-hover/tier:scale-[1.01]"
                  >
                    <Link to={tier.id === 'free' ? '/auth' : upgradeHref}>
                      {tier.id === 'free' ? 'Start for free' : `Choose ${tier.name.split(' ')[1]}`}
                      <ArrowRight size={16} aria-hidden />
                    </Link>
                  </Button>

                  <ul className="mt-7 mb-0 flex list-none flex-col gap-4 p-0">
                    {tier.features.map((f) => (
                      <li key={f.title} className="flex gap-2.5">
                        <Check size={16} className="mt-0.5 shrink-0 text-success" aria-hidden />
                        <div>
                          <p className="m-0 text-sm font-bold text-ink">{f.title}</p>
                          <p className="mt-0.5 mb-0 text-sm leading-relaxed text-ink-2 dark:text-muted">
                            {f.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* At a glance */}
      <section className="border-b border-border py-16">
        <div className="container-page">
          <ScrollReveal>
            <h2 className="m-0 text-center font-display text-3xl font-extrabold tracking-[-0.02em] text-ink">
              At a glance
            </h2>
            <p className="mx-auto mt-3 mb-10 max-w-xl text-center text-lg leading-relaxed text-muted">
              The limits that actually differ between tiers.
            </p>
          </ScrollReveal>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <caption className="sr-only">Comparison of Skillder membership tiers</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-4 text-sm font-bold text-muted">
                    &nbsp;
                  </th>
                  {TIERS.map((t) => (
                    <th key={t.id} scope="col" className="py-3 pr-4 text-sm font-bold text-ink">
                      {t.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(TIERS[0]?.limits ?? []).map((row, i) => (
                  <tr key={row.label} className="border-b border-border">
                    <th scope="row" className="py-3 pr-4 text-sm font-semibold text-ink">
                      {row.label}
                    </th>
                    {TIERS.map((t) => (
                      <td key={t.id} className="py-3 pr-4 text-sm text-ink-2 dark:text-muted">
                        {t.limits[i]?.value ?? 'Not included'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-8 mb-0 flex items-center justify-center gap-2 text-sm text-muted">
            <ShieldCheck size={16} className="text-success" aria-hidden />
            Every tier includes double blind matching privacy and verified support.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-surface py-16">
        <div className="container-page">
          <ScrollReveal>
            <h2 className="m-0 text-center font-display text-3xl font-extrabold tracking-[-0.02em] text-ink">
              Questions
            </h2>
          </ScrollReveal>
          <ScrollReveal
            className="mx-auto mt-10 grid max-w-[880px] gap-5 sm:grid-cols-3"
            stagger={0.08}
          >
            {FAQ.map((item) => (
              <Card key={item.q} className="h-full p-6">
                <h3 className="m-0 text-base font-bold text-ink">{item.q}</h3>
                <p className="mt-2 mb-0 text-sm leading-relaxed text-ink-2 dark:text-muted">
                  {item.a}
                </p>
              </Card>
            ))}
          </ScrollReveal>

          <div className="mt-12 text-center">
            <Button asChild size="lg">
              <Link to={upgradeHref}>
                {isAuthenticated ? 'Manage your membership' : 'Create your free account'}
                <ArrowRight size={18} aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
