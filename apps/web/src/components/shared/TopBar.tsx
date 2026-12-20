import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TopBarProps = {
  /** Centre content: a heading, or a Logo inside an h1. */
  title: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Optional row under the title (status pills). */
  children?: ReactNode;
  className?: string;
};

export function TopBar({ title, leading, trailing, children, className }: TopBarProps) {
  return (
    <div data-component="TopBar" className={cn('sticky top-0 z-10 bg-topbar', className)}>
      <header className="grid min-h-11 grid-cols-[auto_1fr_auto] items-center gap-2 px-5 pt-5 pb-2.5">
        <div className="flex size-11 items-center">{leading}</div>
        <div className="flex justify-center">{title}</div>
        <div className="flex size-11 items-center justify-end">{trailing}</div>
      </header>
      {children && <div className="flex items-center gap-2 px-5 pb-3">{children}</div>}
    </div>
  );
}
