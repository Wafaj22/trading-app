import { MISSING } from '@trading/shared-domain';

/** A display-ready string; missing values carry a screen-reader label. */
export type DisplayText = { text: string; ariaLabel?: string };

export const NOT_AVAILABLE = 'Not available';

/** Wraps a formatted string, labelling "—" as "Not available". */
export const display = (text: string): DisplayText =>
  text === MISSING ? { text, ariaLabel: NOT_AVAILABLE } : { text };
