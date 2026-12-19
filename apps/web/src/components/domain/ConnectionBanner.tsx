import { Banner } from '@/components/shared/Banner';
import type { ConnectionState } from '@/view-models/connection';

type ConnectionBannerProps = {
  state: Exclude<ConnectionState, 'live'>;
  /** Time of the last prices when offline, formatted by a view model ("3:42 PM ET"). */
  lastUpdatedText?: string;
  className?: string;
};

/** Floating banner while the price stream is reconnecting or the device is offline. */
export function ConnectionBanner({ state, lastUpdatedText, className }: ConnectionBannerProps) {
  const message =
    state === 'connecting'
      ? 'Connection lost. Trying to reconnect to the price stream…'
      : lastUpdatedText
        ? `You’re offline. Prices shown are from ${lastUpdatedText} and won’t update.`
        : 'You’re offline. Prices won’t update.';
  return (
    <Banner tone={state === 'connecting' ? 'warning' : 'danger'} className={className}>
      {message}
    </Banner>
  );
}
