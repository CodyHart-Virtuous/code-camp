<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, Dropdown, DropdownItem, IconButton } from '@virtuous/generosity-design-system'
import { RiMore2Line } from '@remixicon/vue'
import { BarChart } from '@/lib/charts'
import { API } from '@/config'

interface RetentionRow {
  giftCountBucket: string
  contactCount: number
}

const ENDPOINT = `${API.contacts.retention}?period=relative:months:-12`

const rows = ref<RetentionRow[]>([])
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
  <Card v-if="!removed">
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

    <div class="chart-body">
      <BarChart v-if="!loading" :data="rows" category-field="giftCountBucket" value-field="contactCount" />
    </div>
  </Card>
</template>

<style scoped>
.chart-body {
  height: 300px;
}
</style>
