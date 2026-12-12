import { useEffect, useMemo, useState } from 'react';
import { geoEqualEarth, geoPath, geoInterpolate } from 'd3-geo';
import { api } from '../api.js';
import { dayState } from '../time.js';
import { short, CITIES, land } from '../geo.js';
import { useNow, Icon, useIsPhone } from '../ui.jsx';
import PhoneHome from './PhoneHome.jsx';
import { Card } from '../ornament.jsx';
import IftarWindows from '../IftarWindows.jsx';
import LiveActivity from '../LiveActivity.jsx';
import { cityStates } from '../WorldMap.jsx';
import LandmarkArt, { landmarkFor } from '../landmarks.jsx';
import { Crest, Rosette, DotMap } from '../ornaments2.jsx';
import { AskSpotIllus, CarrySpotIllus, SkyPhaseMedallion } from '../illustrations.jsx';

// Home, after the reference design: a calm sunset scene, one clear promise, two actions,
// the iftar board as the centrepiece, and the journey of a dua underneath. Gold is an accent only.

const hhmm = (date, tz) => {
  try { return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(date); }
  catch { return '--:--'; }
};
const inShort = (m) => (m < 1 ? 'NOW' : m < 60 ? `IN ${m} MIN` : `IN ${Math.floor(m / 60)}H ${String(m % 60).padStart(2, '0')}M`);
const inWords = (m) => (m < 1 ? 'now' : m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h ${m % 60} min`);
const time12 = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// ---------- small drawn pieces ----------
const Svg = ({ children, s = 22, ...p }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{children}</svg>;
const HandsIcon = (p) => <Svg {...p}><path d="M9.5 3.5c.8 0 1.5.7 1.5 1.5v7.5l-3 3.2V20H4.5v-3.4L7.5 12V5c0-.8.7-1.5 1.5-1.5h.5zM14.5 3.5c-.8 0-1.5.7-1.5 1.5v7.5l3 3.2V20h3.5v-3.4L16.5 12V5c0-.8-.7-1.5-1.5-1.5h-.5z" /></Svg>;
const PeopleIcon = (p) => <Svg {...p}><circle cx="9" cy="8.5" r="3" /><circle cx="16.5" cy="9.5" r="2.4" /><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6S13.9 16 14.5 19M14.8 14.8c2.6-.3 4.9.9 5.7 4.2" /></Svg>;
const Arrow = (p) => <Svg s={20} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
const Pin = (p) => <Svg s={20} {...p}><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></Svg>;
const Crescent = (p) => <Svg s={20} {...p}><path d="M19 14.5A7.5 7.5 0 1 1 10.5 4a6 6 0 0 0 8.5 10.5z" /></Svg>;

// Landmark silhouettes for board rows (chosen per city, so each row has a quiet picture)
const LANDMARKS = [
  <g key="a"><path d="M4 30h40M10 30V19h28v11M14 19c0-6 4.5-9 10-11 5.5 2 10 5 10 11" /><path d="M7 30V11M41 30V11M5.8 11h2.4M39.8 11h2.4M7 11l0-3M41 11l0-3" /><path d="M21 30v-5a3 3 0 0 1 6 0v5" /><path d="M24 8V5" /></g>,
  <g key="b"><path d="M3 30h42M6 30v-8h36v8" /><path d="M10 22c0-4 2-6 5-7 3 1 5 3 5 7M28 22c0-4 2-6 5-7 3 1 5 3 5 7M17 22c0-6 3-9 7-11 4 2 7 5 7 11" /><path d="M24 11V7M15 15v-2M33 15v-2" /></g>,
  <g key="c"><path d="M4 30h40" /><path d="M12 30V14l3-5 3 5v16M21 30V10l3-6 3 6v20M30 30V14l3-5 3 5v16" /><path d="M14 20h2M23 16h2M32 20h2" /></g>,
  <g key="d"><path d="M4 30h40M8 30V20h32v10" /><path d="M16 20c-2-3-1-7 3-9 2-1 4-3 5-6 1 3 3 5 5 6 4 2 5 6 3 9" /><path d="M13 30v-4a2 2 0 0 1 4 0v4M22 30v-5a2 2 0 0 1 4 0v5M31 30v-4a2 2 0 0 1 4 0v4" /></g>,
];
const LM_IMG = ['ashgabat', 'male', 'moscow', 'baku', 'karachi'];
const Landmark = ({ i, k }) => <img className="lm" src={`/art/ref/lm-${k || LM_IMG[i % LM_IMG.length]}.webp`} alt="" />;

// A flip digit for the board clock
function FlipDigit({ d }) {
  const [shown, setShown] = useState(d);
  const [from, setFrom] = useState(null);
  useEffect(() => {
    if (d === shown) return undefined;
    setFrom(shown); setShown(d);
    const t = setTimeout(() => setFrom(null), 420);
    return () => clearTimeout(t);
  }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="fd" aria-hidden="true">
      <span className="fd-h t"><span>{shown}</span></span>
      <span className="fd-h b"><span>{from ?? shown}</span></span>
      {from != null && <>
        <span className="fd-h t fold" key={'f' + shown}><span>{from}</span></span>
        <span className="fd-h b unfold" key={'u' + shown}><span>{shown}</span></span>
      </>}
    </span>
  );
}

// The journey band: a quiet world map with a dua's path following the sunset west
function JourneyMap({ from, to }) {
  const W = 640, H = 230;
  const p = useMemo(() => geoEqualEarth().fitExtent([[0, -40], [W, H + 40]], { type: 'Sphere' }), []);
  const landPath = useMemo(() => geoPath(p)(land), [p]);
  const a = p(from), b = p(to);
  const arc = useMemo(() => {
    const it = geoInterpolate(from, to), pts = [];
    for (let k = 0; k <= 40; k++) { const q = p(it(k / 40)); if (q) pts.push([q[0], q[1] - Math.sin(Math.PI * k / 40) * 46]); }
    return 'M' + pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L');
  }, [p, from[0], from[1], to[0], to[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <svg className="jmap" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="jm-fade" cx="50%" cy="50%" r="60%"><stop offset=".55" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="jm-mask"><rect width={W} height={H} fill="url(#jm-fade)" /></mask>
        <radialGradient id="jm-sun"><stop offset="0" stopColor="#fff4dd" /><stop offset=".4" stopColor="rgba(232,200,150,.7)" /><stop offset="1" stopColor="rgba(232,200,150,0)" /></radialGradient>
      </defs>
      <g mask="url(#jm-mask)"><path d={landPath} className="jm-land" /></g>
      <path d={arc} className="jm-arc" />
      {b && <g transform={`translate(${b[0]} ${b[1]})`}><circle r="16" fill="url(#jm-sun)" /><path d="M-7 0h14M-5 0v-6l5-4 5 4v6M0-10v-3" className="jm-mosque" /></g>}
      {a && <g transform={`translate(${a[0]} ${a[1]})`}><circle r="26" fill="url(#jm-sun)" /><circle r="6" fill="#fff4dd" /></g>}
    </svg>
  );
}

// Phones get their own Home (PhoneHome.jsx); desktop keeps the full layout below.
export default function Home(props) {
  return useIsPhone() ? <PhoneHome {...props} /> : <DesktopHome {...props} />;
}

function DesktopHome({ loc, onCarry, go, theme, setTheme, sfx, setSfx }) {
  const now = useNow(15000);
  const [stats, setStats] = useState(null);
  const [mine, setMine] = useState(null);
  useEffect(() => {
    const load = () => api.stats().then(setStats).catch(() => {});
    load(); const t = setInterval(load, 30000); return () => clearInterval(t);
  }, []);
  useEffect(() => { api.mine().then(setMine).catch(() => setMine([])); }, []);

  const states = useMemo(() => cityStates(now), [now]);
  const rows = useMemo(() => {
    const notMine = (s) => !(loc.city && s.name === loc.city);
    const nowL = states.filter((s) => s.state === 'iftar' && notMine(s)).sort((a, b) => b.minsSince - a.minsSince).slice(-2);
    const next = states.filter((s) => s.minsToNext > 0 && notMine(s)).sort((a, b) => a.minsToNext - b.minsToNext).slice(0, 4 - nowL.length);
    return [
      ...nowL.map((s) => ({ i: s.i, city: s.name, country: s.country, time: hhmm(s.prev, CITIES[s.i][4]), status: 'Breaking fast', kind: 'now' })),
      ...next.map((s) => ({ i: s.i, city: s.name, country: s.country, time: hhmm(s.next, CITIES[s.i][4]), status: inShort(s.minsToNext), kind: 'soon' })),
    ];
  }, [states, loc.city]);

  const boardList = useMemo(() => {
    const notMine = (s) => !(loc.city && s.name === loc.city);
    const nowL = states.filter((s) => s.state === 'iftar' && notMine(s)).sort((a, b) => b.minsSince - a.minsSince).slice(-3);
    const next = states.filter((s) => s.minsToNext > 0 && notMine(s)).sort((a, b) => a.minsToNext - b.minsToNext).slice(0, 6 - nowL.length);
    return [
      ...nowL.map((s) => ({ key: s.i, city: s.name, country: short(s.country), time: hhmm(s.prev, CITIES[s.i][4]).replace(':', ''), status: 'BREAKING FAST', kind: 'now', label: 'Breaking fast now' })),
      ...next.map((s) => ({ key: s.i, city: s.name, country: short(s.country), time: hhmm(s.next, CITIES[s.i][4]).replace(':', ''), status: inShort(s.minsToNext), kind: 'soon', label: `Iftar ${inWords(s.minsToNext)}` })),
    ];
  }, [states, loc.city]);

  const day = useMemo(() => dayState(loc.lat, loc.lng, now), [loc, now]);
  const sincePrev = Math.floor((now - day.prevMaghrib) / 60e3);
  const toNext = Math.ceil((day.nextMaghrib - now) / 60e3);
  const yoursNow = sincePrev >= 0 && sincePrev <= 20;
  const skyPhase = yoursNow ? 'iftar'
    : (toNext > 0 && toNext <= 75) ? 'golden'
    : (sincePrev > 20 && sincePrev < 660) ? 'night'
    : 'day';
  const myTime = yoursNow ? day.prevMaghrib : day.nextMaghrib;
  const clock = hhmm(now).replace(':', '');
  const waiting = stats?.waiting;

  // The journey band follows your latest travelled dua; otherwise a sample path west with the sunset.
  const latest = mine?.find((d) => d.carries?.some((c) => c.lat != null));
  const far = latest?.carries.filter((c) => c.lat != null).slice(-1)[0];
  const totalReceived = useMemo(() => (mine || []).reduce((sum, d) => sum + (d.carries?.length || 0), 0), [mine]);
  const topDua = useMemo(() => (mine || []).find((d) => (d.carries?.length || 0) > 0) || null, [mine]);
  const from = [loc.lng, loc.lat];
  const to = far ? [far.lng, far.lat] : [loc.lng - 70, Math.max(-30, Math.min(50, loc.lat + 10))];
  const carriedToday = stats?.carries ?? 0;

  const myRow = {
    key: 'you', city: loc.city || 'Your city', country: short(loc.country || ''),
    time: hhmm(myTime).replace(':', ''), status: yoursNow ? 'BREAKING FAST' : inShort(toNext), kind: yoursNow ? 'now' : 'soon',
  };

  return (
    <div className="dh">
      <header className="top dh-mobilebar">
        <div className="brand-row"><img src="/icon.svg" alt="" /><span className="name">Tazki</span></div>
        <div className="dh-mob-controls">
          {setSfx && (
            <button type="button" className="dh-mob-btn" onClick={() => setSfx(!sfx)} aria-label={sfx ? 'Mute sounds' : 'Enable sounds'}>
              {sfx ? (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></svg>
              )}
            </button>
          )}
          {setTheme && (
            <button type="button" className="dh-mob-btn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Switch appearance">
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={16} />
            </button>
          )}
        </div>
      </header>

      <div className="dh-grid">
        <div className="dh-left">
          <p className="eyebrow dh-eyebrow"><Crescent />Ramadan · around the world</p>
          <h1 className="dh-title">Your dua. <span>Carried</span> around the world.</h1>
          <p className="dh-lead">Ask for a dua. As the sun sets across the world, Muslims breaking their fast will remember you in theirs.</p>

          <div className="dh-actions">
            <button className="dh-action ask" data-tour="ask" onClick={() => go('share')}>
              <span className="dh-action-ic"><AskSpotIllus size={36} /></span>
              <span className="dh-action-txt"><b>Ask for a dua</b><small>Share what is on your heart. Publicly anonymous.</small></span>
              <span className="dh-action-go"><Arrow /></span>
            </button>
            <button className="dh-action carry" onClick={() => onCarry(day.moment || 'any')}>
              <span className="dh-action-ic"><CarrySpotIllus size={36} /></span>
              <span className="dh-action-txt"><b>Carry a dua</b><small>{waiting ? `${waiting} ${waiting === 1 ? 'person is' : 'people are'} waiting for your dua.` : 'Pray for someone before your iftar.'}</small></span>
              <span className="dh-action-go"><Arrow /></span>
            </button>
          </div>

          {totalReceived > 0 && (
            <button type="button" className="dh-received" onClick={() => go('mine', topDua?.id || null)}>
              <span className="dh-rec-seal" aria-hidden="true">✦</span>
              <span><b>{totalReceived}</b> {totalReceived === 1 ? 'person has' : 'people have'} prayed for your dua</span>
              <span className="dh-rec-go" aria-hidden="true">→</span>
            </button>
          )}

          <Card className={`tight dh-iftar dh-phase-${skyPhase}`} ornament>
            <div className="dh-iftar-row">
              <SkyPhaseMedallion phase={skyPhase} />
              <div className="dh-iftar-txt">
                <b>Your iftar · {loc.city || 'your city'}</b>
                <span>{yoursNow ? 'Breaking fast now' : myTime.toDateString() !== now.toDateString() ? `Tomorrow · today’s was at ${time12(day.prevMaghrib)}` : `In ${inWords(toNext).replace(/^in /, '')}`}</span>
              </div>
              <span className="dh-iftar-time">{time12(myTime)}</span>
            </div>
          </Card>
        </div>

        <div className="dh-right">
          <Card className="dh-device iw-card">
            <IftarWindows />
          </Card>
        </div>
      </div>

      <LiveActivity />
    </div>
  );
}
