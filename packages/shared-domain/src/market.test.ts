import { describe, expect, it } from 'vitest';
import { mapClockToPhase } from './market';

// Wed, Dec 17 2025 in ET (UTC−5); `h`/`m` are ET wall-clock.
const et = (h: number, m = 0, day = 17) => Date.UTC(2025, 11, day, h + 5, m);

describe('mapClockToPhase', () => {
  it('maps the ET clock to a phase', () => {
    expect(mapClockToPhase(et(3, 59))).toBe('CLOSED');
    expect(mapClockToPhase(et(4))).toBe('PRE');
    expect(mapClockToPhase(et(9, 30))).toBe('OPEN');
    expect(mapClockToPhase(et(15, 59))).toBe('OPEN');
    expect(mapClockToPhase(et(16))).toBe('AFTER');
    expect(mapClockToPhase(et(20))).toBe('CLOSED');
  });
  it('is closed on weekends and non-market days', () => {
    expect(mapClockToPhase(et(12, 0, 20))).toBe('CLOSED'); // Saturday
    expect(mapClockToPhase(et(12), false)).toBe('CLOSED');
  });
});
