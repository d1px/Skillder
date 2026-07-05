import { useMutation } from '@tanstack/react-query';
import { Check, LogOut, MapPin, Target } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar } from '@/components/ui/avatar';
import { Badge, CategoryBadge, FormatBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { logoutRequest } from '@/features/auth/api';
import { useMe } from '@/features/profile/api';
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
  <Card className={cn('p-5', className)}>
    <h2 className="mb-3.5 text-xs font-bold tracking-[0.08em] text-muted uppercase">{title}</h2>
    {children}
  </Card>
);

/**
 * The authenticated home. Discovery, matches and messages take over this
 * space in the coming phases — for now it presents the onboarded profile.
 */
const DashboardPage = () => {
  const { data: profile, isPending, isError, refetch } = useMe();
  const navigate = useNavigate();

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => void navigate('/', { replace: true }),
  });

  return (
    <div className="min-h-screen bg-canvas">
      <header className="nav-blur sticky top-0 z-50 border-b border-border">
        <div className="container-page flex h-14 items-center justify-between">
          <Logo size={26} />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut size={14} aria-hidden />
              {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
            </Button>
          </div>
        </div>
      </header>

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
                  {profile.role === 'admin' && (
                    <Badge className="bg-primary-50 text-primary-700">Admin</Badge>
                  )}
                </div>
              </div>
            </div>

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

            <p className="mt-8 text-sm text-muted">
              Next up for this space: the swipe deck, matches and messages.
            </p>
          </>
        )}
      </main>
    </div>
  );
};

export { DashboardPage };
