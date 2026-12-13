import { useCallback, useEffect, useRef, useState } from 'react';
import { api, store } from '../api.js';
import { catLabel, Icon } from '../ui.jsx';
import { short, CITIES } from '../geo.js';
import { cityMaghrib } from '../cities.js';
import { STAMP } from '../stamps.jsx';
import { DuaWords } from '../DuaCard.jsx';
import { StarMoteIcon, LanternBlessingIllus, TwilightHorizonIllus } from '../illustrations.jsx';
import { sound } from '../sound.js';
import '../carry.css';

const HOLD_MS = 1600;


const today = () => new Date().toISOString().slice(0, 10);
function todayCount() { const t = store.get('carriedToday', null); return t && t.day === today() ? t.n : 0; }

function ago(iso) {
  if (!iso) return '';
  const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60e3));
  if (m < 60) return `${m} ${m === 1 ? 'minute' : 'minutes'} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
  const d = Math.round(h / 24);
  return `${d} ${d === 1 ? 'day' : 'days'} ago`;
}
const span = (min) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`);

// Their local time and iftar, from a city in their country.
function there(country) {
  const k = CITIES.findIndex((c) => c[1] === country);
  if (k < 0) return '';
  const tz = CITIES[k][4];
  let t = '';
  try { t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }); } catch { return ''; }
  const m = cityMaghrib(k);
  if (m.minsSince >= 0 && m.minsSince < 45) return `Breaking their fast now · ${t} there`;
  if (m.minsToNext > 0 && m.minsToNext <= 180) return `Their iftar is in ${span(m.minsToNext)}`;
  return `It is ${t} there`;
}

function Note({ d, cls, z, sealed, from }) {
  const prayed = d.carried || 0;
  return (
    <div className={`cy-note ${cls} ${sealed ? 'cy-sealed' : ''}`} style={{ zIndex: z }}>
      <div className="cy-stamp">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{STAMP[d.category] || STAMP.other}</svg>
        <span>{catLabel(d.category)}</span>
      </div>
      <div className="cy-from">
        <b>{d.circle_name ? `Your circle · ${d.circle_name}` : d.country ? `Someone in ${short(d.country)}` : 'Someone'}</b>
        {there(d.country)}
      </div>
      <div className="cy-rule" />
      <DuaWords className="cy-words" text={d.text} />
      <div className="cy-rule" />
      <div className="cy-sig">
        <span>{d.created_at ? `Asked ${ago(d.created_at)}` : ''}</span>
        <span>{prayed ? `${prayed} ${prayed === 1 ? 'person has' : 'people have'} prayed for this` : 'You’ll be the first to pray for this'}</span>
      </div>
      <div className="cy-seal"><div><span className="cy-seal-star" aria-hidden="true">✦</span><b>Āmīn</b>{from && <small>from {short(from)}</small>}</div></div>
    </div>
  );
}

export default function Carry({ moment, loc, onClose, say, onAsk }) {
  const [duas, setDuas] = useState(null);
  const [i, setI] = useState(0);
  const [prayed, setPrayed] = useState([]);
  const [n, setN] = useState(todayCount);
  const [state, setState] = useState('idle'); // idle | holding | done
  const [hint, setHint] = useState('');
  const [entering, setEntering] = useState(false);
  const [gone, setGone] = useState(false);
  const [err, setErr] = useState('');
  const btn = useRef(null), under = useRef(null), deckRef = useRef(null);
  const h = useRef({ p: 0, holding: false, last: 0, raf: 0, busy: false });
  const from = loc?.country;

  const load = useCallback(() => {
    setDuas(null); setI(0); setPrayed([]); setErr('');
    api.next(3).then(setDuas).catch((e) => setErr(e.message));
  }, []);
  useEffect(load, [load]);
  useEffect(() => () => { cancelAnimationFrame(h.current.raf); sound.holdStop(); }, []);

  // Tour auto-hold shortcut: smoothly fills the golden hold button for judges who want to move fast
  useEffect(() => {
    const onAutoHold = () => {
      const s = h.current;
      if (s.busy || !duas?.[i]) return;
      s.holding = true; setState('holding'); setHint('Sending Āmīn…');
      sound.holdStart();
      if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(tick); }
    };
    window.addEventListener('tazki:tour-autohold', onAutoHold);
    return () => window.removeEventListener('tazki:tour-autohold', onAutoHold);
  });

  const d = duas?.[i];
  const done = duas && i >= duas.length;
  const defaultHint = 'Read the dua for them, then press and hold.';

  function setP(p) {
    h.current.p = p;
    const v = p.toFixed(4);
    btn.current?.style.setProperty('--p', v);
    deckRef.current?.style.setProperty('--p', v);
  }

  function advance() {
    setGone(true);
    setTimeout(() => {
      setGone(false); setState('idle'); setHint(''); setP(0); h.current.busy = false;
      setEntering(true); setI((x) => x + 1);
      setTimeout(() => setEntering(false), 650);
    }, 650);
  }

  async function complete() {
    const s = h.current;
    if (s.busy || !d) return;
    s.busy = true; s.holding = false;
    sound.holdStop();
    sound.amin();
    setState('done'); hearts();
    navigator.vibrate?.(15);
    window.dispatchEvent(new CustomEvent('tazki:tour-carried', { detail: { id: d.id } }));
    try {
      await api.carry(d.id, moment);
      setPrayed((x) => [...x, d]);
      setN((x) => { const v = x + 1; store.set('carriedToday', { day: today(), n: v }); return v; });
      setTimeout(advance, 1500);
    } catch (e) {
      say(e.message); s.busy = false; setState('idle'); setP(0);
    }
  }

  function tick(t) {
    const s = h.current;
    const dt = s.last ? t - s.last : 16; s.last = t;
    const p = Math.max(0, Math.min(1, s.p + (s.holding ? dt / HOLD_MS : -dt / 500)));
    setP(p);
    if (s.holding) sound.holdUpdate(p);
    if (p >= 1) { s.raf = 0; s.last = 0; complete(); return; }
    if (s.holding || p > 0) s.raf = requestAnimationFrame(tick);
    else { s.raf = 0; s.last = 0; setState('idle'); }
  }
  function down(e) {
    const s = h.current;
    if (s.busy || !d) return;
    e.preventDefault();
    s.holding = true; setState('holding'); setHint('Keep holding…');
    sound.holdStart();
    if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(tick); }
  }
  function up() {
    const s = h.current;
    if (!s.holding) return;
    s.holding = false;
    sound.holdStop();
    if (!s.busy && s.p < 1) setHint('Hold until it fills with gold.');
  }

  function hearts() {
    const u = under.current, b = btn.current;
    if (!u || !b) return;
    const r = b.getBoundingClientRect(), ur = u.getBoundingClientRect();
    const starSvg = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M8 1l1.8 4.6L14.5 7.5l-4.7 1.9L8 14l-1.8-4.6L1.5 7.5l4.7-1.9z"/></svg>';
    const moteSvg = '<svg viewBox="0 0 10 10" width="9" height="9" fill="currentColor"><circle cx="5" cy="5" r="3.5"/></svg>';
    for (let k = 0; k < 7; k++) {
      const f = document.createElement('span');
      f.className = 'cy-float' + (k % 2 ? ' cy-mote' : '');
      f.innerHTML = k % 2 ? moteSvg : starSvg;
      const dx = (k % 2 ? 1 : -1) * (10 + (k * 7) % 22);
      f.style.setProperty('--dx', `${dx}px`);
      f.style.left = `${r.left - ur.left + r.width * (0.2 + k * 0.1)}px`;
      f.style.top = `${r.top - ur.top + 8}px`;
      f.style.animationDelay = `${k * 0.08}s`;
      u.appendChild(f); setTimeout(() => f.remove(), 1900);
    }
  }

  function skip() { if (!h.current.busy) { setP(0); setState('idle'); setHint(''); setI((x) => x + 1); } }
  async function report() {
    if (h.current.busy || !d) return;
    await api.report(d.id).catch(() => {});
    say('Thank you. We’ll hide it if others report it too.');
    skip();
  }

  const eyebrow = moment === 'iftar' ? 'Before your iftar' : moment === 'night' ? 'In the last third of the night' : 'Duas from around the world';
  const label = state === 'done' ? 'Āmīn' : 'I made dua';

  return (
    <div className="sheet cy-sheet" role="dialog" aria-modal="true" aria-label="Pray for someone">
      <div className="cy">
        <div className="cy-head">
          <div><div className="eyebrow">{eyebrow}</div><h1>Pray for someone</h1></div>
          <div className="cy-right">
            <div className="cy-tally"><span>Your duas today</span><i className="cy-dot">·</i><b>{n}</b></div>
            <div className="cy-goal" aria-label={`${Math.min(n, 3)} of 3 done today`}>
              {[0, 1, 2].map((k) => <i key={k} className={k < n ? 'on' : ''} />)}<span>{Math.min(n, 3)} of 3 today</span>
            </div>
            <button className="chip-face" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
          </div>
        </div>

        {err && <p className="error">{err}</p>}
        {!duas && !err && <p className="cy-hint" style={{ textAlign: 'center', marginTop: 80 }}>Finding people who asked for dua…</p>}

        {d && !done && (
          <div className="cy-stage">
            <div>
              <div className="cy-deck" ref={deckRef}>
                <div className="cy-bloom" aria-hidden="true" />
                {duas.slice(i, i + 3).map((x, k) => (
                  <Note key={x.id} d={x} from={from} z={3 - k}
                    sealed={k === 0 && state === 'done'}
                    cls={k === 0 ? `${entering ? 'cy-enter' : ''} ${gone ? 'cy-gone' : ''}` : k === 1 ? 'cy-back1' : 'cy-back2'} />
                )).reverse()}
              </div>
              <div className="cy-under" ref={under}>
                <button ref={btn} aria-label="Press and hold: I made dua"
                  className={`cy-gb ${state === 'holding' ? 'cy-holding' : ''} ${state === 'done' ? 'cy-amen' : ''}`}
                  onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
                  onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); }}
                  onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') up(); }}
                  onContextMenu={(e) => e.preventDefault()}>
                  <span className="cy-face cy-base"><StarMoteIcon size={24} className="cy-heart" /><span>{label}</span></span>
                  <span className="cy-face cy-gold"><StarMoteIcon size={24} className="cy-heart" /><span>{label}</span></span>
                  <span className="cy-edge" /><span className="cy-shine" />
                </button>
                <p className="cy-hint">{state === 'done'
                  ? (from ? `They’ll be told that someone in ${short(from)} prayed for them.` : 'They’ll be told that someone prayed for them.')
                  : hint || defaultHint}</p>
                <div className="cy-row2"><button onClick={skip}>Skip for now</button><button className="cy-rep" onClick={report}>Report</button></div>
              </div>
            </div>
          </div>
        )}

        {duas && (duas.length === 0 || done) && (
          <div className="cy-stage">
            <div className="cy-done cy-show">
              <div className="cy-done-art">
                {prayed.length > 0 ? <LanternBlessingIllus size={116} /> : <TwilightHorizonIllus size={132} />}
              </div>
              {prayed.length > 0 && <div className="cy-row">{prayed.map((x) => <div className="cy-mini" key={x.id}>{x.country ? short(x.country) : 'Someone'}<i>Āmīn</i></div>)}</div>}
              <h2>{prayed.length ? `You prayed for ${n} ${n === 1 ? 'person' : 'people'} today` : duas.length === 0 ? 'No one is waiting for dua right now' : 'That’s everyone for now'}</h2>
              <p>{prayed.length
                ? `Each of them will be told that someone${from ? ` in ${short(from)}` : ''} prayed for them.`
                : 'Ask for your own dua, or invite your family to Tazki.'}</p>
              <div className="cy-btns">
                {duas.length > 0 && <button className="cy-goldbtn" onClick={load}>Pray for 3 more</button>}
                <button className="cy-plain" onClick={onAsk}>Ask for my own dua</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
