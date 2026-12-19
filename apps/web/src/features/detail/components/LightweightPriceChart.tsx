import { useEffect, useRef } from 'react';
import {
  AreaSeries,
  ColorType,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { Tone } from '@trading/shared-domain';
import { cn } from '@/lib/utils';
import type { ChartVM } from '@/view-models';

// Lightweight Charts draws on canvas, so colours come from the theme tokens at runtime.
const TONE_TOKEN: Record<Tone, string> = {
  gain: '--color-gain',
  loss: '--color-loss',
  flat: '--color-fg-tertiary',
};

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Hex or rgb token with an alpha, for the area fill. */
function withAlpha(color: string, alpha: number): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1];
  if (!hex) return color;
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

type LightweightPriceChartProps = { chart: ChartVM; className?: string };

/** Area line of close prices with a last-point marker; axis labels come from the view model. */
export function LightweightPriceChart({ chart, className }: LightweightPriceChartProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const api = createChart(host, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: token('--color-fg-quaternary'),
        attributionLogo: false,
      },
      grid: { vertLines: { visible: false }, horzLines: { visible: false } },
      rightPriceScale: { visible: false },
      leftPriceScale: { visible: false },
      timeScale: { visible: false, fixLeftEdge: true, fixRightEdge: true },
      crosshair: { horzLine: { visible: false }, vertLine: { labelVisible: false } },
      handleScroll: false,
      handleScale: false,
    });
    seriesRef.current = api.addSeries(AreaSeries, {
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerRadius: 5,
    });
    chartRef.current = api;
    return () => {
      api.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    const series = seriesRef.current;
    if (!series) return;
    const color = token(TONE_TOKEN[chart.tone]);
    series.applyOptions({
      lineColor: color,
      topColor: withAlpha(color, 0.25),
      bottomColor: withAlpha(color, 0),
    });
    series.setData(chart.points.map((p) => ({ time: p.time as UTCTimestamp, value: p.value })));
    chartRef.current?.timeScale().fitContent();
  }, [chart]);

  return (
    <figure data-component="LightweightPriceChart" className={cn('mx-5', className)}>
      <div ref={hostRef} role="img" aria-label={chart.ariaLabel} className="h-50 w-full" />
      {chart.axisLabels.length > 0 && (
        <div
          aria-hidden="true"
          className="mt-1 flex justify-between text-caption text-fg-quaternary tabular-nums"
        >
          {chart.axisLabels.map((label, i) => (
            <span key={i}>{label}</span>
          ))}
        </div>
      )}
    </figure>
  );
}
