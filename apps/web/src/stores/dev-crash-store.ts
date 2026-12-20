import { create } from 'zustand';

/** Places the dev scenario panel can make throw during render. */
export type DevCrashTarget = 'chart' | 'screen' | 'shell';

type DevCrashStore = {
  target: DevCrashTarget | null;
  crash(target: DevCrashTarget): void;
  clear(): void;
};

/** Dev only: the next render crash requested from the scenario panel. */
export const useDevCrashStore = create<DevCrashStore>()((set) => ({
  target: null,
  crash: (target) => set({ target }),
  clear: () => set({ target: null }),
}));
