/**
 * Static, position-based chart series colors, sourced from the design system's
 * `--color-chart-01` … `--color-chart-14` tokens. The Nth series always gets
 * the Nth token (1-based), wrapping back to 01 after 14. The same sequence
 * drives the bar/line charts and the Y-axis builder chips so a measure's color
 * is identical everywhere and follows it on reorder. Colors are never persisted
 * or threaded through the query — they're a pure function of position.
 *
 * `colorForSeriesIndex` reads the live CSS custom property at runtime so theme
 * overrides win; the array below mirrors the current token values as a fallback
 * for SSR / jsdom where computed styles aren't available.
 */
export const SERIES_COLOR_SEQUENCE = [
  'oklch(46.88% .2199 294.87)', // --color-chart-01
  'oklch(64.12% .1635 246.79)', // --color-chart-02
  'oklch(43.31% .0739 194.77)', // --color-chart-03
  'oklch(46.49% .1723 1.34)', // --color-chart-04
  'oklch(66.72% .2078 22.35)', // --color-chart-05
  'oklch(28% .1084 25.75)', // --color-chart-06
  'oklch(52.44% .1394 148.4)', // --color-chart-07
  'oklch(36.41% .1852 263.09)', // --color-chart-08
  'oklch(66.96% .1997 356.45)', // --color-chart-09
  'oklch(64.3% .131864 84.5531)', // --color-chart-10
  'oklch(62.91% .1079 192.37)', // --color-chart-11
  'oklch(26.96% .0768 250.97)', // --color-chart-12
  'oklch(44.72% .125591 46.0723)', // --color-chart-13
  'oklch(66.39% .2077 298.37)', // --color-chart-14
] as const;

const PALETTE_SIZE = SERIES_COLOR_SEQUENCE.length;

/**
 * Color for the series at `index` (0-based). Resolves `--color-chart-NN` from
 * the document root when available, otherwise the mirrored fallback. Wraps
 * after 14 so a value is always returned (negative indices are normalized).
 */
export function colorForSeriesIndex(index: number): string {
  const slot = ((index % PALETTE_SIZE) + PALETTE_SIZE) % PALETTE_SIZE;
  if (typeof document !== 'undefined') {
    const token = `--color-chart-${String(slot + 1).padStart(2, '0')}`;
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue(token)
      .trim();
    if (value) return value;
  }
  return SERIES_COLOR_SEQUENCE[slot];
}
