import { useEffect, useRef } from 'react';

// A split-flap iftar board. Like a real Solari board, a city is printed whole on one flap
// and only the time digits flip one by one. Rows: { key, city, country, time: 'HHMM', status, kind: 'now'|'soon'|'' }.

const FILLER = ['MAKKAH', 'CAIRO', 'ISTANBUL', 'JAKARTA', 'MADINAH', 'DUBAI', 'KUALA LUMPUR', 'AMMAN', 'RIYADH', 'LAHORE'];
const DIG = '0123456789';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function createBoard(root, rowCount) {
  let ac = null, soundOn = false, last = 0;
  function clack() {
    if (!soundOn || !ac) return; const t = performance.now(); if (t - last < 28) return; last = t;
    const n = Math.floor(ac.sampleRate * .018), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 900; f.Q.value = 1.2;
    const g = ac.createGain(); g.gain.value = .22; s.connect(f).connect(g).connect(ac.destination); s.start();
  }
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

  function Flap(cls) {
    const el = document.createElement('div'); el.className = 'flap ' + cls; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="hf t"><div></div></div><div class="hf b"><div></div></div>';
    el._face = null; el._queue = []; el._busy = false; return el;
  }
  function show(el, face) { el.querySelector('.hf.t > div').innerHTML = face; el.querySelector('.hf.b > div').innerHTML = face; el._face = face; }
  function step(el) {
    const face = el._queue.shift(); if (face === undefined) { el._busy = false; return; }
    el._busy = true; const old = el._face ?? '';
    el.querySelector('.hf.t > div').innerHTML = face;
    const fold = document.createElement('div'); fold.className = 'hf t fold'; fold.innerHTML = `<div>${old}</div>`;
    const unfold = document.createElement('div'); unfold.className = 'hf b unfold'; unfold.innerHTML = `<div>${face}</div>`;
    el.append(fold, unfold); clack();
    later(() => { el.querySelector('.hf.b > div').innerHTML = face; el._face = face; fold.remove(); unfold.remove(); step(el); }, 190);
  }
  function flipTo(el, face, through = []) {
    if (el._face === null) { show(el, ''); el._face = ''; }               // first paint: every flap starts blank and turns over
    if (el._face === face && !el._queue.length) return;
    el._queue = [...through, face]; if (!el._busy) step(el);
  }
  function digits(from, to) { const a = []; let i = DIG.indexOf(from); if (i < 0) { const k = DIG.indexOf(to); return k > 0 ? [...DIG.slice(Math.max(0, k - 3), k)] : a; } while (DIG[i] !== to && a.length < 10) { i = (i + 1) % 10; a.push(DIG[i]); } a.pop(); return a; }
  function setDigits(arr, str) { [...str].forEach((ch, i) => { const el = arr[i]; if (el._face !== ch) later(() => flipTo(el, ch, digits(el._face, ch)), 40 * i); }); }

  function buildRow(parent) {
    const city = Flap('w-city'), st = Flap('w-status'), tm = document.createElement('div'); tm.className = 'time';
    const d = [Flap('digit'), Flap('digit'), Flap('digit'), Flap('digit')];
    const colon = document.createElement('span'); colon.className = 'colon'; colon.textContent = ':';
    tm.append(d[0], d[1], colon, d[2], d[3]);
    parent.append(city, tm, st); return { city, d, st };
  }

  root.innerHTML = `
    <div class="board-head">
      <div class="board-name"><span class="en">IFTAR</span><span class="ar" lang="ar">الإفطار</span></div>
      <div class="board-clock" aria-hidden="true"></div>
    </div>
    <div class="cols" aria-hidden="true"><span>CITY</span><span>IFTAR TIME</span><span>STATUS</span></div>
    <div class="rows"></div>
    <div class="brow my-row"></div>
    <div class="board-foot">
      <span><i class="lg-now"></i>Breaking fast now</span>
      <span><i class="lg-soon"></i>Coming up</span>
      <button type="button" class="sound">Turn on board sound</button>
    </div>`;
  const rowsEl = root.querySelector('.rows'), rows = [];
  for (let i = 0; i < rowCount; i++) { const r = document.createElement('div'); r.className = 'brow'; r.setAttribute('role', 'row'); rowsEl.append(r); rows.push(buildRow(r)); }
  const you = buildRow(root.querySelector(".brow.my-row"));
  const clockEl = root.querySelector('.board-clock'); const cd = [Flap('digit'), Flap('digit'), Flap('digit'), Flap('digit')];
  const cc = document.createElement('span'); cc.className = 'colon'; cc.textContent = ':'; clockEl.append(cd[0], cd[1], cc, cd[2], cd[3]);
  const soundBtn = root.querySelector('.sound');
  soundBtn.onclick = () => {
    soundOn = !soundOn; if (soundOn && !ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    soundBtn.textContent = soundOn ? 'Turn off board sound' : 'Turn on board sound';
  };

  function setRow(r, row, isYou, delay) {
    const face = row ? `${isYou ? '<span class="you-tag">YOU</span>' : ''}${esc(row.city.toUpperCase())}<small>${esc((row.country || '').toUpperCase())}</small>` : '&nbsp;';
    const filler = FILLER[Math.floor(Math.random() * FILLER.length)];
    const first = r.city._face === null;
    later(() => {
      flipTo(r.city, face, first ? [filler] : r.city._face && r.city._face !== face ? [filler] : []);
      setDigits(r.d, row ? row.time : '    ');
      const st = row ? row.status : '&nbsp;';
      flipTo(r.st, st, r.st._face && r.st._face !== st ? [''] : []);
      r.st.className = 'flap w-status ' + (row?.kind || '');
      r.city.parentElement.setAttribute('aria-label', row ? `${row.city}, ${row.country}. Iftar ${row.time.slice(0, 2)}:${row.time.slice(2)}. ${row.label || row.status}` : '');
    }, delay);
  }

  return {
    update({ list, mine, clock }) {
      setDigits(cd, clock);
      const firstPaint = you.city._face === null;
      for (let i = 0; i < rowCount; i++) setRow(rows[i], list[i], false, (firstPaint ? 250 : 0) + i * (firstPaint ? 140 : 90));
      setRow(you, mine, true, firstPaint ? 250 + rowCount * 140 : 0);
    },
    destroy() { timers.forEach(clearTimeout); timers.clear(); },
  };
}

export default function IftarBoard({ list, mine, clock, rows = 6 }) {
  const ref = useRef(null);
  const board = useRef(null);
  useEffect(() => {
    board.current = createBoard(ref.current, rows);
    return () => board.current?.destroy();
  }, [rows]);
  const key = JSON.stringify([list.map((r) => [r.key, r.status, r.time]), mine?.status, mine?.time, clock]);
  useEffect(() => { board.current?.update({ list, mine, clock }); }, [key]);
  return <div ref={ref} className="board" role="table" aria-label="Iftar board: cities breaking their fast" />;
}
