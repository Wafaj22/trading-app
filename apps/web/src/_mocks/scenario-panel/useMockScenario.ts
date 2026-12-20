import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useSyncExternalStore } from 'react';
import {
  getScenarioId,
  mockStorage,
  SCENARIO_PRESETS,
  setScenario,
  subscribeScenario,
  type ScenarioId,
} from '@/_mocks';
import { useDevCrashStore, type DevCrashTarget } from '@/stores/dev-crash-store';

type ScenarioOption = { id: ScenarioId; label: string };

const CRASH_TARGETS: { id: DevCrashTarget; label: string }[] = [
  { id: 'chart', label: 'Chart' },
  { id: 'screen', label: 'Screen' },
  { id: 'shell', label: 'App' },
];

const OPTIONS: ScenarioOption[] = SCENARIO_PRESETS.map(({ id, label }) => ({ id, label }));

/** Dev only: active mock scenario; switching refetches every query (the socket reconnects itself). */
export function useMockScenario(): {
  options: ScenarioOption[];
  activeId: ScenarioId;
  select: (id: ScenarioId) => void;
  resetData: () => void;
  crashTargets: typeof CRASH_TARGETS;
  crash: (target: DevCrashTarget) => void;
} {
  const queryClient = useQueryClient();
  const activeId = useSyncExternalStore(subscribeScenario, getScenarioId);
  const select = useCallback(
    (id: ScenarioId) => {
      setScenario(id);
      void queryClient.invalidateQueries();
    },
    [queryClient],
  );
  const resetData = useCallback(() => {
    mockStorage.reset();
    void queryClient.invalidateQueries();
  }, [queryClient]);
  const crash = useDevCrashStore((s) => s.crash);
  return { options: OPTIONS, activeId, select, resetData, crashTargets: CRASH_TARGETS, crash };
}
