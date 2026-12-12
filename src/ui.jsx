import { useEffect, useState } from 'react';
import DUAS from './data/duas.json';

export const CATS = [['family', 'Family'], ['health', 'Health'], ['forgiveness', 'Forgiveness'], ['guidance', 'Guidance'], ['other', 'Other']];
const LABELS = { worry: 'Worry', work: 'Work & study', debt: 'Debt', marriage: 'Marriage', deceased: 'Someone who passed', travel: 'Travel' };
export const catLabel = (k) => (CATS.find((c) => c[0] === k) || [k, LABELS[k] || 'Other'])[1];

export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

// Phones get their own layouts (Home, Ask). Matches the 759px breakpoint used in mobile.css.
const PHONE_Q = '(max-width: 759px)';
export function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE_Q).matches);
  useEffect(() => {
    const m = window.matchMedia(PHONE_Q);
    const on = () => setPhone(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}

export function Icon({ name, size = 22 }) {
  const p = {
    home: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />,
    send: <path d="M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6v1" />,
    mosque: <path d="M4 20h16M6 20v-7h12v7M8 13c0-3 4-4 4-7 0 3 4 4 4 7M10 20v-3a2 2 0 0 1 4 0v3M12 4V2.5" />,
    back: <path d="M15 5l-7 7 7 7" />,
    wave: <path d="M3 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 3 3M3 9c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3" />,
    ask: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
    mine: <path d="M4 6h16M4 12h16M4 18h10" />,
    you: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5" /></>,
    moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    share: <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />,
    flag: <path d="M5 21V4h11l-1.5 4L16 12H5" />,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
    circle: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><path d="M2.5 19c.8-2.7 3-4 5.5-4s4.7 1.3 5.5 4M12.5 15.4c1-.3 2.2-.4 3.5-.4 2.5 0 4.7 1.3 5.5 4" /></>,
  }[name];
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>;
}

// The Prophetic words that fit a request, straight from Hisn al-Muslim with its reference.
export function Prophetic({ k, title = 'Prophetic words for this' }) {
  const [open, setOpen] = useState(false);
  const d = DUAS.duas[k] || DUAS.duas.other;
  return (
    <div className={'prophetic' + (open ? ' open' : '')}>
      <button className="link" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide' : title}</button>
      {open && (
        <div className="prophetic-body">
          <p className="arabic" dir="rtl" lang="ar">{d.arabic}</p>
          <p className="translit">{d.translit}</p>
          <p className="english">{d.english}</p>
          <p className="ref">{d.reference}{d.repeat > 1 ? ` · ${d.repeat} times` : ''} · Hisn al-Muslim, “{d.chapter}”</p>
        </div>
      )}
    </div>
  );
}

export function Toast({ msg }) {
  if (!msg) return null;
  return <div className="toast" role="status">{msg}</div>;
}

export async function shareLink(url, text) {
  try {
    if (navigator.share) { await navigator.share({ title: 'Tazki', text, url }); return 'Shared'; }
  } catch { return null; }
  try { await navigator.clipboard.writeText(url); return 'Link copied'; } catch { return url; }
}

export { DUAS };
