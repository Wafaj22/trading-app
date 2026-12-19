import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

type InlineMessageProps = { children: ReactNode; className?: string };

export function InlineMessage({ children, className }: InlineMessageProps) {
  return (
    <div
      data-component="InlineMessage"
      data-variant="error"
      role="alert"
      className={cn('flex items-start gap-2 text-label text-danger', className)}
    >
      <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
