import type { StockMetrics } from '@trading/contracts';
import {
  changeTone,
  formatCompact,
  formatDecimal,
  formatPercent,
  formatSignedPercent,
  isPresent,
  type Tone,
} from '@trading/shared-domain';
import { display, type DisplayText } from './display';

export type KeyStatVM = {
  label: string;
  value: DisplayText;
  note?: string;
  /** Colour for signed values (1-year return); absent for plain values. */
  tone?: Tone;
};

export type KeyStatsSectionVM = { title: string; stats: KeyStatVM[] };

export type KeyStatsVM = {
  valuation: KeyStatsSectionVM;
  /** Stats under the range bar in "Price range & momentum". */
  momentum: KeyStatsSectionVM;
  activity: KeyStatsSectionVM;
  dividends: KeyStatsSectionVM;
};

const TTM = 'Trailing 12 months';

function betaNote(beta: number | null): string | undefined {
  if (!isPresent(beta)) return undefined;
  if (beta > 1) return 'More volatile than S&P 500';
  if (beta < 1) return 'Less volatile than S&P 500';
  return 'Moves with S&P 500';
}

/** Key statistics on the detail screen, grouped as in Detail.dc.html. */
export function toKeyStatsVM(m: StockMetrics): KeyStatsVM {
  const ret = m.weekPriceReturnDaily52;
  return {
    valuation: {
      title: 'Valuation',
      stats: [
        { label: 'Market cap', value: display(formatCompact(m.marketCapitalization)) },
        { label: 'P/E ratio', value: display(formatDecimal(m.peTTM, 1)), note: TTM },
        { label: 'EPS', value: display(formatDecimal(m.epsTTM, 2)), note: TTM },
        { label: 'Price-to-book', value: display(formatDecimal(m.pbAnnual, 1)) },
      ],
    },
    momentum: {
      title: 'Price range & momentum',
      stats: [
        {
          label: '1-year return',
          value: display(formatSignedPercent(ret, 1)),
          tone: changeTone(ret),
        },
        { label: 'Beta', value: display(formatDecimal(m.beta, 2)), note: betaNote(m.beta) },
      ],
    },
    activity: {
      title: 'Trading activity',
      stats: [
        {
          label: '10-day avg volume',
          value: display(formatCompact(m.tenDayAverageTradingVolume)),
        },
        {
          label: '3-month avg volume',
          value: display(formatCompact(m.threeMonthAverageTradingVolume)),
        },
      ],
    },
    dividends: {
      title: 'Dividends & profitability',
      stats: [
        {
          label: 'Dividend yield',
          value: display(formatPercent(m.dividendYieldIndicatedAnnual, 2)),
          note: isPresent(m.dividendYieldIndicatedAnnual)
            ? 'Annual, indicated'
            : 'No dividend paid',
        },
        {
          label: 'Profit margin',
          value: display(formatPercent(m.netProfitMarginTTM, 1)),
          note: isPresent(m.netProfitMarginTTM) ? 'Net, trailing 12 months' : 'Not reported',
        },
      ],
    },
  };
}
