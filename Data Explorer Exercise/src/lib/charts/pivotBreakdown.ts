/**
 * Pivots "long-format" aggregate rows into Highcharts-friendly categories +
 * series. Aggregate responses with two `groupBy` entries arrive as one row
 * per (category, breakdown) cell:
 *
 *   [
 *     { category: 'A', breakdown: 'x', value: 10 },
 *     { category: 'A', breakdown: 'y', value: 5  },
 *     { category: 'B', breakdown: 'x', value: 7  },
 *   ]
 *
 * Charts need wide-format data — one series per unique breakdown value,
 * each carrying a `data[]` aligned to the categories axis. Missing cells
 * are emitted as `0`, which is the correct visual for "no contribution"
 * in both stacked-bar and multi-line charts.
 *
 * Category and series ordering both follow first-appearance in the input
 * so the API's `orderBy` decides the visual order without an extra sort
 * here.
 */

export interface PivotedSeries {
  /** Unique breakdown value used as the series name (already stringified). */
  name: string;
  /** One number per category, in `categories` order. */
  data: number[];
}

export interface PivotResult {
  /** Unique X-axis values in first-appearance order, stringified for display. */
  categories: string[];
  series: PivotedSeries[];
}

export function pivotBreakdown(
  rows: Record<string, unknown>[],
  categoryField: string,
  breakdownField: string,
  valueField: string
): PivotResult {
  const categories: string[] = [];
  const categoryIndex = new Map<string, number>();
  const seriesNames: string[] = [];
  const seriesIndex = new Map<string, number>();
  // seriesData[s][c] = value
  const seriesData: number[][] = [];

  for (const row of rows) {
    const rawCategory = row[categoryField];
    const rawBreakdown = row[breakdownField];
    const category = String(rawCategory ?? '');
    const breakdown = String(rawBreakdown ?? '');

    let cIdx = categoryIndex.get(category);
    if (cIdx === undefined) {
      cIdx = categories.length;
      categories.push(category);
      categoryIndex.set(category, cIdx);
      for (const data of seriesData) data.push(0);
    }

    let sIdx = seriesIndex.get(breakdown);
    if (sIdx === undefined) {
      sIdx = seriesNames.length;
      seriesNames.push(breakdown);
      seriesIndex.set(breakdown, sIdx);
      seriesData.push(new Array(categories.length).fill(0));
    }

    const value = Number(row[valueField] ?? 0);
    seriesData[sIdx][cIdx] = Number.isFinite(value) ? value : 0;
  }

  return {
    categories,
    series: seriesNames.map((name, i) => ({ name, data: seriesData[i] })),
  };
}
