import React, { useRef } from 'react';
import { gsap, useGSAP } from './gsap-config';

interface TextScrambleProps {
  text: string;
  className?: string;
  duration?: number;
  delay?: number;
}

export const TextScramble: React.FC<TextScrambleProps> = ({
  text,
  className = '',
  duration = 1.2,
  delay = 0,
}) => {
  const textRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = textRef.current;
      if (!el) return;

      gsap.to(el, {
        duration,
        delay,
        text: {
          value: text,
          delimiter: '',
        },
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
        },
      });
    },
    { scope: textRef },
  );

  return (
    <span ref={textRef} className={className}>
      {text}
    </span>
  );
};
