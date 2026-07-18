import { PREMIUM_FEATURES, PREMIUM_MONTHLY_PRICE } from '@skillder/shared';
import { Check, Crown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { AppHeader } from '@/components/app-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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

const PremiumPage = () => {
  const { data: subscription, isPending } = useSubscription();
  const subscribe = useSubscribe();
  const cancel = useCancelSubscription();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const isPremium = subscription?.isPremium ?? false;
  const busy = subscribe.isPending || cancel.isPending;
  const error = subscribe.error ?? cancel.error;

  // The card modal simulates authorisation, then runs the real subscribe; the
  // subscription only activates once "payment" clears.
  const pay = (): void => {
    subscribe.mutate(undefined, { onSuccess: () => setCheckoutOpen(false) });
  };

  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader />

      <main className="container-page page-in pt-10 pb-20">
        <div className="mx-auto max-w-[520px]">
          <div className="mb-6 flex flex-col items-center gap-2 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
              <Crown size={26} aria-hidden />
            </span>
            <h1 className="m-0 text-[30px] font-extrabold tracking-[-0.025em] text-ink">
              Skillder Premium
            </h1>
            <p className="m-0 max-w-[380px] text-muted">
              Trade faster and never miss a match. Cancel anytime.
            </p>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="flex items-baseline justify-center gap-1 border-b border-border bg-gradient-soft py-6">
              <span className="font-display text-[44px] leading-none font-extrabold text-ink">
                ${PREMIUM_MONTHLY_PRICE}
              </span>
              <span className="text-muted">/ month</span>
            </div>

            <div className="p-6">
              {isPending ? (
                <Skeleton className="h-40 w-full rounded-lg" />
              ) : (
                <>
                  <ul className="m-0 mb-6 flex list-none flex-col gap-3 p-0">
                    {PREMIUM_FEATURES.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-ink">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-bg text-success-fg">
                          <Check size={14} strokeWidth={3} aria-hidden />
                        </span>
                        <span className="text-[15px] font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {error && (
                    <p role="alert" className="mb-4 text-sm font-medium text-error-fg">
                      {getApiError(error).message}
                    </p>
                  )}

                  {isPremium ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2 rounded-xl border border-primary-100 bg-primary-50 px-4 py-3 text-sm text-primary-700">
                        <Sparkles size={16} aria-hidden />
                        <span>
                          You're on Premium
                          {renewalLabel(subscription?.currentPeriodEnd ?? null) && (
                            <> · renews {renewalLabel(subscription?.currentPeriodEnd ?? null)}</>
                          )}
                        </span>
                      </div>
                      <Button
                        variant="secondary"
                        className="w-full"
                        disabled={busy}
                        onClick={() => cancel.mutate()}
                      >
                        {cancel.isPending ? 'Canceling…' : 'Cancel subscription'}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="lg"
                      className="w-full"
                      disabled={busy}
                      onClick={() => setCheckoutOpen(true)}
                    >
                      <Crown size={16} aria-hidden />
                      Go Premium
                    </Button>
                  )}

                  {subscription?.status === 'canceled' && !isPremium && (
                    <p className="mt-3 mb-0 text-center text-xs text-muted">
                      Your Premium has ended. Resubscribe anytime to pick up where you left off.
                    </p>
                  )}
                </>
              )}
            </div>
          </Card>

          <p className="mt-4 text-center text-xs text-muted">
            Payments are simulated for this demo — no card is charged.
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
