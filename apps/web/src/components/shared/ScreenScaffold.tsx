import type { ReactNode, Ref } from 'react';
import { cn } from '@/lib/utils';

type ScreenScaffoldProps = {
  topBar?: ReactNode;
  /** Leave room at the bottom for the tab bar (rendered by the layout, see TabBarDock). */
  tabBarSpace?: boolean;
  /** Fixed overlays above content (banners, floating back button). */
  overlay?: ReactNode;
  children: ReactNode;
  /** The scrolling content element (e.g. for a virtual list inside the screen). */
  scrollRef?: Ref<HTMLDivElement>;
  className?: string;
};

/** Full-height screen: scrolling content and sticky top bar. */
export function ScreenScaffold({
  topBar,
  tabBarSpace,
  overlay,
  children,
  scrollRef,
  className,
}: ScreenScaffoldProps) {
  return (
    <div
      data-component="ScreenScaffold"
      className={cn(
        'relative flex h-screen-kb flex-col overflow-hidden bg-surface pt-safe text-fg-primary',
        className,
      )}
    >
      <div ref={scrollRef} className={cn('flex-1 overflow-y-auto', tabBarSpace && 'pb-tab-bar')}>
        {topBar}
        <main>{children}</main>
      </div>
      {overlay}
    </div>
  );
}
