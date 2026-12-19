import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TextFieldProps = ComponentProps<'input'> & {
  /** Accessible name when there is no visible label. */
  'aria-label': string;
  /** Shown beside the field, e.g. a text Cancel button. */
  trailing?: ReactNode;
  variant?: 'default' | 'search';
};

export function TextField({
  className,
  trailing,
  variant = 'default',
  type,
  ...props
}: TextFieldProps) {
  return (
    <div data-component="TextField" data-variant={variant} className="flex items-center gap-1">
      <input
        type={type ?? (variant === 'search' ? 'search' : 'text')}
        className={cn(
          'h-12 min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-3.5 text-title font-medium text-fg-primary outline-none placeholder:text-fg-quaternary focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-danger',
          className,
        )}
        {...props}
      />
      {trailing}
    </div>
  );
}
