import { Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: number;
  showWord?: boolean;
  /** White wordmark for dark/ink surfaces. */
  white?: boolean;
  className?: string;
}

const Logo = ({ size = 28, showWord = true, white = false, className }: LogoProps) => (
  <span className={cn('inline-flex items-center gap-2', className)}>
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-md bg-gradient-primary shadow-[0_4px_12px_-2px_rgba(110,69,242,0.35)]"
      style={{ width: size, height: size }}
    >
      <Zap size={size * 0.62} color="white" strokeWidth={2.5} fill="white" aria-hidden />
    </span>
    {showWord && (
      <span
        className={cn(
          'font-display leading-none font-extrabold tracking-[-0.025em]',
          white ? 'text-white' : 'text-ink',
        )}
        style={{ fontSize: size * 0.72 }}
      >
        Skillder
      </span>
    )}
  </span>
);

export { Logo };
