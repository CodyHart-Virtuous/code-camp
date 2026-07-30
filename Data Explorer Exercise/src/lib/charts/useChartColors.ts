import { onMounted, ref, type Ref } from 'vue';
import { readChartPalette } from './chart-theme';

/**
 * Reactive accessor for the chart palette. Reads `--color-chart-NN` CSS
 * variables on mount. Components should read `colors.value` inside their
 * `computed` options block so changes propagate.
 */
export function useChartColors(): { colors: Ref<string[]> } {
  const colors = ref<string[]>(readChartPalette());
  onMounted(() => {
    colors.value = readChartPalette();
  });
  return { colors };
}
