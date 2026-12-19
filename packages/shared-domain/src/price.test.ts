import { describe, expect, it } from 'vitest';
import { priceDelta } from './price';

describe('priceDelta', () => {
  it('returns the tick direction', () => {
    expect(priceDelta(1, 2)).toBe('up');
    expect(priceDelta(2, 1)).toBe('down');
    expect(priceDelta(1, 1)).toBe('none');
    expect(priceDelta(null, 1)).toBe('none');
  });
});
