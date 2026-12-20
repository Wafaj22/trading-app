import { Button } from '@/components/ui/button';
import { ToggleChip } from '@/components/shared/ToggleChip';
import { cn } from '@/lib/utils';

type ScenarioPanelProps<Id extends string, Crash extends string = string> = {
  options: { id: Id; label: string }[];
  activeId: Id;
  onSelect: (id: Id) => void;
  /** Clears the saved mock watchlist and devices. */
  onReset: () => void;
  /** Places that can be made to throw during render, to check the error boundaries. */
  crashTargets?: { id: Crash; label: string }[];
  onCrash?: (target: Crash) => void;
  className?: string;
};

/** Dev only: pick a mock scenario preset. */
export function ScenarioPanel<Id extends string, Crash extends string = string>({
  options,
  activeId,
  onSelect,
  onReset,
  crashTargets,
  onCrash,
  className,
}: ScenarioPanelProps<Id, Crash>) {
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
      {crashTargets && onCrash && (
        <div className="flex flex-col gap-2">
          <h3 className="text-label font-semibold text-fg-secondary uppercase">Crash on render</h3>
          <div className="flex flex-wrap gap-2">
            {crashTargets.map((t) => (
              <Button key={t.id} variant="outline" size="sm" onClick={() => onCrash(t.id)}>
                {t.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
