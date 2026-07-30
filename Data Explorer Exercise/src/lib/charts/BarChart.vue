<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { Chart } from 'highcharts-vue';
import { useChartAutoResize } from './useChartAutoResize';
import type {
  Options,
  SeriesColumnOptions,
  SeriesBarOptions,
  PlotSeriesOptions,
  PointClickCallbackFunction,
} from 'highcharts';
import { buildBaseChartOptions } from './chart-theme';
import { useChartColors } from './useChartColors';
import { colorForSeriesIndex } from './series-colors';
import { buildMeasureValueAxes, axisForMeasure } from './chart-axes';
import { formatDateLabel, type DateInterval } from './formatDateLabel';
import { pivotBreakdown } from './pivotBreakdown';
import type { ChartMeasure } from './chart-measure';
import {
  drillPayloadFromPoint,
  type ChartPointClickPayload,
  type DrillCustom,
} from './chart-drill';

interface Props {
  data: Record<string, unknown>[];
  categoryField: string;
  /**
   * Single-measure value field. Use `measures` instead for one-or-more
   * Y-axis measures (grouped bars + dual axis). Kept for callers that only
   * ever render a single series.
   */
  valueField?: string;
  /**
   * One or more Y-axis measures, each its own grouped series. The first two
   * get a labeled left / right value axis; any beyond the second share the
   * left axis and surface only in the shared tooltip. Wins over `valueField`.
   */
  measures?: ChartMeasure[];
  /**
   * Optional second-dimension field. When set, the chart pivots the data
   * into one stacked series per unique value of this field — each X-axis
   * category becomes a single bar with colored segments by breakdown. When
   * combined with `measures`, each measure is pivoted into its own group of
   * breakdown series.
   */
  breakdownField?: string;
  /** Category-axis is rotated to horizontal bars when true. */
  horizontal?: boolean;
  /** Color each bar from the palette instead of one series color. */
  colorByPoint?: boolean;
  /**
   * When the category axis is a date field, the API returns raw ISO-ish
   * strings — this interval drives the human-readable label format
   * (e.g. `month` → `January`, `quarter` → `Q1`).
   */
  dateInterval?: DateInterval;
  /** Emit `pointClick` (and show a pointer cursor) when a bar is clicked. */
  drillable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  valueField: undefined,
  measures: undefined,
  breakdownField: undefined,
  horizontal: false,
  colorByPoint: true,
  dateInterval: undefined,
  drillable: false,
});

const emit = defineEmits<{ pointClick: [ChartPointClickPayload] }>();

function onPointClick(this: { options?: { custom?: DrillCustom } }) {
  if (!props.drillable) return;
  const payload = drillPayloadFromPoint(this);
  if (payload) emit('pointClick', payload);
}

// Shared series-level plot options that route point clicks to `onPointClick`
// and show a pointer cursor only when the chart is drillable.
const pointClickPlotOptions = computed<PlotSeriesOptions>(() => ({
  cursor: props.drillable ? 'pointer' : undefined,
  // Cast: our handler's `this` is a narrow, testable shape rather than the
  // full Highcharts `Point` — see chart-drill.ts.
  point: { events: { click: onPointClick as PointClickCallbackFunction } },
}));

const { colors } = useChartColors();

function fmtCategory(raw: unknown, interval?: DateInterval): string {
  return interval ? formatDateLabel(raw, interval) : String(raw ?? '');
}
// Fill the widget container's height (see useChartAutoResize) — the chart's
// height is driven imperatively by setSize, never baked into the options.
const wrapper = useTemplateRef<HTMLElement>('wrapper');
const chart = useTemplateRef<HTMLElement>('chart');

useChartAutoResize(wrapper, chart);

const chartOptions = computed<Options>(() => {
  const base = buildBaseChartOptions();
  const interval = props.dateInterval;
  const seriesType = props.horizontal ? 'bar' : 'column';

  // --- Multi-measure (one grouped series per measure, dual axis) -----------
  if (props.measures && props.measures.length > 0) {
    const measures = props.measures;
    type ColSeries = SeriesColumnOptions | SeriesBarOptions;
    const series: ColSeries[] = [];
    let categories: string[] = props.data.map((row) =>
      fmtCategory(row[props.categoryField], interval)
    );
    let colorIdx = 0;

    if (props.breakdownField) {
      // Each measure expands into one series per breakdown value, kept on the
      // measure's axis. Colors run by render sequence across every series.
      measures.forEach((m, mi) => {
        const pivot = pivotBreakdown(
          props.data,
          props.categoryField,
          props.breakdownField as string,
          m.alias
        );
        if (mi === 0) {
          categories = pivot.categories.map((c) => fmtCategory(c, interval));
        }
        pivot.series.forEach((s) => {
          series.push({
            type: seriesType,
            name: `${m.name} · ${s.name || '(empty)'}`,
            yAxis: axisForMeasure(mi),
            color: colorForSeriesIndex(colorIdx++),
            data: s.data.map((y, ci) => ({
              y,
              custom: {
                rawCategory: pivot.categories[ci],
                rawBreakdown: s.name,
                measureAlias: m.alias,
              } satisfies DrillCustom,
            })),
            borderRadius: 0,
          });
        });
      });
    } else {
      measures.forEach((m, mi) => {
        series.push({
          type: seriesType,
          name: m.name,
          yAxis: axisForMeasure(mi),
          color: m.color,
          data: props.data.map((row) => ({
            y: Number(row[m.alias] ?? 0),
            custom: {
              rawCategory: row[props.categoryField],
              measureAlias: m.alias,
            } satisfies DrillCustom,
          })),
          borderRadius: measures.length > 1 ? 0 : 6,
        });
      });
    }

    return {
      ...base,
      // No `height` here — owned imperatively by useChartAutoResize via setSize
      // (see the single-measure branches below). Baking it in re-applies a stale
      // height on later options changes and grows the chart past the card.
      chart: { ...base.chart, type: seriesType },
      legend: { ...base.legend, enabled: true },
      xAxis: { ...base.xAxis, categories },
      yAxis: buildMeasureValueAxes(base, measures),
      tooltip: { ...base.tooltip, shared: true },
      plotOptions: {
        ...base.plotOptions,
        column: { borderRadius: 0 },
        bar: { borderRadius: 0 },
        series: pointClickPlotOptions.value,
      },
      series,
    };
  }

  // --- Single measure, broken down into stacked segments -------------------
  if (props.breakdownField) {
    const pivot = pivotBreakdown(
      props.data,
      props.categoryField,
      props.breakdownField,
      props.valueField as string
    );
    const categories = pivot.categories.map((c) =>
      interval ? formatDateLabel(c, interval) : c
    );
    const series = pivot.series.map(
      (s): SeriesColumnOptions | SeriesBarOptions => ({
        type: seriesType,
        name: s.name || '(empty)',
        data: s.data.map((y, ci) => ({
          y,
          custom: {
            rawCategory: pivot.categories[ci],
            rawBreakdown: s.name,
          } satisfies DrillCustom,
        })),
        borderRadius: 0,
      })
    );

    return {
      ...base,
      // No `height` here on purpose: height is owned imperatively by
      // useChartAutoResize via setSize. Baking it into options lets
      // highcharts-vue's deep-watch re-apply a stale height on any later
      // options change (e.g. the palette resolving in onMounted), which
      // would shrink the chart back after a resize.
      chart: { ...base.chart, type: seriesType },
      legend: { ...base.legend, enabled: true },
      xAxis: { ...base.xAxis, categories },
      plotOptions: {
        ...base.plotOptions,
        column: { stacking: 'normal', borderRadius: 0 },
        bar: { stacking: 'normal', borderRadius: 0 },
        series: pointClickPlotOptions.value,
      },
      series,
    };
  }

  // --- Single measure, one series ------------------------------------------
  const categories = props.data.map((row) =>
    fmtCategory(row[props.categoryField], interval)
  );
  const values = props.data.map((row) =>
    Number(row[props.valueField ?? ''] ?? 0)
  );

  return {
    ...base,
    chart: { ...base.chart, type: seriesType },
    legend: { ...base.legend, enabled: false },
    xAxis: { ...base.xAxis, categories },
    plotOptions: {
      ...base.plotOptions,
      series: pointClickPlotOptions.value,
    },
    series: [
      {
        type: seriesType,
        name: props.valueField,
        data: values.map((y, i) => ({
          y,
          name: categories[i],
          color: props.colorByPoint
            ? colors.value[i % colors.value.length]
            : undefined,
          custom: {
            rawCategory: props.data[i]?.[props.categoryField],
          } satisfies DrillCustom,
        })),
        colorByPoint: props.colorByPoint,
        borderRadius: 6,
      },
    ],
  };
});
</script>

<template>
  <div ref="wrapper" :class="$style.wrapper" data-testid="bar-chart">
    <Chart ref="chart" v-if="data.length > 0" :options="chartOptions" />
    <div v-else :class="$style.empty">No data available</div>
  </div>
</template>

<style module lang="scss">
.wrapper {
  width: 100%;
}

.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 200px;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}
</style>
