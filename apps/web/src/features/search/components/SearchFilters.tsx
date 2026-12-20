import { ToggleChip } from '@/components/shared/ToggleChip';
import type { SearchFiltersVM, SearchFlag } from '../mappers/search';

type SearchFiltersProps = {
  filters: SearchFiltersVM;
  onExchangeChange: (exchange: string) => void;
  onFlagToggle: (flag: SearchFlag) => void;
  className?: string;
};

const ROW = 'no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1';

/** Exchange chips (one at a time) and asset-flag chips (any number). */
export function SearchFilters({
  filters,
  onExchangeChange,
  onFlagToggle,
  className,
}: SearchFiltersProps) {
  return (
    <div className={className}>
      <div data-component="SearchFilters" role="group" aria-label="Exchange" className={ROW}>
        {filters.exchanges.map((e) => (
          <ToggleChip
            key={e.value}
            pressed={e.pressed}
            onPressedChange={() => onExchangeChange(e.value)}
          >
            {e.label}
          </ToggleChip>
        ))}
      </div>
      <div className="mt-3 mb-1.5 text-caption font-semibold text-fg-secondary">Asset flags</div>
      <div data-component="SearchFilters" role="group" aria-label="Asset flags" className={ROW}>
        {filters.flags.map((f) => (
          <ToggleChip
            key={f.value}
            pressed={f.pressed}
            onPressedChange={() => onFlagToggle(f.value)}
          >
            {f.label}
          </ToggleChip>
        ))}
      </div>
    </div>
  );
}
