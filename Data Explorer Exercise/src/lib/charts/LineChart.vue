<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { Chart } from 'highcharts-vue';
import type {
  Options,
  PlotSeriesOptions,
  SeriesLineOptions,
  SeriesSplineOptions,
  PointClickCallbackFunction,
} from 'highcharts';
import { useChartAutoResize } from './useChartAutoResize';
import { buildBaseChartOptions } from './chart-theme';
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

interface SeriesConfig {
  name: string;
  field: string;
}

interface Props {
  data: Record<string, unknown>[];
  categoryField: string;
  /**
   * Either a single value field (renders one series named for the field)
   * or an explicit series list keyed off row fields.
   */
  valueField?: string;
  series?: SeriesConfig[];
  /**
   * One or more Y-axis measures, each its own line. The first two get a
   * labeled left / right value axis; any beyond the second share the left
   * axis and surface only in the shared tooltip. Wins over `valueField` /
   * `series`.
   */
  measures?: ChartMeasure[];
  /**
   * Optional second-dimension field. When set, the chart pivots the data
   * into one line per unique value of this field, sharing the same X-axis.
   * Ignored if `series` is also supplied — the explicit series list wins.
   * When combined with `measures`, each measure is pivoted into its own
   * group of breakdown lines.
   */
  breakdownField?: string;
  smooth?: boolean;
  /**
   * When the category axis is a date field, the API returns raw ISO-ish
   * strings — this interval drives the human-readable label format.
   */
  dateInterval?: DateInterval;
  /** Emit `pointClick` (and show a pointer cursor) when a point is clicked. */
  drillable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  valueField: undefined,
  series: undefined,
  measures: undefined,
  breakdownField: undefined,
  smooth: false,
  dateInterval: undefined,
  drillable: false,
});

const emit = defineEmits<{ pointClick: [ChartPointClickPayload] }>();

function onPointClick(this: { options?: { custom?: DrillCustom } }) {
  if (!props.drillable) return;
  const payload = drillPayloadFromPoint(this);
  if (payload) emit('pointClick', payload);
}

const pointClickPlotOptions = computed<PlotSeriesOptions>(() => ({
  cursor: props.drillable ? 'pointer' : undefined,
  // Cast: our handler's `this` is a narrow, testable shape rather than the
  // full Highcharts `Point` — see chart-drill.ts.
  point: { events: { click: onPointClick as PointClickCallbackFunction } },
}));

function fmtCategory(raw: unknown, interval?: DateInterval): string {
  return interval ? formatDateLabel(raw, interval) : String(raw ?? '');
}
// Size the chart to the widget body (see useChartAutoResize).
const wrapper = useTemplateRef<HTMLElement>('wrapper');
const chart = useTemplateRef('chart');
useChartAutoResize(wrapper, chart);

const chartOptions = computed<Options>(() => {
  const base = buildBaseChartOptions();
  const interval = props.dateInterval;
  const lineType = props.smooth ? 'spline' : 'line';

  // --- Multi-measure (one line per measure, dual axis) ---------------------
  if (props.measures && props.measures.length > 0) {
    const measures = props.measures;
    const series: (SeriesLineOptions | SeriesSplineOptions)[] = [];
    let categories: string[] = props.data.map((row) =>
      fmtCategory(row[props.categoryField], interval)
    );
    let colorIdx = 0;

    if (props.breakdownField) {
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
            type: lineType,
            name: `${m.name} · ${s.name || '(empty)'}`,
            yAxis: axisForMeasure(mi),
            color: colorForSeriesIndex(colorIdx++),
            marker: { enabled: false },
            data: s.data.map((y, ci) => ({
              y,
              custom: {
                rawCategory: pivot.categories[ci],
                rawBreakdown: s.name,
                measureAlias: m.alias,
              } satisfies DrillCustom,
            })),
          });
        });
      });
    } else {
      measures.forEach((m, mi) => {
        series.push({
          type: lineType,
          name: m.name,
          yAxis: axisForMeasure(mi),
          color: m.color,
          marker: { enabled: false },
          data: props.data.map((row) => ({
            y: Number(row[m.alias] ?? 0),
            custom: {
              rawCategory: row[props.categoryField],
              measureAlias: m.alias,
            } satisfies DrillCustom,
          })),
        });
      });
    }

    return {
      ...base,
      // No `height` here: it's owned imperatively by useChartAutoResize via
      // setSize. Baking it into options lets highcharts-vue's deep-watch
      // re-apply a stale height on any later options change (e.g. the widget
      // config getting a new object ref on edit-mode Cancel), which grows the
      // chart past the card. Matches BarChart's single-measure branches.
      chart: { ...base.chart, type: lineType },
      legend: { ...base.legend, enabled: true },
      xAxis: { ...base.xAxis, categories },
      yAxis: buildMeasureValueAxes(base, measures),
      tooltip: { ...base.tooltip, shared: true },
      plotOptions: {
        ...base.plotOptions,
        series: pointClickPlotOptions.value,
      },
      series,
    };
  }

  // --- Single value, broken down into one line per breakdown value ---------
  if (props.breakdownField && !props.series && props.valueField) {
    const pivot = pivotBreakdown(
      props.data,
      props.categoryField,
      props.breakdownField,
      props.valueField
    );
    const categories = pivot.categories.map((c) =>
      interval ? formatDateLabel(c, interval) : c
    );
    return {
      ...base,
      // No `height` here on purpose — owned imperatively by useChartAutoResize
      // (see BarChart for the full rationale).
      chart: { ...base.chart, type: lineType },
      legend: { ...base.legend, enabled: true },
      xAxis: { ...base.xAxis, categories },
      plotOptions: {
        ...base.plotOptions,
        series: pointClickPlotOptions.value,
      },
      series: pivot.series.map((s) => ({
        type: lineType,
        name: s.name || '(empty)',
        data: s.data.map((y, ci) => ({
          y,
          custom: {
            rawCategory: pivot.categories[ci],
            rawBreakdown: s.name,
          } satisfies DrillCustom,
        })),
        marker: { enabled: false },
      })),
    };
  }

  // --- Single value / explicit series list ---------------------------------
  const categories = props.data.map((row) =>
    fmtCategory(row[props.categoryField], interval)
  );

  const seriesList = props.series ?? [
    { name: props.valueField ?? 'Value', field: props.valueField ?? '' },
  ];

  return {
    ...base,
    // No `height` here — owned imperatively by useChartAutoResize via setSize
    // (see the multi-measure branch above for the full rationale).
    chart: { ...base.chart, type: lineType },
    xAxis: { ...base.xAxis, categories },
    plotOptions: {
      ...base.plotOptions,
      series: pointClickPlotOptions.value,
    },
    series: seriesList.map((s) => ({
      type: lineType,
      name: s.name,
      data: props.data.map((row) => ({
        y: Number(row[s.field] ?? 0),
        custom: { rawCategory: row[props.categoryField] } satisfies DrillCustom,
      })),
      marker: { enabled: false },
    })),
  };
});
</script>

<template>
  <div ref="wrapper" :class="$style.wrapper" data-testid="line-chart">
    <Chart v-if="data.length > 0" ref="chart" :options="chartOptions" />
    <div v-else :class="$style.empty">No data available</div>
  </div>
</template>

<style module lang="scss">
.wrapper {
  // Height is set in pixels by useChartAutoResize, which also calls the chart's
  // setSize; we don't size the render div here.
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
