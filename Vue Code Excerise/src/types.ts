/*
 * The shapes of the data our app works with.
 *
 * Defining these once, here, means every component that imports `Person` gets
 * autocomplete on `person.name`, `person.status`, etc. — and an instant red
 * squiggle if it ever touches a field that doesn't exist.
 */

// A person as it appears on a card (what GET /api/people returns).
export interface Person {
  id: number
  name: string
  title: string
  department: string
  email: string
  location: string
  // A union type: status can ONLY ever be one of these two exact strings.
  status: 'active' | 'inactive'
  favorite: boolean
}

// The drill-down view (what GET /api/people/:id returns): everything a card
// has, PLUS a couple of extra fields. `extends` means "a PersonDetail is a
// Person, and then some."
export interface PersonDetail extends Person {
  bio: string
  startDate: string
}
