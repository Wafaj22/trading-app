/** Shown for any missing value. */
export const MISSING = '—';

export type Maybe<T> = T | null | undefined;

/** True for a usable finite number. */
export const isPresent = (v: Maybe<number>): v is number =>
  typeof v === 'number' && Number.isFinite(v);

/** A display-ready string; missing values carry a screen-reader label. */
export type DisplayText = { text: string; ariaLabel?: string };

const NOT_AVAILABLE = 'Not available';

/** Wraps a formatted string, labelling "—" as "Not available". */
export const display = (text: string): DisplayText =>
  text === MISSING ? { text, ariaLabel: NOT_AVAILABLE } : { text };
