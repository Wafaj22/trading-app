import { act, renderHook } from '@testing-library/react';
import { useVisibleSubscriptions } from './useVisibleSubscriptions';

const setSubscription = vi.fn();

vi.mock('@/core/ws-client', () => ({
  wsClient: { setSubscription: (sub: unknown) => setSubscription(sub) },
}));

type Props = { visible: string[]; detail?: string | null; isScrolling?: boolean };

const render = (initialProps: Props) =>
  renderHook((props: Props) => useVisibleSubscriptions(props), { initialProps });

beforeEach(() => {
  setSubscription.mockClear();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useVisibleSubscriptions', () => {
  it('sends the detail symbol at once when no rows are visible', () => {
    render({ visible: [], detail: 'AAPL' });
    expect(setSubscription).toHaveBeenLastCalledWith({ detail: 'AAPL', visible: [] });
  });

  it('sends a new detail symbol at once while the rows are still scrolling', () => {
    const hook = render({ visible: ['AAPL', 'MSFT'], isScrolling: false });
    expect(setSubscription).toHaveBeenLastCalledWith({ detail: null, visible: ['AAPL', 'MSFT'] });

    hook.rerender({ visible: ['NVDA'], isScrolling: true, detail: 'TSLA' });
    expect(setSubscription).toHaveBeenLastCalledWith({
      detail: 'TSLA',
      visible: ['AAPL', 'MSFT'],
    });
  });

  it('waits for scrolling to stop before sending new visible rows', () => {
    const hook = render({ visible: ['AAPL'] });
    hook.rerender({ visible: ['MSFT'], isScrolling: true });
    act(() => vi.advanceTimersByTime(500));
    expect(setSubscription).toHaveBeenLastCalledWith({ detail: null, visible: ['AAPL'] });

    hook.rerender({ visible: ['MSFT'], isScrolling: false });
    expect(setSubscription).toHaveBeenLastCalledWith({ detail: null, visible: ['AAPL'] });
    act(() => vi.advanceTimersByTime(150));
    expect(setSubscription).toHaveBeenLastCalledWith({ detail: null, visible: ['MSFT'] });
  });

  it('clears the subscription on unmount', () => {
    const hook = render({ visible: [], detail: 'AAPL' });
    hook.unmount();
    expect(setSubscription).toHaveBeenLastCalledWith({ detail: null, visible: [] });
  });
});
