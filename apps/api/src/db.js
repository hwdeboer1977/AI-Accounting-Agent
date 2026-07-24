// apps/api/src/db.js
// Thin SQLite wrapper. This is the ONE file to rewrite when swapping to Postgres:
// keep the exported helper surface (get/all/run + the invoice/extraction/correction
// functions) and callers stay unchanged.
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.resolve(__dirname, "..", "migrations");

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });

const db = new Database(config.dbFile);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// --- migrations (idempotent; .sql files applied in filename order) ---
function runMigrations() {
  db.exec(
    "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT)"
  );
  const applied = new Set(
    db.prepare("SELECT name FROM _migrations").all().map((r) => r.name)
  );
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    db.exec(sql);
    db.prepare(
      "INSERT INTO _migrations (name, applied_at) VALUES (?, ?)"
    ).run(file, new Date().toISOString());
    console.log(`🗃️  Applied migration: ${file}`);
  }
}
runMigrations();

// --- generic helpers ---
export const get = (sql, ...params) => db.prepare(sql).get(...params);
export const all = (sql, ...params) => db.prepare(sql).all(...params);
export const run = (sql, ...params) => db.prepare(sql).run(...params);

export default db;
