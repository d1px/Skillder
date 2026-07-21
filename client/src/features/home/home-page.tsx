import { LogIn, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Landing page: a clean, conventional hero. The empty `bg-canvas` here is the
 * slot for a background image or video when one is dropped in.
 */
const HomePage = () => {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Logo size={36} />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-4 py-1.5 text-sm font-medium text-muted">
          <Sparkles size={15} aria-hidden />
          Peer to peer skill exchange
        </span>

        <h1 className="max-w-3xl font-display text-4xl leading-tight font-bold text-ink sm:text-6xl">
          Swipe. Match. Trade skills.
        </h1>

        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
          Find people who teach what you want to learn and learn what you already know. Match, chat,
          and grow together.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to={isAuthenticated ? '/app' : '/auth'}>
              <LogIn size={18} aria-hidden />
              {isAuthenticated ? 'Open your dashboard' : 'Get started'}
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link to="/browse">
              <Search size={18} aria-hidden />
              Browse skill listings
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export { HomePage };
