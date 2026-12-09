import { useEffect, useRef } from 'react';
import { geoOrthographic, geoPath, geoCircle, geoGraticule10, geoInterpolate, geoDistance } from 'd3-geo';
import { land } from './geo.js';
import { sunPoint, duskLine } from './time.js';

function cssVar(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }

// A slowly turning Earth: night side, the moving sunset line, and lights where duas were carried.
export default function Globe({ center, lights = [], arcs = null, me = null, size = 320, spin = true }) {
  const ref = useRef(null);
  const state = useRef({ lng: center ? -center[0] : 0, lat: center ? -Math.max(-35, Math.min(35, center[1])) : -15, drag: null, idle: 0 });
  const data = useRef({ lights, arcs, me });
  data.current = { lights, arcs, me };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr; canvas.height = size * dpr;
    const proj = geoOrthographic().scale(size / 2 - 6).translate([size / 2, size / 2]).clipAngle(90).precision(0.6);
    const path = geoPath(proj, ctx);
    const grat = geoGraticule10();
    let raf, last = performance.now();

    function frame(t) {
      const dt = Math.min(64, t - last); last = t;
      const s = state.current;
      if (spin && !s.drag && t > s.idle) s.lng += dt * 0.004;
      proj.rotate([s.lng, s.lat]);

      const c = (n) => cssVar(canvas, n);
      const now = new Date();
      const sun = sunPoint(now);
      const anti = [sun[0] + 180, -sun[1]];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Ocean
      ctx.beginPath(); path({ type: 'Sphere' });
      const g = ctx.createRadialGradient(size * 0.38, size * 0.32, size * 0.05, size / 2, size / 2, size / 2);
      g.addColorStop(0, c('--globe-ocean-hi')); g.addColorStop(1, c('--globe-ocean'));
      ctx.fillStyle = g; ctx.fill();

      ctx.beginPath(); path(grat); ctx.strokeStyle = c('--globe-grid'); ctx.lineWidth = 0.5; ctx.stroke();
      ctx.beginPath(); path(land); ctx.fillStyle = c('--globe-land'); ctx.fill();
      ctx.strokeStyle = c('--globe-coast'); ctx.lineWidth = 0.4; ctx.stroke();

      // Night, with a soft twilight edge
      for (const [r, a] of [[97, 0.14], [94, 0.18], [91, 0.22], [88, 0.3]]) {
        ctx.beginPath(); path(geoCircle().center(anti).radius(r)());
        ctx.fillStyle = c('--globe-night').replace('A', a); ctx.fill();
      }

      // The sunset line, where Maghrib is happening now
      const dusk = duskLine(now, 1);
      if (dusk.length > 1) {
        const line = { type: 'LineString', coordinates: dusk };
        ctx.save();
        ctx.shadowColor = c('--brass'); ctx.shadowBlur = 14;
        ctx.beginPath(); path(line); ctx.strokeStyle = c('--brass'); ctx.lineWidth = 2.4; ctx.globalAlpha = 0.9; ctx.stroke();
        ctx.restore();
      }

      const rot = proj.rotate();
      const visible = (p) => geoDistance(p, [-rot[0], -rot[1]]) < Math.PI / 2 - 0.02;
      const nowS = Date.now() / 1000;

      // Lights: recent carries glow and fade over 24 hours
      for (const l of data.current.lights) {
        const p = [l.lng, l.lat]; if (!visible(p)) continue;
        const [x, y] = proj(p);
        const age = Math.max(0, nowS - (l.t || nowS)) / 86400;
        const pulse = 0.6 + 0.4 * Math.sin(t / 500 + l.lng);
        const r = 1.6 + (1 - age) * 2.2 * pulse;
        ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 7);
        ctx.fillStyle = c('--light-glow'); ctx.globalAlpha = 0.25 * (1 - age * 0.7); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
        ctx.fillStyle = c('--light'); ctx.globalAlpha = 1 - age * 0.6; ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Arcs from where a dua began to everyone who carried it
      const a = data.current.arcs;
      if (a && a.from) {
        const prog = Math.min(1, ((t / 1800) % 1.4));
        a.to.forEach((to, i) => {
          const interp = geoInterpolate(a.from, to);
          const steps = 40, pts = [];
          for (let k = 0; k <= steps; k++) pts.push(interp(k / steps));
          ctx.beginPath(); path({ type: 'LineString', coordinates: pts });
          ctx.strokeStyle = c('--brass'); ctx.globalAlpha = 0.55; ctx.lineWidth = 1.3; ctx.stroke(); ctx.globalAlpha = 1;
          const head = interp(Math.min(1, prog + (i % 5) * 0.05));
          if (visible(head)) { const [x, y] = proj(head); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fillStyle = c('--light'); ctx.fill(); }
          if (visible(to)) { const [x, y] = proj(to); ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fillStyle = c('--light'); ctx.fill(); }
        });
        if (visible(a.from)) {
          const [x, y] = proj(a.from);
          ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.strokeStyle = c('--ink'); ctx.lineWidth = 1.5; ctx.stroke();
        }
      }

      // You
      const me = data.current.me;
      if (me && visible(me)) {
        const [x, y] = proj(me);
        ctx.beginPath(); ctx.arc(x, y, 6 + 3 * Math.sin(t / 400), 0, 7); ctx.strokeStyle = c('--ink'); ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.stroke();
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fillStyle = c('--ink'); ctx.fill();
      }

      // Rim light
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = c('--globe-rim'); ctx.lineWidth = 1; ctx.stroke();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    const down = (e) => { const p = e.touches ? e.touches[0] : e; state.current.drag = { x: p.clientX, y: p.clientY, lng: state.current.lng, lat: state.current.lat }; };
    const move = (e) => {
      const d = state.current.drag; if (!d) return;
      const p = e.touches ? e.touches[0] : e;
      state.current.lng = d.lng + (p.clientX - d.x) * 0.35;
      state.current.lat = Math.max(-60, Math.min(60, d.lat - (p.clientY - d.y) * 0.35));
      if (e.cancelable) e.preventDefault();
    };
    const up = () => { if (state.current.drag) { state.current.drag = null; state.current.idle = performance.now() + 2500; } };
    canvas.addEventListener('mousedown', down); canvas.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move); canvas.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', up); window.addEventListener('touchend', up);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('mousedown', down); canvas.removeEventListener('touchstart', down);
      window.removeEventListener('mousemove', move); canvas.removeEventListener('touchmove', move);
      window.removeEventListener('mouseup', up); window.removeEventListener('touchend', up);
    };
  }, [size, spin]);

  return <canvas ref={ref} className="globe" style={{ width: size, height: size }} aria-label="Globe showing the sunset line and duas being carried" role="img" />;
}
