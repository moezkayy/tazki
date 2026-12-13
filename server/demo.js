// Sample data for the guided tour and the demo versions.
// Sample people have tokens starting with "demo-"; none of them are real users.
import { randomBytes } from 'node:crypto';

const id = () => 'demo' + randomBytes(6).toString('base64url');
const PLACES = [
  ['Egypt', 30.0, 31.0], ['Nigeria', 9.0, 7.5], ['United Kingdom', 51.5, -0.5], ['Malaysia', 3.0, 101.5], ['Turkey', 41.0, 29.0],
  ['United States', 40.5, -74.0], ['Indonesia', -6.0, 107.0], ['Morocco', 34.0, -7.0], ['Bangladesh', 24.0, 90.5], ['Canada', 43.5, -79.5],
  ['Somalia', 2.0, 45.5], ['Saudi Arabia', 21.5, 40.0], ['Pakistan', 31.5, 74.5], ['Jordan', 32.0, 36.0], ['France', 49.0, 2.5],
  ['South Africa', -34.0, 18.5], ['Bosnia and Herzegovina', 44.0, 18.5], ['Germany', 52.5, 13.5], ['Kenya', -1.5, 37.0], ['Australia', -34.0, 151.0],
];
const place = (country) => PLACES.find((p) => p[0] === country) || PLACES[0];

// Duas from other people that the visitor can pray for.
const POOL = [
  ['health', 'Egypt', "I ask Almighty Allah, Lord of the Magnificent Throne, to make you well."],
  ['work', 'Nigeria', "My Lord, indeed I am, for whatever good You would send down to me, in need."],
  ['family', 'United Kingdom', "Our Lord, forgive us and our brothers who preceded us in faith and put not in our hearts [any] resentment toward those who have believed. Our Lord, indeed You are Kind and Merciful."],
  ['marriage', 'Malaysia', "Our Lord, grant us from among our wives and offspring comfort to our eyes and make us a leader [i.e., example] for the righteous."],
  ['deceased', 'Turkey', "O Allah, forgive him. O Allah, strengthen him."],
  ['guidance', 'United States', "Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower."],
  ['worry', 'Indonesia', "O Allah, I hope for Your mercy. Do not leave me to myself even for the blinking of an eye (i.e. a moment). Correct all of my affairs for me. There is none worthy of worship but You."],
  ['travel', 'Morocco', "Our Lord, accept [this] from us. Indeed, You are the Hearing, the Knowing."],
  ['health', 'Bangladesh', "I ask Almighty Allah, Lord of the Magnificent Throne, to make you well."],
  ['forgiveness', 'Canada', "O Allah, I ask You by Your mercy, which encompasses all things, that You forgive me."],
  ['family', 'Somalia', "My Lord, have mercy upon them as they brought me up [when I was] small."],
  ['debt', 'Jordan', "O Allah, suffice me with what You have allowed instead of what You have forbidden, and make me independent of all others besides You."],
];
// The visitor's own duas, already prayed for by people around the world.
const MINE = [
  ['health', "I ask Almighty Allah, Lord of the Magnificent Throne, to make you well.", 30, 14],
  ['work', "My Lord, increase me in knowledge.", 20, 5],
];
// A family circle with one dua waiting.
const CIRCLE = { name: 'Khan family', members: ['United Kingdom', 'Saudi Arabia', 'Canada', 'Pakistan'],
  dua: ['family', 'United Kingdom', "Our Lord, grant us from among our wives and offspring comfort to our eyes and make us a leader [i.e., example] for the righteous."] };

export async function startDemo(q, d) {
  // 1. Keep the shared pool fresh: recent enough to be shown, and there at all.
  const pool = await q(`SELECT count(*)::int AS n FROM duas WHERE owner LIKE 'demo-%' AND circle IS NULL`);
  if (!pool.rows[0].n) {
    for (const [k, [cat, country, text]] of POOL.entries()) {
      const [, lat, lng] = place(country);
      await q(`INSERT INTO duas (id, owner, text, category, lat, lng, country, reach_kind, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,'world', now() - ($8 || ' minutes')::interval)`, [id(), `demo-p${k}`, text, cat, lat, lng, country, String(20 + k * 37)]);
    }
  }
  await q(`UPDATE duas SET created_at = now() - (random() * interval '20 hours')
    WHERE owner LIKE 'demo-%' AND circle IS NULL AND created_at < now() - interval '5 days'`);

  // 2. The visitor's own duas, with prayers from many countries, if none of theirs has prayers yet
  //    (a judge may have asked a dua before starting the tour; step 3 needs one with gold seals).
  const mine = await q('SELECT count(*)::int AS n FROM duas x WHERE x.owner=$1 AND EXISTS (SELECT 1 FROM carries c WHERE c.dua_id = x.id)', [d.token]);
  if (!mine.rows[0].n) {
    for (const [cat, text, hoursAgo, n] of MINE) {
      const duaId = id();
      await q(`INSERT INTO duas (id, owner, text, category, lat, lng, country, reach_kind, created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,'world', now() - ($8 || ' hours')::interval)`, [duaId, d.token, text, cat, d.lat ?? null, d.lng ?? null, d.country ?? null, String(hoursAgo)]);
      for (let k = 0; k < n; k++) {
        const [country, lat, lng] = PLACES[(k * 7 + cat.length) % PLACES.length];
        await q(`INSERT INTO carries (dua_id, carrier, lat, lng, country, moment, created_at)
          VALUES ($1,$2,$3,$4,$5,'iftar', now() - ($6 || ' minutes')::interval) ON CONFLICT DO NOTHING`,
          [duaId, `demo-c${k}`, lat, lng, country, String(Math.round((hoursAgo * 60 - 30) * (1 - k / n)))]);
      }
    }
  }

  // 3. A family circle, if they are in none yet.
  const circles = await q('SELECT count(*)::int AS n FROM circle_members WHERE token=$1', [d.token]);
  if (!circles.rows[0].n) {
    const code = 'D' + randomBytes(4).toString('hex').toUpperCase().slice(0, 5);
    await q('INSERT INTO circles (code, name) VALUES ($1,$2)', [code, CIRCLE.name]);
    await q('INSERT INTO circle_members (code, token) VALUES ($1,$2)', [code, d.token]);
    for (const [k, country] of CIRCLE.members.entries()) {
      const tok = `demo-f${code}${k}`, [, lat, lng] = place(country);
      await q('INSERT INTO devices (token, lat, lng, country) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [tok, lat, lng, country]);
      await q('INSERT INTO circle_members (code, token) VALUES ($1,$2)', [code, tok]);
    }
    const [cat, country, text] = CIRCLE.dua, [, lat, lng] = place(country);
    await q(`INSERT INTO duas (id, owner, text, category, circle, lat, lng, country, reach_kind, created_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'world', now() - interval '2 hours')`, [id(), `demo-f${code}0`, text, cat, code, lat, lng, country]);
  }
}
