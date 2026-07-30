import type { Options } from 'highcharts';

/**
 * Resolves chart theme tokens from CSS custom properties on the document
 * root. Falls back to sensible defaults when run outside the browser
 * (jsdom in tests, SSR previews) so options can be built without crashing.
 */
function readToken(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

/**
 * The chart's font stack. Prefers an explicit `--font-family-base` token, but
 * falls back to the app body's *computed* font stack rather than a bare
 * `'Inter', sans-serif`. That matters when the Inter webfont isn't loaded:
 * the body resolves to `system-ui` (e.g. Segoe UI on Windows) while a bare
 * `sans-serif` resolves to Arial — so the chart would visibly mismatch the
 * rest of the UI. Reading the body stack keeps the chart in lock-step.
 */
function readFontFamily(): string {
  const fallback = "'Inter', sans-serif";
  if (typeof document === 'undefined') return fallback;
  const token = getComputedStyle(document.documentElement)
    .getPropertyValue('--font-family-base')
    .trim();
  if (token) return token;
  return getComputedStyle(document.body).fontFamily || fallback;
}

export interface ChartThemeTokens {
  textPrimary: string;
  textSecondary: string;
  borderDefault: string;
  gridLine: string;
  surface: string;
  fontFamily: string;
}

export function readChartThemeTokens(): ChartThemeTokens {
  return {
    textPrimary: readToken('--color-text-primary', '#0f172a'),
    textSecondary: readToken('--color-text-secondary', '#64748b'),
    borderDefault: readToken('--color-border-default', '#e2e8f0'),
    gridLine: readToken('--color-border-default', '#e2e8f0'),
    surface: readToken('--color-fill-default', '#ffffff'),
    fontFamily: readFontFamily(),
  };
}

/** Returns the 14 `--color-chart-NN` palette colors with sensible fallbacks. */
export function readChartPalette(): string[] {
  const fallback = [
    '#7C3AED',
    '#3B82F6',
    '#0F766E',
    '#9F1853',
    '#FA4E56',
    '#F59E0B',
    '#10B981',
    '#06B6D4',
    '#EC4899',
    '#6366F1',
    '#84CC16',
    '#E11D48',
    '#0EA5E9',
    '#A855F7',
  ];
  if (typeof document === 'undefined') return fallback;
  const style = getComputedStyle(document.documentElement);
  const resolved = Array.from({ length: 14 }, (_, i) => {
    const idx = String(i + 1).padStart(2, '0');
    return style.getPropertyValue(`--color-chart-${idx}`).trim();
  }).filter(Boolean);
  return resolved.length > 0 ? resolved : fallback;
}

/**
 * Base Highcharts theme that pulls colors and typography from the design
 * system's CSS variables. Per-chart options should spread this and then
 * override `chart.type`, `series`, and any chart-specific settings.
 */
export function buildBaseChartOptions(): Options {
  const tokens = readChartThemeTokens();
  const colors = readChartPalette();

  return {
    chart: {
      backgroundColor: 'transparent',
      style: { fontFamily: tokens.fontFamily },
      // [top, right, bottom, left]. Keep a few px on the bottom so the
      // x-axis labels never render flush against (and get clipped by) the
      // chart's bottom edge — with `0` they were cut off at some heights.
      spacing: [8, 0, 8, 0],
    },
    title: { text: undefined },
    credits: { enabled: false },
    colors,
    legend: {
      enabled: true,
      itemStyle: {
        color: tokens.textSecondary,
        fontSize: '12px',
        fontWeight: '400',
      },
      itemHoverStyle: { color: tokens.textPrimary },
      symbolRadius: 5,
    },
    xAxis: {
      labels: {
        style: {
          color: tokens.textSecondary,
          fontSize: '11px',
          allowOverlap: true,
        },
      },
      lineColor: tokens.borderDefault,
      tickColor: tokens.borderDefault,
    },
    yAxis: {
      title: { text: undefined },
      labels: {
        style: { color: tokens.textSecondary, fontSize: '11px' },
      },
      gridLineColor: tokens.gridLine,
    },
    tooltip: {
      backgroundColor: tokens.surface,
      borderColor: tokens.borderDefault,
      style: { color: tokens.textPrimary },
    },
    plotOptions: {
      series: { borderWidth: 0, animation: { duration: 250 } },
    },
    accessibility: { enabled: true },
  };
}
