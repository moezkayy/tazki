import { useEffect, useMemo, useRef, useState } from 'react';
import { geoEqualEarth, geoPath, geoGraticule10 } from 'd3-geo';
import { mesh } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { land, CITIES } from './geo.js';
import { sunPoint, duskLine } from './time.js';
import { cityMaghrib } from './cities.js';

// The live iftar map: real day and night, the sunset edge glowing as it moves west,
// and every city coloured by its own Maghrib (from adhan): iftar now, approaching, fasting, or after iftar.

const RAD = Math.PI / 180;
const borders = mesh(world, world.objects.countries, (a, b) => a !== b);
const bounds = { type: 'MultiPoint', coordinates: [] };
for (let lng = -180; lng <= 180; lng += 5) bounds.coordinates.push([lng, 78], [lng, -56]);

export function cityStates(now = new Date()) {
  return CITIES.map((_, i) => {
    const m = cityMaghrib(i, now);
    let state = 'fasting';
    if (m.minsSince >= 0 && m.minsSince <= 25) state = 'iftar';
    else if (m.minsToNext > 0 && m.minsToNext <= 60) state = 'soon';
    else if (m.minsSince > 25 && m.minsSince < 11 * 60) state = 'after';
    return { i, ...m, state };
  });
}

function smooth(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

export default function WorldMap({ width, states, lights = [], me, selected, onSelect, popover }) {
  const canvas = useRef(null);
  const data = useRef({});
  const [proj, setProj] = useState(null);
  const height = Math.round(width * 0.5);
  data.current = { states, lights, me, selected };

  // Projection + static base layer
  const base = useMemo(() => {
    const p = geoEqualEarth().fitSize([width, height], bounds);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = document.createElement('canvas'); c.width = width * dpr; c.height = height * dpr;
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const path = geoPath(p, x);
    const sea = x.createLinearGradient(0, 0, 0, height);
    sea.addColorStop(0, '#100d0b'); sea.addColorStop(1, '#0b0908');
    x.beginPath(); path({ type: 'Sphere' }); x.fillStyle = sea; x.fill();
    x.save(); x.beginPath(); path({ type: 'Sphere' }); x.clip();
    x.beginPath(); path(geoGraticule10()); x.strokeStyle = 'rgba(207,171,131,.05)'; x.lineWidth = .6; x.stroke();
    const ground = x.createLinearGradient(0, 0, 0, height);
    ground.addColorStop(0, '#2f2924'); ground.addColorStop(1, '#27221e');
    x.beginPath(); path(land); x.fillStyle = ground; x.fill();
    x.beginPath(); path(borders); x.strokeStyle = 'rgba(207,171,131,.13)'; x.lineWidth = .5; x.stroke();
    x.beginPath(); path(land); x.strokeStyle = 'rgba(207,171,131,.28)'; x.lineWidth = .7; x.stroke();
    x.restore();
    x.beginPath(); path({ type: 'Sphere' }); x.strokeStyle = 'rgba(207,171,131,.30)'; x.lineWidth = 1; x.stroke();
    return { p, c, dpr };
  }, [width, height]);

  useEffect(() => { setProj(() => base.p); }, [base]);

  // Day / night shading and the dusk glow, rebuilt every 20 seconds
  const shade = useRef({ at: 0 });
  function buildShade(now) {
    const { p } = base;
    const k = 3, W = Math.ceil(width / k), H = Math.ceil(height / k);
    const night = new ImageData(W, H), glow = new ImageData(W, H);
    const [sl, sd] = sunPoint(now);
    const sun = [Math.cos(sd * RAD) * Math.cos(sl * RAD), Math.sin(sd * RAD), -Math.cos(sd * RAD) * Math.sin(sl * RAD)];
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const ll = p.invert([xx * k + k / 2, y * k + k / 2]);
      if (!ll || !isFinite(ll[0])) continue;
      const la = ll[1] * RAD, lo = ll[0] * RAD;
      const n = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
      const s = n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2];
      const east = [n[2], 0, -n[0]]; const el = Math.hypot(east[0], east[2]) || 1;
      const dusk = smooth(0.12, -0.12, (east[0] * sun[0] + east[2] * sun[2]) / el);
      const o = (y * W + xx) * 4;
      const nt = smooth(0.03, -0.14, s);
      night.data[o] = 4; night.data[o + 1] = 3; night.data[o + 2] = 6; night.data[o + 3] = 150 * nt;
      const mag = Math.exp(-(((s + 0.0145) / 0.024) ** 2));
      const wide = Math.exp(-(((s + 0.035) / 0.11) ** 2));
      const day = smooth(-0.02, 0.4, s);
      const g = dusk * (mag * 0.85 + wide * 0.32) + (1 - dusk) * wide * 0.08;
      glow.data[o] = 236; glow.data[o + 1] = 160 + 30 * mag; glow.data[o + 2] = 96 + 20 * mag;
      glow.data[o + 3] = 255 * Math.min(1, g * 0.62 + day * 0.035);
    }
    const mk = (img) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(img, 0, 0); return c; };
    shade.current = { at: +now, night: mk(night), glow: mk(glow) };
  }

  useEffect(() => {
    const cv = canvas.current; const ctx = cv.getContext('2d');
    const { p, c: baseCanvas, dpr } = base;
    cv.width = width * dpr; cv.height = height * dpr;
    const path = geoPath(p, ctx);
    buildShade(new Date());
    let raf, last = 0;
    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (t - last < 33 || document.hidden) return; last = t;
      const now = new Date();
      if (+now - shade.current.at > 20000) buildShade(now);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(baseCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save(); ctx.beginPath(); path({ type: 'Sphere' }); ctx.clip();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(shade.current.night, 0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(shade.current.glow, 0, 0, width, height);
      // The sunset line itself, with a slow shimmer travelling along it
      const line = duskLine(now, 1);
      if (line.length > 1) {
        ctx.beginPath(); path({ type: 'LineString', coordinates: line });
        ctx.strokeStyle = 'rgba(245,200,130,.55)'; ctx.lineWidth = 1.1; ctx.stroke();
        const k = Math.floor(((t / 90) % line.length));
        const seg = line.slice(Math.max(0, k - 6), k + 1);
        if (seg.length > 1) { ctx.beginPath(); path({ type: 'LineString', coordinates: seg }); ctx.strokeStyle = 'rgba(255,230,180,.9)'; ctx.lineWidth = 2; ctx.stroke(); }
      }
      ctx.globalCompositeOperation = 'source-over';

      const d = data.current, pulse = (ph) => 0.5 + 0.5 * Math.sin(t / 520 + ph);
      // Carries in the last day: small sparks
      for (const l of d.lights || []) {
        const q = p([l.lng, l.lat]); if (!q) continue;
        ctx.beginPath(); ctx.arc(q[0], q[1], 1.4, 0, 7); ctx.fillStyle = 'rgba(255,214,150,.85)'; ctx.fill();
      }
      // Cities
      const labels = [];
      for (const s of d.states || []) {
        const c = CITIES[s.i]; const q = p([c[3], c[2]]); if (!q) continue;
        const [x, y] = q;
        if (s.state === 'iftar') {
          const r = 3 + 2.2 * pulse(s.i);
          const g = ctx.createRadialGradient(x, y, 0, x, y, 16 + r * 2);
          g.addColorStop(0, 'rgba(255,205,120,.75)'); g.addColorStop(1, 'rgba(255,190,100,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16 + r * 2, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fillStyle = '#fff1d6'; ctx.fill();
          labels.push({ x, y, s, pri: 0 + s.minsSince / 100 });
        } else if (s.state === 'soon') {
          const a = 0.45 + 0.4 * (1 - s.minsToNext / 60);
          ctx.beginPath(); ctx.arc(x, y, 5 + 1.5 * pulse(s.i), 0, 7); ctx.strokeStyle = `rgba(232,170,95,${a})`; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 2.1, 0, 7); ctx.fillStyle = `rgba(240,190,120,${a + .2})`; ctx.fill();
          labels.push({ x, y, s, pri: 1 + s.minsToNext / 100 });
        } else if (s.state === 'after') {
          const a = Math.max(0.1, 0.42 - s.minsSince / 60 * 0.06);
          ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fillStyle = `rgba(150,132,110,${a})`; ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fillStyle = 'rgba(239,227,207,.5)'; ctx.fill();
        }
      }
      // You
      if (d.me) { const q = p(d.me); if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 5.5, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2; ctx.stroke(); } }
      // Selected
      if (d.selected != null) {
        const c = CITIES[d.selected]; const q = p([c[3], c[2]]);
        if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 9 + 2 * pulse(0), 0, 7); ctx.strokeStyle = 'rgba(255,240,210,.9)'; ctx.lineWidth = 1.2; ctx.stroke(); }
      }
      // Labels, most urgent first, without overlaps
      ctx.restore();
      labels.sort((a, b) => a.pri - b.pri);
      const placed = []; const fs = width < 600 ? 11 : 13;
      ctx.font = `600 ${fs}px "Cormorant Garamond", Georgia, serif`;
      for (const l of labels.slice(0, width < 600 ? 4 : 9)) {
        const name = CITIES[l.s.i][0];
        const sub = l.s.state === 'iftar' ? 'iftar now' : `${l.s.minsToNext}m`;
        const text = `${name} · ${sub}`;
        const w = ctx.measureText(text).width + 12, h = fs + 8;
        let bx = l.x + 9, by = l.y - h / 2;
        if (bx + w > width - 4) bx = l.x - 9 - w;
        const box = [bx, by, w, h];
        if (placed.some((b) => !(box[0] > b[0] + b[2] || box[0] + box[2] < b[0] || box[1] > b[1] + b[3] || box[1] + box[3] < b[1]))) continue;
        placed.push(box);
        ctx.fillStyle = 'rgba(14,12,10,.72)'; roundRect(ctx, bx, by, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = l.s.state === 'iftar' ? 'rgba(255,205,120,.55)' : 'rgba(232,170,95,.3)'; ctx.lineWidth = .8; ctx.stroke();
        ctx.fillStyle = l.s.state === 'iftar' ? '#ffe2ad' : 'rgba(240,215,180,.9)';
        ctx.textBaseline = 'middle'; ctx.fillText(text, bx + 6, by + h / 2 + .5);
      }
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  function pick(e) {
    const r = canvas.current.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = width < 600 ? 22 : 16;
    CITIES.forEach((c, i) => { const q = base.p([c[3], c[2]]); if (!q) return; const dd = Math.hypot(q[0] - x, q[1] - y); if (dd < bd) { bd = dd; best = i; } });
    return best;
  }

  const sel = selected != null && proj ? proj([CITIES[selected][3], CITIES[selected][2]]) : null;
  return (
    <div className="world-map" style={{ width, height }}>
      <canvas ref={canvas} style={{ width, height }} role="img" aria-label="World map showing where Maghrib is happening now"
        onClick={(e) => onSelect?.(pick(e))}
        onMouseMove={(e) => { e.currentTarget.style.cursor = pick(e) != null ? 'pointer' : 'default'; }} />
      {sel && popover && (
        <div className={'map-pop' + (sel[0] > width * 0.6 ? ' left' : '') + (sel[1] > height * 0.55 ? ' up' : '')} style={{ left: sel[0], top: sel[1] }}>
          {popover}
        </div>
      )}
    </div>
  );
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
