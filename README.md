# ✦ Durood Sharif Counter — VIP Full-Stack App

A dark-and-gold, full-stack **personal counter** application built from the Durood Sharif
Counter Calculator spreadsheet. Supports **multiple named counters**, **strict per-year
isolation**, and full **LAN sharing** (access from phone / tablet / other laptop on the
same Wi-Fi).

![theme](https://img.shields.io/badge/theme-black%20%26%20gold-D4AF37)
![stack](https://img.shields.io/badge/stack-React%20%2B%20Express%20%2B%20SQLite-blue)
![license](https://img.shields.io/badge/license-MIT-green)

---

## 📑 Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Prerequisites](#-prerequisites)
4. [Quick Start (Local)](#-quick-start-local)
5. [🌐 Access from Another Device (LAN Sharing)](#-access-from-another-device-lan-sharing)
6. [Database Schema](#-database-schema)
7. [API Reference](#-api-reference)
8. [How Multi-Counter Works](#-how-multi-counter-works)
9. [How Year Isolation Works](#-how-year-isolation-works)
10. [Year-Scoped Clear (✕ Button)](#-year-scoped-clear--button)
11. [UI Reference](#-ui-reference)
12. [Favicon](#-favicon)
13. [Production Build](#-production-build)
14. [Troubleshooting](#-troubleshooting)
15. [Reset / Backup Data](#-reset--backup-data)
16. [Project Structure](#-project-structure)
17. [License](#-license)

---

## ✨ Features

| #   | Feature                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------- |
| 1   | **Dynamic Year Selector** — saved years dropdown + add any custom year (1900–2200)                      |
| 2   | **Strict Per-Year Isolation** — new year starts empty; edits never leak across years                    |
| 3   | **Multiple Personal Counters** — add named counters (Durood Sharif, Astaghfar, etc.)                    |
| 4   | **Custom Counter Titles** — editable titles (rename any counter)                                        |
| 5   | **Per-Counter Isolation** — every cell keyed by `(year, counter_id, month, day)`                        |
| 6   | **Yearly Summary** — cumulative total per counter for the selected year, with mini sparklines & share % |
| 7   | **Monthly Summary Table** — per-month totals for every counter + monthly & yearly grand totals          |
| 8   | **Locked Fields** — month names, dates, weekdays, totals are read-only                                  |
| 9   | **Editable “# Count” only** — single editable column per day, per counter, per year                     |
| 10  | **Year-Scoped Clear** — click ✕ on a counter tab to clear **only that counter for the selected year**   |
| 11  | **VIP Dark UI** — obsidian background, gold gradients, Cinzel display type, glassmorphism               |
| 12  | **Animated Visualizations** — stacked bar chart, sparklines, count-up totals                            |
| 13  | **Debounced Auto-Save** — 450 ms debounce + instant flush on blur                                       |
| 14  | **LAN Sharing** — accessible from any device on the same Wi-Fi (phone, tablet, another PC)              |
| 15  | **VIP Favicon** — single SVG file with gold star on obsidian                                            |
| 16  | **Responsive** — 1→4 column grid on mobile → desktop                                                    |

---

## 🧱 Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS, Framer Motion, Recharts
- **Backend:** Node.js, Express 4, better-sqlite3
- **Database:** SQLite (file-based, zero-config)
- **Fonts:** Cinzel (display) + Inter (body)
- **Icons / Favicon:** inline SVG + `client/public/favicon.svg`

---

## ✅ Prerequisites

- **Node.js 18+** (Node 20+ recommended)
- npm 9+ (ships with Node)
- **Same Wi-Fi** on all devices (for LAN access)
- macOS / Linux / Windows

Check versions:

```bash
node -v
npm -v
```

> **better-sqlite3** ships prebuilt binaries. If your platform must compile it,
> install `python3` + `make` + `g++` (Linux/macOS) or “Desktop development with C++”
> (Windows).

---

## 🚀 Quick Start (Local)

### 1. Go to project folder

```bash
cd durood-sharif-counter
```

### 2. Install everything (one command)

```bash
npm install
```

Root `postinstall` automatically installs both `server/` and `client/`. If it fails:

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Run both servers

```bash
npm run dev
```

Expected output:

```
✦ Durood API running on http://localhost:4000 (LAN accessible)
  VITE v5.3.4  ready in 312 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.42:5173/   ← share this one
```

### 4. Open in browser (on your Mac)

👉 **http://localhost:5173**

---

## 🌐 Access from Another Device (LAN Sharing)

This is the important part — **apne phone, tablet, ya dusre laptop se is app ko access
kaise karein** (same Wi-Fi par).

### ✅ Step 1 — Vite config LAN par listen kare

`client/vite.config.js` me `host: '0.0.0.0'` set hona chahiye (already configured):

```js
server: {
  host: '0.0.0.0',      // listen on all interfaces (localhost + LAN)
  port: 5173,
  proxy: {
    '/api': { target: 'http://localhost:4000', changeOrigin: true },
  },
},
```

Agar aap `--host` flag use karna pasand karte hain (alternative), `client/package.json`:

```json
"scripts": {
  "dev": "vite --host 0.0.0.0"
}
```

> **Dono me se ek hi use karein** — config ya flag. Config zyada reliable hai.

### ✅ Step 2 — Express API bhi all interfaces par (default hai)

`server/index.js` me:

```js
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `✦ Durood API running on http://localhost:${PORT} (LAN accessible)`,
  );
});
```

### ✅ Step 3 — Server start karein

```bash
npm run dev
```

Terminal me **do URLs** dikhengi:

```
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.42:5173/
```

**Network URL** hi dusre devices ke liye hai. Isko copy karein.

### ✅ Step 4 — Apne Mac ka IP pata karein (agar Vite na dikhaye)

```bash
# Wi-Fi
ipconfig getifaddr en0

# Ethernet
ipconfig getifaddr en1

# All interfaces
ifconfig | grep "inet "
```

Ya macOS UI se: **System Settings → Wi-Fi → Details → IP Address**

Example IP: `192.168.1.42`

### ✅ Step 5 — Dusre device par open karein

Apne phone ya tablet ka browser kholein (same Wi-Fi) aur type karein:

```
http://192.168.1.42:5173
```

Bas! App khul jayegi. Counts type karein — data ek hi SQLite DB me save hoga, dono devices par sync dikhega (page refresh par).

### 🔥 Step 6 — macOS Firewall (zaroori!)

Pehli baar jab Node LAN connection accept karega, macOS popup dikhayega:

> **"Do you want the application 'node' to accept incoming network connections?"**

👉 **Allow** click karein.

Agar galti se **Deny** ho gaya:

**System Settings → Network → Firewall → Options** → `node` ko allow karein.
Ya terminal me:

```bash
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --add $(which node)
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --unblockapp $(which node)
```

### 📱 Kaun sa URL use karein?

| Device                      | URL                     |
| --------------------------- | ----------------------- |
| Same Mac (local)            | `http://localhost:5173` |
| Phone / tablet (same Wi-Fi) | `http://<MAC-IP>:5173`  |
| Another laptop (same Wi-Fi) | `http://<MAC-IP>:5173`  |

### ⚠️ LAN Access ke Common Issues

| Problem                                         | Reason                                    | Fix                                                                                               |
| ----------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Vite sirf `Local:` dikhata hai, `Network:` nahi | `host` set nahi                           | `vite.config.js` me `host: '0.0.0.0'` add karein, restart karein                                  |
| Mac par chalta hai, phone par timeout           | macOS firewall block                      | Allow `node` (upar dekhein)                                                                       |
| Page load hoti hai, lekin API 404               | Proxy kaam nahi kar raha                  | `vite.config.js` me proxy target `http://localhost:4000` verify karein                            |
| Phone par page load nahi hota hi                | Alag network / guest Wi-Fi / AP isolation | Dono devices same Wi-Fi par, guest network avoid karein                                           |
| HMR (live reload) phone par kaam nahi karta     | Vite HMR wrong host                       | `vite.config.js` ke `server` me add karein:<br>`hmr: { host: '192.168.1.42' }` (apne IP ke saath) |
| Vite port 5174 use kar raha hai                 | 5173 busy tha                             | Vite jo print kare wahi port use karein                                                           |
| Colleague ka laptop reach nahi kar pata         | Different subnet / VLAN                   | Network-level restriction — router config chahiye                                                 |

### 🧪 Quick LAN Test

```bash
# On Mac — confirm server listening on all interfaces
lsof -iTCP:5173 -sTCP:LISTEN
lsof -iTCP:4000 -sTCP:LISTEN

# Should show *:5173 and *:4000 (not 127.0.0.1 only)
```

```bash
# From another laptop — curl test
curl http://192.168.1.42:5173
curl http://192.168.1.42:4000/api/years
```

Dono 200 OK return karein to LAN access ready hai. ✦

---

## 🗂️ Database Schema

```sql
CREATE TABLE years (
  year       INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE counters (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE counts (
  year       INTEGER NOT NULL,
  counter_id INTEGER NOT NULL,
  month      INTEGER NOT NULL,   -- 1..12
  day        INTEGER NOT NULL,   -- 1..31 (validated per month/year)
  count      INTEGER NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (year, counter_id, month, day)
);
```

- SQLite file: `server/data/durood.db` (auto-created, git-ignored)
- `count = 0` stored as **deletion**
- `day` validated against real days of that month/year (Feb 29 only in leap year)

### Auto-Migration

Agar aapne pehle single-counter version install kiya tha, next server start par purane
`counts` rows automatically default counter **"Durood Sharif"** ke under migrate ho jayenge.
Kuch bhi lost nahi hoga. Log me dikhega:

```
✦ Migrating counts → multi-counter schema…
✦ Migration complete — all counts now live under "Durood Sharif".
```

---

## 🔌 API Reference

Base URL: `http://localhost:4000/api`

### Years

| Method | Endpoint       | Body               | Description                      |
| ------ | -------------- | ------------------ | -------------------------------- |
| `GET`  | `/years`       | –                  | List all saved years             |
| `POST` | `/years`       | `{ "year": 2028 }` | Add new (empty) year             |
| `GET`  | `/years/:year` | –                  | Full year payload (all counters) |

### Counters

| Method   | Endpoint                    | Body                      | Description                                          |
| -------- | --------------------------- | ------------------------- | ---------------------------------------------------- |
| `GET`    | `/counters`                 | –                         | List counters                                        |
| `POST`   | `/counters`                 | `{ "name": "Astaghfar" }` | Add a counter                                        |
| `PATCH`  | `/counters/:id`             | `{ "name": "New Name" }`  | Rename                                               |
| `DELETE` | `/counters/:id`             | –                         | Delete counter (global, all years) — not bound to UI |
| `DELETE` | `/years/:year/counters/:id` | –                         | **Clear one counter's counts for one year only**     |

### Counts

| Method | Endpoint             | Body                                                    | Description     |
| ------ | -------------------- | ------------------------------------------------------- | --------------- |
| `PUT`  | `/years/:year/count` | `{ "counterId": 1, "month": 1, "day": 5, "count": 12 }` | Upsert one cell |

### `GET /years/:year` response shape

```json
{
  "year": 2027,
  "counters": [
    { "id": 1, "name": "Durood Sharif", "position": 0 },
    { "id": 2, "name": "Astaghfar", "position": 1 }
  ],
  "daysInMonth": [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  "countsByCounter": {
    "1": { "1-1": 33, "1-2": 12 },
    "2": { "1-1": 100 }
  },
  "monthlyByCounter": {
    "1": [45, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "2": [100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  },
  "counterGrandTotals": { "1": 45, "2": 100 },
  "monthlyGrandTotals": [145, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  "grandTotal": 145
}
```

### Example curl

```bash
# Add a counter
curl -X POST http://localhost:4000/api/counters \
  -H "Content-Type: application/json" \
  -d '{"name":"Astaghfar"}'

# Set a count
curl -X PUT http://localhost:4000/api/years/2027/count \
  -H "Content-Type: application/json" \
  -d '{"counterId":1,"month":1,"day":1,"count":33}'

# Clear one counter for one year only
curl -X DELETE http://localhost:4000/api/years/2027/counters/1
```

---

## 🧮 How Multi-Counter Works

1. **Counter = a named tab** shared across all years (e.g. `Durood Sharif`, `Astaghfar`).
2. **Every daily count row** is stored under `(year, counter_id, month, day)` — natural isolation.
3. **UI layout** (top to bottom):
   - **Hero** — Grand Total (all counters) + stacked bar chart per month
   - **Yearly Summary** — one card per counter: cumulative total, share %, progress bar, mini 12-month sparkline, best month
   - **Monthly Summary** — table: 12 month rows × counter columns + Monthly Total column + Total footer
   - **Counter Tabs** — active tab + `+ Add Counter` + `✕` (year-scoped clear)
   - **Active Counter Grid** — editable title + 12 month cards with locked dates & editable `# Count`
4. **Only the active counter's grid** renders the day inputs. Summary table & chart aggregate all counters.
5. **Rename** — click the title above the grid, type new name, blur or Enter to save (debounced 400 ms).
6. **Add Counter** — click `+ Add Counter`, type name, Enter → new tab + own complete year grid.

---

## 📅 How Year Isolation Works

| Action                  | Result                                                       |
| ----------------------- | ------------------------------------------------------------ |
| Switch year in dropdown | Loads only that year's rows — other years untouched          |
| Add new year            | Empty `years` row → every day blank, totals 0                |
| Type in 2027            | Only `(2027, counter, month, day)` written; 2028 stays empty |
| Switch back to 2027     | All previously typed counts reappear                         |

**Year list** is global; **counts** are per `(year, counter, month, day)`.

---

## 🧹 Year-Scoped Clear (✕ Button)

Hover any **counter tab** → click **✕** → confirmation modal:

> _"This removes **ASTAGHFAR** from **2027** only. Other years are untouched, and the counter stays available for future entries."_

Then click **Clear 2027**.

### What happens

- ✅ Only `counts` rows for `(year = 2027, counter_id = X)` are deleted
- ✅ Counter definition (`counters` row) stays
- ✅ Other years (2026, 2028, …) untouched
- ✅ Other counters in 2027 untouched
- ✅ Yearly Summary card, Monthly Summary column, tab badge → all 0 instantly
- ✅ Pending debounced saves for that counter/year are cancelled

### Server route

`DELETE /api/years/:year/counters/:id` → returns `{ ok: true, year, counterId, deleted: N }`

---

## 🎨 UI Reference

| Element                    | Editable? | Notes                                         |
| -------------------------- | --------- | --------------------------------------------- |
| Year dropdown              | ✅        | Switch or add a year                          |
| Month name                 | ❌        | Locked, Cinzel gold                           |
| Date / weekday             | ❌        | Locked, computed from selected year           |
| Month total badge          | ❌        | Auto-computed from `# Count`                  |
| “# Count” input            | ✅        | Numeric only, debounced save                  |
| Counter title (above grid) | ✅        | Rename any counter                            |
| Grand Total                | ❌        | Animated count-up                             |
| Yearly Summary cards       | ❌        | Per-counter cumulative + share % + sparkline  |
| Monthly Summary table      | ❌        | 12 rows × counters + grand totals             |
| Stacked bar chart          | ❌        | Auto-reflects selected year                   |
| Counter tab ✕              | ✅        | Clear that counter for the selected year only |

---

## 🎨 Favicon

Single SVG file at `client/public/favicon.svg` — obsidian squircle, gold star, double gold rim, tiny glint.

`client/index.html` me:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
```

Preview: `http://localhost:5173/favicon.svg`

> **Safari note (optional):** Safari purane versions me SVG favicon ignore karta hai. PNG fallback generate karne ke liye:
>
> ```bash
> cd client/public && qlmanage -t -s 512 -o . favicon.svg
> ```
>
> Phir `index.html` me add karein:
>
> ```html
> <link rel="icon" type="image/png" href="/favicon.svg.png" />
> ```

---

## 🛠️ Production Build

```bash
cd client
npm run build
```

Static bundle: `client/dist/`

### Serve from Express

`server/index.js` me add karein:

```js
import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(path.join(__dirname, "..", "client", "dist")));
app.get("*", (_req, res) =>
  res.sendFile(path.join(__dirname, "..", "client", "dist", "index.html")),
);
```

Phir sirf API run karein:

```bash
node server/index.js
```

Aur visit karein: `http://<MAC-IP>:4000` (LAN se bhi accessible).

---

## 🔍 Troubleshooting

| Problem                                 | Fix                                                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `EADDRINUSE` on 4000                    | `lsof -ti:4000 \| xargs kill -9`, ya `PORT=4001 npm --prefix server run dev`                                                          |
| `EADDRINUSE` on 5173                    | Vite auto-pick karega 5174; wahi URL use karein                                                                                       |
| `better-sqlite3` install fails          | Build tools: macOS `xcode-select --install`; Linux `sudo apt install build-essential python3`; Windows “Desktop development with C++” |
| Client shows “Failed to fetch”          | Server running hai? Check terminal 4000                                                                                               |
| Blank page after adding a year          | Refresh — year list re-fetch hoga                                                                                                     |
| LAN se access nahi ho raha              | Upar ka [LAN Access](#-access-from-another-device-lan-sharing) section dekhein                                                        |
| Phone par load hota hai, save nahi hota | Express server bhi chal raha ho; `curl http://<IP>:4000/api/years` test karein                                                        |
| Vite Network URL nahi dikha raha        | `vite.config.js` me `host: '0.0.0.0'` add karein, restart                                                                             |

---

## 💾 Reset / Backup Data

### Backup

```bash
cp server/data/durood.db server/data/durood.backup.db
```

### Reset all data

```bash
# Stop server first
rm -f server/data/durood.db*
npm run dev
```

DB fresh banega, seed year `2027` default.

### Change default seed year

`server/index.js`:

```js
const DEFAULT_YEAR = 2027; // change this
```

---

## 📁 Project Structure

```
durood-sharif-counter/
├── package.json                 # root (concurrently + postinstall)
├── .gitignore
├── README.md
├── server/
│   ├── package.json
│   ├── db.js                    # schema + migration
│   ├── index.js                 # Express API
│   └── data/                    # SQLite file (auto-created)
└── client/
    ├── package.json
    ├── vite.config.js           # host: '0.0.0.0' for LAN
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    ├── public/
    │   └── favicon.svg          # VIP favicon
    └── src/
        ├── main.jsx
        ├── index.css
        ├── api.js
        ├── constants.js
        ├── App.jsx
        ├── hooks/
        │   └── useCountUp.js
        └── components/
            ├── Header.jsx
            ├── MonthCard.jsx
            ├── YearChart.jsx
            ├── YearlySummary.jsx    # NEW — per-counter yearly totals
            ├── MonthlySummary.jsx   # monthly table per counter
            └── CounterTabs.jsx      # tabs + add + ✕ clear
```

---

## 📄 License

MIT — free to use, modify, share.

> ﷺ May your Durood be accepted and your counts be blessed.
