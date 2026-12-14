import '../../shared/lab.css';
import './style.css';
import * as THREE from 'three';
import { SplitText } from 'gsap/SplitText';
import { gsap, ScrollTrigger, initLenis, labBar, reducedMotion } from '../../shared/lab.js';

gsap.registerPlugin(SplitText);
labBar({ title: '03 Image tunnel hero + collection stack', credit: 'Floema by Bürocratik', creditUrl: 'https://floema.com/en' });

const RM = reducedMotion();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const media = import.meta.glob('./media/*.webp', { eager: true, import: 'default' });
const src = (n) => media[`./media/${n}.webp`];

/* ---------- Tunnel settings (measured on the reference) ---------- */
const T = {
  speedStart: 300, // units per second at load
  speedIdle: 10, // after the rush
  slowdown: 1.1, // seconds from start speed to idle
  scrollBoost: 40, // extra speed at full hero scroll
  spacing: 2, // z gap between planes
  size: 1.5, // plane short side
  sizeRandom: 0.5,
  radius: 10, // ring radius around the view axis
  fogFar: 78,
  camZ: 5,
  fov: 75,
};
const FOG = 0xf3efea;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const expoOut = (t) => (t === 1 ? 1 : 1 - 2 ** (-6 * t));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const canvas = $('.tunnel');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0xf2efea, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(FOG, 0, T.fogFar);
const camera = new THREE.PerspectiveCamera(T.fov, 1, 0.1, 1000);
camera.position.z = T.camZ;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);

const names = Array.from({ length: 17 }, (_, i) => `t${String(i + 1).padStart(2, '0')}`);
const loader = new THREE.TextureLoader();
const geo = new THREE.PlaneGeometry(1, 1);
const planes = [];

function loadAll() {
  return Promise.all(names.map((n) => new Promise((res) => loader.load(src(n), (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    res(t);
  }, undefined, () => res(null)))));
}

function build(textures) {
  const tex = textures.filter(Boolean);
  // Enough planes to fill the fog depth plus the space up to the camera, plus a small buffer.
  const count = Math.ceil((T.fogFar + T.camZ + T.spacing * 2) / T.spacing) + 2;
  for (let i = 0; i < count; i++) {
    const map = tex[i % tex.length];
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
    const a = i * GOLDEN;
    mesh.position.set(Math.cos(a) * T.radius, Math.sin(a) * T.radius, -T.fogFar - i * T.spacing);
    const s = T.size + Math.random() * T.sizeRandom;
    const aspect = map.image.width / map.image.height;
    if (aspect >= 1) mesh.scale.set(s * aspect, s, 1); else mesh.scale.set(s, s / aspect, 1);
    scene.add(mesh);
    planes.push(mesh);
  }
}

/* ---------- Loop ---------- */
let elapsed = 0;
let heroProgress = 0;
const clock = new THREE.Clock(false);
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  if (planes.length) {
    const speed = RM ? 0 : THREE.MathUtils.lerp(T.speedStart, T.speedIdle, expoOut(clamp(elapsed / T.slowdown, 0, 1))) + expoOut(heroProgress) * T.scrollBoost;
    let back = Math.min(...planes.map((p) => p.position.z));
    for (const p of planes) {
      p.position.z += speed * dt;
      if (p.position.z > camera.position.z) { p.position.z = back - T.spacing; back = p.position.z; }
    }
  }
  // The stack covers the canvas once it reaches the top, so stop drawing then.
  if (window.scrollY < window.innerHeight * 1.05) renderer.render(scene, camera);
}

/* ---------- Title ---------- */
const title = $('[data-title]');
const titleSplit = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'line' });

/* ---------- Collection stack ---------- */
const lenis = initLenis();
const stack = $('[data-stack]');
const cols = $$('[data-col]');
const WIPE = 2.3; // viewport heights per wipe
const STEP = 1.82; // viewport heights between wipe starts
$$('img[data-src]').forEach((img) => { img.src = src(img.dataset.src); img.decoding = 'async'; });
const splits = cols.map((c) => SplitText.create($('.col-title', c), { type: 'lines', mask: 'lines', linesClass: 'line' }));
let active = -1;
function setActive(i) {
  if (i === active) return;
  active = i;
  cols.forEach((c, k) => $('.col-text', c).classList.toggle('is-on', k === i));
  if (RM) return;
  const t = $('.col-text', cols[i]);
  gsap.fromTo($('.col-tag', t), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
  gsap.fromTo(splits[i].lines, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 });
  gsap.fromTo($('.col-btn', t), { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.2 });
}

if (!RM) {
  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: (st) => { heroProgress = st.progress; },
  });
  ScrollTrigger.create({
    trigger: stack, start: 'top top', end: 'bottom bottom',
    onUpdate: (st) => {
      const vh = (st.scroll() - st.start) / window.innerHeight; // viewport heights into the stack
      cols.forEach((c, i) => {
        const start = (i - 1) * STEP;
        const wipe = i === 0 ? 1 : clamp((vh - start) / WIPE, 0, 1);
        c.querySelector('.col-media').style.clipPath = `inset(${(1 - wipe) * 100}% 0 0 0)`;
        const drift = clamp((vh - start) / (WIPE + STEP), 0, 1);
        gsap.set($('.col-inner', c), { y: -180 * drift, scale: 1 + 0.03 * drift });
      });
      let on = 0;
      cols.forEach((c, i) => { if (i > 0 && vh >= (i - 1) * STEP + WIPE * 0.4) on = i; });
      setActive(on);
      $('[data-progress]').style.transform = `scaleX(${st.progress})`;
    },
  });
  setActive(0);
} else {
  setActive(0);
  cols.forEach((c) => $('.col-text', c).classList.add('is-on'));
}

/* ---------- Start ---------- */
gsap.set(titleSplit.lines, { yPercent: RM ? 0 : 100 });
loadAll().then((textures) => {
  build(textures);
  clock.start();
  gsap.ticker.add(tick);
  if (!RM) gsap.to(titleSplit.lines, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.3 });
  ScrollTrigger.refresh();
});
if (import.meta.env.DEV) window.gsap = gsap;
void lenis;
