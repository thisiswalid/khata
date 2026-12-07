# Personal Expense Tracker — UI Implementation Plan

**Style:** Editorial ledger (warm paper, ink, rust accent, hairline rules)
**Stack:** Static HTML + CSS + vanilla JS. Tailwind CDN for layout utilities, `styles.css` for the visual system. No build step, no dependencies, no framework.
**Currency:** BDT (৳), Latin digits with `en-US` grouping — e.g. `৳1,450.00`.

---

## 1. Design system

Everything below lives in `styles.css` as CSS custom properties + a small Tailwind config block in `index.html`.

### Color
| Token | Value | Use |
|---|---|---|
| `--paper` | `#FAF8F4` | Page background |
| `--paper-2` | `#F3EFE7` | Row hover, chips, inset panels |
| `--ink` | `#1A1917` | Primary text, figures |
| `--ink-2` | `#5C5750` | Labels, secondary text, metadata |
| `--rule` | `#DED8CC` | Hairline borders (1px, or 0.5px on hidpi) |
| `--rust` | `#A8452B` | Single accent: primary action, bar fills, focus ring |
| `--rust-soft` | `#F0E0D8` | Active filter chip background |
| `--danger` | `#8E2F22` | Delete confirmation only |

No green/red semantics, no per-category rainbow. Categories are distinguished by **text only** — this is the core anti-slop decision.

### Type
- **Display / headings / wordmark:** `Instrument Serif` (400, + italic)
- **Everything else — body, labels, inputs, all figures:** `IBM Plex Mono` (400/500)
- Micro-labels: 10–11px, `text-transform: uppercase`, `letter-spacing: 0.12em`, color `--ink-2`
- Big total: IBM Plex Mono 500, `clamp(2.5rem, 6vw, 3.5rem)`, `font-variant-numeric: tabular-nums`
- All monetary figures: `tabular-nums` + right-aligned in tables

### Shape & motion
- Square corners (0–2px), no shadows, no gradients, no glassmorphism
- Separation by hairline rules and whitespace only
- Motion: 160ms ease on hover states, 420ms cubic-bezier bar growth on first paint, 180ms modal fade/rise
- `@media (prefers-reduced-motion: reduce)` disables all transitions/animations
- Subtle paper grain: single low-opacity inline SVG noise data-URI on `body::before` (opacity ≤ 0.025). Remove if it reads as texture noise.

---

## 2. Files

```
index.html    semantic markup, font + Tailwind CDN, inline `tailwind.config`, app shell
styles.css    design tokens, ledger primitives, components, print styles
app.js        state, persistence, filtering, rendering, chart, modal (single IIFE, no ES modules)
```

**Why no ES modules:** `file://` blocks module imports via CORS. A classic `<script defer src="app.js">` means double-clicking `index.html` just works.
**Tailwind CDN caveat:** it is JS-injected, so if the CDN fails, nothing styled by utilities survives. Mitigation: base typography, colors, and layout primitives are also defined in `styles.css`, so the page stays readable without the CDN. Use Tailwind for spacing/grid/flex only.

---

## 3. Page structure

Single page, no routing. Top-to-bottom:

```
┌─ MASTHEAD ────────────────────────────────────────────────┐
│ LEDGER (serif, letterspaced)        [+ Add expense]        │
│ A quiet record of where the money went.                    │
├─ PERIOD BAND (hairline top & bottom) ─────────────────────┤
│ ‹  February 2026  ›   [Today]        Total spent           │
│                                       ৳2,140.50            │
│                                       12 entries · avg ৳178.38
├─ FILTERS (compact, wraps on mobile) ──────────────────────┤
│ [All categories ▾] [From date] [To date] [Min ৳][Max ৳]    │
│ [This month] [Last 30 days] [All time]        [Clear]      │
├─ GRID (lg: 7 / 5) ────────────────────────────────────────┤
│ ENTRIES (2/3)                    │ BREAKDOWN (1/3)         │
│ 12 Feb  Weekly shop      84.20   │ CATEGORY  SHARE  TOTAL  │
│         Groceries          ✎ 🗑   │ GROCERIES ██████ 1,240  │
│ 11 Feb  Rent          1,450.00   │ RENT      ██████ 1,450   │
│         Housing           ✎ 🗑   │ ...                     │
│ ...                              │ Avg per entry · per cat │
│                                  │ ── 6-month trend ──     │
└──────────────────────────────────┴─────────────────────────┘
```

Mobile (`<640px`): everything stacks; the period band total stays first; each row becomes two lines (date + description / category + amount); the `AVG` column in breakdown is dropped and shown inline under the category label.

---

## 4. Data model & persistence

```js
// localStorage key: "ledger.expenses.v1"
{
  id: "lq3k9x",              // crypto.randomUUID() with fallback
  date: "2026-02-12",        // YYYY-MM-DD, parsed as local date (new Date(y, m-1, d))
  category: "Groceries",     // from fixed CATEGORIES list
  amountCents: 8420,         // INTEGER minor units — never store floats
  description: "Weekly shop",
  createdAt: 1739...,        // ISO string, tiebreaker for sorting
  updatedAt: 1739...
}
```

- `CATEGORIES = ["Groceries","Dining","Transport","Housing","Utilities","Health","Shopping","Fun","Other"]` — fixed `<select>`, stable filter + aggregation.
- **Store cents, sum in cents, format once.** Avoids float drift (`0.1 + 0.2`).
- `formatMoney(cents)` → `৳` + `(cents/100).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})`.
- `parseAmount(str)` → strip commas/spaces/`৳`, `Math.round(parseFloat(x) * 100)`, reject `NaN`/`<= 0`/`> 99,999,999.99`.
- `storage.load()`: try/catch around `JSON.parse`; on corruption, copy raw value to `ledger.expenses.corrupt`, start empty, show a one-time dismissible notice. If `localStorage` throws (private mode/quota), fall back to in-memory + persistent banner ("Changes won't be saved").
- No seed data on first load. Empty state offers **"Load a sample month"** as a clearly-labelled ghost action, so the chart can be judged without polluting a real ledger.

---

## 5. State & derived data

One filter object drives summary, breakdown, chart, and list — no duplicated sources of truth.

```js
filters = { category: "all", from: "", to: "", minCents: null, maxCents: null }
ui = { editingId: null, pendingDeleteId: null, monthCursor: "2026-02" }
```

- **Month stepper ≡ date filter.** `‹ ›` writes `from`/`to` (first/last day of that month) into `filters`; the date inputs visibly update to match. Typing a custom range flips the band label to `Custom range` and dims the stepper. `Today` resets to the current month. One state, two views — no conflicting period concepts.
- `getFiltered()` → filter by category, inclusive date range (`from <= date <= to`), amount bounds; sort by `date` desc, then `createdAt` desc.
- `summarize(list)` → `{ totalCents, count, byCategory: [{category, count, totalCents, avgCents}], avgPerEntry, avgPerCategory }`, sorted by `totalCents` desc, empty categories omitted.
- Recompute on every mutation/filter change and re-render. Dataset is personal-scale; full re-render is correct and simple.
- Debounce amount inputs 120ms; category/date changes render immediately.

---

## 6. Components

### 6.1 Period band
Serif month title with `‹ ›` icon buttons (28px hit target 44px), `Today` text button, then right-aligned total. Under it: `N entries · avg ৳X per entry`. When filters are active, append `· filtered` in rust. This band is the only place a large number lives — deliberately one focal point.

### 6.2 Filter bar
- Controls: category `<select>`; `From`/`To` `<input type="date">`; `Min`/`Max` `<input type="number" inputmode="decimal" step="0.01">` with ৳ prefix inside the field.
- Quick chips: `This month`, `Last 30 days`, `All time` — set the date bounds; active chip gets `--rust-soft` background and rust text.
- `Clear` appears only when any filter is active.
- Invalid range (`from > to`): normalize by swapping on blur, with a quiet inline note; don't silently return zero results.
- Mobile: controls wrap into a 2-column grid, never a horizontal scroll.

### 6.3 Entries list
- `<ul>` rows with `role="list"`; each `<li>` is a grid: `date (64px) | description + category | amount | actions`.
- Date as `<time datetime>` rendered `12 Feb`; amount in mono, `tabular-nums`, right-aligned with the ৳ glyph in `--ink-2`.
- Description truncates with ellipsis + `title` attribute; falls back to category name if empty.
- Actions: pencil + trash, 16px stroke icons (inline SVG, no icon font), `--ink-2` at 45% opacity → 100% on row hover/focus-within. Always in the DOM and keyboard-reachable — never hover-gated.
- Full-row click opens edit; action buttons `stopPropagation`.
- Delete is **two-step inline**: trash turns the row's action area into `Delete? [Yes] [Cancel]`, focus moves to `Yes`, Esc cancels. No `confirm()` dialog.
- Row hover: `--paper-2` background, 140ms. No transform/scale.

### 6.4 Breakdown panel (summary + chart in one)
This single panel satisfies "average spending per category" and "visual chart" without a second dashboard.
- Columns: `CATEGORY | SHARE (bar) | TOTAL | AVG` (AVG = average per entry in that category).
- Bar: 6px tall, `--rust` fill at 0.9 opacity, track in `--rule`; width = `total / maxCategoryTotal`; label always present so the bar is decoration, not the only encoding.
- Rows grow from 0 width via `requestAnimationFrame` after paint, staggered 40ms, 420ms ease — skipped under reduced motion.
- Hovering/focusing a row raises fill opacity to 1 and shows `count × avg` detail inline.
- Footer line, in `--ink-2`, 11px mono: `Average per category ৳X · N categories`.
- **Six-month trend strip:** six small vertical bars (last 6 months, current month solid, others 55% opacity) with month initials beneath. Clicking a bar sets the month. Pure divs, no chart library, no axes.
- Empty (>0 entries but no matches): panel keeps its frame with a single line — `Nothing in this range.`

### 6.5 Add / Edit modal
- Native `<dialog>` with `showModal()` for free focus trapping and Esc; custom backdrop styling, 180ms fade+rise.
- Fields: Date (defaults today; edit prefills), Category (select), Amount (large mono input with ৳ prefix, autofocus, select-all on open), Description (optional, max 80 chars, live counter appears only near the limit).
- Inline validation under each field; no toasts, no alerts. Rules: date required & valid; category required; amount required, `> 0`, ≤ 2 decimals; description optional.
- Enter submits; Esc closes with unsaved-changes guard only if fields are dirty (small inline "Discard changes? [Discard] [Keep editing]" row, not a browser confirm).
- Footer: `Save expense` (rust, full-width on mobile) / `Cancel`. Title reads `New expense` or `Edit expense`; editing shows a `Delete` ghost action that routes to the same two-step confirm.
- `aria-live="polite"` confirms `Expense saved` / `Expense deleted`; focus returns to the triggering button.

### 6.6 Empty states
- **No data at all:** centered, generous whitespace — serif line `No expenses recorded.`, one rust `Add your first expense` button, and a `or load a sample month` ghost link with a one-line explanation that it can be cleared anytime.
- **No filter matches:** single line in the list frame — `Nothing matches these filters.` + `Clear filters` text button. Never both empty states at once.

---

## 7. Accessibility & correctness

- Landmarks: `header`, `main`, `section` with `aria-labelledby`; one `h1` (wordmark).
- Every input has a real `<label>`; amount uses `inputmode="decimal"`.
- Focus-visible: 2px rust outline with 2px offset on all interactive elements — visible on paper and on `--paper-2`.
- Contrast: verify `--rust` on `--paper` ≥ 4.5:1 (it is used for small text like `Clear`/`filtered`; if it measures under, darken to `#95391F` for text and keep `#A8452B` for fills). Verify `--ink-2` on paper ≥ 4.5:1.
- Announce filter results: `<p class="sr-only" aria-live="polite">12 entries, total ৳2,140.50</p>`.
- Action buttons carry names: `Edit Weekly shop, 12 February` — not bare "Edit".
- **Escape all user content with `textContent`**, never `innerHTML` interpolation. Descriptions are user input; this is the one real XSS surface in a localStorage app.
- Dates parsed with numeric constructor (`new Date(y, m-1, d)`) so no UTC shift moves an entry to the previous day.
- Keyboard: Tab order matches visual order; `n` opens the new-expense dialog when focus is not in a field; `/` focuses the category filter. (Nice-to-have; skip if it complicates.)
- Print stylesheet: `@media print` → white background, hide masthead actions/filter bar/row actions, single column, black text, print `February 2026 — Expense ledger` heading and the total. A ledger that prints properly is the point of the style.

---

## 8. Edge cases to handle

- Amount `0`, negative, empty, `abc` → reject with inline message; `1,450.5` accepted; `12.999` rounds to `13.00`.
- Very large totals (7+ digits) must not break the period band — number shrinks via `clamp` and wraps the label, never the figure.
- Description: 200 chars of unbroken text must not blow the grid → `truncate` + `min-width:0` on the flex child.
- Deleting the last entry in a filter set → empty state swaps in without a layout jump (panel keeps min-height).
- Editing an entry's date out of the current filter window → it disappears; announce `Expense saved` so it doesn't feel lost.
- Month stepping across year boundaries (Dec → Jan) and back.
- `localStorage` disabled/quota exceeded/corrupted JSON → in-memory fallback with banner, never a crash or a blank page.
- Reload mid-filter → filters are not persisted (fresh session starts at current month); expenses are.

---

## 9. Build order

1. `index.html` shell: head, fonts, Tailwind CDN + inline config, masthead, empty main containers, `<dialog>` markup.
2. `styles.css`: tokens, base type, rules, chips, buttons, row/breakdown primitives, print styles.
3. `app.js`: utilities (`formatMoney`, `parseAmount`, `uid`, date helpers), storage layer, state, derived selectors.
4. Render entries + period band from hardcoded in-memory sample to lock visual rhythm.
5. Wire storage: add → list, reload persistence.
6. Add/Edit `<dialog>` + validation + focus handling.
7. Two-step delete with inline confirm.
8. Filter bar (category, date range, min/max, quick chips, clear) + month stepper unified through `filters`.
9. Breakdown panel with animated bars + six-month trend.
10. Empty states, sample-month loader, `aria-live`, keyboard shortcuts, reduced motion, print rules.
11. Responsive + cross-browser pass; contrast measurement; console clean.

---

## 10. Verification

Serve locally (avoids any `file://` quirks): `python -m http.server 8000` → `http://localhost:8000`. Double-clicking `index.html` must also work.

**Functional**
- [ ] Add expense with all four fields → appears in list, total and breakdown update.
- [ ] Add with empty description → row falls back to category name.
- [ ] Add with amount `0`, `-5`, `abc` → blocked with inline messages, no console errors.
- [ ] Add `1,450.5` → stored/displayed as `৳1,450.50`; reload → still there.
- [ ] Edit an expense's amount/category/date → list, total, breakdown, and trend all reflect it.
- [ ] Delete → inline confirm → row gone, totals recomputed.
- [ ] Filter by category only; by date range only; by min/max only; by all three at once → list, total, and bars agree.
- [ ] Month stepper ‹ › updates date inputs and all panels; `Today` returns to current month; crossing January/December works.
- [ ] `Clear` resets to current month and restores all entries for that month.
- [ ] `Load a sample month` populates ~8 entries and is fully clearable.
- [ ] Hard reload with 20+ entries → data intact, sorted date-desc.

**Visual / UX**
- [ ] At 360px, 768px, 1440px: no horizontal scroll, no clipped figures, rows reflow to two lines on mobile.
- [ ] Long description (100+ chars) truncates without breaking grid alignment.
- [ ] Keyboard only: Tab through filters → rows → actions, open dialog, submit, Esc close, delete confirm. Focus never lost behind the dialog.
- [ ] Reduced-motion OS setting → no bar growth, no modal rise.
- [ ] Print preview → clean ledger, no buttons, readable total.
- [ ] Contrast check on `--rust` and `--ink-2` against `--paper` ≥ 4.5:1.
- [ ] Console: zero errors/warnings; localStorage key has expected shape.

---

## 11. Out of scope (intentionally)

Multi-currency, budgets/limits, recurring expenses, CSV import/export, backend sync, auth, PWA/offline worker, dark mode. CSV/JSON export is the natural fast-follow if wanted later — the storage shape already supports it.
