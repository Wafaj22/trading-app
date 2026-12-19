import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ScreenScaffoldProps = {
  topBar?: ReactNode;
  tabBar?: ReactNode;
  /** Fixed overlays above content (banners, floating back button). */
  overlay?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Full-height screen: scrolling content, sticky top bar, floating tab bar. */
export function ScreenScaffold({
  topBar,
  tabBar,
  overlay,
  children,
  className,
}: ScreenScaffoldProps) {
  return (
    <div
      data-component="ScreenScaffold"
      className={cn(
        'relative flex h-dvh flex-col overflow-hidden bg-surface text-fg-primary',
        className,
      )}
    >
      <div className={cn('flex-1 overflow-y-auto', tabBar && 'pb-24')}>
        {topBar}
        <main>{children}</main>
      </div>
      {overlay}
      {tabBar && <div className="absolute inset-x-5 bottom-4 z-20 pb-safe">{tabBar}</div>}
    </div>
  );
}
