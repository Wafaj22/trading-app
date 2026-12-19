import { useEffect } from 'react';
import { backStack } from '@/core/back-stack';
import { useSearchSheetStore } from '@/stores/search-sheet-store';

/** Opens the search sheet; for buttons. Does not re-render on open/close. */
export function useOpenSearchSheet(): () => void {
  return useSearchSheetStore((s) => s.show);
}

/** Open state for the sheet itself; the back button closes it. */
export function useSearchSheetState(): { open: boolean; hide: () => void } {
  const open = useSearchSheetStore((s) => s.open);
  const hide = useSearchSheetStore((s) => s.hide);
  useEffect(() => (open ? backStack.push(hide) : undefined), [open, hide]);
  return { open, hide };
}
