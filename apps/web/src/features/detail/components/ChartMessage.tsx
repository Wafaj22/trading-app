import { ChartLine, CircleAlert } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';

type ChartMessageProps = {
  variant: 'empty' | 'error';
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
};

/** Fills the chart box when there is no history or it failed to load (DetailNoData.dc.html). */
export function ChartMessage({
  variant,
  title,
  description,
  retryLabel,
  onRetry,
}: ChartMessageProps) {
  return (
    <div data-variant="chart" role={variant === 'error' ? 'alert' : undefined} className="mx-5">
      <EmptyState
        layout="panel"
        icon={variant === 'error' ? <CircleAlert /> : <ChartLine />}
        title={title}
        description={description}
        action={
          onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          )
        }
      />
    </div>
  );
}
