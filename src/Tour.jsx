import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { api } from './api.js';
import { sound } from './sound.js';
import './tour.css';

// The guided tour through the real app.
// Each step points at one thing, says it in a few words, and lets the judge do it
// (or tap "Do it for me"). The card waits for the page to settle, then appears beside its target.
// Desktop has more to see, so it gets a welcome and the iftar panel; phones keep five short steps.
const STEPS = [
  {
    id: 'intro', desk: true, center: true, go: ['home'],
    title: 'Welcome to Tazki',
    text: 'A short tour of the real app. You do each step yourself, or let the tour do it for you.',
    nextLabel: 'Start the tour',
  },
  {
    id: 'iftar', desk: true, go: ['home'], target: '.iw-card', dim: true,
    title: 'The sun sets city by city',
    text: 'Muslims in these cities are breaking their fast now. Each of them can pray for you.',
  },
  {
    id: 'open', go: ['home'], target: '[data-tour="ask"]', dim: true,
    title: 'Ask for a dua',
    text: 'Tap it. Muslims pray for you at their iftar.',
    doLabel: 'Do it for me', doIt: ({ go }) => go('share'),
    opens: '.pa, .ak',
  },
  {
    id: 'write', go: ['share'], target: '.ak-write', usedTarget: '.ak-send', doneTarget: '[data-tour="sent"]', phoneTarget: '.pa-foot',
    title: 'Pick an authentic dua',
    text: 'Pick who it is for and what they need. Tazki shows a dua from the Quran or the Sunnah, with its source.',
    doLabel: 'Pick one for me', doAgain: 'Send it', usedText: 'Read it, then send it.',
    doIt: (_, again) => window.dispatchEvent(new CustomEvent('tazki:tour-autofill-ask', { detail: { send: again } })),
    listen: 'tazki:tour-dua-sent',
    doneTitle: 'Dua sent', doneText: 'Next, see what comes back.',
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
const overlaps = (a, b) => a.left < b.left + b.width && a.left + a.width > b.left && a.top < b.top + b.height && a.top + a.height > b.top;

export default function Tour({ loc, go, setCarry, onEnd, onJudge }) {
  const [vw, setVw] = useState(window.innerWidth);
  const [vh, setVh] = useState(window.innerHeight);
  const phone = vw < 760;
  const steps = STEPS.filter((s) => !(phone && s.desk));
  const counted = steps.filter((s) => !s.center);

  const [i, setI] = useState(0); // i === steps.length is the closing card
  const [ready, setReady] = useState(false);
  const [rect, setRect] = useState(null);
  const [settled, setSettled] = useState(false);
  const [done, setDone] = useState(false);
  const [used, setUsed] = useState(false);
  const [cardH, setCardH] = useState(150);
  const mineId = useRef(null);
  const card = useRef(null);

  const last = i >= steps.length;
  const step = last ? null : steps[i];
  const target = step && (phone && step.phoneTarget ? step.phoneTarget
    : done && step.doneTarget ? step.doneTarget
    : used && step.usedTarget ? step.usedTarget : step.target);

  // Sample duas with prayers, so "Prayers come back" always has seals to show.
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
      let t2;
      const t = setInterval(() => {
        if (document.querySelector(step.opens)) { clearInterval(t); t2 = setTimeout(() => setI((x) => x + 1), 450); }
      }, 150);
      return () => { clearInterval(t); clearTimeout(t2); };
    }
    return undefined;
  }, [i, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the target. The card only shows once the page has stopped moving.
  useLayoutEffect(() => {
    setRect(null);
    setSettled(false);
    if (!ready || !target) return undefined;
    let raf, scrolled = false, still = 0, lastKey = '', seen = performance.now();
    const tick = (now) => {
      const el = [...document.querySelectorAll(target)].find((e) => e.getClientRects().length > 0);
      if (el) {
        seen = now;
        if (!scrolled) { scrolled = true; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        const r = el.getBoundingClientRect();
        const key = `${Math.round(r.top)},${Math.round(r.left)},${Math.round(r.width)},${Math.round(r.height)}`;
        if (key !== lastKey) { lastKey = key; still = now; setRect({ top: r.top, left: r.left, width: r.width, height: r.height }); }
        else if (now - still > 220) setSettled(true);
      } else if (now - seen > 5000) { setSettled(true); return; } // gone for good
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

  // ---- Where the card goes ----
  // Phone: under or above the target, full width. Desktop: beside it when there is room,
  // else under or above (as one wide row under wide targets), else a corner that stays clear of it.
  const pad = 8, M = phone ? 12 : 16, GAP = 18;
  const hole = rect && { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
  const onScreen = hole && hole.top < vh - 40 && hole.top + hole.height > 40;
  const wide = !phone && onScreen && hole.width > 620 && !step?.center;
  const W = phone ? vw - 24 : wide ? Math.min(hole.width, 720) : 380;
  let pos = null, caret = null;
  if (onScreen && step && !step.center) {
    const cx = hole.left + hole.width / 2, cy = hole.top + hole.height / 2;
    const fit = (p) => p.top >= M && p.top + cardH <= vh - M && p.left >= M && p.left + W <= vw - M;
    const x = phone ? 12 : Math.min(Math.max(cx - W / 2, M), vw - W - M);
    const yMid = Math.min(Math.max(cy - cardH / 2, M), vh - cardH - M);
    const tries = [
      ...(!phone && !wide ? [
        ['left', { top: yMid, left: hole.left - GAP - W }],
        ['right', { top: yMid, left: hole.left + hole.width + GAP }],
      ] : []),
      ['up', { top: hole.top + hole.height + GAP, left: x }],
      ['down', { top: hole.top - GAP - cardH, left: x }],
    ];
    for (const [dir, p] of tries) {
      if (fit(p)) {
        pos = p;
        caret = dir === 'left' || dir === 'right'
          ? { dir, y: Math.min(Math.max(cy - p.top, 26), cardH - 26) }
          : { dir, x: Math.min(Math.max(cx - p.left, 26), W - 26) };
        break;
      }
    }
    if (!pos && !phone) {
      const corners = [{ top: vh - cardH - 24, left: 24 }, { top: vh - cardH - 24, left: vw - W - 24 }, { top: 24, left: vw - W - 24 }, { top: 24, left: 24 }];
      pos = corners.find((p) => !overlaps({ ...p, width: W, height: cardH }, hole)) || corners[1];
    }
  }
  if (!pos && step && !step.center) pos = phone ? { top: 12, left: 12 } : { top: vh - cardH - 24, left: vw - W - 24 };

  const action = step && step.doIt && !done;
  const showNext = step && (!step.doIt || done) && !step.opens;
  const title = step ? (done && step.doneTitle ? step.doneTitle : step.title) : '';
  const text = step ? (!ready ? 'Getting sample duas ready…' : done && step.doneText ? step.doneText : used && step.usedText ? step.usedText : step.text) : '';
  const k = step ? counted.indexOf(step) : -1;
  const centered = last || step?.center;
  const visible = centered || settled || !target;

  return createPortal(
    <div className={`tour${centered ? ' tour-end' : ''}`} role="dialog" aria-label="Guided tour">
      {centered && <div className="tour-dim" />}
      {onScreen && !centered && <div className={`tour-hole${step.dim ? ' dim' : ''}`} style={hole} />}

      {!centered && (
        <div ref={card} key={`${i}-${visible}`} className={`tc${caret ? ` from-${caret.dir}` : ''}${done ? ' is-done' : ''}${wide ? ' tc-wide' : ''}${visible ? '' : ' tc-wait'}`}
          style={{ ...pos, width: W }}>
          {caret && <span className={`tc-caret ${caret.dir}`} style={caret.x != null ? { left: caret.x } : { top: caret.y }} />}
          <div className="tc-top">
            <div className="tc-bar" style={{ gridTemplateColumns: `repeat(${counted.length}, 1fr)` }} aria-label={`Step ${k + 1} of ${counted.length}`}>
              {counted.map((_, n) => <i key={n} className={n < k || (n === k && done) ? 'full' : n === k ? 'on' : ''} />)}
            </div>
            <button className="tc-x" onClick={end} aria-label="End tour">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div className="tc-body">
            <div className="tc-words">
              <h2>{done && <span className="tc-ok"><Check /></span>}{title}</h2>
              <p>{text}</p>
            </div>
            {(action || showNext) && (
              <div className="tc-foot">
                {action && <button className="tc-do" disabled={!ready} onClick={doIt}>{used && step.doAgain ? step.doAgain : step.doLabel}</button>}
                {action && !step.opens && <button className="tc-skip" onClick={next}>Skip</button>}
                {showNext && <button className="tc-next" disabled={!ready} onClick={next}>{step.nextLabel || 'Next'}<Arrow /></button>}
              </div>
            )}
          </div>
        </div>
      )}

      {step?.center && (
        <div className="tc tc-final" key={`c${i}`}>
          <div className="tc-seal" aria-hidden="true">Āmīn</div>
          <h2>{step.title}</h2>
          <p>{step.text}</p>
          <button className="tc-next wide" disabled={!ready} onClick={next}>{ready ? step.nextLabel : 'Getting ready…'}</button>
          <button className="tc-ghost" onClick={end}>Skip the tour</button>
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
