import type { ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

type EmptyStateLayout = 'page' | 'section' | 'inline' | 'panel';

const rootVariants = cva('', {
  variants: {
    layout: {
      page: 'flex flex-col items-center px-8 text-center',
      section: 'flex flex-col items-center px-4 py-8 text-center text-fg-secondary',
      inline: 'flex items-center gap-3 border-b border-border py-3',
      panel:
        'flex h-50 flex-col items-center justify-center rounded-md bg-surface-muted px-6 text-center',
    },
  },
});

const iconVariants = cva('flex shrink-0 items-center justify-center text-fg-secondary', {
  variants: {
    layout: {
      page: 'size-22 rounded-full bg-surface-subtle [&_svg]:size-10',
      section: 'size-14 rounded-full bg-surface-subtle [&_svg]:size-6',
      inline: 'size-10 rounded-md bg-surface-subtle [&_svg]:size-5',
      panel: 'text-fg-tertiary [&_svg]:size-7',
    },
  },
});

const titleVariants = cva('font-semibold text-fg-primary', {
  variants: {
    layout: {
      page: 'mt-5 mb-1.5 text-heading font-bold',
      section: 'mt-3 text-title',
      inline: 'text-body',
      panel: 'mt-2 text-body',
    },
  },
});

const descriptionVariants = cva('text-fg-secondary', {
  variants: {
    layout: {
      page: 'text-body leading-relaxed',
      section: 'mt-1 text-body leading-relaxed',
      inline: 'text-label',
      panel: 'mt-1 text-label',
    },
  },
});

type EmptyStateProps = {
  /** page: full screen; section: inside a list; inline: list row; panel: fills a box (chart). */
  layout?: EmptyStateLayout;
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** A Button (or Button asChild link) shown under the text. */
  action?: ReactNode;
  titleAs?: 'h1' | 'h2' | 'h3' | 'div';
  className?: string;
};

export function EmptyState({
  layout = 'section',
  icon,
  title,
  description,
  action,
  titleAs,
  className,
}: EmptyStateProps) {
  const Title = titleAs ?? (layout === 'page' ? 'h2' : 'div');
  const text = (
    <>
      <Title className={titleVariants({ layout })}>{title}</Title>
      {description && <p className={descriptionVariants({ layout })}>{description}</p>}
    </>
  );
  return (
    <div data-component="EmptyState" className={cn(rootVariants({ layout }), className)}>
      <div aria-hidden="true" className={iconVariants({ layout })}>
        {icon}
      </div>
      {layout === 'inline' ? <div>{text}</div> : text}
      {action && <div className={layout === 'page' ? 'mt-6' : 'mt-4'}>{action}</div>}
    </div>
  );
}
