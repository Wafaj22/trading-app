import { useCallback, useState } from 'react';

/** Open state for a sheet; pass `open` / `onOpenChange` to the sheet. */
export function useSheet(initial = false) {
  const [open, onOpenChange] = useState(initial);
  const show = useCallback(() => onOpenChange(true), []);
  const hide = useCallback(() => onOpenChange(false), []);
  return { open, onOpenChange, show, hide };
}
