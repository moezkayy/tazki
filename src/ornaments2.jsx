import { useEffect, useRef, useState } from 'react';
import { geoEqualEarth, geoPath, geoInterpolate } from 'd3-geo';
import { land } from './geo.js';

const f = (n) => n.toFixed(2);

// 8-point star (two overlapping squares) as one outline
function star8(cx, cy, R, inner = 0.7654) {
  const pts = [];
  for (let k = 0; k < 16; k++) { const a = (k * 22.5 - 90) * Math.PI / 180, r = k % 2 ? R * inner : R; pts.push(`${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`); }
  return `M${pts.join('L')}Z`;
}

// ---------- Rosette: 16 petals around an 8-point star ----------
export function Rosette({ size = 120, className = '' }) {
  const c = 60, petals = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * 22.5) * Math.PI / 180, a1 = a - .17, a2 = a + .17;
    const p = (r, ang) => `${f(c + r * Math.cos(ang))},${f(c + r * Math.sin(ang))}`;
    petals.push(`M${p(22, a)} Q${p(40, a1)} ${p(52, a)} Q${p(40, a2)} ${p(22, a)}`);
  }
  return (
    <svg className={'orn ' + className} viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
      <circle cx={c} cy={c} r="56" className="orn-line faint" />
      <circle cx={c} cy={c} r="52" className="orn-line" />
      <path d={petals.join(' ')} className="orn-line" />
      <path d={star8(c, c, 22)} className="orn-line" />
      <path d={star8(c, c, 14)} className="orn-fill" />
      <circle cx={c} cy={c} r="4" className="orn-dot" />
    </svg>
  );
}

// ---------- Girih tile: 8-point stars and crosses, seamless ----------
export const girihTile = (stroke = '#C9AD82', s = 60) => {
  const R = s * .3, parts = [];
  for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]]) parts.push(star8(x, y, R));
  // connecting bands between stars
  parts.push(`M${f(R * .76)},0 H${f(s - R * .76)} M0,${f(R * .76)} V${f(s - R * .76)} M${f(s)},${f(R * .76)} V${f(s - R * .76)} M${f(R * .76)},${f(s)} H${f(s - R * .76)}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><path d="${parts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="1"/></svg>`;
};

// ---------- Crest: a carved ogee arch that grows out of the board's top edge ----------
export function Crest({ className = '' }) {
  // outline from the left foot, up to the point, down to the right foot; feet run flat into the board edge
  const arch = (i) => `M${f(i * 2)},80 C${f(70 + i)},80 ${f(104 + i * .6)},${f(66 + i * .2)} ${f(124 + i * .3)},${f(44 + i * .4)} `
    + `C${f(138 + i * .1)},${f(30 + i * .6)} ${f(145)},${f(16 + i)} 150,${f(4 + i * 1.7)} `
    + `C${f(155)},${f(16 + i)} ${f(162 - i * .1)},${f(30 + i * .6)} ${f(176 - i * .3)},${f(44 + i * .4)} `
    + `C${f(196 - i * .6)},${f(66 + i * .2)} ${f(230 - i)},80 ${f(300 - i * 2)},80`;
  const curl = (x, d) => `M${f(x)},78 c${f(d * 8)},-1 ${f(d * 13)},-7 ${f(d * 10)},-12 c${f(d * -2)},-4 ${f(d * -8)},-3 ${f(d * -7)},1 c${f(d * 1)},3 ${f(d * 5)},3 ${f(d * 5)},0`;
  return (
    <svg className={'crest2 ' + className} viewBox="0 0 300 80" aria-hidden="true">
      <defs>
        <linearGradient id="crest-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#221d18" /><stop offset="1" stopColor="#181512" /></linearGradient>
        <pattern id="crest-lat" width="11" height="11" patternUnits="userSpaceOnUse"><path d={star8(5.5, 5.5, 4.9)} fill="none" stroke="currentColor" strokeWidth=".6" /></pattern>
        <clipPath id="crest-in"><path d={arch(12) + ' Z'} /></clipPath>
      </defs>
      <path d={arch(0) + ' Z'} fill="url(#crest-g)" />
      <rect width="300" height="80" fill="url(#crest-lat)" clipPath="url(#crest-in)" className="crest-pat" />
      <path d={arch(0)} className="crest-edge" />
      <path d={arch(6)} className="crest-edge thin" />
      <path d={arch(12)} className="crest-edge thin" />
      <circle cx="150" cy="56" r="12.5" fill="#1b1714" />
      <path d={star8(150, 56, 11)} className="crest-edge" />
      <path d={star8(150, 56, 6.5)} className="crest-fillg" />
      <circle cx="150" cy="56" r="2.6" className="crest-gem" />
      <path d={curl(96, 1) + ' ' + curl(204, -1)} className="crest-edge thin" />
      <path d="M150,4 V-3 M147.2,-5 a2.8,2.8 0 1 0 5.6,0" className="crest-edge" />
    </svg>
  );
}

// ---------- Dotted world map with a dua's path following the sunset ----------
export function DotMap({ from, to, className = '' }) {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current?.parentElement; if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const cv = ref.current; if (!cv || !w) return undefined;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = w, H = Math.round(W * 0.5);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const proj = geoEqualEarth().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' });
    // land mask drawn with the same projection, then sampled on a grid
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const mx = m.getContext('2d', { willReadFrequently: true });
    mx.fillStyle = '#fff'; mx.beginPath(); geoPath(proj, mx)(land); mx.fill();
    const data = mx.getImageData(0, 0, W, H).data;
    const step = Math.max(4.2, W / 150), dots = [];
    for (let y = step / 2; y < H; y += step) for (let x = step / 2; x < W; x += step) {
      if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120) dots.push([x, y]);
    }
    const a = proj(from), b = proj(to);
    const it = geoInterpolate(from, to), arc = [];
    const span = a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 100, lift = Math.min(H * .2, span * .32);
    for (let k = 0; k <= 60; k++) { const q = proj(it(k / 60)); if (q) arc.push([q[0], q[1] - Math.sin(Math.PI * k / 60) * lift]); }
    const cs = getComputedStyle(cv);
    const gold = cs.getPropertyValue('--map-dot').trim() || '#C9AD82', glow = cs.getPropertyValue('--map-glow').trim() || '#F3E2C6';
    let raf, t0 = performance.now();
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, W, H);
      for (const [x, y] of dots) {
        const d = a ? Math.hypot(x - a[0], y - a[1]) : 999, e = b ? Math.hypot(x - b[0], y - b[1]) : 999;
        const near = Math.max(0, 1 - Math.min(d, e) / 90);
        ctx.globalAlpha = .36 + near * .5; ctx.fillStyle = gold;
        ctx.beginPath(); ctx.arc(x, y, 1.15 + near * .5, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // the path, dashed and travelling
      ctx.save(); ctx.setLineDash([3, 5]); ctx.lineDashOffset = -((t - t0) / 60) % 16;
      ctx.strokeStyle = glow; ctx.lineWidth = 1.4; ctx.shadowColor = glow; ctx.shadowBlur = 8;
      ctx.beginPath(); arc.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
      for (const [p, r] of [[a, 7], [b, 5]]) {
        if (!p) continue;
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 4);
        g.addColorStop(0, 'rgba(255,240,215,.95)'); g.addColorStop(.3, 'rgba(240,210,165,.55)'); g.addColorStop(1, 'rgba(240,210,165,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r * 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFF4E2'; ctx.beginPath(); ctx.arc(p[0], p[1], r * .5, 0, 7); ctx.fill();
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [w, from[0], from[1], to[0], to[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className={'dotmap ' + className} aria-hidden="true" />;
}
