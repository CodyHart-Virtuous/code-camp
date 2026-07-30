<script setup lang="ts">
// Carmella — Yearly Giving. Reference solution: no peeking until you've tried!
import { ref, onMounted } from 'vue'
import { Card, Dropdown, DropdownItem, IconButton } from '@virtuous/generosity-design-system'
import { RiMore2Line } from '@remixicon/vue'
import { LineChart, colorForSeriesIndex } from '@/lib/charts'

// Matches prod's real filter for this widget (`giftDateUtc after
// relative:years:-2`) — a 2-year window split into two 12-month lines.
const ENDPOINT = '/api/gifts/yearly?period=relative:years:-2'

const rows = ref<Record<string, unknown>[]>([])
const loading = ref(true)
const removed = ref(false)

const measures = [
  { alias: 'thisYear', name: 'This Year', color: colorForSeriesIndex(0) },
  { alias: 'lastYear', name: 'Last Year', color: colorForSeriesIndex(1) },
]

onMounted(async () => {
  const res = await fetch(ENDPOINT)
  const { data } = await res.json()
  rows.value = data.rows
  loading.value = false
})

async function onRemove(close: () => void) {
  await fetch(ENDPOINT, { method: 'DELETE' })
  removed.value = true
  close()
}
</script>

<template>
  <Card v-if="!removed" data-testid="yearly-giving-widget">
    <template #header-left>
      <span>Yearly Giving</span>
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
    <div style="height: 300px">
      <LineChart v-if="!loading" :data="rows" category-field="month" :measures="measures" />
    </div>
  </Card>
</template>
