import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    // Base: prototype .btn
    'relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md border border-transparent font-display text-[15px] leading-none font-semibold whitespace-nowrap transition-all duration-200 ease-out active:translate-y-px active:scale-[0.985] active:duration-75 disabled:pointer-events-none disabled:opacity-45',
  ],
  {
    variants: {
      variant: {
        // Gradient CTA with glow + shine sweep on hover (prototype .btn-primary).
        // The sweep uses ::before, not ::after: ::after is the label spacer
        // above, and an element only gets one of each.
        primary:
          'bg-gradient-primary text-white shadow-glow before:pointer-events-none before:absolute before:inset-0 before:-translate-x-[110%] before:rounded-[inherit] before:bg-[linear-gradient(120deg,transparent_30%,rgba(255,255,255,0.25)_50%,transparent_70%)] before:transition-transform before:duration-[600ms] before:ease-out hover:-translate-y-0.5 hover:shadow-glow-strong hover:before:translate-x-[110%]',
        gradient:
          'gradient-button text-white shadow-glow hover:-translate-y-0.5 hover:shadow-glow-strong',
        'gradient-variant':
          'gradient-button gradient-button-variant text-white shadow-glow hover:-translate-y-0.5 hover:shadow-glow-strong',
        // Ink block (prototype .btn-solid)
        solid: 'bg-ink text-canvas hover:-translate-y-px hover:bg-ink-2',
        // Outlined on surface (prototype .btn-secondary)
        secondary:
          'border-border-strong bg-surface text-ink hover:-translate-y-px hover:border-ink hover:shadow-sm',
        // Bare (prototype .btn-ghost)
        ghost: 'bg-transparent text-ink hover:bg-surface-2',
      },
      // `--btn-icon-gutter` is the width of the balancing spacer injected below.
      // It matches the icon's width ALONE, not icon + gap: the 8px flex gap
      // already lands on both sides of the label, so counting it here
      // over-corrects. Icon-only sizes leave it at 0, they have no label.
      size: {
        sm: 'h-9 px-3.5 text-[13px] [--btn-icon-gutter:14px]',
        md: 'h-11 px-5 [--btn-icon-gutter:16px]',
        lg: 'h-13 px-7 text-base [--btn-icon-gutter:18px]',
        icon: 'h-10 w-10 px-0',
        'icon-sm': 'h-9 w-9 px-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Render the child element (e.g. a router <Link>) with button styling. */
  asChild?: boolean;
}

/** Inert mirror of an icon, so the label can sit on the button's true centre. */
const IconGutter = () => <span aria-hidden className="w-[var(--btn-icon-gutter,0px)] shrink-0" />;

/**
 * An icon on one side of the label pushes the label to the other side of the
 * button's centre. Add an equal-width spacer opposite it so the label centres.
 *
 * This cannot be done in CSS: `:first-child` / `:last-child` only count ELEMENT
 * children, so a trailing icon that is the only element also matches
 * `svg:first-child`, and a `:has()` rule would shove the label further off
 * instead of correcting it.
 */
const balanceLabel = (children: React.ReactNode): React.ReactNode => {
  const items = React.Children.toArray(children);
  if (items.length < 2) return children;

  const isText = (n: React.ReactNode) => typeof n === 'string' || typeof n === 'number';
  // Nothing to centre if the button is icons only.
  if (!items.some((n) => isText(n) && String(n).trim())) return children;

  const leading = React.isValidElement(items[0]);
  const trailing = React.isValidElement(items[items.length - 1]);
  if (leading === trailing) return children; // balanced already, or no icon

  return leading
    ? [...items, <IconGutter key="icon-gutter" />]
    : [<IconGutter key="icon-gutter" />, ...items];
};

const Button = ({ className, variant, size, asChild = false, children, ...props }: ButtonProps) => {
  const classes = cn(buttonVariants({ variant, size }), className);

  // With `asChild` the label lives inside the slotted element (usually a
  // router <Link>), so balance ITS children rather than our own.
  if (asChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
    return (
      <Slot className={classes} {...props}>
        {React.cloneElement(children, {}, balanceLabel(children.props.children))}
      </Slot>
    );
  }

  return (
    <button className={classes} {...props}>
      {balanceLabel(children)}
    </button>
  );
};

export { Button, buttonVariants, type ButtonProps };
