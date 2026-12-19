import { Button } from '@/components/ui/button';
import { ToggleChip } from '@/components/shared/ToggleChip';
import { cn } from '@/lib/utils';

type ScenarioPanelProps<Id extends string> = {
  options: { id: Id; label: string }[];
  activeId: Id;
  onSelect: (id: Id) => void;
  /** Clears the saved mock watchlist and devices. */
  onReset: () => void;
  className?: string;
};

/** Dev only: pick a mock scenario preset. */
export function ScenarioPanel<Id extends string>({
  options,
  activeId,
  onSelect,
  onReset,
  className,
}: ScenarioPanelProps<Id>) {
  return (
    <section
      data-component="ScenarioPanel"
      aria-label="Mock scenario"
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border bg-surface p-4',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-label font-semibold text-fg-secondary uppercase">Mock scenario</h2>
        <Button variant="text" size="sm" onClick={onReset}>
          Reset data
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <ToggleChip key={o.id} pressed={o.id === activeId} onPressedChange={() => onSelect(o.id)}>
            {o.label}
          </ToggleChip>
        ))}
      </div>
    </section>
  );
}
