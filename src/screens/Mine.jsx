import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { catLabel, useNow, useIsPhone } from '../ui.jsx';
import { short } from '../geo.js';
import { nextStop } from '../cities.js';
import { STAMP } from '../stamps.jsx';
import { DuaWords } from '../DuaCard.jsx';
import { duaOfText } from '../duaWriter.js';
import { EmptyDuaIllus, TwilightHorizonIllus } from '../illustrations.jsx';
import '../mine.css';

function ago(iso) {
  const m = (Date.now() - new Date(iso)) / 60e3;
  if (m < 60) return `${Math.max(1, Math.round(m))} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}
const day = (iso) => new Date(iso).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
const span = (min) => (min >= 60 ? `in ${Math.floor(min / 60)} h ${min % 60} min` : `in ${min} min`);
const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`;

function sentTo(d) {
  if (d.circle_name) return `Sent to your circle · ${d.circle_name}`;
  if (!d.reach_kind || d.reach_kind === 'world') return 'Sent to the whole world';
  return `Sent to ${short(d.reach_value)}`;
}

function Open({ d, onBack }) {
  const now = useNow(30000);
  const stop = useMemo(() => nextStop(now), [now]);
  const c = d.carries;
  const n = c.length;
  const countries = new Set(c.map((x) => x.country).filter(Boolean)).size;
  const newest = [...c].reverse();
  const shown = useIsPhone() ? 3 : 5;

  return (
    <div className="my-open">
      <button className="my-back" onClick={onBack}>‹ My duas</button>
      <div className="my-note">
        <div className="my-stamp">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{STAMP[d.category] || STAMP.other}</svg>
          <span>{catLabel(d.category)}</span>
        </div>
        <div className="my-from"><b>Your dua</b>Asked {day(d.created_at)} · {sentTo(d)}</div>
        <div className="my-rule" />
        <DuaWords className="my-words" text={d.text} />
      </div>

      {n > 0 ? (<>
        <div className="my-prayed" data-tour="prayed">
        <div className="my-count"><b>{n}</b><span>{n === 1 ? 'person has' : 'people have'} prayed for you
          <small>{countries > 0 ? `In ${countries} ${countries === 1 ? 'country' : 'countries'}, at their iftar. ` : ''}Each seal is one person.</small></span></div>
        <div className="my-seals">
          {c.map((x, k) => (
            <div key={k} className={`my-seal ${k === n - 1 ? 'my-new' : ''}`} style={{ '--r': `${(k * 37 % 15) - 7}deg` }}>
              <div><span className="my-seal-star" aria-hidden="true">✦</span><b>Āmīn</b><small>{x.country ? short(x.country) : 'Someone'}</small></div>
            </div>
          ))}
        </div>
        </div>
      </>) : (
        <div className="my-wait-card">
          <TwilightHorizonIllus size={96} />
          <div className="my-count"><span>Waiting for its first sunset
            <small>No one has prayed for it yet — it will reach people as Maghrib arrives where they are.</small></span></div>
        </div>
      )}

      {d.hidden
        ? <p className="my-waiting">It was hidden after reports, so others can no longer see it.</p>
        : stop && <div className="my-waiting"><i />More people will see it at their iftar. Next: {stop.name} {span(stop.minsToNext)}.</div>}

      {n > 0 && (
        <div className="my-who">
          <div className="my-lbl my-latest">Latest</div>
          <ul>{newest.slice(0, shown).map((x, k) => (
            <li key={k}><div className="my-sealmini">✓</div><span>Someone in {x.country ? short(x.country) : 'the world'}</span>
              <small>{x.moment === 'night' ? 'in the night' : x.moment === 'iftar' ? 'at their iftar' : 'prayed'} · {ago(x.created_at)}</small></li>
          ))}</ul>
          {n > shown && <div className="my-more">and {n - shown} more</div>}
        </div>
      )}
    </div>
  );
}

export default function Mine({ say, openId, setOpenId, onShare }) {
  const [duas, setDuas] = useState(null);
  useEffect(() => { api.mine().then(setDuas).catch((e) => say(e.message)); }, [say]);

  const wide = typeof window !== 'undefined' && window.matchMedia('(min-width: 1100px)').matches;
  const cur = duas?.find((x) => x.id === openId) || (wide ? duas?.[0] : null);

  return (
    <div className={`my ${openId ? 'my-reading' : ''}`}>
      <div className="my-head">
        <div><div className="eyebrow">Follow your duas</div><h1>My duas</h1></div>
        <button className="my-gold" onClick={onShare}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>Ask for a new dua</button>
      </div>

      {duas && duas.length === 0 && (
        <div className="my-empty">
          <EmptyDuaIllus size={156} />
          <h2>You haven’t asked for a dua yet.</h2>
          <p>Pick an authentic dua. Muslims around the world will pray for you at their iftar.</p>
          <button className="my-gold my-empty-cta" onClick={onShare}>Ask for your first dua</button>
        </div>
      )}

      {duas && duas.length > 0 && (
        <div className="my-grid">
          <div className="my-list">
            <div className="my-lbl">Your duas</div>
            {duas.map((x) => (
              <button key={x.id} className={`my-item ${cur?.id === x.id ? 'my-on' : ''}`} onClick={() => { setOpenId(x.id); window.scrollTo(0, 0); }}>
                <span className="my-top">{catLabel(x.category)} · {ago(x.created_at)}{duaOfText(x.text) && <><b className="my-src">{duaOfText(x.text).kind === 'quran' ? 'Quran' : 'Hadith'}</b></>}</span>
                <span className="my-w">“{x.text}”</span>
                <span className="my-foot">
                  {x.carries.length > 0
                    ? <><span className="my-dots">{x.carries.slice(0, 5).map((_, k) => <i key={k} />)}</span>{people(x.carries.length)} prayed</>
                    : 'Waiting for its first sunset'}
                </span>
              </button>
            ))}
          </div>
          {cur && <Open d={cur} onBack={() => { setOpenId(null); window.scrollTo(0, 0); }} />}
        </div>
      )}
    </div>
  );
}
