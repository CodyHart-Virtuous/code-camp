<script setup lang="ts">
/**
 * Yearly Giving — this-year vs. last-year monthly giving, two lines on a
 * shared rolling 12-month axis.
 *
 * Follows the CRM's "standard element" widget pattern: no props, fetches its
 * own data in onMounted, builds its own Card header chrome, and wires its
 * kebab menu's Remove item to DELETE the endpoint it reads from.
 */
import { ref, onMounted } from 'vue'
import {
  Card,
  Dropdown,
  DropdownItem,
  IconButton,
} from '@virtuous/generosity-design-system'
import { RiMore2Line } from '@remixicon/vue'
import { LineChart } from '@/lib/charts'
import { API } from '@/config'

interface YearlyGivingRow {
  month: string
  thisYear: number
  lastYear: number
}

// The period this widget filters by in production — a two-year window, which
// the API splits into 12 months per line.
const PERIOD = 'relative:years:-2'

// One line per series, names matching the legend in the target screenshot.
//
// Deliberately `series` rather than `measures`: both lines are the same unit
// (dollars) and the whole point is to compare them, but `measures` puts the
// second one on its own right-hand axis with an independent scale (see
// chart-axes.ts), which draws this year *below* last year even when it's
// ahead. `series` shares one value axis, so the comparison is honest — and
// the lines still get palette colors 01 and 02 by position, same as
// colorForSeriesIndex(0) / (1) would give them.
const series = [
  { name: 'Last 12 Months', field: 'thisYear' },
  { name: 'Previous 12 Months', field: 'lastYear' },
]

const rows = ref<YearlyGivingRow[]>([])
const loading = ref(true)
const error = ref(false)
const removed = ref(false)

onMounted(async () => {
  try {
    const res = await fetch(`${API.gifts.yearly}?period=${PERIOD}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { data } = await res.json()
    rows.value = data.rows
  } catch (e) {
    console.error('Yearly Giving: failed to load', e)
    error.value = true
  } finally {
    loading.value = false
  }
})

async function onRemove() {
  try {
    const res = await fetch(API.gifts.yearly, { method: 'DELETE' })
    if (res.ok) removed.value = true
  } catch (e) {
    console.error('Yearly Giving: failed to remove', e)
  }
}
</script>

<template>
  <Card v-if="!removed">
    <template #header-left>
      <span class="type-heading-xsmall">Yearly Giving</span>
    </template>

    <template #header-right>
      <Dropdown placement="bottom-end">
        <template #trigger="{ toggle }">
          <IconButton
            text="Widget options"
            theme="borderless"
            size="small"
            @click="toggle"
          >
            <RiMore2Line />
          </IconButton>
        </template>

        <template #content>
          <DropdownItem danger @click="onRemove">Remove</DropdownItem>
        </template>
      </Dropdown>
    </template>

    <!-- The chart sizes itself to this wrapper (see useChartAutoResize), so
         the body needs a real height of its own. -->
    <div class="body">
      <p v-if="loading" class="message">Loading…</p>
      <p v-else-if="error" class="message">Couldn't load giving data.</p>
      <LineChart
        v-else
        :data="rows"
        category-field="month"
        :series="series"
        smooth
      />
    </div>
  </Card>
</template>

<style scoped>
.body {
  height: 300px;
}

.message {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}
</style>
