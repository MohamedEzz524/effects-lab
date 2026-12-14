import './style.css';
import * as THREE from 'three';
import { gsap, ScrollTrigger, labBar, initLenis, reducedMotion, isTouch } from '../../shared/lab.js';
import { CATALOG, TEX_SIZE, drawObject } from './objects.js';

labBar({
  title: '03 Floating product cloud',
  credit: 'Floema by Bürocratik',
  creditUrl: 'https://floema.com/en',
});

const RM = reducedMotion();
let dirty = true; // reduced motion renders only when something changed
const TOUCH = isTouch();
const BG = 0xe6e1d9;
const CAM_Z = 10;
const FOV = 35;

const $ = (s) => document.querySelector(s);
const canvas = $('.cloud-canvas');
const sticky = $('.cloud-sticky');
const tag = $('.tag');

initLenis();
$('.hint').textContent = TOUCH ? 'Tap an object' : 'Hover an object';

// ---------- Small seeded random, so the layout is the same on every load ----------
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Three setup ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setClearColor(BG, 0);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(BG, 14, 32); // far objects melt into the background
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
camera.position.z = CAM_Z;
const geometry = new THREE.PlaneGeometry(1, 1); // shared by every cutout
const cloud = new THREE.Group();
scene.add(cloud);

const items = [];
const textures = new Map(); // one texture per catalog entry, shared

function textureFor(index) {
  if (!textures.has(index)) {
    const { canvas: c, alpha } = drawObject(CATALOG[index]);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.set(index, { tex, alpha });
  }
  return textures.get(index);
}

function buildItems() {
  const count = innerWidth < 700 ? 14 : 25;
  const rand = rng(7);
  for (let i = 0; i < count; i++) {
    const entry = i % CATALOG.length;
    const { tex, alpha } = textureFor(entry);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: true });
    const mesh = new THREE.Mesh(geometry, mat);
    const item = {
      mesh, alpha, entry, no: i + 1,
      // Even depth spread from far (-16) to near (+2.5), shuffled below.
      z: -16 + (18.5 * i) / (count - 1),
      size: 1.15 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.3,
      tilt: (rand() - 0.5) * 0.25,
      lift: 0,
      liftTo: null,
      base: new THREE.Vector3(),
    };
    mesh.userData.item = item;
    items.push(item);
    cloud.add(mesh);
  }
  // Shuffle depths so neighbours in the catalog are not neighbours in depth.
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i].z, items[j].z] = [items[j].z, items[i].z];
  }
  items.forEach((it) => {
    it.liftTo = RM ? null : gsap.quickTo(it, 'lift', { duration: 0.6, ease: 'power3' });
  });
}

// Scatter items across the visible frustum at their own depth, keeping a
// clear oval behind the tagline and some spacing in screen space.
function layout() {
  const aspect = innerWidth / innerHeight;
  const rand = rng(21);
  const placed = [];
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const keepX = aspect < 1 ? 0.98 : 0.68;
  const keepY = aspect < 1 ? 0.26 : 0.24;
  const minDist = aspect < 1 ? 0.34 : 0.26;

  items.forEach((it) => {
    const halfH = tan * (CAM_Z - it.z);
    const halfW = halfH * aspect;
    let best = null;
    let bestScore = -1;
    for (let tries = 0; tries < 80; tries++) {
      const nx = (rand() * 2 - 1) * 0.94;
      const ny = (rand() * 2 - 1) * 0.9;
      if ((nx / keepX) ** 2 + (ny / keepY) ** 2 < 1) continue;
      const gap = placed.reduce((m, p) => Math.min(m, Math.hypot((nx - p.x) * aspect, ny - p.y)), 9);
      if (gap > minDist) { best = { x: nx, y: ny }; break; }
      if (gap > bestScore) { bestScore = gap; best = { x: nx, y: ny }; }
    }
    best ??= { x: 0.8, y: 0.8 };
    placed.push(best);
    it.base.set(best.x * halfW, best.y * halfH, it.z);
    // Near objects a little smaller so they do not swallow the screen on phones.
    const s = it.size * (aspect < 1 ? 0.8 : 1);
    it.mesh.scale.setScalar(s);
    it.mesh.position.copy(it.base);
    it.mesh.rotation.set(0, 0, it.tilt);
  });
}

// ---------- Sizing ----------
function resize() {
  const w = sticky.clientWidth;
  const h = sticky.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  layout();
  dirty = true;
}

// ---------- Pointer: parallax target and hover ----------
const pointer = new THREE.Vector2(9, 9); // NDC, off-screen until the first move
const target = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
let hovered = null;
let tapTimer = 0;

function pick(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  // Hits come back nearest first; skip transparent pixels so only the drawn object counts.
  for (const hit of raycaster.intersectObjects(cloud.children, false)) {
    const it = hit.object.userData.item;
    const u = Math.floor(hit.uv.x * (TEX_SIZE - 1));
    const v = Math.floor((1 - hit.uv.y) * (TEX_SIZE - 1));
    if (it.alpha[v * TEX_SIZE + u] > 100) return it;
  }
  return null;
}

function setHovered(it) {
  if (it === hovered) return;
  if (hovered) hovered.liftTo ? hovered.liftTo(0) : (hovered.lift = 0);
  hovered = it;
  if (it) {
    it.liftTo ? it.liftTo(1) : (it.lift = 1);
    $('.tag-no').textContent = `No. ${String(it.no).padStart(2, '0')}`;
    $('.tag-name').textContent = CATALOG[it.entry].name;
  }
  tag.classList.toggle('is-on', !!it);
  canvas.style.cursor = it ? 'pointer' : '';
  dirty = true;
}

if (!TOUCH) {
  canvas.addEventListener('pointermove', (e) => {
    target.x = (e.clientX / innerWidth - 0.5) * 2;
    target.y = (e.clientY / innerHeight - 0.5) * 2;
    setHovered(pick(e.clientX, e.clientY));
  });
  canvas.addEventListener('pointerleave', () => { setHovered(null); target.x = target.y = 0; });
} else {
  // Touch: a tap shows the name for a moment. Scrolling is untouched.
  let down = null;
  canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY, t: performance.now() }));
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10 || performance.now() - down.t > 400) return;
    setHovered(pick(e.clientX, e.clientY));
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => setHovered(null), 2400);
  });
}

// ---------- Scroll: fly through the cloud while the panel rises ----------
const scroll = { p: 0 };
ScrollTrigger.create({
  trigger: '.cloud', start: 'top top', end: 'bottom bottom',
  onUpdate: (self) => { scroll.p = self.progress; dirty = true; },
});
gsap.timeline({ scrollTrigger: { trigger: '.cloud', start: 'top top', end: 'bottom bottom', scrub: true } })
  .to('.tagline', { yPercent: RM ? 0 : -40, autoAlpha: 0, ease: 'power1.in', duration: 0.4 }, 0)
  .to('.corner', { autoAlpha: 0, duration: 0.2 }, 0)
  .to(sticky, { '--fade': 0, ease: 'none', duration: 0.45 }, 0.55);

// The panel's landscape layers drift at different speeds as it rises.
if (!RM) {
  gsap.utils.toArray('.panel-art [data-depth]').forEach((layer) => {
    gsap.fromTo(layer, { yPercent: Number(layer.dataset.depth) * 10 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: '.panel', start: 'top bottom', end: 'top top', scrub: true },
    });
  });
  gsap.from('.panel-content > *', {
    y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08,
    scrollTrigger: { trigger: '.panel', start: 'top 45%' },
  });
}

// ---------- Frame loop (shared GSAP ticker, same clock as Lenis) ----------
const cam = { x: 0, y: 0, z: CAM_Z };
const tmp = new THREE.Vector3();

function tick(time, deltaMs) {
  // Stop drawing once the panel fully covers the cloud.
  if (scroll.p >= 0.999) { tag.classList.remove('is-on'); return; }
  if (RM && !dirty) return;
  dirty = false;

  const k = 1 - Math.pow(0.94, (deltaMs || 16) / 16.67); // frame-rate independent ease

  // Camera: pointer parallax on desktop, slow auto drift on touch, scroll pushes it forward.
  let tx = 0, ty = 0;
  if (!RM) {
    if (TOUCH) { tx = Math.sin(time * 0.17) * 0.6; ty = Math.cos(time * 0.13) * 0.35; }
    else { tx = target.x * 1.1; ty = -target.y * 0.7; }
  }
  const tz = RM ? CAM_Z : CAM_Z - scroll.p * 10;
  if (RM) { cam.x = tx; cam.y = ty; cam.z = tz; }
  else { cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k * 1.6; }
  camera.position.set(cam.x, cam.y, cam.z);
  camera.lookAt(cam.x * 0.2, cam.y * 0.2, cam.z - 16);

  for (const it of items) {
    const m = it.mesh;
    const drift = RM ? 0 : 1;
    const t = time * it.speed + it.phase;
    m.position.set(
      it.base.x + Math.sin(t) * 0.14 * drift,
      it.base.y + Math.cos(t * 0.8) * 0.18 * drift + it.lift * 0.15,
      it.base.z + it.lift * 0.9,
    );
    m.rotation.y = Math.sin(t * 0.6) * 0.22 * drift;
    m.rotation.z = it.tilt + Math.sin(t * 0.5) * 0.05 * drift - it.lift * it.tilt;
    m.scale.setScalar(it.size * (innerWidth < 700 ? 0.8 : 1) * (1 + it.lift * 0.14));
  }

  renderer.render(scene, camera);

  // Name tag follows the hovered object.
  if (hovered) {
    tmp.copy(hovered.mesh.position);
    tmp.y += hovered.mesh.scale.y * 0.55;
    tmp.project(camera);
    // Clamp so the tag stays on screen for objects near the edges.
    const x = gsap.utils.clamp(90, sticky.clientWidth - 90, (tmp.x * 0.5 + 0.5) * sticky.clientWidth);
    const y = gsap.utils.clamp(96, sticky.clientHeight - 16, (-tmp.y * 0.5 + 0.5) * sticky.clientHeight);
    tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
}

// ---------- Boot ----------
async function boot() {
  // Canvas text on the signpost needs Inter loaded first.
  await document.fonts.load('700 20px "Inter Variable"').catch(() => {});
  buildItems();
  resize();
  $('.count').textContent = items.length;
  gsap.ticker.add(tick);
  window.addEventListener('resize', resize);
  if (!RM) {
    // Entry: the cloud blooms out from the centre while the tagline rises.
    items.forEach((it, i) => {
      gsap.from(it.mesh.material, { opacity: 0, duration: 1.6, delay: 0.2 + (i % 7) * 0.07, ease: 'power2.out' });
      gsap.from(it.base, { x: it.base.x * 0.6, y: it.base.y * 0.6, duration: 1.8, delay: 0.2, ease: 'expo.out' });
    });
    gsap.from('.tagline .line > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.3 });
    gsap.from('.corner', { autoAlpha: 0, duration: 1, delay: 0.9, stagger: 0.08 });
  }
  ScrollTrigger.refresh();
}
boot();

// ---------- Clean-up: free GPU memory when the page goes away ----------
window.addEventListener('pagehide', () => {
  gsap.ticker.remove(tick);
  window.removeEventListener('resize', resize);
  items.forEach((it) => it.mesh.material.dispose());
  textures.forEach(({ tex }) => tex.dispose());
  geometry.dispose();
  renderer.dispose();
});
