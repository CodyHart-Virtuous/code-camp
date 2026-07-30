<script setup lang="ts">
import { computed } from 'vue';
import { RiArrowUpLine, RiArrowDownLine, RiSubtractLine } from '@remixicon/vue';

interface Props {
  /** The headline value (already formatted). e.g. "$21,033.86" or "28". */
  value: string | number;
  /**
   * Optional comparison delta (already formatted). e.g. "12.5%".
   * Pair with `deltaDirection` to color the badge.
   */
  delta?: string;
  /** "up" / "down" / "flat" — controls badge color and icon. */
  deltaDirection?: 'up' | 'down' | 'flat';
  /**
   * Convenience flag: when `true`, "up" is treated as a regression (red),
   * "down" as an improvement (green). Useful for fields like "churn rate"
   * where lower is better.
   */
  inverseDelta?: boolean;
  /** Trailing label after the badge, e.g. "vs last month". */
  comparisonLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  inverseDelta: false,
});

const direction = computed(() => props.deltaDirection ?? 'flat');

const badgeTheme = computed<'positive' | 'negative' | 'neutral'>(() => {
  if (direction.value === 'flat') return 'neutral';
  const isPositive = props.inverseDelta
    ? direction.value === 'down'
    : direction.value === 'up';
  return isPositive ? 'positive' : 'negative';
});
</script>

<template>
  <div :class="$style.wrapper" data-testid="big-number">
    <div :class="$style.value">{{ value }}</div>
    <div v-if="delta || comparisonLabel" :class="$style.footer">
      <span
        v-if="delta"
        :class="[$style.badge, $style[`badge_${badgeTheme}`]]"
        :data-testid="`big-number-badge-${badgeTheme}`"
      >
        <RiArrowUpLine
          v-if="direction === 'up'"
          aria-hidden="true"
          size="12"
          :class="$style.badgeIcon"
        />
        <RiArrowDownLine
          v-else-if="direction === 'down'"
          aria-hidden="true"
          size="12"
          :class="$style.badgeIcon"
        />
        <RiSubtractLine
          v-else
          aria-hidden="true"
          size="12"
          :class="$style.badgeIcon"
        />
        <span>{{ delta }}</span>
      </span>
      <span v-if="comparisonLabel" :class="$style.comparison">
        {{ comparisonLabel }}
      </span>
    </div>
  </div>
</template>

<style module lang="scss">
.wrapper {
  display: flex;
  flex-direction: column;
  // Fill the widget body and center the value vertically + horizontally; the
  // widget title stays at the top in the card header.
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  text-align: center;
}

.value {
  font-size: 2rem;
  line-height: 1.1;
  font-weight: 600;
  color: var(--color-text-primary);
  letter-spacing: -0.01em;
}

.footer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  height: 1.5rem;
  padding: 0 0.5rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
}

.badgeIcon {
  flex-shrink: 0;
}

.badge_positive {
  background: var(--color-fill-success-subtle, #d1fae5);
  color: var(--color-text-success-default, #047857);
}

.badge_negative {
  background: var(--color-fill-danger-subtle, #fee2e2);
  color: var(--color-text-danger-default, #b91c1c);
}

.badge_neutral {
  background: var(--color-fill-default, #f1f5f9);
  color: var(--color-text-secondary, #64748b);
}

.comparison {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}
</style>
