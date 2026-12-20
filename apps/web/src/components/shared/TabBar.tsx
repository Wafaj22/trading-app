import type { MouseEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { DefaultLink, type LinkComponent } from './DefaultLink';

type TabBarItem = { key: string; label: string; href: string; icon: ReactNode };

type TabBarProps = {
  items: readonly TabBarItem[];
  activeKey: string;
  onNavigate?: (item: TabBarItem, event: MouseEvent<HTMLAnchorElement>) => void;
  'aria-label': string;
  /** Router link; defaults to `<a>`. */
  linkComponent?: LinkComponent;
  className?: string;
};

/** Floating glass dock with a sliding pill. */
export function TabBar({
  items,
  activeKey,
  onNavigate,
  linkComponent: Link = DefaultLink,
  className,
  ...props
}: TabBarProps) {
  const index = Math.max(
    0,
    items.findIndex((i) => i.key === activeKey),
  );
  return (
    <nav
      data-component="TabBar"
      aria-label={props['aria-label']}
      className={cn(
        'h-16 rounded-full border border-glass-1 bg-glass-2 p-1.5 shadow-dock glass-blur-l',
        className,
      )}
    >
      <div className="relative flex h-full">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-full border border-glass-2 bg-track-active shadow-pill transition-transform duration-base ease-spring"
          style={{ width: `${100 / items.length}%`, transform: `translateX(${index * 100}%)` }}
        />
        {items.map((item) => {
          const active = item.key === activeKey;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate ? (e) => onNavigate(item, e) : undefined}
              className={cn(
                'relative z-1 flex flex-1 flex-col items-center justify-center gap-1 rounded-full text-caption font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5.5',
                active ? 'font-semibold text-fg-primary' : 'text-fg-secondary',
              )}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export type { TabBarItem };
