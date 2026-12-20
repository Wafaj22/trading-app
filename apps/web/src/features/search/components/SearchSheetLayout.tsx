import type { ReactNode } from 'react';
import { BottomSheet } from '@/components/shared/BottomSheet';
import { TextField } from '@/components/shared/TextField';
import { Button } from '@/components/ui/button';
import type { SearchFiltersVM, SearchFlag } from '../mappers/search';
import { SearchFilters } from './SearchFilters';

type SearchSheetFrameProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** SearchSheetLayout; mounted only while open or animating closed. */
  children: ReactNode;
};

/**
 * The sheet itself (SearchSheet.dc.html). Stays rendered; vaul mounts the content while
 * open and through the closing animation, so both opening and closing animate.
 */
export function SearchSheetFrame({ open, onClose, title, children }: SearchSheetFrameProps) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={title}
      hideTitle
      className="h-sheet"
    >
      {children}
    </BottomSheet>
  );
}

type SearchSheetLayoutProps = {
  onClose: () => void;
  copy: {
    fieldLabel: string;
    placeholder: string;
    cancel: string;
    exchangeLabel: string;
  };
  query: string;
  onQueryChange: (query: string) => void;
  /** Marks the field invalid (SearchInvalid). */
  invalid: boolean;
  filters: SearchFiltersVM;
  onExchangeChange: (exchange: string) => void;
  onFlagToggle: (flag: SearchFlag) => void;
  /** "12 results"; omitted while there is no list. */
  resultsTitle?: string;
  /** Hint, results, skeleton, error or empty state. */
  children: ReactNode;
};

/** Sheet content: field + Cancel, filters, results area. */
export function SearchSheetLayout({
  onClose,
  copy,
  query,
  onQueryChange,
  invalid,
  filters,
  onExchangeChange,
  onFlagToggle,
  resultsTitle,
  children,
}: SearchSheetLayoutProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-5 pt-4 pb-5">
      <TextField
        variant="search"
        aria-label={copy.fieldLabel}
        placeholder={copy.placeholder}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="search"
        trailing={
          <Button variant="text" onClick={onClose}>
            {copy.cancel}
          </Button>
        }
      />
      <div className="mt-4 mb-1.5 text-caption font-semibold text-fg-secondary">
        {copy.exchangeLabel}
      </div>
      <SearchFilters
        filters={filters}
        onExchangeChange={onExchangeChange}
        onFlagToggle={onFlagToggle}
      />
      {resultsTitle && (
        <h2 className="mt-4 mb-1 text-title font-semibold tabular-nums" aria-live="polite">
          {resultsTitle}
        </h2>
      )}
      <div className="-mx-5 min-h-0 flex-1 overflow-y-auto px-5">{children}</div>
    </div>
  );
}
