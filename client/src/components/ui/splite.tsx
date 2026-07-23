'use client';

import { Component, type ReactNode, Suspense, lazy } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

const Spline = lazy(() => import('@splinetool/react-spline'));

/**
 * Web only. Wrapper builds (Capacitor/Electron) set `VITE_ENABLE_SPLINE=false`,
 * which both aliases the package away at build time and short circuits the
 * render below, so the ~4MB runtime is never emitted or fetched.
 */
const SPLINE_ENABLED = import.meta.env.VITE_ENABLE_SPLINE !== 'false';

interface SplineSceneProps {
  scene: string;
  className?: string;
}

/** Shown instead of the scene when 3D is switched off, or when it fails. */
const ScenePoster = () => (
  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
    <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-white shadow-glow">
      <Sparkles size={24} aria-hidden />
    </div>
    <p className="font-display text-sm font-bold text-white">Interactive 3D preview</p>
    <p className="mt-1 max-w-xs text-xs text-muted">
      Explore 3D skill trading cards and peer matching features.
    </p>
  </div>
);

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SplineErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown) {
    // The scene streams from an external CDN, so a load failure is expected
    // offline. Surface it for debugging without breaking the page.
    // eslint-disable-next-line no-console
    console.warn('Spline scene failed to load:', error);
  }

  override render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <ScenePoster />;
    }
    return this.props.children;
  }
}

export function SplineScene({ scene, className }: SplineSceneProps) {
  // Bail before touching the lazy component, so the chunk is never requested.
  if (!SPLINE_ENABLED) return <ScenePoster />;

  return (
    <SplineErrorBoundary>
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 size={24} className="animate-spin text-primary-400" aria-hidden />
          </div>
        }
      >
        <Spline scene={scene} className={className} />
      </Suspense>
    </SplineErrorBoundary>
  );
}
