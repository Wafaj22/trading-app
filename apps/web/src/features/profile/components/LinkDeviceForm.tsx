import { useId, type FormEvent } from 'react';
import { InlineMessage } from '@/components/shared/InlineMessage';
import { TextField } from '@/components/shared/TextField';
import { Button } from '@/components/ui/button';
import {
  DEVICE_ID_LENGTH,
  isDeviceIdComplete,
  maskDeviceId,
} from '@/features/profile/device-id-mask';
import type { LinkDeviceError } from '@/view-models';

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
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!pending && !disabled && isDeviceIdComplete(value)) onSubmit();
  };
  return (
    <form
      data-component="LinkDeviceForm"
      data-variant={error?.variant}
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
