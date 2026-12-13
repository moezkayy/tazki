import { useEffect, useMemo, useRef, useState } from 'react';
import { countryAt, CITIES } from '../geo.js';
import { windowSVG, styleOf } from '../archWindow.js';
import { STAMP } from '../stamps.jsx';
import { StarMoteIcon } from '../illustrations.jsx';
import '../onboarding.css';

// Onboarding: three short screens on how Tazki works, then an optional question about where you break your fast.
// Everything can be skipped. With no location, Tazki guesses a city from the device's time zone.

const Arch = () => <svg className="ob-logo-arch" viewBox="0 0 46 26"><path d="M3 25V19C3 12 12 9 17 6C20 4 22 2.5 23 1C24 2.5 26 4 29 6C34 9 43 12 43 19V25" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
const Pin = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></svg>;

function guessCity() {
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* ignore */ }
  const c = CITIES.find((x) => x[4] === tz) || CITIES.find((x) => x[0] === 'Makkah') || CITIES[0];
  return { city: c[0], country: c[1], lat: c[2], lng: c[3] };
}

function Skies() {
  // three real skies: just after sunset, at sunset, and an hour before
  const svgs = useMemo(() => [[-8, 'Saudi Arabia'], [0, 'Turkey'], [40, 'Pakistan']].map(([d, c], k) =>
    windowSVG(d, 'ob' + k, { mosque: styleOf(c), only: ['sky', 'skyline'], view: '22 22 76 154', outline: 'rgba(246,183,91,.9)' })), []);
  return <div className="ob-skies">{svgs.map((h, k) => <div key={k} className={'ob-sky' + (k === 1 ? ' on' : '')} dangerouslySetInnerHTML={{ __html: h }} />)}</div>;
}

function MiniAmenDemo() {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const st = useRef({ p: 0, holding: false, last: 0, raf: 0 });

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  function tick(t) {
    const s = st.current;
    const dt = s.last ? t - s.last : 16; s.last = t;
    s.p = Math.max(0, Math.min(1, s.p + (s.holding ? dt / 1100 : -dt / 420)));
    setP(s.p);
    if (s.p >= 1) {
      s.raf = 0; s.last = 0; s.holding = false;
      setDone(true);
      navigator.vibrate?.(15);
      return;
    }
    if (s.holding || s.p > 0) s.raf = requestAnimationFrame(tick);
    else { s.raf = 0; s.last = 0; }
  }
  function down(e) {
    if (done) { setDone(false); setP(0); st.current.p = 0; }
    e.preventDefault();
    const s = st.current;
    s.holding = true;
    if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(tick); }
  }
  function up() { st.current.holding = false; }

  return (
    <div className="ob-amen">
      <button
        type="button"
        className={'ob-amen-btn' + (done ? ' done' : '') + (p > 0 && !done ? ' holding' : '')}
        style={{ '--p': done ? 1 : p.toFixed(4) }}
        onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
        onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); }}
        onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') up(); }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="ob-amen-face ob-amen-base"><StarMoteIcon size={22} /><span>{done ? 'Āmīn' : 'I made dua'}</span></span>
        <span className="ob-amen-face ob-amen-fill"><StarMoteIcon size={22} /><span>{done ? 'Āmīn' : 'I made dua'}</span></span>
      </button>
      <small>{done ? 'Sealed with Āmīn — tap again to retry' : p > 0 ? 'Keep holding…' : 'Try pressing and holding'}</small>
    </div>
  );
}

const STEPS = [
  { eyebrow: 'Step 1 of 3', title: 'Ask for a dua', text: 'Choose who it is for and what they need, and pick an authentic dua from the Quran or the Sunnah. Only your country is shown.',
    art: () => (
      <div className="ob-note">
        <div className="ob-note-stamp" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{STAMP.health}</svg>
          <span>Health</span>
        </div>
        <small>Someone in Pakistan</small>
        <div className="ob-note-rule" />
        <p>“My Lord, have mercy upon them as they brought me up [when I was] small.”<small className="ob-ref">Quran 17:24</small></p>
      </div>
    ) },
  { eyebrow: 'Step 2 of 3', title: 'People pray for you at their iftar', text: 'As the sun sets city by city, Muslims see your dua in the minutes before they break their fast, and make dua for you.',
    art: () => <Skies /> },
  { eyebrow: 'Step 3 of 3', title: 'You pray for others', text: 'Before your own iftar, read a few duas from your Muslim brothers and sisters. Make the dua for each, then press and hold.',
    art: () => <MiniAmenDemo /> },
];

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [picking, setPicking] = useState(false);
  const [q, setQ] = useState('');
  const last = step === STEPS.length;

  function locate() {
    if (!navigator.geolocation) { setErr('Location isn’t available here. Pick your city instead.'); return; }
    setBusy(true); setErr('');
    navigator.geolocation.getCurrentPosition(
      (p) => onDone({ lat: p.coords.latitude, lng: p.coords.longitude, country: countryAt(p.coords.longitude, p.coords.latitude), city: null }),
      () => { setBusy(false); setErr('Location wasn’t shared. That’s fine: pick your city, or skip.'); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 3600e3 },
    );
  }
  const list = CITIES.filter((c) => !q.trim() || `${c[0]} ${c[1]}`.toLowerCase().includes(q.trim().toLowerCase()));
  const S = STEPS[step];

  return (
    <div className="ob">
      <header className="ob-top">
        <div className="ob-logo"><Arch /><span>tazki</span></div>
        {!last && <button className="ob-skip" onClick={() => setStep(STEPS.length)}>Skip</button>}
      </header>

      <main className="ob-card" key={step}>
        {!last ? (
          <>
            <div className="ob-art">{S.art()}</div>
            <div className="ob-copy">
              <p className="ob-eyebrow">{S.eyebrow}</p>
              <h1>{S.title}</h1>
              <p className="ob-text">{S.text}</p>
            </div>
          </>
        ) : !picking ? (
          <>
            <div className="ob-art"><div className="ob-pin"><Pin /></div></div>
            <div className="ob-copy">
              <p className="ob-eyebrow">Optional</p>
              <h1>Where do you break your fast?</h1>
              <p className="ob-text">So Tazki can show your iftar time and have duas ready before it. Others only ever see your country.</p>
              <div className="ob-actions">
                <button className="ob-amber" onClick={locate} disabled={busy}>{busy ? 'Finding you…' : 'Use my location'}</button>
                <button className="ob-glass" onClick={() => setPicking(true)}>Pick my city</button>
              </div>
              {err && <p className="ob-err">{err}</p>}
              <button className="ob-link" onClick={() => onDone(guessCity())}>Skip for now</button>
            </div>
          </>
        ) : (
          <div className="ob-copy ob-pick">
            <h1>Pick your city</h1>
            <input className="ob-input" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a city" />
            <div className="ob-list">
              {list.map((c) => <button key={c[0]} onClick={() => onDone({ city: c[0], country: c[1], lat: c[2], lng: c[3] })}><b>{c[0]}</b><span>{c[1]}</span></button>)}
              {!list.length && <p className="ob-text">No city found. Try another spelling, or go back and skip.</p>}
            </div>
            <button className="ob-link" onClick={() => setPicking(false)}>Back</button>
          </div>
        )}
      </main>

      {!last && (
        <footer className="ob-foot">
          <button className="ob-glass" onClick={() => setStep(step - 1)} style={{ visibility: step ? 'visible' : 'hidden' }}>Back</button>
          <div className="ob-dots">{STEPS.map((_, k) => <i key={k} className={k === step ? 'on' : ''} />)}</div>
          <button className="ob-amber" onClick={() => setStep(step + 1)}>Next <span aria-hidden="true">→</span></button>
        </footer>
      )}
    </div>
  );
}
