import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '@/stores/theme-store';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  /** 'app' sits on dark bars; 'pub' sits on light page surfaces. */
  variant?: 'app' | 'pub';
}

/** Sliding sun/moon switch, ported from the prototype .theme-toggle. */
const ThemeToggle = ({ variant = 'pub' }: ThemeToggleProps) => {
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={cn(
        'relative inline-flex h-7 w-14 cursor-pointer items-center rounded-pill border p-0.5 transition-colors duration-300',
        variant === 'app'
          ? 'border-white/10 bg-white/10 hover:bg-white/15'
          : 'border-border-strong bg-surface hover:bg-surface-2',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-1 flex items-center justify-between',
          variant === 'app' ? 'text-white/45' : 'text-muted',
        )}
      >
        <Sun size={12} />
        <Moon size={12} />
      </span>
      <span
        aria-hidden
        className={cn(
          'relative z-10 inline-flex h-[22px] w-[22px] items-center justify-center rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
          isDark
            ? 'translate-x-[28px] bg-[#15132A] text-[#F4F2FA]'
            : 'translate-x-0 bg-white text-[#14132B]',
        )}
      >
        {isDark ? <Moon size={12} strokeWidth={2.5} /> : <Sun size={12} strokeWidth={2.5} />}
      </span>
    </button>
  );
};

export { ThemeToggle };
