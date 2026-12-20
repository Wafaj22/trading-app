import { useDevCrashStore, type DevCrashTarget } from '@/stores/dev-crash-store';

/**
 * Dev only: throws during render once when the scenario panel asks `target` to crash,
 * to check the error boundaries. Does nothing in production builds.
 */
export function useDevCrash(target: DevCrashTarget): void {
  const requested = useDevCrashStore((s) => s.target === target);
  if (!import.meta.env.DEV || !requested) return;
  // Clear after this render so "Try again" recovers.
  queueMicrotask(() => useDevCrashStore.getState().clear());
  throw new Error(`Dev crash: ${target}`);
}
