import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { land, CITIES } from './geo.js';
import { sunPoint, duskLine } from './time.js';
import { earthTexture, earthVert, earthFrag, atmoVert, atmoFrag, cloudFrag, readColors } from './Globe3D.jsx';

// The live iftar globe (see docs/design-brief.md):
// - land is a field of dots, warm by day, dark by night, lit gold along the Maghrib line
// - it turns with the real Earth so the sunset stays in view
// - only two data marks: gold = iftar now, amber ring = Maghrib within the hour
// - at most three labels; everything else on tap
// - thin arcs for real carries, drawn in and faded

const RAD = Math.PI / 180;
const vec = (lat, lng, r = 1) => {
  const la = lat * RAD, lo = lng * RAD;
  return new THREE.Vector3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r);
};

let maskCache;
function landMask() {
  if (maskCache) return maskCache;
  const W = 1440, H = 720;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  const p = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.beginPath(); geoPath(p, x)(land); x.fill();
  const d = x.getImageData(0, 0, W, H).data;
  maskCache = (lat, lng) => {
    const px = Math.min(W - 1, Math.max(0, Math.floor((lng + 180) / 360 * W)));
    const py = Math.min(H - 1, Math.max(0, Math.floor((90 - lat) / 180 * H)));
    return d[(py * W + px) * 4] > 128;
  };
  return maskCache;
}

function dotField(n) {
  const onLand = landMask(), pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
    const lat = Math.asin(y) / RAD, lng = Math.atan2(-Math.sin(th) * r, Math.cos(th) * r) / RAD;
    if (lat < -60) continue;
    if (onLand(lat, lng)) pts.push(vec(lat, lng, 1.002));
  }
  return pts;
}

const SHARED = /* glsl */`
  uniform vec3 sunDir;
  float sunAlt(vec3 n) { return dot(n, sunDir); }
  float duskSide(vec3 n) { vec3 east = normalize(cross(vec3(0., 1., 0.), n)); return smoothstep(.12, -.12, dot(east, sunDir)); }
`;

const dotVert = SHARED + /* glsl */`
  uniform float scale; uniform float time;
  varying vec3 vColor; varying float vA;
  void main() {
    vec3 n = normalize(position);
    float s = sunAlt(n), dusk = duskSide(n);
    float day = smoothstep(-.1, .3, s);
    float mag = exp(-pow((s + .0145) / .032, 2.)) * dusk;
    float glow = exp(-pow((s + .04) / .11, 2.)) * dusk;
    vec3 c = mix(vec3(.20, .17, .14), vec3(.74, .64, .51), day);
    c = mix(c, vec3(1., .80, .50), clamp(mag * 1.15, 0., 1.));
    c += vec3(.55, .32, .16) * glow * .35;
    vColor = c;
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    vec3 nv = normalize(normalMatrix * n);
    vA = smoothstep(.0, .45, nv.z) * (.75 + .25 * day + .4 * mag);   // thinner at the limb, like atmosphere
    gl_PointSize = scale * (1. + mag * .7) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const dotFrag = /* glsl */`
  varying vec3 vColor; varying float vA;
  void main() {
    float r = length(gl_PointCoord - .5);
    float a = smoothstep(.5, .32, r) * vA;
    if (a < .02) discard;
    gl_FragColor = vec4(vColor, a);
  }`;

const oceanVert = /* glsl */`
  varying vec3 vN; varying vec3 vViewN;
  void main() { vN = normalize(position); vViewN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const oceanFrag = SHARED + /* glsl */`
  varying vec3 vN; varying vec3 vViewN;
  void main() {
    vec3 n = normalize(vN);
    float s = sunAlt(n), dusk = duskSide(n);
    float day = smoothstep(-.12, .4, s);
    vec3 c = mix(vec3(.035, .03, .028), vec3(.085, .072, .06), day);
    c += vec3(.30, .17, .08) * exp(-pow((s + .03) / .09, 2.)) * dusk * .35;
    float rim = 1. - max(dot(normalize(vViewN), vec3(0., 0., 1.)), 0.);
    c += vec3(.85, .66, .40) * pow(rim, 6.) * smoothstep(-.1, .6, s) * .35;
    gl_FragColor = vec4(c, 1.);
  }`;

const haloVert = oceanVert;
const haloFrag = SHARED + /* glsl */`
  varying vec3 vN; varying vec3 vViewN;
  void main() {
    float i = pow(clamp(-normalize(vViewN).z * 2.1, 0., 1.), 3.);   // brightest beside the globe, fading outward
    float s = sunAlt(normalize(vN));
    vec3 c = mix(vec3(.22, .14, .16), vec3(.92, .70, .42), smoothstep(-.3, .5, s));
    gl_FragColor = vec4(c, 1.) * i * (.18 + .3 * smoothstep(-.2, .6, s));
  }`;

const markVert = /* glsl */`
  attribute float size; attribute vec3 color; attribute float kind; uniform float scale; uniform float time;
  varying vec3 vColor; varying float vKind; varying float vA;
  void main() {
    vColor = color; vKind = kind;
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    vec3 nv = normalize(normalMatrix * normalize(position));
    vA = smoothstep(.05, .3, nv.z);
    float pulse = kind < .5 ? (.85 + .25 * sin(time * 2.2 + position.x * 9.)) : 1.;
    gl_PointSize = size * pulse * scale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const markFrag = /* glsl */`
  varying vec3 vColor; varying float vKind; varying float vA;
  void main() {
    float r = length(gl_PointCoord - .5); float a;
    if (vKind < .5) { a = smoothstep(.5, .0, r) * .55 + smoothstep(.13, .07, r); }          // glow + core
    else if (vKind < 1.5) { a = smoothstep(.05, .0, abs(r - .36)) + smoothstep(.12, .06, r); } // ring + dot
    else { a = smoothstep(.05, .0, abs(r - .42)); }                                          // outline (you / selected)
    a *= vA; if (a < .02) discard;
    gl_FragColor = vec4(vColor, a);
  }`;

export default function GlobeLive({ size, states = [], routes = [], me, selected, onSelect, labels = [] }) {
  const mount = useRef(null);
  const labelRefs = useRef([]);
  const props = useRef({});
  props.current = { states, routes, me, selected, onSelect, labels };
  const api = useRef({});

  useEffect(() => {
    const el = mount.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0, 0);
    el.prepend(renderer.domElement);
    const cvs = renderer.domElement; cvs.style.touchAction = 'pan-y'; cvs.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, .1, 100); camera.position.set(0, 0, 4.75);
    const globe = new THREE.Group(); scene.add(globe);
    const sunDir = { value: new THREE.Vector3(1, 0, 0) }, time = { value: 0 }, scale = { value: 1 };

    // The approved look: textured Earth with gold city lights, soft atmosphere, real clouds.
    const col = readColors(el);
    const uniforms = {
      map: { value: earthTexture() }, sunDir, time, light: { value: 1 },
      oceanDay: { value: col.oceanDay }, landDay: { value: col.landDay }, oceanNight: { value: col.oceanNight }, landNight: { value: col.landNight },
      gold: { value: col.gold }, rose: { value: col.rose }, plum: { value: col.plum },
    };
    const ocean = new THREE.Mesh(new THREE.SphereGeometry(1, 144, 72), new THREE.ShaderMaterial({ uniforms, vertexShader: earthVert, fragmentShader: earthFrag }));
    globe.add(ocean);
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.045, 96, 48), new THREE.ShaderMaterial({
      uniforms: { sunDir, rose: uniforms.rose, plum: uniforms.plum, gold: uniforms.gold }, vertexShader: atmoVert, fragmentShader: atmoFrag,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })));
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.012, 128, 64), new THREE.ShaderMaterial({
      uniforms: { sunDir, time, gold: uniforms.gold, rose: uniforms.rose }, vertexShader: earthVert, fragmentShader: cloudFrag, transparent: true, depthWrite: false })));

    const markMat = new THREE.ShaderMaterial({ uniforms: { scale, time }, vertexShader: markVert, fragmentShader: markFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const marks = new THREE.Points(new THREE.BufferGeometry(), markMat); globe.add(marks);

    const arcGroup = new THREE.Group(); globe.add(arcGroup); let arcs = [];

    function buildMarks() {
      const p = props.current, list = [];
      const gold = new THREE.Color('#ffd38a'), amber = new THREE.Color('#e9a35a'), white = new THREE.Color('#fff4e0');
      for (const s of p.states) {
        const c = CITIES[s.i];
        if (s.state === 'iftar') list.push([vec(c[2], c[3], 1.006), 6.4, gold, 0]);
        else if (s.state === 'soon') list.push([vec(c[2], c[3], 1.006), 3.4, amber, 1]);
      }
      if (p.me) list.push([vec(p.me[1], p.me[0], 1.006), 2.6, white, 2]);
      if (p.selected != null) { const c = CITIES[p.selected]; list.push([vec(c[2], c[3], 1.006), 4.2, white, 2]); }
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(list.length * 3), sz = new Float32Array(list.length), col = new Float32Array(list.length * 3), kd = new Float32Array(list.length);
      list.forEach(([v, s, c, k], i) => { pos.set([v.x, v.y, v.z], i * 3); sz[i] = s; col.set([c.r, c.g, c.b], i * 3); kd[i] = k; });
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('kind', new THREE.BufferAttribute(kd, 1));
      marks.geometry.dispose(); marks.geometry = g;
    }

    function buildArcs() {
      arcGroup.clear(); arcs = [];
      const seen = new Set();
      for (const [f, t] of (props.current.routes || [])) {
        const k = f.join() + '>' + t.join(); if (seen.has(k) || (f[0] === t[0] && f[1] === t[1])) continue; seen.add(k);
        if (arcs.length >= 12) break;
        const a = vec(f[1], f[0]).normalize(), b = vec(t[1], t[0]).normalize();
        const ang = a.angleTo(b), N = 80, pts = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N, s = Math.sin(ang) || 1;
          const q = a.clone().multiplyScalar(Math.sin((1 - u) * ang) / s).add(b.clone().multiplyScalar(Math.sin(u * ang) / s));
          pts.push(q.multiplyScalar(1.004 + Math.sin(Math.PI * u) * (.05 + ang * .09)));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setDrawRange(0, 0);
        const mat = new THREE.LineBasicMaterial({ color: '#f2c27e', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
        arcGroup.add(new THREE.Line(geo, mat)); arcs.push({ geo, mat, N, offset: arcs.length * 1.1 });
      }
    }

    // Orientation: follow the sunset unless the person is exploring
    const view = { lng: 0, lat: 18 }, cur = { lng: 0, lat: 18 };
    let drag = null, holdUntil = 0, first = true;
    function sunsetTarget() {
      const line = duskLine(new Date(), 2);
      const at = line.reduce((b, p) => (Math.abs(p[1] - 22) < Math.abs(b[1] - 22) ? p : b), line[0] || [0, 22]);
      return at[0] - 24;   // the Maghrib line sits right of centre, the lit day to its left
    }
    api.current.focus = (lng, lat) => { view.lng = lng; view.lat = Math.max(-40, Math.min(45, lat)); holdUntil = performance.now() + 12000; };

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function pick(cx, cy) {
      const r = cvs.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(ocean)[0]; if (!hit) return null;
      const q = globe.worldToLocal(hit.point.clone()).normalize();
      const lat = Math.asin(q.y) / RAD, lng = Math.atan2(-q.z, q.x) / RAD;
      let best = null, bd = 7;
      CITIES.forEach((c, i) => { const d = vec(c[2], c[3]).angleTo(vec(lat, lng)) / RAD; if (d < bd) { bd = d; best = i; } });
      return best;
    }
    const down = (e) => { const p = e.touches ? e.touches[0] : e; drag = { x: p.clientX, y: p.clientY, lng: cur.lng, lat: cur.lat, moved: false }; };
    const move = (e) => {
      if (!drag) return; const p = e.touches ? e.touches[0] : e;
      const dx = p.clientX - drag.x, dy = p.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      if (!drag.moved) return;
      const k = 170 / size;
      cur.lng = view.lng = drag.lng - dx * k; cur.lat = view.lat = Math.max(-50, Math.min(55, drag.lat + dy * k));
      holdUntil = performance.now() + 7000;
      if (e.cancelable) e.preventDefault();
    };
    const up = (e) => {
      if (!drag) return;
      if (!drag.moved) { const p = e.changedTouches ? e.changedTouches[0] : e; const i = pick(p.clientX, p.clientY); props.current.onSelect?.(i); }
      drag = null;
    };
    cvs.addEventListener('mousedown', down); cvs.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move); cvs.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', up); cvs.addEventListener('touchend', up);

    function resize() {
      const w = el.clientWidth || size, h = el.clientHeight || size;
      renderer.setSize(w, h, false); cvs.style.width = w + 'px'; cvs.style.height = h + 'px';
      camera.aspect = w / h; camera.updateProjectionMatrix();
      scale.value = h * renderer.getPixelRatio() * 0.0165;
    }
    resize(); const ro = new ResizeObserver(resize); ro.observe(el);

    const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
    let raf, visible = true, sunT = -1e9, targetT = -1e9;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      time.value = t / 1000;
      if (t - sunT > 2000) { const [sl, sd] = sunPoint(new Date()); sunDir.value.copy(vec(sd, sl)).normalize(); sunT = t; }
      if (!drag && t > holdUntil && t - targetT > 1000) { view.lng = sunsetTarget(); view.lat = 18; targetT = t; }
      if (first) { cur.lng = view.lng = sunsetTarget(); first = false; }
      const ease = reduce ? 1 : 0.06;
      let d = ((view.lng - cur.lng + 540) % 360) - 180;
      cur.lng += d * ease; cur.lat += (view.lat - cur.lat) * ease;
      globe.rotation.set(cur.lat * RAD, (-90 - cur.lng) * RAD, 0);
      globe.updateMatrixWorld();

      // Arcs: draw in over 2.4s, hold, fade; staggered
      for (const a of arcs) {
        const cyc = ((t / 1000 + a.offset) % 9) / 9; // 9s loop
        const draw = Math.min(1, cyc / .27), fade = cyc > .6 ? Math.max(0, 1 - (cyc - .6) / .35) : 1;
        a.geo.setDrawRange(0, Math.floor(draw * (a.N + 1))); a.mat.opacity = .7 * fade;
      }

      renderer.render(scene, camera);

      // Labels follow their cities; hidden on the far side
      const lb = props.current.labels; camera.getWorldDirection(camDir);
      const w = cvs.clientWidth, h = cvs.clientHeight, placed = [];
      lb.forEach((l, i) => {
        const node = labelRefs.current[i]; if (!node) return;
        const c = CITIES[l.i];
        tmp.copy(vec(c[2], c[3], 1.01)).applyMatrix4(globe.matrixWorld);
        const facing = tmp.clone().normalize().dot(camDir.clone().negate());
        tmp.project(camera);
        const x = (tmp.x * .5 + .5) * w; let y = (-tmp.y * .5 + .5) * h;
        // keep labels apart vertically, and on the side with room
        for (const py of placed) if (Math.abs(py - y) < 28) y = py + (y >= py ? 28 : -28);
        placed.push(y);
        const left = x > w * .58;
        node.classList.toggle('left', left);
        node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        node.style.opacity = facing > .25 ? '1' : '0';
      });
    }
    raf = requestAnimationFrame(frame);

    api.current.rebuildMarks = buildMarks; api.current.rebuildArcs = buildArcs;
    buildMarks(); buildArcs();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      cvs.removeEventListener('mousedown', down); cvs.removeEventListener('touchstart', down);
      window.removeEventListener('mousemove', move); cvs.removeEventListener('touchmove', move);
      window.removeEventListener('mouseup', up); cvs.removeEventListener('touchend', up);
      renderer.dispose(); cvs.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markKey = JSON.stringify([states.map((s) => s.state[0]).join(''), me, selected]);
  useEffect(() => { api.current.rebuildMarks?.(); }, [markKey]);
  useEffect(() => { api.current.rebuildArcs?.(); }, [routes.length]);
  useEffect(() => {
    if (selected != null) api.current.focus?.(CITIES[selected][3], CITIES[selected][2]);
  }, [selected]);

  return (
    <div ref={mount} className="globe-live" style={{ width: size, height: size }} role="img"
      aria-label={labels.length ? `Globe. ${labels.map((l) => l.text).join('. ')}.` : 'Globe showing the sunset moving west'}>
      {labels.map((l, i) => (
        <div key={l.i} ref={(n) => { labelRefs.current[i] = n; }} className={'gl-label ' + l.kind}>
          <span className="gl-tick" /><span className="gl-text">{l.text}</span>
        </div>
      ))}
    </div>
  );
}
