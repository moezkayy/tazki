import { useCallback, useEffect, useState } from 'react';
import { api, store } from './api.js';
import { CITIES } from './geo.js';
import { Icon, Toast } from './ui.jsx';
import { sound } from './sound.js';
import JudgeWelcome from './screens/JudgeWelcome.jsx';
import Landing from './screens/Landing.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Home from './screens/Wave.jsx';
import Carry from './screens/Carry.jsx';
import Share from './screens/Ask.jsx';
import Mine from './screens/Mine.jsx';
import Profile from './screens/You.jsx';
import Tour from './Tour.jsx';
import LogoLoader from './LogoLoader.jsx';

// Three experiences: Give (share a dua), Carry (before your iftar), Receive (see who prayed for you).
const TABS = [['home', 'Home', 'home'], ['mine', 'My duas', 'ask'], ['profile', 'Profile', 'you']];

function defaultCity() {
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* ignore */ }
  const c = CITIES.find((x) => x[4] === tz) || CITIES.find((x) => x[0] === 'Makkah') || CITIES[0];
  return { city: c[0], country: c[1], lat: c[2], lng: c[3] };
}

function LivingSky() {
  return <div className="tz-sky" aria-hidden="true"><i /><i /><i /></div>;
}

export default function App() {
  const [loc, setLoc] = useState(() => store.get('loc', null));
  const [stage, setStage] = useState(() => {
    const q = new URLSearchParams(location.search);
    if (q.has('onboarding')) return 'onboarding';
    if (q.has('landing')) return 'landing';
    if (q.has('app') || q.has('tour')) return 'app';
    return 'judge';
  });
  const [intro, setIntro] = useState(() => {
    const q = new URLSearchParams(location.search);
    if (q.has('intro')) return true;
    try { return !sessionStorage.getItem('tazki.intro'); } catch { return true; }
  });
  const [tab, setTab] = useState('home');
  const [openDua, setOpenDua] = useState(null);
  const [carry, setCarry] = useState(null);
  const [toast, setToast] = useState('');
  const [join, setJoin] = useState(() => new URLSearchParams(location.search).get('join'));
  const [tour, setTour] = useState(() => new URLSearchParams(location.search).has('tour'));
  const [theme, setTheme] = useState(() => store.get('theme_v2', 'light'));
  const [sfx, setSfxState] = useState(() => sound.isEnabled());
  const [breeze, setBreezeState] = useState(() => sound.isAmbienceOn());
  const [askSound, setAskSound] = useState(() => {
    try { return !sessionStorage.getItem('tazki.soundPrompted'); } catch { return true; }
  });

  useEffect(() => { if (!tour && location.search.includes('tour')) history.replaceState(null, '', '/'); }, [tour]);
  useEffect(() => { document.documentElement.dataset.theme = theme; store.set('theme_v2', theme); }, [theme]);

  // Only unlock ambience on gesture AFTER the sound prompt has been answered with Play sound
  useEffect(() => {
    if (askSound) return undefined;
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [askSound]);

  const setSfx = useCallback((v) => { setSfxState(v); sound.setEnabled(v); }, []);
  const setBreeze = useCallback((v) => { setBreezeState(v); sound.setAmbience(v); }, []);

  const chooseSound = useCallback((play) => {
    try { sessionStorage.setItem('tazki.soundPrompted', '1'); } catch { /* ignore */ }
    setAskSound(false);
    if (play) {
      setSfx(true);
      setBreeze(true);
    } else {
      setBreeze(false);
      setSfx(false);
    }
  }, [setSfx, setBreeze]);

  const soundPrompt = (!intro && askSound) ? (
    <div className="tz-sound-ask" role="dialog" aria-label="Background sound preference">
      <div className="tz-sound-copy">
        <b>Play soothing Ramadan soundscape?</b>
        <small>Serene wordless vocal humming &amp; soft tactile effects — no musical instruments.</small>
      </div>
      <div className="tz-sound-btns">
        <button className="tz-sound-no" onClick={() => chooseSound(false)}>No thanks</button>
        <button className="tz-sound-yes" onClick={() => chooseSound(true)}>Play sound</button>
      </div>
    </div>
  ) : null;

  const doneIntro = useCallback(() => {
    setIntro(false);
    try { sessionStorage.setItem('tazki.intro', '1'); } catch { /* ignore */ }
  }, []);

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

  const finishOnboarding = useCallback((pickedLoc) => {
    setLoc(pickedLoc);
    setStage('app');
    setTour(true);
    window.scrollTo(0, 0);
  }, []);

  const startDemo = useCallback(() => {
    sound.tap();
    if (!loc) setLoc(defaultCity());
    setStage('app');
    setTour(true);
    window.scrollTo(0, 0);
  }, [loc]);

  const exploreFreely = useCallback(() => {
    sound.tap();
    const activeLoc = loc || defaultCity();
    if (!loc) setLoc(activeLoc);
    api.demoStart({ lat: activeLoc.lat, lng: activeLoc.lng, country: activeLoc.country }).catch(() => {});
    setTour(false);
    setStage('app');
    window.scrollTo(0, 0);
  }, [loc]);

  if (stage === 'judge') {
    return (
      <>
        <LivingSky />
        {intro && <LogoLoader onDone={doneIntro} />}
        <JudgeWelcome
          theme={theme}
          setTheme={setTheme}
          sfx={sfx}
          setSfx={setSfx}
          onStartTour={startDemo}
          onExplore={exploreFreely}
          onLanding={() => { sound.tap(); setStage('landing'); window.scrollTo(0, 0); }}
          onIntro={() => setIntro(true)}
        />
      </>
    );
  }

  if (stage === 'landing') {
    return (
      <>
        <LivingSky />
        {intro && <LogoLoader onDone={doneIntro} />}
        <Landing
          theme={theme}
          setTheme={setTheme}
          onStart={() => { sound.tap(); setStage(loc ? 'app' : 'onboarding'); window.scrollTo(0, 0); }}
          onDemo={startDemo}
        />
        {soundPrompt}
      </>
    );
  }

  if (stage === 'onboarding' || !loc) {
    return (
      <>
        <LivingSky />
        {intro && <LogoLoader onDone={doneIntro} />}
        <Onboarding onDone={finishOnboarding} />
        {soundPrompt}
      </>
    );
  }

  const idx = TABS.findIndex((t) => t[0] === tab);
  return (
    <div className={'app' + (tab === 'share' ? ' asking' : '')}>
      <LivingSky />
      {intro && <LogoLoader onDone={doneIntro} />}
      <main className="screen" key={tab + (openDua || '')}>
        {tab === 'home' && <Home loc={loc} onCarry={setCarry} go={go} theme={theme} setTheme={setTheme} sfx={sfx} setSfx={setSfx} />}
        {tab === 'share' && <Share loc={loc} say={say} onSent={(id) => go('mine', id)} onClose={() => go('home')} onPray={() => { go('home'); setCarry('any'); }} />}
        {tab === 'mine' && <Mine say={say} openId={openDua} setOpenId={setOpenDua} onShare={() => go('share')} />}
        {tab === 'profile' && (
          <Profile
            loc={loc} setLoc={setLoc}
            theme={theme} setTheme={setTheme}
            sfx={sfx} setSfx={setSfx}
            breeze={breeze} setBreeze={setBreeze}
            say={say}
            onTour={() => { sound.tap(); setTour(true); }}
            onIntro={() => setIntro(true)}
            onJudge={() => { sound.tap(); setStage('judge'); window.scrollTo(0, 0); }}
            onLanding={() => { sound.tap(); setStage('landing'); window.scrollTo(0, 0); }}
          />
        )}
      </main>
      <nav className={'tabs' + (idx < 0 ? ' no-lens' : '')} aria-label="Main" style={{ '--i': Math.max(0, idx) }}>
        <div className="nav-brand"><img src="/icon.svg" alt="" /><span>Tazki</span></div>
        <div className="nav-items">
          <span className="lens" aria-hidden="true" />
          {TABS.map(([k, label, icon]) => (
            <button key={k} className={(tab === k ? 'on' : '') + (k === 'share' ? ' share' : '')} onClick={() => { sound.tap(); go(k); }} aria-current={tab === k ? 'page' : undefined}>
              <Icon name={icon} /><span>{label}</span>
            </button>
          ))}
        </div>
        <div className="theme-toggle" role="group" aria-label="Appearance and sound">
          <button className={sfx ? 'on' : ''} onClick={() => setSfx(!sfx)} aria-label={sfx ? 'Mute sounds' : 'Enable sounds'} title={sfx ? 'Soothing sounds on' : 'Sounds muted'}>
            {sfx ? (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></svg>
            )}
          </button>
          <button className={theme === 'light' ? 'on' : ''} onClick={() => { sound.tap(); setTheme('light'); }} aria-label="Light mode" aria-pressed={theme === 'light'}><Icon name="sun" size={18} /></button>
          <button className={theme === 'dark' ? 'on' : ''} onClick={() => { sound.tap(); setTheme('dark'); }} aria-label="Dark mode" aria-pressed={theme === 'dark'}><Icon name="moon" size={17} /></button>
        </div>
        <p className="nav-foot">A dua travels farther than you know.</p>
      </nav>
      {carry && <Carry moment={carry} loc={loc} onClose={() => setCarry(null)} say={say} onAsk={() => { setCarry(null); go('share'); }} />}
      {tour && <Tour loc={loc} go={go} setCarry={setCarry} onEnd={() => setTour(false)} onJudge={() => { setTour(false); setStage('judge'); window.scrollTo(0, 0); }} />}
      {!tour && soundPrompt}
      <Toast msg={toast} />
    </div>
  );
}
