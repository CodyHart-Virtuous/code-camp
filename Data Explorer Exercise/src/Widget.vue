<script setup lang="ts">
/**
 * ⭐ THIS IS YOUR ASSIGNMENT ⭐
 *
 * Find your name in the README's assignment table to get your screenshot,
 * your endpoint (including its `period` param — see below), and which
 * ported chart primitive to use.
 *
 * The shape to build toward is the CRM's own "standard element" pattern
 * (see TasksWidget in the real app, described in the README):
 *   1. No props — this component is fully self-contained.
 *   2. Fetch your own data yourself, in onMounted, from your assigned endpoint.
 *   3. Wrap everything in the real design system `Card`: a title in the
 *      #header-left slot, and a kebab menu (`Dropdown` + `DropdownItem` +
 *      `IconButton`) in #header-right — exactly like TasksWidget builds its own.
 *   4. Render the right ported chart primitive from '@/lib/charts' in the body.
 *   5. Wire the kebab menu's "Remove" item to DELETE your endpoint, then hide
 *      the card on success — same pattern as TasksWidget's `onRemove`.
 *
 * Every endpoint takes a `?period=` param using the same `relative:<unit>:<offset>`
 * mini-DSL the real Data Explorer API uses (e.g. `relative:months:-12`,
 * `relative:calendarYearStart:0`) — pass the value shown in your README row.
 *
 * Everything below is already installed and ready to import:
 *
 *   import { Card, Dropdown, DropdownItem, IconButton, Badge, StandardButton } from '@virtuous/generosity-design-system'
 *   import { RiMore2Line } from '@remixicon/vue'
 *   import { BarChart, LineChart, DonutChart, BigNumber, NNumber, colorForSeriesIndex } from '@/lib/charts'
 *
 * Stuck on a component's props/slots? The design system ships its own
 * "librarian" Claude Code skill (installed automatically) — ask your AI
 * assistant to look up the component you're trying to use.
 *
 * Delete this comment block (and the placeholder below) once you get going.
 */
import { ref, onMounted } from 'vue'

const loading = ref(true)

onMounted(async () => {
  // TODO: fetch from your assigned endpoint, e.g.:
  //   const res = await fetch('/api/gifts/yearly')
  //   const { data } = await res.json()
  //   rows.value = data.rows
  loading.value = false
})
</script>

<template>
  <div class="placeholder">
    <p>👋 This is your canvas.</p>
    <p>Check the README's assignment table, then replace this file.</p>
  </div>
</template>

<style scoped>
.placeholder {
  padding: 3rem 2rem;
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  color: #64748b;
  text-align: center;
  line-height: 1.6;
}
</style>
