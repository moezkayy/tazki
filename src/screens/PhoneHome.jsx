import { useEffect, useMemo, useState } from 'react';
import { api, store } from '../api.js';
import { dayState } from '../time.js';
import { CITIES } from '../geo.js';
import { useNow, Icon } from '../ui.jsx';
import { cityStates } from '../WorldMap.jsx';

// Phone Home (approved 2026-12-12, "idea A, sky window"): one card that changes with the time of day.
// Before iftar: make dua for 3 people. After iftar: ask for your own dua. The other action sits below.

const GOAL = 3;
const AFTER_MINS = 240; // how long after Maghrib the card stays on "Iftar mubarak"
const today = () => new Date().toISOString().slice(0, 10);
const doneToday = () => { const t = store.get('carriedToday', null); return t && t.day === today() ? t.n : 0; };
// Time in the city itself (a judge's demo city may differ from the device's timezone).
const clockIn = (d, tz) => { try { return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(d); } catch { return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d); } };
const span = (m) => (m < 1 ? 'now' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);

const Svg = ({ children, s = 22 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
const Pen = () => <Svg><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></Svg>;
const Hands = () => <Svg><path d="M12 21c-3.5-2-6-4.6-6-8.5V7.5a1.5 1.5 0 0 1 3 0V12" /><path d="M12 21c3.5-2 6-4.6 6-8.5V7.5a1.5 1.5 0 0 0-3 0V12" /><path d="M9 6V4.5a1.5 1.5 0 0 1 3 0V12M15 6V4.5a1.5 1.5 0 0 0-3 0" /></Svg>;
const Chev = () => <svg className="phh-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Skyline() {
  return (
    <svg className="phh-line" viewBox="0 0 360 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="currentColor">
        <rect x="0" y="62" width="360" height="8" />
        <rect x="14" y="44" width="70" height="22" /><rect x="36" y="14" width="8" height="40" /><path d="M34 16 L40 2 L46 16Z" />
        <rect x="104" y="50" width="112" height="16" /><path d="M116 52 Q116 18 160 14 Q204 18 204 52Z" /><rect x="159" y="2" width="2" height="13" /><circle cx="160" cy="2" r="2.2" />
        <rect x="226" y="8" width="8" height="58" /><path d="M224 10 L230 -6 L236 10Z" />
        <rect x="244" y="52" width="56" height="14" /><path d="M250 54 Q250 36 272 34 Q294 36 294 54Z" />
        <rect x="312" y="28" width="7" height="38" /><path d="M310 30 L315.5 16 L321 30Z" /><rect x="300" y="54" width="60" height="12" />
      </g>
    </svg>
  );
}

const STARS = [[8, 14], [22, 30], [35, 10], [48, 26], [62, 8], [70, 34], [84, 18], [92, 40], [15, 46], [55, 44]];

export default function PhoneHome({ loc, onCarry, go, theme, setTheme, sfx, setSfx }) {
  const now = useNow(15000);
  const [stats, setStats] = useState(null);
  const [mine, setMine] = useState(null);
  const [done, setDone] = useState(doneToday);

  useEffect(() => {
    const load = () => api.stats().then(setStats).catch(() => {});
    load(); const t = setInterval(load, 30000); return () => clearInterval(t);
  }, []);
  useEffect(() => { api.mine().then(setMine).catch(() => setMine([])); }, []);
  // Carry saves the day's count after each Āmīn; pick it up when one lands.
  useEffect(() => {
    const on = () => setTimeout(() => setDone(doneToday()), 60);
    window.addEventListener('tazki:tour-carried', on);
    return () => window.removeEventListener('tazki:tour-carried', on);
  }, []);

  const city = loc.city || 'your city';
  const tz = (CITIES.find((c) => c[0] === loc.city) || [])[4];
  const clock = (d) => clockIn(d, tz);
  const day = useMemo(() => dayState(loc.lat, loc.lng, now), [loc, now]);
  const sincePrev = Math.floor((now - day.prevMaghrib) / 60e3);
  const toNext = Math.ceil((day.nextMaghrib - now) / 60e3);
  const after = sincePrev >= 0 && sincePrev < AFTER_MINS;
  const sky = after ? 'night' : toNext > 150 ? 'day' : 'dusk';

  const next = useMemo(() => {
    const s = cityStates(now).filter((c) => c.minsToNext > 0 && c.name !== loc.city).sort((a, b) => a.minsToNext - b.minsToNext)[0];
    return s ? `Next iftar: ${s.name} in ${span(s.minsToNext)}` : '';
  }, [now, loc.city]);

  const waiting = stats?.waiting || 0;
  const received = useMemo(() => (mine || []).reduce((n, d) => n + (d.carries?.length || 0), 0), [mine]);
  const countries = useMemo(() => new Set((mine || []).flatMap((d) => (d.carries || []).map((c) => c.country).filter(Boolean))).size, [mine]);
  const topDua = useMemo(() => (mine || []).find((d) => (d.carries?.length || 0) > 0) || null, [mine]);
  const pray = () => onCarry(day.moment || 'any');
  const reached = done >= GOAL;

  return (
    <div className="phh">
      <header className="phh-top">
        <div className="phh-wm">
          <svg viewBox="0 0 46 26" aria-hidden="true"><path d="M3 25V19C3 12 12 9 17 6C20 4 22 2.5 23 1C24 2.5 26 4 29 6C34 9 43 12 43 19V25" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
          <span>tazki</span>
        </div>
        <div className="phh-btns">
          {setSfx && (
            <button type="button" className="phh-ibtn" onClick={() => setSfx(!sfx)} aria-label={sfx ? 'Mute sounds' : 'Turn sounds on'}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />{sfx ? <path d="M15.5 8.5a5 5 0 0 1 0 7" /> : <path d="M22 9l-6 6M16 9l6 6" />}
              </svg>
            </button>
          )}
          {setTheme && (
            <button type="button" className="phh-ibtn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}>
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
            </button>
          )}
        </div>
      </header>

      <section className="phh-card" data-tour="home-card">
        <div className={`phh-sky ${sky}`}>
          {after ? <><div className="phh-stars">{STARS.map(([x, y]) => <i key={x} style={{ left: `${x}%`, top: `${y}%` }} />)}</div><div className="phh-cres" /></> : <div className="phh-sun" />}
          {after ? (
            <><small>Maghrib in {city} was at {clock(day.prevMaghrib)}</small><div className="phh-cd small">Iftar mubarak</div></>
          ) : (
            <><small>Iftar in {city} at {clock(day.nextMaghrib)}</small><div className="phh-cd">{span(toNext)}<span>until Maghrib</span></div></>
          )}
          <Skyline />
        </div>
        <div className="phh-low">
          {after ? (
            <>
              <p className="phh-msg">Now ask for your own dua. Muslims in the cities where the sun sets next will make dua for you.</p>
              <button type="button" className="phh-btn" data-tour="ask" onClick={() => go('share')}><Pen />Ask for a dua</button>
              {next && <p className="phh-prog">{next}</p>}
            </>
          ) : (
            <>
              <p className="phh-msg">
                {reached ? <>You made dua for {done} people today. May Allah accept it from you.</>
                  : waiting > 0 ? <><b>{waiting} {waiting === 1 ? 'person has' : 'people have'}</b> asked for dua. Make dua for {GOAL} of them before you break your fast.</>
                  : <>Make dua for {GOAL} people before you break your fast.</>}
              </p>
              <button type="button" className="phh-btn" onClick={pray}><Hands />{reached ? 'Make dua for someone else' : `Make dua for ${GOAL} people`}</button>
              <div className="phh-prog" aria-label={`${Math.min(done, GOAL)} of ${GOAL} done`}>
                {Array.from({ length: GOAL }, (_, k) => <i key={k} className={k < done ? 'on' : ''} />)}
                <span>{Math.min(done, GOAL)} of {GOAL} done</span>
              </div>
            </>
          )}
        </div>
      </section>

      {after ? (
        <button type="button" className="phh-row" onClick={pray}>
          <span className="phh-ic"><Hands /></span>
          <span className="phh-t"><b>Pray for someone</b><small>{waiting > 0 ? `${waiting} ${waiting === 1 ? 'person is' : 'people are'} still waiting` : 'Read a dua and make dua for them'}</small></span>
          <Chev />
        </button>
      ) : (
        <button type="button" className="phh-row" data-tour="ask" onClick={() => go('share')}>
          <span className="phh-ic"><Pen /></span>
          <span className="phh-t"><b>Ask for a dua</b><small>Muslims will make dua for you at their iftar</small></span>
          <Chev />
        </button>
      )}

      {received > 0 && (
        <button type="button" className="phh-row" onClick={() => go('mine', topDua?.id || null)}>
          <span className="phh-seal" aria-hidden="true">Āmīn</span>
          <span className="phh-t"><b>{received} {received === 1 ? 'person' : 'people'} prayed for you</b><small>From {countries} {countries === 1 ? 'country' : 'countries'}</small></span>
          <Chev />
        </button>
      )}
    </div>
  );
}
