import { applePrice } from './fixtures.test-utils';
import { toPriceSummaryVM } from './price-summary';

describe('toPriceSummaryVM', () => {
  it('maps a live price with its source', () => {
    expect(toPriceSummaryVM(applePrice, 'OPEN')).toEqual({
      priceText: { text: '328.73' },
      currency: 'USD',
      changeText: { text: '+2.16' },
      changePercentText: { text: '+0.66%' },
      tone: 'gain',
      timeText: { text: 'As of 3:42 PM ET · Source: IEX' },
    });
  });
  it('shows the last close when closed', () => {
    expect(toPriceSummaryVM(applePrice, 'CLOSED').timeText.text).toBe(
      'Last close · Wed, Dec 17, 4:00 PM ET · Source: IEX',
    );
  });
  it('shows the last update when offline', () => {
    expect(toPriceSummaryVM(applePrice, 'OPEN', { offline: true }).timeText.text).toBe(
      'Last updated 3:42 PM ET · Source: IEX',
    );
  });
  it('shows — when missing', () => {
    const vm = toPriceSummaryVM(null, 'OPEN');
    expect(vm.priceText.ariaLabel).toBe('Not available');
    expect(vm.timeText.text).toBe('—');
    expect(vm.tone).toBe('flat');
  });
});
