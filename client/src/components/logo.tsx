import { Zap } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: number;
  showWord?: boolean;
  /** White wordmark for dark/ink surfaces. */
  white?: boolean;
  /**
   * Where the mark navigates. Defaults to the landing page, which is what a
   * site logo is universally expected to do. Pass `null` for the rare surface
   * that must not navigate: a printable certificate, or a logo already nested
   * inside another link, which would be invalid HTML.
   */
  to?: string | null;
  className?: string;
}

const Logo = ({ size = 28, showWord = true, white = false, to = '/', className }: LogoProps) => {
  const mark = (
    <>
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
    </>
  );

  if (to === null) {
    return <span className={cn('inline-flex items-center gap-2', className)}>{mark}</span>;
  }

  return (
    <Link
      to={to}
      aria-label="Skillder home"
      className={cn(
        'inline-flex items-center gap-2 rounded-md no-underline transition-opacity hover:opacity-85',
        'focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none',
        className,
      )}
    >
      {mark}
    </Link>
  );
};

export { Logo };
