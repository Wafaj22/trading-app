import { Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { LinkedDeviceVM } from '../mappers/devices';

type LinkedDeviceRowProps = {
  device: LinkedDeviceVM;
  onUnlink: () => void;
  /** Offline: Unlink is disabled. */
  disabled?: boolean;
  className?: string;
};

/** A linked device with an Unlink action (opens the confirm sheet). */
export function LinkedDeviceRow({ device, onUnlink, disabled, className }: LinkedDeviceRowProps) {
  return (
    <div
      data-component="LinkedDeviceRow"
      className={cn('flex items-center gap-3 border-b border-border py-3', className)}
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-muted">
        <Smartphone aria-hidden="true" strokeWidth={1.8} className="size-5 text-fg-secondary" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-body font-semibold">{device.name}</div>
        <div className="truncate text-label text-fg-secondary tabular-nums">{device.subText}</div>
      </div>
      <Button
        variant="outline"
        aria-label={device.unlinkLabel}
        onClick={onUnlink}
        disabled={disabled}
        className="text-danger"
      >
        Unlink
      </Button>
    </div>
  );
}
