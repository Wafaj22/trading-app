import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const bannerVariants = cva(
  'flex items-center gap-3 rounded-lg border border-glass-1 px-3.5 py-3 text-body leading-snug shadow-banner glass-blur-l',
  {
    variants: {
      tone: {
        warning: 'bg-warning-surface text-warning-strong',
        danger: 'bg-danger-surface text-danger',
        success: 'bg-success-surface text-fg-primary',
      },
    },
  },
);

type BannerProps = {
  tone: 'warning' | 'danger' | 'success';
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Floating message over content. Generic base of ConnectionBanner. */
export function Banner({ tone, icon, children, className }: BannerProps) {
  return (
    <div role="alert" className={cn(bannerVariants({ tone }), className)}>
      <span aria-hidden="true" className="shrink-0 [&_svg]:size-4.5">
        {icon ?? <CircleAlert />}
      </span>
      <span>{children}</span>
    </div>
  );
}
