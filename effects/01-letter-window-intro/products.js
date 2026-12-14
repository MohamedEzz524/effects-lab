// Placeholder product art drawn as SVG, so the demo ships no photos.
// Each product has a front view and an alt view (back or detail).

const tee = (c, back) => `
  <path d="M120 70 L165 52 Q200 78 235 52 L280 70 L318 118 L282 140 L270 128 L270 330 L130 330 L130 128 L118 140 L82 118 Z" fill="${c}"/>
  ${back ? '<rect x="168" y="150" width="64" height="64" rx="32" fill="#fff" opacity=".85"/><text x="200" y="190" font-family="Anton,Impact,sans-serif" font-size="26" text-anchor="middle" fill="#111">LP</text>'
         : '<path d="M165 52 Q200 92 235 52" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="6"/><text x="200" y="200" font-family="Anton,Impact,sans-serif" font-size="30" text-anchor="middle" fill="#fff" opacity=".9">LOOP®</text>'}`;

const cap = (c, back) => `
  <path d="M110 230 Q110 120 200 116 Q290 120 290 230 Z" fill="${c}"/>
  ${back ? '<rect x="170" y="196" width="60" height="22" rx="11" fill="#111" opacity=".5"/><path d="M200 118 L200 230" stroke="#000" stroke-opacity=".15" stroke-width="4"/>'
         : '<path d="M110 230 Q60 236 52 252 Q140 262 200 238 Z" fill="${c}" opacity=".8"/><circle cx="200" cy="118" r="7" fill="#000" opacity=".25"/><text x="214" y="196" font-family="Anton,Impact,sans-serif" font-size="22" fill="#fff">LP</text>'}`
  .replace('${c}', c);

const tote = (c, back) => `
  <path d="M160 120 Q160 70 200 70 Q240 70 240 120" fill="none" stroke="${c}" stroke-width="12"/>
  <rect x="118" y="118" width="164" height="200" rx="6" fill="${c}"/>
  ${back ? '<rect x="140" y="150" width="120" height="8" fill="#fff" opacity=".6"/><rect x="140" y="168" width="80" height="8" fill="#fff" opacity=".6"/>'
         : '<text x="200" y="236" font-family="Anton,Impact,sans-serif" font-size="44" text-anchor="middle" fill="#fff">LOOP</text>'}`;

const mug = (c, back) => `
  <rect x="130" y="140" width="120" height="150" rx="14" fill="${c}"/>
  <path d="M250 170 Q300 170 300 215 Q300 260 250 260" fill="none" stroke="${c}" stroke-width="16"/>
  ${back ? '<circle cx="190" cy="215" r="34" fill="#fff" opacity=".8"/>' : '<text x="190" y="225" font-family="Anton,Impact,sans-serif" font-size="26" text-anchor="middle" fill="#fff">MON</text>'}`;

const sock = (c, back) => `
  <path d="M170 70 L240 70 L240 230 Q240 300 180 310 L130 310 Q100 310 104 282 Q110 258 150 250 L170 240 Z" fill="${c}"/>
  <rect x="170" y="70" width="70" height="26" fill="#fff" opacity="${back ? 0.3 : 0.7}"/>
  ${back ? '<rect x="170" y="110" width="70" height="10" fill="#fff" opacity=".5"/>' : ''}`;

const hood = (c, back) => `
  <path d="M120 96 L160 70 Q200 40 240 70 L280 96 L320 160 L286 178 L276 166 L276 330 L124 330 L124 166 L114 178 L80 160 Z" fill="${c}"/>
  ${back ? '<path d="M160 70 Q200 150 240 70" fill="#000" opacity=".2"/>' : '<path d="M160 70 Q200 130 240 70" fill="#000" opacity=".25"/><rect x="160" y="230" width="80" height="40" rx="6" fill="#000" opacity=".15"/>'}`;

const shapes = { tee, cap, tote, mug, sock, hood };

export const products = [
  { name: 'Grid Tee', price: '$30', kind: 'tee', color: '#1d1d1f', bg: '#e9e4dc', alt: '#ff2e1f' },
  { name: 'Mono Cap', price: '$24', kind: 'cap', color: '#111', bg: '#dedad2', alt: '#2f5bff' },
  { name: 'Loop Tote', price: '$18', kind: 'tote', color: '#ff2e1f', bg: '#ebe6de', alt: '#111' },
  { name: 'Studio Mug', price: '$16', kind: 'mug', color: '#2f5bff', bg: '#e4e0d8', alt: '#f4c400' },
  { name: 'Stripe Sock', price: '$12', kind: 'sock', color: '#f4c400', bg: '#e8e3db', alt: '#1d1d1f' },
  { name: 'Heavy Hood', price: '$58', kind: 'hood', color: '#55524c', bg: '#e2ddd5', alt: '#ff2e1f' },
];

/** Returns an SVG string. `alt` draws the second view on a bold colour field. */
export function productSVG(p, alt = false) {
  const bg = alt ? p.alt : p.bg;
  const fill = alt ? (p.alt === p.color ? '#fff' : p.color) : p.color;
  return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name}${alt ? ', back view' : ''}">
    <rect width="400" height="400" fill="${bg}"/>
    <g transform="translate(0 10)">${shapes[p.kind](fill, alt)}</g></svg>`;
}
