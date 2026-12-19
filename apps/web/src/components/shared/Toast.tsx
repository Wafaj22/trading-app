import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

type ToastVariant = 'success' | 'error';

const toastVariants = cva(
  'flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-body leading-snug shadow-banner glass-blur-l',
  {
    variants: {
      variant: {
        success: 'border-brand-border bg-success-surface text-fg-primary',
        error: 'border-danger-border bg-danger-surface text-danger',
      },
    },
  },
);

type ToastProps = { variant: ToastVariant; children: ReactNode; className?: string };

export function Toast({ variant, children, className }: ToastProps) {
  const Icon = variant === 'success' ? CircleCheck : CircleAlert;
  return (
    <div
      data-component="Toast"
      data-variant={variant}
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(toastVariants({ variant }), className)}
    >
      <Icon
        aria-hidden="true"
        className={cn('size-4.5 shrink-0', variant === 'success' && 'text-brand')}
      />
      <span>{children}</span>
    </div>
  );
}
