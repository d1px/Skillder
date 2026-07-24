import { Compass, Home, Search } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Catch all for unknown routes.
 *
 * Offers a way onward rather than a dead end, and the destination depends on
 * whether you are signed in: a guest gets the landing page, a member gets their
 * deck. Kept plain on purpose so it renders instantly even if a lazy chunk was
 * what failed to resolve.
 */
const NotFoundPage = () => {
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas px-6 text-center">
      <Link to="/" aria-label="Skillder home" className="no-underline">
        <Logo size={34} />
      </Link>

      <p className="m-0 font-display text-[64px] leading-none font-extrabold text-primary-500">
        404
      </p>

      <div>
        <h1 className="m-0 font-display text-2xl font-bold text-ink">This page does not exist</h1>
        <p className="mx-auto mt-3 mb-0 max-w-md leading-relaxed text-muted">
          The link may be out of date, or the page may have moved. Nothing is broken on your end.
        </p>
      </div>

      <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to={isAuthenticated ? '/app' : '/'}>
            {isAuthenticated ? <Compass size={18} aria-hidden /> : <Home size={18} aria-hidden />}
            {isAuthenticated ? 'Back to Discover' : 'Back to home'}
          </Link>
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link to="/browse">
            <Search size={18} aria-hidden />
            Browse skills
          </Link>
        </Button>
      </div>
    </div>
  );
};

export { NotFoundPage };
