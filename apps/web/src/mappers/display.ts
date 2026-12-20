import { MISSING } from './format';

/** A display-ready string; missing values carry a screen-reader label. */
export type DisplayText = { text: string; ariaLabel?: string };

const NOT_AVAILABLE = 'Not available';

/** Wraps a formatted string, labelling "—" as "Not available". */
export const display = (text: string): DisplayText =>
  text === MISSING ? { text, ariaLabel: NOT_AVAILABLE } : { text };

/** Where live prices come from; shown next to price times. */
export const PRICE_SOURCE = 'IEX';
