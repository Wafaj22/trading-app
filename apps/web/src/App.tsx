import { lazy, Suspense } from 'react';
import { RouterProvider } from 'react-router';
import { Toaster } from '@/components/ui/sonner';
import { router } from './router';

// Dev-only mock scenario overlay; dropped from production builds.
const ScenarioOverlay = import.meta.env.DEV
  ? lazy(() =>
      import('./_mocks/scenario-panel/ScenarioOverlay').then((m) => ({
        default: m.ScenarioOverlay,
      })),
    )
  : null;

export function App() {
  return (
    <>
      <Suspense fallback={null}>
        <RouterProvider router={router} />
        {ScenarioOverlay && <ScenarioOverlay />}
      </Suspense>
      <Toaster />
    </>
  );
}
