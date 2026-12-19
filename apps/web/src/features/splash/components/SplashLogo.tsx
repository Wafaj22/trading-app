import { Logo } from '@/components/shared/Logo';
import { cn } from '@/lib/utils';

type SplashLogoProps = { className?: string };

/** Brand mark that scales in on launch; static with reduced motion. */
export function SplashLogo({ className }: SplashLogoProps) {
  return (
    <div
      data-component="SplashLogo"
      className={cn('animate-splash-logo motion-reduce:animate-none', className)}
    >
      <Logo label="Atlas" className="h-21 w-27" />
    </div>
  );
}
