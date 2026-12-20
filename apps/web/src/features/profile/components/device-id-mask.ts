/** Length of a complete masked device ID ("H7TR-22MN"). */
export const DEVICE_ID_LENGTH = 9;

/**
 * Masks device ID input: upper-case, letters and digits only, hyphen after
 * 4 characters, at most 8 characters. The hyphen appears only once a 5th
 * character exists, so backspace across it works.
 */
export function maskDeviceId(input: string): string {
  const chars = input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
  return chars.length > 4 ? `${chars.slice(0, 4)}-${chars.slice(4)}` : chars;
}

export function isDeviceIdComplete(masked: string): boolean {
  return masked.length === DEVICE_ID_LENGTH;
}
