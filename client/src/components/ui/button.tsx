import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  // Base: prototype .btn
  'relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-md border border-transparent font-display text-[15px] leading-none font-semibold whitespace-nowrap transition-all duration-200 ease-out active:translate-y-px active:scale-[0.985] active:duration-75 disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        // Gradient CTA with glow + shine sweep on hover (prototype .btn-primary)
        primary:
          'bg-gradient-primary text-white shadow-glow after:pointer-events-none after:absolute after:inset-0 after:-translate-x-[110%] after:rounded-[inherit] after:bg-[linear-gradient(120deg,transparent_30%,rgba(255,255,255,0.25)_50%,transparent_70%)] after:transition-transform after:duration-[600ms] after:ease-out hover:-translate-y-0.5 hover:shadow-glow-strong hover:after:translate-x-[110%]',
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
      size: {
        sm: 'h-9 px-3.5 text-[13px]',
        md: 'h-11 px-5',
        lg: 'h-13 px-7 text-base',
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

const Button = ({ className, variant, size, asChild = false, ...props }: ButtonProps) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
};

export { Button, buttonVariants, type ButtonProps };
