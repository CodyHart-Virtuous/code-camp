# Team Directory — Week 3 In-Class Exercise

A tiny full-stack app: a **Node API** serves a list of people, and a **Vue + TypeScript** front end shows them as a grid of cards you can search and edit.

You'll build the grid live in class. You'll fix the edit panel for homework.

---

## 1. Run it (2 minutes)

You need [Node.js](https://nodejs.org) 18 or newer. Check with `node --version`.

From the **top level of the repo** (the folder with `package.json`, _not_ this folder):

```bash
npm install     # first time only — downloads the libraries
npm start       # starts the API and the app together
```

`npm start` launches **two** things at once:

- the **API** (Node) on <http://localhost:3001>
- the **app** (Vue) on <http://localhost:5173> — this opens in your browser automatically

Leave that terminal running. When you edit a file and save, the browser updates instantly (that's Vite's hot reload). To stop everything, press `Ctrl + C` in the terminal.

> **Windows note:** use the same commands. They're already set up to work with PowerShell.

---

## 2. What's in the box

Everything for the exercise lives in this **`Vue Code Excerise`** folder. (Only `package.json` and `node_modules` sit at the top level, so one `npm install` covers both halves of the app.)

```text
Vue Code Excerise/
├── server/                  ← the API. Already finished — you won't touch it.
│   ├── server.js               the three endpoints
│   └── people.js               the seed data (your "database")
│
├── src/                     ← the Vue app
│   ├── App.vue              ← ⭐ THE IN-CLASS EXERCISE lives here
│   ├── components/
│   │   ├── PersonCard.vue      one card — DONE, read it as your example
│   │   └── EditPerson.vue   ← 🐛 THE HOMEWORK lives here (it's broken)
│   ├── types.ts                the Person / PersonDetail interfaces
│   ├── config.ts               the API_URL constant
│   ├── style.css               colors + layout, so it looks good day one
│   └── main.ts                 boots the app
│
├── solution/                ← answer keys. No peeking until you've tried!
│   ├── App.solution.vue
│   └── EditPerson.solution.vue
│
├── index.html
├── vite.config.ts
└── tsconfig.json
```

### The API (already built for you)

| Method | Endpoint            | What it does                                   |
| ------ | ------------------- | ---------------------------------------------- |
| `GET`  | `/api/people`       | The whole list (just the fields a card needs)  |
| `GET`  | `/api/people/:id`   | **One** person, with extra detail (`bio`, etc.) |
| `POST` | `/api/people/:id`   | Saves your edits to one person                 |

Open <http://localhost:3001/api/people> in your browser to see the raw JSON the app is working with.

### The mental model: **data down, events up**

```text
        App.vue  (the parent — owns the list of people)
          │
          │  :person   (data flows DOWN as a prop)
          ▼
     PersonCard.vue  ── @edit / @favorite ──►  (events flow UP as emits)
```

A parent hands data to a child through **props**. A child never changes the parent's data directly — it **emits** an event and lets the parent decide. That one rule explains most of Vue.

---

## 3. The in-class exercise — `src/App.vue`

Open [`src/App.vue`](src/App.vue). There are **three TODOs**, in order. The app already runs before you start — it just says _"Couldn't load the team"_ because nothing is fetched yet.

| #     | What you'll write                     | Concept              |
| ----- | ------------------------------------- | -------------------- |
| **1** | `fetch` the people from the API       | API request + `async/await` |
| **2** | `v-for` over them into a grid of cards | Looping + props + `:key` |
| **3** | Filter the grid with the search box   | `.filter()` + `computed` (the **challenge**) |

Each TODO has step-by-step hints right there in the file. After **#1 and #2** you'll have a working, searchable-once-you-do-#3 directory. Do them one at a time and save after each — the browser updates as you go.

> Falling behind? The finished file is in [`solution/App.solution.vue`](solution/App.solution.vue).

---

## 4. Homework — fix the broken editor

Click **Edit** on any card and the panel that opens is [`src/components/EditPerson.vue`](src/components/EditPerson.vue). It's **broken on purpose**. There are **four bugs**, one for each idea from this week. Find the line causing each symptom and fix it:

| Bug | Symptom | The concept it's testing |
| --- | ------- | ------------------------ |
| **1** | The form opens but every field is **empty** — the person's info never loads. | `async` / `await` |
| **2** | Typing in the **Email** box changes the **Name** instead. | `v-model` binding |
| **3** | Clicking **Save** seems to work, but reopen the card and your change is **gone**. | `fetch` + how a `POST` request is shaped |
| **4** | The **Save** button never shows "Saving…" and never disables while saving. | reactivity — `.value` in the template |

Tips:

- Some of these light up as **red underlines** in your editor before you even run the app — that's TypeScript pointing at the problem. Read the error; it's usually right.
- Others only show up as **weird behavior** at runtime. Open the browser DevTools **Network** tab (F12) to watch the requests the app makes — it's a great way to see bug #3.
- Work one bug at a time and re-test after each fix.

Answer key (last resort): [`solution/EditPerson.solution.vue`](solution/EditPerson.solution.vue).

### Going further (optional, from the syllabus)

- Add a **"favorites only"** toggle that hides everyone who isn't starred. (What type should that new ref be?)
- Add a **sort dropdown** with at least two options (e.g. by name, by department).
- Open a **pull request** before Week 4 — we'll use this app as our coding-agent playground.

---

## 5. Cheat sheet

```ts
const count = ref(0)          // a reactive box. In <script>, read/write count.value
```

```vue
<p>{{ count }}</p>                        <!-- template: NO .value -->
<p v-if="user">Hi {{ user.name }}</p>     <!-- conditional render -->
<li v-for="p in people" :key="p.id">      <!-- loop (always give a :key) -->
<input v-model="term" />                  <!-- two-way binding -->
<img :src="url" />                        <!-- : is shorthand for v-bind -->
<button @click="save">Save</button>       <!-- @ is shorthand for v-on -->
```

```ts
people.filter((p) => p.active) // keep the ones that pass the test → Person[]
people.map((p) => p.name)      // transform each → string[]
people.find((p) => p.id === 3) // first match → Person | undefined
```

---

## 6. Troubleshooting

| Problem | Fix |
| ------- | --- |
| `npm start` fails / "command not found" | Run `npm install` first, from the **top-level** folder. |
| App says "Couldn't load the team" | Have you finished **TODO #1**? Also confirm the SERVER line appeared in your terminal. |
| Nothing at localhost:5173 | The browser should open on its own. If not, open it manually. Check the terminal for the CLIENT url. |
| Port already in use | Something else is on `3001` or `5173`. Stop it, or restart your machine, and `npm start` again. |
| Edits don't save | That's the homework — see bug #3. |
| `git checkout` to catch up | Each stage is easy to redo; if you want a clean slate, discard your changes to `App.vue` and start the TODOs again. |
