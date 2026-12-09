import { useCallback, useEffect, useState } from 'react';
import { api, store } from './api.js';
import { Icon, Toast } from './ui.jsx';
import Welcome from './screens/Welcome.jsx';
import Home from './screens/Wave.jsx';
import Carry from './screens/Carry.jsx';
import Share from './screens/Ask.jsx';
import Mine from './screens/Mine.jsx';
import Profile from './screens/You.jsx';

// Three experiences: Give (share a dua), Carry (before your iftar), Receive (see who prayed for you).
const TABS = [['home', 'Home', 'home'], ['mine', 'My duas', 'ask'], ['profile', 'Profile', 'you']];

export default function App() {
  const [loc, setLoc] = useState(() => store.get('loc', null));
  const [tab, setTab] = useState('home');
  const [openDua, setOpenDua] = useState(null);
  const [carry, setCarry] = useState(null);
  const [toast, setToast] = useState('');
  const [join, setJoin] = useState(() => new URLSearchParams(location.search).get('join'));
  const [theme, setTheme] = useState(() => store.get('theme', 'dark'));
  useEffect(() => { document.documentElement.dataset.theme = theme; store.set('theme', theme); }, [theme]);

  const say = useCallback((m) => { setToast(m); setTimeout(() => setToast(''), 2600); }, []);
  const go = useCallback((t, dua = null) => { setTab(t); setOpenDua(dua); window.scrollTo(0, 0); }, []);

  useEffect(() => {
    if (!loc) return;
    store.set('loc', loc);
    api.hello({ lat: loc.lat, lng: loc.lng, country: loc.country }).catch(() => {});
  }, [loc]);


  useEffect(() => {
    if (!loc || !join) return;
    api.joinCircle(join).then((c) => { say(`You joined “${c.name}”`); go('profile'); })
      .catch((e) => say(e.message))
      .finally(() => { setJoin(null); history.replaceState(null, '', '/'); });
  }, [loc, join, say, go]);

  if (!loc) return <Welcome onDone={setLoc} joining={!!join} />;

  const idx = TABS.findIndex((t) => t[0] === tab);
  return (
    <div className="app">
      <main className="screen" key={tab + (openDua || '')}>
        {tab === 'home' && <Home loc={loc} onCarry={setCarry} go={go} />}
        {tab === 'share' && <Share loc={loc} say={say} onSent={(id) => go('mine', id)} />}
        {tab === 'mine' && <Mine say={say} openId={openDua} setOpenId={setOpenDua} onShare={() => go('share')} />}
        {tab === 'profile' && <Profile loc={loc} setLoc={setLoc} theme={theme} setTheme={setTheme} say={say} />}
      </main>
      <nav className={'tabs' + (idx < 0 ? ' no-lens' : '')} aria-label="Main" style={{ '--i': Math.max(0, idx) }}>
        <div className="nav-brand"><img src="/icon.svg" alt="" /><span>Tazki</span></div>
        <div className="nav-items">
          <span className="lens" aria-hidden="true" />
          {TABS.map(([k, label, icon]) => (
            <button key={k} className={(tab === k ? 'on' : '') + (k === 'share' ? ' share' : '')} onClick={() => go(k)} aria-current={tab === k ? 'page' : undefined}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </div>
        <div className="theme-toggle" role="group" aria-label="Appearance">
          <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')} aria-label="Light mode" aria-pressed={theme === 'light'}><Icon name="sun" size={18} /></button>
          <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')} aria-label="Dark mode" aria-pressed={theme === 'dark'}><Icon name="moon" size={17} /></button>
        </div>
        <p className="nav-foot">A dua travels farther than you know.</p>
      </nav>
      {carry && <Carry moment={carry} loc={loc} onClose={() => setCarry(null)} say={say} onAsk={() => { setCarry(null); go('share'); }} />}
      <Toast msg={toast} />
    </div>
  );
}
