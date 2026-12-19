import type { ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

type StatusTone = 'success' | 'warning' | 'accent' | 'neutral' | 'danger';

const pillVariants = cva(
  'inline-flex h-7 shrink-0 items-center gap-2 rounded-full border border-glass-1 px-2.5 text-caption font-semibold whitespace-nowrap shadow-chip glass-blur-m',
  {
    variants: {
      tone: {
        success: 'bg-brand-tint text-brand',
        warning: 'bg-warning-tint text-warning',
        accent: 'bg-session-after-tint text-session-after',
        neutral: 'bg-session-closed-tint text-session-closed',
        danger: 'bg-danger-tint text-danger',
      },
    },
  },
);

type StatusPillProps = {
  tone: StatusTone;
  /** dot: static; pulse: live dot; spinner: in progress; or any icon. */
  indicator?: 'dot' | 'pulse' | 'spinner' | ReactNode;
  children: ReactNode;
  role?: 'status';
  className?: string;
};

/** Generic base of MarketPill and ConnectionBadge. Sits in the top bar (fixed chrome). */
export function StatusPill({
  tone,
  indicator = 'dot',
  children,
  role,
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
    <span role={role} className={cn(pillVariants({ tone }), className)}>
      {mark}
      {children}
    </span>
  );
}
