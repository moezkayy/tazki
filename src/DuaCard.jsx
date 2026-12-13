import { duaOfText } from './duaWriter.js';

// One authentic dua: the Arabic, the English meaning, and where it comes from.
// Used when asking (with "Another dua") and wherever a library dua is read.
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
      </div>
      {onNext && count > 1 && (
        <button type="button" className="dc-next" onClick={onNext}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" /></svg>
          Another dua <span>{(index % count) + 1} of {count}</span>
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
      <p className="dw-ref"><span className={'dc-badge ' + (d.kind === 'quran' ? 'q' : 'h')}>{d.kind === 'quran' ? 'Quran' : 'Hadith'}</span>{d.short}</p>
    </div>
  );
}
