// Generates koi-pond.svg: a top-down koi pond for the README footer.
// Pure SVG + SMIL (no script), so it animates inside a GitHub <img>.
// Run: node scripts/koi-pond.mjs  (writes ./koi-pond.svg)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const W = 1200, H = 220;
const out = process.argv[2] ?? fileURLToPath(new URL('../koi-pond.svg', import.meta.url));
const f = (n) => +n.toFixed(1);

// ---------- smooth closed path through points (Catmull-Rom -> cubic Bezier)
function loop(pts) {
  const n = pts.length, P = (i) => pts[(i + n) % n];
  let d = `M${P(0)[0]},${P(0)[1]}`, segs = [];
  for (let i = 0; i < n; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${p2[0]},${p2[1]}`;
    segs.push([p1, c1, c2, p2]);
  }
  let len = 0;
  for (const [a, b, c, e] of segs) {
    let prev = a;
    for (let t = 0.05; t <= 1.0001; t += 0.05) {
      const u = 1 - t;
      const x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0];
      const y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1];
      len += Math.hypot(x - prev[0], y - prev[1]);
      prev = [x, y];
    }
  }
  return { d: d + ' Z', len };
}

// ---------- koi anatomy (local coords: head points to +x, ~100 units long)
const FRONT = 'M0,-9.5 C6,-11.6 16,-12.6 26,-11.2 C36,-9.6 43,-5 43,0 C43,5 36,9.6 26,11.2 C16,12.6 6,11.6 0,9.5 Z';
const MID = 'M3,-9.7 C-6,-9.3 -15,-7.2 -24,-4.6 L-24,4.6 C-15,7.2 -6,9.3 3,9.7 Z';
const TAIL = 'M-20,-5 C-27,-3.8 -32,-2.8 -37.5,-2.3 L-37.5,2.3 C-32,2.8 -27,3.8 -20,5 Z';
const CAUDAL = 'M-34,-2.4 C-41,-6 -48,-13 -61,-18 C-58,-11 -55,-5 -55.5,0 C-55,5 -58,11 -61,18 C-48,13 -41,6 -34,2.4 Z';
const PECTORAL = 'M27,8.5 C25.5,15 20,22.5 12.5,23.5 C9,23.8 7.6,20.6 9.8,17.4 C13,13 17.5,10 21,8.5 Z';
const PELVIC = 'M-1,8 C-3,12 -7,15.5 -11.5,15.5 C-9.5,12.5 -7,9.5 -5,8 Z';
const CAUDAL_RAYS = 'M-35,0 L-59,-15 M-35,0 L-57,-8 M-35,0 L-55.5,0 M-35,0 L-57,8 M-35,0 L-59,15';
const PEC_RAYS = 'M24,9 L11,21 M24,9 L15,20 M24,9 L19,17';

const KOI = [
  { // Kohaku: white, red markings
    name: 'kohaku', scale: 0.95, base: '#fbf5ec', fin: ['#fff3ea', '#ffffff'], speed: 44, beat: 1.6,
    pts: [[140, 120], [320, 70], [560, 92], [760, 150], [980, 150], [1090, 95], [960, 55], [720, 78], [500, 150], [280, 172]],
    front: [['#df3b1e', 'M39.5,-2 C38,-9 30,-13 20,-12 C12,-11 9,-5 12,-1 C15,4 22,10 31,8.5 C37,7 40.5,4 39.5,-2 Z']],
    mid: [['#df3b1e', 'M-2,-12 C-9,-6 -6,0 -12,4 C-16,7 -20,6 -23,2 L-27,-6 L-20,-12 Z']],
    tail: [['#df3b1e', 'M-19,3 C-24,0 -30,1 -36,3 L-36,6 L-19,6 Z']],
  },
  { // Showa: black base with red and white
    name: 'showa', scale: 0.86, base: '#211d1e', fin: ['#1c1a1b', '#f4eee6'], speed: 48, beat: 1.4,
    pts: [[-110, 100], [220, 150], [480, 172], [760, 122], [1000, 62], [1320, 80], [1320, 190], [1020, 182], [700, 62], [380, 45], [100, 55]],
    front: [['#d4401e', 'M42,-4 C40,-11 28,-14 19,-12.5 C14,-8 18,-2 16,3 C20,9 32,12.5 40,6 Z'],
            ['#f3ede3', 'M13,-13 C8,-8 11,-2 7,2 C5,6 7,10 10,13 L-2,13 L-2,-13 Z']],
    mid: [['#d4401e', 'M3,4 C-4,2 -10,6 -14,12 L3,12 Z'],
          ['#f3ede3', 'M2,-12 C-4,-6 -12,-8 -18,-3 C-21,0 -22,-3 -26,-6 L-26,-12 Z']],
    tail: [['#f3ede3', 'M-18,-6 C-24,-1 -30,2 -40,1 L-40,-6 Z']],
  },
  { // Tancho: pure white with a single red crown
    name: 'tancho', scale: 0.76, base: '#fcf9f4', fin: ['#ffffff', '#ffffff'], speed: 38, beat: 1.7,
    pts: [[620, 100], [760, 58], [910, 88], [880, 152], [730, 175], [560, 150], [430, 105], [500, 62]],
    front: [['#e2361d', 'M30,-6.4 C34,-6.4 36.6,-3 36.6,0 C36.6,3.6 33.6,6.2 30,6.2 C26,6.2 23.4,3.2 23.4,0 C23.4,-3.4 26.4,-6.4 30,-6.4 Z']],
    mid: [], tail: [],
  },
  { // Yamabuki Ogon: metallic gold
    name: 'ogon', scale: 0.9, base: '#efb636', fin: ['#f2be4a', '#fde7a8'], speed: 50, beat: 1.45, metallic: true,
    pts: [[1260, 120], [1000, 92], [760, 42], [520, 62], [300, 112], [60, 92], [-70, 150], [200, 186], [500, 152], [800, 182], [1050, 162]],
    front: [], mid: [], tail: [],
  },
  { // Sanke: white, red, small black sumi
    name: 'sanke', scale: 0.8, base: '#fbf6ef', fin: ['#ffffff', '#ffffff'], speed: 42, beat: 1.5,
    pts: [[700, 178], [860, 132], [1000, 112], [1120, 140], [1080, 186], [930, 180], [820, 92], [900, 45], [1060, 62], [980, 140], [790, 190]],
    front: [['#dc3a1c', 'M38,-1 C36,-8 28,-11 22,-9 C18,-5 20,2 26,6 C32,8 37,5 38,-1 Z'],
            ['#dc3a1c', 'M10,-13 C6,-9 8,-4 4,-2 L-1,-6 L2,-13 Z'],
            ['#1d1b1b', 'M8,4.5 C11,4.5 12,7 9.5,8.2 C7,9 4.8,7.5 5.6,6 C6.2,5 7,4.5 8,4.5 Z']],
    mid: [['#dc3a1c', 'M2,2 C-4,0 -10,4 -12,10 L3,12 Z'],
          ['#1d1b1b', 'M-8,-6.6 C-5,-6.6 -4.4,-3.4 -6.6,-2.6 C-9.4,-1.8 -11.6,-3.4 -11,-5 C-10.6,-6 -9.4,-6.6 -8,-6.6 Z'],
          ['#1d1b1b', 'M-17,1.6 C-15.4,1.6 -14.6,3 -15.6,4 C-16.8,5 -18.6,4.2 -18.4,3 C-18.3,2.2 -17.8,1.6 -17,1.6 Z']],
    tail: [['#dc3a1c', 'M-20,-6 C-24,-3 -28,-3 -32,-6 Z']],
  },
  { // Orenji Ogon: orange metallic, small and quick
    name: 'orenji', scale: 0.66, base: '#f2782a', fin: ['#f4893f', '#ffd2ad'], speed: 54, beat: 1.2, metallic: true,
    pts: [[100, 62], [260, 40], [420, 70], [380, 132], [250, 182], [120, 170], [60, 120]],
    front: [], mid: [], tail: [],
  },
];

const anim = (vals, cx, cy, dur, begin) =>
  `<animateTransform attributeName="transform" type="rotate" values="${vals.map((v) => `${v} ${cx} ${cy}`).join(';')}" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;

function segment(clipId, shapeD, extra, k, patches) {
  return `<g clip-path="url(#${clipId})">
        <path d="${shapeD}" fill="${k.base}"/>${extra}
        ${patches.map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join('')}
        <rect x="-70" y="-14" width="120" height="28" fill="url(#scales)" opacity="${k.metallic ? 0.9 : 0.55}"/>
        <path d="${shapeD}" fill="url(#bodyShade)"/>${extra ? extra.replace(`fill="${k.base}"`, 'fill="url(#bodyShade)"') : ''}
      </g>`;
}

function koi(k, i, shadow = false) {
  const { d, len } = loop(k.pts);
  const dur = f(len / k.speed);
  const T = k.beat, lag = T * 0.12;
  const fin = `url(#fin${i})`;
  const midJoint = `<circle r="9.7" fill="${k.base}"/>`;
  const tailJoint = `<circle cx="-22" r="5" fill="${k.base}"/>`;
  if (shadow) {
    return `
  <g>
    <animateMotion path="${d}" dur="${dur}s" begin="-${f(dur * ((i * 0.37) % 1))}s" rotate="auto" repeatCount="indefinite"/>
    <g transform="scale(${k.scale})">
      <g>
        ${anim([-5, 5, -5], 0, 0, T, -2 * lag)}
        <g>
          ${anim([-9, 9, -9], -22, 0, T, -lag)}
          <g>${anim([-16, 16, -16], -35, 0, T, 0)}<path d="${CAUDAL}" opacity="0.6"/></g>
          <path d="${TAIL}"/><circle cx="-22" r="5"/>
        </g>
        <path d="${MID}"/><circle r="9.7"/>
      </g>
      <path d="${PECTORAL}" opacity="0.6"/><path d="${PECTORAL}" opacity="0.6" transform="scale(1,-1)"/>
      <path d="${FRONT}"/>
    </g>
  </g>`;
  }
  const sheen = k.metallic
    ? `<path d="M40,-2 C30,-6 10,-5 -20,-1.5 L-20,1 C10,1 30,1 40,1 Z" fill="#fff" opacity="0.35"/>` : '';
  return `
  <g id="koi-${k.name}">
    <animateMotion path="${d}" dur="${dur}s" begin="-${f(dur * ((i * 0.37) % 1))}s" rotate="auto" repeatCount="indefinite"/>
    <g transform="scale(${k.scale})">
      <g>
        ${anim([-5, 5, -5], 0, 0, T, -2 * lag)}
        <g>
          ${anim([-9, 9, -9], -22, 0, T, -lag)}
          <g>
            ${anim([-16, 16, -16], -35, 0, T, 0)}
            <path d="${CAUDAL}" fill="${fin}"/>
            <path d="${CAUDAL_RAYS}" stroke="#fff" stroke-opacity="0.35" stroke-width="0.5" fill="none"/>
          </g>
          ${segment('cTail', TAIL, tailJoint, k, k.tail)}
        </g>
        <path d="${PELVIC}" fill="${fin}"/><path d="${PELVIC}" fill="${fin}" transform="scale(1,-1)"/>
        ${segment('cMid', MID, midJoint, k, k.mid)}
        <path d="M2,0 L-19,0" stroke="#000" stroke-opacity="0.18" stroke-width="1.3" stroke-linecap="round"/>
      </g>
      <g>
        ${anim([0, 16, 0], 24, 9, T * 2, 0)}
        <path d="${PECTORAL}" fill="${fin}"/>
        <path d="${PEC_RAYS}" stroke="#fff" stroke-opacity="0.4" stroke-width="0.45" fill="none"/>
      </g>
      <g transform="scale(1,-1)">
        <g>
          ${anim([0, 16, 0], 24, 9, T * 2, -T * 0.2)}
          <path d="${PECTORAL}" fill="${fin}"/>
          <path d="${PEC_RAYS}" stroke="#fff" stroke-opacity="0.4" stroke-width="0.45" fill="none"/>
        </g>
      </g>
      ${segment('cFront', FRONT, '', k, k.front)}
      ${sheen}
      <path d="M21,0 L1,0" stroke="#000" stroke-opacity="0.18" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="35.5" cy="-6.6" r="1.5" fill="#141010"/><circle cx="35.5" cy="6.6" r="1.5" fill="#141010"/>
      <circle cx="35.9" cy="-7" r="0.45" fill="#fff"/><circle cx="35.9" cy="6.2" r="0.45" fill="#fff"/>
      <path d="M42,-2.4 Q45,-3.6 46,-5.4 M42,2.4 Q45,3.6 46,5.4" stroke="${k.base}" stroke-width="0.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
  </g>`;
}

// ---------- lily pads and flowers
function lilyPad(id, cx, cy, r, notch, bob, flower) {
  const a1 = ((notch + 14) * Math.PI) / 180, a2 = ((notch - 14) * Math.PI) / 180;
  const p = (a, rr = r) => `${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)}`;
  const pad = `M0,0 L${p(a1)} A${r},${r} 0 1 1 ${p(a2)} Z`;
  let veins = '';
  for (let a = notch + 30; a < notch + 360 - 20; a += 26) {
    const rad = (a * Math.PI) / 180;
    veins += `M0,0 L${p(rad, r * 0.93)} `;
  }
  let fl = '';
  if (flower) {
    const s = r * 0.042;
    const ring = (n, len, w, rot, fill) => Array.from({ length: n }, (_, j) =>
      `<path d="M0,0 C${w},${-len * 0.3} ${w * 0.8},${-len * 0.8} 0,${-len} C${-w * 0.8},${-len * 0.8} ${-w},${-len * 0.3} 0,0 Z" fill="${fill}" transform="rotate(${f(rot + (360 / n) * j)})"/>`).join('');
    fl = `<g transform="translate(${f(r * 0.18)},${f(-r * 0.1)}) scale(${f(s)})">
        <circle r="17" fill="#000" opacity="0.12" transform="translate(3,4)"/>
        ${ring(10, 17, 6.5, 0, 'url(#petalOuter)')}
        ${ring(8, 13, 5.2, 18, 'url(#petalInner)')}
        ${ring(6, 9, 4, 5, '#fff4f7')}
        <circle r="4" fill="#f6c13d"/><circle r="2.2" fill="#e79a1f"/>
      </g>`;
  }
  return `
  <g id="${id}" transform="translate(${cx},${cy})">
    <g>
      <animateTransform attributeName="transform" type="rotate" values="${-bob};${bob};${-bob}" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" dur="${f(7 + r / 8)}s" repeatCount="indefinite"/>
      <path d="${pad}" fill="url(#pad)"/>
      <path d="${pad}" fill="none" stroke="#9fcf7f" stroke-opacity="0.55" stroke-width="1.2"/>
      <path d="${veins}" stroke="#2c6232" stroke-opacity="0.45" stroke-width="0.7" fill="none"/>
      <circle r="2" fill="#2c6232" opacity="0.5"/>
      ${fl}
    </g>
  </g>`;
}

const PADS = [
  ['pad-a', 70, 196, 42, -60, 2, true],
  ['pad-b', 132, 166, 22, 200, 3, false],
  ['pad-c', 1138, 36, 34, 110, 2.5, true],
  ['pad-d', 1182, 92, 20, 160, 3, false],
  ['pad-e', 640, 16, 22, 70, 3, false],
];

// ---------- drifting sakura petals
const PETAL = 'M0,0 C2.5,-4 7,-4.4 9,-1.6 L8,0 L9,1.6 C7,4.4 2.5,4 0,0 Z';
const PETALS = [
  { y: 60, dur: 95, begin: 0, wob: 18, rot: 14 },
  { y: 150, dur: 120, begin: -40, wob: 24, rot: 19 },
  { y: 105, dur: 105, begin: -75, wob: 16, rot: 11 },
  { y: 185, dur: 130, begin: -20, wob: 12, rot: 23 },
];
function petal(p, i, shadow = false) {
  const pts = [];
  for (let x = -30; x <= W + 30; x += 140) pts.push(`${x},${f(p.y + Math.sin(x / 160 + i) * p.wob)}`);
  return `
  <g${shadow ? '' : ` id="petal-${i}"`}>
    <animateMotion path="M${pts.join(' L')}" dur="${p.dur}s" begin="${p.begin}s" repeatCount="indefinite"/>
    <g>
      <animateTransform attributeName="transform" type="rotate" from="0" to="${i % 2 ? -360 : 360}" dur="${p.rot}s" repeatCount="indefinite"/>
      <path d="${PETAL}" fill="${shadow ? '#000' : 'url(#sakura)'}" transform="translate(-4.5,0) scale(1.3)"/>
    </g>
  </g>`;
}

// ---------- ripples
const RIPPLES = [[240, 96, 0], [705, 140, 2.6], [955, 70, 5.1], [430, 40, 7.4], [880, 190, 9.3]];
const ripple = ([x, y, b]) => [0, 0.6].map((o) => `
  <circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#e8fbff" stroke-width="1.2" opacity="0">
    <animate attributeName="r" values="2;34" dur="4.5s" begin="${b + o}s" repeatCount="indefinite" keySplines="0.2 0.6 0.4 1" calcMode="spline" keyTimes="0;1"/>
    <animate attributeName="opacity" values="0;0.55;0" keyTimes="0;0.08;1" dur="4.5s" begin="${b + o}s" repeatCount="indefinite"/>
    <animate attributeName="stroke-width" values="1.6;0.3" dur="4.5s" begin="${b + o}s" repeatCount="indefinite"/>
  </circle>`).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Animated koi pond">
  <title>Koi pond</title>
  <defs>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3f8f93"/>
      <stop offset="0.5" stop-color="#2c7279"/>
      <stop offset="1" stop-color="#1d5560"/>
    </linearGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stop-color="#0b2f36" stop-opacity="0"/>
      <stop offset="1" stop-color="#0b2f36" stop-opacity="0.55"/>
    </radialGradient>
    <linearGradient id="surface" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="0.4" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0.05"/>
    </linearGradient>
    <filter id="floor" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves="3" seed="4"/>
      <feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 -1.4 0.95"/>
    </filter>
    <filter id="caustics" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="turbulence" baseFrequency="0.016 0.032" numOctaves="2" seed="11"/>
      <feColorMatrix values="0 0 0 0 0.85  0 0 0 0 1  0 0 0 0 0.95  -4.2 0 0 0 1.05"/>
      <feComponentTransfer><feFuncA type="gamma" amplitude="1" exponent="2.2"/></feComponentTransfer>
    </filter>
    <filter id="shadow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1400" height="420">
      <feColorMatrix values="0 0 0 0 0.02  0 0 0 0 0.12  0 0 0 0 0.14  0 0 0 0.45 0"/>
      <feGaussianBlur stdDeviation="3.5"/>
    </filter>
    <linearGradient id="bodyShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0.32"/>
      <stop offset="0.24" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.42" stop-color="#fff" stop-opacity="0.22"/>
      <stop offset="0.58" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.78" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.34"/>
    </linearGradient>
    <pattern id="scales" width="3.4" height="4" patternUnits="userSpaceOnUse">
      <path d="M3.4,0 A2.3,2.3 0 0 0 3.4,4 M1.7,-2 A2.3,2.3 0 0 0 1.7,2 M1.7,2 A2.3,2.3 0 0 0 1.7,6" fill="none" stroke="#fff" stroke-opacity="0.22" stroke-width="0.35"/>
    </pattern>
    <clipPath id="cFront"><path d="${FRONT}"/></clipPath>
    <clipPath id="cMid"><path d="${MID}"/><circle r="9.7"/></clipPath>
    <clipPath id="cTail"><path d="${TAIL}"/><circle cx="-22" r="5"/></clipPath>
    ${KOI.map((k, i) => `<linearGradient id="fin${i}" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="${k.fin[0]}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${k.fin[1]}" stop-opacity="0.3"/>
    </linearGradient>`).join('\n    ')}
    <radialGradient id="pad" cx="0.45" cy="0.45" r="0.6">
      <stop offset="0" stop-color="#6fae5a"/>
      <stop offset="0.75" stop-color="#4b8c43"/>
      <stop offset="1" stop-color="#356f34"/>
    </radialGradient>
    <linearGradient id="petalOuter" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#fff5f8"/>
      <stop offset="1" stop-color="#ee8fb0"/>
    </linearGradient>
    <linearGradient id="petalInner" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#f6b9cf"/>
    </linearGradient>
    <linearGradient id="sakura" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fbe3ec"/>
      <stop offset="1" stop-color="#f3a9c3"/>
    </linearGradient>
  </defs>

  <!-- pond floor -->
  <rect width="${W}" height="${H}" fill="url(#water)"/>
  <rect width="${W}" height="${H}" filter="url(#floor)" opacity="0.6"/>

  <!-- drifting caustic light -->
  <g opacity="0.16">
    <animateTransform attributeName="transform" type="translate" values="0,0;-60,8;0,0" dur="26s" repeatCount="indefinite"/>
    <rect x="-20" y="-20" width="${W + 100}" height="${H + 40}" filter="url(#caustics)"/>
  </g>

  <!-- shadows cast on the floor -->
  <g>
    <g transform="translate(9,13)" filter="url(#shadow)">${KOI.map((k, i) => koi(k, i, true)).join('')}${PETALS.map((p, i) => petal(p, i, true)).join('')}
    </g>
    ${PADS.map(([id]) => `<use href="#${id}" xlink:href="#${id}" transform="translate(10,14)" filter="url(#shadow)"/>`).join('\n    ')}
  </g>

  <!-- koi -->
  <g>${KOI.map((k, i) => koi(k, i)).join('')}
  </g>

  <!-- water between fish and surface -->
  <rect width="${W}" height="${H}" fill="#2a7a80" opacity="0.1"/>
  <rect width="${W}" height="${H}" fill="url(#surface)"/>

  <!-- surface -->
  ${RIPPLES.map(ripple).join('')}
  ${PADS.map((p) => lilyPad(...p)).join('')}
  ${PETALS.map((p, i) => petal(p, i)).join('')}

  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</svg>
`;

writeFileSync(out, svg);
console.log('wrote', out, (svg.length / 1024).toFixed(1) + ' KiB');
