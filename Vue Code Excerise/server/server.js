/*
 * The team directory API.
 *
 * This is the "backend" for the exercise. You do NOT need to change anything in
 * here to complete the in-class work or the homework — it's already finished.
 * It's short on purpose, so you can read it top to bottom and see exactly what
 * the three endpoints do.
 *
 * Endpoints:
 *   GET  /api/people        -> the whole list (the card fields only)
 *   GET  /api/people/:id    -> one person, WITH the extra detail fields
 *   POST /api/people/:id    -> save edits to one person
 *
 * It runs on http://localhost:3001. The Vue dev server (port 5173) forwards
 * anything starting with /api to here — see the `proxy` setting in
 * vite.config.ts. That's why the app can just call fetch('/api/people').
 */

const express = require('express')
const cors = require('cors')
const { people } = require('./people')

const app = express()
const PORT = 3001

app.use(cors())            // allow the browser to call us from a different port
app.use(express.json())    // parse JSON request bodies (used by POST)

// Work on an in-memory copy so edits made during class "stick" until the server
// restarts — but the original seed file (people.js) is never touched.
let directory = people.map((person) => ({ ...person }))

// The list view only needs the "card" fields. We deliberately leave off `bio`
// and `startDate` so those only arrive on the drill-down request below.
function toCard(person) {
  const { bio, startDate, ...card } = person
  return card
}

// Small helper so the loading spinner is actually visible in class. Real APIs
// are never instant; this fakes ~400ms of network latency.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// GET /api/people — the full list, as lightweight cards.
app.get('/api/people', async (req, res) => {
  await delay(400)
  res.json(directory.map(toCard))
})

// GET /api/people/:id — one person, including the extra detail fields.
app.get('/api/people/:id', async (req, res) => {
  await delay(200)
  const id = Number(req.params.id)
  const person = directory.find((p) => p.id === id)

  if (!person) {
    return res.status(404).json({ error: `No person with id ${id}` })
  }

  res.json(person)
})

// POST /api/people/:id — save edits. The request body is the updated person.
app.post('/api/people/:id', async (req, res) => {
  await delay(300)
  const id = Number(req.params.id)
  const index = directory.findIndex((p) => p.id === id)

  if (index === -1) {
    return res.status(404).json({ error: `No person with id ${id}` })
  }

  // Merge the incoming fields over the existing record. We force `id` back to
  // the URL's id so a bad payload can't change which record we saved.
  directory[index] = { ...directory[index], ...req.body, id }

  console.log(`Saved changes to #${id} (${directory[index].name})`)
  res.json(directory[index])
})

app.listen(PORT, () => {
  console.log(`\n  Team directory API running at http://localhost:${PORT}`)
  console.log(`  Try it: http://localhost:${PORT}/api/people\n`)
})
