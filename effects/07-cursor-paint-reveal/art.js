// Placeholder product art, drawn with Canvas 2D. No image files.
// Each product has two layers: `outer` (what you see first) and `inner` (what the paint reveals).
// Products are drawn in a 1000 x 1000 box centred on (0, 0); the box is placed by `layout()`.

export const products = {
  serum: {
    kicker: 'Verdane / Nº 07 Night Serum',
    title: 'See what’s inside.',
    copy: 'Paint through the amber glass to find the formula: four actives, one dropper, no filler.',
    ink: '#e8dccb',
  },
  sneaker: {
    kicker: 'Kinetic Runner 2 / Size 42',
    title: 'Feel the structure.',
    copy: 'Paint across the shoe to x-ray it: carbon plate, foam cells and a heel counter that holds.',
    ink: '#cfd4ff',
  },
};

/** Where the product box sits for a given canvas size (CSS px). Text gets the rest. */
export function layout(w, h) {
  if (w >= 820 && w / h > 1.05) {
    const s = Math.min(h * 0.82, w * 0.46);
    return { cx: w * 0.69, cy: h * 0.54, s };
  }
  const s = Math.min(w * 0.96, h * 0.5);
  return { cx: w * 0.5, cy: h * 0.69, s };
}

/**
 * Draws one layer into a canvas sized w x h CSS px at the given pixel ratio.
 * @param {HTMLCanvasElement} canvas
 * @param {'serum'|'sneaker'} product
 * @param {'outer'|'inner'} layer
 */
export function drawLayer(canvas, product, layer, w, h, ratio) {
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const box = layout(w, h);
  // Callout text is set in box units; on a small box (phones) scale it up so it stays readable.
  labelScale = Math.min(1.35, Math.max(1, 560 / box.s));
  const fn = { serum: { outer: serumOuter, inner: serumInner }, sneaker: { outer: sneakerOuter, inner: sneakerInner } }[product][layer];
  fn(ctx, w, h, box);
}

// ---------- helpers ----------

let labelScale = 1;

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Enter the 1000-unit product box. Call ctx.restore() when done. */
function enterBox(ctx, { cx, cy, s }) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 1000, s / 1000);
}

function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function text(ctx, str, x, y, font, color, align = 'left', spacing = '0px') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing;
  ctx.fillText(str, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function glow(ctx, color, blur) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

function noGlow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

/** A leader line from a point in the product to a two-line label. */
function callout(ctx, [px, py], [lx, ly], title, sub, color) {
  const right = lx > px;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(lx + (right ? -14 : 14), ly);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px, py, 14, 0, Math.PI * 2);
  ctx.globalAlpha = 0.4;
  ctx.stroke();
  ctx.globalAlpha = 1;
  const align = right ? 'left' : 'right';
  text(ctx, title, lx, ly + 2, `600 ${30 * labelScale}px "Inter Variable", sans-serif`, color, align);
  text(ctx, sub, lx, ly + 34 * labelScale, `400 ${21 * labelScale}px "Inter Variable", sans-serif`, color + 'aa', align);
}

// ---------- Serum ----------

function bottleBody(ctx) {
  // Shoulders up top, generous radius at the base.
  ctx.beginPath();
  ctx.moveTo(-62, -110);
  ctx.lineTo(62, -110);
  ctx.bezierCurveTo(130, -110, 170, -70, 170, -10);
  ctx.lineTo(170, 340);
  ctx.quadraticCurveTo(170, 405, 105, 405);
  ctx.lineTo(-105, 405);
  ctx.quadraticCurveTo(-170, 405, -170, 340);
  ctx.lineTo(-170, -10);
  ctx.bezierCurveTo(-170, -70, -130, -110, -62, -110);
  ctx.closePath();
}

function bulbPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-50, -180);
  ctx.lineTo(-50, -360);
  ctx.bezierCurveTo(-50, -440, 50, -440, 50, -360);
  ctx.lineTo(50, -180);
  ctx.closePath();
}

function serumOuter(ctx, w, h, box) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, h, [[0, '#f1e7d8'], [1, '#d8c4a8']]);
  ctx.fillRect(0, 0, w, h);
  // Soft sun disc behind the bottle.
  ctx.fillStyle = radial(ctx, box.cx, box.cy - box.s * 0.05, box.s * 0.55, [[0, '#fbf3e6'], [0.7, 'rgba(251,243,230,0.55)'], [1, 'rgba(251,243,230,0)']]);
  ctx.fillRect(0, 0, w, h);

  enterBox(ctx, box);
  // Floor shadow.
  ctx.save();
  ctx.scale(1, 0.12);
  ctx.fillStyle = radial(ctx, 0, 405 / 0.12, 260, [[0, 'rgba(70,40,15,0.35)'], [1, 'rgba(70,40,15,0)']]);
  ctx.fillRect(-300, 405 / 0.12 - 300, 600, 600);
  ctx.restore();

  // Amber glass.
  bottleBody(ctx);
  ctx.fillStyle = linear(ctx, -170, 0, 170, 0, [[0, '#6e2d10'], [0.16, '#b85f25'], [0.42, '#e5a160'], [0.7, '#b0561f'], [1, '#5e250c']]);
  ctx.fill();
  ctx.save();
  bottleBody(ctx);
  ctx.clip();
  // Vertical highlight + rim light.
  ctx.fillStyle = linear(ctx, 0, -100, 0, 400, [[0, 'rgba(255,255,255,0)'], [0.2, 'rgba(255,248,235,0.55)'], [0.85, 'rgba(255,248,235,0.35)'], [1, 'rgba(255,255,255,0)']]);
  ctx.beginPath();
  ctx.roundRect(-132, -80, 24, 470, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,230,200,0.18)';
  ctx.fillRect(132, -60, 10, 440);
  ctx.restore();

  // Label.
  ctx.fillStyle = '#f7f0e5';
  ctx.beginPath();
  ctx.roundRect(-138, 40, 276, 270, 6);
  ctx.fill();
  text(ctx, 'VERDANE', 0, 92, '600 25px "Inter Variable", sans-serif', '#3a2414', 'center', '7px');
  text(ctx, 'Nº 07', 0, 196, 'italic 300 92px "Fraunces Variable", serif', '#8a3c15', 'center');
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(-60, 222, 120, 2);
  text(ctx, 'NIGHT SERUM', 0, 260, '500 18px "Inter Variable", sans-serif', '#3a2414', 'center', '4px');
  text(ctx, '30 ml / 1 fl oz', 0, 288, '400 15px "Inter Variable", sans-serif', '#3a2414aa', 'center');

  // Collar with ridges.
  ctx.fillStyle = linear(ctx, -64, 0, 64, 0, [[0, '#120e0b'], [0.35, '#3b322b'], [1, '#0d0a08']]);
  ctx.beginPath();
  ctx.roundRect(-64, -182, 128, 78, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let y = -174; y < -110; y += 9) ctx.fillRect(-64, y, 128, 2);

  // Rubber bulb.
  bulbPath(ctx);
  ctx.fillStyle = linear(ctx, -50, 0, 50, 0, [[0, '#17120f'], [0.3, '#4a3f37'], [0.55, '#221b16'], [1, '#0b0907']]);
  ctx.fill();
  ctx.restore();
}

function serumInner(ctx, w, h, box) {
  ctx.fillStyle = radial(ctx, box.cx, box.cy, Math.max(w, h) * 0.8, [[0, '#123f39'], [0.55, '#08211f'], [1, '#041110']]);
  ctx.fillRect(0, 0, w, h);
  const rand = seeded(7);
  // Dust of tiny particles across the whole frame.
  ctx.fillStyle = 'rgba(160,255,225,0.25)';
  for (let i = 0; i < 160; i++) {
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, rand() * 1.6 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  enterBox(ctx, box);
  const line = '#7cf2d0';
  // Concentric rings behind the bottle.
  ctx.strokeStyle = 'rgba(124,242,208,0.08)';
  ctx.lineWidth = 2;
  for (let r = 180; r < 760; r += 70) {
    ctx.beginPath();
    ctx.arc(0, 60, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glass shell, cut away.
  bottleBody(ctx);
  ctx.fillStyle = 'rgba(20,80,72,0.45)';
  ctx.fill();

  ctx.save();
  bottleBody(ctx);
  ctx.clip();
  // Liquid.
  ctx.fillStyle = linear(ctx, 0, -20, 0, 405, [[0, 'rgba(48,224,180,0.9)'], [1, 'rgba(10,110,92,0.95)']]);
  ctx.fillRect(-180, -20, 360, 440);
  ctx.strokeStyle = 'rgba(210,255,240,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -20, 170, 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Botanical sprig.
  ctx.strokeStyle = 'rgba(205,255,140,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-50, 400);
  ctx.bezierCurveTo(-60, 280, 40, 200, 20, 40);
  ctx.stroke();
  const leaves = [[-52, 330, -0.9], [-30, 270, 0.7], [-5, 215, -0.8], [18, 160, 0.6], [22, 105, -0.6], [22, 55, 0.3]];
  leaves.forEach(([x, y, a], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 ? 'rgba(190,255,120,0.55)' : 'rgba(150,240,110,0.5)';
    ctx.beginPath();
    ctx.ellipse(i % 2 ? 34 : -34, 0, 36, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Bubbles.
  for (let i = 0; i < 46; i++) {
    const x = (rand() - 0.5) * 300;
    const y = rand() * 400;
    const r = 3 + rand() * rand() * 18;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220,255,245,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,245,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();

  // Dropper tube.
  ctx.strokeStyle = 'rgba(210,255,240,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-12, -180, 24, 520, 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(48,224,180,0.6)';
  ctx.beginPath();
  ctx.roundRect(-8, 120, 16, 216, 8);
  ctx.fill();

  // Outlines with a soft glow.
  glow(ctx, line, 18);
  ctx.strokeStyle = line;
  ctx.lineWidth = 3;
  bottleBody(ctx);
  ctx.stroke();
  ctx.setLineDash([10, 9]);
  bulbPath(ctx);
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(-64, -182, 128, 78);
  ctx.stroke();
  ctx.setLineDash([]);
  noGlow(ctx);

  // Ingredient callouts.
  const c = '#d8fff3';
  callout(ctx, [60, 70], [230, 40], 'Bakuchiol 1%', 'retinol alternative', c);
  callout(ctx, [-80, 150], [-196, 120], 'Squalane 12%', 'from olives', c);
  callout(ctx, [40, 270], [230, 260], 'Oat lipids', 'barrier support', c);
  callout(ctx, [-60, 350], [-196, 350], 'Ceramide NP', 'locks in water', c);
  ctx.restore();
}

// ---------- Sneaker ----------

function upperPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-440, 120);
  ctx.bezierCurveTo(-472, 60, -472, -20, -432, -72);
  ctx.bezierCurveTo(-410, -112, -380, -142, -330, -150);
  ctx.bezierCurveTo(-280, -152, -240, -112, -190, -112);
  ctx.bezierCurveTo(-150, -112, -130, -200, -80, -216);
  ctx.bezierCurveTo(-40, -226, -6, -204, 12, -172);
  ctx.lineTo(232, -22);
  ctx.bezierCurveTo(322, 18, 420, 36, 456, 88);
  ctx.bezierCurveTo(470, 106, 466, 120, 450, 120);
  ctx.closePath();
}

function midsolePath(ctx) {
  ctx.beginPath();
  ctx.moveTo(-456, 104);
  ctx.lineTo(462, 104);
  ctx.bezierCurveTo(488, 120, 484, 172, 440, 184);
  ctx.lineTo(-398, 196);
  ctx.bezierCurveTo(-452, 196, -474, 158, -456, 104);
  ctx.closePath();
}

/** Points along the lace line, from the tongue down to the vamp. */
const eyelets = [0, 1, 2, 3, 4, 5].map((i) => {
  const t = i / 5;
  return [12 + (220 - 12) * t, -172 + (-30 + 172) * t];
});

function sneakerOuter(ctx, w, h, box) {
  ctx.fillStyle = linear(ctx, 0, 0, w, h, [[0, '#d9dcff'], [1, '#b4baf4']]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = radial(ctx, box.cx, box.cy, box.s * 0.55, [[0, 'rgba(240,242,255,0.9)'], [1, 'rgba(240,242,255,0)']]);
  ctx.fillRect(0, 0, w, h);

  enterBox(ctx, box);
  ctx.rotate(-0.06);
  // Floor shadow.
  ctx.save();
  ctx.scale(1, 0.1);
  ctx.fillStyle = radial(ctx, 0, 235 / 0.1, 520, [[0, 'rgba(30,30,90,0.35)'], [1, 'rgba(30,30,90,0)']]);
  ctx.fillRect(-560, 235 / 0.1 - 560, 1120, 1120);
  ctx.restore();

  // Upper.
  upperPath(ctx);
  ctx.fillStyle = linear(ctx, 0, -220, 0, 120, [[0, '#ffffff'], [1, '#e9e3d8']]);
  ctx.fill();
  ctx.save();
  upperPath(ctx);
  ctx.clip();
  // Toe cap.
  ctx.fillStyle = '#dcd6cb';
  ctx.beginPath();
  ctx.ellipse(430, 120, 150, 95, 0, 0, Math.PI * 2);
  ctx.fill();
  // Heel counter panel.
  ctx.fillStyle = '#ff5a1f';
  ctx.beginPath();
  ctx.moveTo(-480, 130);
  ctx.lineTo(-480, -160);
  ctx.bezierCurveTo(-400, -90, -330, 20, -300, 130);
  ctx.closePath();
  ctx.fill();
  // Side wave panel.
  ctx.fillStyle = '#1c1b33';
  ctx.beginPath();
  ctx.moveTo(-320, 70);
  ctx.bezierCurveTo(-160, -60, 60, -10, 260, 52);
  ctx.lineTo(270, 92);
  ctx.bezierCurveTo(60, 30, -150, 20, -300, 122);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Stitching.
  ctx.strokeStyle = 'rgba(28,27,51,0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(-300, 92);
  ctx.bezierCurveTo(-150, -20, 60, 14, 262, 72);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-460, -100);
  ctx.bezierCurveTo(-390, -50, -335, 30, -312, 116);
  ctx.stroke();
  ctx.setLineDash([]);

  // Collar lining + pull tab.
  ctx.strokeStyle = '#ff5a1f';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-336, -146);
  ctx.bezierCurveTo(-280, -148, -240, -110, -190, -110);
  ctx.stroke();
  ctx.fillStyle = '#1c1b33';
  ctx.beginPath();
  ctx.roundRect(-372, -206, 34, 74, 12);
  ctx.fill();

  // Laces.
  ctx.strokeStyle = '#1c1b33';
  ctx.lineWidth = 11;
  eyelets.forEach(([x, y], i) => {
    if (i === eyelets.length - 1) return;
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 12);
    ctx.lineTo(x + 34, y + 24);
    ctx.stroke();
  });
  ctx.fillStyle = '#ff5a1f';
  eyelets.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x + 4, y + 10, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.lineCap = 'butt';

  // Midsole + outsole.
  midsolePath(ctx);
  ctx.fillStyle = linear(ctx, 0, 104, 0, 196, [[0, '#ff7a3d'], [1, '#e94a12']]);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-440, 112, 880, 5);
  ctx.fillStyle = '#1c1b33';
  ctx.beginPath();
  ctx.moveTo(-400, 194);
  ctx.lineTo(442, 182);
  ctx.bezierCurveTo(432, 204, 420, 212, 400, 214);
  ctx.lineTo(-396, 224);
  ctx.bezierCurveTo(-428, 224, -444, 210, -400, 194);
  ctx.fill();
  // Wordmark on the midsole.
  text(ctx, 'KINETIC', -40, 166, '400 40px Anton, sans-serif', '#fff3ea', 'center', '6px');
  ctx.restore();
}

function sneakerInner(ctx, w, h, box) {
  ctx.fillStyle = radial(ctx, box.cx, box.cy, Math.max(w, h) * 0.8, [[0, '#0e1d52'], [0.6, '#081236'], [1, '#040920']]);
  ctx.fillRect(0, 0, w, h);
  // Blueprint grid across the frame.
  ctx.strokeStyle = 'rgba(111,227,255,0.07)';
  ctx.lineWidth = 1;
  const step = Math.max(28, box.s / 22);
  for (let x = (box.cx % step); x < w; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = (box.cy % step); y < h; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  enterBox(ctx, box);
  ctx.rotate(-0.06);
  const cyan = '#6fe3ff';

  // Ghost fill of the shoe.
  upperPath(ctx);
  ctx.fillStyle = 'rgba(111,227,255,0.07)';
  ctx.fill();
  midsolePath(ctx);
  ctx.fill();

  // Foot bones, x-ray film style.
  ctx.save();
  glow(ctx, 'rgba(230,240,255,0.8)', 22);
  ctx.fillStyle = 'rgba(232,240,255,0.5)';
  ctx.strokeStyle = 'rgba(232,240,255,0.5)';
  ctx.lineCap = 'round';
  // Shin bones rising out of the collar.
  ctx.lineWidth = 64;
  ctx.beginPath(); ctx.moveTo(-230, -70); ctx.lineTo(-200, -470); ctx.stroke();
  ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(-290, -60); ctx.lineTo(-280, -460); ctx.stroke();
  // Heel bone + ankle.
  ctx.beginPath(); ctx.ellipse(-330, 36, 96, 58, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-215, -40, 74, 46, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-130, 0, 46, 38, 0.3, 0, Math.PI * 2); ctx.fill();
  // Metatarsals and toes.
  [[-110, -40, 230, 52, 24], [-100, -8, 250, 74, 20], [-90, 26, 240, 94, 18]].forEach(([x0, y0, x1, y1, lw]) => {
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  });
  [[262, 58, 320, 72], [336, 76, 380, 86], [272, 82, 340, 96], [352, 98, 392, 104]].forEach(([x0, y0, x1, y1]) => {
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  });
  ctx.restore();

  // Foam cells: a hex grid clipped to the midsole.
  ctx.save();
  midsolePath(ctx);
  ctx.clip();
  ctx.strokeStyle = 'rgba(111,227,255,0.55)';
  ctx.lineWidth = 2;
  const r = 17;
  const hw = Math.sqrt(3) * r;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 34; col++) {
      const x = -480 + col * hw + (row % 2 ? hw / 2 : 0);
      const y = 100 + row * r * 1.5;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 6 + (k * Math.PI) / 3;
        ctx.lineTo(x + r * 0.86 * Math.cos(a), y + r * 0.86 * Math.sin(a));
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Carbon plate.
  glow(ctx, '#ffb547', 16);
  ctx.strokeStyle = '#ffb547';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-390, 128);
  ctx.bezierCurveTo(-100, 150, 200, 140, 446, 104);
  ctx.stroke();

  // Outlines.
  glow(ctx, cyan, 18);
  ctx.strokeStyle = cyan;
  ctx.lineWidth = 3;
  upperPath(ctx);
  ctx.stroke();
  midsolePath(ctx);
  ctx.stroke();
  // Heel counter.
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-446, 100);
  ctx.bezierCurveTo(-470, 20, -450, -60, -400, -112);
  ctx.stroke();
  // Lace cage.
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  eyelets.forEach(([x, y]) => {
    ctx.beginPath(); ctx.moveTo(x + 4, y + 10); ctx.lineTo(x - 90, y + 150); ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffffff';
  eyelets.forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x + 4, y + 10, 6, 0, Math.PI * 2); ctx.fill();
  });
  noGlow(ctx);
  ctx.lineCap = 'butt';

  const c = '#d7f6ff';
  callout(ctx, [60, 140], [190, 290], 'Carbon plate', 'full length, 1.2 mm', c);
  callout(ctx, [-200, 170], [-110, 370], 'Foam cells', '42 per square inch', c);
  callout(ctx, [-452, 60], [-420, 290], 'Heel counter', 'moulded TPU', c);
  callout(ctx, [130, -90], [240, -250], 'Lace cage', 'six-point lockdown', c);
  ctx.restore();
}
