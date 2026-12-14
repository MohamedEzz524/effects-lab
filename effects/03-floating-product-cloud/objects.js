// Placeholder "product cutouts" for the made-up brand Ostra Objects.
// Each one is drawn with Canvas 2D on a transparent square, then used as a
// Three.js texture. No photos, no downloads.

export const TEX_SIZE = 384;

// Muted, warm palette that sits well on the warm-grey background.
const C = {
  oak: '#c99a66', walnut: '#7b4a2c', terracotta: '#c4572e', sage: '#8c9c78',
  forest: '#2f4a3a', ochre: '#d9a23c', charcoal: '#2b2825', cream: '#f1e8da',
  steel: '#9aa1a3', blush: '#e2b19a', cobalt: '#3b5a9c', moss: '#5e7a45',
};

/** Lighten (amt > 0) or darken (amt < 0) a hex colour. */
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) * amt : v * amt))));
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
const poly = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const ellipse = (ctx, x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
const line = (ctx, pts, w, col) => {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
};

// All drawers work in a 100 x 100 box.
const DRAW = {
  chair(ctx, a) {
    ctx.fillStyle = shade(a, -0.25);
    rr(ctx, 31, 62, 3, 26, 1.5); rr(ctx, 66, 62, 3, 26, 1.5);
    ctx.fillStyle = a;
    rr(ctx, 30, 12, 40, 30, 7);
    rr(ctx, 33, 40, 4, 20, 2); rr(ctx, 63, 40, 4, 20, 2);
    ctx.fillStyle = shade(a, 0.18);
    poly(ctx, [[26, 56], [74, 56], [80, 64], [20, 64]]);
    ctx.fillStyle = shade(a, -0.12);
    rr(ctx, 20, 63, 60, 4, 1.5);
    ctx.fillStyle = a;
    rr(ctx, 22, 66, 4, 28, 2); rr(ctx, 74, 66, 4, 28, 2);
    ctx.fillStyle = shade(a, 0.3);
    rr(ctx, 34, 16, 32, 3, 1.5);
  },
  bench(ctx, a, b) {
    ctx.fillStyle = b;
    rr(ctx, 14, 44, 4, 44, 2); rr(ctx, 82, 44, 4, 44, 2);
    rr(ctx, 12, 60, 10, 4, 2); rr(ctx, 78, 60, 10, 4, 2);
    ctx.fillStyle = a;
    for (let i = 0; i < 3; i++) rr(ctx, 8, 30 + i * 8, 84, 5.5, 2);
    ctx.fillStyle = shade(a, 0.15);
    rr(ctx, 6, 58, 88, 5, 2); rr(ctx, 6, 64, 88, 4, 2);
    ctx.fillStyle = shade(b, 0.15);
    rr(ctx, 10, 86, 12, 3, 1.5); rr(ctx, 78, 86, 12, 3, 1.5);
  },
  floorLamp(ctx, a, b) {
    ctx.fillStyle = b;
    ellipse(ctx, 50, 93, 15, 3.5);
    rr(ctx, 48.6, 36, 2.8, 57, 1.4);
    ctx.fillStyle = 'rgba(255, 232, 170, 0.55)';
    poly(ctx, [[34, 36], [66, 36], [80, 66], [20, 66]]);
    ctx.fillStyle = a;
    poly(ctx, [[36, 8], [64, 8], [74, 36], [26, 36]]);
    ctx.fillStyle = shade(a, -0.18);
    rr(ctx, 25, 34, 50, 3, 1.5);
    ctx.fillStyle = shade(a, 0.25);
    poly(ctx, [[38, 10], [44, 10], [38, 34], [30, 34]]);
  },
  pendant(ctx, a) {
    line(ctx, [[50, 0], [50, 36]], 1.4, C.charcoal);
    ctx.fillStyle = shade(a, -0.2);
    rr(ctx, 45, 34, 10, 8, 2);
    ctx.fillStyle = '#ffe3a1';
    ellipse(ctx, 50, 72, 9, 6);
    ctx.fillStyle = a;
    ctx.beginPath(); ctx.arc(50, 72, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(a, 0.28);
    ctx.beginPath(); ctx.arc(50, 72, 30, Math.PI * 1.08, Math.PI * 1.35); ctx.lineTo(50, 72); ctx.closePath(); ctx.fill();
  },
  planter(ctx, a, b) {
    const leaf = (x, y, rx, ry, rot, col) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ellipse(ctx, 0, 0, rx, ry); ctx.restore();
    };
    line(ctx, [[50, 62], [50, 30]], 1.6, shade(b, -0.2));
    line(ctx, [[50, 58], [36, 36]], 1.4, shade(b, -0.2));
    line(ctx, [[50, 56], [66, 32]], 1.4, shade(b, -0.2));
    leaf(36, 30, 7, 14, -0.6, b); leaf(66, 26, 7, 15, 0.6, shade(b, 0.12));
    leaf(50, 20, 7, 16, 0.05, shade(b, -0.1)); leaf(26, 46, 6, 12, -1.1, shade(b, 0.2));
    leaf(76, 44, 6, 12, 1.1, b); leaf(42, 46, 5, 10, -0.3, shade(b, 0.28));
    ctx.fillStyle = a;
    poly(ctx, [[28, 60], [72, 60], [66, 94], [34, 94]]);
    ctx.fillStyle = shade(a, 0.15);
    rr(ctx, 25, 57, 50, 7, 2);
    ctx.fillStyle = shade(a, -0.15);
    poly(ctx, [[60, 64], [70, 64], [65, 94], [58, 94]]);
  },
  sign(ctx, a, b) {
    ctx.fillStyle = C.charcoal;
    rr(ctx, 47, 18, 6, 78, 2);
    ctx.fillStyle = a;
    poly(ctx, [[14, 16], [76, 16], [86, 25], [76, 34], [14, 34]]);
    ctx.fillStyle = b;
    poly(ctx, [[84, 40], [26, 40], [16, 48], [26, 56], [84, 56]]);
    ctx.fillStyle = C.cream;
    ctx.font = '700 9px "Inter Variable", Inter, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARK', 20, 25.5);
    ctx.fillText('CAFE', 34, 48.5);
    ctx.fillStyle = shade(C.charcoal, 0.2);
    rr(ctx, 42, 92, 16, 4, 2);
  },
  stool(ctx, a) {
    line(ctx, [[40, 38], [28, 92]], 3.2, shade(a, -0.2));
    line(ctx, [[60, 38], [72, 92]], 3.2, shade(a, -0.2));
    line(ctx, [[50, 40], [50, 94]], 3.2, shade(a, -0.32));
    ctx.strokeStyle = shade(a, -0.1); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(50, 70, 18, 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = shade(a, -0.15);
    ellipse(ctx, 50, 38, 24, 7.5);
    ctx.fillStyle = a;
    ellipse(ctx, 50, 35, 24, 7);
    ctx.fillStyle = shade(a, 0.25);
    ellipse(ctx, 44, 33.5, 10, 2.4);
  },
  table(ctx, a, b) {
    ctx.fillStyle = b;
    rr(ctx, 47, 38, 6, 50, 2);
    ellipse(ctx, 50, 92, 22, 4);
    ctx.fillStyle = shade(a, -0.2);
    ellipse(ctx, 50, 38, 40, 9.5);
    ctx.fillStyle = a;
    ellipse(ctx, 50, 35, 40, 9);
    ctx.fillStyle = shade(a, 0.22);
    ellipse(ctx, 40, 33, 16, 3);
  },
  bollard(ctx, a) {
    ctx.fillStyle = 'rgba(255, 220, 150, 0.35)';
    ellipse(ctx, 50, 36, 30, 14);
    ctx.fillStyle = a;
    rr(ctx, 36, 18, 28, 78, 13);
    ctx.fillStyle = '#ffe4a6';
    rr(ctx, 36, 30, 28, 11, 2);
    ctx.fillStyle = shade(a, 0.2);
    rr(ctx, 40, 46, 4, 44, 2);
  },
  bin(ctx, a) {
    ctx.fillStyle = a;
    rr(ctx, 28, 26, 44, 68, 6);
    ctx.fillStyle = shade(a, -0.25);
    for (let i = 0; i < 5; i++) rr(ctx, 34 + i * 7, 34, 3, 50, 1.5);
    ctx.fillStyle = shade(a, 0.12);
    rr(ctx, 24, 18, 52, 9, 3);
    ctx.fillStyle = C.charcoal;
    rr(ctx, 40, 21, 20, 3, 1.5);
  },
  vase(ctx, a, b) {
    ctx.fillStyle = a;
    ctx.beginPath();
    ctx.moveTo(40, 14); ctx.lineTo(60, 14);
    ctx.bezierCurveTo(60, 30, 80, 44, 78, 66);
    ctx.bezierCurveTo(76, 86, 64, 94, 50, 94);
    ctx.bezierCurveTo(36, 94, 24, 86, 22, 66);
    ctx.bezierCurveTo(20, 44, 40, 30, 40, 14);
    ctx.fill();
    ctx.fillStyle = b;
    rr(ctx, 23, 58, 54, 6, 1);
    rr(ctx, 25, 68, 50, 3, 1);
    ctx.fillStyle = shade(a, 0.25);
    rr(ctx, 30, 44, 4, 36, 2);
    ctx.fillStyle = shade(a, -0.2);
    ellipse(ctx, 50, 14, 10, 2.5);
  },
  rack(ctx, a) {
    for (let i = 0; i < 3; i++) {
      const x = 22 + i * 22;
      line(ctx, [[x, 92], [x, 40]], 4.5, shade(a, -0.1 * i));
      ctx.strokeStyle = shade(a, -0.1 * i); ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(x + 9, 40, 9, Math.PI, 0); ctx.stroke();
      line(ctx, [[x + 18, 40], [x + 18, 92]], 4.5, shade(a, -0.1 * i));
    }
    ctx.fillStyle = shade(a, -0.35);
    rr(ctx, 14, 90, 76, 4, 2);
  },
};

// 12 objects, each with a name and colourway. The cloud cycles through these.
export const CATALOG = [
  { type: 'chair', name: 'Linden Chair', a: C.oak },
  { type: 'bench', name: 'Common Bench', a: C.oak, b: C.charcoal },
  { type: 'floorLamp', name: 'Arc Floor Lamp', a: C.terracotta, b: C.charcoal },
  { type: 'planter', name: 'Fern Planter', a: C.terracotta, b: C.moss },
  { type: 'sign', name: 'Wayfinder Post', a: C.forest, b: C.terracotta },
  { type: 'stool', name: 'Milk Stool', a: C.walnut },
  { type: 'table', name: 'Plaza Table', a: C.cream, b: C.charcoal },
  { type: 'bollard', name: 'Glow Bollard', a: C.charcoal },
  { type: 'bin', name: 'Tidy Bin', a: C.sage },
  { type: 'pendant', name: 'Bell Pendant', a: C.ochre },
  { type: 'vase', name: 'Pod Vessel', a: C.blush, b: C.terracotta },
  { type: 'rack', name: 'Loop Rack', a: C.steel },
  // alternate colourways
  { type: 'chair', name: 'Linden Chair, Cobalt', a: C.cobalt },
  { type: 'stool', name: 'Milk Stool, Ochre', a: C.ochre },
  { type: 'planter', name: 'Fern Planter, Stone', a: C.cream, b: C.forest },
  { type: 'bench', name: 'Common Bench, Forest', a: C.forest, b: C.charcoal },
  { type: 'vase', name: 'Pod Vessel, Sage', a: C.sage, b: C.cream },
  { type: 'pendant', name: 'Bell Pendant, Clay', a: C.terracotta },
];

/**
 * Draws one catalog entry and returns the canvas plus its alpha channel,
 * which main.js uses for pixel-accurate hover (clicks on empty corners miss).
 */
export function drawObject(entry) {
  const S = TEX_SIZE;
  const art = document.createElement('canvas');
  art.width = art.height = S;
  const a = art.getContext('2d');
  a.scale(S / 100, S / 100);
  // Keep the drawing inside a margin so the shadow is never clipped.
  a.translate(8, 6); a.scale(0.84, 0.84);
  DRAW[entry.type](a, entry.a, entry.b);

  const out = document.createElement('canvas');
  out.width = out.height = S;
  const o = out.getContext('2d', { willReadFrequently: true });
  o.shadowColor = 'rgba(60, 44, 30, 0.28)';
  o.shadowBlur = S * 0.03;
  o.shadowOffsetY = S * 0.02;
  o.drawImage(art, 0, 0);

  const data = o.getImageData(0, 0, S, S).data;
  const alpha = new Uint8Array(S * S);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  return { canvas: out, alpha };
}
