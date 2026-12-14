import { useState } from 'react';
import { duaOfText } from './duaWriter.js';

// Where a dua's words come from, behind a small button, for the few duas that need it.
function Context({ dua }) {
  const [open, setOpen] = useState(false);
  if (!dua.context) return null;
  return (
    <>
      <button type="button" className={'dc-ctx-btn' + (open ? ' on' : '')} aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
        Context
      </button>
      {open && <span className="dc-ctx">{dua.context}</span>}
    </>
  );
}

// One authentic dua: the Arabic, the English meaning, and where it comes from.
// Used when asking (with "Next dua" when a need has more than one) and wherever a library dua is read.
export default function DuaCard({ dua, intent, count, index, onNext, compact = false }) {
  if (!dua) return null;
  const quran = dua.kind === 'quran';
  return (
    <div className={'dc' + (compact ? ' dc-compact' : '')}>
      {intent && <p className="dc-for">{intent}</p>}
      <p className="dc-ar" dir="rtl" lang="ar">{dua.arabic}</p>
      {!compact && dua.translit && <p className="dc-tr">{dua.translit}</p>}
      <p className="dc-en">“{dua.english}”</p>
      <div className="dc-src">
        <span className={'dc-badge ' + (quran ? 'q' : 'h')}>{quran ? 'Quran' : 'Hadith'}</span>
        <span className="dc-ref">
          {quran ? dua.short : dua.short}
          {!quran && <small>Hisn al-Muslim{dua.chapter ? ` · ${dua.chapter}` : ''}</small>}
          {quran && dua.by && <small>The dua of {dua.by}</small>}
        </span>
        <Context dua={dua} />
      </div>
      {onNext && count > 1 && (
        <button type="button" className="dc-next" onClick={onNext} aria-label={`Next dua, ${(index % count) + 1} of ${count}`}>
          Next dua <span>{(index % count) + 1} of {count}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      )}
    </div>
  );
}

// A stored dua's words: the Arabic and its source when it is a library dua, plain text otherwise.
export function DuaWords({ text, className }) {
  const d = duaOfText(text);
  if (!d) return <div className={className}>“{text}”</div>;
  return (
    <div className={className + ' dw'}>
      <p className="dw-ar" dir="rtl" lang="ar">{d.arabic}</p>
      <p className="dw-en">“{d.english}”</p>
      <p className="dw-ref"><span className={'dc-badge ' + (d.kind === 'quran' ? 'q' : 'h')}>{d.kind === 'quran' ? 'Quran' : 'Hadith'}</span>{d.short}<Context dua={d} /></p>
    </div>
  );
}
