import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[background-color,color,opacity,transform] duration-fast ease-standard outline-none select-none focus-visible:ring-2 focus-visible:ring-ring active:scale-98 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-brand text-fg-inverse shadow-highlight active:opacity-90',
        secondary: 'bg-surface-subtle text-fg-primary active:bg-track-active',
        text: 'bg-transparent text-fg-primary active:opacity-60',
        destructive: 'bg-danger text-fg-inverse shadow-highlight active:opacity-90',
        ghost: 'bg-transparent text-fg-primary active:bg-track',
        outline: 'border border-border-strong bg-surface text-fg-primary active:bg-surface-muted',
      },
      size: {
        default: 'h-11 rounded-md px-4 text-body',
        lg: 'h-13 rounded-lg px-5 text-title',
        // 32px visual, 44px tap area via the pseudo-element.
        sm: 'h-8 rounded-sm px-3 text-label after:absolute after:inset-x-0 after:-inset-y-1.5',
        icon: 'size-11 rounded-full',
      },
    },
    compoundVariants: [{ variant: 'text', className: 'px-3.5' }],
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      data-slot="button"
      data-component="Button"
      data-variant={variant ?? 'default'}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
