import { useLayoutEffect, useRef, useState } from 'react';

// Eight-point star lattice (two squares, a ring inside, joined by fine lines), as in Deen's StarPattern.
function starPoly(cx, cy, R) {
  const pts = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * 22.5 - 90) * Math.PI / 180;
    const r = k % 2 === 0 ? R : R * 0.7654;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(' ')}"/>`;
}
export function starTile(s = 64) {
  const d = s * 0.84, R = d / 2, c = d * 0.17;
  const at = [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]];
  let g = '';
  for (const [x, y] of at) {
    g += starPoly(x, y, R) + `<circle cx="${x}" cy="${y}" r="${c}"/>`;
    g += `<path d="M${x + d * 0.36} ${y}H${x + s - d * 0.36}" opacity=".7"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><g fill="none" stroke="#000" stroke-width="1">${g}</g></svg>`;
}
const noise = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -.25"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export function installOrnament() {
  const r = document.documentElement.style;
  r.setProperty('--star', uri(starTile(64)));
  r.setProperty('--star-sm', uri(starTile(46)));
  r.setProperty('--grain', uri(noise));
}

// A Persian pointed (four-centred) arch from (x,y) with width w, springing at height s below the apex.
export function archPath(x, y, w, h, s) {
  const k = s;
  return `M${x} ${y + h} L${x} ${y + k} C${x} ${y + k * 0.42} ${x + w * 0.3} ${y + k * 0.16} ${x + w / 2} ${y}`
    + ` C${x + w * 0.7} ${y + k * 0.16} ${x + w} ${y + k * 0.42} ${x + w} ${y + k} L${x + w} ${y + h} Z`;
}

export function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, size];
}

// A pishtaq: a raised panel with a deep pointed-arch recess. Whatever sits inside looks through a window at dusk.
export function ArchWindow({ children, width }) {
  const W = width, H = Math.round(width * 1.18);
  const inset = 18, s = W * 0.42;
  const ix = inset, iy = inset + 4, iw = W - inset * 2, ih = H - inset - iy;
  return (
    <div className="arch-window" style={{ width: W, height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id="aw-panel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--card-top)" /><stop offset="1" stopColor="var(--card)" />
          </linearGradient>
          <linearGradient id="aw-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sky-top)" /><stop offset=".62" stopColor="var(--sky-mid)" /><stop offset="1" stopColor="var(--sky-low)" />
          </linearGradient>
          <linearGradient id="aw-depth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset=".18" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="aw-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset=".08" stopColor="#000" stopOpacity="0" />
            <stop offset=".92" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" />
          </linearGradient>
          <clipPath id="aw-open"><path d={archPath(ix, iy, iw, ih, s)} /></clipPath>
          <radialGradient id="aw-glow" cx="50%" cy="100%" r="70%">
            <stop offset="0" className="aw-horizon-stop" stopOpacity="1" /><stop offset=".55" className="aw-horizon-stop" stopOpacity=".25" /><stop offset="1" className="aw-horizon-stop" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aw-fade" cx="50%" cy="0%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".55" stopColor="#fff" stopOpacity=".45" /><stop offset="1" stopColor="#fff" stopOpacity=".08" />
          </radialGradient>
          <mask id="aw-mask"><rect width={W} height={H} fill="url(#aw-fade)" /></mask>
          <pattern id="aw-star" width="46" height="46" patternUnits="userSpaceOnUse">
            <image href={`data:image/svg+xml,${encodeURIComponent(starTile(46).replace('#000', '#b08850'))}`} width="46" height="46" />
          </pattern>
        </defs>
        {/* Panel */}
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="26" fill="url(#aw-panel)" />
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="26" fill="url(#aw-star)" className="aw-star" mask="url(#aw-mask)" />
        <rect x="6" y="6" width={W - 12} height={H - 12} rx="21" fill="none" className="engrave" />
        {/* Stepped frames of the arch, each a little deeper */}
        <path d={archPath(ix - 9, iy - 9, iw + 18, ih + 9, s + 9)} fill="none" className="engrave" />
        <path d={archPath(ix - 4, iy - 4, iw + 8, ih + 4, s + 4)} className="aw-step" />
        {/* The opening: dusk sky, depth shading */}
        <path d={archPath(ix, iy, iw, ih, s)} fill="url(#aw-sky)" />
        <g clipPath="url(#aw-open)">
          <rect x={ix} y={iy} width={iw} height={ih} fill="url(#aw-glow)" />
          <rect x={ix} y={iy} width={iw} height={ih} fill="url(#aw-depth)" />
          <rect x={ix} y={iy} width={iw} height={ih} fill="url(#aw-side)" />
        </g>
        <path d={archPath(ix, iy, iw, ih, s)} fill="none" className="aw-lip" />
      </svg>
      <div className="arch-content" style={{ top: iy + s * 0.32, left: ix, width: iw, bottom: 4 }}>{children}</div>
    </div>
  );
}

// A raised card whose engraved inner frame rises into a pointed arch, like a mihrab niche.
export function Niche({ children, className = '', crown = 64, ...rest }) {
  const [ref, { w, h }] = useSize();
  const ready = w > 0 && h > 0;
  const c = Math.min(crown, w * 0.2);
  return (
    <div ref={ref} className={'surface niche ' + className} style={{ '--crown': `${c}px` }} {...rest}>
      <span className="s-grain" aria-hidden="true" />
      {ready && (
        <svg className="niche-art" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path d={archPath(10, 10, w - 20, h - 20, c)} fill="none" className="engrave" />
          <path d={archPath(15, 15, w - 30, h - 30, c - 2)} fill="none" className="engrave faint" />
        </svg>
      )}
      <div className="niche-body">{children}</div>
    </div>
  );
}

// Deen's Surface: lit from above, grain, a light top edge fading down the sides, bevel, deep shadow.
// `ornament` adds the star lattice in the top-right corner and the engraved inner frame.
export function Card({ ornament = false, as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag className={`surface${ornament ? ' ornament' : ''} ${className}`} {...rest}>
      <span className="s-grain" aria-hidden="true" />
      {ornament && <span className="s-star" aria-hidden="true" />}
      {ornament && <span className="s-frame" aria-hidden="true" />}
      <div className="s-body">{children}</div>
    </Tag>
  );
}
