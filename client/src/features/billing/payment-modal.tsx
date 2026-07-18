import { PREMIUM_MONTHLY_PRICE } from '@skillder/shared';
import { CircleAlert, CreditCard, Loader2, Lock } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';

/**
 * Simulated card checkout. This is a MOCK for the demo — no real payment is
 * processed and no card data ever leaves the browser. Validation mirrors a
 * real gateway (Luhn, future expiry, CVC length) so the flow feels genuine.
 *
 * Real Stripe drop-in point: replace this <form> with Stripe Elements — the
 * server already swaps its MockPaymentProvider for a StripePaymentProvider
 * when STRIPE_SECRET_KEY is set (see server/src/services/payment/provider.ts),
 * so only this component changes.
 */

/** Luhn checksum — the same mod-10 check every real card network runs. */
const luhnValid = (digits: string): boolean => {
  let sum = 0;
  let even = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = digits.charCodeAt(i) - 48;
    if (even) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    even = !even;
  }
  return digits.length >= 13 && sum % 10 === 0;
};

const groupCardNumber = (raw: string): string =>
  raw
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();

const formatExpiry = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const expiryInFuture = (value: string): boolean => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const end = new Date(year, month, 1); // first day of the month AFTER expiry
  return end > new Date();
};

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  /** Runs after the simulated authorisation clears — trigger the real subscribe. */
  onPay: () => void;
  /** The subscribe mutation is in flight (keeps the button busy after auth). */
  paying: boolean;
  error: string | null;
}

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <span className="mt-1 flex items-center gap-1 text-[13px] font-medium text-error-fg">
      <CircleAlert size={13} aria-hidden />
      {message}
    </span>
  ) : null;

const PaymentModal = ({ open, onClose, onPay, paying, error }: PaymentModalProps) => {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [authorising, setAuthorising] = useState(false);

  const busy = authorising || paying;

  const reset = (): void => {
    setName('');
    setNumber('');
    setExpiry('');
    setCvc('');
    setErrors({});
    setAuthorising(false);
  };

  const close = (): void => {
    if (busy) return;
    reset();
    onClose();
  };

  const submit = (): void => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Enter the name on the card';
    const digits = number.replace(/\D/g, '');
    if (!luhnValid(digits)) next.number = 'Enter a valid card number';
    if (!expiryInFuture(expiry)) next.expiry = 'Enter a valid future date';
    if (!/^\d{3}$/.test(cvc)) next.cvc = 'CVC must be 3 digits';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // Simulate gateway authorisation, then run the real subscription.
    setAuthorising(true);
    window.setTimeout(() => {
      setAuthorising(false);
      onPay();
    }, 2400);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Upgrade to Premium"
      subtitle={`$${PREMIUM_MONTHLY_PRICE}/month · cancel anytime`}
    >
      <div className="flex flex-col gap-4">
        <label className="flex flex-col">
          <span className="mb-1.5 text-[13px] font-semibold text-ink">Cardholder name</span>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Appleseed"
            autoComplete="cc-name"
            disabled={busy}
          />
          <FieldError message={errors.name} />
        </label>

        <label className="flex flex-col">
          <span className="mb-1.5 text-[13px] font-semibold text-ink">Card number</span>
          <div className="relative">
            <Input
              value={number}
              onChange={(e) => setNumber(groupCardNumber(e.target.value))}
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              autoComplete="cc-number"
              className="pl-10"
              disabled={busy}
            />
            <CreditCard
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden
            />
          </div>
          <FieldError message={errors.number} />
        </label>

        <div className="flex gap-3">
          <label className="flex flex-1 flex-col">
            <span className="mb-1.5 text-[13px] font-semibold text-ink">Expiry</span>
            <Input
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              inputMode="numeric"
              placeholder="MM/YY"
              autoComplete="cc-exp"
              disabled={busy}
            />
            <FieldError message={errors.expiry} />
          </label>
          <label className="flex flex-1 flex-col">
            <span className="mb-1.5 text-[13px] font-semibold text-ink">CVC</span>
            <Input
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
              inputMode="numeric"
              placeholder="123"
              autoComplete="cc-csc"
              disabled={busy}
            />
            <FieldError message={errors.cvc} />
          </label>
        </div>

        {error && (
          <p role="alert" className="m-0 text-sm font-medium text-error-fg">
            {error}
          </p>
        )}

        <Button size="lg" className="mt-1 w-full" disabled={busy} onClick={submit}>
          {authorising ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden />
              Authorising…
            </>
          ) : paying ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden />
              Completing…
            </>
          ) : (
            <>
              <Lock size={15} aria-hidden />
              Pay ${PREMIUM_MONTHLY_PRICE} & upgrade
            </>
          )}
        </Button>

        <p className="m-0 flex items-center justify-center gap-1.5 text-xs text-muted">
          <Lock size={11} aria-hidden />
          Simulated checkout — no real card is charged. Try 4242 4242 4242 4242.
        </p>
      </div>
    </Modal>
  );
};

export { PaymentModal };
