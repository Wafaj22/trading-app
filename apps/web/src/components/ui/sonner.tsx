import { Toaster as Sonner, type ToasterProps } from 'sonner';

// Base theme only; styled success/error toasts come with the Toast component.
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-center"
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
