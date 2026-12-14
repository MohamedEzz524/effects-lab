// Vertical line raster: every column of a small value field becomes a thin vertical
// stroke whose width follows the value. Used for the preloader clip, the wordmark
// and the counter. Our own take on the "lined" print look of the reference.

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Stable pseudo-random per column, so text edges keep the same comb on every frame.
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function setupCanvas(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// Shaded strokes: one rect per cell, width from the value (video frames).
export function drawShaded(ctx, field, cols, rows, W, H, color, reveal = 1) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = color;
  const cw = W / cols;
  const rh = H / rows;
  for (let c = 0; c < cols; c++) {
    // reveal sweeps the strokes in column by column with a soft edge
    const gate = clamp01((reveal * (cols + 12) - c) / 12);
    if (gate <= 0) continue;
    const x = c * cw;
    for (let r = 0; r < rows; r++) {
      const v = field[r * cols + c] * gate;
      if (v < 0.08) continue;
      const w = cw * (0.18 + 0.62 * v);
      ctx.fillRect(x + (cw - w) / 2, r * rh, w, rh + 0.6);
    }
  }
}

// Solid strokes with a ragged comb at each end (text). `grow` 0..1 draws each
// stroke from its centre outwards, column order shuffled a little.
export function drawComb(ctx, field, cols, rows, W, H, color, grow = 1, comb = 0.06) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = color;
  const cw = W / cols;
  const rh = H / rows;
  const sw = Math.max(1, cw * 0.56);
  for (let c = 0; c < cols; c++) {
    const g = clamp01(grow * 1.6 - hash(c) * 0.6);
    if (g <= 0) continue;
    let r = 0;
    while (r < rows) {
      if (field[r * cols + c] < 0.5) { r++; continue; }
      const start = r;
      while (r < rows && field[r * cols + c] >= 0.5) r++;
      const ext = H * comb;
      const y0 = start * rh - ext * hash(c + 0.5);
      const y1 = r * rh + ext * hash(c + 0.25);
      const mid = (y0 + y1) / 2;
      const half = ((y1 - y0) / 2) * g;
      ctx.fillRect(c * cw + (cw - sw) / 2, mid - half, sw, half * 2);
    }
  }
}

// Rasterise text into a binary field the size of the stroke grid.
const scratch = document.createElement('canvas');
const sctx = scratch.getContext('2d', { willReadFrequently: true });

// `font` is a CSS font with % for the size, e.g. "800 %px 'Inter Variable'". Cap height
// fills the rows minus `pad` top and bottom; the word is stretched by `stretch`
// and squeezed if it would not fit the columns.
export function textField(text, cols, rows, { font, stretch = 1, pad = 0.12, align = 'center' } = {}) {
  scratch.width = cols;
  scratch.height = rows;
  sctx.clearRect(0, 0, cols, rows);
  sctx.fillStyle = '#fff';
  sctx.textBaseline = 'alphabetic';
  sctx.font = font.replace('%', '100');
  const m = sctx.measureText(text);
  const asc = m.actualBoundingBoxAscent;
  const left = m.actualBoundingBoxLeft;
  const inkW = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * stretch;
  const k = (rows * (1 - pad * 2)) / asc;
  const sx = Math.min(1, cols / (inkW * k));
  const drawnW = inkW * k * sx;
  sctx.save();
  sctx.translate(align === 'left' ? 0 : (cols - drawnW) / 2, rows / 2 + (asc * k) / 2);
  sctx.scale(k * stretch * sx, k);
  sctx.fillText(text, left, 0);
  sctx.restore();
  const d = sctx.getImageData(0, 0, cols, rows).data;
  const f = new Float32Array(cols * rows);
  for (let i = 0; i < f.length; i++) f[i] = d[i * 4 + 3] / 255;
  return f;
}

// Measure how wide a word renders at a given height, to size the wordmark box.
// Box height / width for a word drawn with textField at the same pad.
export function textRatio(text, font, stretch = 1, pad = 0.12) {
  sctx.font = font.replace('%', '100');
  const m = sctx.measureText(text);
  const inkW = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * stretch;
  return m.actualBoundingBoxAscent / inkW / (1 - pad * 2);
}

// Live clip: track the warm-coloured animal across a snowy frame and return a
// shaded field of a square window around it.
export function createClipField(video, cols, rows) {
  const coarse = document.createElement('canvas');
  const cctx = coarse.getContext('2d', { willReadFrequently: true });
  const fine = document.createElement('canvas');
  const fctx = fine.getContext('2d', { willReadFrequently: true });
  const CW = 90;
  const CH = 50;
  coarse.width = CW;
  coarse.height = CH;
  fine.width = cols;
  fine.height = rows;
  const field = new Float32Array(cols * rows);
  let cx = 0.5;
  let cy = 0.55;
  const warm = (r, g, b) => clamp01(((r - b) - 6) / 30) * clamp01((r + g + b) / 260); // snow sits near r-b = -20, the coat near +45

  // `video` may also be an <img> (the poster), used for reduced motion.
  return function sample() {
    const vw = video.videoWidth || video.naturalWidth;
    const vh = video.videoHeight || video.naturalHeight;
    if (!vw || (video.readyState !== undefined && video.readyState < 2)) return null;
    // 1. Where is the animal? Weighted centre of warm pixels on a coarse copy.
    cctx.drawImage(video, 0, 0, CW, CH);
    const cd = cctx.getImageData(0, 0, CW, CH).data;
    let sx = 0;
    let sy = 0;
    let sw = 0;
    for (let i = 0, p = 0; i < CW * CH; i++, p += 4) {
      const w = warm(cd[p], cd[p + 1], cd[p + 2]);
      if (w > 0.15) { sx += (i % CW) * w; sy += Math.floor(i / CW) * w; sw += w; }
    }
    if (sw > 2) {
      cx += (sx / sw / CW - cx) * 0.12;
      cy += (sy / sw / CH - cy) * 0.12;
    }
    // 2. Sample a square window around it at stroke resolution.
    const side = vh * 0.78;
    const x0 = Math.max(0, Math.min(vw - side, cx * vw - side / 2));
    const y0 = Math.max(0, Math.min(vh - side, cy * vh - side / 2));
    fctx.drawImage(video, x0, y0, side, side, 0, 0, cols, rows);
    const fd = fctx.getImageData(0, 0, cols, rows).data;
    for (let i = 0, p = 0; i < field.length; i++, p += 4) {
      const r = fd[p];
      const g = fd[p + 1];
      const b = fd[p + 2];
      const m = warm(r, g, b);
      // shade inside the silhouette by brightness so the coat keeps its form
      field[i] = m > 0.12 ? clamp01(0.35 + ((r + g + b) / 765) * 0.9) * clamp01(m * 2.2) : 0;
    }
    return field;
  };
}
