// Ported chart primitives from @virtuous/crm-dashboard-ui, plus NNumber
// (new — built for this exercise). Already finished — you won't touch these.

export { default as BarChart } from './BarChart.vue';
export { default as LineChart } from './LineChart.vue';
export { default as DonutChart } from './DonutChart.vue';
export { default as BigNumber } from './BigNumber.vue';
export { default as NNumber } from './NNumber.vue';
export type { NNumberItem } from './NNumber.vue';

export type { ChartMeasure } from './chart-measure';
export type { DateInterval } from './formatDateLabel';
export type { ChartPointClickPayload } from './chart-drill';

// Position-based series colors — pass colorForSeriesIndex(i) as a
// ChartMeasure's `color` so multi-line/multi-bar series match the palette.
export { colorForSeriesIndex } from './series-colors';
