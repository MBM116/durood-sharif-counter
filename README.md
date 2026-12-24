# ✦ Durood Sharif Counter — VIP Full-Stack App

A dark-and-gold, full-stack rebuild of the **Durood Sharif Counter Calculator**
spreadsheet. Data is stored in a real database and **isolated per year**.

![theme](https://img.shields.io/badge/theme-black%20%26%20gold-D4AF37)
![stack](https://img.shields.io/badge/stack-React%20%2B%20Express%20%2B%20SQLite-blue)
![license](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

| # | Feature |
|---|---------|
| 1 | **Dynamic Year Selector** — dropdown of saved years + add any custom year (1900–2200) |
| 2 | **Per-Year Isolation** — a new year starts completely empty; edits never leak across years |
| 3 | **Locked Fields** — month names, dates/weekdays, and totals are read-only |
| 4 | **Editable “# Count” only** — the single editable column, per day, per month |
| 5 | **VIP Dark UI** — obsidian background, gold gradients, glassmorphism, Cinzel display type |
| 6 | **Animated Visualizations** — column chart (Recharts), yearly summary sparkline bars, animated totals with count-up |
| 7 | **Debounced Auto-Save** — smooth typing, persisted automatically (450 ms debounce + instant flush on blur) |
| 8 | **Responsive** — 1→4 column month grid on mobile → desktop |

---

## 🧱 Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts
- **Backend:** Node.js, Express, better-sqlite3
- **Database:** SQLite (file-based, zero-config)
- **Fonts:** Cinzel (display) + Inter (body)

---

## ✅ Prerequisites

- **Node.js 18 or newer** (Node 20+ recommended)
- npm 9+ (ships with Node)
- A C++ toolchain is **not** required — `better-sqlite3` ships prebuilt binaries for common platforms.
  If your platform needs to compile it, install `python3` + `make` + `g++` (Linux/macOS) or
  “Desktop development with C++” (Windows).

Check your version:

```bash
node -v
npm -v
```

---

## 🚀 Quick Start

### 1. Clone / extract the project

```bash
cd durood-sharif-counter
```

### 2. Install everything (one command)

```bash
npm install
```

> The root `postinstall` script automatically installs both `server/` and `client/` dependencies.
> If that ever fails, run the two commands manually:
> ```bash
> npm --prefix server install
> npm --prefix client install
> ```

### 3. Run the app (both servers at once)

```bash
npm run dev
```

You should see:

```
✦ Durood API running on http://localhost:4000
  ➜  Local:   http://localhost:5173/
```

### 4. Open the app

👉 **http://localhost:5173**

The Vite dev server proxies `/api/*` → `http://localhost:4000` automatically — no CORS config needed.

---

## 🧪 Alternative: run the two servers in separate terminals

**Terminal 1 — API**
```bash
cd server
npm run dev
```

**Terminal 2 — Web**
```bash
cd client
npm run dev
```

---

## 🗂️ How Data Works

### Database schema

```sql
CREATE TABLE years (
  year       INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE counts (
  year       INTEGER NOT NULL,
  month      INTEGER NOT NULL,   -- 1..12
  day        INTEGER NOT NULL,   -- 1..31 (validated per month/year)
  count      INTEGER NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (year, month, day)
);
```

- Every count row carries its `year`, so **years are naturally isolated**.
- The SQLite file lives at `server/data/durood.db` (created on first boot, git-ignored).
- A `count = 0` is stored as a **deletion** (keeps the DB tidy).
- `day` is validated against the real number of days of that month/year
  (e.g. Feb 29 is only accepted in a leap year).

### Year isolation behaviour

| Action | Result |
|---|---|
| Switch year in the dropdown | Loads only that year's rows — other years are untouched |
| Add a new year | Creates an empty `years` row — every day shows blank, Grand Total = 0 |
| Type a count in 2027 | Only `(2027, month, day)` is written; 2028 stays empty |
| Switch back to 2027 | All previously typed counts reappear exactly as saved |

---

## 🔌 API Reference

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `GET` | `/years` | – | List all saved years (sorted) |
| `POST` | `/years` | `{ "year": 2028 }` | Add a new (empty) year |
| `GET` | `/years/:year` | – | Full payload for one year: `daysInMonth`, `counts`, `monthlyTotals`, `grandTotal` |
| `PUT` | `/years/:year/count` | `{ "month": 1, "day": 5, "count": 12 }` | Upsert (or delete if 0) a single cell. Returns recomputed `monthlyTotals` + `grandTotal` |

### Example

```bash
curl -X PUT http://localhost:4000/api/years/2027/count \
  -H "Content-Type: application/json" \
  -d '{"month":1,"day":1,"count":33}'
```

```json
{
  "ok": true,
  "month": 1,
  "day": 1,
  "count": 33,
  "monthlyTotals": [33,0,0,0,0,0,0,0,0,0,0,0],
  "grandTotal": 33
}
```

---

## 🎨 UI Behaviour Reference

| Element | Editable? | Notes |
|---|---|---|
| Year dropdown | ✅ | Switch or add a year |
| Month name | ❌ | Locked, styled in Cinzel gold |
| Date / weekday | ❌ | Locked, computed from the selected year |
| Month total badge | ❌ | Auto-computed from `# Count` values |
| “# Count” input | ✅ | Numeric only, debounced auto-save, instant on blur |
| Grand Total | ❌ | Animated count-up |
| Column chart | ❌ | Auto-reflects selected year, animates on change |
| Summary sparkline bars | ❌ | Animated horizontal gold bars per month |

---

## 🛠️ Build for Production

```bash
cd client
npm run build
```

The static bundle is emitted to `client/dist/`. To serve it from Express, add:

```js
// server/index.js
import path from 'node:path';
import express from 'express';

app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
app.get('*', (_req, res) =>
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'))
);
```

Then run the API with `node server/index.js` and visit `http://localhost:4000`.

---

## 🔍 Troubleshooting

| Problem | Fix |
|---|---|
| `EADDRINUSE` on port 4000 | Another process is using it. Kill it, or run `PORT=4001 npm --prefix server run dev` and update the Vite proxy target. |
| `EADDRINUSE` on port 5173 | Vite will auto-pick 5174 and print the new URL — use that. |
| `better-sqlite3` install fails | Install build tools: macOS `xcode-select --install`; Linux `sudo apt install build-essential python3`; Windows “Desktop development with C++”. |
| Client shows “Failed to fetch” | Make sure the **server** is running on `http://localhost:4000`. |
| Blank page after adding a year | Refresh — the year list is re-fetched, and the new year loads with empty counts. |
| Want to reset all data | Stop the server and delete `server/data/durood.db*`, then restart. |
| Change the default seed year | Edit `DEFAULT_YEAR` in `server/index.js`. |

---

## 📚 Learning Notes — Mapping to the Excel Sheet

| Excel | Web App |
|---|---|
| `$M$2` year cell | **Year dropdown** (persisted in `years` table) |
| 12 month columns (A–X) | 12 **MonthCards** in a responsive grid |
| Date column (`=IF(MONTH(DATE(...))=...`) | Locked **day + weekday** computed in JS |
| `# Count` column | The **only editable** `<input>` per day |
| `SUMIF(...)` per month | Auto-computed `monthlyTotals` |
| `=SUM(B4:B34)` total row | **Total** badge in each card header + Grand Total |
| `YEARLY SUMMARY (2027)` + `SPARKLINE` bars | **SummaryStrip** (animated gold bars) + Recharts column chart |
| Per-year isolation by copying the sheet | Real DB isolation via `year` column |

---

## 📄 License

MIT — free to use, modify, and share.

> ﷺ May your Durood be accepted and your counts be blessed.
