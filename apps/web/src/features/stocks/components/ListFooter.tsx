import { Spinner } from '@/components/shared/Spinner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ListFooterState = 'loading' | 'end' | 'error';

type ListFooterProps = {
  state: ListFooterState;
  /** "Loading more…", "You’ve seen all 120 stocks", "Couldn’t load more stocks". */
  text: string;
  onRetry?: () => void;
  className?: string;
};

/** Caption under a list: loading more, end of list, or error with retry. */
export function ListFooter({ state, text, onRetry, className }: ListFooterProps) {
  return (
    <div
      data-component="ListFooter"
      data-variant={state}
      role={state === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-center justify-center gap-2 px-5 pt-4 pb-2 text-center text-caption text-fg-tertiary',
        className,
      )}
    >
      {state === 'loading' && <Spinner />}
      <span>{text}</span>
      {state === 'error' && onRetry && (
        <Button variant="text" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
