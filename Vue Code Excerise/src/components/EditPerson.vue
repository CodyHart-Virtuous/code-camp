<script setup lang="ts">
/* ==========================================================================
 * EditPerson.vue  —  ⚠️  THIS COMPONENT IS BROKEN ON PURPOSE.  ⚠️
 *
 * This is your HOMEWORK. It's supposed to:
 *   1. Load one person's full details from GET /api/people/:id
 *   2. Show them in a form you can edit
 *   3. Save your changes back with POST /api/people/:id
 *
 * Right now it does none of those correctly. There are FOUR bugs hiding in
 * here. Some show up as weird behavior when you run the app; some your editor
 * underlines in red before you even run it (that red squiggle is TypeScript
 * trying to help you — read it!).
 *
 * The README has a "Homework" section describing the four symptoms. Your job is
 * to find the line causing each one and fix it. The finished version is in
 * ../solution/EditPerson.solution.vue if you get truly stuck.
 * ========================================================================== */

import { ref, onMounted } from 'vue'
import type { PersonDetail } from '../types'
import { API_URL } from '../config'

const props = defineProps<{
  id: number
}>()

const emit = defineEmits<{
  saved: []
  close: []
}>()

// A local, editable copy of the person. We load into this — we never edit the
// data in place on the server until the user hits Save.
const form = ref<PersonDetail | null>(null)
const saving = ref(false)

// Load this person's full detail (the drill-down request).
async function loadPerson(): Promise<void> {
  const response = await fetch(`${API_URL}/${props.id}`)

  // BUG: the form never fills in with the person's info. Why might `form`
  //      end up holding something that isn't actually the data yet?
  form.value = response.json()
}

// Save the edited person back to the server.
async function save(): Promise<void> {
  if (!form.value) return
  saving.value = true

  // BUG: clicking Save appears to do nothing — reopen the card and your change
  //      is gone. This request isn't actually SENDING the edited person to the
  //      server. What does a "save" (POST) request need besides a URL?
  await fetch(`${API_URL}/${props.id}`)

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
          <!-- BUG: type in this Email box and watch the Name change instead.
               This input is bound to the wrong field. -->
          <input v-model="form.name" />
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
          <!-- BUG: the button never shows "Saving…" and never disables while a
               save is in flight. Remember: in the <template> you do NOT write
               .value on a ref. -->
          <button class="btn btn--primary" :disabled="saving.value" @click="save">
            {{ saving.value ? 'Saving…' : 'Save' }}
          </button>
        </div>
      </div>

      <p v-else class="loading">Loading…</p>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 10;
}

.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  width: 100%;
  max-width: 440px;
  padding: 24px;
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.panel__head h2 {
  margin: 0;
  font-size: 20px;
}

.x {
  background: none;
  border: none;
  color: var(--text-dim);
  font-size: 18px;
}

.x:hover {
  color: var(--text);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: var(--text-dim);
}

input,
select,
textarea {
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 14px;
  resize: vertical;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

.btn {
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 9px 18px;
  font-size: 14px;
  font-weight: 600;
}

.btn:hover {
  border-color: var(--accent);
}

.btn--primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #0f1115;
}

.btn--primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading {
  color: var(--text-dim);
  padding: 20px 0;
}
</style>
