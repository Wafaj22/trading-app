import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { InlineMessage } from '@/components/shared/InlineMessage';
import { TextField } from '@/components/shared/TextField';
import { Button } from '@/components/ui/button';
import { DEVICE_ID_LENGTH, isDeviceIdComplete, maskDeviceId } from './device-id-mask';
import type { LinkDeviceError } from '../mappers/devices';

type LinkDeviceFormProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  /** Error variant and its message (from linkDeviceErrorText). */
  error?: { variant: LinkDeviceError; message: string };
  pending?: boolean;
  /** Offline: the Link button is disabled; the field stays editable. */
  disabled?: boolean;
  className?: string;
};

/** "Link another device": ID field, Link button and inline error. */
export function LinkDeviceForm({
  value,
  onValueChange,
  onSubmit,
  error,
  pending,
  disabled,
  className,
}: LinkDeviceFormProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const formRef = useRef<HTMLFormElement>(null);
  const [focused, setFocused] = useState(false);
  // The screen scrolls in an inner container, so the browser doesn't bring the
  // field above the keyboard by itself: do it when the viewport shrinks.
  useEffect(() => {
    if (!focused) return;
    const reveal = () => formRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const timer = window.setTimeout(reveal, 300);
    const viewport = window.visualViewport ?? window;
    viewport.addEventListener('resize', reveal);
    return () => {
      window.clearTimeout(timer);
      viewport.removeEventListener('resize', reveal);
    };
  }, [focused]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!pending && !disabled && isDeviceIdComplete(value)) onSubmit();
  };
  return (
    <form
      data-component="LinkDeviceForm"
      data-variant={error?.variant}
      ref={formRef}
      onSubmit={submit}
      noValidate
      className={className}
    >
      <label
        data-component="LinkDeviceForm"
        data-part="label"
        htmlFor={id}
        className="mt-4 block text-label font-semibold text-fg-primary"
      >
        Link another device
      </label>
      <div data-component="LinkDeviceForm" data-part="field" className="mt-1.5 flex gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            id={id}
            aria-label="Device ID"
            placeholder="XXXX-XXXX"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            value={value}
            maxLength={DEVICE_ID_LENGTH}
            onChange={(e) => onValueChange(maskDeviceId(e.target.value))}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onPaste={(e) => {
              e.preventDefault();
              onValueChange(maskDeviceId(e.clipboardData.getData('text')));
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="w-full uppercase tabular-nums"
          />
        </div>
        <Button
          type="submit"
          disabled={pending || disabled || !isDeviceIdComplete(value)}
          className="h-12 px-5"
        >
          Link
        </Button>
      </div>
      {error && (
        <div id={errorId}>
          <InlineMessage className="mt-1.5">{error.message}</InlineMessage>
        </div>
      )}
    </form>
  );
}
