<script setup lang="ts">
/* ==========================================================================
 * ANSWER KEY — the finished version of src/App.vue.
 *
 * This file is for reference only; it isn't wired into the running app. Try the
 * TODOs in src/App.vue yourself before peeking here. The three answers are
 * marked "✅ TODO #n" below.
 * ========================================================================== */

import { ref, computed, onMounted } from 'vue'
import type { Person } from '../src/types'
import { API_URL } from '../src/config'
import PersonCard from '../src/components/PersonCard.vue'
import EditPerson from '../src/components/EditPerson.vue'

const people = ref<Person[]>([])
const loading = ref(true)
const searchTerm = ref('')
const editingId = ref<number | null>(null)

// ✅ TODO #1 — fetch the people
async function loadPeople(): Promise<void> {
  loading.value = true
  const response = await fetch(API_URL)
  const data: Person[] = await response.json()
  people.value = data
  loading.value = false
}

// ✅ TODO #3 — filter the list by the search term
const filteredPeople = computed<Person[]>(() => {
  const term = searchTerm.value.trim().toLowerCase()
  if (!term) return people.value
  return people.value.filter(
    (person) =>
      person.name.toLowerCase().includes(term) ||
      person.title.toLowerCase().includes(term) ||
      person.department.toLowerCase().includes(term),
  )
})

function openEditor(id: number) {
  editingId.value = id
}
function closeEditor() {
  editingId.value = null
}
function onSaved() {
  closeEditor()
  loadPeople()
}
function toggleFavorite(id: number) {
  const person = people.value.find((p) => p.id === id)
  if (person) person.favorite = !person.favorite
}

onMounted(loadPeople)
</script>

<template>
  <div class="page">
    <header class="header">
      <div>
        <h1>Team Directory</h1>
        <p class="subtitle">Code Camp — Week 3</p>
      </div>
      <input
        v-model="searchTerm"
        class="search"
        type="search"
        placeholder="Search the team…"
      />
    </header>

    <p v-if="loading" class="state">Loading the team…</p>
    <p v-else-if="people.length === 0" class="state">Couldn't load the team.</p>
    <p v-else-if="filteredPeople.length === 0" class="state">
      No one matches “{{ searchTerm }}”.
    </p>

    <!-- ✅ TODO #2 — loop the cards -->
    <div v-else class="grid">
      <PersonCard
        v-for="person in filteredPeople"
        :key="person.id"
        :person="person"
        @edit="openEditor"
        @favorite="toggleFavorite"
      />
    </div>

    <EditPerson
      v-if="editingId !== null"
      :id="editingId"
      @saved="onSaved"
      @close="closeEditor"
    />
  </div>
</template>

<!-- Styles are identical to src/App.vue; omitted here to keep the answer key
     focused on the JavaScript/TypeScript answers. -->
