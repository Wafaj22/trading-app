import * as React from 'react';
import { cn } from '@/lib/utils';

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      data-component="Card"
      className={cn(
        'rounded-lg border border-border bg-surface px-4 py-3.5 text-fg-primary shadow-card',
        className,
      )}
      {...props}
    />
  );
}

export { Card };
