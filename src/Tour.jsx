import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { api } from './api.js';
import { sound } from './sound.js';
import './tour.css';

// The guided tour: five short steps through the real app.
// Each step points at one thing, says it in a few words, and lets the judge do it
// (or tap "Do it for me"). The card sits beside its target with a small arrow.
const STEPS = [
  {
    id: 'open', go: ['home'], target: '[data-tour="ask"]', dim: true,
    title: 'Ask for a dua',
    text: 'Tap it. Muslims pray for you at their iftar.',
    doLabel: 'Do it for me', doIt: ({ go }) => go('share'),
    opens: '.pa, .ak',
  },
  {
    id: 'write', go: ['share'], target: '.ak-write', usedTarget: '.ak-send', phoneTarget: '.pa-foot',
    title: 'Write it in seconds',
    text: 'Pick who it is for. Tazki writes the words.',
    doLabel: 'Write it for me', doAgain: 'Send it', usedText: 'Read it over, then send it.',
    doIt: (_, again) => window.dispatchEvent(new CustomEvent('tazki:tour-autofill-ask', { detail: { send: again } })),
    listen: 'tazki:tour-dua-sent',
    doneTitle: 'Dua sent', doneText: 'Next, see who prays for it.',
  },
  {
    id: 'mine', mine: true, target: '[data-tour="prayed"]', dim: true,
    title: 'Prayers come back',
    text: 'Each seal is one person, at their iftar.',
  },
  {
    id: 'carry', carry: 'any', target: '.cy-gb',
    title: 'Now pray for someone',
    text: 'Read it, make dua, then press and hold.',
    doLabel: 'Hold it for me',
    doIt: () => window.dispatchEvent(new CustomEvent('tazki:tour-autohold')),
    listen: 'tazki:tour-carried',
    doneTitle: 'Āmīn sent', doneText: 'They will know someone prayed for them.',
  },
  {
    id: 'circles', go: ['profile'], target: '[data-tour="circles"]', dim: true,
    title: 'Family comes first',
    text: 'Your circle’s duas reach you before anyone else’s.',
    nextLabel: 'Finish',
  },
];

const Check = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
const Arrow = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export default function Tour({ loc, go, setCarry, onEnd, onJudge }) {
  const [i, setI] = useState(0); // i === STEPS.length is the closing card
  const [ready, setReady] = useState(false);
  const [rect, setRect] = useState(null);
  const [vw, setVw] = useState(window.innerWidth);
  const [vh, setVh] = useState(window.innerHeight);
  const [done, setDone] = useState(false);
  const [used, setUsed] = useState(false);
  const [cardH, setCardH] = useState(150);
  const mineId = useRef(null);
  const card = useRef(null);

  const phone = vw < 760;
  const last = i >= STEPS.length;
  const step = last ? null : STEPS[i];
  const target = step && (phone && step.phoneTarget ? step.phoneTarget : used && step.usedTarget ? step.usedTarget : step.target);

  // Sample duas with prayers, so step 3 always has seals to show.
  useEffect(() => {
    api.demoStart(loc ? { lat: loc.lat, lng: loc.lng, country: loc.country } : {})
      .then(() => api.mine())
      .then((d) => { mineId.current = [...d].sort((a, b) => b.carries.length - a.carries.length)[0]?.id || null; })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Take the app to the step's screen.
  useEffect(() => {
    if (!ready) return;
    setDone(false);
    setUsed(false);
    if (last) { setCarry(null); go('home'); return; }
    setCarry(step.carry || null);
    if (step.mine) go('mine', mineId.current);
    else if (step.go) go(...step.go);
  }, [i, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // A step is done when the real thing happens in the app.
  useEffect(() => {
    if (!ready || !step) return undefined;
    if (step.listen) {
      const on = () => { setDone(true); sound.tap(); };
      window.addEventListener(step.listen, on);
      return () => window.removeEventListener(step.listen, on);
    }
    if (step.opens) {
      const t = setInterval(() => { if (document.querySelector(step.opens)) setI((x) => x + 1); }, 200);
      return () => clearInterval(t);
    }
    return undefined;
  }, [i, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the target as it moves or the page scrolls.
  useLayoutEffect(() => {
    setRect(null);
    if (!ready || !target) return undefined;
    let raf, scrolled = false;
    const t0 = performance.now();
    const tick = () => {
      const el = [...document.querySelectorAll(target)].find((e) => e.getClientRects().length > 0);
      if (el) {
        if (!scrolled) { scrolled = true; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        const r = el.getBoundingClientRect();
        setRect((p) => (p && Math.abs(p.top - r.top) < 1 && Math.abs(p.left - r.left) < 1 && Math.abs(p.width - r.width) < 1 && Math.abs(p.height - r.height) < 1)
          ? p : { top: r.top, left: r.left, width: r.width, height: r.height });
      } else if (performance.now() - t0 > 5000) return;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, ready, target]);

  useLayoutEffect(() => {
    const h = card.current?.offsetHeight;
    if (h && Math.abs(h - cardH) > 1) setCardH(h);
  });

  useEffect(() => {
    const on = () => { setVw(window.innerWidth); setVh(window.innerHeight); };
    const key = (e) => { if (e.key === 'Escape') end(); };
    window.addEventListener('resize', on);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('keydown', key); };
  });

  const end = () => { setCarry(null); go('home'); onEnd(); };
  const next = () => { sound.tap(); setI(i + 1); };
  const doIt = () => { sound.tap(); step.doIt({ go }, used); setUsed(true); };

  // ---- Where the card goes: under its target, else above it, else docked. ----
  const pad = 8, M = 12, GAP = 16;
  const hole = rect && { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
  const W = phone ? vw - M * 2 : 348;
  let pos = null, caret = null;
  const onScreen = hole && hole.top < vh - 40 && hole.top + hole.height > 40;
  if (onScreen && !last) {
    const cx = hole.left + hole.width / 2;
    const left = phone ? M : Math.min(Math.max(cx - W / 2, M), vw - W - M);
    const below = hole.top + hole.height + GAP;
    const above = hole.top - GAP - cardH;
    if (below >= M && below + cardH <= vh - M) { pos = { top: below, left }; caret = 'up'; }
    else if (above >= M) { pos = { top: above, left }; caret = 'down'; }
    if (caret) caret = { dir: caret, x: Math.min(Math.max(cx - left, 26), W - 26) };
  }
  if (!pos && !last) pos = phone ? { top: M, left: M } : { bottom: 24, right: 24 };

  const action = step && step.doIt && !done;
  const showNext = step && (!step.doIt || done) && !step.opens;
  const title = step ? (done && step.doneTitle ? step.doneTitle : step.title) : '';
  const text = step ? (!ready ? 'Getting sample duas ready…' : done && step.doneText ? step.doneText : used && step.usedText ? step.usedText : step.text) : '';

  return createPortal(
    <div className={`tour${last ? ' tour-end' : ''}`} role="dialog" aria-label="Guided tour">
      {last && <div className="tour-dim" />}
      {onScreen && !last && <div className={`tour-hole${step.dim ? ' dim' : ''}`} style={hole} />}

      {!last && (
        <div ref={card} key={i} className={`tc${caret ? ` from-${caret.dir}` : ''}${done ? ' is-done' : ''}`} style={{ ...pos, width: W }}>
          {caret && <span className={`tc-caret ${caret.dir}`} style={{ left: caret.x }} />}
          <div className="tc-top">
            <div className="tc-bar" aria-label={`Step ${i + 1} of ${STEPS.length}`}>
              {STEPS.map((_, k) => <i key={k} className={k < i || (k === i && done) ? 'full' : k === i ? 'on' : ''} />)}
            </div>
            <button className="tc-x" onClick={end} aria-label="End tour">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <h2>{done && <span className="tc-ok"><Check /></span>}{title}</h2>
          <p>{text}</p>
          {(action || showNext) && (
            <div className="tc-foot">
              {action && <button className="tc-do" disabled={!ready} onClick={doIt}>{used && step.doAgain ? step.doAgain : step.doLabel}</button>}
              {action && !step.opens && <button className="tc-skip" onClick={next}>Skip</button>}
              {showNext && <button className="tc-next" disabled={!ready} onClick={next}>{step.nextLabel || 'Next'}<Arrow /></button>}
            </div>
          )}
        </div>
      )}

      {last && (
        <div className="tc tc-final">
          <div className="tc-seal" aria-hidden="true">Āmīn</div>
          <h2>That’s Tazki</h2>
          <p>Ask for a dua. Pray for others before your iftar. Keep your family close.</p>
          <button className="tc-next wide" onClick={end}>Start using Tazki</button>
          {onJudge && <button className="tc-ghost" onClick={() => { end(); onJudge(); }}>Back to judge welcome</button>}
        </div>
      )}
    </div>,
    document.body,
  );
}
