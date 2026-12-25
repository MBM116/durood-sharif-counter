import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DEFAULT_COUNTER_NAME = "Durood Sharif";

const daysInMonth = (year, month) => new Date(year, month, 0).getDate();

/* ==================== YEARS ==================== */

app.get("/api/years", (_req, res) => {
  res.json(
    db
      .prepare("SELECT year FROM years ORDER BY year")
      .all()
      .map((r) => r.year),
  );
});

app.post("/api/years", (req, res) => {
  const year = Number(req.body?.year);
  if (!Number.isInteger(year) || year < 1900 || year > 2200)
    return res
      .status(400)
      .json({ error: "Year must be an integer between 1900 and 2200." });

  const exists = db.prepare("SELECT 1 FROM years WHERE year = ?").get(year);
  if (exists) return res.json({ year, existed: true });

  db.transaction(() => {
    db.prepare("INSERT INTO years (year) VALUES (?)").run(year);

    // Seed counters from highest other year, else default
    const sourceYear = db
      .prepare("SELECT MAX(year) AS y FROM years WHERE year != ?")
      .get(year)?.y;
    let seeded = [];
    if (sourceYear) {
      seeded = db
        .prepare(
          "SELECT name, position FROM counters WHERE year = ? ORDER BY position, id",
        )
        .all(sourceYear);
    }

    const insertCounter = db.prepare(
      "INSERT INTO counters (year, name, position) VALUES (?, ?, ?)",
    );
    if (seeded.length > 0) {
      for (const c of seeded) insertCounter.run(year, c.name, c.position);
    } else {
      insertCounter.run(year, DEFAULT_COUNTER_NAME, 0);
    }
  })();

  res.json({ year, existed: false });
});

app.get("/api/years/:year", (req, res) => {
  const year = Number(req.params.year);
  if (!db.prepare("SELECT 1 FROM years WHERE year = ?").get(year))
    return res.status(404).json({ error: "Year not found." });

  const counters = db
    .prepare(
      "SELECT id, name, position FROM counters WHERE year = ? ORDER BY position, id",
    )
    .all(year);
  const rows = db
    .prepare("SELECT counter_id, month, day, count FROM counts WHERE year = ?")
    .all(year);

  const countsByCounter = {};
  const monthlyByCounter = {};
  const counterGrandTotals = {};

  for (const c of counters) {
    countsByCounter[c.id] = {};
    monthlyByCounter[c.id] = Array(12).fill(0);
  }
  for (const r of rows) {
    if (!countsByCounter[r.counter_id]) continue;
    countsByCounter[r.counter_id][`${r.month}-${r.day}`] = r.count;
    monthlyByCounter[r.counter_id][r.month - 1] += r.count;
  }

  const monthlyGrandTotals = Array(12).fill(0);
  for (const c of counters) {
    const arr = monthlyByCounter[c.id];
    counterGrandTotals[c.id] = arr.reduce((a, b) => a + b, 0);
    arr.forEach((t, i) => (monthlyGrandTotals[i] += t));
  }
  const grandTotal = monthlyGrandTotals.reduce((a, b) => a + b, 0);

  res.json({
    year,
    counters,
    daysInMonth: Array.from({ length: 12 }, (_, i) => daysInMonth(year, i + 1)),
    countsByCounter,
    monthlyByCounter,
    counterGrandTotals,
    monthlyGrandTotals,
    grandTotal,
  });
});

/* ==================== COUNTERS (per-year) ==================== */

app.get("/api/counters", (req, res) => {
  const year = Number(req.query.year);
  if (Number.isInteger(year)) {
    res.json(
      db
        .prepare(
          "SELECT id, year, name, position FROM counters WHERE year = ? ORDER BY position, id",
        )
        .all(year),
    );
  } else {
    res.json(
      db
        .prepare(
          "SELECT id, year, name, position FROM counters ORDER BY year, position, id",
        )
        .all(),
    );
  }
});

app.post("/api/counters", (req, res) => {
  const year = Number(req.body?.year);
  const name = String(req.body?.name || "").trim();

  if (!Number.isInteger(year))
    return res.status(400).json({ error: "Valid year is required." });
  if (!name)
    return res.status(400).json({ error: "Counter name is required." });
  if (name.length > 2000)
    return res
      .status(400)
      .json({ error: "Counter name too long (max 2000 chars)." });
  if (!db.prepare("SELECT 1 FROM years WHERE year = ?").get(year))
    return res.status(404).json({ error: "Year not found." });

  const maxPos = db
    .prepare(
      "SELECT COALESCE(MAX(position), -1) AS m FROM counters WHERE year = ?",
    )
    .get(year).m;
  const position = maxPos + 1;

  const info = db
    .prepare("INSERT INTO counters (year, name, position) VALUES (?, ?, ?)")
    .run(year, name, position);

  res.json({ id: Number(info.lastInsertRowid), year, name, position });
});

app.patch("/api/counters/:id", (req, res) => {
  const id = Number(req.params.id);
  const name = String(req.body?.name || "").trim();
  if (!name)
    return res.status(400).json({ error: "Counter name is required." });
  if (name.length > 2000)
    return res
      .status(400)
      .json({ error: "Counter name too long (max 2000 chars)." });

  const info = db
    .prepare("UPDATE counters SET name = ? WHERE id = ?")
    .run(name, id);
  if (info.changes === 0)
    return res.status(404).json({ error: "Counter not found." });
  res.json({ id, name });
});

app.delete("/api/counters/:id", (req, res) => {
  const id = Number(req.params.id);
  const counter = db
    .prepare("SELECT id, year, name FROM counters WHERE id = ?")
    .get(id);
  if (!counter) return res.status(404).json({ error: "Counter not found." });

  db.transaction(() => {
    db.prepare("DELETE FROM counts WHERE counter_id = ?").run(id);
    db.prepare("DELETE FROM counters WHERE id = ?").run(id);
  })();

  res.json({ ok: true, id, year: counter.year, name: counter.name });
});

/* ==================== COUNTS ==================== */

app.put("/api/years/:year/count", (req, res) => {
  const year = Number(req.params.year);
  const counterId = Number(req.body?.counterId);
  const month = Number(req.body?.month);
  const day = Number(req.body?.day);
  const raw = Number(req.body?.count ?? 0);

  if (!db.prepare("SELECT 1 FROM years WHERE year = ?").get(year))
    return res.status(404).json({ error: "Year not found." });

  const counter = db
    .prepare("SELECT year FROM counters WHERE id = ?")
    .get(counterId);
  if (!counter) return res.status(404).json({ error: "Counter not found." });
  if (counter.year !== year)
    return res
      .status(400)
      .json({ error: "Counter does not belong to this year." });

  if (!Number.isInteger(month) || month < 1 || month > 12)
    return res.status(400).json({ error: "Invalid month." });
  if (!Number.isInteger(day) || day < 1 || day > daysInMonth(year, month))
    return res
      .status(400)
      .json({ error: "Invalid day for the selected month." });
  if (!Number.isFinite(raw) || raw < 0)
    return res
      .status(400)
      .json({ error: "Count must be a non-negative number." });

  const count = Math.floor(raw);
  if (count === 0) {
    db.prepare(
      "DELETE FROM counts WHERE year=? AND counter_id=? AND month=? AND day=?",
    ).run(year, counterId, month, day);
  } else {
    db.prepare(
      `
      INSERT INTO counts (year, counter_id, month, day, count, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(year, counter_id, month, day)
      DO UPDATE SET count = excluded.count, updated_at = datetime('now')
    `,
    ).run(year, counterId, month, day, count);
  }

  const rows = db
    .prepare("SELECT month, count FROM counts WHERE year=? AND counter_id=?")
    .all(year, counterId);
  const monthlyTotals = Array(12).fill(0);
  for (const r of rows) monthlyTotals[r.month - 1] += r.count;

  res.json({
    ok: true,
    counterId,
    month,
    day,
    count,
    monthlyTotals,
    counterGrandTotal: monthlyTotals.reduce((a, b) => a + b, 0),
  });
});

// old cammand to run the server
// app.listen(PORT, () =>
//   console.log(`✦ Durood API running on http://localhost:${PORT}`),
// );

// new command to run the server with LAN access

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `✦ Durood API running on http://localhost:${PORT} (LAN accessible)`,
  );
});
