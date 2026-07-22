<script setup lang="ts">
/*
 * PersonCard — one card in the grid.
 *
 * This component is DONE. Read it as your worked example: it shows a typed
 * prop coming IN, two typed events going OUT, a computed value, and a couple of
 * conditionals in the template. When you build the grid in App.vue you'll hand
 * each card a `person`; when a card's buttons are clicked it tells the parent
 * by emitting an event. That's the whole "data down, events up" idea in one file.
 */
import { computed } from 'vue'
import type { Person } from '../types'

// --- Data coming IN (a prop) ---
// The parent MUST pass a `person`, and TypeScript checks it's the right shape.
const props = defineProps<{
  person: Person
}>()

// --- Events going OUT (emits) ---
// We don't change the data ourselves — we tell the parent what happened and let
// it decide. Each event carries a typed payload (here, the person's id).
const emit = defineEmits<{
  edit: [id: number]
  favorite: [id: number]
}>()

// --- A computed value ---
// Turn "Alex Rivera" into "AR" for the avatar circle. `computed` re-runs
// automatically if the name ever changes.
const initials = computed(() =>
  props.person.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase(),
)
</script>

<template>
  <article class="card">
    <div class="card__top">
      <div class="avatar">{{ initials }}</div>

      <!-- @click is shorthand for v-on:click. We emit; the parent reacts. -->
      <!-- :class with an object: the 'is-on' class is added only when favorite is true. -->
      <button
        class="star"
        :class="{ 'is-on': person.favorite }"
        :title="person.favorite ? 'Remove favorite' : 'Add favorite'"
        @click="emit('favorite', person.id)"
      >
        ★
      </button>
    </div>

    <h2 class="card__name">{{ person.name }}</h2>
    <p class="card__title">{{ person.title }}</p>

    <dl class="card__meta">
      <div class="meta-row">
        <dt>Team</dt>
        <dd>{{ person.department }}</dd>
      </div>
      <div class="meta-row">
        <dt>Location</dt>
        <dd>{{ person.location }}</dd>
      </div>
      <div class="meta-row">
        <dt>Email</dt>
        <dd class="truncate">{{ person.email }}</dd>
      </div>
    </dl>

    <div class="card__footer">
      <!-- A conditional class based on a union type. Try changing a person's -->
      <!-- status in server/people.js and watch this badge switch. -->
      <span class="badge" :class="person.status === 'active' ? 'badge--active' : 'badge--inactive'">
        {{ person.status }}
      </span>
      <button class="btn" @click="emit('edit', person.id)">Edit</button>
    </div>
  </article>
</template>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.12s ease, border-color 0.12s ease;
}

.card:hover {
  transform: translateY(-3px);
  border-color: var(--accent);
}

.card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.5px;
}

.star {
  background: none;
  border: none;
  font-size: 22px;
  line-height: 1;
  color: var(--gray);
  padding: 2px 4px;
}

.star.is-on {
  color: var(--gold);
}

.card__name {
  margin: 10px 0 0;
  font-size: 18px;
}

.card__title {
  margin: 0;
  color: var(--text-dim);
  font-size: 14px;
}

.card__meta {
  margin: 14px 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.meta-row dt {
  color: var(--text-dim);
}

.meta-row dd {
  margin: 0;
  text-align: right;
}

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 60%;
}

.card__footer {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.badge {
  font-size: 12px;
  text-transform: capitalize;
  padding: 3px 10px;
  border-radius: 999px;
  font-weight: 600;
}

.badge--active {
  background: var(--green-soft);
  color: var(--green);
}

.badge--inactive {
  background: var(--gray-soft);
  color: var(--gray);
}

.btn {
  background: var(--surface-2);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 600;
}

.btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}
</style>
