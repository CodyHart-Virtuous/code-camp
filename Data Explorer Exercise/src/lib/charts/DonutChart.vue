<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { Chart } from 'highcharts-vue';
import { useChartAutoResize } from './useChartAutoResize';
import type { Options, PlotSeriesOptions, PointClickCallbackFunction } from 'highcharts';
import { buildBaseChartOptions } from './chart-theme';
import { formatDateLabel, type DateInterval } from './formatDateLabel';
import {
  drillPayloadFromPoint,
  type ChartPointClickPayload,
  type DrillCustom,
} from './chart-drill';

interface Props {
  data: Record<string, unknown>[];
  labelField: string;
  valueField: string;
  /** Center text shown above the value (e.g. "Total Amount Raised"). */
  centerLabel?: string;
  /** Center value shown below the label (e.g. "$1,223,104.50"). */
  centerValue?: string;
  height?: number;
  /** Inner ring size as a Highcharts size string (e.g. "60%"). */
  innerSize?: string;
  /**
   * When the label field is a date field, the API returns raw ISO-ish
   * strings — this interval drives the human-readable slice label format.
   */
  dateInterval?: DateInterval;
  /** Emit `pointClick` (and show a pointer cursor) when a slice is clicked. */
  drillable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  height: 280,
  innerSize: '70%',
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

// Size the chart to the widget body (see useChartAutoResize).
const wrapper = useTemplateRef<HTMLElement>('wrapper');
const chart = useTemplateRef('chart');
useChartAutoResize(wrapper, chart);

const chartOptions = computed<Options>(() => {
  const base = buildBaseChartOptions();
  const interval = props.dateInterval;
  const items = props.data.map((row) => {
    const raw = row[props.labelField];
    return {
      name: interval ? formatDateLabel(raw, interval) : String(raw ?? ''),
      y: Number(row[props.valueField] ?? 0),
      custom: { rawCategory: raw } satisfies DrillCustom,
    };
  });

  return {
    ...base,
    // No `height` here on purpose — owned imperatively by useChartAutoResize
    // (see BarChart for the full rationale).
    chart: { ...base.chart, type: 'pie' },
    legend: {
      ...base.legend,
      align: 'right',
      verticalAlign: 'middle',
      layout: 'vertical',
      itemMarginTop: 3,
      itemMarginBottom: 3,
    },
    tooltip: {
      ...base.tooltip,
      pointFormat:
        '<b>{point.name}</b>: {point.y:,.0f} ({point.percentage:.1f}%)',
    },
    plotOptions: {
      ...base.plotOptions,
      series: pointClickPlotOptions.value,
      pie: {
        innerSize: props.innerSize,
        showInLegend: true,
        borderRadius: 0,
        borderWidth: 2,
        borderColor: 'var(--color-fill-default)',
        dataLabels: {
          enabled: true,
          format: '{point.percentage:.1f}%',
          distance: 14,
          style: {
            color: 'var(--color-text-secondary)',
            fontSize: '11px',
            fontWeight: '400',
            textOutline: 'none',
          },
        },
      },
    },
    series: [{ type: 'pie', name: props.valueField, data: items }],
  };
});
</script>

<template>
  <div ref="wrapper" :class="$style.wrapper" data-testid="donut-chart">
    <div v-if="data.length === 0" :class="$style.empty">No data available</div>
    <template v-else>
      <Chart ref="chart" :options="chartOptions" />
      <div
        v-if="centerLabel || centerValue"
        :class="$style.center"
        aria-hidden="true"
      >
        <div v-if="centerLabel" :class="$style.centerLabel">
          {{ centerLabel }}
        </div>
        <div v-if="centerValue" :class="$style.centerValue">
          {{ centerValue }}
        </div>
      </div>
    </template>
  </div>
</template>

<style module lang="scss">
.wrapper {
  // Height is set in pixels by useChartAutoResize, which also calls the chart's
  // setSize; we don't size the render div here.
  position: relative;
  width: 100%;
}

.center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  pointer-events: none;
  /* Donut legend takes up the right portion of the chart frame; nudge the
     center text left to stay visually centered in the ring. */
  margin-left: -22%;
}

.centerLabel {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  font-weight: 400;
}

.centerValue {
  font-size: 1.125rem;
  color: var(--color-text-primary);
  font-weight: 600;
  margin-top: 2px;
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
