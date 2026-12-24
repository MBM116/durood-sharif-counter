import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "durood.db"));
db.pragma("journal_mode = WAL");

const DEFAULT_YEAR = 2027;
const DEFAULT_COUNTER_NAME = "Durood Sharif";

const tableExists = (name) =>
  !!db
    .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?")
    .get(name);
const columnExists = (table, column) =>
  db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .some((c) => c.name === column);

/* ==================== Fresh install ==================== */
if (!tableExists("counters")) {
  db.exec(`
    CREATE TABLE years (
      year       INTEGER PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE counters (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      year       INTEGER NOT NULL,
      name       TEXT NOT NULL,
      position   INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE counts (
      year       INTEGER NOT NULL,
      counter_id INTEGER NOT NULL,
      month      INTEGER NOT NULL,
      day        INTEGER NOT NULL,
      count      INTEGER NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (year, counter_id, month, day)
    );
  `);

  db.prepare("INSERT OR IGNORE INTO years (year) VALUES (?)").run(DEFAULT_YEAR);
  db.prepare(
    "INSERT INTO counters (year, name, position) VALUES (?, ?, ?)",
  ).run(DEFAULT_YEAR, DEFAULT_COUNTER_NAME, 0);

  console.log("✦ Fresh database created.");
} else {
  /* ==================== Existing install — run migrations ==================== */

  db.exec(`
    CREATE TABLE IF NOT EXISTS years (
      year       INTEGER PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  if (!columnExists("counters", "year")) {
    migrateCountersToPerYear();
  }

  if (!tableExists("counts")) {
    db.exec(`
      CREATE TABLE counts (
        year       INTEGER NOT NULL,
        counter_id INTEGER NOT NULL,
        month      INTEGER NOT NULL,
        day        INTEGER NOT NULL,
        count      INTEGER NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (year, counter_id, month, day)
      );
    `);
  } else if (!columnExists("counts", "counter_id")) {
    migrateCountsAddCounterId();
  }
}

/* ==================== Migrations ==================== */

function migrateCountersToPerYear() {
  console.log("✦ Migrating counters to per-year scope…");

  let allYears = db
    .prepare("SELECT year FROM years ORDER BY year")
    .all()
    .map((r) => r.year);
  if (allYears.length === 0) {
    db.prepare("INSERT OR IGNORE INTO years (year) VALUES (?)").run(
      DEFAULT_YEAR,
    );
    allYears = [DEFAULT_YEAR];
  }

  const oldCounters = db
    .prepare(
      "SELECT id, name, position, created_at FROM counters ORDER BY position, id",
    )
    .all();

  const countsExists = tableExists("counts");
  const countsHasCid = countsExists && columnExists("counts", "counter_id");

  let oldCounts = [];
  if (countsExists) {
    oldCounts = countsHasCid
      ? db
          .prepare(
            "SELECT year, counter_id, month, day, count, updated_at FROM counts",
          )
          .all()
      : db
          .prepare("SELECT year, month, day, count, updated_at FROM counts")
          .all();
  }

  db.transaction(() => {
    db.exec(`
      CREATE TABLE counters_new (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        year       INTEGER NOT NULL,
        name       TEXT NOT NULL,
        position   INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    const insertCounter = db.prepare(
      "INSERT INTO counters_new (year, name, position, created_at) VALUES (?, ?, ?, ?)",
    );
    const mapping = {};

    for (const year of allYears) {
      mapping[year] = {};
      for (const c of oldCounters) {
        const info = insertCounter.run(year, c.name, c.position, c.created_at);
        mapping[year][c.id] = Number(info.lastInsertRowid);
      }
    }

    if (countsExists) {
      db.exec(`
        CREATE TABLE counts_new (
          year       INTEGER NOT NULL,
          counter_id INTEGER NOT NULL,
          month      INTEGER NOT NULL,
          day        INTEGER NOT NULL,
          count      INTEGER NOT NULL,
          updated_at TEXT NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (year, counter_id, month, day)
        );
      `);

      const insertCount = db.prepare(
        "INSERT INTO counts_new (year, counter_id, month, day, count, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      );

      if (countsHasCid) {
        for (const r of oldCounts) {
          const newCid = mapping[r.year]?.[r.counter_id];
          if (newCid)
            insertCount.run(
              r.year,
              newCid,
              r.month,
              r.day,
              r.count,
              r.updated_at,
            );
        }
      } else if (oldCounters.length > 0) {
        for (const r of oldCounts) {
          const newCid = mapping[r.year]?.[oldCounters[0].id];
          if (newCid)
            insertCount.run(
              r.year,
              newCid,
              r.month,
              r.day,
              r.count,
              r.updated_at,
            );
        }
      }

      db.exec("DROP TABLE counts");
      db.exec("ALTER TABLE counts_new RENAME TO counts");
    }

    db.exec("DROP TABLE counters");
    db.exec("ALTER TABLE counters_new RENAME TO counters");
  })();

  console.log("✦ Per-year counter migration complete.");
}

function migrateCountsAddCounterId() {
  console.log("✦ Adding counter_id to counts…");

  db.transaction(() => {
    db.exec(`
      CREATE TABLE counts_new (
        year       INTEGER NOT NULL,
        counter_id INTEGER NOT NULL,
        month      INTEGER NOT NULL,
        day        INTEGER NOT NULL,
        count      INTEGER NOT NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (year, counter_id, month, day)
      );
    `);

    const oldCounts = db
      .prepare("SELECT year, month, day, count, updated_at FROM counts")
      .all();
    const insertCount = db.prepare(
      "INSERT INTO counts_new (year, counter_id, month, day, count, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    );

    const yearsInCounts = [...new Set(oldCounts.map((r) => r.year))];
    const yearToCid = {};

    for (const y of yearsInCounts) {
      let c = db
        .prepare("SELECT id FROM counters WHERE year = ? ORDER BY id LIMIT 1")
        .get(y);
      if (!c) {
        db.prepare("INSERT OR IGNORE INTO years (year) VALUES (?)").run(y);
        const info = db
          .prepare(
            "INSERT INTO counters (year, name, position) VALUES (?, ?, ?)",
          )
          .run(y, DEFAULT_COUNTER_NAME, 0);
        yearToCid[y] = Number(info.lastInsertRowid);
      } else {
        yearToCid[y] = c.id;
      }
    }

    for (const r of oldCounts) {
      const cid = yearToCid[r.year];
      if (cid)
        insertCount.run(r.year, cid, r.month, r.day, r.count, r.updated_at);
    }

    db.exec("DROP TABLE counts");
    db.exec("ALTER TABLE counts_new RENAME TO counts");
  })();

  console.log("✦ Counts migration complete.");
}

export default db;
