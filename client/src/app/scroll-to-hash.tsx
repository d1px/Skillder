import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Scrolls to `#section` after a client side navigation.
 *
 * The browser only resolves a hash on a real document load, so `/#features`
 * from another route lands at the top of the page and does nothing. This
 * watches the location and scrolls once the target is actually in the DOM.
 *
 * `requestAnimationFrame` matters: the target often belongs to a lazily loaded
 * route that has not painted yet on the tick the location changes.
 */
export const ScrollToHash = () => {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;

    let frame = 0;
    let attempts = 0;

    const settle = (): boolean => {
      const target = document.querySelector(hash);
      if (!target) return false;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      return true;
    };

    // Try synchronously first. The target is already mounted whenever the
    // section lives on the page we are on, which is the common case, and a
    // hidden or background document never fires rAF at all.
    if (settle()) return;

    const retry = () => {
      // Give a lazy route a few frames to mount before giving up.
      if (settle() || attempts++ > 30) return;
      frame = requestAnimationFrame(retry);
    };

    frame = requestAnimationFrame(retry);
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname]);

  return null;
};
