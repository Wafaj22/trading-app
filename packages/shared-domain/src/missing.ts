/** Shown for any missing value. */
export const MISSING = '—';

export type Maybe<T> = T | null | undefined;

/** True for a usable finite number. */
export const isPresent = (v: Maybe<number>): v is number =>
  typeof v === 'number' && Number.isFinite(v);
