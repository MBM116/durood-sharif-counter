import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, "durood.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

/* ---- base tables ---- */
db.exec(`
  CREATE TABLE IF NOT EXISTS years (
    year       INTEGER PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS counters (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    position   INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

/* ---- migrate counts table to multi-counter schema ---- */
const countsExists = !!db
  .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='counts'")
  .get();

const NEW_SCHEMA = `
  CREATE TABLE counts (
    year       INTEGER NOT NULL,
    counter_id INTEGER NOT NULL,
    month      INTEGER NOT NULL,
    day        INTEGER NOT NULL,
    count      INTEGER NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (year, counter_id, month, day)
  );
`;

function getOrCreateDefaultCounter() {
  const existing = db
    .prepare("SELECT id FROM counters ORDER BY position, id LIMIT 1")
    .get();
  if (existing) return existing.id;
  return db
    .prepare("INSERT INTO counters (name, position) VALUES (?, ?)")
    .run("Durood Sharif", 0).lastInsertRowid;
}

if (!countsExists) {
  db.exec(NEW_SCHEMA);
} else {
  const cols = db.prepare("PRAGMA table_info(counts)").all();
  const hasCounterId = cols.some((c) => c.name === "counter_id");

  if (!hasCounterId) {
    console.log("✦ Migrating counts → multi-counter schema…");
    const defaultCounterId = getOrCreateDefaultCounter();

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
      db.exec(`
        INSERT INTO counts_new (year, counter_id, month, day, count, updated_at)
        SELECT year, ${defaultCounterId}, month, day, count, updated_at FROM counts;
      `);
      db.exec("DROP TABLE counts");
      db.exec("ALTER TABLE counts_new RENAME TO counts");
    })();
    console.log(
      '✦ Migration complete — all counts now live under "Durood Sharif".',
    );
  }
}

/* ---- ensure at least one counter ---- */
if (db.prepare("SELECT COUNT(*) AS c FROM counters").get().c === 0) {
  db.prepare("INSERT INTO counters (name, position) VALUES (?, ?)").run(
    "Durood Sharif",
    0,
  );
}

export default db;
