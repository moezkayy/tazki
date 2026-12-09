import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { Card } from './ornament.jsx';

// Home's live bar: people online, duas today, and the latest duas made (shown by country only).

const FOR = { health: 'their health', worry: 'a worry', debt: 'debt', family: 'their family', marriage: 'marriage', guidance: 'guidance',
  forgiveness: 'forgiveness', work: 'work', deceased: 'someone who passed away', travel: 'a journey' };
const ago = (t) => { const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`; };
const fmt = (n) => Number(n || 0).toLocaleString();

const Ic = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const ICONS = {
  online: <Ic d={<><circle cx="12" cy="12" r="3" /><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4" /></>} />,
  ask: <Ic d={<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />} />,
  made: <Ic d={<path d="M9.5 3.5c.8 0 1.5.7 1.5 1.5v7.5l-3 3.2V20H4.5v-3.4L7.5 12V5c0-.8.7-1.5 1.5-1.5h.5zM14.5 3.5c-.8 0-1.5.7-1.5 1.5v7.5l3 3.2V20h3.5v-3.4L16.5 12V5c0-.8-.7-1.5-1.5-1.5h-.5z" />} />,
  wait: <Ic d={<><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2" /></>} />,
  route: <Ic d={<><circle cx="6" cy="17" r="2" /><circle cx="18" cy="7" r="2" /><path d="M7.6 15.6C10 10 13 13 16.4 8.4" strokeDasharray="2 2.4" /></>} />,
};

function messages(s) {
  if (!s) return [];
  const counts = [
    s.online > 0 && { k: 'c-online', icon: 'online', live: true, html: <><b>{fmt(s.online)}</b> {s.online === 1 ? 'person is' : 'people are'} on Tazki right now</> },
    s.carries > 0 && { k: 'c-made', icon: 'made', html: <><b>{fmt(s.carries)}</b> duas made for others today{s.countries > 1 ? <>, in <b>{s.countries}</b> countries</> : ''}</> },
    s.asked > 0 && { k: 'c-asked', icon: 'ask', html: <><b>{fmt(s.asked)}</b> {s.asked === 1 ? 'person' : 'people'} asked for dua today</> },
    s.waiting > 0 && { k: 'c-wait', icon: 'wait', html: <><b>{fmt(s.waiting)}</b> {s.waiting === 1 ? 'person is' : 'people are'} waiting for a dua</> },
  ].filter(Boolean);
  const feed = (s.feed || []).map((f) => ({
    k: `f-${f.t}-${f.from}-${f.to}`, icon: 'route', live: true,
    html: <>Someone in <b>{f.from}</b> made dua for someone {f.from === f.to ? 'else ' : ''}in <b>{f.to}</b></>,
    meta: `${FOR[f.category] ? `For ${FOR[f.category]} · ` : ''}${ago(f.t)}`,
  }));
  // Alternate: a live dua, then a number, so the stream feels alive but stays readable.
  const out = []; const n = Math.max(counts.length, feed.length);
  for (let i = 0; i < n; i++) { if (feed[i]) out.push(feed[i]); if (counts[i]) out.push(counts[i]); }
  return out;
}

// One slim bar: a single notification at a time, the next one sliding in every few seconds.
function Ticker({ stats }) {
  const list = useMemo(() => messages(stats), [stats]);
  const [step, setStep] = useState(0);
  useEffect(() => { const t = setInterval(() => setStep((k) => k + 1), 4200); return () => clearInterval(t); }, []);
  if (!list.length) return <span className="la-txt muted">Live activity will appear here as people make dua.</span>;
  const m = list[step % list.length];
  return (
    <div className="la-msg" key={step} aria-live="polite">
      <span className={'la-ic ' + m.icon}>{ICONS[m.icon]}</span>
      <span className="la-txt"><span>{m.html}</span>{m.meta && <small>{m.meta}</small>}</span>
    </div>
  );
}

export default function LiveActivity() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const load = () => api.stats().then(setStats).catch(() => {});
    load(); const t = setInterval(load, 20000); return () => clearInterval(t);
  }, []);
  return (
    <Card className="la-bar" aria-label="Live on Tazki">
      <span className="iw-live la-tag"><i />Live on Tazki</span>
      <Ticker stats={stats} />
    </Card>
  );
}
