import { useMutation } from '@tanstack/react-query';
import { Award, BadgeCheck, Check, Crown, MailCheck, MapPin, Pencil, Target } from 'lucide-react';
import { Link } from 'react-router';
import { AppHeader } from '@/components/app-header';
import { Avatar } from '@/components/ui/avatar';
import { Badge, CategoryBadge, FormatBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GlowingEffect } from '@/components/ui/glowing-effect';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyCertificates } from '@/features/certificates/api';
import { useMe } from '@/features/profile/api';
import { api, getApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const SectionCard = ({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  // The glow lives on a non-clipping wrapper so it is not cut off at the edge.
  <div className={cn('relative h-full rounded-lg', className)}>
    <GlowingEffect spread={36} glow proximity={56} inactiveZone={0.05} borderWidth={2} />
    <Card className="relative h-full p-5">
      <h2 className="mb-3.5 text-xs font-bold tracking-[0.08em] text-muted uppercase">{title}</h2>
      {children}
    </Card>
  </div>
);

/** Nudge card shown until the email address is confirmed. */
const VerifyEmailCard = () => {
  const send = useMutation({
    mutationFn: async (): Promise<void> => {
      await api.post('/auth/verify-email/request');
    },
  });

  return (
    <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 border-primary-200 bg-primary-50 p-5 dark:border-primary-200 dark:bg-primary-50">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary-600">
          <MailCheck size={18} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold text-ink">Verify your email</p>
          <p className="m-0 text-xs text-muted">
            {send.isSuccess
              ? 'Link sent. Open your inbox and follow it to earn the badge.'
              : send.isError
                ? getApiError(send.error).message
                : 'Confirm your address and earn the Verified badge on your profile.'}
          </p>
        </div>
      </div>
      <Button size="sm" disabled={send.isPending || send.isSuccess} onClick={() => send.mutate()}>
        {send.isPending ? 'Sending…' : send.isSuccess ? 'Sent' : 'Send the link'}
      </Button>
    </Card>
  );
};

const formatCertDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

/** Diplomas earned from completed skill exchanges. Hidden until you have one. */
const EarnedCertificates = () => {
  const { data: certificates } = useMyCertificates();
  if (!certificates || certificates.length === 0) return null;

  return (
    <div className="mt-4">
      <SectionCard title="Certificates earned">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert) => (
            <Link
              key={cert.id}
              to={`/app/certificates/${cert.id}`}
              className="flex items-center gap-3 rounded-[10px] border border-border bg-surface px-3.5 py-3 no-underline transition-colors hover:border-primary-300"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-soft text-primary-600">
                <Award size={18} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink">{cert.skill}</span>
                <span className="block truncate text-xs text-muted">
                  with {cert.mentorName} · {formatCertDate(cert.completedAt)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

/** The user's own profile view inside the app shell (route: /app/profile). */
const DashboardPage = () => {
  const { data: profile, isPending, isError, refetch } = useMe();

  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader />

      <main className="container-page page-in pt-10 pb-20">
        {isPending ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-9 w-64" />
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-48 w-full rounded-lg" />
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
          </div>
        ) : isError || !profile ? (
          <Card className="mx-auto max-w-[420px] p-8 text-center">
            <p className="mt-0 mb-4 text-muted">Couldn't load your profile.</p>
            <Button variant="secondary" onClick={() => void refetch()}>
              Try again
            </Button>
          </Card>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-center gap-4">
              <Avatar
                name={profile.name}
                initials={initialsOf(profile.name)}
                imageUrl={profile.avatarUrl}
                size={64}
                ring
              />
              <div className="min-w-0">
                <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.025em] text-ink">
                  Welcome, {profile.name.split(' ')[0]}{' '}
                  <span className="inline-block rotate-[8deg]">👋</span>
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                  {profile.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} aria-hidden />
                      {profile.city}
                    </span>
                  )}
                  <Badge
                    className={
                      profile.isPremium
                        ? 'bg-gradient-primary text-white'
                        : 'bg-surface-2 text-ink-2'
                    }
                  >
                    {profile.isPremium ? 'Premium' : 'Free plan'}
                  </Badge>
                  {profile.emailVerified && (
                    <Badge className="bg-success-bg text-success-fg">
                      <BadgeCheck size={12} aria-hidden />
                      Verified
                    </Badge>
                  )}
                  {profile.role === 'admin' && (
                    <Badge className="bg-primary-50 text-primary-700">Admin</Badge>
                  )}
                </div>
              </div>
            </div>

            {!profile.emailVerified && <VerifyEmailCard />}

            {profile.bio && (
              <p className="mt-0 mb-6 max-w-[640px] leading-relaxed text-ink-2">{profile.bio}</p>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <SectionCard title="Skills you teach">
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {profile.skillsOffered.map((skill) => (
                    <li key={skill.name} className="inline-flex items-center gap-1.5">
                      <CategoryBadge category={skill.category} />
                      <span className="text-sm font-semibold text-ink">{skill.name}</span>
                      <span className="text-xs text-muted capitalize">· {skill.proficiency}</span>
                    </li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Skills you want">
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {profile.skillsWanted.map((skill) => (
                    <li key={skill.name} className="inline-flex items-center gap-1.5">
                      <Target size={13} className="text-primary-500" aria-hidden />
                      <span className="text-sm font-semibold text-ink">{skill.name}</span>
                    </li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Preferences" className="md:col-span-2">
                <div className="flex flex-wrap items-center gap-2">
                  <FormatBadge format={profile.preferences.format} />
                  {profile.preferences.availability.map((slot) => (
                    <Badge key={slot} className="bg-primary-50 text-primary-700 capitalize">
                      <Check size={11} strokeWidth={3} aria-hidden />
                      {slot}
                    </Badge>
                  ))}
                </div>
              </SectionCard>
            </div>

            <EarnedCertificates />

            <div className="mt-8 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link to="/app/profile/edit">
                  <Pencil size={14} aria-hidden />
                  Edit profile
                </Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <a href="/app">Back to Discover</a>
              </Button>
              <Button asChild variant={profile.isPremium ? 'ghost' : 'secondary'} size="sm">
                <Link to="/app/premium">
                  <Crown size={14} aria-hidden />
                  {profile.isPremium ? 'Manage Premium' : 'Go Premium'}
                </Link>
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export { DashboardPage };
