import { createPortal } from 'react-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import { useNow, useIsPhone } from '../ui.jsx';
import { Card } from '../ornament.jsx';
import { CITIES } from '../geo.js';
import { cityMaghrib } from '../cities.js';
import { dayState } from '../time.js';
import { REGIONS, regionOf } from '../regions.js';
import { WHO, IC, ASK, NAME_PH, whoOf, needOf, needsFor, compose, BLOCKED } from '../duaWriter.js';
import { STAMP } from '../stamps.jsx';
import { sound } from '../sound.js';

const svg = (d) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;
const PIC = {
  world: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 3.6 5.4 3.6 8.5s-1 5.9-3.6 8.5M12 3.5C9.4 6.1 8.4 8.9 8.4 12s1 5.9 3.6 8.5"/>',
  region: '<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
  country: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  city: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  circle: '<circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6S13.9 16 14.5 19M14.8 14.8c2.6-.3 4.9.9 5.7 4.2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
};
const inWords = (m) => (m == null ? '' : m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h ${m % 60} min`);
const COUNTRIES = [...new Set(CITIES.map((c) => c[1]))].sort();

// Minutes until the next Maghrib among the cities that match.
function nextIftar(match, now) {
  let best = null;
  CITIES.forEach((c, i) => { if (match(c)) { const m = cityMaghrib(i, now).minsToNext; if (m > 0 && (best == null || m < best)) best = m; } });
  return best;
}
const matcher = (kind, value) => kind === 'region' ? (c) => regionOf(c[2], c[3], c[1]) === value
  : kind === 'country' ? (c) => c[1] === value : (c) => c[0] === value;

// The user's own city: the one they picked, or the nearest listed city, or simply "near you".
function myCity(loc) {
  if (loc.city) { const c = CITIES.find((x) => x[0] === loc.city); if (c) return { name: c[0], lat: c[2], lng: c[3] }; }
  let best = null, dist = 3;
  for (const c of CITIES) { const d = Math.hypot(c[2] - loc.lat, c[3] - loc.lng); if (d < dist) { dist = d; best = c; } }
  return best ? { name: best[0], lat: best[2], lng: best[3] } : { name: 'Near you', lat: loc.lat, lng: loc.lng };
}

// Phone step 1 shows the most common people first; the rest open with "Someone else".
const TOP_WHO = ['me', 'mother', 'father', 'family', 'friend'];

export default function Share({ loc, say, onSent, onPray, onClose }) {
  const phone = useIsPhone();
  const [step, setStep] = useState(1);
  const [sheet, setSheet] = useState(false);
  const [sent, setSent] = useState(null);
  const [moreWho, setMoreWho] = useState(false);
  const now = useNow(60000);
  const [mode, setMode] = useState('guided');
  const [who, setWho] = useState('mother');
  const [need, setNeed] = useState('health');
  const [name, setName] = useState('');
  const [variant, setVariant] = useState(0);
  const [text, setText] = useState('');
  const [edited, setEdited] = useState(false);
  const [circles, setCircles] = useState([]);
  const [where, setWhere] = useState({ kind: 'world' });
  const [custom, setCustom] = useState(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const rec = useRef(null);
  const box = useRef(null);

  useEffect(() => { api.circles().then(setCircles).catch(() => {}); }, []);

  const own = mode === 'own';
  const needs = needsFor(who, own);
  const needRow = needs.find((n) => n[0] === need) || needs[0];
  useEffect(() => { if (needRow[0] !== need) { setNeed(needRow[0]); setVariant(0); } }, [needRow, need]);

  // The written dua follows the choices until the person edits it.
  useEffect(() => { if (!own && !edited) setText(compose(who, needRow[0], variant, name)); }, [own, edited, who, needRow, variant, name]);


  const v = text.trim();
  const bad = BLOCKED.some((r) => r.test(v));
  const ready = !bad && v.length >= 12;

  // Where it can go.
  const region = regionOf(loc.lat, loc.lng, loc.country);
  const city = useMemo(() => myCity(loc), [loc]);
  const cityIn = useMemo(() => { const d = dayState(city.lat, city.lng, now); return Math.ceil((d.nextMaghrib - now) / 60e3); }, [city, now]);
  const places = [
    { kind: 'world', label: 'The whole world', sub: 'Muslims everywhere, as the sun sets', when: 'All day' },
    region && { kind: 'region', value: region, label: region, sub: 'Your region', when: 'Next iftar ' + inWords(nextIftar(matcher('region', region), now)) },
    loc.country && { kind: 'country', value: loc.country, label: loc.country, sub: 'Your country', when: 'Next iftar ' + inWords(nextIftar(matcher('country', loc.country), now)) },
    { kind: 'city', value: city.name, lat: city.lat, lng: city.lng, label: city.name, sub: 'Your city', when: 'Iftar ' + inWords(cityIn) },
    custom,
    ...circles.map((c) => ({ kind: 'circle', value: c.code, label: c.name, sub: 'Only my circle', when: 'Each at their own iftar' })),
  ].filter(Boolean);
  const same = (a, b) => a.kind === b.kind && (a.value ?? null) === (b.value ?? null);
  const picked = places.find((p) => same(p, where)) || places[0];
  const toLabel = picked.kind === 'world' ? 'the whole world' : picked.label;

  const hits = useMemo(() => {
    const s = query.trim().toLowerCase(); if (!s) return [];
    return [...REGIONS.filter((r) => r.toLowerCase().includes(s)).map((r) => ['region', r]),
      ...COUNTRIES.filter((c) => c.toLowerCase().includes(s)).map((c) => ['country', c]),
      ...CITIES.filter((c) => c[0].toLowerCase().includes(s)).map((c) => ['city', c[0], c[1], c[2], c[3]])].slice(0, 8);
  }, [query]);
  function choose([kind, value, country, lat, lng]) {
    const p = { kind, value, lat, lng, label: value, sub: kind === 'region' ? 'Region' : kind === 'country' ? 'Country' : `City · ${country}`,
      when: 'Next iftar ' + inWords(nextIftar(matcher(kind, value), now)) };
    setCustom(p); setWhere(p); setSearching(false); setQuery('');
  }

  function switchMode(m) {
    setMode(m); setErr('');
    if (m === 'own') { if (!edited) setText(''); setEdited(true); setTimeout(() => box.current?.focus(), 0); }
    else setEdited(false);
  }

  function speak() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { say('Speaking is not supported in this browser. Try Chrome or Safari.'); return; }
    if (rec.current) { rec.current.stop(); return; }
    const r = new SR(); rec.current = r;
    r.lang = navigator.language || 'en-US'; r.interimResults = true;
    const base = own && text.trim() ? text.trim() + ' ' : 'Ya Allah, ';
    setEdited(true);
    r.onresult = (e) => setText((base + [...e.results].map((x) => x[0].transcript).join(' ')).slice(0, 180));
    r.onend = () => { rec.current = null; setListening(false); };
    r.start(); setListening(true);
  }

  // Tour autofill hook: lets judges fill a heartfelt sample dua in one click (and optionally send it)
  useEffect(() => {
    const onAuto = (e) => {
      const sample = 'Ya Allah, grant my family health, peace, and ease in every home this Ramadan.';
      setMode('own');
      setNeed('health');
      setEdited(true);
      setText(sample);
      setStep(3);
      sound.tap();
      if (e.detail?.send) {
        setTimeout(() => { document.querySelector('.ak-send')?.click(); }, 180);
      } else {
        setTimeout(() => { document.querySelector('.ak-send')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
      }
    };
    window.addEventListener('tazki:tour-autofill-ask', onAuto);
    return () => window.removeEventListener('tazki:tour-autofill-ask', onAuto);
  }, []);

  async function send() {
    setBusy(true); setErr('');
    try {
      const circle = picked.kind === 'circle' ? picked.value : null;
      const reach = picked.kind === 'circle' ? null : { kind: picked.kind, value: picked.value, lat: picked.lat, lng: picked.lng };
      const { id } = await api.ask({ text: v, category: needRow[2], circle, reach });
      sound.send();
      window.dispatchEvent(new CustomEvent('tazki:tour-dua-sent', { detail: { id } }));
      { setSent({ id, text: v, to: picked.kind === 'world' ? 'To the whole world' : `To ${picked.label}`, cat: needRow[1], circle: picked.kind === 'circle' }); return; }
      say(picked.kind === 'world' ? 'Your dua has joined the wave' : `Your dua is on its way to ${picked.label}`);
      onSent(id);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }


  // ---------- Phone: one question per screen (approved mockup public/mockup-phone.html) ----------
  function renderPhone() {
    const X = svg('<path d="M6 6l12 12M18 6L6 18"/>');
    const Back = svg('<path d="M15 5l-7 7 7 7"/>');
    const Arr = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
    const nextIn = nextIftar(() => true, now);

    if (sent) {
      return (
        <div className="pa">
          <div className="pa-head"><div className="pa-bar"><span className="pa-x" hidden /><span className="ttl" /><button className="pa-x" onClick={() => onSent(sent.id)} aria-label="Close">{X}</button></div></div>
          <div className="pa-sent">
            <span className="phh-seal" aria-hidden="true">Āmīn</span>
            <h2>Your dua is on its way</h2>
            <p>{sent.circle ? 'Your circle will see it before their iftar.' : `The next iftar is ${inWords(nextIn) || 'soon'}. Each person who prays for it will show in My duas.`}</p>
            <div className="pa-quote">“{sent.text}”<small>{sent.to} · {sent.cat}</small></div>
          </div>
          <div className="pa-foot">
            <button className="pa-cta ph-amberbtn" onClick={() => onSent(sent.id)}>See my dua</button>
            {onPray && <button className="pa-ghost" onClick={onPray}>Pray for someone</button>}
          </div>
        </div>
      );
    }

    const s = own ? Math.max(step, 3) : step;
    const title = s === 1 ? 'Who is the dua for?' : s === 2 ? ASK[who] : 'Your dua';
    const sub = s === 2 ? 'Pick one. We’ll write a dua you can change.'
      : s === 3 ? (own ? 'Write it in your own words, in any language.' : edited ? 'Edited by you.' : 'We wrote it for you. Change any word.') : null;
    const back = () => { sound.tap(); if (own && s === 3) { switchMode('guided'); setStep(2); } else setStep(Math.max(1, s - 1)); };
    const nameRow = whoOf(who)[4];

    return (
      <div className="pa">
        <div className="pa-head">
          <div className="pa-bar">
            <button className="pa-x" onClick={back} hidden={s === 1} aria-label="Back">{Back}</button>
            <span className="ttl">Ask for a dua</span>
            <button className="pa-x" onClick={onClose} aria-label="Close">{X}</button>
          </div>
          <div className="pa-progress"><i style={{ width: `${(s / 3) * 100}%` }} /></div>
        </div>

        <div className="pa-body">
          <p className="pa-stepno">Step {s} of 3</p>
          <h1 className="pa-q">{title}</h1>
          {sub && <p className="pa-qs">{sub}</p>}

          {s === 1 && (
            <div className="pa-opts">
              {WHO.filter((w) => moreWho || TOP_WHO.includes(w[0]) || w[0] === who).map((w) => (
                <div key={w[0]}>
                  <button className={'pa-opt' + (w[0] === who ? ' on' : '')} aria-pressed={w[0] === who}
                    onClick={() => { setWho(w[0]); setVariant(0); setEdited(false); }}>{w[1]}<span className="pa-radio" /></button>
                  {w[0] === who && nameRow && (
                    <div className="pa-name">
                      <label htmlFor="pa-name">{(NAME_PH[whoOf(who)[3]] || 'Their first name')} (optional)</label>
                      <input id="pa-name" value={name} maxLength={24} placeholder="Leave it out to keep it private"
                        onChange={(e) => { setName(e.target.value); setEdited(false); }} />
                    </div>
                  )}
                </div>
              ))}
              {!moreWho && (
                <button className="pa-opt more" onClick={() => setMoreWho(true)}>Someone else<span className="pa-more">More people ›</span></button>
              )}
            </div>
          )}

          {s === 2 && (
            <div className="pa-grid">
              {needs.map((n) => (
                <button key={n[0]} className={'pa-tile' + (n[0] === needRow[0] ? ' on' : '')} aria-pressed={n[0] === needRow[0]}
                  onClick={() => { setNeed(n[0]); setVariant(0); setEdited(false); }}>{svg(IC[n[0]] || IC.other)}{n[1]}</button>
              ))}
              <button className="pa-tile" onClick={() => { switchMode('own'); setStep(3); }}>{svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>')}I’ll write my own</button>
            </div>
          )}

          {s === 3 && (
            <>
              <div className="pa-dua">
                <textarea ref={box} value={text} rows={4} maxLength={180} aria-label="Your dua"
                  placeholder="Ya Allah, … (any language)"
                  onChange={(e) => { setText(e.target.value.slice(0, 180)); setEdited(true); }} />
                <div className="pa-tools">
                  {!own && <button className="pa-pill" onClick={() => { setEdited(false); setVariant(variant + 1); }}>{svg('<path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/>')}Another wording</button>}
                  <button className={'pa-pill' + (listening ? ' rec' : '')} onClick={speak}>{svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>')}{listening ? 'Listening… tap to stop' : 'Say it'}</button>
                  <span className="pa-count">{text.length}/180</span>
                </div>
              </div>
              <p className={'pa-check' + (bad ? ' bad' : '')}>
                {bad ? 'Please take out numbers, links or social handles. They could identify someone.'
                  : v.length < 12 ? 'Write a few words from the heart.'
                  : '✓ Safe to send. Only your country is shown.'}
              </p>
              {err && <p className="pa-err">{err}</p>}
            </>
          )}
        </div>

        <div className="pa-foot">
          {s < 3 ? (
            <button className="pa-cta ph-amberbtn" onClick={() => { sound.tap(); setStep(s + 1); }}>Next</button>
          ) : (
            <>
              <button className="pa-to" onClick={() => setSheet(true)}>
                {svg(PIC[picked.kind] || PIC.world)}
                <span className="t">{picked.kind === 'world' ? 'To the whole world' : `To ${picked.label}`}<small>{picked.sub}</small></span>
                <span className="chg">Change</span>
              </button>
              <button className="ak-send pa-cta ph-amberbtn" onClick={send} disabled={busy || !ready}>{busy ? 'Sending…' : 'Send my dua'}{!busy && Arr}</button>
            </>
          )}
        </div>

        {sheet && (
          <>
            <div className="pa-dim" onClick={() => { setSheet(false); setSearching(false); }} />
            <div className="pa-sheet" role="dialog" aria-label="Who should see it?">
              <div className="pa-grab" />
              <h3>Who should see it?</h3>
              <p className="pa-qs">They’ll make dua for you before their iftar.</p>
              {places.map((p) => (
                <button key={p.kind + (p.value || '')} className={'pa-srow' + (same(p, picked) ? ' on' : '')} aria-pressed={same(p, picked)}
                  onClick={() => { setWhere(p); setSheet(false); setSearching(false); }}>
                  <span className="pa-sic">{svg(PIC[p.kind])}</span>
                  <span className="t">{p.label}<small>{p.sub}{p.kind !== 'world' && p.kind !== 'circle' ? ` · ${p.when.toLowerCase()}` : ''}</small></span>
                  <span className="pa-radio" />
                </button>
              ))}
              {!searching ? (
                <button className="pa-srow" onClick={() => setSearching(true)}>
                  <span className="pa-sic">{svg(PIC.search)}</span>
                  <span className="t">Somewhere else<small>Any city, country or region</small></span>
                </button>
              ) : (
                <div className="pa-search">
                  <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a city, country or region" aria-label="Search places" />
                  {hits.map((h) => (
                    <button key={h[0] + h[1]} className="pa-srow" onClick={() => { choose(h); setSheet(false); }}>
                      <span className="pa-sic">{svg(PIC[h[0]])}</span>
                      <span className="t">{h[1]}<small>{h[0] === 'city' ? `City · ${h[2]}` : h[0] === 'country' ? 'Country' : 'Region'}</small></span>
                    </button>
                  ))}
                  {query.trim() && !hits.length && <p className="pa-hint">No match yet. Try a country or a big city.</p>}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  const chip = (on, key, label, onClick, icon) => (
    <button key={key} className={'ak-chip' + (on ? ' on' : '')} onClick={onClick} aria-pressed={on}>{icon && svg(IC[icon])}{label}</button>
  );
  // Step numbers: guided is who, need, dua, where; own words is dua, topic, where.
  const N = own ? { dua: 1, need: 2, where: 3 } : { who: 1, need: 2, dua: 3, where: 4 };

  const needBlock = (
    <div className="ak-block">
      <p className="ak-step"><i>{N.need}</i>{own ? 'What is it about?' : ASK[who]}</p>
      <div className="ak-chips">{needs.map((n) => chip(n[0] === needRow[0], n[0], n[1], () => { setNeed(n[0]); setVariant(0); setEdited(false); }, n[0]))}</div>
    </div>
  );
  const duaBlock = (
    <div className="ak-block">
      <p className="ak-step"><i>{N.dua}</i>Your dua <small>{own ? 'Name someone or leave it out. Any language.' : edited ? 'Edited by you.' : 'We wrote it for you. Change any word.'}</small></p>
      <Card className="ak-write">
        <textarea ref={box} value={text} rows={3} maxLength={180} aria-label="Your dua"
          placeholder={own ? 'Ya Allah, … (write in any language)' : 'Ya Allah, …'}
          onChange={(e) => { setText(e.target.value.slice(0, 180)); setEdited(true); }} />
        <div className="ak-tools">
          {!own && <button className="ak-tool" onClick={() => { setEdited(false); setVariant(variant + 1); }}>{svg('<path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/>')}Another wording</button>}
          <button className={'ak-tool' + (listening ? ' rec' : '')} onClick={speak}>{svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>')}{listening ? 'Listening… tap to stop' : 'Say it instead'}</button>
          <span className="ak-count">{text.length} / 180</span>
        </div>
      </Card>
      <p className={'ak-check' + (bad ? ' bad' : '')}>
        {bad ? '✕ Please take out numbers, links or social handles. They could identify someone.'
          : v.length < 12 ? (own ? 'Write a few words from the heart.' : 'Write a little more, or pick from the choices above.')
          : '✓ Safe to send. First names are fine; no numbers, links or handles.'}
      </p>
    </div>
  );

  // Full screen above everything: the page container animates with a transform, which would trap position: fixed.
  if (phone) return createPortal(renderPhone(), document.body);

  // Desktop: after sending, a calm confirmation in place of the form; the person chooses where to go next.
  if (sent) {
    const nextIn = nextIftar(() => true, now);
    return (
      <div className="ak-sent" data-tour="sent">
        <span className="phh-seal" aria-hidden="true">Āmīn</span>
        <h2>Your dua is on its way</h2>
        <p>{sent.circle ? 'Your circle will see it before their iftar.' : `The next iftar is ${inWords(nextIn) || 'soon'}. Each person who prays for it will show in My duas.`}</p>
        <div className="pa-quote">“{sent.text}”<small>{sent.to} · {sent.cat}</small></div>
        <div className="ak-sent-btns">
          <button className="pa-cta ph-amberbtn" onClick={() => onSent(sent.id)}>See my dua</button>
          {onPray && <button className="pa-ghost" onClick={onPray}>Pray for someone</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="ak">
      <section className="ak-left">
        <p className="eyebrow">Ask for a dua</p>
        <h1>What’s on your heart?</h1>
        <div className={'ak-mode' + (own ? ' own' : '')} role="tablist">
          <span className="ak-lens" aria-hidden="true" />
          <button role="tab" aria-selected={!own} className={own ? '' : 'on'} onClick={() => switchMode('guided')}><b>Help me write</b><small>Pick a few things, we word it</small></button>
          <button role="tab" aria-selected={own} className={own ? 'on' : ''} onClick={() => switchMode('own')}><b>In my own words</b><small>Write or say it yourself</small></button>
        </div>

        {!own && (
          <div className="ak-block">
            <p className="ak-step"><i>{N.who}</i>Who is it for?</p>
            <div className="ak-chips">{WHO.map((w) => chip(w[0] === who, w[0], w[1], () => { setWho(w[0]); setVariant(0); setEdited(false); }))}</div>
            {whoOf(who)[4] && (
              <div className="ak-name">
                <input value={name} maxLength={24} placeholder={NAME_PH[whoOf(who)[3]] || 'Their first name'} aria-label="First name (optional)"
                  onChange={(e) => { setName(e.target.value); setEdited(false); }} />
                <small>Optional. Leave it out to keep it private.</small>
              </div>
            )}
          </div>
        )}
        {own ? <>{duaBlock}{needBlock}</> : <>{needBlock}{duaBlock}</>}
      </section>

      <section className="ak-right">
        <Card className="ak-pad">
          <p className="ak-step" style={{ margin: 0 }}><i>{N.where}</i>Where should it go?</p>
          <div className="ak-places">
            {places.map((p) => (
              <button key={p.kind + (p.value || '')} className={'ak-place' + (same(p, picked) ? ' on' : '')} onClick={() => { setWhere(p); setSearching(false); }} aria-pressed={same(p, picked)}>
                <span className="ak-ic">{svg(PIC[p.kind])}</span>
                <span><b>{p.label}</b><small>{p.sub}</small></span>
                <span className="ak-when">{p.when}</span><span className="ak-tick" />
              </button>
            ))}
            <button className="ak-place" onClick={() => setSearching(!searching)} aria-expanded={searching}>
              <span className="ak-ic">{svg(PIC.search)}</span>
              <span><b>Somewhere else</b><small>Any city, country or region</small></span>
            </button>
          </div>
          {searching && (
            <div className="ak-search">
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a city, country or region…" aria-label="Search places" />
              <div className="ak-chips" style={{ marginTop: 8 }}>
                {hits.map((h) => <button key={h[0] + h[1]} className="ak-chip" onClick={() => choose(h)}>{h[1]}{h[2] && <span className="ak-dim"> · {h[2]}</span>}</button>)}
                {query.trim() && !hits.length && <span className="ak-dim">No match yet. Try a country or a big city.</span>}
              </div>
            </div>
          )}
        </Card>

        <Card className="ak-pad">
          <p className="eyebrow">How they will see it</p>
          <div className="ak-note">
            <div className="ak-note-stamp" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{STAMP[needRow[2]] || STAMP.other}</svg>
              <span>{needRow[1]}</span>
            </div>
            <div className="ak-note-head">
              <b>{picked.kind === 'circle' ? `Your circle · ${picked.label}` : loc.country ? `Someone in ${loc.country}` : 'A fellow Muslim'}</b>
              <span>{picked.kind === 'circle' ? 'Private circle' : `Travelling to ${toLabel}`}</span>
            </div>
            <div className="ak-note-rule" />
            <blockquote className={v.length > 9 ? '' : 'empty'}>{v.length > 9 ? `“${v}”` : 'Your words will appear here'}</blockquote>
            <div className="ak-note-rule" />
            <div className="ak-from">Anonymous · carried at their iftar</div>
          </div>
        </Card>

        {err && <p className="error">{err}</p>}
        <button className="ak-send" onClick={send} disabled={busy || !ready}>
          <span><b>{busy ? 'Sending…' : 'Send my dua'}</b><small>{picked.kind === 'circle' ? 'Only your circle will see it' : `To ${toLabel} · publicly anonymous`}</small></span>
          <span className="ak-go">{svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span>
        </button>
      </section>
    </div>
  );
}
