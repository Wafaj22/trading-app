import { describe, expect, it } from 'vitest';
import { isDeviceIdComplete, maskDeviceId } from './device-id-mask';

/** Simulates typing one character at a time into the masked field. */
const type = (text: string, start = '') =>
  [...text].reduce((value, ch) => maskDeviceId(value + ch), start);

describe('maskDeviceId', () => {
  it('typing', () => {
    expect(type('h7tr')).toBe('H7TR');
    expect(type('h7tr2')).toBe('H7TR-2');
    expect(type('h7tr22mn')).toBe('H7TR-22MN');
    expect(type('h7tr22mnX9')).toBe('H7TR-22MN');
  });
  it('pasting', () => {
    expect(maskDeviceId('h7tr22mn')).toBe('H7TR-22MN');
    expect(maskDeviceId(' h7tr-22mn ')).toBe('H7TR-22MN');
    expect(maskDeviceId('h7 tr_22.mn!!')).toBe('H7TR-22MN');
    expect(maskDeviceId('h7tr22mnzzzz')).toBe('H7TR-22MN');
  });
  it('deleting across the hyphen', () => {
    expect(maskDeviceId('H7TR-2')).toBe('H7TR-2');
    expect(maskDeviceId('H7TR-')).toBe('H7TR');
    expect(maskDeviceId('H7T')).toBe('H7T');
    expect(maskDeviceId('H7TR22MN'.slice(0, 7))).toBe('H7TR-22M');
    // Deleting the hyphen mid-value keeps the characters and re-inserts it.
    expect(maskDeviceId('H7TR22MN')).toBe('H7TR-22MN');
  });
  it('isDeviceIdComplete only at 8 characters', () => {
    expect(isDeviceIdComplete(type('h7tr22m'))).toBe(false);
    expect(isDeviceIdComplete(type('h7tr22mn'))).toBe(true);
  });
});
