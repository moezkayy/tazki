import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

const DAY = 864e5;

function times(lat, lng, date) {
  const p = new PrayerTimes(new Coordinates(lat, lng), date, CalculationMethod.MuslimWorldLeague());
  return { fajr: p.fajr, maghrib: p.maghrib, isha: p.isha };
}

// Where the user is in the day: the iftar window around Maghrib, or the last third of the night.
export function dayState(lat, lng, now = new Date()) {
  const today = times(lat, lng, now);
  const yesterday = times(lat, lng, new Date(now - DAY));
  const tomorrow = times(lat, lng, new Date(+now + DAY));

  // The night we are in (or the coming one).
  const night = now < today.fajr
    ? { start: yesterday.maghrib, end: today.fajr }
    : { start: today.maghrib, end: tomorrow.fajr };
  const lastThird = new Date(+night.start + ((night.end - night.start) * 2) / 3);

  const nextMaghrib = now < today.maghrib ? today.maghrib : tomorrow.maghrib;
  const prevMaghrib = now < today.maghrib ? yesterday.maghrib : today.maghrib;

  let moment = null;
  if (nextMaghrib - now <= 20 * 60e3) moment = 'iftar';
  else if (now - prevMaghrib <= 15 * 60e3) moment = 'iftar';
  else if (now >= lastThird && now < night.end) moment = 'night';

  return { moment, nextMaghrib, prevMaghrib, lastThird, nightEnd: night.end, fajr: today.fajr };
}

export function hijri(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' })
      .formatToParts(now);
    const get = (t) => Number(parts.find((p) => p.type === t)?.value);
    const month = get('month'), day = get('day');
    // After Maghrib the Islamic day has already turned; close enough for labels.
    return { month, day, ramadan: month === 9, lastTen: month === 9 && day >= 20 };
  } catch {
    return { month: 0, day: 0, ramadan: false, lastTen: false };
  }
}

export function until(date, now = new Date()) {
  const m = Math.max(0, Math.round((date - now) / 60e3));
  if (m < 1) return 'now';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export const clock = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// Sub-solar point: where the sun is directly overhead right now.
export function sunPoint(now = new Date()) {
  const rad = Math.PI / 180;
  const d = now / DAY + 2440587.5 - 2451545.0;
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)) / rad;
  const eot = (((q - ra) % 360) + 540) % 360 - 180; // degrees
  const utcH = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  let lng = -15 * (utcH - 12) - eot;
  lng = ((lng + 540) % 360) - 180;
  return [lng, dec];
}

// Points along the sunset line (the dusk half of the terminator).
export function duskLine(now = new Date(), step = 2) {
  const [sl, sd] = sunPoint(now);
  const rad = Math.PI / 180;
  const pts = [];
  for (let lat = -80; lat <= 80; lat += step) {
    // Hour angle where the sun's altitude is 0 at this latitude.
    const c = -Math.tan(lat * rad) * Math.tan(sd * rad);
    if (c < -1 || c > 1) continue; // polar day or night
    const h = Math.acos(c) / rad;
    let lng = sl + h;
    lng = ((lng + 540) % 360) - 180;
    pts.push([lng, lat]);
  }
  return pts;
}
