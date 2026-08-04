import { Check, Crown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { AnimatedGradient } from '@/components/animated-gradient';
import { AppHeader } from '@/components/app-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShaderAnimation } from '@/components/ui/shader-lines';
import { Skeleton } from '@/components/ui/skeleton';
import { getApiError } from '@/lib/api';
import { useCancelSubscription, useSubscribe, useSubscription } from './api';
import { PaymentModal } from './payment-modal';

const renewalLabel = (iso: string | null): string | null =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

const APP_TIERS = [
  {
    id: 'free',
    name: 'Skillder Free',
    badge: 'Standard',
    price: '$0',
    period: 'free forever',
    color: 'border-white/10 bg-black/40 text-slate-300',
    perks: [
      'Unlimited Local Discover Swipes',
      'Basic Compatibility Matching Score',
      'Standard Messaging Queue',
    ],
  },
  {
    id: 'gold',
    name: 'Skillder Gold',
    badge: 'Most Popular',
    price: '$12',
    period: '/ month',
    color:
      'border-amber-500/40 bg-gradient-to-b from-amber-500/20 to-amber-950/40 text-amber-300 shadow-amber-500/20',
    perks: [
      '5x Super Likes every 48 hours',
      '1x Free Monthly Profile Boost',
      'Global Location Switcher',
      'See Who Already Liked You',
      'Advanced Category Filters',
    ],
  },
  {
    id: 'platinum',
    name: 'Skillder Platinum',
    badge: 'Ultimate Power',
    price: '$24',
    period: '/ month',
    color:
      'border-violet-500/40 bg-gradient-to-b from-violet-500/20 to-purple-950/40 text-violet-300 shadow-violet-500/20',
    perks: [
      'Priority Direct Message Previews',
      'Unlimited Deck Boosts',
      'Verified Blue Checkmark Badge',
      'Custom AI Match Digest & Analytics',
      '24/7 Priority Support Guarantee',
    ],
  },
];

const PremiumPage = () => {
  const { data: subscription, isPending } = useSubscription();
  const subscribe = useSubscribe();
  const cancel = useCancelSubscription();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<'gold' | 'platinum'>('gold');

  const isPremium = subscription?.isPremium ?? false;
  const busy = subscribe.isPending || cancel.isPending;
  const error = subscribe.error ?? cancel.error;

  const pay = (): void => {
    subscribe.mutate(undefined, { onSuccess: () => setCheckoutOpen(false) });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas">
      <ShaderAnimation />
      <AnimatedGradient colors={['#6E45F2', '#B65EE3', '#FB5E40']} speed={0.04} blur="heavy" />
      <AppHeader />

      <main className="container-page page-in relative z-10 pt-10 pb-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex flex-col items-center gap-3 text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
              <Crown size={32} aria-hidden />
            </span>
            <h1 className="m-0 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Skillder Subscriptions
            </h1>
            <p className="m-0 max-w-lg text-sm leading-relaxed text-muted">
              Choose the membership tier that fits your learning pace. Upgrade, downgrade, or cancel
              anytime.
            </p>
          </div>

          {isPending ? (
            <div className="grid gap-6 md:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-96 rounded-2xl" />
              ))}
            </div>
          ) : (
            <>
              {/* 3 Tiers Grid */}
              <div className="grid gap-6 md:grid-cols-3">
                {APP_TIERS.map((tier) => {
                  const isSelected = selectedTier === tier.id;

                  return (
                    <Card
                      key={tier.id}
                      onClick={() =>
                        tier.id !== 'free' && setSelectedTier(tier.id as 'gold' | 'platinum')
                      }
                      className={`group/tier relative overflow-hidden flex flex-col justify-between p-6 backdrop-blur-xl border transition-all duration-300 hover:-translate-y-2 hover:scale-[1.025] hover:shadow-glow cursor-pointer ${
                        tier.color
                      } ${isSelected ? 'ring-2 ring-primary-500 scale-[1.02]' : 'hover:border-white/30'}`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white uppercase tracking-wider">
                            {tier.name}
                          </span>
                          <Badge className="bg-black/40 text-[10px] text-white border border-white/10 uppercase">
                            {tier.badge}
                          </Badge>
                        </div>

                        {/* Interactive price button box */}
                        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 transition-all duration-300 group-hover/tier:border-white/30 group-hover/tier:bg-black/60">
                          <div className="flex items-baseline gap-1 group/price">
                            <span className="price-shine font-display text-3xl font-extrabold text-white">
                              {tier.price}
                            </span>
                            <span className="text-xs text-muted">{tier.period}</span>
                          </div>
                          <Badge className="bg-white/10 text-[10px] text-white border border-white/20 uppercase">
                            {tier.id === 'free' ? 'Basic' : 'Priority'}
                          </Badge>
                        </div>

                        <ul className="mt-6 flex flex-col gap-2.5 p-0 list-none text-xs text-slate-200">
                          {tier.perks.map((perk) => (
                            <li key={perk} className="flex items-start gap-2">
                              <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                              <span className="leading-snug">{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-8">
                        {tier.id === 'free' ? (
                          <Button variant="secondary" className="w-full text-xs font-bold" disabled>
                            Default Plan
                          </Button>
                        ) : isPremium ? (
                          <Button
                            variant="secondary"
                            className="w-full text-xs font-bold"
                            disabled={busy}
                            onClick={() => cancel.mutate()}
                          >
                            {cancel.isPending ? 'Canceling...' : 'Cancel Subscription'}
                          </Button>
                        ) : (
                          <Button
                            size="lg"
                            className="w-full bg-gradient-primary text-white font-bold shadow-glow text-xs"
                            disabled={busy}
                            onClick={() => {
                              setSelectedTier(tier.id as 'gold' | 'platinum');
                              setCheckoutOpen(true);
                            }}
                          >
                            <Crown size={15} />
                            Upgrade to {tier.name}
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>

              {error && (
                <p role="alert" className="mt-6 text-center text-sm font-semibold text-red-400">
                  {getApiError(error).message}
                </p>
              )}

              {isPremium && (
                <div className="mt-6 mx-auto max-w-md flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                  <Sparkles size={16} />
                  <span>
                    You're actively subscribed to Premium
                    {renewalLabel(subscription?.currentPeriodEnd ?? null) && (
                      <> · renews {renewalLabel(subscription?.currentPeriodEnd ?? null)}</>
                    )}
                  </span>
                </div>
              )}
            </>
          )}

          <p className="mt-8 text-center text-xs text-muted">
            Payments are simulated for this demo — no real card is charged.
          </p>
        </div>
      </main>

      <PaymentModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onPay={pay}
        paying={subscribe.isPending}
        error={subscribe.error ? getApiError(subscribe.error).message : null}
      />
    </div>
  );
};

export { PremiumPage };
