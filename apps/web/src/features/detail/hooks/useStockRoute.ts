import { TimeRange } from '@trading/contracts';
import { useCallback, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { routes } from '@/features/shell/routes';

const DEFAULT_RANGE: TimeRange = '1D';

/**
 * Symbol and range from `/stocks/:symbol?range=`. An invalid range is replaced with 1D.
 * `setRange` updates the URL in place; `goBack` returns to the previous screen, or Stocks.
 */
export function useStockRoute(): {
  symbol: string;
  range: TimeRange;
  setRange: (range: TimeRange) => void;
  goBack: () => void;
} {
  const { symbol = '' } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const rawRange = params.get('range');
  const parsed = TimeRange.safeParse(rawRange);
  const range = parsed.success ? parsed.data : DEFAULT_RANGE;

  const setRange = useCallback(
    (next: TimeRange) =>
      setParams(
        (p) => {
          p.set('range', next);
          return p;
        },
        { replace: true },
      ),
    [setParams],
  );

  useEffect(() => {
    if (rawRange !== null && !TimeRange.safeParse(rawRange).success) setRange(DEFAULT_RANGE);
  }, [rawRange, setRange]);

  const goBack = useCallback(() => {
    if ((window.history.state as { idx?: number } | null)?.idx) void navigate(-1);
    else void navigate(routes.stocks, { replace: true });
  }, [navigate]);

  return { symbol, range, setRange, goBack };
}
