// Placeholder art for the made-up brand "Ruffo Sauce Co.", drawn as inline SVG.
// No photos: every bottle and ingredient below is a hand-written path.

let uidCount = 0;
const uid = () => `rf${++uidCount}`;

// ---------- Ingredients (viewBox 0 0 100 100) ----------
const STEM = '#3d7a22';

const chilli = (c, stem = STEM) => `
  <path d="M31 22 C21 42 30 72 63 87 C74 92 82 88 75 80 C52 64 45 45 45 24 Z" fill="${c}"/>
  <path d="M34 28 C31 44 37 60 55 73" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>
  <path d="M29 24 Q35 13 47 17 Q47 25 45 25 Z" fill="${stem}"/>
  <path d="M38 18 Q40 8 51 5" fill="none" stroke="${stem}" stroke-width="4" stroke-linecap="round"/>`;

const jalapeno = (c) => `
  <path d="M25 30 C16 57 35 85 71 89 C85 90 89 80 79 74 C57 62 47 47 45 28 Z" fill="${c}"/>
  <path d="M30 40 C30 58 42 72 62 80" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>
  <path d="M24 31 Q32 20 46 27 Q44 33 40 33 Z" fill="#2d5c18"/>
  <path d="M35 24 Q34 12 44 8" fill="none" stroke="#2d5c18" stroke-width="4" stroke-linecap="round"/>`;

const chipotle = (c) => `
  <path d="M30 24 C20 44 30 72 62 86 C73 91 81 87 74 79 C52 63 46 45 46 26 Z" fill="${c}"/>
  <path d="M36 34 Q42 38 38 46 M40 52 Q48 54 46 62 M50 66 Q58 66 58 74" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
  <path d="M30 26 Q36 15 47 19 Q47 26 45 26 Z" fill="#4a3a1c"/>`;

const habanero = (c) => `
  <path d="M50 24 C80 22 89 48 81 68 C75 84 63 92 50 92 C37 92 25 84 19 68 C11 48 20 24 50 24 Z" fill="${c}"/>
  <path d="M38 30 C30 50 32 74 42 88 M62 30 C70 50 68 74 58 88" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="3"/>
  <ellipse cx="34" cy="50" rx="5" ry="12" fill="#fff" opacity=".35"/>
  <path d="M42 25 Q50 14 58 25 Z" fill="${STEM}"/>
  <path d="M50 18 Q51 8 60 4" fill="none" stroke="${STEM}" stroke-width="4" stroke-linecap="round"/>`;

const citrus = (rind, flesh) => {
  const seg = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return `<line x1="50" y1="50" x2="${(50 + Math.cos(a) * 36).toFixed(1)}" y2="${(50 + Math.sin(a) * 36).toFixed(1)}"/>`;
  }).join('');
  return `
  <circle cx="50" cy="50" r="46" fill="${rind}"/>
  <circle cx="50" cy="50" r="40" fill="#fffbea"/>
  <circle cx="50" cy="50" r="36" fill="${flesh}"/>
  <g stroke="#fffbea" stroke-width="3" stroke-linecap="round">${seg}</g>
  <circle cx="50" cy="50" r="4" fill="#fffbea"/>`;
};

const leaf = (c) => `
  <path d="M12 88 C12 40 50 10 90 11 C88 54 58 88 12 88 Z" fill="${c}"/>
  <path d="M14 86 C40 62 60 40 86 15" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>
  <path d="M36 64 L30 46 M52 48 L48 30 M48 56 L66 58 M64 40 L78 42" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>`;

const garlic = () => `
  <path d="M50 8 C63 30 83 46 81 68 C79 88 63 94 50 94 C37 94 21 88 19 68 C17 46 37 30 50 8 Z" fill="#f5ecd8"/>
  <path d="M50 14 C45 40 43 70 50 92 M50 14 C58 40 64 66 63 90 M50 14 C40 40 32 64 34 88" fill="none" stroke="#d8c6a2" stroke-width="2.5"/>
  <ellipse cx="38" cy="62" rx="5" ry="14" fill="#fff" opacity=".7"/>`;

const berries = (c) => `
  <circle cx="36" cy="60" r="22" fill="${c}"/>
  <circle cx="64" cy="58" r="20" fill="${c}" opacity=".92"/>
  <circle cx="50" cy="36" r="18" fill="${c}" opacity=".85"/>
  <circle cx="29" cy="52" r="5" fill="#fff" opacity=".45"/>
  <circle cx="58" cy="50" r="4" fill="#fff" opacity=".4"/>
  <circle cx="45" cy="30" r="4" fill="#fff" opacity=".4"/>
  <path d="M50 22 L53 16 L56 22 L62 20 L58 26" fill="none" stroke="#1c0c1a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;

const seeds = (c) => `
  <g fill="${c}">
    <ellipse cx="30" cy="34" rx="7" ry="10" transform="rotate(-30 30 34)"/>
    <ellipse cx="62" cy="28" rx="6" ry="9" transform="rotate(20 62 28)"/>
    <ellipse cx="50" cy="60" rx="7" ry="10" transform="rotate(60 50 60)"/>
    <ellipse cx="76" cy="66" rx="6" ry="9" transform="rotate(-10 76 66)"/>
    <ellipse cx="26" cy="74" rx="5" ry="8" transform="rotate(40 26 74)"/>
  </g>`;

export function ingredientSVG({ type, color }) {
  const draw = { chilli, jalapeno, chipotle, habanero, leaf, garlic, berries, seeds }[type];
  const body = type === 'citrus' ? citrus(color[0], color[1]) : draw(color);
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${body}</svg>`;
}

// ---------- Products ----------
// Each product carries its own palette and ingredient set.
export const products = [
  {
    id: 'classic', name: 'Classic Red', word: 'Classic', heat: 3, price: '$12',
    notes: 'Cayenne, roast garlic, cider vinegar',
    sauce: '#c3241a', cap: '#1d0e0b', label: '#f6ead6', ink: '#2a100b',
    bg: '#1c0806', disc: '#ff4a2a', glow: '#ff7a4d',
    ingredients: [
      { type: 'chilli', color: '#e3261b' }, { type: 'garlic' }, { type: 'leaf', color: '#3f8a2a' },
      { type: 'chilli', color: '#b51a12' }, { type: 'seeds', color: '#ffe3b8' }, { type: 'garlic' },
      { type: 'chilli', color: '#ff3d24' },
    ],
  },
  {
    id: 'lemon', name: 'Lemon Habanero', word: 'Lemon', heat: 4, price: '$13',
    notes: 'Habanero, Amalfi-style lemon, sea salt',
    sauce: '#f0b400', cap: '#2b2109', label: '#fff8e2', ink: '#2b2109',
    bg: '#191304', disc: '#ffd23a', glow: '#ffe27a',
    ingredients: [
      { type: 'citrus', color: ['#f7c600', '#ffe45c'] }, { type: 'habanero', color: '#ff8a00' },
      { type: 'leaf', color: '#4c9a2a' }, { type: 'citrus', color: ['#f7c600', '#ffe45c'] },
      { type: 'habanero', color: '#ff6a00' }, { type: 'seeds', color: '#fff2c2' }, { type: 'leaf', color: '#2f7a1e' },
    ],
  },
  {
    id: 'verde', name: 'Verde Lime', word: 'Verde', heat: 2, price: '$12',
    notes: 'Jalapeno, lime zest, coriander',
    sauce: '#4f9a24', cap: '#0f1d09', label: '#eef6e2', ink: '#13240c',
    bg: '#07130a', disc: '#8fd64b', glow: '#b6f07a',
    ingredients: [
      { type: 'jalapeno', color: '#3f8f22' }, { type: 'citrus', color: ['#4aa12c', '#a8e063'] },
      { type: 'leaf', color: '#2c6e1a' }, { type: 'jalapeno', color: '#58ad2c' },
      { type: 'citrus', color: ['#4aa12c', '#a8e063'] }, { type: 'leaf', color: '#5fb83a' }, { type: 'seeds', color: '#f0f7da' },
    ],
  },
  {
    id: 'berry', name: 'Berry Smoke', word: 'Berry', heat: 5, price: '$14',
    notes: 'Chipotle, blackberry, smoked sugar',
    sauce: '#6d1b5a', cap: '#14060f', label: '#f6e6f0', ink: '#2a0a22',
    bg: '#14050f', disc: '#d14fb4', glow: '#f08ad6',
    ingredients: [
      { type: 'berries', color: '#5b1a6e' }, { type: 'chipotle', color: '#6a2c18' },
      { type: 'leaf', color: '#3f7f2a' }, { type: 'berries', color: '#8a2a8f' },
      { type: 'chipotle', color: '#4e1e10' }, { type: 'berries', color: '#3d0f4d' }, { type: 'seeds', color: '#f3d7c6' },
    ],
  },
];

// Seven slots around the disc, in % of the stage. depth drives pointer
// parallax, front decides whether the piece sits in front of the bottle.
const SLOTS = [
  { x: 15, y: 22, r: -24, s: 1.05, depth: 0.7, front: false },
  { x: 85, y: 20, r: 28, s: 0.9, depth: 0.55, front: false },
  { x: 9, y: 60, r: 16, s: 1.25, depth: 1.1, front: true },
  { x: 91, y: 60, r: -32, s: 1.2, depth: 1.2, front: true },
  { x: 27, y: 88, r: 42, s: 0.85, depth: 0.9, front: true },
  { x: 74, y: 88, r: -14, s: 1.0, depth: 0.8, front: false },
  { x: 62, y: 6, r: 12, s: 0.7, depth: 0.45, front: false },
];

/** Slot layout for one product: the slots rotate per product so each lineup lands differently. */
export function layoutFor(index) {
  const p = products[index];
  return p.ingredients.map((ing, i) => {
    const slot = SLOTS[(i + index * 2) % SLOTS.length];
    return { ...ing, ...slot, r: slot.r + (index % 2 ? 18 : -10) };
  });
}

// ---------- Bottle (viewBox 0 0 200 520) ----------
const BODY = 'M84 74 L116 74 L116 150 C116 182 160 190 160 232 L160 488 Q160 508 140 508 L60 508 Q40 508 40 488 L40 232 C40 190 84 182 84 150 Z';

export function bottleSVG(p, index) {
  const id = uid();
  const peppers = Array.from({ length: 5 }, (_, i) => {
    const on = i < p.heat;
    return `<path transform="translate(${66 + i * 15} 356)" d="M0 0 C-3 6 0 13 8 16 C10 17 11 15 10 14 C4 10 3 5 3 0 Z" fill="${on ? p.sauce : 'none'}" stroke="${p.ink}" stroke-width="1.2" ${on ? '' : 'stroke-opacity=".4"'}/>`;
  }).join('');
  return `
  <svg viewBox="0 0 200 520" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".42"/>
        <stop offset=".22" stop-color="#000" stop-opacity="0"/>
        <stop offset=".62" stop-color="#fff" stop-opacity=".08"/>
        <stop offset=".86" stop-color="#000" stop-opacity=".05"/>
        <stop offset="1" stop-color="#000" stop-opacity=".45"/>
      </linearGradient>
      <clipPath id="${id}c"><path d="${BODY}"/></clipPath>
    </defs>
    <path d="${BODY}" fill="${p.sauce}"/>
    <g clip-path="url(#${id}c)">
      <rect x="0" y="74" width="200" height="40" fill="#fff" opacity=".14"/>
      <rect x="30" y="268" width="140" height="176" fill="${p.label}"/>
      <rect x="30" y="268" width="140" height="6" fill="${p.sauce}" opacity=".9"/>
      <rect x="30" y="438" width="140" height="6" fill="${p.sauce}" opacity=".9"/>
      <text x="100" y="316" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="34" letter-spacing="1" fill="${p.ink}">RUFFO</text>
      <text x="100" y="337" text-anchor="middle" font-family="Inter Variable, Inter, sans-serif" font-weight="700" font-size="9.5" letter-spacing="2.2" fill="${p.ink}">${p.name.toUpperCase()}</text>
      ${peppers}
      <text x="100" y="406" text-anchor="middle" font-family="Fraunces Variable, Georgia, serif" font-style="italic" font-size="22" fill="${p.ink}">No.0${index + 1}</text>
      <text x="100" y="426" text-anchor="middle" font-family="Inter Variable, Inter, sans-serif" font-weight="600" font-size="7" letter-spacing="1.6" fill="${p.ink}" opacity=".7">HOT SAUCE / 150 ML</text>
      <rect x="0" y="0" width="200" height="520" fill="url(#${id}s)"/>
      <rect x="52" y="238" width="9" height="240" rx="4.5" fill="#fff" opacity=".28"/>
      <rect x="66" y="246" width="3" height="200" rx="1.5" fill="#fff" opacity=".18"/>
    </g>
    <rect x="81" y="124" width="38" height="24" rx="3" fill="${p.label}"/>
    <rect x="81" y="124" width="38" height="5" fill="${p.sauce}"/>
    <rect x="76" y="8" width="48" height="70" rx="10" fill="${p.cap}"/>
    <g stroke="#fff" stroke-opacity=".12" stroke-width="2">
      <line x1="84" y1="14" x2="84" y2="72"/><line x1="92" y1="14" x2="92" y2="72"/>
      <line x1="100" y1="14" x2="100" y2="72"/><line x1="108" y1="14" x2="108" y2="72"/><line x1="116" y1="14" x2="116" y2="72"/>
    </g>
    <rect x="80" y="12" width="6" height="60" rx="3" fill="#fff" opacity=".16"/>
  </svg>`;
}
