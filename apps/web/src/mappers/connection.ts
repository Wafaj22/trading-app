import { isPresent } from './missing';
import { formatMarketTime } from './time';

/** Price feed connection state, shown by ConnectionBadge and ConnectionBanner. */
export type ConnectionState = 'live' | 'connecting' | 'offline';

type ConnectionInputs = {
  online: boolean;
  socket: 'idle' | 'connecting' | 'open' | 'closed';
  upstreamConnected: boolean;
};

/** Offline device → offline; open socket with upstream feed → live; anything else → connecting. */
export function toConnectionState({
  online,
  socket,
  upstreamConnected,
}: ConnectionInputs): ConnectionState {
  if (!online) return 'offline';
  if (socket === 'open' && upstreamConnected) return 'live';
  return 'connecting';
}

/** Time of the newest price, for the offline banner ("3:42 PM ET"); undefined when no price has arrived. */
export function toLastUpdatedText(newestUpdatedAt: number | null): string | undefined {
  return isPresent(newestUpdatedAt) ? formatMarketTime(newestUpdatedAt) : undefined;
}
