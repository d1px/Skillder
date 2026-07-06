import { LayoutDashboard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

/** Sticky public header (landing/browse/detail) — blurs once the page scrolls. */
const PublicNavbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-300',
        scrolled ? 'nav-blur border-border' : 'border-transparent bg-transparent',
      )}
    >
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Link to="/" aria-label="Skillder home" className="no-underline">
          <Logo size={32} />
        </Link>

        <nav className="hidden gap-1 sm:flex" aria-label="Main">
          <Link
            to="/browse"
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink-2 no-underline transition-colors hover:text-ink"
          >
            Browse skills
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button asChild variant="secondary" size="sm">
              <Link to="/app">
                <LayoutDashboard size={14} aria-hidden />
                Dashboard
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export { PublicNavbar };
