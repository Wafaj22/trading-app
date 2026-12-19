import { Star } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';

type WatchlistEmptyProps = {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
};

/** EmptyState, watchlist variant (WatchlistEmpty.dc.html). */
export function WatchlistEmpty({ title, description, actionLabel, onAction }: WatchlistEmptyProps) {
  return (
    <EmptyState
      layout="page"
      icon={<Star />}
      title={title}
      description={description}
      action={
        <Button size="lg" onClick={onAction}>
          {actionLabel}
        </Button>
      }
      className="pt-18"
    />
  );
}
