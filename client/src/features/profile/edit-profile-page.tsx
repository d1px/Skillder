import {
  AVAILABILITY_SLOTS,
  SESSION_FORMATS,
  updateProfileSchema,
  type AvailabilitySlot,
  type SessionFormat,
  type SkillOffered,
  type UserProfile,
} from '@skillder/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Check, CircleAlert, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { AppHeader } from '@/components/app-header';
import { SkillListEditor } from '@/components/skill-list-editor';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { getApiError } from '@/lib/api';
import { cn } from '@/lib/utils';
import { ME_QUERY_KEY, updateProfile, uploadAvatar, useMe } from './api';

const SLOT_LABELS: Record<AvailabilitySlot, string> = {
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  mornings: 'Mornings',
  afternoons: 'Afternoons',
  evenings: 'Evenings',
};

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className="relative overflow-hidden p-5">
    <AnimatedGradient colors={['#6E45F2', '#B65EE3', '#34D7A8']} speed={0.05} blur="medium" />
    <div className="relative z-10 backdrop-blur-sm">
      <h2 className="mt-0 mb-4 text-xs font-bold tracking-[0.08em] text-muted uppercase">
        {title}
      </h2>
      {children}
    </div>
  </Card>
);

const EditProfileForm = ({ profile }: { profile: UserProfile }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [bio, setBio] = useState(profile.bio);
  const [offered, setOffered] = useState<SkillOffered[]>(profile.skillsOffered);
  const [wanted, setWanted] = useState<SkillOffered[]>(
    profile.skillsWanted.map((s) => ({ ...s, proficiency: 'beginner' as const })),
  );
  const [format, setFormat] = useState<SessionFormat>(profile.preferences.format);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(
    profile.preferences.availability,
  );
  const [formError, setFormError] = useState<string | null>(null);

  const avatarMutation = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (updated) => queryClient.setQueryData(ME_QUERY_KEY, updated),
  });

  const saveMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(ME_QUERY_KEY, updated);
      void navigate('/app/profile');
    },
  });

  const avatar = avatarMutation.data ?? profile;

  const save = (): void => {
    const payload = {
      name,
      bio,
      city,
      skillsOffered: offered,
      skillsWanted: wanted.map(({ name: n, category }) => ({ name: n, category })),
      preferences: { format, availability },
    };
    // Same schema the server validates with, errors surface before the request.
    const parsed = updateProfileSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Check the highlighted fields');
      return;
    }
    setFormError(null);
    saveMutation.mutate(parsed.data);
  };

  const toggleSlot = (slot: AvailabilitySlot): void => {
    setAvailability((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Section title="Photo">
        <div className="flex items-center gap-5">
          <Avatar
            name={avatar.name}
            initials={initialsOf(avatar.name)}
            imageUrl={avatar.avatarUrl}
            size={72}
            ring
          />
          <div className="flex flex-col gap-1.5">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-label="Choose a profile photo"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) avatarMutation.mutate(file);
                e.target.value = '';
              }}
            />
            <Button
              variant="secondary"
              size="sm"
              disabled={avatarMutation.isPending}
              onClick={() => fileRef.current?.click()}
            >
              <Camera size={14} aria-hidden />
              {avatarMutation.isPending ? 'Uploading…' : 'Change photo'}
            </Button>
            {avatarMutation.isError ? (
              <p role="alert" className="m-0 text-[13px] font-medium text-error-fg">
                {getApiError(avatarMutation.error).message}
              </p>
            ) : (
              <p className="m-0 text-xs text-muted">JPEG, PNG or WebP, up to 5MB.</p>
            )}
          </div>
        </div>
      </Section>

      <Section title="Basics">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-ink">Display name</span>
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-ink">City</span>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              maxLength={80}
              placeholder="e.g. London, UK"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="flex items-baseline justify-between text-[13px] font-semibold text-ink">
              Bio
              <span className="text-xs font-normal text-muted">{bio.length}/500</span>
            </span>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="What do you teach, and what are you hoping to learn?"
            />
          </label>
        </div>
      </Section>

      <Section title="Skills you teach">
        <SkillListEditor mode="offered" skills={offered} onChange={setOffered} />
      </Section>

      <Section title="Skills you want">
        <SkillListEditor mode="wanted" skills={wanted} onChange={setWanted} />
      </Section>

      <Section title="Preferences">
        <div className="flex flex-col gap-5">
          <div>
            <div className="mb-2.5 text-[13px] font-semibold text-ink">
              How do you like to meet?
            </div>
            <Segmented
              aria-label="Session format"
              options={SESSION_FORMATS.map((f) => ({ value: f, label: f }))}
              value={format}
              onChange={setFormat}
            />
          </div>
          <div>
            <div className="mb-2.5 text-[13px] font-semibold text-ink">
              When are you usually free?
            </div>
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
        </div>
      </Section>

      {(formError ?? saveMutation.isError) && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-md bg-error-bg px-3.5 py-3 text-sm font-medium text-error-fg"
        >
          <CircleAlert size={16} aria-hidden className="shrink-0" />
          {formError ?? getApiError(saveMutation.error).message}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={() => void navigate('/app/profile')}>
          Cancel
        </Button>
        <Button onClick={save} disabled={saveMutation.isPending}>
          <Save size={15} aria-hidden />
          {saveMutation.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </div>
  );
};

/** Post-onboarding profile editing (route: /app/profile/edit). */
const EditProfilePage = () => {
  const { data: profile, isPending, isError, refetch } = useMe();

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas">
      <AnimatedGradient colors={['#6E45F2', '#B65EE3', '#FB5E40']} speed={0.04} blur="heavy" />
      <AppHeader />

      <main className="container-page page-in relative z-10 mx-auto max-w-[640px] pt-10 pb-20">
        <h1 className="m-0 mb-6 text-[28px] font-extrabold tracking-[-0.025em] text-ink">
          Edit profile
        </h1>

        {isPending ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        ) : isError || !profile ? (
          <Card className="p-8 text-center">
            <p className="mt-0 mb-4 text-muted">Couldn't load your profile.</p>
            <Button variant="secondary" onClick={() => void refetch()}>
              Try again
            </Button>
          </Card>
        ) : (
          // Keyed by id so the form state re-initialises if the user changes.
          <EditProfileForm key={profile.id} profile={profile} />
        )}
      </main>
    </div>
  );
};

export { EditProfilePage };
