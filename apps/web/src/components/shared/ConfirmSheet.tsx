import type { ReactNode } from 'react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';

type ConfirmSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  tone?: 'destructive' | 'default';
  pending?: boolean;
};

/** Confirm/cancel sheet (UnlinkSheet.dc.html). */
export function ConfirmSheet({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  tone = 'destructive',
  pending = false,
}: ConfirmSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        data-component="ConfirmSheet"
        className="border border-glass-1 bg-glass-1 px-5 pb-7 glass-blur-l"
      >
        <DrawerTitle className="mt-4 font-bold">{title}</DrawerTitle>
        {description && (
          <DrawerDescription className="mt-2 leading-5">{description}</DrawerDescription>
        )}
        <Button
          variant={tone}
          size="lg"
          className="mt-5 w-full"
          disabled={pending}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <DrawerClose asChild>
          <Button variant="text" className="mt-1.5 w-full">
            {cancelLabel}
          </Button>
        </DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}
