import { useCallback, useEffect, useState } from 'react';
import { backStack } from '@/core/back-stack';

/** Open state for a sheet; pass `open` / `onOpenChange` to the sheet. The back button closes it. */
export function useSheet(initial = false) {
  const [open, onOpenChange] = useState(initial);
  const show = useCallback(() => onOpenChange(true), []);
  const hide = useCallback(() => onOpenChange(false), []);
  useEffect(() => (open ? backStack.push(hide) : undefined), [open, hide]);
  return { open, onOpenChange, show, hide };
}
