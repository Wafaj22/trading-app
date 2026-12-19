import { cn } from '@/lib/utils';

type SpinnerProps = { className?: string; label?: string };

/** Ring from the "Connecting…" badge (States.dc.html .spin). Inherits colour from text. */
export function Spinner({ className, label }: SpinnerProps) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'inline-block size-2.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent',
        className,
      )}
    />
  );
}
