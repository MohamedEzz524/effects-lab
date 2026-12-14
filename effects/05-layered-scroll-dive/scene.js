// The painted scene, drawn as SVG strings. Each piece fills one [data-art] slot
// in index.html. Gradients give the flat shapes a soft, painted volume.

let uid = 0;
const nid = (p) => `${p}${++uid}`;

const sun = () => {
  const id = nid('sun');
  return `<svg viewBox="0 0 400 400" aria-hidden="true">
    <defs>
      <radialGradient id="${id}" cx=".42" cy=".38">
        <stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#f6cf78"/><stop offset="1" stop-color="#e6a44c"/>
      </radialGradient>
      <radialGradient id="${id}h"><stop offset=".5" stop-color="#ffe6a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="200" cy="200" r="200" fill="url(#${id}h)"/>
    <circle cx="200" cy="200" r="118" fill="url(#${id})"/>
  </svg>`;
};

// A cloud is a row of overlapping circles on a flat base, shaded from the top.
function cloud(seed = 1, tone = '#f6eedf', shade = '#d9c7b0') {
  const id = nid('cl');
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let circles = '';
  for (let i = 0; i < 7; i++) {
    const cx = 60 + i * 47 + r() * 14;
    const rad = 34 + Math.sin((i / 6) * Math.PI) * 46 + r() * 16;
    circles += `<circle cx="${cx}" cy="${150 - rad * 0.55}" r="${rad}"/>`;
  }
  return `<svg viewBox="0 0 420 180" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".25" stop-color="${tone}"/><stop offset="1" stop-color="${shade}"/>
    </linearGradient></defs>
    <g fill="url(#${id})">${circles}<rect x="30" y="120" width="360" height="40" rx="20"/></g>
  </svg>`;
}

function hills(kind) {
  const id = nid('h');
  const d = {
    far: 'M0 250 C 200 130 380 150 560 215 S 900 110 1100 185 S 1450 120 1600 195 L1600 660 L0 660Z',
    mid: 'M0 190 C 260 70 520 110 690 225 C 810 300 990 300 1110 215 C 1270 105 1460 115 1600 170 L1600 400 L0 400Z',
  }[kind];
  const c = kind === 'far' ? ['#b7bf97', '#8f9a73'] : ['#7d8a58', '#4e5a36'];
  return `<svg viewBox="0 0 1600 ${kind === 'far' ? 660 : 400}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/>
    </linearGradient></defs>
    <path d="${d}" fill="url(#${id})"/>
  </svg>`;
}

const cypress = (x, y, h) =>
  `M${x},${y} C${x - h * 0.08},${y - h * 0.35} ${x - h * 0.06},${y - h * 0.8} ${x},${y - h} C${x + h * 0.06},${y - h * 0.8} ${x + h * 0.08},${y - h * 0.35} ${x},${y}Z`;

// Front mound on one side, with cypress trees. Mirrored for the right side.
function mound(side) {
  const id = nid('m');
  const flip = side === 'right' ? 'transform="translate(800 0) scale(-1 1)"' : '';
  return `<svg viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a8673f"/><stop offset=".6" stop-color="#6e3f27"/><stop offset="1" stop-color="#3f2418"/>
    </linearGradient></defs>
    <g ${flip}>
      <path d="M0 130 C 160 60 380 110 520 260 C 580 330 640 390 700 420 L0 420Z" fill="url(#${id})"/>
      <path d="${cypress(120, 110, 230)} ${cypress(190, 100, 290)} ${cypress(255, 112, 200)}" fill="#2e3a22"/>
    </g>
  </svg>`;
}

// Classical column. `broken` drops the capital, snaps the shaft and sets an abstract bust on it.
function column(broken = false) {
  const id = nid('col');
  const top = broken ? 380 : 140;
  const flutes = [62, 82, 100, 118, 138]
    .map((x) => `<line x1="${x}" y1="${top + 20}" x2="${x + (x - 100) * 0.06}" y2="800" stroke="#9c8a6e" stroke-opacity=".35" stroke-width="3"/>`)
    .join('');
  const capital = broken
    ? ''
    : `<rect x="28" y="110" width="144" height="34" rx="17" fill="url(#${id})"/><rect x="12" y="78" width="176" height="34" fill="#e7dcc5"/>`;
  const shaftTop = broken
    ? `L70 ${top - 10} L92 ${top - 34} L112 ${top - 6} L132 ${top - 26} `
    : '';
  const bust = broken
    ? `<g>
        <path d="M30 ${top - 18} C 34 ${top - 120} 166 ${top - 120} 170 ${top - 18} Z" fill="url(#${id}b)"/>
        <rect x="84" y="${top - 160}" width="32" height="56" rx="10" fill="#c9b494"/>
        <ellipse cx="100" cy="${top - 205}" rx="46" ry="56" fill="url(#${id}b)"/>
        <circle cx="132" cy="${top - 248}" r="24" fill="#2f4f86"/>
        <path d="M70 ${top - 212} q 12 -8 24 0" stroke="#6d5a42" stroke-width="3" fill="none"/>
      </g>`
    : '';
  return `<svg viewBox="0 ${broken ? 90 : 60} 200 ${broken ? 810 : 840}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#d6c6a6"/><stop offset=".3" stop-color="#f6efe1"/><stop offset=".75" stop-color="#d8c8aa"/><stop offset="1" stop-color="#a89574"/>
      </linearGradient>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#e9dcc2"/><stop offset=".6" stop-color="#c9b494"/><stop offset="1" stop-color="#8f7a5c"/>
      </linearGradient>
    </defs>
    ${bust}${capital}
    <path d="M40 800 L50 ${top} ${shaftTop}L150 ${top} L160 800 Z" fill="url(#${id})"/>
    ${flutes}
    <rect x="24" y="796" width="152" height="30" rx="14" fill="#e7dcc5"/>
    <rect x="8" y="824" width="184" height="56" fill="url(#${id})"/>
  </svg>`;
}

const birds = () => {
  const b = (x, y, s) => `M${x} ${y} q ${6 * s} ${-7 * s} ${12 * s} 0 q ${6 * s} ${-7 * s} ${12 * s} 0`;
  return `<svg viewBox="0 0 300 160" aria-hidden="true"><path d="${b(20, 80, 2)} ${b(90, 50, 1.4)} ${b(140, 96, 1.1)} ${b(200, 40, 1.7)} ${b(250, 88, 0.9)}" fill="none" stroke="#24233a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};

const ART = {
  sun,
  'far-hills': () => hills('far'),
  'mid-hills': () => hills('mid'),
  'cloud-a': () => cloud(3),
  'cloud-b': () => cloud(11),
  'cloud-c': () => cloud(7, '#fbf4e8', '#d4bfa4'),
  'cloud-d': () => cloud(17, '#fbf4e8', '#d4bfa4'),
  'mound-left': () => mound('left'),
  'mound-right': () => mound('right'),
  'column-left': () => column(false),
  'column-right': () => column(true),
  birds,
};

export function buildScene(root) {
  root.querySelectorAll('[data-art]').forEach((el) => {
    el.innerHTML = ART[el.dataset.art]?.() ?? '';
  });
}

/** Film grain as a data URL, generated once. Keeps the flat shapes from looking digital. */
export function grainURL(size = 140) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + Math.random() * 145;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}
