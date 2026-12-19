import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type ErrorBlockProps = {
  title: ReactNode;
  description?: ReactNode;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
};

/** Section-level error card (DetailNoData.dc.html, variant key-stats). */
export function ErrorBlock({
  title,
  description,
  retryLabel = 'Try again',
  onRetry,
  className,
}: ErrorBlockProps) {
  return (
    <Card
      data-component="ErrorBlock"
      role="alert"
      className={cn('flex flex-col items-center px-4 py-6 text-center', className)}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-danger-tint">
        <CircleAlert aria-hidden="true" className="size-5.5 text-danger" />
      </div>
      <div className="mt-3 text-title font-semibold">{title}</div>
      {description && (
        <p className="mt-1 text-label leading-relaxed text-fg-secondary">{description}</p>
      )}
      {onRetry && (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </Card>
  );
}
