import { useEffect, useMemo, useState } from 'react';
import { CITIES } from './geo.js';
import { cityStates } from './WorldMap.jsx';
import { useNow } from './ui.jsx';
import { windowSVG, styleOf } from './archWindow.js';

// Iftar around the world: seven carved windows (three cities that just broke their fast, four coming up),
// each showing that city's real sky and a mosque in its country's style, plus a live line underneath.

const hm = (date, tz) => {
  try { return new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(date); }
  catch { return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
};
const ago = (m) => (m < 1 ? 'just now' : m < 60 ? `${Math.round(m)} min ago` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min ago`);
const inT = (m) => (m < 1 ? 'any moment' : m < 60 ? `in ${Math.ceil(m)} min` : `in ${Math.floor(m / 60)} h ${Math.ceil(m % 60)} min`);

function Window({ c }) {
  const d = Math.round(c.d);
  // The night look shows just the arch-shaped sky, with a thin amber line, instead of the carved stone frame.
  const night = document.documentElement.dataset.look === 'night';
  const html = useMemo(() => windowSVG(d, 'w' + c.i, night
    ? { mosque: styleOf(c.country), only: ['sky', 'skyline'], view: '22 22 76 154', outline: 'rgba(246,183,91,.9)' }
    : { mosque: styleOf(c.country) }), [d, c.i, c.country, night]);
  return <div className="iw-svg" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function IftarWindows() {
  const now = useNow(15000);
  const [tick, setTick] = useState(0);
  const [pinnedId, setPinnedId] = useState(null);
  useEffect(() => { const t = setInterval(() => setTick((k) => k + 1), 4500); return () => clearInterval(t); }, []);

  const { past, next, recentCount } = useMemo(() => {
    const all = cityStates(now).map((s) => ({ ...s, tz: CITIES[s.i][4] }));
    const past = all.map((s) => ({ ...s, d: -(now - s.prev) / 60e3 })).sort((a, b) => b.d - a.d).slice(0, 3).reverse();
    const next = all.map((s) => ({ ...s, d: (s.next - now) / 60e3 })).filter((s) => s.d > 0).sort((a, b) => a.d - b.d).slice(0, 4);
    const recentCount = all.filter((s) => (now - s.prev) / 60e3 <= 20).length;
    return { past, next, recentCount };
  }, [now]);

  const list = [...past, ...next];
  // The headline cycles through the cities that broke their fast in the last 20 minutes, newest first — unless the user tapped a specific arch.
  const recent = past.filter((c) => c.d > -20).reverse();
  const pool = recent.length ? recent : [past[past.length - 1]];
  const pinned = pinnedId != null ? list.find((c) => c.i === pinnedId) : null;
  const focus = pinned || pool[tick % pool.length];
  const [shown, setShown] = useState(focus);
  const [fading, setFading] = useState(false);
  useEffect(() => {
    if (shown && shown.i === focus.i) { setShown(focus); return undefined; }
    setFading(true);
    const t = setTimeout(() => { setShown(focus); setFading(false); }, 320);
    return () => clearTimeout(t);
  }, [focus.i, focus.d]); // eslint-disable-line react-hooks/exhaustive-deps

  const n = next[0], prev = past[past.length - 1];
  const others = recentCount - 1;
  const progress = n && prev ? Math.max(2, (1 - n.d / (n.d - prev.d)) * 100) : 0;
  const shownLit = shown.d <= 0;
  const shownKicker = shownLit
    ? (shown.d > -20 ? 'Breaking fast right now in' : 'Broke fast recently in')
    : 'Iftar coming up in';
  const shownTime = hm(shownLit ? shown.prev : shown.next, shown.tz);

  return (
    <section className="iw" aria-label="Iftar around the world right now">
      <div className="iw-head">
        <h2>Iftar around the world</h2>
        <div className="iw-head-r">
          {pinned && (
            <button type="button" className="iw-reset" onClick={() => setPinnedId(null)}>
              Back to live
            </button>
          )}
          <span className="iw-live"><i />Live</span>
        </div>
      </div>
      <div className="iw-row" role="list">
        {list.map((c) => {
          const isFocus = c.i === focus.i;
          return (
            <button
              type="button"
              key={c.i}
              role="listitem"
              aria-pressed={pinnedId === c.i}
              onClick={() => setPinnedId((cur) => (cur === c.i ? null : c.i))}
              className={'iw-arch' + (c.d <= 0 ? ' lit' : '') + (isFocus ? ' focus' : '') + (pinnedId === c.i ? ' pinned' : '')}
            >
              <Window c={c} />
              <b>{c.name}</b>
              <span>{c.d <= 0 ? ago(-c.d) : inT(c.d)}</span>
            </button>
          );
        })}
      </div>
      <div className="iw-line">
        <div>
          <div className="iw-k">{shownKicker}</div>
          <div className={'iw-city' + (fading ? ' out' : '')}>{shown.name}</div>
          <div className="iw-sub">
            {shown.country} · {shownLit ? ago(-shown.d) : inT(shown.d)} · Maghrib {shownTime}
            {!pinned && shownLit && others > 0 ? ` · +${others} other ${others === 1 ? 'city' : 'cities'}` : ''}
          </div>
        </div>
        {n && (
          <div className="iw-next">
            <div className="l"><span>Next · {n.name}</span><span>{inT(n.d)}</span></div>
            <div className="bar"><i style={{ width: progress + '%' }} /></div>
            <small>{n.country} · iftar at {hm(n.next, n.tz)} their time</small>
          </div>
        )}
      </div>
    </section>
  );
}
