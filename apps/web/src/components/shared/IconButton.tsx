import type { ComponentProps } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const iconButtonVariants = cva(
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-fg-primary outline-none transition-transform duration-fast ease-standard focus-visible:ring-2 focus-visible:ring-ring active:scale-97 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5.5 [&_svg]:shrink-0',
  {
    variants: {
      // glass: floating over content in fixed chrome (top bar, back over a chart).
      variant: {
        glass: 'bg-glass-1 shadow-control glass-blur-m',
        ghost: 'bg-transparent active:bg-track',
      },
    },
    defaultVariants: { variant: 'glass' },
  },
);

type IconButtonProps = ComponentProps<'button'> &
  VariantProps<typeof iconButtonVariants> & {
    'aria-label': string;
    asChild?: boolean;
  };

export function IconButton({ className, variant, asChild = false, ...props }: IconButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-component="IconButton"
      className={cn(iconButtonVariants({ variant }), className)}
      {...props}
    />
  );
}
