import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/logo';

/**
 * Full-screen branded loader — the logo over a spinner on the app canvas.
 * Used as the router's hydrate fallback and the Suspense fallback for lazy
 * routes, so page transitions show the brand instead of a blank frame.
 */
const LoadingScreen = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas">
    <div className="fade-up">
      <Logo size={40} />
    </div>
    <Loader2 size={22} className="animate-spin text-primary-500" aria-hidden />
    <span className="sr-only">Loading…</span>
  </div>
);

export { LoadingScreen };
