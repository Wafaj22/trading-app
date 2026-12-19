import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

type StarButtonProps = {
  /** In the watchlist. */
  on: boolean;
  /** Stock name or symbol, for the screen-reader label. */
  name: string;
  disabled?: boolean;
  onToggle: () => void;
  className?: string;
};

/** Adds or removes a stock from the watchlist. Pops when turned on. */
export function StarButton({ on, name, disabled, onToggle, className }: StarButtonProps) {
  return (
    <button
      type="button"
      data-component="StarButton"
      data-variant={disabled ? 'disabled' : on ? 'on' : 'off'}
      aria-label={on ? `Remove ${name} from watchlist` : `Add ${name} to watchlist`}
      aria-pressed={on}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-fg-primary outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-30',
        className,
      )}
    >
      <Star
        aria-hidden="true"
        strokeWidth={1.8}
        className={cn('size-5.5', on ? 'animate-star-pop fill-current' : 'fill-none')}
      />
    </button>
  );
}
