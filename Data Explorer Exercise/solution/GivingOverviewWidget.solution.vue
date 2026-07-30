<script setup lang="ts">
// Jordan — Giving Overview. Reference solution: no peeking until you've tried!
import { ref, computed, onMounted } from 'vue'
import { Card, Dropdown, DropdownItem, IconButton } from '@virtuous/generosity-design-system'
import { RiMore2Line } from '@remixicon/vue'
import { NNumber, type NNumberItem } from '@/lib/charts'

// period matches prod's real filter for this widget (year to date).
const ENDPOINT = '/api/gifts/overview?period=relative:calendarYearStart:0'

const overview = ref<Record<string, unknown> | null>(null)
const removed = ref(false)

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

onMounted(async () => {
  const res = await fetch(ENDPOINT)
  const { data } = await res.json()
  overview.value = data.rows[0] ?? null
})

const items = computed<NNumberItem[]>(() => {
  const row = overview.value
  if (!row) return []
  return [
    { value: currency.format(Number(row.totalGiving ?? 0)), label: 'This Year' },
    { value: Number(row.donorCount ?? 0).toLocaleString(), label: 'Donors This Year' },
    { value: currency.format(Number(row.previousTotalGiving ?? 0)), label: 'Last Year-to-Date' },
    { value: Number(row.previousDonorCount ?? 0).toLocaleString(), label: 'Donors Last Year-to-Date' },
  ]
})

async function onRemove(close: () => void) {
  await fetch(ENDPOINT, { method: 'DELETE' })
  removed.value = true
  close()
}
</script>

<template>
  <Card v-if="!removed" data-testid="giving-overview-widget">
    <template #header-left>
      <span>Giving Overview</span>
    </template>
    <template #header-right>
      <Dropdown placement="bottom-end" :offset="4">
        <template #trigger="{ toggle }">
          <IconButton text="Widget options" size="small" theme="borderless" @click="toggle">
            <RiMore2Line aria-hidden="true" size="16" />
          </IconButton>
        </template>
        <template #content="{ close }">
          <DropdownItem danger @click="onRemove(close)">Remove</DropdownItem>
        </template>
      </Dropdown>
    </template>
    <div style="padding: 1.5rem 0">
      <NNumber v-if="overview" :items="items" />
    </div>
  </Card>
</template>
