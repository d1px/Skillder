import { Camera, ChefHat, Code2, HeartPulse, Languages, Music2, Repeat } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Logo } from '@/components/logo';
import { AVATAR_GRADIENTS } from '@/lib/categories';
import { cn } from '@/lib/utils';

const CHIP_TONES = {
  primary: 'border-primary-200 bg-primary-50 text-primary-700',
  coral: 'border-secondary-200 bg-secondary-50 text-secondary-700',
  mint: 'border-accent-500 bg-success-bg text-success',
  default: 'border-border-strong bg-surface text-ink',
} as const;

interface FloatingChipProps {
  tone: keyof typeof CHIP_TONES;
  position: React.CSSProperties;
  delay: number;
  rotate: number;
  children: React.ReactNode;
}

const FloatingChip = ({ tone, position, delay, rotate, children }: FloatingChipProps) => (
  <div
    aria-hidden
    className={cn(
      'float absolute inline-flex items-center gap-1.5 rounded-pill border px-4 py-2.5 font-display text-sm font-bold whitespace-nowrap shadow-md',
      CHIP_TONES[tone],
    )}
    style={{ ...position, '--d': `${delay}s`, '--r': `${rotate}deg` } as React.CSSProperties}
  >
    {children}
  </div>
);

const GlassCard = ({
  kicker,
  skill,
  user,
}: {
  kicker: string;
  skill: string;
  user: { name: string; initials: string; gradient: string };
}) => (
  <div className="w-[140px] rounded-[18px] border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
    <div className="mb-2 text-[11px] font-bold tracking-[0.08em] text-white/60 uppercase">
      {kicker}
    </div>
    <div className="text-[15px] font-bold text-white">{skill}</div>
    <div className="mt-2 flex items-center gap-1.5">
      <Avatar name={user.name} initials={user.initials} gradient={user.gradient} size={22} />
      <span className="text-xs text-white/90">{user.name}</span>
    </div>
  </div>
);

/** The dark mesh panel from the prototype's auth screen — pure decoration. */
const AuthShowcase = ({ mode }: { mode: 'login' | 'register' }) => (
  <div className="relative hidden min-h-[600px] flex-1 flex-col justify-between overflow-hidden rounded-2xl bg-[#14132B] bg-gradient-mesh p-12 text-white lg:flex">
    <Logo size={36} white />

    <div className="relative mt-6 flex-1">
      <FloatingChip tone="primary" position={{ top: '5%', left: '10%' }} delay={0} rotate={-4}>
        <Code2 size={14} /> React
      </FloatingChip>
      <FloatingChip tone="coral" position={{ top: '12%', right: '5%' }} delay={1} rotate={5}>
        <Languages size={14} /> Spanish
      </FloatingChip>
      <FloatingChip tone="mint" position={{ top: '40%', left: '0%' }} delay={2} rotate={-2}>
        <Camera size={14} /> Photography
      </FloatingChip>
      <FloatingChip tone="default" position={{ top: '52%', right: '8%' }} delay={0.4} rotate={3}>
        <Music2 size={14} /> Guitar
      </FloatingChip>
      <FloatingChip
        tone="primary"
        position={{ bottom: '14%', left: '12%' }}
        delay={1.6}
        rotate={-5}
      >
        <ChefHat size={14} /> Pasta
      </FloatingChip>
      <FloatingChip tone="coral" position={{ bottom: '4%', right: '14%' }} delay={2.4} rotate={6}>
        <HeartPulse size={14} /> Yoga
      </FloatingChip>

      <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-4">
        <GlassCard
          kicker="You teach"
          skill="React patterns"
          user={{ name: 'Maya', initials: 'MC', gradient: AVATAR_GRADIENTS[0] }}
        />
        <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-gradient-primary shadow-[0_8px_24px_-4px_rgba(110,69,242,0.5)]">
          <Repeat size={22} strokeWidth={2.5} aria-hidden />
        </div>
        <GlassCard
          kicker="You learn"
          skill="Spanish, native"
          user={{ name: 'Diego', initials: 'DA', gradient: AVATAR_GRADIENTS[1] }}
        />
      </div>
    </div>

    <div>
      <h2 className="mb-3 text-[32px] leading-[1.1] font-extrabold tracking-[-0.025em]">
        {mode === 'login'
          ? 'Welcome back to the trade floor.'
          : 'Trade what you know for what you want.'}
      </h2>
      <p className="m-0 max-w-[380px] leading-normal text-white/70">
        {mode === 'login'
          ? 'Pick up where you left off — your matches and messages are waiting.'
          : 'Swipe, match, and learn. Your first exchange is closer than you think.'}
      </p>
      <div className="mt-6 flex items-center gap-4">
        <div className="flex">
          {(['MC', 'DA', 'PR', 'TB'] as const).map((initials, i) => (
            <div key={initials} style={{ marginLeft: i === 0 ? 0 : -8 }}>
              <Avatar
                name={initials}
                initials={initials}
                gradient={AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length] as string}
                size={32}
                ring
              />
            </div>
          ))}
        </div>
        <div className="text-[13px] text-white/75">
          <strong className="text-white">1,200+</strong> members trading skills
        </div>
      </div>
    </div>
  </div>
);

export { AuthShowcase };
