import '@fontsource/space-mono/700.css';
import '../../shared/lab.css';
import './style.css';
import * as THREE from 'three';
import { gsap, labBar, reducedMotion, isTouch } from '../../shared/lab.js';
import { loadPacked, bustGeometry, skeletonGeometry } from './figures.js';
import { figureVert, figureFrag, quadVert, fluidFrag, blurFrag, compFrag } from './shaders.js';
import headUrl from './media/head.bin?url';
import skullUrl from './media/skull.bin?url';

labBar({
  title: '07 Fluid x-ray reveal: busts to skeletons',
  credit: 'Codrops, Fluid X-Ray Reveal',
  creditUrl: 'https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/',
});

const params = new URLSearchParams(location.search);
const RM = reducedMotion() || params.has('calm');
const DEBUG = params.get('debug'); // 'solid' | 'wire' | 'mask' | 'xray' | 'half'
const canvas = document.querySelector('.stage');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch {
  document.querySelector('.fallback').hidden = false;
  throw new Error('WebGL unavailable');
}
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours are graded by hand in compFrag
renderer.setClearColor(0x000000, 1);
renderer.autoClear = true;

// ---------- Figures ----------
const COUNT = 16;
const SPACING = 1.25;
const YAW = -0.95; // near-profile view, all figures turned the same way

function figureMaterial(o) {
  return new THREE.ShaderMaterial({
    vertexShader: figureVert,
    fragmentShader: figureFrag,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Vector3(...o.color) },
      uCore: { value: new THREE.Vector3(0.0, 0.05, 0.1) },
      uPow: { value: o.pow },
      uGain: { value: o.gain },
      uLight: { value: o.light },
      uFade: { value: new THREE.Vector2(-0.5, -0.22) },
      uFog: { value: new THREE.Vector2(4.6, 9.0) },
      uLightDir: { value: new THREE.Vector3(0.6, 1.0, 0.7) },
    },
  });
}

function placeInstances(mesh) {
  const grid = Math.ceil(Math.sqrt(COUNT));
  const half = ((grid - 1) * SPACING) / 2;
  const sz = SPACING * 0.65;
  const halfZ = ((Math.ceil(COUNT / grid) - 1) * sz) / 2;
  const d = new THREE.Object3D();
  for (let i = 0; i < COUNT; i++) {
    const x = i % grid;
    const z = Math.floor(i / grid);
    const xo = z % 2 === 1 ? SPACING / 2 : 0; // hex stagger
    d.position.set(x * SPACING - half + xo - SPACING * 0.25, 0, z * sz - halfZ);
    d.rotation.set(0, YAW, 0);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

const solidScene = new THREE.Scene();
const wireScene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(17, 1, 0.1, 60);
const LOOK = new THREE.Vector3(0, 0, 0);
const CAM = new THREE.Vector3(0, 2.4, 6.2);

// ---------- Mouse trail ----------
class Trail {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;
    this.cur = null;
    this.last = null;
    this.opacity = 0;
    this.moved = 0;
  }
  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.lineWidth = Math.max(w * 0.2, 100 * (w / innerWidth));
    this.ctx.fillStyle = '#fff';
    this.ctx.fillRect(0, 0, w, h);
    this.texture.needsUpdate = true;
  }
  update(mx, my) {
    const tx = mx * this.canvas.width;
    const ty = my * this.canvas.height;
    if (!this.cur) {
      this.cur = { x: tx, y: ty };
      this.last = { x: tx, y: ty };
      return;
    }
    this.cur.x += (tx - this.cur.x) * 0.25;
    this.cur.y += (ty - this.cur.y) * 0.25;
    const speed = Math.hypot(this.cur.x - this.last.x, this.cur.y - this.last.y);
    // Fade in while the cursor moves, out when it rests.
    this.opacity = speed > 0.5 ? Math.min(1, this.opacity + 0.15) : Math.max(0, this.opacity - 0.05);
    const { ctx, canvas } = this;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (this.opacity > 0.01) {
      ctx.beginPath();
      ctx.moveTo(this.last.x, this.last.y);
      ctx.lineTo(this.cur.x, this.cur.y);
      ctx.lineCap = 'round';
      ctx.lineWidth = this.lineWidth;
      ctx.strokeStyle = `rgba(0,0,0,${this.opacity})`;
      ctx.stroke();
    }
    this.last.x = this.cur.x;
    this.last.y = this.cur.y;
    this.texture.needsUpdate = true;
  }
}
const trail = new Trail();

// ---------- Passes ----------
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const quadScene = new THREE.Scene();
quadScene.add(quad);
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const rtOpts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
const rtSolid = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 4 });
const rtWire = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 4 });
const rtB = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(1, 1, { ...rtOpts, type: THREE.HalfFloatType }));
let fA = new THREE.WebGLRenderTarget(1, 1, rtOpts);
let fB = new THREE.WebGLRenderTarget(1, 1, rtOpts);

const fluidMat = new THREE.ShaderMaterial({
  vertexShader: quadVert, fragmentShader: fluidFrag,
  uniforms: { tPrev: { value: null }, tInput: { value: trail.texture }, uAspect: { value: new THREE.Vector2(1, 1) }, uHeal: { value: 0.015 } },
});
const blurMat = new THREE.ShaderMaterial({
  vertexShader: quadVert, fragmentShader: blurFrag,
  uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } },
});
const copyMat = new THREE.ShaderMaterial({
  vertexShader: quadVert,
  fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb, 1.0); }',
  uniforms: { tSrc: { value: null } },
});
const compMat = new THREE.ShaderMaterial({
  vertexShader: quadVert, fragmentShader: compFrag,
  uniforms: {
    tSolid: { value: rtSolid.texture }, tWire: { value: rtWire.texture },
    tBloomA: { value: rtB[1].texture }, tBloomB: { value: rtB[3].texture },
    tMask: { value: fA.texture }, uBloom: { value: 0.9 }, uTime: { value: 0 }, uScanFreq: { value: 1250 }, uForce: { value: DEBUG === 'xray' ? 1 : DEBUG === 'half' ? 0.5 : 0 },
  },
});

function drawQuad(mat, target) {
  quad.material = mat;
  renderer.setRenderTarget(target);
  renderer.render(quadScene, quadCam);
}
function clearFluid() {
  renderer.setClearColor(0xffffff, 1);
  for (const t of [fA, fB]) { renderer.setRenderTarget(t); renderer.clear(); }
  renderer.setClearColor(0x000000, 1);
}
function stepFluid() {
  fluidMat.uniforms.tPrev.value = fA.texture;
  drawQuad(fluidMat, fB);
  [fA, fB] = [fB, fA];
  compMat.uniforms.tMask.value = fA.texture;
}
function blurInto(src, mid, dst, w, h, r) {
  copyMat.uniforms.tSrc.value = src.texture;
  drawQuad(copyMat, dst);
  for (let i = 0; i < 2; i++) {
    blurMat.uniforms.tSrc.value = dst.texture; blurMat.uniforms.uDir.value.set(r / w, 0); drawQuad(blurMat, mid);
    blurMat.uniforms.tSrc.value = mid.texture; blurMat.uniforms.uDir.value.set(0, r / h); drawQuad(blurMat, dst);
  }
}

let W = 1, H = 1, ready = false;
let bustMat = null, boneMat = null;
function resize() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
  rtSolid.setSize(pw, ph);
  rtWire.setSize(pw, ph);
  rtB[0].setSize(pw >> 2, ph >> 2); rtB[1].setSize(pw >> 2, ph >> 2);
  rtB[2].setSize(pw >> 3, ph >> 3); rtB[3].setSize(pw >> 3, ph >> 3);
  const fw = Math.round(W / 2), fh = Math.round(H / 2);
  fA.setSize(fw, fh); fB.setSize(fw, fh);
  trail.resize(fw, fh);
  const a = fh / fw;
  fluidMat.uniforms.uAspect.value.set(fw < fh ? 1 : a, fw < fh ? 1 / a : 1);
  compMat.uniforms.uScanFreq.value = ph * 0.9; // about one line every two device pixels, like the reference
  camera.aspect = W / H;
  // Pull back on tall screens so the middle column still fits.
  CAM.z = W / H < 1 ? 6.2 + (1 - W / H) * 3.5 : 6.2;
  // Fog follows the camera distance so a pulled-back camera does not fog everything out.
  for (const m of [bustMat, boneMat]) m?.uniforms.uFog.value.set(CAM.z - 1.6, CAM.z + 2.8);
  camera.updateProjectionMatrix();
  clearFluid();
}

// ---------- Input ----------
const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, live: false };
function onMove(e) {
  mouse.tx = e.clientX / W;
  mouse.ty = e.clientY / H;
  if (!mouse.live) { mouse.live = true; demo?.kill(); }
}
window.addEventListener('pointermove', onMove, { passive: true });
window.addEventListener('pointerdown', onMove, { passive: true });

// A short scripted stroke on load so the effect explains itself; real input cancels it.
let demo = null;
function playDemo() {
  const p = { t: 0 };
  demo = gsap.to(p, {
    t: 1, duration: 2.6, delay: 0.6, ease: 'sine.inOut',
    onUpdate: () => {
      if (mouse.live) return;
      mouse.tx = 0.3 + p.t * 0.4;
      mouse.ty = 0.42 + Math.sin(p.t * Math.PI * 2) * 0.12;
    },
  });
}

// ---------- Frame ----------
const clock = new THREE.Clock();
function render() {
  const t = clock.getElapsedTime();
  mouse.x += (mouse.tx - mouse.x) * 0.06;
  mouse.y += (mouse.ty - mouse.y) * 0.06;
  // Camera drifts with the cursor but keeps looking at the same point.
  camera.position.set(CAM.x + (mouse.x - 0.5) * 0.9, CAM.y - (mouse.y - 0.5) * 0.5, CAM.z);
  camera.lookAt(LOOK);

  if (!RM) {
    trail.update(mouse.tx, mouse.ty);
    stepFluid();
  }
  renderer.setRenderTarget(rtSolid); renderer.render(solidScene, camera);
  renderer.setRenderTarget(rtWire); renderer.render(wireScene, camera);
  blurInto(rtSolid, rtB[0], rtB[1], rtB[1].width, rtB[1].height, 1.6);
  blurInto(rtB[1], rtB[2], rtB[3], rtB[3].width, rtB[3].height, 1.8);
  compMat.uniforms.uTime.value = t;
  if (DEBUG === 'solid') { copyMat.uniforms.tSrc.value = rtSolid.texture; drawQuad(copyMat, null); return; }
  if (DEBUG === 'wire') { copyMat.uniforms.tSrc.value = rtWire.texture; drawQuad(copyMat, null); return; }
  if (DEBUG === 'mask') { copyMat.uniforms.tSrc.value = fA.texture; drawQuad(copyMat, null); return; }
  drawQuad(compMat, null);
}

// Reduced motion: one still frame with a fixed reveal blob in the middle.
function staticFrame() {
  const { ctx, canvas: c } = trail;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(c.width * 0.5, c.height * 0.45, c.width * 0.12, c.height * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  trail.texture.needsUpdate = true;
  fluidMat.uniforms.uHeal.value = 0;
  for (let i = 0; i < 24; i++) stepFluid();
  render();
}

async function init() {
  const [head, skull] = await Promise.all([loadPacked(headUrl), loadPacked(skullUrl)]);
  bustMat = figureMaterial({ color: [0.2, 0.6, 1.0], pow: 1.0, gain: 1.25, light: 0.2 });
  boneMat = figureMaterial({ color: [0.75, 0.88, 1.0], pow: 1.6, gain: 0.75, light: 0.8 });
  const bust = new THREE.InstancedMesh(bustGeometry(head), bustMat, COUNT);
  const bones = new THREE.InstancedMesh(skeletonGeometry(skull), boneMat, COUNT);
  placeInstances(bust);
  placeInstances(bones);
  solidScene.add(bust);
  wireScene.add(bones);
  resize();
  ready = true;
  if (RM) { staticFrame(); return; }
  if (isTouch() || !params.has('nodemo')) playDemo();
  gsap.ticker.add(render);
}

let rz;
window.addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => { if (!ready) return; resize(); if (RM) staticFrame(); }, 150);
});
document.addEventListener('visibilitychange', () => {
  if (RM || !ready) return;
  if (document.hidden) gsap.ticker.remove(render); else gsap.ticker.add(render);
});

init();

if (import.meta.env.DEV) Object.assign(window, { __lab07: { renderer, rtSolid, rtWire, get mask() { return fA; }, compMat } });
