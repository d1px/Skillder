import { type ApiEnvelope, type HealthStatus } from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';

const fetchHealth = async (): Promise<HealthStatus> => {
  const res = await fetch('/api/health');
  if (!res.ok) throw new Error(`API responded with ${res.status}`);
  const envelope = (await res.json()) as ApiEnvelope<HealthStatus>;
  if (!envelope.success || envelope.data === null) throw new Error(envelope.message);
  return envelope.data;
};

const Logo = () => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
    <span
      style={{
        width: 40,
        height: 40,
        borderRadius: 10,
        background: 'var(--gradient-primary)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px -2px rgba(110, 69, 242, 0.35)',
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M13 2 4.5 13.5H11L9.5 22 18 10.5h-6.5L13 2z"
          fill="#fff"
          stroke="#fff"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
    </span>
    <span
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: 28,
        letterSpacing: '-0.025em',
      }}
    >
      Skillder
    </span>
  </div>
);

type ChipTone = 'ok' | 'down' | 'wait';

const toneStyles: Record<ChipTone, { background: string; color: string }> = {
  ok: { background: 'var(--color-success-bg)', color: '#0b7a57' },
  down: { background: 'var(--color-error-bg)', color: '#b12028' },
  wait: { background: 'var(--color-warning-bg)', color: '#8a5a0a' },
};

const StatusChip = ({ label, value, tone }: { label: string; value: string; tone: ChipTone }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      padding: '10px 14px',
      borderRadius: 10,
      border: '1px solid var(--color-border)',
      background: 'var(--color-surface)',
      fontSize: 14,
    }}
  >
    <span style={{ color: 'var(--color-muted)', fontWeight: 500 }}>{label}</span>
    <span
      style={{
        ...toneStyles[tone],
        borderRadius: 999,
        padding: '4px 12px',
        fontWeight: 600,
        fontSize: 13,
        fontFamily: 'var(--font-display)',
      }}
    >
      {value}
    </span>
  </div>
);

export const App = () => {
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
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 16,
          boxShadow: 'var(--shadow-md)',
          padding: 32,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <Logo />
        <p style={{ margin: 0, color: 'var(--color-muted)', lineHeight: 1.5, fontSize: 15 }}>
          Swipe. Match. Trade skills. — Phase 0 scaffold. The design system, auth, and the swipe
          deck arrive in the next phases.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <StatusChip label="API" value={apiChip.value} tone={apiChip.tone} />
          <StatusChip label="Database" value={dbChip.value} tone={dbChip.tone} />
        </div>
        {data && (
          <p style={{ margin: 0, fontSize: 12, color: 'var(--color-muted)' }}>
            Last checked {new Date(data.timestamp).toLocaleTimeString()} · API uptime{' '}
            {Math.round(data.uptime)}s
          </p>
        )}
      </div>
    </main>
  );
};
