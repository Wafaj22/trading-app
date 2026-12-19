import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SectionHeaderProps =
  | { variant?: 'default'; title: ReactNode; trailing?: ReactNode; className?: string }
  | { variant: 'count'; children: ReactNode; className?: string };

export function SectionHeader(props: SectionHeaderProps) {
  if (props.variant === 'count') {
    return (
      <div
        data-component="SectionHeader"
        data-variant="count"
        className={cn('px-5 pb-1.5 text-label text-fg-secondary tabular-nums', props.className)}
      >
        {props.children}
      </div>
    );
  }
  return (
    <div
      data-component="SectionHeader"
      className={cn('flex items-baseline justify-between px-5 pt-4 pb-2.5', props.className)}
    >
      <h2 className="text-title font-semibold">{props.title}</h2>
      {props.trailing && <span className="text-caption text-fg-tertiary">{props.trailing}</span>}
    </div>
  );
}
