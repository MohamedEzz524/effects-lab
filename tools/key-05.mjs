// Key a bronze photographed on a plain studio sweep into a transparent cut-out.
// The sweep changes brightness from top to bottom, so the backdrop colour is
// estimated per row from the outer 12% of the frame on each side, and alpha is
// the colour distance from that row's backdrop.
// Usage: node tools/key-05.mjs <in.jpg> <out.webp> <workHeight> [cropBottom 0..1]
import { execFileSync } from 'node:child_process';

const FF = 'C:/ffmpeg/bin/ffmpeg';
const FP = 'C:/ffmpeg/bin/ffprobe';
const [, , inFile, outFile, workH = '1100', cropBottom = '0'] = process.argv;

const [w0, h0] = execFileSync(FP, ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', inFile])
  .toString().trim().split(',').map(Number);
const H = Number(workH);
const W = Math.round((w0 / h0) * H / 2) * 2;
const rgb = execFileSync(FF, ['-v', 'error', '-i', inFile, '-vf', `scale=${W}:${H}:flags=lanczos`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });

const median = (arr) => arr.sort((a, b) => a - b)[arr.length >> 1];
const side = Math.round(W * 0.12);
const alpha = new Float32Array(W * H);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

for (let y = 0; y < H; y++) {
  const r = [], g = [], b = [];
  for (let x = 0; x < W; x++) {
    if (x > side && x < W - side) continue;
    const i = (y * W + x) * 3;
    r.push(rgb[i]); g.push(rgb[i + 1]); b.push(rgb[i + 2]);
  }
  const br = median(r), bg = median(g), bb = median(b);
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const d = Math.hypot(rgb[i] - br, rgb[i + 1] - bg, rgb[i + 2] - bb);
    alpha[y * W + x] = smooth(16, 40, d);
  }
}

// The colour-distance mask misses bronze highlights that match the sweep and
// keeps soft floor shadows. So the real mask is a flood fill from the frame
// edge: it walks across the sweep and its shadows, which change gradually, and
// stops at the sharp edge of the bronze. Anything it cannot reach is the object.
const STEP = 9; // largest colour change between neighbours the fill may cross
// Floor shadows are grey but much darker than the sweep. Bronze is never
// neutral grey: even its highlights are warm. So a light, colourless pixel
// counts as backdrop too.
const grey = (i) => {
  const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
  return Math.max(r, g, b) - Math.min(r, g, b) < 10 && (r + g + b) / 3 > 95;
};
const bgLike = (i) => alpha[i] < 0.5 || grey(i);
const bgMask = new Uint8Array(W * H);
const queue = new Int32Array(W * H);
let qh = 0, qt = 0;
const seed = (i) => { if (!bgMask[i]) { bgMask[i] = 1; queue[qt++] = i; } };
for (let x = 0; x < W; x++) { seed(x); seed((H - 1) * W + x); }
for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
// Gaps enclosed by the object (between a horse's legs) never touch the frame.
// Seed every large patch that matches the sweep too; small patches are
// highlights on the bronze and stay part of the object.
{
  const seen = new Uint8Array(W * H);
  const stack = [];
  for (let i0 = 0; i0 < W * H; i0++) {
    if (seen[i0] || !bgLike(i0)) continue;
    const comp = [];
    stack.push(i0); seen[i0] = 1;
    while (stack.length) {
      const i = stack.pop(); comp.push(i);
      const x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = yy * W + xx;
        if (!seen[j] && bgLike(j)) { seen[j] = 1; stack.push(j); }
      }
    }
    if (comp.length > W * H * 0.002) comp.forEach(seed);
  }
}
const col = (i) => [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]];
while (qh < qt) {
  const i = queue[qh++];
  const x = i % W, y = (i / W) | 0;
  const [r, g, b] = col(i);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const xx = x + dx, yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
    const j = yy * W + xx;
    if (bgMask[j]) continue;
    const [r2, g2, b2] = col(j);
    if (Math.hypot(r2 - r, g2 - g, b2 - b) < STEP && (alpha[j] < 0.98 || grey(j))) seed(j);
  }
}
// Soft edge: average the hard mask over a 3x3 window.
const clean = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let s = 0, n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
    s += bgMask[yy * W + xx] ? 0 : 1; n++;
  }
  clean[y * W + x] = s / n;
}

// Optional crop of the base, then the bounding box of what is left.
const maxY = Math.round(H * (1 - Number(cropBottom)));
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < maxY; y++) for (let x = 0; x < W; x++) {
  if (clean[y * W + x] > 0.5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
}
const pad = 4;
x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(maxY - 1, y1 + pad);
const cw = ((x1 - x0 + 1) >> 1) << 1, ch = ((y1 - y0 + 1) >> 1) << 1;
const out = Buffer.alloc(cw * ch * 4);
for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
  const si = ((y + y0) * W + (x + x0));
  const o = (y * cw + x) * 4;
  out[o] = rgb[si * 3]; out[o + 1] = rgb[si * 3 + 1]; out[o + 2] = rgb[si * 3 + 2];
  out[o + 3] = Math.round(clean[si] * 255);
}
execFileSync(FF, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${cw}x${ch}`, '-i', '-', '-c:v', 'libwebp', '-pix_fmt', 'yuva420p', '-quality', '80', outFile], { input: out });
console.log(outFile, `${cw}x${ch}`);
