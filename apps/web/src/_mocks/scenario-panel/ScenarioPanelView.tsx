import { useMockScenario } from './useMockScenario';
import { ScenarioPanel } from './ScenarioPanel';

/** Connected ScenarioPanel (step 9 mounts it as a floating dev overlay). */
export function ScenarioPanelView({ className }: { className?: string }) {
  const { options, activeId, select, resetData, crashTargets, crash } = useMockScenario();
  return (
    <ScenarioPanel
      options={options}
      activeId={activeId}
      onSelect={select}
      onReset={resetData}
      crashTargets={crashTargets}
      onCrash={crash}
      className={className}
    />
  );
}
