// The iftar arch window: a carved stone window onto one city's sky at sunset, drawn as an SVG string.
// d = minutes until that city's sunset (negative once it has set). Ported from public/mockup-arch-parts.html.
import { starTile } from './ornament.jsx';

const mix = (a, b, t) => '#' + [0,2,4].map(i => Math.round(parseInt(a.substr(i+1,2),16)*(1-t) + parseInt(b.substr(i+1,2),16)*t).toString(16).padStart(2,'0')).join('');
// ================== The window, built from parts (one 120 × 196 space) ==================
const OUTER = 'M16 174 V80 C16 54 30 40 46 30 C53 26 58 22 60 15 C62 22 67 26 74 30 C90 40 104 54 104 80 V174 Z';
const CURVE = 'M24 83 C24 60 36 48 50 39 C55.5 35.5 58.6 32 60 26 C61.4 32 64.5 35.5 70 39 C84 48 96 60 96 83';
const HZ = 152, SUNX = 80;
const LOBED = (() => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.style.position = 'absolute'; s.style.width = 0; s.style.height = 0;
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', CURVE); s.appendChild(p); document.body.appendChild(s);
  const L = p.getTotalLength(), N = 12; let d = 'M24 174 V83 ';
  for (let k = 1; k <= N; k++) { const a = p.getPointAtLength(L * (k-1) / N), b = p.getPointAtLength(L * k / N), r = Math.hypot(b.x-a.x, b.y-a.y) * .56;
    d += `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} `; }
  s.remove(); return d + 'V174 Z';
})();
const brass = a => `rgba(207,171,131,${a})`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const starImg16 = 'data:image/svg+xml,' + encodeURIComponent(starTile(16).replace('#000', '#cfab83'));
const rnd = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- Sky colours by minutes to sunset: zenith, middle, horizon, sun-glow, glow strength
const SK = [
  [120, '#3f5872', '#7f93a3', '#cdbb9c', '#ffe6b0', .22],
  [45,  '#3a4864', '#8a7f88', '#e3a96a', '#ffcf80', .45],
  [12,  '#2d3150', '#7a5068', '#e07a4a', '#ff9a50', .62],
  [0,   '#262a46', '#5f3f5c', '#c9583e', '#ff7a40', .55],
  [-10, '#1b1d36', '#463251', '#a5503f', '#e0703c', .36],
  [-25, '#11132a', '#272440', '#4f2f3d', '#8a4a3a', .14],
  [-50, '#07080f', '#0f1120', '#1b1828', '#1b1828', 0],
];
function skyC(d) {
  d = clamp(d, -50, 120);
  for (let i = 0; i < SK.length - 1; i++) { const A = SK[i], B = SK[i+1];
    if (d <= A[0] && d >= B[0]) { const t = (A[0] - d) / (A[0] - B[0]);
      return { zen: mix(A[1], B[1], t), mid: mix(A[2], B[2], t), hor: mix(A[3], B[3], t), glow: mix(A[4], B[4], t), a: A[5] + (B[5] - A[5]) * t }; } }
  const Z = SK.at(-1); return { zen: Z[1], mid: Z[2], hor: Z[3], glow: Z[4], a: Z[5] };
}

function defs(id, d) {
  const c = skyC(d);
  return `<defs>
    <clipPath id="cl${id}"><path d="${LOBED}"/></clipPath>
    <clipPath id="co${id}"><path d="${OUTER}"/></clipPath>
    <linearGradient id="sk${id}" gradientUnits="userSpaceOnUse" x1="0" y1="18" x2="0" y2="${HZ}"><stop offset="0" stop-color="${c.zen}"/><stop offset=".55" stop-color="${c.mid}"/><stop offset=".93" stop-color="${c.hor}"/></linearGradient>
    <radialGradient id="gl${id}" gradientUnits="userSpaceOnUse" cx="${SUNX}" cy="${HZ}" r="62" gradientTransform="translate(0 ${HZ}) scale(1 .42) translate(0 ${-HZ})"><stop offset="0" stop-color="${c.glow}" stop-opacity="${c.a}"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="hz${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.hor}" stop-opacity="0"/><stop offset="1" stop-color="${c.hor}" stop-opacity=".55"/></linearGradient>
    <linearGradient id="pool${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.hor}"/><stop offset="1" stop-color="${c.mid}"/></linearGradient>
    <radialGradient id="sun${id}"><stop offset="0" stop-color="#fff0c8"/><stop offset=".65" stop-color="${d < 12 ? '#ffb070' : '#fbd28e'}"/><stop offset="1" stop-color="${d < 12 ? '#f07a48' : '#f0a860'}"/></radialGradient>
    <linearGradient id="stn${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36312c"/><stop offset=".55" stop-color="#25211e"/><stop offset="1" stop-color="#171513"/></linearGradient>
    <linearGradient id="rv${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#090807"/><stop offset=".35" stop-color="#1a1714"/><stop offset=".8" stop-color="#3e372f"/><stop offset="1" stop-color="#574d41"/></linearGradient>
    <linearGradient id="rvTop${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset=".45" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="col${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14120f"/><stop offset=".28" stop-color="#4f463c"/><stop offset=".42" stop-color="#8a7a66"/><stop offset=".62" stop-color="#3d362e"/><stop offset="1" stop-color="#12100e"/></linearGradient>
    <linearGradient id="ish${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".22" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="ishL${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".14" stop-color="#000" stop-opacity="0"/></linearGradient>
    <pattern id="tileB${id}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M2.5 .5 L4.5 2.5 L2.5 4.5 L.5 2.5Z" fill="#b89568"/><circle cx="2.5" cy="2.5" r=".6" fill="#1d1a17"/></pattern>
    <pattern id="gir${id}" width="16" height="16" patternUnits="userSpaceOnUse"><image href="${starImg16}" width="16" height="16" opacity=".42"/></pattern>
    <pattern id="flute${id}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="1" height="2.4" fill="#000" opacity=".38"/></pattern>
    <!-- carved-stone light: bump from the shape's own alpha, lit from the top left -->
    <filter id="emb${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="196">
      <feGaussianBlur in="SourceAlpha" stdDeviation=".7" result="b"/>
      <feSpecularLighting in="b" surfaceScale="2.4" specularConstant=".85" specularExponent="16" lighting-color="#ffdcaa" result="s"><feDistantLight azimuth="225" elevation="36"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feDiffuseLighting in="b" surfaceScale="2.4" diffuseConstant="1.15" lighting-color="#ffe6c4" result="df"><feDistantLight azimuth="225" elevation="40"/></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1=".9" k2=".25" k3="0" k4="0" result="lit"/>
      <feComposite in="lit" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0"/>
    </filter>
    <filter id="drop${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="196"><feDropShadow dx=".9" dy="1.3" stdDeviation=".9" flood-color="#000" flood-opacity=".8"/></filter>
    <filter id="soft${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="196"><feGaussianBlur stdDeviation="1.6"/></filter>
  </defs>`;
}

// 1 — stone frame: slab, raised outer moulding, embossed tile band, raised inner moulding
function frame(id) {
  return `<rect x="1" y="1" width="118" height="194" rx="4" fill="url(#stn${id})"/>
  <g filter="url(#emb${id})">
    <rect x="2.6" y="2.6" width="114.8" height="190.8" rx="3" fill="none" stroke="#4a4239" stroke-width="2.4"/>
    <rect x="11" y="11" width="98" height="174" fill="none" stroke="#4a4239" stroke-width="1.8"/>
  </g>
  <rect x="5.2" y="5.2" width="109.6" height="185.6" fill="#141210"/>
  <rect x="9.6" y="9.6" width="100.8" height="176.8" fill="url(#stn${id})"/>
  <path d="M5.2 5.2 H114.8 V190.8 H5.2Z M9.6 9.6 V186.4 H110.4 V9.6Z" fill="#191613" fill-rule="evenodd"/>
  <g filter="url(#emb${id})"><path d="M5.2 5.2 H114.8 V190.8 H5.2Z M9.6 9.6 V186.4 H110.4 V9.6Z" fill="url(#tileB${id})" fill-rule="evenodd"/></g>`;
}
// 2 — spandrels: star lattice (embossed) and two raised rosettes
function rosette(id, cx, cy) {
  let star = '', petals = '';
  for (let k = 0; k < 16; k++) { const a = (k*22.5-90)*Math.PI/180, r = k%2 ? 4.6 : 7.6; star += `${(cx+r*Math.cos(a)).toFixed(2)},${(cy+r*Math.sin(a)).toFixed(2)} `; }
  for (let k = 0; k < 8; k++) { const a = (k*45-67.5)*Math.PI/180; petals += `<circle cx="${(cx+6*Math.cos(a)).toFixed(2)}" cy="${(cy+6*Math.sin(a)).toFixed(2)}" r=".8" fill="#c7a273"/>`; }
  return `<g filter="url(#drop${id})"><g filter="url(#emb${id})">
    <circle cx="${cx}" cy="${cy}" r="10" fill="#2a2621"/><circle cx="${cx}" cy="${cy}" r="8.7" fill="#1b1815"/>
    <polygon points="${star}" fill="#9c7d58"/><polygon points="${star}" fill="#2b2622" transform="translate(${cx} ${cy}) scale(.8) translate(${-cx} ${-cy})"/>${petals}
    <circle cx="${cx}" cy="${cy}" r="2.7" fill="#c7a273"/><circle cx="${cx}" cy="${cy}" r="1" fill="#1b1815"/></g></g>`;
}
function spandrels(id) {
  return `<g clip-path="url(#none)"><rect x="12" y="12" width="96" height="162" fill="#1d1a17"/><g filter="url(#emb${id})"><rect x="12" y="12" width="96" height="162" fill="url(#gir${id})"/></g></g>
    ${rosette(id, 27, 27)}${rosette(id, 93, 27)}`;
}
// 3 — the arch: reveal with light and cast shadow, raised arch moulding
function reveal(id, d) {
  const c = skyC(d);
  return `<path d="${OUTER}" fill="url(#rv${id})"/><path d="${OUTER}" fill="${c.hor}" opacity=".14"/><path d="${OUTER}" fill="url(#rvTop${id})"/>
    <g clip-path="url(#co${id})"><path d="${OUTER}" fill="none" stroke="#000" stroke-width="5" opacity=".75" filter="url(#soft${id})" transform="translate(1.6 1.6)"/></g>`;
}
function archMoulding(id) {
  return `<g filter="url(#emb${id})"><path d="${OUTER}" fill="none" stroke="#5a4f43" stroke-width="2.6"/></g>
    <path d="${OUTER}" fill="none" stroke="${brass(.35)}" stroke-width=".4"/>`;
}
// 4 — columns: round shafts with spiral fluting, stacked capitals and bases, casting a shadow
function columns(id) {
  const col = x => `<g filter="url(#drop${id})">
    <rect x="${x}" y="88.5" width="4.6" height="80.5" fill="url(#col${id})"/>
    <rect x="${x}" y="88.5" width="4.6" height="80.5" fill="url(#flute${id})"/>
    <g filter="url(#emb${id})">
      <rect x="${x-1.6}" y="81.8" width="7.8" height="2.4" fill="#5a4f43"/>
      <path d="M${x-1.1} 84.2 h6.8 l-1.1 2.4 h-4.6z" fill="#4c4339"/>
      <rect x="${x-.4}" y="86.6" width="5.4" height="1.9" rx=".8" fill="#5a4f43"/>
      <rect x="${x-.4}" y="166.6" width="5.4" height="1.9" rx=".8" fill="#5a4f43"/>
      <rect x="${x-1.2}" y="168.5" width="7" height="2.6" fill="#4c4339"/>
      <rect x="${x-1.8}" y="171.1" width="8.2" height="2.6" fill="#5a4f43"/>
    </g></g>`;
  return col(17.4) + col(98);
}
function edges(id) {
  return `<path d="${LOBED}" fill="none" stroke="rgba(0,0,0,.8)" stroke-width="1.5"/><path d="${LOBED}" fill="none" stroke="${brass(.3)}" stroke-width=".45" transform="translate(-.3 -.3)"/>`;
}
// 5 — the sky: three-colour gradient, a sun glow along the horizon, a real sun, lit clouds, stars and crescent
function cloud(x, y, w, h) {
  return `M${x} ${y} c${w*.06} ${-h*.5} ${w*.16} ${-h*.7} ${w*.26} ${-h*.45} c${w*.06} ${-h*.6} ${w*.2} ${-h*.75} ${w*.3} ${-h*.25} c${w*.08} ${-h*.35} ${w*.2} ${-h*.3} ${w*.24} ${h*.1} c${w*.1} ${-h*.05} ${w*.18} ${h*.3} ${w*.2} ${h*.6} z`;
}
function sky(id, d) {
  const c = skyC(d), night = clamp((-d - 6) / 24, 0, 1);
  const sunY = HZ - 9 - clamp(d, -12, 85) * .95, flat = d < 12 ? .82 + .18 * clamp(d / 12, 0, 1) : 1;
  const cTop = d > -6 ? mix(c.mid, '#f3e6d6', d > 30 ? .55 : .2) : mix(c.zen, '#000', .25);
  const cLit = d > -14 ? c.glow : c.hor, litA = clamp(c.a * 1.5, 0, .95);
  let stars = '';
  if (night > 0) for (let k = 0; k < 34; k++) {
    const o = (night * (.35 + rnd(k) * .65)).toFixed(2), x = 25 + rnd(k + 9) * 70, y = 24 + rnd(k + 33) * (HZ - 62), r = rnd(k + 71) > .85 ? 1 : .45 + rnd(k) * .3;
    stars += `<circle class="tw" style="--o:${o};animation-delay:${(-rnd(k+5)*3.4).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#f8f0e0" opacity="${o}"/>`;
  }
  const clouds = [[30, HZ - 30, 30, 4.2, .9], [62, HZ - 47, 22, 3.2, .75], [36, HZ - 62, 16, 2.4, .55]].map(([x, y, w, h, o]) =>
    `<path d="${cloud(x, y, w, h)}" fill="${cTop}" opacity="${o * (d > -30 ? .85 : .5)}"/><path d="M${x + w*.08} ${y - .2} h${w*.84}" stroke="${cLit}" stroke-width="1.1" stroke-linecap="round" opacity="${(litA * o).toFixed(2)}"/>`).join('');
  return `<rect width="120" height="196" fill="url(#sk${id})"/>${stars}
    <rect width="120" height="196" fill="url(#gl${id})"/>
    ${night > 0 ? `<circle cx="42" cy="56" r="17" fill="#e8e2f0" opacity="${(night*.05).toFixed(3)}"/><circle cx="42" cy="56" r="7.4" fill="#d6d2e4" opacity="${(night*.09).toFixed(3)}"/>
      <path d="M42 48.6a7.4 7.4 0 1 0 6.6 11.3 5.9 5.9 0 1 1-6.6-11.3z" fill="#f4ecd6" opacity="${night}"/>` : ''}
    ${d > -10 ? `<ellipse cx="${SUNX}" cy="${sunY}" rx="30" ry="${22*flat}" fill="${c.glow}" opacity="${(c.a*.35).toFixed(2)}"/>
      <ellipse cx="${SUNX}" cy="${sunY}" rx="14" ry="${13*flat}" fill="${c.glow}" opacity="${(c.a*.45).toFixed(2)}"/>
      <ellipse cx="${SUNX}" cy="${sunY}" rx="8.6" ry="${8.6*flat}" fill="url(#sun${id})"/>` : ''}
    ${clouds}`;
}
// 6 — the mosque, in three layers: a hazy far city, the mosque with rim light, dark cypress trees and a reflecting pool
function mosquePath(H) {
  const minaret = c => `M${c-1.9} ${H} V${H-46} h3.8 V${H}Z M${c-3.2} ${H-38} h6.4 v1.6 h-6.4z M${c-3.2} ${H-36.4} l3.2 2.8 l3.2 -2.8z
    M${c-1.4} ${H-46} V${H-52} h2.8 V${H-46}Z M${c-2.7} ${H-46.8} h5.4 v1.3 h-5.4z M${c-1.7} ${H-52} L${c} ${H-59.5} L${c+1.7} ${H-52}Z M${c-.25} ${H-59.5} v-2.6 h.5 v2.6z`;
  let merlons = ''; for (let x = 30.6; x < 88.6; x += 3) merlons += `M${x.toFixed(1)} ${H-5} v-1.5 h1.6 v1.5z `;
  return `M30 ${H} V${H-5} h60 V${H}Z ${merlons}
    M34 ${H} V${H-11} h14 V${H}Z M72 ${H} V${H-11} h14 V${H}Z M37 ${H-11} a4 4 0 0 1 8 0z M75 ${H-11} a4 4 0 0 1 8 0z
    M46 ${H} V${H-21} h28 V${H}Z
    M45.2 ${H-21} C41.5 ${H-31} 49 ${H-41} 60 ${H-46} C71 ${H-41} 78.5 ${H-31} 74.8 ${H-21}Z
    M59.6 ${H-46} v-6 h.8 v6z M60 ${H-48.6} m-1.2 0 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0z
    M53 ${H} V${H-28} h14 V${H}Z M52.4 ${H-28} h15.2 v1.4 h-15.2z
    ${minaret(31.5)} ${minaret(88.5)}`;
}
function skyline(id, d) {
  const c = skyC(d), H = HZ, lit = d <= 0, L = lit ? clamp(-d / 5 + .45, 0, 1) : 0, night = clamp((-d - 6) / 24, 0, 1);
  const far = mix(c.hor, '#000', night > .5 ? .35 : .5);
  const farCity = [[24,7,9],[30,5,6],[35,6,12,'d'],[41,4,8],[45,7,11],[52,5,7],[57,6,14,'t'],[63,5,9],[68,7,12,'d'],[75,5,7],[80,6,10],[86,4,13,'t'],[90,6,8]]
    .map(([x, w, h, t]) => t === 'd' ? `M${x} ${H} V${H-h+3} h${w} V${H}Z M${x} ${H-h+3} a${w/2} ${w/2} 0 0 1 ${w} 0z`
      : t === 't' ? `M${x+1.2} ${H} V${H-h} h1.8 V${H}Z M${x} ${H} V${H-5} h${w} V${H}Z` : `M${x} ${H} V${H-h} h${w} V${H}Z`).join(' ');
  let farLights = ''; if (L) for (let k = 0; k < 10; k++) farLights += `<rect x="${(26 + rnd(k+2)*68).toFixed(1)}" y="${(H - 3 - rnd(k+40)*6).toFixed(1)}" width=".9" height="1" fill="#f2c879" opacity="${(L*.6).toFixed(2)}"/>`;
  // rim light on the side facing the sun (or the moon at night)
  const rim = d > -12 ? mix(c.glow, '#ffe0b0', .3) : '#9aa4c8', rimA = d > -12 ? clamp(c.a * 1.6, .15, .9) : .28 * night;
  const P = mosquePath(H), S = '#0d0c0b';
  const arch = (x, y, w, h) => `M${x} ${y} v${-h + w/2} a${w/2} ${w/2} 0 0 1 ${w} 0 v${h - w/2}z`;
  const openings = [arch(36, H-5, 2.6, 4.6), arch(40.7, H-5, 2.6, 4.6), arch(45.3, H-5, 2.6, 4.6) && arch(44.9, H-5, 2.4, 4.6),
    arch(73.6, H-5, 2.6, 4.6), arch(78.2, H-5, 2.6, 4.6), arch(82.6, H-5, 2.4, 4.6), arch(47.6, H-13, 2, 5), arch(70.4, H-13, 2, 5)].join(' ');
  const portal = `M55.6 ${H} V${H-17} C55.6 ${H-22} 58 ${H-24} 60 ${H-26} C62 ${H-24} 64.4 ${H-22} 64.4 ${H-17} V${H}Z`;
  return `<path d="${farCity}" fill="${far}"/>${farLights}
    <rect x="0" y="${H-16}" width="120" height="16" fill="url(#hz${id})"/>
    <path d="${P}" fill="${rim}" opacity="${rimA.toFixed(2)}" transform="translate(.55 -.35)"/>
    <path d="${P}" fill="${S}"/>
    <path d="M60 ${H-46} C55 ${H-39} 52.6 ${H-30} 52.6 ${H-21} M60 ${H-46} C65 ${H-39} 67.4 ${H-30} 67.4 ${H-21} M60 ${H-46} V${H-21}" fill="none" stroke="${rim}" stroke-width=".35" opacity="${(rimA*.45).toFixed(2)}"/>
    <path d="M60.8 ${H-54.4} a2 2 0 1 0 1.4 2.8 1.6 1.6 0 1 1 -1.4 -2.8z" fill="${S}"/>
    <path d="${openings}" fill="${L ? '#e9b96c' : '#1c1916'}" opacity="${L ? L * .9 : 1}"/>
    <path d="${portal}" fill="${L ? '#d9a35c' : '#1e1a17'}" opacity="${L ? L * .85 : 1}"/><path d="M57.4 ${H} V${H-12} a2.6 2.6 0 0 1 5.2 0 V${H}Z" fill="${L ? '#f2c879' : '#141210'}" opacity="${L ? L * .9 : 1}"/>
    ${L ? `<ellipse cx="60" cy="${H-10}" rx="9" ry="7" fill="#f2c879" opacity="${(L*.12).toFixed(2)}"/>` : ''}
    <rect x="24" y="${H}" width="72" height="${174 - H}" fill="#0a0908"/>
    <rect x="36" y="${H+4.5}" width="48" height="4.6" rx=".8" fill="url(#pool${id})" opacity=".18"/>
    <path d="M36 ${H+4.5} h48" stroke="rgba(255,255,255,.08)" stroke-width=".4"/>
    ${L ? `<rect x="59" y="${H+5}" width="2" height="3.6" fill="#f2c879" opacity="${(L*.5).toFixed(2)}"/><rect x="39.5" y="${H+5}" width="1" height="2.6" fill="#f2c879" opacity="${(L*.35).toFixed(2)}"/><rect x="79" y="${H+5}" width="1" height="2.6" fill="#f2c879" opacity="${(L*.35).toFixed(2)}"/>` : ''}
    <path d="M26 ${H+2} c-3.4 -7 -3 -19 0 -29 c3 10 3.4 22 0 29z M30.5 ${H+2} c-2.4 -5 -2.1 -13 0 -20 c2.1 7 2.4 15 0 20z
             M94 ${H+2} c-3.4 -7 -3 -19 0 -29 c3 10 3.4 22 0 29z M89.5 ${H+2} c-2.4 -5 -2.1 -13 0 -20 c2.1 7 2.4 15 0 20z" fill="#070606"/>`;
}
// 7 — the stone sill: raised ledge, embossed tile front, shadow below
function sill(id) {
  return `<g filter="url(#drop${id})"><g filter="url(#emb${id})">
    <rect x="8" y="172.8" width="104" height="4.2" rx=".8" fill="#4a4239"/>
    <rect x="9.6" y="177" width="100.8" height="5.6" fill="#2a2622"/>
  </g></g>
  <g filter="url(#emb${id})"><rect x="9.6" y="178" width="100.8" height="3.6" fill="url(#tileB${id})"/></g>`;
}

// ---------- Corner B: arabesque (islimi) — carved vine scrolls, leaves and a palmette ----------
function spiralPath(cx, cy, r0, turns, cw, a0 = 0) {
  const n = Math.round(turns * 28); let d = '';
  for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (cw ? 1 : -1) * t * turns * 2 * Math.PI, r = r0 * (1 - t * .82);
    d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2) + ' '; }
  return d;
}
function leaf(x, y, deg, len, w = .44) {
  len *= 1.3; const a = deg * Math.PI / 180, tx = x + len * Math.cos(a), ty = y + len * Math.sin(a), mx = (x + tx) / 2, my = (y + ty) / 2;
  const px = -Math.sin(a) * len * w, py = Math.cos(a) * len * w;
  return `M${x.toFixed(2)} ${y.toFixed(2)} Q${(mx + px).toFixed(2)} ${(my + py).toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)} Q${(mx - px).toFixed(2)} ${(my - py).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}Z`;
}
function spArabesque(id) {
  const vines = ['M13.5 80 C15 62 19 47 27 38 C35 29 44 21 57 13', spiralPath(23.5, 49, 6.4, 1.25, true, Math.PI * .1), spiralPath(35.5, 24.5, 5.2, 1.15, false, Math.PI * 1.1),
    'M17 66 C21 62 25 58 28.5 52', 'M31 33 C33 30 36 30 39 29', spiralPath(16.5, 30, 3.8, 1.1, true, Math.PI)].join(' ');
  const leaves = [leaf(15, 70, -70, 6.5), leaf(19.5, 58, -20, 5.5), leaf(26, 41, -105, 5), leaf(29, 36, 10, 5), leaf(41, 25, -60, 5), leaf(47, 19, 15, 4.6),
    leaf(52, 16, -95, 4), leaf(20, 37, 200, 4.4), leaf(13, 13, 20, 7.2), leaf(13, 13, 45, 8.4, .42), leaf(13, 13, 70, 7.2)].join(' ');
  const side = `<path d="${vines}" fill="none" stroke="#a8865c" stroke-width="1.45" stroke-linecap="round"/><path d="${leaves}" fill="#b08d62"/>
    <circle cx="23.5" cy="49" r="1.1" fill="#c7a273"/><circle cx="35.5" cy="24.5" r="1" fill="#c7a273"/>`;
  return `<rect x="12" y="12" width="96" height="162" fill="#1c1916"/>
    <g filter="url(#drop${id})"><g filter="url(#emb${id})">${side}<g transform="translate(120 0) scale(-1 1)">${side}</g></g></g>`;
}
// ---------- Corner C: calligraphy roundels (الله · محمد) on a dotted ground ----------
function roundel(id, cx, cy, word) {
  let dots = ''; for (let k = 0; k < 12; k++) { const a = k * 30 * Math.PI / 180; dots += `<circle cx="${(cx + 10.3 * Math.cos(a)).toFixed(2)}" cy="${(cy + 10.3 * Math.sin(a)).toFixed(2)}" r=".55" fill="#c7a273"/>`; }
  return `<g filter="url(#drop${id})"><g filter="url(#emb${id})">
    <circle cx="${cx}" cy="${cy}" r="12" fill="#5a4f43"/><circle cx="${cx}" cy="${cy}" r="11.2" fill="#24201c"/>${dots}
    <circle cx="${cx}" cy="${cy}" r="9" fill="#171513"/><circle cx="${cx}" cy="${cy}" r="8.3" fill="none" stroke="#a8865c" stroke-width=".5"/>
    <text x="${cx}" y="${cy + 2.6}" text-anchor="middle" font-family="Amiri Quran, serif" font-size="${word.length > 4 ? 6.6 : 8.2}" fill="#d4b083">${word}</text>
  </g></g>`;
}
function spCallig(id) {
  return `<defs><pattern id="dot${id}" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".45" fill="#a8865c"/></pattern></defs>
    <rect x="12" y="12" width="96" height="162" fill="#1c1916"/>
    <g filter="url(#emb${id})"><rect x="12" y="12" width="96" height="162" fill="url(#dot${id})" opacity=".55"/></g>
    <g filter="url(#emb${id})"><path d="M13 13 H107" stroke="#5a4f43" stroke-width="1.2"/></g>
    ${roundel(id, 28, 30, 'الله')}${roundel(id, 92, 30, 'محمد')}`;
}
const CORNERS = { girih: id => spandrels(id), arabesque: spArabesque, callig: spCallig };

// ---------- Mosques: each returns silhouette, lit openings, dome ribs, extras and the foreground ----------
const harch = (x, y, w, h) => `M${x} ${y} v${(-h + w * .62).toFixed(2)} a${(w * .6).toFixed(2)} ${(w * .6).toFixed(2)} 0 1 1 ${w} 0 v${(h - w * .62).toFixed(2)}z`;
const rarch = (x, y, w, h) => `M${x} ${y} v${-h + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 v${h - w / 2}z`;
const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const crescent = (x, y) => `M${x + .8} ${y} a2 2 0 1 0 1.4 2.8 1.6 1.6 0 1 1 -1.4 -2.8z`;
const cypress = H => `<path d="M26 ${H+2} c-3.4 -7 -3 -19 0 -29 c3 10 3.4 22 0 29z M30.5 ${H+2} c-2.4 -5 -2.1 -13 0 -20 c2.1 7 2.4 15 0 20z
  M94 ${H+2} c-3.4 -7 -3 -19 0 -29 c3 10 3.4 22 0 29z M89.5 ${H+2} c-2.4 -5 -2.1 -13 0 -20 c2.1 7 2.4 15 0 20z" fill="#070606"/>`;
function palm(x, H, h, lean) {
  const tx = x + lean, ty = H + 2 - h;
  const fr = [[-9, 3], [-7, -2.5], [-3, -4.5], [3, -4.5], [7, -2.5], [9, 3], [-5, 5.5], [5, 5.5]]
    .map(([dx, dy]) => `M${tx} ${ty} q${(dx * .5).toFixed(1)} ${(dy * .5 - 2).toFixed(1)} ${dx} ${dy}`).join(' ');
  return `<path d="M${x} ${H + 2} C${x + lean * .2} ${H + 2 - h * .5} ${x + lean * .7} ${H + 2 - h * .8} ${tx} ${ty}" fill="none" stroke="#070606" stroke-width="1.3"/>
    <path d="${fr}" fill="none" stroke="#070606" stroke-width="1.1" stroke-linecap="round"/>`;
}
const MOSQUES = {
  persian(H) {
    const minaret = c => `M${c-1.9} ${H} V${H-46} h3.8 V${H}Z M${c-3.2} ${H-38} h6.4 v1.6 h-6.4z M${c-3.2} ${H-36.4} l3.2 2.8 l3.2 -2.8z
      M${c-1.4} ${H-46} V${H-52} h2.8 V${H-46}Z M${c-2.7} ${H-46.8} h5.4 v1.3 h-5.4z M${c-1.7} ${H-52} L${c} ${H-59.5} L${c+1.7} ${H-52}Z M${c-.25} ${H-59.5} v-2.6 h.5 v2.6z`;
    let merlons = ''; for (let x = 30.6; x < 88.6; x += 3) merlons += `M${x.toFixed(1)} ${H-5} v-1.5 h1.6 v1.5z `;
    return {
      P: `M30 ${H} V${H-5} h60 V${H}Z ${merlons} M34 ${H} V${H-11} h14 V${H}Z M72 ${H} V${H-11} h14 V${H}Z M37 ${H-11} a4 4 0 0 1 8 0z M75 ${H-11} a4 4 0 0 1 8 0z
        M46 ${H} V${H-21} h28 V${H}Z M45.2 ${H-21} C41.5 ${H-31} 49 ${H-41} 60 ${H-46} C71 ${H-41} 78.5 ${H-31} 74.8 ${H-21}Z
        M59.6 ${H-46} v-6 h.8 v6z ${circ(60, H-48.6, 1.2)} ${crescent(60, H-54.4)}
        M53 ${H} V${H-28} h14 V${H}Z M52.4 ${H-28} h15.2 v1.4 h-15.2z ${minaret(31.5)} ${minaret(88.5)}`,
      open: [rarch(36, H-5, 2.6, 4.6), rarch(40.7, H-5, 2.6, 4.6), rarch(44.9, H-5, 2.4, 4.6), rarch(73.6, H-5, 2.6, 4.6), rarch(78.2, H-5, 2.6, 4.6), rarch(82.6, H-5, 2.4, 4.6),
        rarch(47.6, H-13, 2, 5), rarch(70.4, H-13, 2, 5)].join(' '),
      door: `M55.6 ${H} V${H-17} C55.6 ${H-22} 58 ${H-24} 60 ${H-26} C62 ${H-24} 64.4 ${H-22} 64.4 ${H-17} V${H}Z`, inner: `M57.4 ${H} V${H-12} a2.6 2.6 0 0 1 5.2 0 V${H}Z`,
      ribs: `M60 ${H-46} C55 ${H-39} 52.6 ${H-30} 52.6 ${H-21} M60 ${H-46} C65 ${H-39} 67.4 ${H-30} 67.4 ${H-21} M60 ${H-46} V${H-28}`,
      fore: cypress(H),
    };
  },
  ottoman(H) {
    const needle = (c, h) => `M${c-1.2} ${H} V${H-h} h2.4 V${H}Z M${c-2.1} ${H-h*.6} h4.2 v1.1 h-4.2z M${c-1.9} ${H-h*.83} h3.8 v1 h-3.8z
      M${c-1.2} ${H-h} L${c} ${H-h-11} L${c+1.2} ${H-h}Z M${c-.2} ${H-h-11} v-2.2 h.4 v2.2z`;
    return {
      P: `M32 ${H} V${H-6} h56 V${H}Z M40 ${H} V${H-14} h40 V${H}Z
        M40 ${H-14} a7 6.5 0 0 1 14 0z M66 ${H-14} a7 6.5 0 0 1 14 0z M51.5 ${H-14} a8.5 7.5 0 0 1 17 0z
        M46 ${H-14} V${H-21} h28 V${H-14}Z M45 ${H-21} C45.6 ${H-32} 53 ${H-36.5} 60 ${H-36.5} C67 ${H-36.5} 74.4 ${H-32} 75 ${H-21}Z
        M59.6 ${H-36.5} v-5 h.8 v5z ${circ(60, H-39, 1)} ${crescent(60, H-44.6)}
        M33 ${H-6} a3.2 3.2 0 0 1 6.4 0z M80.6 ${H-6} a3.2 3.2 0 0 1 6.4 0z M45.6 ${H-21} v-3.4 h2 v3.4z M72.4 ${H-21} v-3.4 h2 v3.4z
        ${needle(28.5, 52)} ${needle(35.5, 42)} ${needle(84.5, 42)} ${needle(91.5, 52)}`,
      open: [...[48.4, 52.4, 56.4, 60.6, 64.6, 68.6].map(x => rarch(x, H-15.4, 1.8, 3.8)), ...[42, 46, 50, 54, 64, 68, 72, 76].map(x => rarch(x, H-6.6, 1.8, 4))].join(' '),
      door: `M56.4 ${H} V${H-8} a3.6 3.6 0 0 1 7.2 0 V${H}Z`, inner: '',
      ribs: `M60 ${H-36.5} C55 ${H-34} 51 ${H-28} 50 ${H-21} M60 ${H-36.5} C65 ${H-34} 69 ${H-28} 70 ${H-21} M60 ${H-36.5} V${H-21}`,
      fore: cypress(H),
    };
  },
  maghreb(H) {
    let merl = ''; for (let x = 30.4; x < 66; x += 3.6) merl += `M${x.toFixed(1)} ${H-8} v-1.2 h.8 v-1.2 h1.6 v1.2 h.8 v1.2z `;
    let tmerl = ''; for (let x = 68; x < 77.6; x += 2.5) tmerl += `M${x.toFixed(1)} ${H-48} v-1.8 h1.5 v1.8z `;
    return {
      P: `M24 ${H} V${H-11} h6 V${H}Z
        M30 ${H} V${H-8} h38 V${H}Z ${merl} M31 ${H-8} l6 -4.6 l6 4.6z M43 ${H-8} l7.5 -6 l7.5 6z M58 ${H-8} l5 -4 l5 4z
        M68 ${H} V${H-48} h10 V${H}Z ${tmerl} M70.4 ${H-48} V${H-55} h5.2 V${H-48}Z M70.4 ${H-55} a2.6 2.3 0 0 1 5.2 0z
        M72.7 ${H-57.3} v-4.6 h.6 v4.6z ${circ(73, H-59, .95)} ${circ(73, H-61.3, .75)}
        M78 ${H} V${H-6} h14 V${H}Z M80 ${H} V${H-10} h10 V${H}Z M80 ${H-10} a5 4.6 0 0 1 10 0z M84.7 ${H-14.6} v-2.4 h.6 v2.4z`,
      open: [...[33, 38.4, 43.8, 49.2, 54.6, 60].map(x => harch(x, H-1, 2.8, 5.4)), harch(70.4, H-31, 2, 4.2), harch(73.6, H-31, 2, 4.2), harch(72, H-40, 2, 4), harch(83.8, H-1, 2.4, 5)].join(' '),
      door: '', inner: '',
      ribs: `M69.2 ${H-46} V${H-2} M76.8 ${H-46} V${H-2} M69.2 ${H-21} h7.6 M69.2 ${H-36} h7.6`,
      fore: palm(27, H, 26, 2.5) + palm(31.5, H, 17, -1.5) + palm(94, H, 24, -2.5) + palm(90, H, 15, 1.5),
    };
  },
};
function skylineV(id, d, style = 'persian') {
  const c = skyC(d), H = HZ, lit = d <= 0, L = lit ? clamp(-d / 5 + .45, 0, 1) : 0, night = clamp((-d - 6) / 24, 0, 1);
  const far = mix(c.hor, '#000', night > .5 ? .35 : .5);
  const farCity = [[24,7,9],[30,5,6],[35,6,12,'d'],[41,4,8],[45,7,11],[52,5,7],[57,6,14,'t'],[63,5,9],[68,7,12,'d'],[75,5,7],[80,6,10],[86,4,13,'t'],[90,6,8]]
    .map(([x, w, h, t]) => t === 'd' ? `M${x} ${H} V${H-h+3} h${w} V${H}Z M${x} ${H-h+3} a${w/2} ${w/2} 0 0 1 ${w} 0z`
      : t === 't' ? `M${x+1.2} ${H} V${H-h} h1.8 V${H}Z M${x} ${H} V${H-5} h${w} V${H}Z` : `M${x} ${H} V${H-h} h${w} V${H}Z`).join(' ');
  let farLights = ''; if (L) for (let k = 0; k < 10; k++) farLights += `<rect x="${(26 + rnd(k+2)*68).toFixed(1)}" y="${(H - 3 - rnd(k+40)*6).toFixed(1)}" width=".9" height="1" fill="#f2c879" opacity="${(L*.6).toFixed(2)}"/>`;
  const rim = d > -12 ? mix(c.glow, '#ffe0b0', .3) : '#9aa4c8', rimA = d > -12 ? clamp(c.a * 1.6, .15, .9) : .28 * night;
  const M = MOSQUES[style](H), S = '#0d0c0b';
  return `<path d="${farCity}" fill="${far}"/>${farLights}
    <rect x="0" y="${H-16}" width="120" height="16" fill="url(#hz${id})"/>
    <path d="${M.P}" fill="${rim}" opacity="${rimA.toFixed(2)}" transform="translate(.55 -.35)"/>
    <path d="${M.P}" fill="${S}"/>
    <path d="${M.ribs}" fill="none" stroke="${rim}" stroke-width=".35" opacity="${(rimA*.45).toFixed(2)}"/>
    <path d="${M.open}" fill="${L ? '#e9b96c' : '#1c1916'}" opacity="${L ? (L * .9).toFixed(2) : 1}"/>
    ${M.door ? `<path d="${M.door}" fill="${L ? '#d9a35c' : '#1e1a17'}" opacity="${L ? (L * .85).toFixed(2) : 1}"/>` : ''}
    ${M.inner ? `<path d="${M.inner}" fill="${L ? '#f2c879' : '#141210'}" opacity="${L ? (L * .9).toFixed(2) : 1}"/>` : ''}
    ${L ? `<ellipse cx="60" cy="${H-8}" rx="12" ry="7" fill="#f2c879" opacity="${(L*.1).toFixed(2)}"/>` : ''}
    <rect x="24" y="${H}" width="72" height="${174 - H}" fill="#0a0908"/>
    <rect x="36" y="${H+4.5}" width="48" height="4.6" rx=".8" fill="url(#pool${id})" opacity=".18"/>
    <path d="M36 ${H+4.5} h48" stroke="rgba(255,255,255,.08)" stroke-width=".4"/>
    ${L ? `<rect x="59" y="${H+5}" width="2" height="3.6" fill="#f2c879" opacity="${(L*.45).toFixed(2)}"/><rect x="42" y="${H+5}" width="1" height="2.6" fill="#f2c879" opacity="${(L*.3).toFixed(2)}"/><rect x="77" y="${H+5}" width="1" height="2.6" fill="#f2c879" opacity="${(L*.3).toFixed(2)}"/>` : ''}
    ${M.fore}`;
}

// ---------- Corner: girih lattice only, no rosettes ----------
CORNERS.plain = id => `<rect x="12" y="12" width="96" height="162" fill="#1d1a17"/><g filter="url(#emb${id})"><rect x="12" y="12" width="96" height="162" fill="url(#gir${id})"/></g>`;

// ---------- Regional mosques ----------
const onion = (cx, base, w, h) => `M${cx-w*.4} ${base} C${cx-w*.78} ${base-h*.35} ${cx-w*.5} ${base-h*.74} ${cx} ${base-h} C${cx+w*.5} ${base-h*.74} ${cx+w*.78} ${base-h*.35} ${cx+w*.4} ${base}Z M${cx-.3} ${base-h} v${-h*.28} h.6 v${h*.28}z`;
const roundTrees = H => `<path d="${circ(26, H-3, 4)} ${circ(31, H-1, 2.8)} ${circ(94, H-3, 4)} ${circ(89, H-1, 2.8)} M25.6 ${H+2} v-3 h.8 v3z M93.6 ${H+2} v-3 h.8 v3z" fill="#070606"/>`;
Object.assign(MOSQUES, {
  // Badshahi / Jama Masjid: platform, iwan, three onion domes, corner minarets with domed kiosks
  mughal(H) {
    const minar = c => `M${c-2} ${H} V${H-38} h4 V${H}Z M${c-3} ${H-26} h6 v1.2 h-6z M${c-3} ${H-38} h6 v1.2 h-6z M${c-1.6} ${H-39} v-3 h.7 v3z M${c+.9} ${H-39} v-3 h.7 v3z
      M${c-2.6} ${H-42} a2.6 2.4 0 0 1 5.2 0z M${c-.25} ${H-44.4} v-2 h.5 v2z`;
    return {
      P: `M28 ${H} V${H-4} h64 V${H}Z M37 ${H} V${H-15} h46 V${H}Z M51 ${H} V${H-23} h18 V${H}Z
        ${onion(60, H-23, 17, 21)} ${onion(44, H-15, 9, 11)} ${onion(76, H-15, 9, 11)} M51 ${H-23} h18 v-1.6 h-18z
        ${minar(31)} ${minar(89)} ${crescent(60, H-52)}`,
      open: [rarch(39.5, H-4, 2.2, 6), rarch(43.3, H-4, 2.2, 6), rarch(47, H-4, 2.2, 6), rarch(70.8, H-4, 2.2, 6), rarch(74.5, H-4, 2.2, 6), rarch(78.3, H-4, 2.2, 6)].join(' '),
      door: `M55 ${H} V${H-13} C55 ${H-17} 57.5 ${H-19} 60 ${H-21} C62.5 ${H-19} 65 ${H-17} 65 ${H-13} V${H}Z`, inner: `M57.5 ${H} V${H-8} a2.5 2.5 0 0 1 5 0 V${H}Z`,
      ribs: `M60 ${H-44} V${H-25} M53.5 ${H-27} C52 ${H-34} 56 ${H-40} 60 ${H-44} M66.5 ${H-27} C68 ${H-34} 64 ${H-40} 60 ${H-44}`,
      fore: cypress(H),
    };
  },
  // Gulf / Arabian: long arcaded hall, shallow dome, two tall minarets with stacked balconies
  arabian(H) {
    const minar = (c, h) => `M${c-2.4} ${H} V${H-h*.5} h4.8 V${H}Z M${c-1.8} ${H-h*.5} V${H-h*.82} h3.6 V${H-h*.5}Z M${c-3.2} ${H-h*.5} h6.4 v1.4 h-6.4z
      M${c-2.8} ${H-h*.82} h5.6 v1.3 h-5.6z M${c-1.2} ${H-h*.82} V${H-h*.9} h2.4 V${H-h*.82}Z ${onion(c, H-h*.9, 4, 6)}`;
    let m = ''; for (let x = 30; x < 89.5; x += 2.5) m += `M${x} ${H-10} l.9 -1.6 l.9 1.6z `;
    return {
      P: `M29 ${H} V${H-10} h62 V${H}Z ${m} M49 ${H-10} V${H-14} h22 V${H-10}Z M49 ${H-14} a11 7.5 0 0 1 22 0z M59.7 ${H-21.5} v-3.5 h.6 v3.5z ${crescent(60, H-29)}
        M34 ${H-10} a3 2.4 0 0 1 6 0z M80 ${H-10} a3 2.4 0 0 1 6 0z ${minar(33, 56)} ${minar(87, 56)}`,
      open: [...[37, 41, 45, 49, 53, 64.6, 68.6, 72.6, 76.6, 80.6].map(x => rarch(x, H-1.5, 2.4, 5.4))].join(' '),
      door: `M57.6 ${H} V${H-6} a2.4 2.4 0 0 1 4.8 0 V${H}Z`, inner: '',
      ribs: `M60 ${H-21.5} V${H-14} M53 ${H-15} C54 ${H-19} 57 ${H-21} 60 ${H-21.5} M67 ${H-15} C66 ${H-19} 63 ${H-21} 60 ${H-21.5}`,
      fore: palm(26, H, 22, 2) + palm(94, H, 20, -2),
    };
  },
  // Mamluk Cairo: tall stone block, tall pointed ribbed dome, minaret in three tiers
  mamluk(H) {
    return {
      P: `M28 ${H} V${H-7} h64 V${H}Z M36 ${H} V${H-21} h28 V${H}Z M64 ${H} V${H-20} h17 V${H}Z
        M65 ${H-20} v-2.4 h15 v2.4z M65 ${H-22.4} C64 ${H-33} 68 ${H-40} 72.5 ${H-45} C77 ${H-40} 81 ${H-33} 80 ${H-22.4}Z M72.2 ${H-45} v-4 h.6 v4z ${crescent(72.5, H-52)}
        M41 ${H-21} V${H-36} h7 V${H-21}Z M40 ${H-36} h9 v1.4 h-9z M41.8 ${H-36} V${H-47} h5.4 V${H-36}Z M41 ${H-47} h7 v1.3 h-7z
        M42.8 ${H-48} V${H-53} h.8 v5z M45.4 ${H-48} V${H-53} h.8 v5z ${onion(44.5, H-53, 4.6, 6)}
        ${(() => { let m = ''; for (let x = 36.4; x < 63.5; x += 2.4) m += `M${x.toFixed(1)} ${H-21} v-1.2 h1.4 v1.2z `; return m; })()}`,
      open: [rarch(39, H-9, 2, 7), rarch(58.8, H-9, 2, 7), rarch(68, H-6, 2, 6), rarch(75.6, H-6, 2, 6), rarch(43.4, H-28, 1.6, 3.6), rarch(43.4, H-41, 1.6, 3)].join(' '),
      door: `M45 ${H} V${H-13} C45 ${H-17} 48 ${H-19} 50 ${H-20} C52 ${H-19} 55 ${H-17} 55 ${H-13} V${H}Z`, inner: `M48 ${H} V${H-7} a2 2 0 0 1 4 0 V${H}Z`,
      ribs: `M72.5 ${H-45} L67 ${H-23} M72.5 ${H-45} L70 ${H-23} M72.5 ${H-45} L75 ${H-23} M72.5 ${H-45} L78 ${H-23}`,
      fore: palm(27, H, 20, 2) + palm(93, H, 22, -2),
    };
  },
  // Sahel (Djenné / Agadez): mud walls, buttresses with cone pinnacles, three towers with wooden beams
  sahel(H) {
    const tower = (x, w, h) => {
      const t = H - h; let s = `M${x} ${H} V${t} h${w} V${H}Z `;
      for (const px of [x + 1.1, x + w/2, x + w - 1.1]) s += `M${px-1.4} ${t} q1.4 -7.5 2.8 0z `;
      for (let y = t + 4; y < H - 3; y += 5) s += `M${x-1.3} ${y} h${w+2.6} v.55 h${-w-2.6}z `;
      return s + circ(x + w/2, t - 7, .95);
    };
    let pin = ''; for (let x = 30; x < 90; x += 4) pin += `M${x} ${H-13} q1.2 -5 2.4 0z `;
    return {
      P: `M28 ${H} V${H-13} h64 V${H}Z ${pin} ${tower(38, 7, 30)} ${tower(56, 8, 36)} ${tower(75, 7, 30)}`,
      open: [rarch(58.6, H-1, 2.8, 6.4), rarch(47.5, H-4, 1.6, 3.4), rarch(68.5, H-4, 1.6, 3.4), rarch(31, H-4, 1.6, 3.4), rarch(87, H-4, 1.6, 3.4)].join(' '),
      door: '', inner: '',
      ribs: `M38 ${H-30} V${H} M45 ${H-30} V${H} M56 ${H-36} V${H} M64 ${H-36} V${H} M75 ${H-30} V${H} M82 ${H-30} V${H}`,
      fore: palm(26, H, 24, 2) + palm(30.5, H, 15, -1) + palm(94, H, 22, -2),
    };
  },
  // Nusantara (Demak / Kampung Laut): three-tiered pyramid roof with a crown finial, small tower minaret
  nusantara(H) {
    return {
      P: `M36 ${H} V${H-8} h48 V${H}Z M46 ${H} V${H-26} h28 V${H}Z
        M33 ${H-7} Q40 ${H-9} 43 ${H-16} H77 Q80 ${H-9} 87 ${H-7}Z
        M44 ${H-17} Q49 ${H-18.5} 51 ${H-25} H69 Q71 ${H-18.5} 76 ${H-17}Z
        M53 ${H-26} Q57 ${H-28} 60 ${H-36} Q63 ${H-28} 67 ${H-26}Z
        M59.6 ${H-36} v-3 h.8 v3z ${circ(60, H-40, 1.1)} M59.8 ${H-41} v-2.6 h.4 v2.6z
        M86 ${H} V${H-28} h6 V${H}Z M84.6 ${H-28} L89 ${H-34} L93.4 ${H-28}Z M88.7 ${H-34} v-2.6 h.6 v2.6z`,
      open: [...[38, 41.4, 75.6, 79].map(x => `M${x} ${H-1.5} v-4.5 h2 v4.5z`), `M55 ${H-9} v-4 h1.6 v4z`, `M63.4 ${H-9} v-4 h1.6 v4z`, `M88.2 ${H-16} v-4 h1.6 v4z`].join(' '),
      door: `M57.4 ${H} V${H-6.5} h5.2 V${H}Z`, inner: '',
      ribs: `M43 ${H-16} H77 M51 ${H-25} H69`,
      fore: palm(26, H, 26, 2.5) + palm(30.5, H, 17, -1.5) + palm(94, H, 24, -2.5),
    };
  },
  // Chinese (Xi'an / Niujie): hall with upswept eaves, a pagoda-style minaret pavilion
  chinese(H) {
    const eave = (x1, x2, y, lift) => `M${x1-5} ${y} Q${x1-1} ${y-.6} ${x1} ${y-lift} H${x2} Q${x2+1} ${y-.6} ${x2+5} ${y}Z`;
    return {
      P: `M31 ${H} V${H-8} h58 V${H}Z ${eave(36, 84, H-8, 4.5)} M36 ${H-12.5} h48 v-1.4 h-48z
        M54.5 ${H} V${H-20} h11 V${H}Z ${eave(54, 66, H-19.5, 4)} M56 ${H-23.5} V${H-29} h8 V${H-23.5}Z ${eave(56, 64, H-29, 3.6)}
        M57 ${H-32.6} L60 ${H-38} L63 ${H-32.6}Z M59.7 ${H-38} v-3 h.6 v3z ${crescent(60, H-45)}`,
      open: [...[34.5, 38.5, 42.5, 46.5, 71, 75, 79, 83].map(x => `M${x} ${H-1.5} v-4.6 h2.2 v4.6z`), `M58 ${H-23.5} v-3 h4 v3z`].join(' '),
      door: `M57.2 ${H} V${H-6.5} h5.6 V${H}Z`, inner: '',
      ribs: `M36 ${H-12.5} H84 M55 ${H-19.5} H65`,
      fore: roundTrees(H),
    };
  },
  // Western cities: a modest domed mosque with one minaret, among towers and houses
  city(H) {
    return {
      P: `M25 ${H} V${H-40} h8 V${H}Z M33 ${H} V${H-24} h6 V${H}Z M85 ${H} V${H-34} h8 V${H}Z M80 ${H} V${H-18} h5 V${H}Z
        M39 ${H} V${H-7} l4 -3.4 l4 3.4 V${H}Z M71 ${H} V${H-7} l4.5 -3.6 l4.5 3.6 V${H}Z
        M47 ${H} V${H-12} h24 V${H}Z M50 ${H-12} V${H-15} h18 V${H-12}Z M50 ${H-15} a9 8.5 0 0 1 18 0z M58.7 ${H-23.5} v-3 h.6 v3z ${crescent(59, H-30)}
        M67.2 ${H} V${H-36} h2.6 V${H}Z M66.4 ${H-27} h4.2 v1 h-4.2z M67.2 ${H-36} L68.5 ${H-45} L69.8 ${H-36}Z`,
      open: [...[26.5, 29.5].flatMap(x => [8, 14, 20, 26, 32].map(y => `M${x} ${H-y} h1.6 v2 h-1.6z`)),
        ...[86.5, 89.5].flatMap(x => [8, 14, 20, 26].map(y => `M${x} ${H-y} h1.6 v2 h-1.6z`)), `M34.8 ${H-14} h1.6 v2 h-1.6z M34.8 ${H-8} h1.6 v2 h-1.6z`,
        rarch(50.5, H-2, 2, 5), rarch(54.5, H-2, 2, 5), rarch(61.5, H-2, 2, 5), `M42 ${H-2} h2 v2.6 h-2z`, `M74.5 ${H-2} h2 v2.6 h-2z`].join(' '),
      door: `M57.4 ${H} V${H-5} a1.6 1.6 0 0 1 3.2 0 V${H}Z`, inner: '',
      ribs: `M59 ${H-23.5} V${H-15}`,
      fore: roundTrees(H),
    };
  },
});

// Country → regional style. Kept to what is typical, not exact; Tokyo and Seoul's main mosques are Ottoman.
const STYLE_OF = {
  Turkey: 'ottoman', Bosnia: 'ottoman', 'Bosnia and Herzegovina': 'ottoman', Albania: 'ottoman', Kosovo: 'ottoman', Syria: 'ottoman', Lebanon: 'ottoman', Jordan: 'ottoman', Palestine: 'ottoman', Russia: 'ottoman', Japan: 'ottoman', 'South Korea': 'ottoman',
  Iran: 'persian', Afghanistan: 'persian', Uzbekistan: 'persian', Tajikistan: 'persian', Turkmenistan: 'persian', Kazakhstan: 'persian', Kyrgyzstan: 'persian', Azerbaijan: 'persian', Iraq: 'persian',
  Pakistan: 'mughal', India: 'mughal', Bangladesh: 'mughal', Kashmir: 'mughal', Nepal: 'mughal', 'Sri Lanka': 'mughal',
  'Saudi Arabia': 'arabian', UAE: 'arabian', 'United Arab Emirates': 'arabian', Kuwait: 'arabian', Bahrain: 'arabian', Yemen: 'arabian', Djibouti: 'arabian', Tanzania: 'arabian', Qatar: 'arabian', Oman: 'arabian', Maldives: 'arabian', Somalia: 'arabian', Kenya: 'arabian',
  Egypt: 'mamluk', Libya: 'mamluk', Sudan: 'mamluk', Ethiopia: 'mamluk',
  Morocco: 'maghreb', Algeria: 'maghreb', Tunisia: 'maghreb',
  Senegal: 'sahel', Nigeria: 'sahel', Mali: 'sahel', Niger: 'sahel', Mauritania: 'sahel', Guinea: 'sahel', Ghana: 'sahel',
  Indonesia: 'nusantara', Malaysia: 'nusantara', Myanmar: 'nusantara', Brunei: 'nusantara', Singapore: 'nusantara', Philippines: 'nusantara', Thailand: 'nusantara',
  China: 'chinese',
};
const styleOf = country => STYLE_OF[country] || 'city';

function windowSVG(d, id, { only, view = '0 0 120 196', corner = 'plain', mosque = 'persian', outline } = {}) {
  const on = k => !only || only.includes(k);
  const inner = (on('sky') ? sky(id, d) : `<rect width="120" height="196" fill="#0c0b0a"/>`) + (on('skyline') ? skylineV(id, d, mosque) : '')
    + `<rect width="120" height="196" fill="url(#ish${id})"/><rect width="120" height="196" fill="url(#ishL${id})"/>`;
  return `<svg viewBox="${view}">${defs(id, d)}
    ${on('frame') ? frame(id) : ''}${on('spandrels') ? CORNERS[corner](id) : ''}${on('reveal') ? reveal(id, d) : ''}
    ${on('sky') || on('skyline') ? `<g clip-path="url(#cl${id})">${inner}</g>` : ''}
    ${on('reveal') ? edges(id) : ''}${on('columns') ? columns(id) : ''}${on('arch') ? archMoulding(id) : ''}${on('sill') ? sill(id) : ''}
    ${outline ? `<path d="${LOBED}" fill="none" stroke="${outline}" stroke-width="1.4"/>` : ''}</svg>`;
}


export { windowSVG, styleOf };
