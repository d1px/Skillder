import { useEffect, useRef } from 'react';

/**
 * Adds `.in-view` to the ref'd element when it scrolls into the viewport
 * (once). Pairs with the `.reveal` / `.stagger` CSS in index.css.
 */
export const useReveal = <T extends HTMLElement>(): React.RefObject<T | null> => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('in-view');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return ref;
};
