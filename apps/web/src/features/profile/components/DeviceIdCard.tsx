import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { DeviceIdVM } from '../mappers/devices';

type DeviceIdCardProps = {
  device: DeviceIdVM;
  /** Shows "Copied ✓" for a moment after copying. */
  copied: boolean;
  onCopy: () => void;
  className?: string;
};

/** This device's ID with a copy button and a hint. */
export function DeviceIdCard({ device, copied, onCopy, className }: DeviceIdCardProps) {
  return (
    <div className={className}>
      <div
        data-component="DeviceIdCard"
        className="mt-3.5 flex items-center justify-between gap-3 border-t border-border pt-3.5"
      >
        <div>
          <div className="text-caption text-fg-secondary">This device ID</div>
          <div
            aria-label={device.ariaLabel}
            className="mt-0.5 text-heading font-bold tracking-wider tabular-nums"
          >
            {device.idText}
          </div>
        </div>
        <Button
          variant="outline"
          onClick={onCopy}
          aria-live="polite"
          className={cn('min-w-21', copied && 'text-brand')}
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </Button>
      </div>
      <p className="mt-1.5 text-caption text-fg-secondary">
        Enter this ID on another device to share your watchlist.
      </p>
    </div>
  );
}
