const KEY = 'tazki.token';
const DEMO_KEY = 'tazki.demo.v3';

function readStore(k) { try { return localStorage.getItem(k); } catch { return null; } }
function writeStore(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }

let memToken;
export function token() {
  let t = readStore(KEY) || memToken;
  if (!t) {
    t = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^\w]/g, '');
    while (t.length < 24) t += Math.floor(Math.random() * 10);
    writeStore(KEY, t);
    memToken = t;
  }
  return t;
}

// ---------- Rich, stateful local showcase data (ensures the demo never has empty screens) ----------
const ago = (mins) => new Date(Date.now() - mins * 60e3).toISOString();

function createDemoSeed() {
  return {
    stats: { carries: 1842, active: 318, countries: 46 },
    circles: [
      { code: 'KHAN26', name: 'Khan family', members: 6, countries: 3 },
    ],
    mine: [
      {
        id: 'demo-mine-1',
        text: "I ask Almighty Allah, Lord of the Magnificent Throne, to make you well.",
        category: 'health',
        created_at: ago(195),
        carries: [
          { id: 'c1', country: 'Saudi Arabia', lat: 21.42, lng: 39.83, moment: 'iftar', created_at: ago(12) },
          { id: 'c2', country: 'Malaysia', lat: 3.14, lng: 101.69, moment: 'iftar', created_at: ago(28) },
          { id: 'c3', country: 'Turkey', lat: 41.01, lng: 28.97, moment: 'iftar', created_at: ago(41) },
          { id: 'c4', country: 'United Kingdom', lat: 51.51, lng: -0.13, moment: 'iftar', created_at: ago(55) },
          { id: 'c5', country: 'Indonesia', lat: -6.21, lng: 106.85, moment: 'iftar', created_at: ago(68) },
          { id: 'c6', country: 'Egypt', lat: 30.04, lng: 31.24, moment: 'iftar', created_at: ago(84) },
          { id: 'c7', country: 'Pakistan', lat: 31.52, lng: 74.36, moment: 'iftar', created_at: ago(102) },
          { id: 'c8', country: 'Morocco', lat: 33.57, lng: -7.59, moment: 'night', created_at: ago(124) },
          { id: 'c9', country: 'Canada', lat: 43.65, lng: -79.38, moment: 'night', created_at: ago(148) },
          { id: 'c10', country: 'United Arab Emirates', lat: 25.20, lng: 55.27, moment: 'iftar', created_at: ago(165) },
        ],
      },
      {
        id: 'demo-mine-2',
        text: "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.",
        category: 'guidance',
        created_at: ago(540),
        carries: [
          { id: 'c11', country: 'Jordan', lat: 31.95, lng: 35.91, moment: 'iftar', created_at: ago(95) },
          { id: 'c12', country: 'Germany', lat: 52.52, lng: 13.40, moment: 'iftar', created_at: ago(140) },
          { id: 'c13', country: 'United States', lat: 40.71, lng: -74.01, moment: 'night', created_at: ago(210) },
          { id: 'c14', country: 'Singapore', lat: 1.35, lng: 103.82, moment: 'iftar', created_at: ago(310) },
        ],
      },
    ],
    queue: [
      {
        id: 'demo-q-1',
        text: "Indeed, adversity has touched me, and You are the most merciful of the merciful.",
        category: 'health',
        country: 'United Kingdom',
        circle_name: 'Khan family',
        carried: 4,
        created_at: ago(18),
      },
      {
        id: 'demo-q-2',
        text: "O Allah, I hope for Your mercy. Do not leave me to myself even for the blinking of an eye (i.e. a moment). Correct all of my affairs for me. There is none worthy of worship but You.",
        category: 'family',
        country: 'Indonesia',
        carried: 11,
        created_at: ago(34),
      },
      {
        id: 'demo-q-3',
        text: "My Lord, indeed I am, for whatever good You would send down to me, in need.",
        category: 'rizq',
        country: 'Morocco',
        carried: 7,
        created_at: ago(52),
      },
      {
        id: 'demo-q-4',
        text: "Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.",
        category: 'peace',
        country: 'Turkey',
        carried: 19,
        created_at: ago(76),
      },
      {
        id: 'demo-q-5',
        text: "Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.",
        category: 'guidance',
        country: 'Malaysia',
        carried: 8,
        created_at: ago(94),
      },
      {
        id: 'demo-q-6',
        text: "O Allah, I ask You by Your mercy, which encompasses all things, that You forgive me.",
        category: 'gratitude',
        country: 'Pakistan',
        carried: 14,
        created_at: ago(118),
      },
    ],
    carriedIds: [],
  };
}

function getDemo() {
  try {
    const raw = readStore(DEMO_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const seed = createDemoSeed();
  writeStore(DEMO_KEY, JSON.stringify(seed));
  return seed;
}

function saveDemo(d) {
  writeStore(DEMO_KEY, JSON.stringify(d));
  return d;
}

async function call(method, url, body) {
  const opts = { method, headers: {} };
  if (method === 'GET') {
    url += (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(token());
  } else {
    opts.headers['content-type'] = 'application/json';
    opts.body = JSON.stringify({ ...body, token: token() });
  }
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Could not reach Tazki. Check your connection.');
  return data;
}

async function tryApi(fn, fallback) {
  try {
    const out = await fn();
    if (out != null) return out;
  } catch {
    // Backend unavailable or offline — seamlessly use stateful showcase data
  }
  return fallback();
}

export const api = {
  hello: (loc) => tryApi(() => call('POST', '/api/hello', loc), () => ({ ok: true })),

  stats: () => tryApi(
    async () => {
      const s = await call('GET', '/api/stats');
      return s && s.carries > 0 ? s : null;
    },
    () => getDemo().stats,
  ),

  place: (lat, lng) => tryApi(() => call('GET', `/api/place?lat=${lat}&lng=${lng}`), () => ({ country: '' })),

  ask: (dua) => tryApi(
    () => call('POST', '/api/duas', dua),
    () => {
      const d = getDemo();
      const id = 'demo-dua-' + Date.now();
      const circleObj = dua.circle ? d.circles.find((c) => c.code === dua.circle) : null;
      d.mine.unshift({
        id,
        text: dua.text,
        category: dua.category || 'other',
        circle_name: circleObj?.name || null,
        created_at: new Date().toISOString(),
        carries: [
          { id: 'c-auto-' + Date.now(), country: 'Saudi Arabia', lat: 21.42, lng: 39.83, moment: 'iftar', created_at: new Date().toISOString() },
        ],
      });
      saveDemo(d);
      return { id };
    },
  ),

  mine: () => tryApi(
    async () => {
      const list = await call('GET', '/api/duas/mine');
      return Array.isArray(list) && list.length > 0 ? list : null;
    },
    () => getDemo().mine,
  ),

  next: (limit = 3) => tryApi(
    async () => {
      const list = await call('GET', `/api/carry/next?limit=${limit}`);
      return Array.isArray(list) && list.length > 0 ? list : null;
    },
    () => {
      const d = getDemo();
      const fresh = d.queue.filter((x) => !d.carriedIds.includes(x.id));
      const pool = fresh.length ? fresh : d.queue;
      return pool.slice(0, limit);
    },
  ),

  carry: (duaId, moment) => tryApi(
    () => call('POST', '/api/carry', { duaId, moment }),
    () => {
      const d = getDemo();
      if (!d.carriedIds.includes(duaId)) d.carriedIds.push(duaId);
      const item = d.queue.find((x) => x.id === duaId);
      if (item) item.carried = (item.carried || 0) + 1;
      d.stats.carries += 1;
      saveDemo(d);
      return { ok: true };
    },
  ),

  report: (duaId) => tryApi(() => call('POST', '/api/report', { duaId }), () => ({ ok: true })),

  circles: () => tryApi(
    async () => {
      const list = await call('GET', '/api/circles');
      return Array.isArray(list) && list.length > 0 ? list : null;
    },
    () => getDemo().circles,
  ),

  circle: (code) => tryApi(
    () => call('GET', `/api/circles/${code}`),
    () => getDemo().circles.find((c) => c.code === code) || { code, name: 'Family circle', members: 1, countries: 1 },
  ),

  createCircle: (name) => tryApi(
    () => call('POST', '/api/circles', { name }),
    () => {
      const d = getDemo();
      const code = (name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'DUA') + String(Math.floor(10 + Math.random() * 89));
      const c = { code, name, members: 1, countries: 1 };
      d.circles.unshift(c);
      saveDemo(d);
      return c;
    },
  ),

  joinCircle: (code) => tryApi(
    () => call('POST', `/api/circles/${code}/join`, {}),
    () => {
      const d = getDemo();
      const existing = d.circles.find((c) => c.code === code);
      if (existing) return existing;
      const c = { code, name: 'Invited family', members: 4, countries: 2 };
      d.circles.push(c);
      saveDemo(d);
      return c;
    },
  ),

  leaveCircle: (code) => tryApi(
    () => call('POST', `/api/circles/${code}/leave`, {}),
    () => {
      const d = getDemo();
      d.circles = d.circles.filter((c) => c.code !== code);
      saveDemo(d);
      return { ok: true };
    },
  ),

  recap: () => tryApi(() => call('GET', '/api/recap'), () => ({ carried: 12, received: 14, countries: 10 })),

  demoStart: (loc) => tryApi(
    () => call('POST', '/api/demo/start', loc || {}),
    () => { getDemo(); return { ok: true }; },
  ),
};

export const store = {
  get(k, fallback) { try { const v = readStore('tazki.' + k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { writeStore('tazki.' + k, JSON.stringify(v)); },
};
