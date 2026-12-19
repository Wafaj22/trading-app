import * as React from 'react';
import { cn } from '@/lib/utils';

// Neutral tag (e.g. the exchange tag in stock rows).
function Badge({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="badge"
      className={cn(
        'inline-flex w-fit shrink-0 items-center rounded-xs bg-surface-subtle px-1 py-px text-caption font-semibold whitespace-nowrap text-fg-secondary',
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
