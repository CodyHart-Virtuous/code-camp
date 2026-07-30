# Data Explorer Exercise

Each of you is building one chart from the real CRM, matching a screenshot in your `Resources/<YourName>/` folder. You'll build it against a mock version of the real "Data Explorer" API, using the real chart-rendering pieces and the real design system — so what you build here is a genuine stepping stone toward the actual product, not a throwaway.

You'll each work on your own branch off `main` and open a PR back for review.

---

## 1. Run it

You need [Node.js](https://nodejs.org) 18+. Everything else — including the CRM's private design system package — is either public npm or vendored right in this repo (`vendor/`), so you do **not** need access to Virtuous's private npm feed.

From inside **this folder** (`Data Explorer Exercise/`):

```bash
npm install     # first time only
npm start       # starts the mock API and the app together
```

`npm start` launches **two** things at once:

- the **mock API** (Node/Express) on <http://localhost:3002>
- the **app** (Vue) on <http://localhost:5173> — opens in your browser automatically

To stop everything, press `Ctrl + C` in the terminal.

---

## 2. What's in the box

```text
Data Explorer Exercise/
├── Resources/                 ← your target screenshots, one folder per person
├── solution/                  ← reference solutions for all 5. No peeking until you've tried!
├── vendor/                    ← the design system, vendored so npm install doesn't need our private feed
├── server/                    ← the mock API. Already finished — you won't touch it.
│   ├── server.js                  the 5 endpoints
│   ├── periods.js                 parses the `?period=` param every endpoint takes
│   └── data/                      the seed data ("database") each endpoint reads from
└── src/
    ├── App.vue                ← done — just centers your widget on the screen
    ├── Widget.vue              ⭐ YOUR ASSIGNMENT lives here
    ├── config.ts                  endpoint URL constants
    ├── style.css
    ├── light-mode-pin.css     ← done — pins the app to light mode, same as the real mfe
    └── lib/charts/             ← PORTED from the real CRM — already finished, you won't touch these
        ├── BarChart.vue, LineChart.vue, DonutChart.vue, BigNumber.vue
        ├── NNumber.vue             (new — a 2-column grid of BigNumber, for Jordan's exercise)
        └── (a handful of internal helper files these charts depend on)
```

Also installed for you: the real `@virtuous/generosity-design-system` (`Card`, `Dropdown`, `DropdownItem`, `IconButton`, `Badge`, `StandardButton`, …) — vendored as a local `.tgz` in `vendor/` so `npm install` never has to touch Virtuous's private feed — and `@remixicon/vue` for icons, both the same packages the production app uses. The app is pinned to light mode (`light-mode-pin.css`) the same way the real mfe is, so your chart colors match the screenshots regardless of your OS's dark-mode setting.

---

## 3. Your assignment

Find your name below for your screenshot, your endpoint (period param included — see below), and which ported chart primitive to use. All 5 endpoints are always running — you only need the one in your row.

| Person | Screenshot | Endpoint | Ported primitive |
|---|---|---|---|
| Jordan | `Resources/Carmella/YearlyGiving.png` | `GET /api/gifts/yearly?period=relative:years:-2` | `LineChart` — `categoryField="month"`, two `measures` (`thisYear` / `lastYear`) — see note below |
| Lexi | `Resources/Lexi/Giving By Campaign.png` | `GET /api/gifts/by-campaign?top=5&period=relative:calendarYearStart:0` | `DonutChart` — `labelField="campaign"`, `valueField="totalGiving"` |
| Carmella | `Resources/Jordan/Giving Overview.png` | `GET /api/gifts/overview?period=relative:calendarYearStart:0` | `NNumber` — see note below |
| Brian | `Resources/Brian/Donor Retention.png` | `GET /api/contacts/retention?period=relative:months:-12` | `BarChart` — `categoryField="giftCountBucket"`, `valueField="contactCount"` |
| Jenna | `Resources/Jenna/Giving By Channel.png` | `GET /api/gifts/by-channel?top=5&period=relative:calendarYearStart:0` | `DonutChart` — `labelField="channel"`, `valueField="totalGiving"` |

Every endpoint responds with the same envelope the real Data Explorer API uses:

```json
{ "success": true, "data": { "rows": [ /* ... */ ] } }
```

For example, `GET /api/gifts/by-channel?top=3&period=relative:calendarYearStart:0`:

```json
{
  "success": true,
  "data": {
    "rows": [
      { "channel": "Online Giving", "totalGiving": 482000 },
      { "channel": "Direct Mail", "totalGiving": 318000 },
      { "channel": "Major Gift", "totalGiving": 245000 }
    ]
  }
}
```

### The `period` param

Every endpoint takes a `?period=` query param using the same `relative:<unit>:<offset>` mini-DSL the real Data Explorer API's queries use (`relative:months:-12`, `relative:calendarYearStart:0`, `relative:years:-2`, etc.) — the value in your row above is the one the real production widget actually filters by. It's not decorative: pass a shorter period (e.g. `relative:months:-1` instead of the calendar-year-start default) and the numbers really do shrink. Include it in your `fetch` call.

### A note on Jordan's exercise

Your endpoint returns 12 rows shaped `{ month, thisYear, lastYear }` — one row per calendar month, with both this-year's and last-year's totals for that month side by side, so you can plot two lines on one shared category axis (matching the "Last 12 Months" vs. "Previous 12 Months" comparison in your screenshot). `LineChart` already supports multiple Y-axis measures for exactly this — pass a `measures` array instead of a single `valueField`:

```ts
import { LineChart, colorForSeriesIndex } from '@/lib/charts'

const measures = [
  { alias: 'thisYear', name: 'This Year', color: colorForSeriesIndex(0) },
  { alias: 'lastYear', name: 'Last Year', color: colorForSeriesIndex(1) },
]
```

```vue
<LineChart :data="rows" category-field="month" :measures="measures" />
```

---

## 4. The pattern to build toward

Open [`src/Widget.vue`](src/Widget.vue) — that's your canvas, with the full pattern spelled out in a comment block at the top. The shape to follow is the CRM's own **"standard element"** widgets (e.g. its real `TasksWidget`):

- **No props.** Your widget is fully self-contained.
- **Fetch your own data**, yourself, in `onMounted`, including the `?period=` param from your row in the table.
- **Build your own header chrome**: wrap your chart in the real `Card` component, with a title in the `#header-left` slot and a kebab menu (`Dropdown` + `DropdownItem` + `IconButton`) in `#header-right`.
- **Render one ported chart primitive** from `@/lib/charts` in the body, per the table above.
- **Wire up "Remove"**: your kebab menu's `DropdownItem` should `DELETE` your endpoint, then hide the card on success — same pattern as `TasksWidget`'s `onRemove`. The mock API always responds `200`.

Stuck on a design-system component's props or slots? It ships its own "librarian" Claude Code skill (installed automatically into `node_modules` on `npm install`) — ask your AI assistant to look it up for you.

---

## 5. Branching / PR workflow

Branch off `main`, build your widget in `src/Widget.vue`, and open a PR back for review. Since everyone edits the same file on their own branch, there's no shared-file conflict to worry about between people.

---

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` fails on `@virtuous/generosity-design-system` | Make sure `vendor/virtuous-generosity-design-system-3.5.15.tgz` actually exists (it should have come down with `git clone`/`git pull` — it's a committed binary file, not something `npm install` fetches remotely). |
| Port already in use | Something else is on `3002` or `5173`. Stop it, or restart your machine, and `npm start` again. |
| Nothing at localhost:5173 | The browser should open on its own. If not, open it manually. Check the terminal for the CLIENT url. |
| Your chart shows "No data available" | Check the endpoint in the table above matches what you're fetching, and check the Network tab (F12) for the actual response shape. |
