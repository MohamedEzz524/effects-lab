import './style.css';
import * as THREE from 'three';
import { gsap, labBar, reducedMotion, isTouch } from '../../shared/lab.js';
import { products, drawLayer } from './art.js';
import { simFrag, compFrag, quadVert } from './shaders.js';

labBar({
  title: '07 Cursor paint reveal',
  credit: 'Codrops',
  creditUrl: 'https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/',
});

const hero = document.querySelector('.hero');
const stage = document.querySelector('.stage');
const els = {
  kicker: document.querySelector('.kicker'),
  title: document.querySelector('.title'),
  copy: document.querySelector('.copy'),
  hint: document.querySelector('.hint'),
  buttons: [...document.querySelectorAll('.switch button')],
};
const PRODUCTS = ['serum', 'sneaker'];
let current = 'serum';

// Calm version for reduced motion; `?calm` forces it so it can be checked without OS settings.
const calm = reducedMotion() || new URLSearchParams(location.search).has('calm');
if (calm) document.documentElement.classList.add('calm');
if (isTouch()) els.hint.textContent = 'Drag a finger across the product to paint.';

const size = () => ({ w: stage.clientWidth, h: stage.clientHeight });
const artRatio = (w) => Math.min(window.devicePixelRatio || 1, 2, 2560 / w);

/** Debounced resize that only fires when the stage really changed size (mobile URL bars fire resize while scrolling). */
function onSizeChange(fn) {
  let last = size();
  let rid;
  window.addEventListener('resize', () => {
    clearTimeout(rid);
    rid = setTimeout(() => {
      const now = size();
      if (now.w === last.w && now.h === last.h) return;
      last = now;
      fn();
    }, 150);
  });
}

// Fonts are drawn into the canvases, so they must be loaded first.
const fontsReady = Promise.all([
  document.fonts.load('600 30px "Inter Variable"'),
  document.fonts.load('italic 300 90px "Fraunces Variable"'),
  document.fonts.load('400 40px Anton'),
]).catch(() => {});

function setText(id) {
  const p = products[id];
  els.kicker.textContent = p.kicker;
  els.title.textContent = p.title;
  els.copy.textContent = p.copy;
  els.buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.product === id)));
  hero.dataset.product = id;
}

fontsReady.then(() => {
  setText(current);
  let app = null;
  if (!calm) {
    try {
      app = createFluid();
    } catch (err) {
      console.warn('WebGL unavailable, showing the slider version.', err);
    }
  }
  if (!app) {
    document.documentElement.classList.add('calm');
    app = createSlider();
  }
  els.buttons.forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.product === current) return;
      current = b.dataset.product;
      setText(current);
      app.show(current);
    }),
  );
});

/* ------------------------------------------------------------------ */
/* Fluid version: Three.js, a ping-pong mask and a compositing shader. */
/* ------------------------------------------------------------------ */
function createFluid() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.className = 'gl';
  stage.prepend(renderer.domElement);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  scene.add(quad);

  // Mask lives in two small float targets we bounce between (read one, write the other).
  const rtOpts = {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  };
  let read = new THREE.WebGLRenderTarget(4, 4, rtOpts);
  let write = new THREE.WebGLRenderTarget(4, 4, rtOpts);

  const sim = new THREE.ShaderMaterial({
    vertexShader: quadVert,
    fragmentShader: simFrag,
    uniforms: {
      uPrev: { value: null },
      uFrom: { value: new THREE.Vector2(-1, -1) },
      uTo: { value: new THREE.Vector2(-1, -1) },
      uRadius: { value: 0.06 },
      uStrength: { value: 0 },
      uDecay: { value: 0.99 },
      uFade: { value: 0.001 },
      uAspect: { value: 1 },
      uTime: { value: 0 },
      uClear: { value: 0 },
    },
    depthTest: false,
  });

  const comp = new THREE.ShaderMaterial({
    vertexShader: quadVert,
    fragmentShader: compFrag,
    uniforms: {
      uOuter0: { value: null },
      uInner0: { value: null },
      uOuter1: { value: null },
      uInner1: { value: null },
      uMask: { value: null },
      uMix: { value: 0 },
      uAspect: { value: 1 },
      uTime: { value: 0 },
      uTexel: { value: new THREE.Vector2() },
    },
    depthTest: false,
  });

  // Art textures: 2 products x 2 layers. Re-drawn (and re-created) on resize.
  let textures = [];
  function buildTextures() {
    const { w, h } = size();
    textures.forEach((t) => t.dispose());
    textures = PRODUCTS.flatMap((id) =>
      ['outer', 'inner'].map((layer) => {
        const c = document.createElement('canvas');
        drawLayer(c, id, layer, w, h, artRatio(w));
        const t = new THREE.CanvasTexture(c); // colour space left unset: raw in, raw out, matches the 2D drawing
        t.minFilter = THREE.LinearFilter;
        t.generateMipmaps = false;
        return t;
      }),
    );
    [comp.uniforms.uOuter0.value, comp.uniforms.uInner0.value, comp.uniforms.uOuter1.value, comp.uniforms.uInner1.value] = textures;
  }

  function resize() {
    const { w, h } = size();
    renderer.setSize(w, h, false);
    const aspect = w / h;
    // Mask resolution is independent of DPR: ~384px on the long side is plenty for a soft brush.
    const long = 384;
    const mw = aspect >= 1 ? long : Math.round(long * aspect);
    const mh = aspect >= 1 ? Math.round(long / aspect) : long;
    read.setSize(mw, mh);
    write.setSize(mw, mh);
    sim.uniforms.uAspect.value = aspect;
    comp.uniforms.uAspect.value = aspect;
    comp.uniforms.uTexel.value.set(1 / mw, 1 / mh);
    sim.uniforms.uClear.value = 1; // targets were reallocated: start from an empty mask
    buildTextures();
  }

  // ---------- Pointer ----------
  // `target` is where the pointer is; `brush` follows it each frame and paints the segment between.
  const target = new THREE.Vector2(-1, -1);
  const brush = new THREE.Vector2(-1, -1);
  const prevBrush = new THREE.Vector2(-1, -1);
  let active = false; // painting allowed (mouse over, finger down, or demo stroke)
  let hasPoint = false;
  let speed = 0;
  let demo = null;

  const toUv = (e) => {
    const r = stage.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };
  function moveTo(u, v, jump = false) {
    target.set(u, v);
    if (!hasPoint || jump) {
      brush.copy(target);
      prevBrush.copy(target);
      hasPoint = true;
    }
  }
  function stopDemo() {
    if (demo) { demo.kill(); demo = null; }
  }

  const canvas = renderer.domElement;
  canvas.addEventListener('pointerdown', (e) => {
    stopDemo();
    active = true;
    moveTo(...toUv(e), true);
    if (e.pointerType !== 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      stopDemo();
      active = true;
    }
    if (!active) return;
    moveTo(...toUv(e));
  });
  const release = (e) => {
    if (e.pointerType !== 'mouse') active = false;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') { active = false; hasPoint = false; }
  });

  /** A scripted figure-eight stroke over the product so the effect is discoverable. */
  function playDemo(delay = 0.4) {
    stopDemo();
    const { w, h } = size();
    const wide = w >= 820 && w / h > 1.05;
    const cx = wide ? 0.69 : 0.5;
    const cy = 1 - (wide ? 0.54 : 0.69);
    const rx = wide ? 0.13 : 0.3;
    const ry = wide ? 0.2 : 0.13;
    const p = { t: 0 };
    hasPoint = false;
    demo = gsap.to(p, {
      t: 1,
      duration: 2.6,
      delay,
      ease: 'power1.inOut',
      onStart: () => { active = true; },
      onUpdate: () => {
        const a = p.t * Math.PI * 2;
        moveTo(cx + Math.sin(a) * rx, cy + Math.sin(a * 2) * ry * 0.9 + Math.cos(a) * ry * 0.25);
      },
      onComplete: () => { active = false; hasPoint = false; demo = null; },
    });
  }

  // ---------- Product switch ----------
  let mixTween = null;
  function show(id) {
    const to = PRODUCTS.indexOf(id);
    mixTween?.kill();
    mixTween = gsap.to(comp.uniforms.uMix, { value: to, duration: 1.1, ease: 'power3.inOut' });
    playDemo(0.5);
  }

  // ---------- Loop ----------
  let last = performance.now();
  let time = 0;
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

  function frame() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    if (!visible) return;
    time += dt;

    // Brush chases the pointer (frame-rate independent), which smooths jittery input.
    const k = 1 - Math.pow(0.0001, dt);
    prevBrush.copy(brush);
    if (hasPoint) brush.lerp(target, k);
    const dist = prevBrush.distanceTo(brush);
    speed += (dist / Math.max(dt, 1e-3) - speed) * Math.min(1, dt * 8);

    const su = sim.uniforms;
    su.uPrev.value = read.texture;
    su.uFrom.value.copy(prevBrush);
    su.uTo.value.copy(brush);
    // Faster strokes paint a wider, bolder trail.
    su.uRadius.value = 0.07 + Math.min(speed, 2.5) * 0.028;
    su.uStrength.value = active && hasPoint ? Math.min(1, dist * 80) : 0; // only moving strokes paint
    su.uDecay.value = Math.pow(0.5, dt / 1.4); // half-life 1.4 s
    su.uFade.value = 0.12 * dt; // linear term so the mask always reaches zero
    su.uTime.value = time;

    quad.material = sim;
    renderer.setRenderTarget(write);
    renderer.render(scene, camera);
    su.uClear.value = 0;
    [read, write] = [write, read];

    comp.uniforms.uMask.value = read.texture;
    comp.uniforms.uTime.value = time;
    quad.material = comp;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }

  resize();
  renderer.setAnimationLoop(frame);
  playDemo(0.6);

  onSizeChange(resize);

  return { show };
}

/* ------------------------------------------------------------------ */
/* Calm version: a before / after slider. No WebGL, no animation loop. */
/* ------------------------------------------------------------------ */
function createSlider() {
  const wrap = document.createElement('div');
  wrap.className = 'slider';
  wrap.innerHTML = `
    <canvas class="slider-outer" aria-hidden="true"></canvas>
    <canvas class="slider-inner" aria-hidden="true"></canvas>
    <div class="slider-line" aria-hidden="true"></div>
    <label class="slider-control">
      <span class="lab-sr">Reveal the inside</span>
      <input type="range" min="0" max="100" value="50" />
    </label>`;
  stage.prepend(wrap);
  stage.removeAttribute('aria-hidden'); // the range input inside must stay reachable
  const outer = wrap.querySelector('.slider-outer');
  const inner = wrap.querySelector('.slider-inner');
  const input = wrap.querySelector('input');
  els.hint.textContent = 'Drag the handle to compare outside and inside.';

  const draw = () => {
    const { w, h } = size();
    drawLayer(outer, current, 'outer', w, h, artRatio(w));
    drawLayer(inner, current, 'inner', w, h, artRatio(w));
  };
  const setSplit = () => wrap.style.setProperty('--split', `${input.value}%`);
  input.addEventListener('input', setSplit);
  setSplit();
  draw();

  onSizeChange(draw);
  return { show: draw };
}
