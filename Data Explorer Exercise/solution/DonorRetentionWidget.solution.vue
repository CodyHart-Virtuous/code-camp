<script setup lang="ts">
// Brian — Donor Retention. Reference solution: no peeking until you've tried!
import { ref, onMounted } from 'vue'
import { Card, Dropdown, DropdownItem, IconButton } from '@virtuous/generosity-design-system'
import { RiMore2Line } from '@remixicon/vue'
import { BarChart } from '@/lib/charts'

// period matches prod's real filter for this widget (contacts created in
// the last 12 months).
const ENDPOINT = '/api/contacts/retention?period=relative:months:-12'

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
  <Card v-if="!removed" data-testid="donor-retention-widget">
    <template #header-left>
      <span>Donor Retention</span>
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
      <BarChart v-if="!loading" :data="rows" category-field="giftCountBucket" value-field="contactCount" />
    </div>
  </Card>
</template>
