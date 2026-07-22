import { Loader2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const Spline = lazy(() => import('@splinetool/react-spline'));

interface SplineSceneProps {
  /** A published Spline scene URL (`*.splinecode`). Loaded from Spline's CDN. */
  scene: string;
  className?: string;
}

const SceneFallback = () => (
  <div className="flex h-full w-full items-center justify-center">
    <Loader2 size={22} className="animate-spin text-primary-400" aria-hidden />
    <span className="sr-only">Loading the 3D scene…</span>
  </div>
);

/**
 * A Spline 3D scene, deferred twice over: the runtime is a `lazy()` chunk, and
 * we only mount it once the container scrolls near the viewport. The Spline
 * runtime is ~1MB and the scene itself is fetched from Spline's CDN, so loading
 * it eagerly would tax first paint for something below the fold.
 */
export const SplineScene = ({ scene, className }: SplineSceneProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const isNear = (): boolean => {
      const rect = node.getBoundingClientRect();
      return rect.top < window.innerHeight + 200 && rect.bottom > -200;
    };

    if (isNear()) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(node);

    // A viewport that starts at zero size (background tab, collapsed pane) can
    // leave the observer never firing. Re-check once the window is resized.
    const onResize = (): void => {
      if (isNear()) {
        setInView(true);
        observer.disconnect();
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div ref={containerRef} className={cn('h-full w-full', className)}>
      {inView ? (
        <Suspense fallback={<SceneFallback />}>
          <Spline scene={scene} className="h-full w-full" />
        </Suspense>
      ) : (
        <SceneFallback />
      )}
    </div>
  );
};
