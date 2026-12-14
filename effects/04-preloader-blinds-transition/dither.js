// Ordered (Bayer) dithering in canvas 2D.
// A grayscale picture is painted once into a small offscreen canvas and its
// brightness is cached. Each frame only compares brightness x progress against
// the 8x8 Bayer threshold, writes a 1-bit ImageData and blits it. The visible
// canvas is scaled up with `image-rendering: pixelated` so every cell is a crisp dot.

// 8x8 Bayer matrix, built by the classic recursion M2n = [[4M, 4M+2], [4M+3, 4M+1]].
const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    const next = [];
    for (let y = 0; y < n * 2; y++) {
      next[y] = [];
      for (let x = 0; x < n * 2; x++) {
        const q = y < n ? (x < n ? 0 : 2) : x < n ? 3 : 1;
        next[y][x] = 4 * m[y % n][x % n] + q;
      }
    }
    m = next;
  }
  return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
})();

/**
 * @param {HTMLCanvasElement} canvas visible canvas (its size is set here)
 * @param {number} w cells across
 * @param {number} h cells down
 * @param {(ctx: CanvasRenderingContext2D, w: number, h: number) => void} paint draws in grays on black
 * @param {number[]} ink RGB of the dots
 * @returns {(progress: number, sweep?: number) => void} render function
 */
export function createDither(canvas, w, h, paint, ink = [239, 228, 208]) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const src = document.createElement('canvas');
  src.width = w;
  src.height = h;
  const sctx = src.getContext('2d', { willReadFrequently: true });
  sctx.fillStyle = '#000';
  sctx.fillRect(0, 0, w, h);
  paint(sctx, w, h);
  const data = sctx.getImageData(0, 0, w, h).data;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = data[i * 4] / 255;

  const out = ctx.createImageData(w, h);
  const px = out.data;
  for (let i = 0; i < w * h; i++) {
    px[i * 4] = ink[0];
    px[i * 4 + 1] = ink[1];
    px[i * 4 + 2] = ink[2];
  }

  // progress 0 = empty, 1 = full picture. sweep > 0 delays columns left to right.
  return function render(progress, sweep = 0) {
    for (let y = 0; y < h; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < w; x++) {
        let p = progress;
        if (sweep) p = Math.min(1, Math.max(0, progress * (1 + sweep) - (sweep * x) / w));
        const i = y * w + x;
        px[i * 4 + 3] = lum[i] * p > BAYER[row + (x & 7)] ? 255 : 0;
      }
    }
    ctx.putImageData(out, 0, 0);
  };
}

const g = (v) => {
  const c = Math.round(v * 255);
  return `rgb(${c},${c},${c})`;
};

function vgrad(ctx, y0, y1, a, b) {
  const gr = ctx.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, g(a));
  gr.addColorStop(1, g(b));
  return gr;
}

/** Our mascot: an ibex on a rock in front of a low sun. Drawn in a 160x160 space. */
export function paintMascot(ctx, w, h) {
  ctx.save();
  ctx.scale(w / 160, h / 160);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Sun disc: soft radial falloff reads as a sparse dot field.
  const sun = ctx.createRadialGradient(104, 66, 4, 104, 66, 50);
  sun.addColorStop(0, g(0.62));
  sun.addColorStop(0.7, g(0.3));
  sun.addColorStop(1, g(0));
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(104, 66, 50, 0, Math.PI * 2);
  ctx.fill();

  // Rock.
  ctx.fillStyle = vgrad(ctx, 118, 160, 0.72, 0.18);
  ctx.beginPath();
  ctx.moveTo(30, 160);
  ctx.lineTo(44, 128);
  ctx.lineTo(62, 120);
  ctx.lineTo(96, 118);
  ctx.lineTo(118, 126);
  ctx.lineTo(136, 160);
  ctx.closePath();
  ctx.fill();

  // Legs (behind the body).
  ctx.strokeStyle = g(0.7);
  ctx.lineWidth = 4.2;
  [
    [62, 98, 58, 121],
    [70, 100, 72, 120],
    [98, 100, 96, 119],
    [106, 98, 112, 121],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // Body.
  ctx.fillStyle = vgrad(ctx, 76, 106, 1, 0.5);
  ctx.beginPath();
  ctx.ellipse(84, 90, 31, 15, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Tail.
  ctx.fillStyle = g(0.8);
  ctx.beginPath();
  ctx.ellipse(115, 82, 5, 3, -0.8, 0, Math.PI * 2);
  ctx.fill();

  // Neck.
  ctx.fillStyle = vgrad(ctx, 56, 96, 0.95, 0.65);
  ctx.beginPath();
  ctx.moveTo(56, 84);
  ctx.quadraticCurveTo(48, 70, 44, 58);
  ctx.lineTo(56, 54);
  ctx.quadraticCurveTo(62, 70, 72, 80);
  ctx.closePath();
  ctx.fill();

  // Head.
  ctx.fillStyle = vgrad(ctx, 48, 70, 1, 0.7);
  ctx.beginPath();
  ctx.ellipse(44, 58, 12, 7, 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Beard.
  ctx.fillStyle = g(0.75);
  ctx.beginPath();
  ctx.moveTo(36, 63);
  ctx.lineTo(34, 74);
  ctx.lineTo(41, 66);
  ctx.closePath();
  ctx.fill();

  // Horns: long ridged arcs sweeping back, drawn as tapering strokes.
  ctx.strokeStyle = g(0.9);
  for (let k = 0; k < 4; k++) {
    ctx.lineWidth = 5.2 - k * 1.2;
    ctx.beginPath();
    ctx.moveTo(48 + k * 0.4, 52);
    ctx.quadraticCurveTo(54 + k, 22 - k, 82 + k * 2, 36 + k * 3);
    ctx.stroke();
  }
  // Ridges on the horn.
  ctx.strokeStyle = g(0.35);
  ctx.lineWidth = 0.9;
  for (let t = 0.15; t < 0.9; t += 0.13) {
    const x = (1 - t) ** 2 * 48 + 2 * (1 - t) * t * 54 + t * t * 82;
    const y = (1 - t) ** 2 * 52 + 2 * (1 - t) * t * 22 + t * t * 36;
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 2);
    ctx.lineTo(x + 2, y + 2);
    ctx.stroke();
  }

  // Ear.
  ctx.fillStyle = g(0.85);
  ctx.beginPath();
  ctx.ellipse(54, 52, 5, 2.2, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Eye.
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(45, 55, 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Brand word painted in Anton with a top-lit gradient, so the dither shows texture. */
export function brandPainter(word) {
  return (ctx, w, h) => {
    ctx.font = '400 100px Anton, Impact, sans-serif';
    const m = ctx.measureText(word);
    const asc = m.actualBoundingBoxAscent || 74;
    ctx.save();
    ctx.scale(w / m.width, h / asc);
    ctx.fillStyle = vgrad(ctx, 0, asc, 1, 0.42);
    ctx.fillText(word, 0, asc);
    ctx.restore();
  };
}

/** Height / width of the word in Anton, used to size the brand canvas. */
export function wordRatio(word) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '400 100px Anton, Impact, sans-serif';
  const m = ctx.measureText(word);
  return (m.actualBoundingBoxAscent || 74) / m.width;
}
