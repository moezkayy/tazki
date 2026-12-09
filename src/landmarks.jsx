// Gold engraved landmark miniatures, drawn for Tazki. Each is built from simple architectural parts
// in a 96 x 64 box, standing on a ground line at y = 58.

const G = 58;
const f = (n) => n.toFixed(1);

// Domes
const onion = (cx, base, w, h) => { const r = w / 2;
  return `M${f(cx - r)},${f(base)} C${f(cx - r * 1.2)},${f(base - h * .48)} ${f(cx - r * .5)},${f(base - h * .8)} ${f(cx)},${f(base - h)} C${f(cx + r * .5)},${f(base - h * .8)} ${f(cx + r * 1.2)},${f(base - h * .48)} ${f(cx + r)},${f(base)} Z`; };
const round = (cx, base, w, h) => `M${f(cx - w / 2)},${f(base)} A${f(w / 2)},${f(h)} 0 0 1 ${f(cx + w / 2)},${f(base)} Z`;
const finial = (cx, top, s = 1) => `M${f(cx)},${f(top)} V${f(top - 4 * s)} M${f(cx - 1.4 * s)},${f(top - 5.5 * s)} a${f(1.6 * s)},${f(1.6 * s)} 0 1 0 ${f(2.8 * s)},0`;
const ribs = (cx, base, w, h, n = 4) => Array.from({ length: n - 1 }, (_, i) => {
  const t = (i + 1) / n, x = cx - w / 2 + w * t;
  return `M${f(x)},${f(base)} Q${f(cx + (x - cx) * .55)},${f(base - h * .75)} ${f(cx)},${f(base - h)}`;
}).join(' ');
// Towers
const minaret = (x, base, h, w) => `M${f(x - w / 2)},${f(base)} V${f(base - h)} H${f(x + w / 2)} V${f(base)} Z `
  + `M${f(x - w * .9)},${f(base - h * .55)} H${f(x + w * .9)} M${f(x - w * .9)},${f(base - h * .8)} H${f(x + w * .9)} `
  + `M${f(x - w * .6)},${f(base - h)} L${f(x)},${f(base - h - w * 2.4)} L${f(x + w * .6)},${f(base - h)} ` + finial(x, base - h - w * 2.4, .7);
const pencil = (x, base, h, w) => `M${f(x - w / 2)},${f(base)} V${f(base - h)} L${f(x)},${f(base - h - w * 4)} L${f(x + w / 2)},${f(base - h)} V${f(base)} `
  + `M${f(x - w)},${f(base - h * .45)} H${f(x + w)} M${f(x - w)},${f(base - h * .72)} H${f(x + w)} M${f(x - w)},${f(base - h * .92)} H${f(x + w)}`;
const chhatri = (x, top, w) => `M${f(x - w / 2)},${f(top)} V${f(top - w * .5)} H${f(x + w / 2)} V${f(top)} ` + onion(x, top - w * .5, w * 1.1, w * .9) + ' ' + finial(x, top - w * 1.4, .5);
const arches = (x0, x1, base, h, n) => Array.from({ length: n }, (_, i) => {
  const w = (x1 - x0) / n, x = x0 + w * i + w * .2, ww = w * .6;
  return `M${f(x)},${f(base)} V${f(base - h * .55)} Q${f(x)},${f(base - h)} ${f(x + ww / 2)},${f(base - h * 1.12)} Q${f(x + ww)},${f(base - h)} ${f(x + ww)},${f(base - h * .55)} V${f(base)}`;
}).join(' ');
const box = (x0, y0, x1, y1) => `M${f(x0)},${f(y1)} V${f(y0)} H${f(x1)} V${f(y1)} Z`;

// Each landmark: { line: path drawn in gold; fill: soft-filled shapes underneath; accent: brighter pieces }
const L = {
  makkah: { // the Kaaba with the clock tower behind
    fill: box(26, 34, 60, G) + ' ' + box(66, 14, 78, G),
    line: box(66, 14, 78, G) + ` M72,14 V5 M69.5,5 h5 ` + `M72,22 m-4,0 a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0 `
      + box(26, 34, 60, G) + ` M26,40 H60 M30,40 V58 M38,44 h8`,
    accent: `M26,37 H60 V41 H26 Z`,
  },
  madinah: { // the Green Dome between two minarets
    fill: box(22, 40, 74, G) + ' ' + onion(48, 40, 26, 22),
    line: box(22, 40, 74, G) + ' ' + box(38, 34, 58, 40) + ' ' + onion(48, 34, 22, 20) + ' ' + ribs(48, 34, 22, 20) + ' ' + finial(48, 14)
      + ' ' + minaret(16, G, 34, 4) + ' ' + minaret(80, G, 34, 4) + ' ' + arches(24, 72, G, 10, 5),
    accent: onion(48, 34, 22, 20),
  },
  alquds: { // the Dome of the Rock: octagon, drum, golden dome
    fill: box(20, 40, 76, G),
    line: box(20, 40, 76, G) + ` M20,44 H76 ` + arches(22, 74, G, 9, 6) + ' ' + box(34, 32, 62, 40) + ' ' + round(48, 32, 28, 16) + ' ' + finial(48, 16),
    accent: round(48, 32, 28, 16),
  },
  istanbul: { // cascading domes and slender pencil minarets
    fill: box(26, 42, 70, G),
    line: box(26, 42, 70, G) + ' ' + round(48, 42, 30, 16) + ' ' + finial(48, 26) + ' ' + round(33, 42, 12, 7) + ' ' + round(63, 42, 12, 7)
      + ' ' + round(48, 30, 16, 6) + ' ' + pencil(14, G, 30, 3) + ' ' + pencil(22, G, 24, 2.6) + ' ' + pencil(74, G, 24, 2.6) + ' ' + pencil(82, G, 30, 3)
      + ' ' + arches(28, 68, G, 8, 4),
    accent: round(48, 42, 30, 16),
  },
  lahore: { // three white domes and octagonal corner minarets
    fill: box(20, 42, 76, G),
    line: box(20, 42, 76, G) + ' ' + onion(48, 42, 18, 18) + ' ' + finial(48, 24) + ' ' + onion(33, 42, 11, 11) + ' ' + onion(63, 42, 11, 11)
      + ' ' + finial(33, 31, .7) + ' ' + finial(63, 31, .7) + ' ' + box(10, 22, 16, G) + ' ' + chhatri(13, 22, 7) + ' ' + box(80, 22, 86, G) + ' ' + chhatri(83, 22, 7)
      + ' ' + `M40,${G} V48 Q48,40 56,48 V${G}`,
    accent: onion(48, 42, 18, 18),
  },
  delhi: { // red sandstone, striped minarets with chhatris
    fill: box(22, 40, 74, G),
    line: box(22, 40, 74, G) + ' ' + onion(48, 40, 20, 18) + ' ' + finial(48, 22) + ' ' + onion(34, 40, 10, 9) + ' ' + onion(62, 40, 10, 9)
      + ' ' + box(12, 18, 17, G) + ` M12,26 H17 M12,34 H17 M12,42 H17 ` + chhatri(14.5, 18, 8)
      + ' ' + box(79, 18, 84, G) + ` M79,26 H84 M79,34 H84 M79,42 H84 ` + chhatri(81.5, 18, 8) + ` M41,${G} V48 Q48,41 55,48 V${G}`,
    accent: onion(48, 40, 20, 18),
  },
  islamabad: { // Faisal Mosque: a desert tent between four pencil minarets
    fill: `M30,${G} L48,26 L66,${G} Z`,
    line: `M30,${G} L48,26 L66,${G} Z M48,26 V${G} M39,${G} L48,26 L57,${G} ` + pencil(18, G, 34, 2.6) + ' ' + pencil(24, G, 26, 2.2) + ' ' + pencil(72, G, 26, 2.2) + ' ' + pencil(78, G, 34, 2.6),
    accent: `M30,${G} L48,26 L48,${G} Z`,
  },
  karachi: { // Mazar-e-Quaid: white cube with tall pointed arches and a dome
    fill: box(28, 34, 68, G),
    line: box(28, 34, 68, G) + ` M38,${G} V44 Q38,38 43,36 Q48,38 48,44 V${G} M48,${G} V44 Q48,38 53,36 Q58,38 58,44 V${G} ` + round(48, 34, 26, 16) + ' ' + finial(48, 18) + ` M22,${G} H74`,
    accent: round(48, 34, 26, 16),
  },
  kl: { // twin stepped towers with a sky bridge
    fill: box(30, 22, 40, G) + ' ' + box(56, 22, 66, G),
    line: [30, 56].map((x) => box(x, 22, x + 10, G) + ` M${x + 1.5},22 V16 H${x + 8.5} V22 M${x + 3},16 V11 H${x + 7} V16 M${x + 5},11 V3 M${x},34 H${x + 10} M${x},46 H${x + 10}`).join(' ') + ' M40,36 H56 M40,39 H56',
    accent: box(40, 36, 56, 39),
  },
  dubai: { // a tall stepped spire and a low dome
    fill: `M44,${G} V30 L48,4 L52,30 V${G} Z`,
    line: `M40,${G} V40 H44 V28 H46 V16 L48,4 L50,16 V28 H52 V40 H56 V${G} ` + round(72, G, 18, 10) + ' ' + finial(72, G - 10) + ' ' + minaret(84, G, 22, 3) + ` M18,${G} H86`,
    accent: `M46,28 V16 L48,4 L50,16 V28 Z`,
  },
  casablanca: { // Hassan II: a tall square minaret with a lantern top, by the sea
    fill: box(42, 10, 54, G),
    line: box(42, 10, 54, G) + ` M42,18 H54 M45,22 V30 M51,22 V30 M45,36 V44 M51,36 V44 ` + box(44.5, 4, 51.5, 10) + ` M48,4 V0 ` + box(56, 44, 80, G) + ' ' + arches(56, 80, G, 9, 4)
      + ` M10,${G} q4,-3 8,0 t8,0 t8,0`,
    accent: box(44.5, 4, 51.5, 10),
  },
  cairo: { // Muhammad Ali Mosque: big dome and two very tall pencil minarets
    fill: box(30, 40, 66, G),
    line: box(30, 40, 66, G) + ' ' + round(48, 40, 26, 15) + ' ' + finial(48, 25) + ' ' + round(36, 40, 9, 5) + ' ' + round(60, 40, 9, 5) + ' ' + pencil(22, G, 38, 2.6) + ' ' + pencil(74, G, 38, 2.6) + ' ' + arches(32, 64, G, 8, 4),
    accent: round(48, 40, 26, 15),
  },
  kuwait: { // Kuwait Towers: needles with spheres
    fill: `M38,30 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0 M55,40 a5,5 0 1 0 10,0 a5,5 0 1 0 -10,0`,
    line: `M45,${G} V4 M38,30 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0 M45,16 a4,4 0 1 0 0.1,0 M60,${G} V22 M55,40 a5,5 0 1 0 10,0 a5,5 0 1 0 -10,0 M30,${G} V36 M30,36 l-2,-4 h4 Z M20,${G} H76`,
    accent: `M38,30 a7,7 0 1 0 14,0 Z`,
  },
  mosque: { // a general mosque, for every other city
    fill: box(26, 40, 66, G),
    line: box(26, 40, 66, G) + ' ' + onion(46, 40, 22, 20) + ' ' + finial(46, 20) + ' ' + minaret(74, G, 34, 4) + ` M40,${G} V48 Q46,41 52,48 V${G}`,
    accent: onion(46, 40, 22, 20),
  },
};

const BY_CITY = {
  Makkah: 'makkah', Jeddah: 'makkah', Madinah: 'madinah', 'Al-Quds': 'alquds', Gaza: 'alquds', Amman: 'alquds',
  Istanbul: 'istanbul', Ankara: 'istanbul', Lahore: 'lahore', Multan: 'lahore', Faisalabad: 'lahore',
  Islamabad: 'islamabad', Rawalpindi: 'islamabad', Peshawar: 'islamabad', Karachi: 'karachi', Quetta: 'karachi',
  Delhi: 'delhi', Lucknow: 'delhi', Srinagar: 'delhi', Hyderabad: 'delhi', Kolkata: 'delhi',
  'Kuala Lumpur': 'kl', Penang: 'kl', Dubai: 'dubai', 'Abu Dhabi': 'dubai', Doha: 'dubai',
  'Kuwait City': 'kuwait', Casablanca: 'casablanca', Rabat: 'casablanca', Marrakesh: 'casablanca', Cairo: 'cairo', Alexandria: 'cairo',
};
const BY_COUNTRY = { Kuwait: 'kuwait', Iraq: 'alquds', Jordan: 'alquds', Bangladesh: 'delhi', Indonesia: 'kl', Qatar: 'dubai', Bahrain: 'dubai', Oman: 'dubai', 'Saudi Arabia': 'makkah', Turkey: 'istanbul', Pakistan: 'lahore', India: 'delhi', Malaysia: 'kl', 'United Arab Emirates': 'dubai', Morocco: 'casablanca', Egypt: 'cairo', Palestine: 'alquds' };
export const landmarkFor = (city, country) => BY_CITY[city] || BY_COUNTRY[country] || 'mosque';
export const LANDMARK_NAMES = Object.keys(L);

export default function Landmark({ name = 'mosque', className = 'lm', title }) {
  const d = L[name] || L.mosque;
  return (
    <svg className={className} viewBox="0 0 96 64" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={d.fill} className="lm-fill" />
      <path d={d.accent} className="lm-accent" />
      <path d={d.line} className="lm-line" />
      <path d={`M6,${G} H90`} className="lm-ground" />
    </svg>
  );
}
