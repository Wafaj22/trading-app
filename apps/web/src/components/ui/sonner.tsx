import { Toaster as Sonner, type ToasterProps } from 'sonner';

// Top of the screen, below the notch / status bar (see globals.css).
const TOAST_OFFSET = {
  top: 'var(--toast-offset-top)',
  left: 'var(--toast-offset-x)',
  right: 'var(--toast-offset-x)',
};

// Base theme only; styled success/error toasts come with the Toast component.
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-center"
      offset={TOAST_OFFSET}
      mobileOffset={TOAST_OFFSET}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'rounded-lg border border-border bg-glass-3 text-body text-fg-primary shadow-banner backdrop-blur-l',
          description: 'text-fg-secondary',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
