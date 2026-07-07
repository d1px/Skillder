import { type ApiEnvelope, type HealthStatus } from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';
import { LogIn, Palette, Search } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

const fetchHealth = async (): Promise<HealthStatus> => {
  const res = await fetch('/api/health');
  if (!res.ok) throw new Error(`API responded with ${res.status}`);
  const envelope = (await res.json()) as ApiEnvelope<HealthStatus>;
  if (!envelope.success || envelope.data === null) throw new Error(envelope.message);
  return envelope.data;
};

type ChipTone = 'ok' | 'down' | 'wait';

const TONE_CLASSES: Record<ChipTone, string> = {
  ok: 'bg-success-bg text-success-fg',
  down: 'bg-error-bg text-error-fg',
  wait: 'bg-warning-bg text-warning-fg',
};

const StatusChip = ({ label, value, tone }: { label: string; value: string; tone: ChipTone }) => (
  <div className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm">
    <span className="font-medium text-muted">{label}</span>
    <span
      className={cn(
        'rounded-pill px-3 py-1 font-display text-[13px] font-semibold',
        TONE_CLASSES[tone],
      )}
    >
      {value}
    </span>
  </div>
);

/** Temporary landing: proves the client ↔ API ↔ DB wiring end to end. */
const HomePage = () => {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');
  const { data, isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: 5000,
    retry: false,
  });

  const apiChip: { value: string; tone: ChipTone } = isPending
    ? { value: 'checking…', tone: 'wait' }
    : isError
      ? { value: 'unreachable', tone: 'down' }
      : { value: 'up', tone: 'ok' };

  const dbChip: { value: string; tone: ChipTone } =
    data?.db === 'connected'
      ? { value: 'connected', tone: 'ok' }
      : { value: data ? 'disconnected' : '—', tone: data ? 'down' : 'wait' };

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <Card className="fade-up flex w-full max-w-[420px] flex-col gap-5 rounded-xl p-8">
        <div className="flex items-center justify-between">
          <Logo size={40} />
          <ThemeToggle />
        </div>
        <p className="m-0 text-[15px] leading-normal text-muted">
          Swipe. Match. Trade skills. — the swipe deck, matching, and browse are live. Log in and
          start discovering.
        </p>
        <div className="flex flex-col gap-2">
          <StatusChip label="API" value={apiChip.value} tone={apiChip.tone} />
          <StatusChip label="Database" value={dbChip.value} tone={dbChip.tone} />
        </div>
        <Button asChild>
          <Link to={isAuthenticated ? '/app' : '/auth'}>
            <LogIn size={16} aria-hidden />
            {isAuthenticated ? 'Open your dashboard' : 'Log in / Sign up'}
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/browse">
            <Search size={16} aria-hidden />
            Browse skill listings
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/design">
            <Palette size={16} aria-hidden />
            View the design system
          </Link>
        </Button>
        {data && (
          <p className="m-0 text-xs text-muted">
            Last checked {new Date(data.timestamp).toLocaleTimeString()} · API uptime{' '}
            {Math.round(data.uptime)}s
          </p>
        )}
      </Card>
    </main>
  );
};

export { HomePage };
