// Cut a product photo shot on a plain light backdrop into a transparent WebP.
// Usage: node tools/cutout.mjs <in.jpg> <out.webp> <maxSide> [t0] [t1]
// The background colour is estimated per corner and interpolated across the frame,
// so soft grey gradients still key out. Only pixels connected to the border are cut,
// so highlights inside the object stay opaque.
import { execFileSync } from 'node:child_process';

const [, , input, output, maxSideArg, t0Arg, t1Arg] = process.argv;
const maxSide = Number(maxSideArg || 800);
const T0 = Number(t0Arg || 18); // distance below which a pixel is fully background
const T1 = Number(t1Arg || 42); // distance above which a pixel is fully object
const LUMA = Number(process.env.LUMA || 0.35); // low weight lets soft grey shadows key out

const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', input]).toString().trim();
const [W, H] = probe.split(',').map(Number);
const rgb = execFileSync('ffmpeg', ['-v', 'error', '-i', input, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: W * H * 4 });

// Average colour of a corner patch.
const patch = (cx, cy) => {
  const s = Math.round(Math.min(W, H) * 0.04);
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = cy; y < cy + s; y++) for (let x = cx; x < cx + s; x++) {
    const i = (y * W + x) * 3; r += rgb[i]; g += rgb[i + 1]; b += rgb[i + 2]; n++;
  }
  return [r / n, g / n, b / n];
};
const s = Math.round(Math.min(W, H) * 0.04);
const c = [patch(0, 0), patch(W - s, 0), patch(0, H - s), patch(W - s, H - s)];
const bgAt = (x, y) => {
  const u = x / (W - 1), v = y / (H - 1);
  return [0, 1, 2].map(k => (c[0][k] * (1 - u) + c[1][k] * u) * (1 - v) + (c[2][k] * (1 - u) + c[3][k] * u) * v);
};

const dist = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 3, bg = bgAt(x, y);
  const dr = rgb[i] - bg[0], dg = rgb[i + 1] - bg[1], db = rgb[i + 2] - bg[2];
  // Weight chroma change above luma change so soft grey shadows key out.
  const luma = Math.abs(0.299 * dr + 0.587 * dg + 0.114 * db);
  const chroma = Math.hypot(dr - dg, dg - db, db - dr);
  dist[y * W + x] = Math.max(luma * LUMA, chroma * 1.1);
}

// Flood from the border through background-like pixels.
const bg = new Uint8Array(W * H);
const stack = [];
const push = p => { if (!bg[p] && dist[p] < T1) { bg[p] = 1; stack.push(p); } };
for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
while (stack.length) {
  const p = stack.pop(), x = p % W, y = (p / W) | 0;
  if (x > 0) push(p - 1); if (x < W - 1) push(p + 1);
  if (y > 0) push(p - W); if (y < H - 1) push(p + W);
}

// Background pockets enclosed by the object (gaps between stems) are not reachable
// from the border. Cut any enclosed background-like region larger than 0.2% of the frame;
// small ones are highlights and stay.
const seen = new Uint8Array(W * H);
const minPocket = W * H * 0.002;
for (let p0 = 0; p0 < W * H; p0++) {
  if (bg[p0] || seen[p0] || dist[p0] >= T0) continue;
  const region = [p0]; seen[p0] = 1;
  for (let k = 0; k < region.length; k++) {
    const p = region[k], x = p % W, y = (p / W) | 0;
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
      if (q >= 0 && !seen[q] && !bg[q] && dist[q] < T1) { seen[q] = 1; region.push(q); }
    }
  }
  if (region.length > minPocket) for (const p of region) bg[p] = 1;
}

const rgba = Buffer.alloc(W * H * 4);
let minX = W, minY = H, maxX = 0, maxY = 0;
for (let p = 0; p < W * H; p++) {
  let a = 255;
  if (bg[p]) {
    const t = Math.min(1, Math.max(0, (dist[p] - T0) / (T1 - T0)));
    a = Math.round(255 * t * t * (3 - 2 * t));
  }
  rgba[p * 4] = rgb[p * 3]; rgba[p * 4 + 1] = rgb[p * 3 + 1]; rgba[p * 4 + 2] = rgb[p * 3 + 2]; rgba[p * 4 + 3] = a;
  if (a > 128) { const x = p % W, y = (p / W) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
}

const pad = 6;
minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
maxX = Math.min(W - 1, maxX + pad); maxY = Math.min(H - 1, maxY + pad);
const cw = maxX - minX + 1, ch = maxY - minY + 1;
const scale = Math.min(1, maxSide / Math.max(cw, ch));
const ow = Math.round(cw * scale / 2) * 2, oh = Math.round(ch * scale / 2) * 2;

execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-',
  '-vf', `crop=${cw}:${ch}:${minX}:${minY},scale=${ow}:${oh}:flags=lanczos`,
  '-c:v', 'libwebp', '-quality', '80', '-pix_fmt', 'yuva420p', '-frames:v', '1', output], { input: rgba });
console.log(`${output} ${ow}x${oh}`);
