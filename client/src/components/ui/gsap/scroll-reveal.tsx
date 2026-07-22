import { type ReactNode, useRef } from 'react';
import { gsap, useGSAP } from './gsap-config';

export type RevealAnimation = 'fade' | 'slide-up' | 'slide-down' | 'scale' | 'flip-3d';

interface ScrollRevealProps {
  children: ReactNode;
  animation?: RevealAnimation;
  duration?: number;
  delay?: number;
  /** When > 0, animates the DIRECT CHILDREN in sequence instead of the wrapper. */
  stagger?: number;
  className?: string;
}

const FROM: Record<RevealAnimation, gsap.TweenVars> = {
  fade: { opacity: 0 },
  'slide-up': { opacity: 0, y: 40 },
  'slide-down': { opacity: 0, y: -40 },
  scale: { opacity: 0, scale: 0.94 },
  'flip-3d': { opacity: 0, rotationX: 45, y: 30 },
};

/**
 * Reveals its content once it scrolls into view.
 *
 * Accessibility note: GSAP animates INLINE styles from JavaScript, so the
 * global `prefers-reduced-motion` freeze in index.css (which only affects CSS
 * animations) does not apply here. We gate explicitly with `gsap.matchMedia`,
 * so for reduced-motion users the tween is never created, the `from` opacity is
 * never applied, and the content simply renders in place.
 */
export const ScrollReveal = ({
  children,
  animation = 'slide-up',
  duration = 0.8,
  delay = 0,
  stagger = 0,
  className,
}: ScrollRevealProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const targets = stagger > 0 ? container.children : container;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(targets, FROM[animation], {
          opacity: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          duration,
          delay,
          stagger: stagger > 0 ? stagger : undefined,
          ease: 'power3.out',
          // Strip the inline opacity/transform once revealed. Without this a
          // ScrollTrigger refresh (viewport resize, HMR, re-mount) can re-apply
          // the `from` state and strand content at opacity 0.
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: container,
            start: 'top 85%',
            // Reveal ONCE and stay put. 'reverse' on scroll-up re-hides content,
            // which reads as "the page went blank" — never what you want on a
            // marketing page.
            once: true,
          },
        });
      });
    },
    { scope: containerRef, dependencies: [animation, duration, delay, stagger] },
  );

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
};
