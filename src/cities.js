import { CITIES } from './geo.js';
import { dayState } from './time.js';

// Real Maghrib for each city (adhan), shown in that city's own time zone.
export function cityMaghrib(i, now = new Date()) {
  const [name, country, lat, lng, tz] = CITIES[i];
  const d = dayState(lat, lng, now);
  const toNext = d.nextMaghrib - now, sincePrev = now - d.prevMaghrib;
  const local = (date) => {
    try { return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: tz }); }
    catch { return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
  };
  return {
    name, country, lat, lng,
    next: d.nextMaghrib, prev: d.prevMaghrib,
    soon: toNext <= 45 * 60e3 || sincePrev <= 15 * 60e3,
    now: sincePrev <= 15 * 60e3,
    localNext: local(d.nextMaghrib), localPrev: local(d.prevMaghrib),
    minsToNext: Math.ceil(toNext / 60e3), minsSince: Math.floor(sincePrev / 60e3),
  };
}

// The next city the sunset will reach.
export function nextStop(now = new Date()) {
  let best = null;
  CITIES.forEach((_, i) => {
    const m = cityMaghrib(i, now);
    if (m.minsToNext > 0 && (!best || m.next < best.next)) best = m;
  });
  return best;
}

export const maghribSoonFn = (now) => (i) => cityMaghrib(i, now).soon;
