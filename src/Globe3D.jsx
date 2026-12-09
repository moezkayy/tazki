import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { geoEquirectangular, geoPath, geoGraticule10 } from 'd3-geo';
import { mesh } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { land, CITIES } from './geo.js';
import { sunPoint } from './time.js';

// Tazki's own globe: a texture drawn from Natural Earth outlines, a day/night shader whose
// dusk edge glows where Maghrib is arriving, an atmosphere, stars, city markers and arcs.

const RAD = Math.PI / 180;
// Same mapping as THREE.SphereGeometry's UVs: longitude 0 faces +X, 90°E faces -Z.
export function vec(lat, lng, r = 1) {
  const la = lat * RAD, lo = lng * RAD;
  return new THREE.Vector3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r);
}

let textureCache;
function earthTexture() {
  if (textureCache) return textureCache;
  const W = 2048, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  const path = geoPath(proj, x);
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  // R: land
  x.fillStyle = '#ff0000'; x.beginPath(); path(land); x.fill();
  // G: borders and graticule, drawn additively
  x.globalCompositeOperation = 'lighter';
  x.strokeStyle = 'rgba(0,150,0,1)'; x.lineWidth = 1.1; x.beginPath(); path(mesh(world, world.objects.countries, (a, b) => a !== b)); x.stroke();
  x.strokeStyle = 'rgba(0,55,0,1)'; x.lineWidth = 0.8; x.beginPath(); path(geoGraticule10()); x.stroke();
  // B: stylised settlement lights, scattered on land and gathered around cities
  const img = x.getImageData(0, 0, W, H).data;
  const onLand = (px, py) => img[(Math.floor(py) * W + Math.floor(px)) * 4] > 128;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 52000; i++) {
    const px = rnd() * W, py = (0.12 + rnd() * 0.68) * H;
    if (!onLand(px, py)) continue;
    const a = 0.10 + Math.pow(rnd(), 2) * 0.5;
    x.fillStyle = `rgba(0,0,255,${a})`; x.fillRect(px, py, 1.2, 1.2);
  }
  for (const [, , lat, lng] of CITIES) {
    const [cx, cy] = proj([lng, lat]);
    for (let k = 0; k < 90; k++) {
      const r = Math.pow(rnd(), 2) * 22, t = rnd() * Math.PI * 2;
      const px = cx + Math.cos(t) * r, py = cy + Math.sin(t) * r * 0.8;
      if (!onLand(px, py)) continue;
      x.fillStyle = `rgba(0,0,255,${0.35 + rnd() * 0.55})`; x.fillRect(px, py, 1.5, 1.5);
    }
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, 10);
    g.addColorStop(0, 'rgba(0,0,255,.9)'); g.addColorStop(1, 'rgba(0,0,255,0)');
    x.fillStyle = g; x.fillRect(cx - 10, cy - 10, 20, 20);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  textureCache = tex;
  return tex;
}

const earthVert = /* glsl */`
  varying vec2 vUv; varying vec3 vN; varying vec3 vViewN;
  void main() {
    vUv = uv; vN = normalize(position);
    vViewN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const earthFrag = /* glsl */`
  uniform sampler2D map; uniform vec3 sunDir; uniform float time; uniform float light;
  uniform vec3 oceanDay, landDay, oceanNight, landNight, gold, rose, plum;
  varying vec2 vUv; varying vec3 vN; varying vec3 vViewN;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec4 t = texture2D(map, vUv);
    float landM = smoothstep(.35, .65, t.r);
    float border = t.g; float lights = t.b;
    vec3 n = normalize(vN);
    float s = dot(n, sunDir);                       // sine of the sun's altitude
    vec3 east = normalize(cross(vec3(0., 1., 0.), n));
    float dusk = smoothstep(.12, -.12, dot(east, sunDir)); // 1 where the sun is setting
    float day = smoothstep(-.10, .28, s);

    vec3 dayCol = mix(oceanDay, landDay, landM);
    dayCol += border * gold * .10 * landM + border * .025;
    dayCol += gold * landM * .10 * smoothstep(.0, .9, s);           // warm sunlight on land
    vec3 nightCol = mix(oceanNight, landNight, landM) + border * gold * .06;
    vec3 col = mix(nightCol, dayCol, day);

    // Maghrib: the sun just below the horizon (about -0.8 degrees), glowing on the dusk side.
    float mag = exp(-pow((s + .0145) / .03, 2.));
    float wide = exp(-pow((s + .03) / .14, 2.));
    col += dusk * (mag * mix(rose, gold, .6) * (.38 + .2 * landM) + wide * mix(plum, gold, .25) * .26);
    col += (1. - dusk) * wide * vec3(.10, .12, .20) * .5;  // a cooler, quieter dawn

    // Lights come on through dusk and stay through the night
    float nightness = smoothstep(.02, -.10, s);
    float flicker = .85 + .15 * sin(time * 1.7 + vUv.x * 900.);
    col += lights * mix(.22, 1.35, nightness) * gold * flicker;

    // Limb: darker edges for depth, and a gold rim where the sun lights the edge of the Earth
    float rim = 1. - max(dot(normalize(vViewN), vec3(0., 0., 1.)), 0.);
    col *= mix(1., .5, pow(rim, 2.5));
    col += gold * pow(rim, 5.) * smoothstep(-.1, .6, s) * .42;
    col += (hash(vUv * 900. + time) - .5) * .012;   // grain, like the rest of the app
    gl_FragColor = vec4(col * light, 1.);
  }`;

const cloudFrag = /* glsl */`
  uniform vec3 sunDir, gold, rose; uniform float time; varying vec3 vN; varying vec3 vViewN;
  float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float n3(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = .5, v = 0.; for (int k = 0; k < 5; k++) { v += a * n3(p); p = p * 2.03 + 1.7; a *= .5; } return v; }
  void main() {
    vec3 n = normalize(vN);
    float c = cos(time * .006), sn = sin(time * .006);
    vec3 p = vec3(n.x * c - n.z * sn, n.y, n.x * sn + n.z * c);
    float band = .55 + .45 * smoothstep(.0, .5, abs(n.y));        // fewer clouds at the equator
    float d = fbm(p * 3.2 + vec3(0., time * .004, 0.));
    float a = smoothstep(.52, .78, d * band + .08) * .5;
    float s = dot(n, sunDir);
    float lit = smoothstep(-.12, .35, s);
    vec3 east = normalize(cross(vec3(0., 1., 0.), n));
    float dusk = smoothstep(.12, -.12, dot(east, sunDir)) * exp(-pow((s + .01) / .08, 2.));
    vec3 col = mix(vec3(.05, .045, .04), vec3(.62, .58, .52), lit) + mix(rose, gold, .5) * dusk * .55;
    float rim = 1. - max(dot(normalize(vViewN), vec3(0., 0., 1.)), 0.);
    a *= (.25 + .75 * lit) * (1. - pow(rim, 3.) * .6);
    gl_FragColor = vec4(col, a);
  }`;

const atmoVert = /* glsl */`
  varying vec3 vViewN; varying vec3 vN;
  void main() { vViewN = normalize(normalMatrix * normal); vN = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const atmoFrag = /* glsl */`
  uniform vec3 sunDir, rose, plum, gold; varying vec3 vViewN; varying vec3 vN;
  void main() {
    float i = pow(max(.66 - dot(normalize(vViewN), vec3(0., 0., 1.)), 0.), 3.2);
    float s = dot(normalize(vN), sunDir);
    vec3 east = normalize(cross(vec3(0., 1., 0.), normalize(vN)));
    float dusk = smoothstep(.2, -.2, dot(east, sunDir));
    float edge = exp(-pow(s / .35, 2.));
    float sun = smoothstep(-.25, .6, s);
    vec3 c = mix(plum * .6, gold, sun);
    c = mix(c, mix(rose, gold, .5), dusk * edge);
    gl_FragColor = vec4(c, 1.) * i * (.16 + .5 * sun + .32 * dusk * edge);
  }`;

const pointVert = /* glsl */`
  attribute float size; attribute vec3 color; attribute float phase;
  uniform float time; uniform float scale; varying vec3 vColor; varying float vA;
  void main() {
    vColor = color;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // fade markers on the far limb
    vec3 nView = normalize(normalMatrix * normalize(position));
    vA = smoothstep(.0, .25, nView.z);
    float pulse = phase < 0. ? 1. : .75 + .45 * sin(time * 2.4 + phase);
    gl_PointSize = size * pulse * scale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const pointFrag = /* glsl */`
  varying vec3 vColor; varying float vA;
  void main() {
    vec2 d = gl_PointCoord - .5; float r = length(d);
    float core = smoothstep(.22, .0, r); float halo = smoothstep(.5, .0, r) * .45;
    float a = (core + halo) * vA; if (a < .01) discard;
    gl_FragColor = vec4(vColor * (core * 1.4 + halo), a);
  }`;

function readColors(el) {
  const cs = getComputedStyle(el);
  const c = (n, f) => new THREE.Color(cs.getPropertyValue(n).trim() || f);
  return {
    oceanDay: c('--g-ocean-day', '#1b1622'), landDay: c('--g-land-day', '#5b4955'),
    oceanNight: c('--g-ocean-night', '#07060a'), landNight: c('--g-land-night', '#15111a'),
    gold: c('--g-gold', '#d6a85e'), rose: c('--g-rose', '#d98a86'), plum: c('--g-plum', '#5a2f4a'),
    marker: c('--g-marker', '#efe3cf'), me: c('--g-me', '#ffffff'),
  };
}

export const supportsWebGL = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
})();

/**
 * props: size, center [lng,lat], me [lng,lat], lights [{lat,lng,t}], arcs {from:[lng,lat], to:[[lng,lat]]},
 * cities (show selectable cities), selected (city index), onSelect(index|null), maghribSoon(index) -> bool
 */
export default function Globe3D({ size, center, me, lights = [], arcs = null, routes = null, cities = true, selected = null, onSelect, maghribSoon }) {
  const mount = useRef(null);
  const api = useRef({});
  const props = useRef({});
  props.current = { lights, arcs, routes, me, selected, onSelect, maghribSoon, cities };

  useEffect(() => {
    const el = mount.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = 'pan-y';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0, 4.9);
    const col = readColors(el);

    const globe = new THREE.Group(); scene.add(globe);
    const uniforms = {
      map: { value: earthTexture() }, sunDir: { value: new THREE.Vector3(1, 0, 0) }, time: { value: 0 }, light: { value: 1 },
      oceanDay: { value: col.oceanDay }, landDay: { value: col.landDay }, oceanNight: { value: col.oceanNight }, landNight: { value: col.landNight },
      gold: { value: col.gold }, rose: { value: col.rose }, plum: { value: col.plum },
    };
    const segs = size < 360 ? 96 : 144;
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, segs, segs / 2), new THREE.ShaderMaterial({ uniforms, vertexShader: earthVert, fragmentShader: earthFrag }));
    globe.add(earth);

    const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.045, 96, 48), new THREE.ShaderMaterial({
      uniforms: { sunDir: uniforms.sunDir, rose: uniforms.rose, plum: uniforms.plum, gold: uniforms.gold },
      vertexShader: atmoVert, fragmentShader: atmoFrag, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    }));
    globe.add(atmo);

    // Clouds: drifting fractal noise, lit by the real sun, amber at dusk, nearly invisible at night
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.012, segs, segs / 2), new THREE.ShaderMaterial({
      uniforms: { sunDir: uniforms.sunDir, time: uniforms.time, gold: uniforms.gold, rose: uniforms.rose },
      vertexShader: earthVert, fragmentShader: cloudFrag, transparent: true, depthWrite: false,
    }));
    globe.add(clouds);

    // Stars, fixed to the sky rather than the Earth
    {
      const n = 700, pos = new Float32Array(n * 3), sz = new Float32Array(n), c = new Float32Array(n * 3), ph = new Float32Array(n);
      let seed = 11; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < n; i++) {
        const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, -r()).normalize().multiplyScalar(14 + r() * 6);
        pos.set([v.x, v.y, v.z], i * 3); sz[i] = 6 + r() * 14; ph[i] = r() * 6.28;
        const w = 0.35 + r() * 0.4; c.set([w, w * 0.94, w * 0.86], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
      scene.add(new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { time: uniforms.time, scale: { value: 1 } }, vertexShader: pointVert,
        fragmentShader: pointFrag.replace('float a = (core + halo) * vA;', 'float a = (core + halo) * .8;'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    }

    // Markers: cities, carries ("lights"), and you
    const markerMat = new THREE.ShaderMaterial({ uniforms: { time: uniforms.time, scale: { value: 1 } }, vertexShader: pointVert, fragmentShader: pointFrag,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const markers = new THREE.Points(new THREE.BufferGeometry(), markerMat);
    globe.add(markers);

    // Arcs: great circles lifted off the surface, with a travelling head
    const arcGroup = new THREE.Group(); globe.add(arcGroup);
    let arcHeads = [];

    function buildMarkers() {
      const p = props.current, list = [];
      if (p.cities) CITIES.forEach((c, i) => {
        const soon = p.maghribSoon?.(i);
        const sel = p.selected === i;
        list.push({ v: vec(c[2], c[3], 1.006), size: sel ? 64 : soon ? 46 : 20, color: sel ? col.me : soon ? col.gold : col.marker.clone().multiplyScalar(0.55), phase: soon || sel ? i : -1 });
      });
      for (const [f, t] of p.routes || []) for (const q of [f, t]) list.push({ v: vec(q[1], q[0], 1.008), size: 44, color: col.gold, phase: q[0] });
      for (const l of p.lights || []) list.push({ v: vec(l.lat, l.lng, 1.008), size: 40, color: col.gold.clone().lerp(col.rose, 0.25), phase: l.lng });
      if (p.me) list.push({ v: vec(p.me[1], p.me[0], 1.01), size: 54, color: col.me, phase: 0.5 });
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(list.length * 3), sz = new Float32Array(list.length), c = new Float32Array(list.length * 3), ph = new Float32Array(list.length);
      list.forEach((m, i) => { pos.set([m.v.x, m.v.y, m.v.z], i * 3); sz[i] = m.size; c.set([m.color.r, m.color.g, m.color.b], i * 3); ph[i] = m.phase; });
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
      markers.geometry.dispose(); markers.geometry = g;
    }

    function buildArcs() {
      arcGroup.clear(); arcHeads = [];
      const a = props.current.arcs, r = props.current.routes;
      const pairs = r ? r : a?.from ? a.to.map((t) => [a.from, t]) : [];
      const seen = new Set();
      pairs.forEach(([f, t], i) => {
        const k = f.join() + '>' + t.join(); if (seen.has(k) || (f[0] === t[0] && f[1] === t[1])) return; seen.add(k);
        const from = vec(f[1], f[0], 1).normalize();
        const [lng, lat] = t;
        const to = vec(lat, lng, 1).normalize();
        const ang = from.angleTo(to); const pts = [];
        for (let k = 0; k <= 64; k++) {
          const t = k / 64; const q = new THREE.Vector3().copy(from).lerp(to, t).normalize();
          if (ang > 0.0001) { const s = Math.sin(ang); q.copy(from).multiplyScalar(Math.sin((1 - t) * ang) / s).add(to.clone().multiplyScalar(Math.sin(t * ang) / s)); }
          pts.push(q.multiplyScalar(1.004 + Math.sin(Math.PI * t) * (0.06 + ang * 0.08)));
        }
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        arcGroup.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: col.gold, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })));
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), new THREE.MeshBasicMaterial({ color: col.me }));
        arcGroup.add(head); arcHeads.push({ head, pts, offset: i * 0.13 });
      });
    }

    // Orientation: yaw so a longitude faces the camera, pitch towards a latitude
    const target = { lng: center ? center[0] : 0, lat: center ? Math.max(-35, Math.min(35, center[1])) : 15 };
    const cur = { ...target };
    let drag = null, idleUntil = 0, auto = true;
    api.current.focus = (lng, lat) => { target.lng = lng; target.lat = Math.max(-50, Math.min(50, lat)); idleUntil = performance.now() + 6000; };

    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
    function pick(clientX, clientY) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(earth)[0];
      if (!hit) return null;
      const p = globe.worldToLocal(hit.point.clone()).normalize();
      const lat = Math.asin(p.y) / RAD, lng = Math.atan2(-p.z, p.x) / RAD;
      let best = null, bd = 9;
      CITIES.forEach((c, i) => { const d = vec(c[2], c[3]).angleTo(vec(lat, lng)) / RAD; if (d < bd) { bd = d; best = i; } });
      return best;
    }

    const el2 = renderer.domElement;
    const down = (e) => { const p = e.touches ? e.touches[0] : e; drag = { x: p.clientX, y: p.clientY, lng: cur.lng, lat: cur.lat, moved: false }; };
    const move = (e) => {
      const p = e.touches ? e.touches[0] : e;
      if (!drag) { if (!e.touches && props.current.cities) el2.style.cursor = pick(p.clientX, p.clientY) != null ? 'pointer' : 'grab'; return; }
      const dx = p.clientX - drag.x, dy = p.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      const k = 180 / (size * 1.1);
      cur.lng = target.lng = drag.lng - dx * k; cur.lat = target.lat = Math.max(-60, Math.min(60, drag.lat + dy * k));
      if (e.cancelable && drag.moved) e.preventDefault();
    };
    const up = (e) => {
      if (!drag) return;
      if (!drag.moved && props.current.cities && props.current.onSelect) {
        const p = e.changedTouches ? e.changedTouches[0] : e;
        const i = pick(p.clientX, p.clientY);
        props.current.onSelect(i);
        if (i != null) api.current.focus(CITIES[i][3], CITIES[i][2]);
      }
      drag = null; idleUntil = performance.now() + 4000;
    };
    el2.addEventListener('mousedown', down); el2.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move); el2.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', up); el2.addEventListener('touchend', up);

    function resize() {
      const w = el.clientWidth || size, h = el.clientHeight || size;
      renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
      camera.aspect = w / h; camera.updateProjectionMatrix();
      markerMat.uniforms.scale.value = h * renderer.getPixelRatio() * 0.42 / 600 * 4.9;
    }
    resize();
    const ro = new ResizeObserver(resize); ro.observe(el);

    let raf, last = performance.now(), visible = true, sunT = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) { last = t; return; }
      const dt = Math.min(64, t - last); last = t;
      uniforms.time.value = t / 1000;
      if (t - sunT > 1000) { const [sl, sd] = sunPoint(new Date()); uniforms.sunDir.value.copy(vec(sd, sl)).normalize(); sunT = t; }
      if (auto && !drag && t > idleUntil) target.lng += dt * 0.0035; // slow drift east, so the sunset sweeps across
      cur.lng += (target.lng - cur.lng) * 0.06; cur.lat += (target.lat - cur.lat) * 0.06;
      globe.rotation.set(cur.lat * RAD, (-90 - cur.lng) * RAD, 0);
      for (const h of arcHeads) {
        const u = ((t / 2600 + h.offset) % 1); const i = Math.floor(u * (h.pts.length - 1));
        h.head.position.copy(h.pts[i]);
      }
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    api.current.rebuild = () => { buildMarkers(); buildArcs(); };
    api.current.rebuild();

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el2.removeEventListener('mousedown', down); el2.removeEventListener('touchstart', down);
      window.removeEventListener('mousemove', move); el2.removeEventListener('touchmove', move);
      window.removeEventListener('mouseup', up); el2.removeEventListener('touchend', up);
      renderer.dispose(); el.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild markers when data changes
  const key = JSON.stringify([lights.length, lights[0]?.t, arcs?.to?.length, routes?.length, me, selected, cities]);
  useEffect(() => { api.current.rebuild?.(); }, [key]);
  // Refresh "Maghrib soon" highlights every minute
  useEffect(() => { const t = setInterval(() => api.current.rebuild?.(), 60000); return () => clearInterval(t); }, []);

  return <div ref={mount} className="globe3d" style={{ width: size, height: size }} role="img" aria-label="Globe showing the sunset line, where Maghrib is arriving, and where duas were carried" />;
}

// Shared with the live iftar globe so both look the same.
export { earthTexture, earthVert, earthFrag, atmoVert, atmoFrag, cloudFrag, readColors };
