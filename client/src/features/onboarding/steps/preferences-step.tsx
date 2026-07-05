import {
  AVAILABILITY_SLOTS,
  SESSION_FORMATS,
  type AvailabilitySlot,
  type SessionFormat,
  type UserProfile,
} from '@skillder/shared';
import { useMutation } from '@tanstack/react-query';
import { Check, CircleAlert, PartyPopper } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { getApiError } from '@/lib/api';
import { cn } from '@/lib/utils';
import { completeOnboarding, updateProfile } from '@/features/profile/api';

const SLOT_LABELS: Record<AvailabilitySlot, string> = {
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  mornings: 'Mornings',
  afternoons: 'Afternoons',
  evenings: 'Evenings',
};

interface PreferencesStepProps {
  profile: UserProfile;
  onFinished: (profile: UserProfile) => void;
}

const PreferencesStep = ({ profile, onFinished }: PreferencesStepProps) => {
  const [format, setFormat] = useState<SessionFormat>(profile.preferences.format);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(
    profile.preferences.availability,
  );

  const mutation = useMutation({
    // Save preferences, then flip the onboarding flag — one click, two calls.
    mutationFn: async () => {
      await updateProfile({ preferences: { format, availability } });
      return completeOnboarding();
    },
    onSuccess: onFinished,
  });

  const toggleSlot = (slot: AvailabilitySlot): void => {
    setAvailability((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-2.5 text-[13px] font-semibold text-ink">How do you like to meet?</div>
        <Segmented
          aria-label="Session format"
          options={SESSION_FORMATS.map((f) => ({ value: f, label: f }))}
          value={format}
          onChange={setFormat}
        />
      </div>

      <div>
        <div className="mb-2.5 text-[13px] font-semibold text-ink">When are you usually free?</div>
        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_SLOTS.map((slot) => {
            const active = availability.includes(slot);
            return (
              <button
                key={slot}
                type="button"
                role="checkbox"
                aria-checked={active}
                onClick={() => toggleSlot(slot)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-pill border px-4 py-2.5 font-display text-[13px] font-semibold transition-all duration-150',
                  active
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-border-strong bg-surface text-muted hover:border-ink hover:text-ink',
                )}
              >
                {active && <Check size={13} strokeWidth={3} aria-hidden />}
                {SLOT_LABELS[slot]}
              </button>
            );
          })}
        </div>
      </div>

      {mutation.isError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-md bg-error-bg px-3.5 py-3 text-sm font-medium text-error-fg"
        >
          <CircleAlert size={16} aria-hidden className="shrink-0" />
          {getApiError(mutation.error).message}
        </div>
      )}

      <Button
        size="lg"
        onClick={() => mutation.mutate()}
        disabled={availability.length === 0 || mutation.isPending}
      >
        {mutation.isPending ? 'Finishing…' : 'Finish — take me in'}
        <PartyPopper size={16} aria-hidden />
      </Button>
    </div>
  );
};

export { PreferencesStep };
