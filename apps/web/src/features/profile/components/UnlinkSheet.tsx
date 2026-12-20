import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import type { LinkedDeviceVM } from '../mappers/devices';

type UnlinkSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Kept after closing so the text stays during the closing animation. */
  device: LinkedDeviceVM | null;
  title: string;
  warning: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  pending: boolean;
};

/** Confirm before unlinking a device (UnlinkSheet.dc.html). */
export function UnlinkSheet({ device, title, warning, ...props }: UnlinkSheetProps) {
  return (
    <ConfirmSheet
      {...props}
      tone="destructive"
      title={title}
      description={
        <>
          <span className="tabular-nums">{device?.subText}</span>
          <br />
          {warning}
        </>
      }
    />
  );
}
