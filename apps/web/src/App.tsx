import { lazy, Suspense } from 'react';
import { Toaster } from '@/components/ui/sonner';

// Dev-only gallery; the import.meta.env.DEV guard drops it from production builds.
const UiGallery = import.meta.env.DEV
  ? lazy(() => import('./dev/UiGallery').then((m) => ({ default: m.UiGallery })))
  : null;

export function App() {
  if (UiGallery && window.location.pathname === '/dev/ui') {
    return (
      <Suspense fallback={null}>
        <UiGallery />
      </Suspense>
    );
  }
  return <Toaster />;
}
