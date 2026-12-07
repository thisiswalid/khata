# Khata

A ledger for what you spend. A small, dependency-free expense tracker that runs from a single folder.

No build step, no framework, no `npm install`. Open `index.html` and it works.

## What it does

- **Record** an expense with a date, amount, category, and note.
- **Edit or delete** any line — click a line to load it into the form.
- **Filter** by category, date range, or amount band.
- **Summarise** the total, the per-category split with proportional bars, each category's average entry, and a six-month trend.

## Features

- Amounts are stored as integer minor units (paisa), parsed with string arithmetic rather than `parseFloat`, so totals never drift.
- Data lives in `localStorage` under `khata.expenses.v1`. Nothing leaves the browser.
- A six-month demo ledger loads on first visit, with a one-click way to clear it.
- Keyboard: `/` focuses the amount field, `Esc` cancels an edit.
- Prints cleanly — the form, filters, and action buttons drop out.
- Respects `prefers-reduced-motion`.

## Running it

Open `index.html` directly, or serve the folder:

```sh
npx serve .
# or
php -S localhost:8000
# or
py -m http.server 8000
```

There is no build output to generate — what you see in the folder is what runs.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Markup, fonts, semantic structure |
| `styles.css` | Design tokens, layout, components, print styles |
| `app.js` | State, persistence, filtering, rendering, charts |

## Design

Editorial ledger: warm paper, ink, a single rust accent, hairline rules, and a serif for headings and the headline total. Categories are marked with muted, distinguishable dots rather than a legend.

## Notes

- Money is BDT, formatted with Latin digits (`৳1,450.50`).
- Storage failures (private mode, quota, corrupted JSON) degrade to an in-memory session with a visible notice instead of a crash. A corrupt payload is preserved under `khata.expenses.corrupt` rather than discarded.
- All user-supplied text is rendered with `textContent`, never `innerHTML`.
