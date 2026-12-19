import { cn } from '@/lib/utils';

type LoadingBarProps = { className?: string };

/** Small indeterminate bar under the splash logo; hidden with reduced motion. */
export function LoadingBar({ className }: LoadingBarProps) {
  return (
    <div
      data-component="LoadingBar"
      role="progressbar"
      aria-label="Loading"
      className={cn(
        'h-0.75 w-12 animate-loading-in overflow-hidden rounded-xs bg-border motion-reduce:hidden',
        className,
      )}
    >
      <i className="block h-full w-2/5 animate-loading-bar rounded-xs bg-brand" />
    </div>
  );
}
