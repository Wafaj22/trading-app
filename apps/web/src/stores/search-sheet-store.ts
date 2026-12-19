import { create } from 'zustand';

type SearchSheetStore = {
  open: boolean;
  show(): void;
  hide(): void;
};

/** Whether the search sheet is open. Read it with selectors, never the whole store. */
export const useSearchSheetStore = create<SearchSheetStore>()((set) => ({
  open: false,
  show: () => set({ open: true }),
  hide: () => set({ open: false }),
}));
