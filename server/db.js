// One SQL dialect everywhere: real Postgres when DATABASE_URL is set (production),
// PGlite (Postgres compiled to WASM, stored in ./data) for local development.
import pg from 'pg';

let client;

export async function initDb() {
  if (process.env.DATABASE_URL) {
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'off' ? false : { rejectUnauthorized: false },
    });
    client = { query: (sql, params) => pool.query(sql, params) };
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const db = new PGlite('./data/pglite');
    await db.waitReady;
    client = { query: (sql, params) => db.query(sql, params) };
  }
  for (const stmt of SCHEMA.split(';').map((s) => s.trim()).filter(Boolean)) {
    await client.query(stmt);
  }
}

export const q = (sql, params = []) => client.query(sql, params);

const SCHEMA = `
CREATE TABLE IF NOT EXISTS devices (
  token TEXT PRIMARY KEY,
  lat REAL, lng REAL, country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS circles (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS circle_members (
  code TEXT NOT NULL REFERENCES circles(code),
  token TEXT NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (code, token)
);
CREATE TABLE IF NOT EXISTS duas (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  text TEXT NOT NULL,
  category TEXT NOT NULL,
  circle TEXT REFERENCES circles(code),
  lat REAL, lng REAL, country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  answered_at TIMESTAMPTZ,
  answered_note TEXT,
  reports INT NOT NULL DEFAULT 0,
  hidden BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS duas_created ON duas (created_at);
ALTER TABLE duas ADD COLUMN IF NOT EXISTS reach_kind TEXT;
ALTER TABLE duas ADD COLUMN IF NOT EXISTS reach_value TEXT;
ALTER TABLE duas ADD COLUMN IF NOT EXISTS reach_lat REAL;
ALTER TABLE duas ADD COLUMN IF NOT EXISTS reach_lng REAL;
ALTER TABLE duas ADD COLUMN IF NOT EXISTS sunnah TEXT;
CREATE TABLE IF NOT EXISTS carries (
  dua_id TEXT NOT NULL REFERENCES duas(id),
  carrier TEXT NOT NULL,
  lat REAL, lng REAL, country TEXT,
  moment TEXT NOT NULL DEFAULT 'any',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  answer_seen BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (dua_id, carrier)
);
CREATE INDEX IF NOT EXISTS carries_created ON carries (created_at);
CREATE TABLE IF NOT EXISTS reports (
  dua_id TEXT NOT NULL REFERENCES duas(id),
  token TEXT NOT NULL,
  PRIMARY KEY (dua_id, token)
)
`;
