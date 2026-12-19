import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

// Visual track is 51×31; the root keeps a 44px-tall tap area.
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'group relative inline-flex h-11 w-13 shrink-0 cursor-pointer items-center outline-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="flex h-7.5 w-12.5 items-center rounded-full bg-track-active p-0.5 transition-colors duration-fast ease-standard group-focus-visible:ring-2 group-focus-visible:ring-ring group-data-[state=checked]:bg-brand"
      >
        <SwitchPrimitive.Thumb className="block size-6.5 rounded-full bg-surface shadow-thumb transition-transform duration-fast ease-spring data-[state=checked]:translate-x-5" />
      </span>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
