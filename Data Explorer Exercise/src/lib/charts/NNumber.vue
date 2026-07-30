<script setup lang="ts">
/**
 * Renders N stat tiles in a 2-column grid, each one a `BigNumber`. Built for
 * this exercise: production's real `BigNumber` only ever shows one stat, and
 * a widget like "Giving Overview" that shows several is actually built as
 * several sibling `BigNumber` widgets side by side (see the CRM's
 * `dashboard-seed.ts`). This is that same idea as a single reusable wrapper.
 */
import BigNumber from './BigNumber.vue';

export interface NNumberItem {
  /** The headline value (already formatted). e.g. "$4,385,469" or "4,931". */
  value: string | number;
  /** Caption shown under the value, e.g. "This Year". */
  label?: string;
  delta?: string;
  deltaDirection?: 'up' | 'down' | 'flat';
  inverseDelta?: boolean;
  comparisonLabel?: string;
}

interface Props {
  items: NNumberItem[];
}

defineProps<Props>();
</script>

<template>
  <div :class="$style.grid" data-testid="n-number">
    <div v-for="(item, i) in items" :key="i" :class="$style.cell">
      <BigNumber
        :value="item.value"
        :delta="item.delta"
        :delta-direction="item.deltaDirection"
        :inverse-delta="item.inverseDelta"
        :comparison-label="item.comparisonLabel"
      />
      <div v-if="item.label" :class="$style.label">{{ item.label }}</div>
    </div>
  </div>
</template>

<style module lang="scss">
.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  width: 100%;
}

.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.label {
  margin-top: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}
</style>
