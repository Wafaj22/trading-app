import type { ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

type StatusTone = 'success' | 'warning' | 'accent' | 'neutral' | 'danger';

const pillVariants = cva(
  'inline-flex h-7 shrink-0 items-center gap-2 rounded-full px-2.5 text-caption font-semibold whitespace-nowrap',
  {
    variants: {
      tone: {
        success: 'bg-brand-tint text-brand',
        warning: 'bg-warning-tint text-warning',
        accent: 'bg-session-after-tint text-session-after',
        neutral: 'bg-session-closed-tint text-session-closed',
        danger: 'bg-danger-tint text-danger',
      },
      glass: { true: 'border border-glass-1 shadow-chip glass-blur-m', false: '' },
    },
    defaultVariants: { glass: false },
  },
);

type StatusPillProps = {
  tone: StatusTone;
  /** dot: static; pulse: live dot; spinner: in progress; or any icon. */
  indicator?: 'dot' | 'pulse' | 'spinner' | ReactNode;
  children: ReactNode;
  role?: 'status';
  /** Glass blur; only when the pill sits in the top bar (fixed chrome). */
  glass?: boolean;
  className?: string;
};

/** Generic base of MarketPill and ConnectionBadge. */
export function StatusPill({
  tone,
  indicator = 'dot',
  children,
  role,
  glass = false,
  className,
}: StatusPillProps) {
  let mark: ReactNode;
  if (indicator === 'dot' || indicator === 'pulse') {
    mark = (
      <span
        aria-hidden="true"
        className={cn(
          'size-1.75 rounded-full bg-current',
          indicator === 'pulse' && 'animate-live-pulse',
        )}
      />
    );
  } else if (indicator === 'spinner') {
    mark = <Spinner />;
  } else {
    mark = (
      <span aria-hidden="true" className="[&_svg]:size-3">
        {indicator}
      </span>
    );
  }
  return (
    <span role={role} className={cn(pillVariants({ tone, glass }), className)}>
      {mark}
      {children}
    </span>
  );
}
