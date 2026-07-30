import { watch, onMounted, type Ref } from 'vue';
import { useElementSize } from '@vueuse/core';

/**
 * Minimal shape of the `highcharts-vue` <Chart> component instance we rely on:
 * it stores its Highcharts chart on `.chart`.
 */
interface ChartComponentInstance {
  chart?: {
    setSize: (width?: number, height?: number, animate?: boolean) => void;
    redraw: (flag: boolean) => void;
  };
}

/**
 * Sizes a dashboard chart to the available space (the widget body).
 *
 * Measures the wrapper's parent — not the wrapper itself, so the height we
 * write back doesn't feed into the measurement — and, on any width *or* height
 * change, writes the height to the wrapper (px) and calls Highcharts'
 * `setSize` with both dimensions.
 *
 * We watch width as well as height because a widget can be resized on either
 * axis: a width-only change still needs the chart to re-lay-out (axis labels,
 * bar widths, plot area, etc.), and the height-only watch would miss it.
 *
 * @param container the chart wrapper element
 * @param chartCmp  template ref to the highcharts-vue <Chart> component
 */
export function useChartAutoResize(
  container: Readonly<Ref<HTMLElement | null>>,
  chartCmp: Readonly<Ref<unknown>>
): void {
  // Getter (vs the ref) sidesteps Ref invariance against VueUse's element-ref
  // parameter type.
  const { width, height } = useElementSize(
    () => container.value?.parentElement ?? null
  );

  const resize = (w: number, h: number) => {
    const el = container.value;
    const chart = (chartCmp.value as ChartComponentInstance | null)?.chart;
    if (!el || w <= 0 || h <= 0) return;
    // `animate: false` — track the drag rather than lag behind it.
    chart?.setSize(w, h, false);
    chart?.redraw(false);
  };

  //Force the first resize. Highcharts can race our render and lose resulting in a cut off chart svg
  onMounted(() => resize(width.value, height.value));

  watch(
    () => [width.value, height.value] as const,
    ([w, h]) => resize(w, h),
    { immediate: true }
  );
}
