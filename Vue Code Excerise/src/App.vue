<script setup lang="ts">
/* ==========================================================================
 * App.vue — the in-class exercise. THIS is the file you'll be editing.
 *
 * Goal for the next 30 minutes: fetch the team from the API and show everyone
 * as a grid of cards. There are three TODOs below. Do them in order:
 *
 *   TODO #1  Fetch the people from the API              (the "api request" bit)
 *   TODO #2  Loop over them into a grid of cards        (the "looping" bit)
 *   TODO #3  CHALLENGE — filter the grid with search    (the "conditionals" bit)
 *
 * Everything else (the card component, the styling, the edit panel, the server)
 * is already built. When you're stuck, the finished version of this file lives
 * in ../solution/App.solution.vue — but try first!
 * ========================================================================== */

import { ref, computed, onMounted } from 'vue'
import type { Person } from './types'
import { API_URL } from './config'
import PersonCard from './components/PersonCard.vue'
import EditPerson from './components/EditPerson.vue'

// --- Reactive state -------------------------------------------------------
// A `ref` is a reactive box. Read/write its contents with `.value` in <script>.
// (In the <template> below you DON'T write .value — Vue unwraps it for you.)

const people = ref<Person[]>([]) //  the list from the API. Starts empty.
const loading = ref(true) //         true while we're waiting on the network
const searchTerm = ref('') //        whatever the user has typed in the search box
const editingId = ref<number | null>(null) // which person's Edit panel is open

// --- TODO #1 --------------------------------------------------------------
// Fetch the list of people and put it into `people`.
//
//   STEP 1  Call the API. `fetch` is async, so we `await` it:
//               const response = await fetch(API_URL)
//   STEP 2  Turn the response into real data. Annotate it so TypeScript knows
//           what came back (fetch gives back `any` otherwise):
//               const data: Person[] = await response.json()
//   STEP 3  Store it. Remember the .value — this is in <script>:
//               people.value = data
//
// Right now the function does nothing, so the app will say "Couldn't load the
// team." Fill it in and the cards' data will be ready.
async function loadPeople(): Promise<void> {
  loading.value = true

  // ⬇⬇⬇  YOUR CODE HERE  ⬇⬇⬇


  // ⬆⬆⬆  YOUR CODE HERE  ⬆⬆⬆

  loading.value = false
}

// --- TODO #3 (CHALLENGE) --------------------------------------------------
// Make the search box actually work. `filteredPeople` is a computed value: a
// value that's derived from other reactive values and recalculates on its own
// whenever they change. The grid below loops over THIS, not `people` directly.
//
// Right now it returns everyone. Change it so it only returns the people whose
// name matches what's typed in `searchTerm`. A starting point:
//
//     const term = searchTerm.value.toLowerCase()
//     return people.value.filter((person) =>
//       person.name.toLowerCase().includes(term)
//     )
//
// Bonus: match on `title` or `department` too, so "design" finds the designers.
const filteredPeople = computed<Person[]>(() => {
  return people.value // ← replace this line with your .filter(...)
})

// --- Edit panel wiring (already done — this becomes your homework) --------
function openEditor(id: number) {
  editingId.value = id
}
function closeEditor() {
  editingId.value = null
}
function onSaved() {
  closeEditor()
  loadPeople() // reload so the edited card shows its new data
}

// --- Favorite toggle (a taste of "events up") -----------------------------
// The card emits 'favorite' with an id; we flip that person's flag here.
function toggleFavorite(id: number) {
  const person = people.value.find((p) => p.id === id)
  if (person) {
    person.favorite = !person.favorite
  }
}

// Load the team as soon as the app appears on screen.
onMounted(loadPeople)
</script>

<template>
  <div class="page">
    <header class="header">
      <div>
        <h1>Team Directory</h1>
        <p class="subtitle">Code Camp — Week 3</p>
      </div>
      <!-- v-model = two-way binding. Type here, `searchTerm` updates instantly. -->
      <input
        v-model="searchTerm"
        class="search"
        type="search"
        placeholder="Search the team…"
      />
    </header>

    <!-- CONDITIONALS: show exactly one of these depending on the state. -->
    <p v-if="loading" class="state">Loading the team…</p>

    <p v-else-if="people.length === 0" class="state">
      Couldn't load the team. Is the server running? (Did you finish TODO #1?)
    </p>

    <p v-else-if="filteredPeople.length === 0" class="state">
      No one matches “{{ searchTerm }}”.
    </p>

    <!-- THE GRID -->
    <div v-else class="grid">
      <!-- === TODO #2 =====================================================
           Loop over `filteredPeople` and render one <PersonCard> for each.

             STEP 1  Use v-for to repeat the card once per person:
                        v-for="person in filteredPeople"
             STEP 2  Give each one a :key so Vue can track them:
                        :key="person.id"
             STEP 3  Pass the person down as a prop:
                        :person="person"
             STEP 4  Listen for the card's events and call our handlers:
                        @edit="openEditor"
                        @favorite="toggleFavorite"

           All together it looks like:

             <PersonCard
               v-for="person in filteredPeople"
               :key="person.id"
               :person="person"
               @edit="openEditor"
               @favorite="toggleFavorite"
             />

           Delete this comment block and add the <PersonCard> here.
           ================================================================ -->
    </div>

    <!-- The Edit panel. Opens when a card's Edit button is clicked.
         Heads up: this component is BROKEN on purpose — that's your homework. -->
    <EditPerson
      v-if="editingId !== null"
      :id="editingId"
      @saved="onSaved"
      @close="closeEditor"
    />
  </div>
</template>

<style scoped>
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px 24px 64px;
}

.header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 32px;
}

h1 {
  margin: 0;
  font-size: 30px;
  letter-spacing: -0.5px;
}

.subtitle {
  margin: 4px 0 0;
  color: var(--text-dim);
  font-size: 14px;
}

.search {
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 14px;
  min-width: 240px;
}

.search:focus {
  outline: none;
  border-color: var(--accent);
}

.state {
  color: var(--text-dim);
  font-size: 15px;
  text-align: center;
  padding: 60px 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}
</style>
