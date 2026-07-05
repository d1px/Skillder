import { useMutation } from '@tanstack/react-query';
import { BadgeCheck, LogOut, Mail, Shield, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { logoutRequest } from '@/features/auth/api';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Placeholder shell for the authenticated area — proves the guarded route,
 * session restore and logout. The real dashboard (onboarding, discovery,
 * matches) replaces this over the next phases.
 */
const DashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => void navigate('/', { replace: true }),
  });

  if (!user) return null; // RequireAuth guarantees a user; satisfies the type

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
        <h1 className="mb-1 text-[32px] font-extrabold tracking-[-0.025em] text-ink">
          Welcome, {user.name.split(' ')[0]} <span className="inline-block rotate-[8deg]">👋</span>
        </h1>
        <p className="mt-0 mb-8 text-muted">
          You're logged in. Profile onboarding and the swipe deck land here in the next phases.
        </p>

        <Card className="max-w-[480px] p-6">
          <h2 className="mb-4 text-lg font-bold text-ink">Your session</h2>
          <dl className="m-0 flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-3">
              <UserRound size={16} className="text-muted" aria-hidden />
              <dt className="w-20 text-muted">Name</dt>
              <dd className="m-0 font-semibold text-ink">{user.name}</dd>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-muted" aria-hidden />
              <dt className="w-20 text-muted">Email</dt>
              <dd className="m-0 font-semibold text-ink">{user.email}</dd>
            </div>
            <div className="flex items-center gap-3">
              <Shield size={16} className="text-muted" aria-hidden />
              <dt className="w-20 text-muted">Role</dt>
              <dd className="m-0">
                <Badge className="bg-primary-50 text-primary-700 capitalize">{user.role}</Badge>
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <BadgeCheck size={16} className="text-muted" aria-hidden />
              <dt className="w-20 text-muted">Plan</dt>
              <dd className="m-0">
                <Badge
                  className={
                    user.isPremium ? 'bg-gradient-primary text-white' : 'bg-surface-2 text-ink-2'
                  }
                >
                  {user.isPremium ? 'Premium' : 'Free'}
                </Badge>
              </dd>
            </div>
          </dl>
        </Card>
      </main>
    </div>
  );
};

export { DashboardPage };
