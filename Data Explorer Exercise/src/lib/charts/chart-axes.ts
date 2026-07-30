import type { Options, YAxisOptions } from 'highcharts';
import type { ChartMeasure } from './chart-measure';

/**
 * Value axes for the multi-measure charts: measure 0 → labeled left axis,
 * measure 1 → labeled right axis with its own scale, measures 2+ have no axis
 * of their own and ride the left scale (their values still show in the shared
 * tooltip). Shared by the bar and line charts so the dual-axis rule lives once.
 */
export function buildMeasureValueAxes(
  base: Options,
  measures: ChartMeasure[]
): YAxisOptions[] {
  const baseAxis = base.yAxis as YAxisOptions;
  const titleOf = (m: ChartMeasure | undefined) => m?.axisTitle ?? m?.name;
  const left: YAxisOptions = {
    ...baseAxis,
    title: { ...baseAxis.title, text: titleOf(measures[0]) },
    opposite: false,
  };
  if (measures.length < 2) return [left];
  const right: YAxisOptions = {
    ...baseAxis,
    title: { ...baseAxis.title, text: titleOf(measures[1]) },
    opposite: true,
    // Avoid a second grid overlapping the left axis's gridlines.
    gridLineWidth: 0,
  };
  return [left, right];
}

/** Measure index → axis index (0 = left, 1 = right; the rest fall back to left). */
export function axisForMeasure(index: number): number {
  return index === 1 ? 1 : 0;
}
