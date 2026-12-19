import { describe, expect, it } from 'vitest';
import { avatarTintIndex } from './avatar';

describe('avatarTintIndex', () => {
  it('matches the design', () => {
    expect(avatarTintIndex('AAPL')).toBe(3);
    expect(avatarTintIndex('NVDA')).toBe(6);
    expect(avatarTintIndex('aapl')).toBe(3);
  });
});
