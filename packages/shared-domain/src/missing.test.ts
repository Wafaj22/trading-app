import { describe, expect, it } from 'vitest';
import { isPresent } from './missing';

describe('isPresent', () => {
  it('rejects null, undefined and NaN', () => {
    expect(isPresent(0)).toBe(true);
    expect(isPresent(null)).toBe(false);
    expect(isPresent(undefined)).toBe(false);
    expect(isPresent(NaN)).toBe(false);
  });
});
