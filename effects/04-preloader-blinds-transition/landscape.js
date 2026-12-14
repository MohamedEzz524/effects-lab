// Procedural mountain landscapes drawn as SVG strings. No images.
// Every scene shares one 1600x900 viewBox so the back and front halves line up
// when stacked (the page title sits between them).

export const PALETTES = {
  dusk: {
    sky: ['#24161f', '#6b3434', '#d98a57', '#f2cf9a'],
    sun: '#fbe2b0',
    ridges: ['#b97a68', '#8c5048', '#5c3330', '#33201b', '#1c110d'],
    mist: '#f5d6b6',
  },
  night: {
    sky: ['#090d1a', '#18213a', '#37456a', '#7a84a2'],
    sun: '#ebe8d9',
    ridges: ['#59668a', '#3c4766', '#283049', '#171c2d', '#0d1019'],
    mist: '#b2bbd2',
  },
  dawn: {
    sky: ['#3a4a5e', '#8b9eaa', '#e2c9a8', '#f5e8d1'],
    sun: '#fff4de',
    ridges: ['#a9b3ad', '#7f8e86', '#5a6a61', '#37433c', '#1e2621'],
    mist: '#ffffff',
  },
  frost: {
    sky: ['#5f7787', '#a9bcc4', '#dfe5e1', '#f3efe6'],
    sun: '#ffffff',
    ridges: ['#c3cfd0', '#97a8ab', '#6a7d82', '#43525a', '#232c33'],
    mist: '#ffffff',
  },
};

const W = 1600;
const H = 900;
let uid = 0;

// Small seeded random generator so each scene is stable between renders.
function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

// Mountain ridge: abs(sin) gives sharp peaks, a little noise roughens the edge.
function ridge(seed, base, amp, step = 24) {
  const r = rng(seed);
  const f1 = 0.0018 + r() * 0.0016;
  const f2 = 0.006 + r() * 0.006;
  const p1 = r() * 6.28;
  const p2 = r() * 6.28;
  const pts = [];
  for (let x = -step; x <= W + step; x += step) {
    const y =
      base -
      amp * (0.62 * Math.abs(Math.sin(x * f1 + p1)) ** 1.4 + 0.26 * Math.abs(Math.sin(x * f2 + p2)) + 0.07 * r());
    pts.push([x, Math.round(y)]);
  }
  return pts;
}

const toPath = (pts) =>
  `M${pts[0][0]},${H} L${pts.map((p) => p.join(',')).join(' L')} L${pts[pts.length - 1][0]},${H} Z`;

// Three stacked triangles make a pine.
function pine(x, y, h) {
  const w = h * 0.34;
  let d = '';
  for (let i = 0; i < 3; i++) {
    const top = y - h + i * h * 0.26;
    const bot = top + h * 0.48;
    const ww = w * (0.55 + i * 0.3);
    d += `M${x},${top} L${x + ww},${bot} L${x - ww},${bot} Z `;
  }
  return d + `M${x - h * 0.03},${y - h * 0.2} h${h * 0.06} v${h * 0.2} h${-h * 0.06} Z`;
}

const LAYERS = [
  { base: 600, amp: 260 },
  { base: 660, amp: 220 },
  { base: 730, amp: 180 },
  { base: 830, amp: 110 },
  { base: 895, amp: 90 },
];

/**
 * @param {keyof PALETTES} name palette
 * @param {'back'|'front'|'all'} part which half of the scene
 * @param {number} seed changes the mountain shapes
 */
export function sceneSVG(name, part = 'all', seed = 1) {
  const p = PALETTES[name] ?? PALETTES.dusk;
  const id = `ls${++uid}`;
  const back = part !== 'front';
  const front = part !== 'back';
  let defs = '';
  let body = '';

  if (back) {
    defs += `
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
        ${p.sky.map((c, i) => `<stop offset="${(i / (p.sky.length - 1)) * 0.75}" stop-color="${c}"/>`).join('')}
      </linearGradient>
      <radialGradient id="${id}-glow">
        <stop offset="0" stop-color="${p.sun}" stop-opacity=".9"/>
        <stop offset=".18" stop-color="${p.sun}" stop-opacity=".9"/>
        <stop offset=".2" stop-color="${p.sun}" stop-opacity=".35"/>
        <stop offset="1" stop-color="${p.sun}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}-mist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.mist}" stop-opacity="0"/>
        <stop offset=".5" stop-color="${p.mist}" stop-opacity=".55"/>
        <stop offset="1" stop-color="${p.mist}" stop-opacity="0"/>
      </linearGradient>`;
    body += `<rect width="${W}" height="${H}" fill="url(#${id}-sky)"/>`;
    body += `<circle cx="${1040 + (seed % 5) * 40}" cy="330" r="420" fill="url(#${id}-glow)"/>`;
  }

  LAYERS.forEach((L, i) => {
    const isFront = i >= 3;
    if ((isFront && !front) || (!isFront && !back)) return;
    const pts = ridge(seed * 31 + i * 7, L.base, L.amp);
    // Each ridge fades from a lighter crest to its base colour: cheap aerial perspective.
    defs += `
      <linearGradient id="${id}-r${i}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.ridges[i]}"/>
        <stop offset="1" stop-color="${p.ridges[Math.min(i + 1, 4)]}"/>
      </linearGradient>`;
    body += `<path d="${toPath(pts)}" fill="url(#${id}-r${i})"/>`;
    if (i < 3) {
      body += `<g class="ls-mist ls-mist-${i % 2 ? 'b' : 'a'}"><rect x="-200" y="${L.base - 70}" width="${W + 400}" height="150" fill="url(#${id}-mist)"/></g>`;
    }
    if (i === 4) {
      const r = rng(seed + 99);
      let trees = '';
      for (let k = 0; k < 14; k++) {
        const pt = pts[Math.floor(r() * pts.length)];
        trees += pine(pt[0], pt[1] + 10, 50 + r() * 70);
      }
      body += `<path d="${trees}" fill="${p.ridges[4]}"/>`;
    }
  });

  return `<svg class="ls" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>${defs}</defs>${body}</svg>`;
}
