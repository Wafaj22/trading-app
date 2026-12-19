import { cn } from '@/lib/utils';
import { LoadingBar } from './LoadingBar';
import { SplashLogo } from './SplashLogo';

/** Launch screen: centred logo, loading bar near the bottom. */
export function SplashScreen({ className }: { className?: string }) {
  return (
    <div
      data-screen="Splash"
      className={cn(
        'relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-background',
        className,
      )}
    >
      <SplashLogo />
      <LoadingBar className="absolute bottom-splash-bar left-1/2 -translate-x-1/2" />
    </div>
  );
}
