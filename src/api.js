const KEY = 'tazki.token';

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

export const api = {
  hello: (loc) => call('POST', '/api/hello', loc),
  stats: () => call('GET', '/api/stats'),
  place: (lat, lng) => call('GET', `/api/place?lat=${lat}&lng=${lng}`),
  ask: (dua) => call('POST', '/api/duas', dua),
  mine: () => call('GET', '/api/duas/mine'),
  next: (limit = 3) => call('GET', `/api/carry/next?limit=${limit}`),
  carry: (duaId, moment) => call('POST', '/api/carry', { duaId, moment }),
  report: (duaId) => call('POST', '/api/report', { duaId }),
  circles: () => call('GET', '/api/circles'),
  circle: (code) => call('GET', `/api/circles/${code}`),
  createCircle: (name) => call('POST', '/api/circles', { name }),
  joinCircle: (code) => call('POST', `/api/circles/${code}/join`, {}),
  leaveCircle: (code) => call('POST', `/api/circles/${code}/leave`, {}),
  recap: () => call('GET', '/api/recap'),
};

export const store = {
  get(k, fallback) { try { const v = readStore('tazki.' + k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { writeStore('tazki.' + k, JSON.stringify(v)); },
};
