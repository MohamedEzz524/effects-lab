import { gsap } from '../../shared/lab.js';

// Canvas 2D starfield for the portal. Stars live in a unit box and fly toward
// the camera (z: 1 -> 0); x/z and y/z is the perspective divide. Each star is
// drawn as a line from last frame's position to this one, so higher `warp`
// stretches the dots into light streaks.

/**
 * @param {HTMLCanvasElement} canvas
 * @param {number} count number of stars (scale it down on small screens)
 */
export function createStarfield(canvas, count) {
  const ctx = canvas.getContext('2d');
  const state = { warp: 0, active: false };
  let w = 0;
  let h = 0;
  let t = 0;
  let running = false;

  const spawn = (s, initial) => {
    // Bias toward the centre so the portal sparkles while it is still small.
    const a = Math.random() * Math.PI * 2;
    const r = 0.04 + Math.random() ** 1.8 * 1.3;
    s.x = Math.cos(a) * r;
    s.y = Math.sin(a) * r;
    s.z = initial ? 0.05 + Math.random() * 0.95 : 1;
    s.gold = Math.random() < 0.3;
    s.tw = Math.random() * 6.28;
    return s;
  };
  const stars = Array.from({ length: count }, () => spawn({}, true));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!state.active || !w) return; // portal closed: nothing to paint
    const dt = gsap.ticker.deltaRatio();
    t += 0.016 * dt;

    const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
    bg.addColorStop(0, '#2b1d4d');
    bg.addColorStop(0.45, '#120d25');
    bg.addColorStop(1, '#08070f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft core glow: reads as depth while the circle opens.
    const core = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) * 0.35);
    core.addColorStop(0, 'rgba(255, 214, 150, 0.22)');
    core.addColorStop(1, 'rgba(255, 214, 150, 0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, w, h);

    const f = Math.min(w, h) * 0.6;
    const cx = w / 2;
    const cy = h / 2;
    const speed = (0.0022 + state.warp * 0.026) * dt;
    ctx.lineCap = 'round';

    for (const s of stars) {
      const ox = cx + (s.x / s.z) * f;
      const oy = cy + (s.y / s.z) * f;
      s.z -= speed;
      if (s.z <= 0.03) { spawn(s, false); continue; }
      const x = cx + (s.x / s.z) * f;
      const y = cy + (s.y / s.z) * f;
      if (x < -60 || x > w + 60 || y < -60 || y > h + 60) { spawn(s, false); continue; }
      const near = 1 - s.z;
      const a = near * (0.6 + 0.4 * Math.sin(t * 4 + s.tw));
      ctx.strokeStyle = s.gold ? `rgba(255,208,128,${a})` : `rgba(236,232,255,${a})`;
      ctx.lineWidth = 0.6 + near * 2.4;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(x + 0.01, y);
      ctx.stroke();
    }
  }

  return {
    state,
    resize,
    start() {
      if (running) return;
      running = true;
      resize();
      gsap.ticker.add(draw);
    },
    stop() {
      running = false;
      gsap.ticker.remove(draw);
    },
  };
}
