import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Icon } from '../ui.jsx';
import '../judge.css';

export default function JudgeWelcome({ theme, setTheme, sfx, setSfx, onStartTour, onExplore, onLanding, onIntro }) {
  const [liveCount, setLiveCount] = useState(null);

  useEffect(() => {
    api.stats().then((s) => { if (s?.carries) setLiveCount(s.carries); }).catch(() => {});
  }, []);

  return (
    <div className="jg">
      <header className="jg-top">
        <div className="jg-brand">
          <svg className="jg-arch" viewBox="0 0 46 26" aria-hidden="true">
            <path d="M3 25V19C3 12 12 9 17 6C20 4 22 2.5 23 1C24 2.5 26 4 29 6C34 9 43 12 43 19V25" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
          <span>tazki</span>
        </div>

        <div className="jg-top-actions">
          {onIntro && <button className="jg-link jg-desk-only" onClick={onIntro}>Replay 3D intro</button>}
          {onLanding && <button className="jg-link jg-desk-only" onClick={onLanding}>Full website</button>}
          {setSfx && (
            <button
              className="jg-theme"
              onClick={() => setSfx(!sfx)}
              aria-label={sfx ? 'Mute soothing sounds' : 'Enable soothing sounds'}
              title={sfx ? 'Sounds on (instrument-free)' : 'Sounds muted'}
            >
              {sfx ? (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></svg>
              )}
            </button>
          )}
          {setTheme && (
            <button
              className="jg-theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={`Switch to ${theme === 'light' ? 'midnight' : 'blush sky'} theme`}
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={15} />
            </button>
          )}
        </div>
      </header>

      <main className="jg-main">
        <div className="jg-pill">
          <span className="jg-dot" aria-hidden="true" />
          <span className="jg-long">BuildGood Showcase · Interactive Judge Demo</span><span className="jg-short">Judge demo</span>
        </div>

        <h1 className="jg-title">
          Your dua travels around the world <em>with the sunset.</em>
        </h1>

        <p className="jg-sub jg-short">
          Ask for a dua, and Muslims around the world make dua for you at their iftar. Before your own iftar, you make dua for them. <em>Sign-in is skipped for this demo.</em>
        </p>
        <p className="jg-sub jg-long">
          Tazki is a publicly anonymous Ramadan dua network. Ask for a dua in seconds — Muslims breaking their fast across time zones pray for you before their iftar, and every Āmīn returns to your screen. <em>Sign-in is skipped in this judge demo so you can jump straight in.</em>
        </p>

        <div className="jg-cta-row">
          <button className="jg-btn-primary" onClick={onStartTour}>
            <span>Start guided tour</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
          <button className="jg-btn-ghost" onClick={onExplore}>
            Explore app freely
          </button>
        </div>

        <p className="jg-note">
          <span className="jg-long">Hands-on walkthrough (~90 sec) · Use the real app, autofill any step, or skip anytime.
          {liveCount ? ` · ${liveCount.toLocaleString()} duas carried in demo` : ''}</span>
          <span className="jg-short">About 90 seconds. You can skip any step.</span>
        </p>

        <section className="jg-cards" aria-label="How Tazki works">
          <article className="jg-card">
            <span className="jg-num">01</span>
            <h2>Ask anonymously</h2>
            <p>Pick who it is for and what they need, then choose an authentic dua from the Quran or the Sunnah, with its source. Others only ever see your country.</p>
          </article>
          <article className="jg-card">
            <span className="jg-num">02</span>
            <h2>Carry at iftar</h2>
            <p>Before sunset, open someone else’s dua card and press &amp; hold to seal a heartfelt Āmīn that travels back to them.</p>
          </article>
          <article className="jg-card">
            <span className="jg-num">03</span>
            <h2>Private family circles</h2>
            <p>Create an invite-only circle for family or close friends so their duas always rise to the top before your iftar.</p>
          </article>
        </section>

        <div className="jg-mob-links">
          {onIntro && <button onClick={onIntro}>Replay 3D intro</button>}
          {onIntro && onLanding && <span aria-hidden="true">·</span>}
          {onLanding && <button onClick={onLanding}>View full website</button>}
        </div>
      </main>
    </div>
  );
}
