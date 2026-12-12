import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { api, store } from '../api.js';
import { Icon, shareLink } from '../ui.jsx';
import { hijri } from '../time.js';
import { CITIES } from '../geo.js';
import { RosetteEmblem, QadrCrescentIllus } from '../illustrations.jsx';
import { sound } from '../sound.js';
import '../profile.css';

const I = {
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  people: <><circle cx="8" cy="8" r="2.8" /><circle cx="16" cy="8" r="2.8" /><path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M11 19c0-3 2.2-5 5-5s5 2 5 5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  list: <><path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
  share: <path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5" />,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 8h.01" /></>,
  play: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5l5 3.5-5 3.5z" /></>,
  shield: <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />,
  sound: <><path d="M11 5L6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></>,
  wave: <path d="M3 12c2.2 0 2.2-4 4.5-4s2.2 8 4.5 8 2.2-8 4.5-8 2.3 4 4.5 4" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>,
  arch: <path d="M5 20v-8a7 7 0 0 1 14 0v8M3 20h18" />,
  person: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></>,
};
const Svg = ({ k }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{I[k]}</svg>;

function Row({ icon, title, sub, value, onClick, add, children }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className={`pr-row${add ? ' pr-add' : ''}${onClick ? '' : ' pr-static'}`} onClick={onClick}>
      <span className="pr-ic"><Svg k={icon} /></span>
      <span className="pr-n">{title}{sub && <small>{sub}</small>}</span>
      {value != null && <span className="pr-v">{value}</span>}
      {children}
      {onClick && <span className="pr-chev">›</span>}
    </Tag>
  );
}

function Switch({ on, set, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`pr-sw${on ? ' on' : ''}`} onClick={() => set(!on)}>
      <i />
    </button>
  );
}

function Sheet({ title, onClose, children }) {
  return createPortal(
    <div className="sheet pr-sheet" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet-inner">
        <div className="sheet-head"><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="close" size={20} /></button></div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default function You({ loc, setLoc, theme, setTheme, say, onTour, onIntro, onLanding, onJudge, sfx, setSfx, breeze, setBreeze }) {
  const [circles, setCircles] = useState([]);
  const [open, setOpen] = useState(null); // 'city' | 'circle' | 'new' | 'qadr' | 'how' | 'privacy'
  const [circle, setCircle] = useState(null);
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [qadr, setQadr] = useState(() => store.get('qadr', []));
  const [item, setItem] = useState('');
  const [q, setQ] = useState('');
  const h = hijri();

  const loadCircles = () => api.circles().then(setCircles).catch(() => {});
  useEffect(() => { loadCircles(); }, []);
  useEffect(() => { store.set('qadr', qadr); }, [qadr]);
  const close = () => setOpen(null);

  // Tour autofill hook for family circles
  useEffect(() => {
    const onAutoCircle = (e) => {
      setName('Demo Family');
      setOpen('new');
      sound.tap();
      if (e.detail?.create) {
        api.createCircle('Demo Family').then((c) => {
          setName(''); setOpen(null); loadCircles();
          sound.send();
          say('Created “Demo Family” circle');
          window.dispatchEvent(new CustomEvent('tazki:tour-circle-created', { detail: { name: c.name } }));
        }).catch(() => {});
      }
    };
    window.addEventListener('tazki:tour-autofill-circle', onAutoCircle);
    return () => window.removeEventListener('tazki:tour-autofill-circle', onAutoCircle);
  }, [say]);

  async function invite(code, n) {
    const m = await shareLink(`${location.origin}/?join=${code}`, `Join “${n}” on Tazki. We pray for each other at our own iftar, wherever we are.`);
    if (m) say(m);
  }
  async function create() {
    try {
      const n = name.trim();
      const c = await api.createCircle(n);
      setName(''); close(); await loadCircles();
      sound.send();
      window.dispatchEvent(new CustomEvent('tazki:tour-circle-created', { detail: { name: n } }));
      invite(c.code, n);
    } catch (e) { say(e.message); }
  }
  async function join() {
    try { const c = await api.joinCircle(joinCode.trim().replace(/.*join=/, '')); setJoinCode(''); close(); say(`You joined “${c.name}”`); loadCircles(); }
    catch (e) { say(e.message); }
  }
  async function shareApp() {
    const m = await shareLink(location.origin, 'Tazki: ask for a dua, and Muslims around the world pray for you at their iftar.');
    if (m) say(m);
  }
  const addQ = () => { if (item.trim()) { setQadr([...qadr, item.trim()]); setItem(''); } };
  const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`;
  const cities = CITIES.map((c, i) => [c, i]).filter(([c]) => !q.trim() || `${c[0]} ${c[1]}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="pr">
      <h1 className="pr-h1">Profile</h1>

      <section className="pr-me pr-card">
        <div className="pr-av"><RosetteEmblem size={48} /></div>
        <div className="pr-t"><b>Someone in {loc.country || 'your country'}</b><span>This is how others see you. Your identity stays private.</span></div>
        <div className="pr-tag">Your duas stay anonymous. Only your country is ever shown.</div>
      </section>

      <div className="pr-grid">
        <div className="pr-col">
          <div><div className="pr-gl">Your settings</div>
            <div className="pr-card pr-rows">
              <Row icon="pin" title="Your city" sub="Iftar times come from here" value={loc.city || loc.country} onClick={() => { setQ(''); setOpen('city'); }} />
              <Row icon={theme === 'light' ? 'sun' : 'moon'} title="Appearance">
                <span className="pr-seg">
                  <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}>Light</button>
                  <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}>Dark</button>
                </span>
              </Row>
              {setSfx && (
                <Row icon="sound" title="Sounds" sub="Soft taps and the Āmīn seal">
                  <Switch on={sfx} set={setSfx} label="Sounds" />
                </Row>
              )}
              {setBreeze && (
                <Row icon="wave" title="Background humming" sub="Soft voices, no instruments">
                  <Switch on={breeze} set={setBreeze} label="Background humming" />
                </Row>
              )}
            </div>
          </div>

          <div data-tour="circles"><div className="pr-gl">Circles</div>
            <div className="pr-card pr-rows">
              {circles.map((c) => <Row key={c.code} icon="people" title={c.name} sub={people(c.members)} onClick={() => { setCircle(c); setOpen('circle'); }} />)}
              <Row icon="plus" add title="Make or join a circle" sub="A private group whose duas you see first" onClick={() => setOpen('new')} />
            </div>
          </div>
        </div>

        <div className="pr-col">
          <div><div className="pr-gl">For Ramadan</div>
            <div className="pr-card pr-rows">
              <Row icon="list" title="My Laylat al-Qadr list" sub="Duas and people to remember, only on this phone" value={qadr.length || null} onClick={() => setOpen('qadr')} />
            </div>
          </div>

          <div><div className="pr-gl">Tazki</div>
            <div className="pr-card pr-rows">
              <Row icon="share" title="Share Tazki" onClick={shareApp} />
              <Row icon="info" title="How Tazki works" onClick={() => setOpen('how')} />
              <Row icon="shield" title="Privacy and safety" sub="Anonymous duas, reports, what we keep" onClick={() => setOpen('privacy')} />
            </div>
          </div>

          <div><div className="pr-gl">Judge demo</div>
            <div className="pr-card pr-rows">
              <Row icon="play" title="Take the tour again" onClick={onTour} />
              {onJudge && <Row icon="info" title="Judge welcome" onClick={onJudge} />}
              {onIntro && <Row icon="arch" title="Replay the intro" onClick={onIntro} />}
              {onLanding && <Row icon="share" title="Open the website" onClick={onLanding} />}
            </div>
          </div>
        </div>
      </div>

      {open === 'city' && (
        <Sheet title="Your city" onClose={close}>
          <p className="pr-p">Your iftar times come from this city.</p>
          <input className="input" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a city" />
          <div className="pr-card pr-rows pr-pick">
            {cities.map(([c, i]) => (
              <button key={c[0]} className={`pr-row${c[0] === loc.city ? ' pr-sel' : ''}`} onClick={() => { setLoc({ city: c[0], country: c[1], lat: c[2], lng: c[3] }); say(`Now using ${c[0]}`); close(); }}>
                <span className="pr-n">{c[0]}<small>{c[1]}</small></span>{c[0] === loc.city && <span className="pr-v">Current</span>}
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {open === 'circle' && circle && (
        <Sheet title={circle.name} onClose={close}>
          <p className="pr-p">{people(circle.members)}{circle.countries > 1 ? ` in ${circle.countries} countries` : ''}. You see each other’s duas first, each at your own iftar.</p>
          <button className="primary pr-wide" onClick={() => invite(circle.code, circle.name)}>Invite someone</button>
        </Sheet>
      )}

      {open === 'new' && (
        <Sheet title="Make or join a circle" onClose={close}>
          <p className="pr-p">A circle is a private group, like your family. You see each other’s duas first.</p>
          <div className="pr-gl">Make a new circle</div>
          <div className="inline">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="For example: Khan family" maxLength={40} />
            <button className="primary" onClick={create} disabled={!name.trim()}>Make it</button>
          </div>
          <div className="pr-gl pr-gap">Join with a code</div>
          <div className="inline">
            <input className="input" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="Invite code or link" />
            <button className="ghost" onClick={join} disabled={!joinCode.trim()}>Join</button>
          </div>
        </Sheet>
      )}

      {open === 'qadr' && (
        <Sheet title="My Laylat al-Qadr list" onClose={close}>
          <p className="pr-p">{h.lastTen ? 'These are the last ten nights.' : 'Get your duas ready for the last ten nights.'} Saved only on this phone.</p>
          {qadr.length === 0 ? (
            <div className="pr-qadr-empty">
              <QadrCrescentIllus size={64} />
              <p>Keep the people and intentions you never want to forget ready for the last ten nights.</p>
            </div>
          ) : (
            <ul className="pr-list">
              {qadr.map((x, k) => (
                <li key={k}><span>{x}</span><button className="icon-btn" aria-label="Remove" onClick={() => setQadr(qadr.filter((_, j) => j !== k))}><Icon name="close" size={16} /></button></li>
              ))}
            </ul>
          )}
          <div className="inline">
            <input className="input" value={item} onChange={(e) => setItem(e.target.value)} placeholder="Add a dua or a person" maxLength={200} onKeyDown={(e) => e.key === 'Enter' && addQ()} />
            <button className="ghost" onClick={addQ}>Add</button>
          </div>
        </Sheet>
      )}

      {open === 'how' && (
        <Sheet title="How Tazki works" onClose={close}>
          <ol className="pr-steps">
            <li><b>Ask for a dua.</b> Write what is on your heart. Your name is never shown publicly.</li>
            <li><b>People pray for you.</b> Muslims see your dua before their iftar, as the sun sets in their city, and make dua for you.</li>
            <li><b>Pray for others.</b> Before your own iftar, make dua for a few people. Your circle’s duas come first.</li>
          </ol>
        </Sheet>
      )}

      {open === 'privacy' && (
        <Sheet title="Privacy and safety" onClose={close}>
          <ul className="pr-steps">
            <li><b>Publicly anonymous, account-backed:</b> Real users sign in to sync duas and family circles across devices and prevent spam, while strangers only ever see your country. (Sign-in is bypassed in this judge demo.)</li>
            <li><b>Built-in abuse protection:</b> Rate limits per account, automatic blocking of phone numbers, emails, links, and social handles, plus AI/content filtering.</li>
            <li><b>Community moderation:</b> Anyone can report a dua; three reports automatically hide it from the wave.</li>
            <li><b>Private by default:</b> Your Laylat al-Qadr list stays on your device and is never shared.</li>
          </ul>
        </Sheet>
      )}
    </div>
  );
}
