import { toMarketStatusVM } from './market-status';

// ET is UTC−5 in December.
const wed1600 = Date.UTC(2025, 11, 17, 21, 0);
const mon0930 = Date.UTC(2025, 11, 22, 14, 30);

describe('toMarketStatusVM', () => {
  it('maps each phase to design copy', () => {
    expect(toMarketStatusVM({ phase: 'OPEN', isMarketDay: true, nextChangeAt: wed1600 })).toEqual({
      phase: 'OPEN',
      label: 'Market open',
      subText: 'Closes 4:00 PM ET',
    });
    expect(
      toMarketStatusVM({ phase: 'CLOSED', isMarketDay: false, nextChangeAt: mon0930 }).subText,
    ).toBe('Opens Mon 9:30 AM ET');
    expect(toMarketStatusVM({ phase: 'PRE', isMarketDay: true, nextChangeAt: null })).toEqual({
      phase: 'PRE',
      label: 'Pre-market',
      subText: '',
    });
  });
});
