import express from 'express';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { initDb, q } from './db.js';
import { checkNote } from './moderate.js';
import { readFileSync } from 'node:fs';
// Only authentic duas can be shared: the client sends a library id, the server takes the words from the library.
const LIB = JSON.parse(readFileSync(new URL('../src/data/authentic.json', import.meta.url), 'utf8')).duas;
import { startDemo } from './demo.js';

import { REGIONS, regionOf } from '../src/regions.js';
const SUNNAH = ['health', 'worry', 'debt', 'family', 'marriage', 'guidance', 'work', 'deceased', 'travel', 'other'];
const CATEGORIES = ['health', 'worry', 'debt', 'family', 'marriage', 'guidance', 'forgiveness', 'work', 'deceased', 'travel', 'other'];
const coarse = (v) => (typeof v === 'number' && isFinite(v) ? Math.round(v * 2) / 2 : null); // ~50 km, never exact
const id = (n = 8) => randomBytes(n).toString('base64url').slice(0, n + 2);
const code = () => Array.from(randomBytes(6), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

const app = express();
app.use(express.json({ limit: '16kb' }));

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error(e);
  res.status(500).json({ error: 'Something went wrong.' });
});

async function device(req, res) {
  const token = String(req.body?.token || req.query.token || '');
  if (!/^[\w-]{16,64}$/.test(token)) { res.status(400).json({ error: 'Missing device.' }); return null; }
  const { rows } = await q('SELECT * FROM devices WHERE token=$1', [token]);
  if (rows[0]) { q('UPDATE devices SET seen_at=now() WHERE token=$1', [token]).catch(() => {}); return rows[0]; }
  await q('INSERT INTO devices (token) VALUES ($1) ON CONFLICT DO NOTHING', [token]);
  return { token };
}

// Register / refresh a device with its coarse location.
app.post('/api/hello', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const { lat, lng, country } = req.body;
  await q('UPDATE devices SET lat=$2, lng=$3, country=$4, seen_at=now() WHERE token=$1',
    [d.token, coarse(lat), coarse(lng), country ? String(country).slice(0, 60) : null]);
  res.json({ ok: true });
}));

// Duas this device may pray for: not its own, not already prayed for or reported, and meant for where it is.
const FOR_ME = `NOT d.hidden AND d.owner <> $1
      AND d.created_at > now() - interval '7 days'
      AND NOT EXISTS (SELECT 1 FROM carries x WHERE x.dua_id=d.id AND x.carrier=$1)
      AND NOT EXISTS (SELECT 1 FROM reports r WHERE r.dua_id=d.id AND r.token=$1)
      AND (d.circle IS NULL OR EXISTS (SELECT 1 FROM circle_members m WHERE m.code=d.circle AND m.token=$1))
      AND (d.reach_kind IS NULL OR d.reach_kind = 'world'
        OR (d.reach_kind = 'region' AND d.reach_value = $4)
        OR (d.reach_kind = 'country' AND d.reach_value = $2)
        OR (d.reach_kind = 'city' AND abs(d.reach_lat - $5) <= 1.5 AND abs(d.reach_lng - $6) <= 1.5))`;
const forMeParams = (d, limit) => [d.token, d.country ?? null, limit, regionOf(d.lat, d.lng, d.country), d.lat ?? null, d.lng ?? null];

// Worldwide numbers and the lights on the globe.
app.get('/api/stats', wrap(async (req, res) => {
  const day = await q(`SELECT count(*)::int AS carries, count(DISTINCT country)::int AS countries,
    count(DISTINCT carrier)::int AS carriers FROM carries WHERE created_at > now() - interval '24 hours'`);
  // Waiting for this device: the same duas Pray for someone would show it.
  const me = /^[\w-]{16,64}$/.test(String(req.query.token || '')) ? (await q('SELECT * FROM devices WHERE token=$1', [req.query.token])).rows[0] : null;
  const waiting = me
    ? await q(`SELECT count(*)::int AS n FROM duas d WHERE ${FOR_ME} AND $3::int IS NOT NULL`, forMeParams(me, 0))
    : await q(`SELECT count(*)::int AS n FROM duas WHERE NOT hidden AND circle IS NULL AND created_at > now() - interval '7 days'`);
  const lights = await q(`SELECT lat, lng, extract(epoch from created_at)::bigint AS t FROM carries
    WHERE created_at > now() - interval '24 hours' AND lat IS NOT NULL ORDER BY created_at DESC LIMIT 400`);
  // Where duas travelled: origin to carrier, coarse coordinates only, for the arcs on the globe.
  const routes = await q(`SELECT d.lat AS flat, d.lng AS flng, c.lat AS tlat, c.lng AS tlng FROM carries c JOIN duas d ON d.id=c.dua_id
    WHERE c.created_at > now() - interval '3 days' AND c.lat IS NOT NULL AND d.lat IS NOT NULL ORDER BY c.created_at DESC LIMIT 80`);
  // For the live banners on Home: who is here now, what happened today, and the latest duas made (countries only, never people).
  const online = await q(`SELECT count(*)::int AS n FROM devices WHERE seen_at > now() - interval '10 minutes'`);
  const asked = await q(`SELECT count(*)::int AS n FROM duas WHERE created_at > now() - interval '24 hours' AND circle IS NULL`);
  const feed = await q(`SELECT c.country AS "from", d.country AS "to", d.category, extract(epoch from c.created_at)::bigint AS t
    FROM carries c JOIN duas d ON d.id=c.dua_id WHERE d.circle IS NULL AND NOT d.hidden AND c.country IS NOT NULL AND d.country IS NOT NULL
    ORDER BY c.created_at DESC LIMIT 12`);
  res.json({ ...day.rows[0], waiting: waiting.rows[0].n, online: online.rows[0].n, asked: asked.rows[0].n, feed: feed.rows, lights: lights.rows,
    routes: routes.rows.map((r) => [[r.flng, r.flat], [r.tlng, r.tlat]]) });
}));

// Duas carried near a place in the last day (coarse: within about 3 degrees). Texts are already anonymous.
app.get('/api/place', wrap(async (req, res) => {
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  if (!isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: 'Missing place.' });
  const near = `abs(c.lat - $1) <= 3 AND abs(c.lng - $2) <= 3 AND c.created_at > now() - interval '24 hours'`;
  const n = await q(`SELECT count(*)::int AS n FROM carries c WHERE ${near}`, [lat, lng]);
  const recent = await q(`SELECT DISTINCT ON (d.id) d.text, d.category, d.country, c.created_at FROM carries c JOIN duas d ON d.id=c.dua_id
    WHERE ${near} AND NOT d.hidden AND d.circle IS NULL ORDER BY d.id, c.created_at DESC LIMIT 3`, [lat, lng]);
  res.json({ carried: n.rows[0].n, duas: recent.rows });
}));

// Ask for a dua.
app.post('/api/duas', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const lib = LIB[req.body.dua];
  if (!lib) return res.status(400).json({ error: 'Please choose one of the duas from the Quran or the Sunnah.' });
  const check = { text: lib.english };
  const category = CATEGORIES.includes(req.body.category) ? req.body.category : 'other';
  let circle = req.body.circle || null;
  if (circle) {
    const m = await q('SELECT 1 FROM circle_members WHERE code=$1 AND token=$2', [circle, d.token]);
    if (!m.rows.length) return res.status(403).json({ error: 'You are not in that circle.' });
  }
  // Where it goes: the whole world, a region, a country or a city (near a point).
  const r = req.body.reach || {};
  let reach = { kind: 'world', value: null, lat: null, lng: null };
  if (!circle && r.kind === 'region' && REGIONS.includes(r.value)) reach = { ...reach, kind: 'region', value: r.value };
  else if (!circle && r.kind === 'country' && r.value) reach = { ...reach, kind: 'country', value: String(r.value).slice(0, 60) };
  else if (!circle && r.kind === 'city' && r.value && isFinite(r.lat) && isFinite(r.lng))
    reach = { kind: 'city', value: String(r.value).slice(0, 60), lat: coarse(Number(r.lat)), lng: coarse(Number(r.lng)) };
  const sunnah = SUNNAH.includes(req.body.sunnah) ? req.body.sunnah : null;
  const today = await q(`SELECT count(*)::int AS n FROM duas WHERE owner=$1 AND created_at > now() - interval '24 hours'`, [d.token]);
  if (today.rows[0].n >= 5) return res.status(429).json({ error: 'You can send up to 5 duas a day. Come back tomorrow, in shaa Allah.' });
  const duaId = id();
  await q(`INSERT INTO duas (id, owner, text, category, circle, lat, lng, country, reach_kind, reach_value, reach_lat, reach_lng, sunnah)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [duaId, d.token, check.text, category, circle, d.lat ?? null, d.lng ?? null, d.country ?? null,
      reach.kind, reach.value, reach.lat, reach.lng, sunnah]);
  res.json({ id: duaId });
}));

// My duas with where they travelled.
app.get('/api/duas/mine', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const { rows: duas } = await q(`SELECT d.id, d.text, d.category, d.circle, c.name AS circle_name, d.created_at, d.reach_kind, d.reach_value, d.hidden FROM duas d LEFT JOIN circles c ON c.code=d.circle
    WHERE owner=$1 ORDER BY created_at DESC LIMIT 50`, [d.token]);
  const ids = duas.map((x) => x.id);
  const { rows: carries } = ids.length ? await q(`SELECT dua_id, lat, lng, country, moment, created_at FROM carries
    WHERE dua_id = ANY($1) ORDER BY created_at`, [ids]) : { rows: [] };
  res.json(duas.map((x) => ({ ...x, carries: carries.filter((c) => c.dua_id === x.id).map(({ dua_id, ...c }) => c) })));
}));

// The wave: duas for someone about to break their fast (or praying in the last third of the night).
// Circle duas first, then the least-carried duas from other places, newest first.
app.get('/api/carry/next', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const limit = Math.min(5, Math.max(1, Number(req.query.limit) || 3));
  const { rows } = await q(`SELECT d.id, d.text, d.category, d.country, d.created_at, d.circle, c.name AS circle_name, d.reach_kind, d.reach_value,
      (SELECT count(*)::int FROM carries x WHERE x.dua_id=d.id) AS carried
    FROM duas d LEFT JOIN circles c ON c.code=d.circle
    WHERE ${FOR_ME}
    ORDER BY (d.circle IS NOT NULL) DESC,
      (coalesce(d.reach_kind, 'world') <> 'world') DESC,
      (d.country IS NOT DISTINCT FROM $2) ASC,
      carried ASC, d.created_at DESC
    LIMIT $3`, forMeParams(d, limit));
  res.json(rows);
}));

app.post('/api/carry', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const moment = ['iftar', 'night', 'any'].includes(req.body.moment) ? req.body.moment : 'any';
  const { rows } = await q('SELECT owner FROM duas WHERE id=$1', [req.body.duaId]);
  if (!rows[0] || rows[0].owner === d.token) return res.status(400).json({ error: 'Not found.' });
  await q(`INSERT INTO carries (dua_id, carrier, lat, lng, country, moment) VALUES ($1,$2,$3,$4,$5,$6)
    ON CONFLICT DO NOTHING`, [req.body.duaId, d.token, d.lat ?? null, d.lng ?? null, d.country ?? null, moment]);
  res.json({ ok: true });
}));

app.post('/api/report', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const r = await q('INSERT INTO reports (dua_id, token) VALUES ($1,$2) ON CONFLICT DO NOTHING', [req.body.duaId, d.token]);
  if ((r.rowCount ?? r.affectedRows ?? 0) > 0) {
    await q('UPDATE duas SET reports = reports + 1, hidden = (reports + 1 >= 3) WHERE id=$1', [req.body.duaId]);
  }
  res.json({ ok: true });
}));

// Circles: private family and friend groups.
app.get('/api/circles', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const { rows } = await q(`SELECT c.code, c.name,
      (SELECT count(*)::int FROM circle_members m WHERE m.code=c.code) AS members,
      (SELECT count(DISTINCT x.country)::int FROM circle_members m JOIN devices x ON x.token=m.token WHERE m.code=c.code) AS countries,
      (SELECT count(*)::int FROM duas u WHERE u.circle=c.code) AS duas
    FROM circles c JOIN circle_members me ON me.code=c.code AND me.token=$1 ORDER BY me.joined_at`, [d.token]);
  res.json(rows);
}));

app.get('/api/circles/:code', wrap(async (req, res) => {
  const { rows } = await q(`SELECT code, name, (SELECT count(*)::int FROM circle_members m WHERE m.code=c.code) AS members
    FROM circles c WHERE code=$1`, [req.params.code.toUpperCase()]);
  if (!rows[0]) return res.status(404).json({ error: 'That circle link is not valid.' });
  res.json(rows[0]);
}));

app.post('/api/circles', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const name = checkNote(req.body.name);
  if (!name.ok || !name.text) return res.status(400).json({ error: 'Give your circle a short name.' });
  const c = code();
  await q('INSERT INTO circles (code, name) VALUES ($1,$2)', [c, name.text.slice(0, 40)]);
  await q('INSERT INTO circle_members (code, token) VALUES ($1,$2)', [c, d.token]);
  res.json({ code: c });
}));

app.post('/api/circles/:code/join', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const c = req.params.code.toUpperCase();
  const { rows } = await q('SELECT name FROM circles WHERE code=$1', [c]);
  if (!rows[0]) return res.status(404).json({ error: 'That circle link is not valid.' });
  await q('INSERT INTO circle_members (code, token) VALUES ($1,$2) ON CONFLICT DO NOTHING', [c, d.token]);
  res.json({ code: c, name: rows[0].name });
}));

app.post('/api/circles/:code/leave', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  await q('DELETE FROM circle_members WHERE code=$1 AND token=$2', [req.params.code.toUpperCase(), d.token]);
  res.json({ ok: true });
}));

// Personal recap for the share card.
app.get('/api/recap', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const carried = await q(`SELECT count(*)::int AS n, count(DISTINCT u.country)::int AS countries
    FROM carries c JOIN duas u ON u.id=c.dua_id WHERE c.carrier=$1`, [d.token]);
  const mine = await q(`SELECT count(*)::int AS duas FROM duas WHERE owner=$1`, [d.token]);
  const reach = await q(`SELECT count(*)::int AS carriers, count(DISTINCT c.country)::int AS countries
    FROM carries c JOIN duas u ON u.id=c.dua_id WHERE u.owner=$1`, [d.token]);
  res.json({
    carried: carried.rows[0].n, carriedForCountries: carried.rows[0].countries,
    duas: mine.rows[0].duas,
    carriers: reach.rows[0].carriers, reachedCountries: reach.rows[0].countries,
  });
}));

// The guided tour: fill this device with sample duas, prayers and a family circle (only if it has none).
app.post('/api/demo/start', wrap(async (req, res) => {
  const d = await device(req, res); if (!d) return;
  const { lat, lng, country } = req.body;
  if (country) await q('UPDATE devices SET lat=$2, lng=$3, country=$4 WHERE token=$1', [d.token, coarse(lat), coarse(lng), String(country).slice(0, 60)]);
  const fresh = (await q('SELECT * FROM devices WHERE token=$1', [d.token])).rows[0];
  await startDemo(q, fresh);
  res.json({ ok: true });
}));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

const dist = path.resolve('dist');
if (existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT) || 3001;
await initDb();
app.listen(port, '0.0.0.0', () => console.log(`Tazki API on :${port}`));
