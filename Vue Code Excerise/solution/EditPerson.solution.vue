<script setup lang="ts">
/* ==========================================================================
 * ANSWER KEY — the fixed version of src/components/EditPerson.vue.
 *
 * The four fixes are marked "✅ FIX #n" below. Reference only; not wired into
 * the running app.
 * ========================================================================== */

import { ref, onMounted } from 'vue'
import type { PersonDetail } from '../src/types'
import { API_URL } from '../src/config'

const props = defineProps<{
  id: number
}>()

const emit = defineEmits<{
  saved: []
  close: []
}>()

const form = ref<PersonDetail | null>(null)
const saving = ref(false)

async function loadPerson(): Promise<void> {
  const response = await fetch(`${API_URL}/${props.id}`)
  // ✅ FIX #1 (async): `await` the .json() call. Without await, form.value was
  //    being set to a Promise instead of the actual data, so the form stayed empty.
  form.value = await response.json()
}

async function save(): Promise<void> {
  if (!form.value) return
  saving.value = true

  // ✅ FIX #3 (fetch/POST): a save needs more than a URL — it needs the method,
  //    a header saying the body is JSON, and the body itself (the edited person).
  await fetch(`${API_URL}/${props.id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form.value),
  })

  saving.value = false
  emit('saved')
}

onMounted(loadPerson)
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="panel">
      <header class="panel__head">
        <h2>Edit Person</h2>
        <button class="x" @click="emit('close')">✕</button>
      </header>

      <div v-if="form" class="form">
        <label>
          Name
          <input v-model="form.name" />
        </label>

        <label>
          Title
          <input v-model="form.title" />
        </label>

        <label>
          Department
          <input v-model="form.department" />
        </label>

        <label>
          Email
          <!-- ✅ FIX #2 (v-model): bind to form.email, not form.name. -->
          <input v-model="form.email" />
        </label>

        <label>
          Location
          <input v-model="form.location" />
        </label>

        <label>
          Status
          <select v-model="form.status">
            <option value="active">active</option>
            <option value="inactive">inactive</option>
          </select>
        </label>

        <label>
          Bio
          <textarea v-model="form.bio" rows="3"></textarea>
        </label>

        <div class="actions">
          <button class="btn" @click="emit('close')">Cancel</button>
          <!-- ✅ FIX #4 (reactivity): no .value in the template — just `saving`. -->
          <button class="btn btn--primary" :disabled="saving" @click="save">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>

      <p v-else class="loading">Loading…</p>
    </div>
  </div>
</template>

<!-- Styles are identical to src/components/EditPerson.vue; omitted here. -->
