import { isPresent, type Maybe } from './missing';

export type PriceDelta = 'up' | 'down' | 'none';

/** Direction of a live price tick, for the flash animation. */
export function priceDelta(prev: Maybe<number>, next: Maybe<number>): PriceDelta {
  if (!isPresent(prev) || !isPresent(next) || prev === next) return 'none';
  return next > prev ? 'up' : 'down';
}
