import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Icon } from '../ui.jsx';
import IftarWindows from '../IftarWindows.jsx';
import '../landing.css';

// The homepage: what Tazki is, before any onboarding. Plain words, one idea per section.
const S = {
  write: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M14 6l4 4" /></>,
  sun: <><path d="M3 18h18" /><path d="M7 18a5 5 0 0 1 10 0" /><path d="M12 6v3M5.6 9.6l2 2M18.4 9.6l-2 2" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.6" /></>,
  people: <><circle cx="8" cy="8" r="2.8" /><circle cx="16" cy="8" r="2.8" /><path d="M3 19c0-3 2.2-5 5-5s5 2 5 5M11 19c0-3 2.2-5 5-5s5 2 5 5" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
  shield: <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.4 3.6 5.3 3.6 8.5s-1.1 6.1-3.6 8.5c-2.5-2.4-3.6-5.3-3.6-8.5S9.5 5.9 12 3.5z" /></>,
};
const Ic = ({ k }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{S[k]}</svg>;
const Arch = () => <svg className="ld-arch" viewBox="0 0 46 26"><path d="M3 25V19C3 12 12 9 17 6C20 4 22 2.5 23 1C24 2.5 26 4 29 6C34 9 43 12 43 19V25" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;

export default function Landing({ onStart, onDemo, theme = 'dark', setTheme }) {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.stats().then(setStats).catch(() => {}); }, []);
  const start = () => onStart?.();
  const demo = () => (onDemo ? onDemo() : onStart?.());
  const toggleTheme = () => setTheme?.(theme === 'light' ? 'dark' : 'light');

  return (
    <div className="ld">
      <header className="ld-nav">
        <a className="ld-logo" href="#top"><Arch /><span>tazki</span></a>
        <nav><a href="#how">How it works</a><a href="#features">What’s inside</a><a href="#privacy">Privacy</a></nav>
        <div className="ld-nav-r">
          {setTheme && (
            <button type="button" className="ld-theme" onClick={toggleTheme} aria-label={theme === 'light' ? 'Switch to Midnight theme' : 'Switch to Blush Sky theme'} title={theme === 'light' ? 'Midnight' : 'Blush Sky'}>
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={17} />
            </button>
          )}
          <button className="ld-amber ld-sm" onClick={start}>Open Tazki</button>
        </div>
      </header>

      <section className="ld-hero" id="top">
        <div className="ld-hero-text">
          <p className="ld-eyebrow">Share · Pray · Be kind</p>
          <h1>Somewhere, someone is <em>praying</em> for you.</h1>
          <p className="ld-lede">Tazki is a dua app for Ramadan. Ask for a dua, and Muslims around the world pray for you before they break their fast. Then you pray for them before yours.</p>
          <div className="ld-cta">
            <button className="ld-amber" onClick={start}>Start with Tazki <span aria-hidden="true">→</span></button>
            <button className="ld-glass" onClick={demo}>Watch guided demo</button>
          </div>
          <p className="ld-small">
            Free · Publicly anonymous · Private family circles
            {stats?.carries > 0 && (
              <span className="ld-live-stat">
                <i />{Number(stats.carries).toLocaleString()} duas carried today{stats.countries > 1 ? ` across ${stats.countries} countries` : ''}
              </span>
            )}
          </p>
        </div>
        <div className="ld-hero-panel ld-card">
          <IftarWindows />
        </div>
      </section>

      <section className="ld-sec" id="how">
        <p className="ld-eyebrow">How it works</p>
        <h2>Three steps. That’s all.</h2>
        <div className="ld-steps">
          <div className="ld-card ld-step"><span className="ld-num">1</span><span className="ld-ic"><Ic k="write" /></span>
            <h3>Ask for a dua</h3><p>Choose an authentic dua from the Quran or the Sunnah. No name, no account.</p></div>
          <div className="ld-card ld-step"><span className="ld-num">2</span><span className="ld-ic"><Ic k="sun" /></span>
            <h3>People pray at their iftar</h3><p>As the sun sets city by city, Muslims see your dua in the minutes before they break their fast, and make dua for you.</p></div>
          <div className="ld-card ld-step"><span className="ld-num">3</span><span className="ld-ic"><Ic k="heart" /></span>
            <h3>You pray for others</h3><p>Before your own iftar, read a few duas from strangers and pray for them. It takes a minute.</p></div>
        </div>
      </section>

      <section className="ld-sec ld-quote">
        <div className="ld-card ld-quote-in">
          <p>“No Muslim servant makes dua for his brother in his absence, except that the angel says: And for you the same.”</p>
          <span>Sahih Muslim 2732</span>
        </div>
      </section>

      <section className="ld-sec" id="features">
        <p className="ld-eyebrow">What’s inside</p>
        <h2>Simple, and made for Ramadan.</h2>
        <div className="ld-grid">
          <div className="ld-card ld-feat"><span className="ld-ic"><Ic k="globe" /></span><div><h3>Iftar around the world</h3><p>See which cities are breaking their fast right now, and which are next.</p></div></div>
          <div className="ld-card ld-feat"><span className="ld-ic"><Ic k="eye" /></span><div><h3>See who prayed for you</h3><p>Each of your duas shows how many people prayed for it, and from which countries.</p></div></div>
          <div className="ld-card ld-feat"><span className="ld-ic"><Ic k="people" /></span><div><h3>Family circles</h3><p>A private group for your family or friends. You see each other’s duas first, wherever you live.</p></div></div>
          <div className="ld-card ld-feat"><span className="ld-ic"><Ic k="moon" /></span><div><h3>Laylat al-Qadr list</h3><p>Keep the duas and people you want to remember ready for the last ten nights.</p></div></div>
        </div>
      </section>

      <section className="ld-sec" id="privacy">
        <div className="ld-card ld-privacy">
          <span className="ld-ic ld-ic-lg"><Ic k="shield" /></span>
          <div>
            <p className="ld-eyebrow">Privacy and safety</p>
            <h2>Your dua stays anonymous.</h2>
            <ul>
              <li>Publicly anonymous — your name is never shown to strangers.</li>
              <li>Others only see your country, never your city or who you are.</li>
              <li>Duas with phone numbers, emails or links are not allowed.</li>
              <li>Anyone can report a dua. Three reports hide it.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="ld-sec ld-end">
        <Arch />
        <h2>A small dua. A worldwide impact.</h2>
        <p className="ld-lede">Ask for a dua today, and pray for someone before your iftar.</p>
        <button className="ld-amber" onClick={start}>Start with Tazki <span aria-hidden="true">→</span></button>
      </section>

      <footer className="ld-foot"><span>tazki</span><span>Made for Ramadan, for the LaunchGood BuildGood buildathon.</span></footer>
    </div>
  );
}
