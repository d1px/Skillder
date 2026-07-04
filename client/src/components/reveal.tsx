import { useReveal } from '@/hooks/use-reveal';
import { cn } from '@/lib/utils';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Stagger children instead of revealing the wrapper as one block. */
  stagger?: boolean;
  /** Extra transition delay step (1–5 → 80ms–400ms). */
  delay?: 1 | 2 | 3 | 4 | 5;
}

/** Reveal-on-scroll wrapper — pairs with the .reveal/.stagger CSS. */
const Reveal = ({ stagger = false, delay, className, children, ...props }: RevealProps) => {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn(stagger ? 'stagger' : 'reveal', delay && `reveal-delay-${delay}`, className)}
      {...props}
    >
      {children}
    </div>
  );
};

export { Reveal };
