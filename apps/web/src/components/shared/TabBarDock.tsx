import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type TabBarDockProps = { children: ReactNode; className?: string };

/** Floats the tab bar at the bottom of the viewport, above the home indicator. */
export function TabBarDock({ children, className }: TabBarDockProps) {
  return (
    <div
      data-part="tab-bar-dock"
      className={cn('fixed inset-x-5 bottom-4 z-20 pb-safe', className)}
    >
      {children}
    </div>
  );
}
