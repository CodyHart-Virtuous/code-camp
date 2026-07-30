<script setup lang="ts">
// Lexi — Giving by Campaign. Reference solution: no peeking until you've tried!
import { ref, onMounted } from 'vue'
import { Card, Dropdown, DropdownItem, IconButton } from '@virtuous/generosity-design-system'
import { RiMore2Line } from '@remixicon/vue'
import { DonutChart } from '@/lib/charts'

// period matches prod's real filter for this widget (year to date).
const ENDPOINT = '/api/gifts/by-campaign?top=5&period=relative:calendarYearStart:0'

const rows = ref<Record<string, unknown>[]>([])
const loading = ref(true)
const removed = ref(false)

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
  <Card v-if="!removed" data-testid="giving-by-campaign-widget">
    <template #header-left>
      <span>Giving by Campaign</span>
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
      <DonutChart v-if="!loading" :data="rows" label-field="campaign" value-field="totalGiving" />
    </div>
  </Card>
</template>
