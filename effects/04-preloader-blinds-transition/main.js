import '../../shared/lab.css';
import './style.css';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { gsap, labBar, initLenis, reducedMotion } from '../../shared/lab.js';
import { setupCanvas, drawShaded, drawComb, textField, textRatio, createClipField } from './raster.js';

gsap.registerPlugin(CustomEase, SplitText);
// The reference's in-out curve, measured on its page transition.
CustomEase.create('io', 'M0,0 C0.76,0 0.24,1 1,1');

labBar({
  title: '04 Line-raster preloader + cell transition',
  credit: 'Son Daven',
  creditUrl: 'https://sondaven.com/en',
});

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const RM = reducedMotion();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const media = import.meta.glob('./media/*.{webp,mp4}', { eager: true, import: 'default' });
const src = (n) => media[`./media/${n}`];

const SAND = '#a89474';
const INK = '#2c2824'; // the hero wordmark lands dark on the sky
const BRAND = 'VALLMORA';
const MARK_FONT = "800 %px 'Inter Variable'"; // % is replaced by the size
const MARK_STRETCH = 1.45; // wide, like the reference's extended wordmark
const MARK_COLS = 300; // stroke count across the word, same at every size
const MARK_ROWS = 90;

const main = $('#main');
const status = $('#route-status');
const head = $('.head');
const lenis = initLenis();

// ---------- Cell transition ----------
// 20 x 12 cells (8 x 12 on phones) scale in on X from the bottom-right corner,
// 0.4 s each, the wave spread over 0.56 s, over a black layer that fades in.
const cells = $('.cells');
const dark = $('.cells-dark');
const grid = $('.cells-grid');
const COLS = window.innerWidth < 768 ? 8 : 20;
const ROWS = 12;
grid.style.setProperty('--cols', COLS);
grid.style.setProperty('--rows', ROWS);
grid.innerHTML = '<span></span>'.repeat(COLS * ROWS);
const cellEls = [...grid.children];
const wave = { grid: [ROWS, COLS], from: 'end', amount: 0.56 };

function closeCells() {
  cells.classList.add('is-on');
  return gsap
    .timeline()
    .set(cells, { visibility: 'visible' })
    .fromTo(dark, { opacity: 0 }, { opacity: 1, duration: 1.05, ease: 'power2.inOut' }, 0)
    .fromTo(cellEls, { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'io', stagger: wave }, 0.04);
}

function openCells() {
  return gsap
    .timeline({ onComplete: () => { gsap.set(cells, { visibility: 'hidden' }); cells.classList.remove('is-on'); } })
    .to(cellEls, { scaleX: 0, duration: 0.4, ease: 'io', stagger: wave }, 0)
    .to(dark, { opacity: 0, duration: 0.78, ease: 'power2.inOut' }, 0)
    .add(pageIn(), 0.2);
}

// ---------- Pages ----------
const ROUTES = {
  home: { tpl: 'tpl-home', title: 'Lodge' },
  rooms: { tpl: 'tpl-rooms', title: 'Rooms' },
  about: { tpl: 'tpl-about', title: 'About' },
};
const routeFromHash = () => {
  const key = location.hash.replace(/^#\/?/, '');
  return ROUTES[key] ? key : 'home';
};

let current = null;

function render(name) {
  main.replaceChildren($(`#${ROUTES[name].tpl}`).content.cloneNode(true));
  $$('img[data-src]', main).forEach((img) => {
    img.src = src(`${img.dataset.src}.webp`);
    img.decoding = 'async';
  });
  $$('.head [data-route]').forEach((a) => {
    if (a.dataset.route === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `${ROUTES[name].title} | 04 Line-raster preloader + cell transition | Effects Lab`;
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
  current = name;
  drawHeroMark();
}

function splitLines() {
  $$('[data-lines]', main).forEach((el) => {
    if (!el.dataset.split) {
      SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' });
      el.dataset.split = '1';
    }
  });
}

// Entrance for whatever page is in <main>.
function pageIn() {
  splitLines();
  const tl = gsap.timeline();
  if (RM) return tl;
  tl.fromTo($$('[data-media]', main), { scale: 1.1 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0)
    .fromTo($$('[data-lines] .line > *', main), { yPercent: 100 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0.1)
    .fromTo($$('[data-reveal]', main), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.06 }, 0.3);
  return tl;
}

// ---------- Wordmark ----------
const markRatio = () => textRatio(BRAND, MARK_FONT, MARK_STRETCH);
let markField = null;
function markFieldNow() {
  markField ||= textField(BRAND, MARK_COLS, MARK_ROWS, { font: MARK_FONT, stretch: MARK_STRETCH });
  return markField;
}

function drawMark(canvas, w, grow = 1, color = SAND) {
  const h = Math.round(w * markRatio());
  const ctx = setupCanvas(canvas, w, h);
  drawComb(ctx, markFieldNow(), MARK_COLS, MARK_ROWS, w, h, color, grow);
  return { ctx, w, h };
}

function heroMarkWidth() {
  const brand = $('.hero-brand', main);
  if (!brand) return 0;
  const avail = brand.clientWidth;
  return Math.round(window.innerWidth < 768 ? avail : Math.min(avail, window.innerWidth * 0.515));
}

let markReady = false; // false until fonts are in, so the first draw is not in a fallback face
function drawHeroMark() {
  const c = $('.hero-mark canvas', main);
  if (!c || !markReady) return;
  drawMark(c, heroMarkWidth(), 1, INK);
}

// ---------- Router ----------
let busy = true; // true until the preloader is gone

async function go() {
  const next = routeFromHash();
  if (busy || next === current) return;
  busy = true;
  if (RM) {
    await gsap.to(main, { autoAlpha: 0, duration: 0.2 });
    render(next);
    splitLines();
    await gsap.to(main, { autoAlpha: 1, duration: 0.35 });
  } else {
    await closeCells();
    render(next);
    await gsap.delayedCall(0.25, () => {}); // the reference holds the cover while the next page loads
    await openCells();
  }
  status.textContent = `${ROUTES[next].title} page`;
  $('h1', main)?.focus({ preventScroll: true });
  busy = false;
  if (routeFromHash() !== current) go();
}
window.addEventListener('hashchange', go);

// ---------- Preloader ----------
const pre = $('.pre');
const preBg = $('.pre-bg');
const fly = $('.fly-mark');
const slot = $('.pre-mark-slot');
const countCv = $('.pre-count');
const clipCv = $('.pre-clip canvas');
const video = $('.pre-video');

render(routeFromHash()); // deep links: the requested page waits under the preloader
document.documentElement.classList.add('is-loading');
lenis?.stop();
gsap.set(head, { autoAlpha: 0 });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fontsReady = Promise.race([
  Promise.all([document.fonts.load(MARK_FONT.replace('%', '100')), document.fonts.load("300 40px 'Fraunces Variable'"), document.fonts.ready]),
  wait(4000),
]);
const heroImg = $('.hero-media img', main) || $('.page-head img', main);
const imgReady = heroImg ? heroImg.decode().catch(() => {}) : Promise.resolve();

// Clip: a deer crossing snow, drawn as vertical strokes.
const CLIP_N = 120;
let clipCtx = null;
let clipSize = 0;
function sizeClip() {
  clipSize = Math.round($('.pre-clip').getBoundingClientRect().width);
  clipCtx = setupCanvas(clipCv, clipSize, clipSize);
}
sizeClip();
let clipSource = video;
if (RM) {
  clipSource = new Image();
  clipSource.src = src('deer-poster.webp');
} else {
  video.src = src('deer.mp4');
  video.play().catch(() => {});
}
const sampleClip = createClipField(clipSource, CLIP_N, CLIP_N);
const videoReady = RM
  ? clipSource.decode().catch(() => {})
  : new Promise((r) => { video.addEventListener('canplay', r, { once: true }); video.addEventListener('error', r, { once: true }); });

// Counter: "37%" in the same strokes.
const COUNT_W = 92;
const COUNT_H = 34;
const countCtx = setupCanvas(countCv, COUNT_W, COUNT_H);
let lastCount = -1;
function drawCount(n) {
  if (n === lastCount || !markReady) return;
  lastCount = n;
  const f = textField(`${n}%`, 46, 17, { font: MARK_FONT, stretch: 1.2, pad: 0.06, align: 'left' });
  drawComb(countCtx, f, 46, 17, COUNT_W, COUNT_H, SAND, 1, 0.08);
}

// Wordmark along the bottom: it lives on a fixed canvas so it can fly into the hero.
let slotRect = null;
let flyDraw = null;
function sizeFly() {
  slotRect = slot.getBoundingClientRect();
  const w = Math.round(slotRect.width);
  const h = Math.round(w * markRatio());
  pre.style.setProperty('--mark-h', `${h}px`);
  slotRect = slot.getBoundingClientRect();
  gsap.set(fly, { x: slotRect.left, y: slotRect.bottom - h });
  flyDraw = (grow, color) => drawMark(fly, w, grow, color);
}

const loaded = Promise.race([Promise.all([fontsReady, imgReady, videoReady]), wait(6000)]);

function revealHome(tl, at) {
  const target = $('.hero-mark canvas', main);
  if (RM) {
    tl.set(fly, { display: 'none' }, at);
    return;
  }
  if (target) {
    gsap.set(target, { visibility: 'hidden' });
    const tr = target.getBoundingClientRect();
    const fr = fly.getBoundingClientRect();
    const mix = gsap.utils.interpolate(SAND, INK);
    const p = { t: 0 };
    tl.to(fly, { x: tr.left, y: tr.top, scale: tr.width / fr.width, duration: 1.3, ease: 'io' }, at)
      .to(p, { t: 1, duration: 0.8, ease: 'power1.inOut', onUpdate: () => flyDraw(1, mix(p.t)) }, at + 0.5)
      .add(() => { gsap.set(target, { visibility: 'visible' }); gsap.set(fly, { display: 'none' }); });
  } else {
    tl.to(fly, { autoAlpha: 0, duration: 0.5 }, at);
  }
}

function unlock() {
  pre.remove();
  document.documentElement.classList.remove('is-loading');
  lenis?.start();
  busy = false;
  if (routeFromHash() !== current) go();
}

fontsReady.then(() => {
  markReady = true;
  sizeFly();
  flyDraw(RM ? 1 : 0);
  drawHeroMark();
  drawCount(0);
});

if (RM) {
  loaded.then(() => {
    const f = sampleClip();
    if (f) drawShaded(clipCtx, f, CLIP_N, CLIP_N, clipSize, clipSize, SAND);
    drawCount(100);
    splitLines();
    const tl = gsap.timeline({ delay: 0.6, onComplete: unlock });
    tl.to(pre, { autoAlpha: 0, duration: 0.4 }, 0).to(head, { autoAlpha: 1, duration: 0.4 }, 0);
    revealHome(tl, 0);
    tl.set(fly, { display: 'none' }, 0.4);
  });
} else {
  let isLoaded = false;
  loaded.then(() => { isLoaded = true; });
  const MIN_TIME = 2.8; // seconds: the reference holds about this long on a warm cache
  const t0 = performance.now();
  const s = { shown: 0, grow: 0, clip: 0 };
  let exiting = false;

  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    const target = Math.min(t / MIN_TIME, isLoaded ? 1 : 0.9); // hold at 90% until loaded
    s.shown += (target - s.shown) * (1 - 0.9 ** gsap.ticker.deltaRatio());
    if (target === 1 && 1 - s.shown < 0.004) s.shown = 1;
    drawCount(Math.round(s.shown * 100));
    if (markReady && !exiting) {
      s.grow = Math.min(1, s.grow + 0.016 * gsap.ticker.deltaRatio());
      flyDraw(gsap.parseEase('power2.out')(s.grow));
    }
    s.clip = Math.min(1, s.clip + 0.02 * gsap.ticker.deltaRatio());
    const f = sampleClip();
    if (f) drawShaded(clipCtx, f, CLIP_N, CLIP_N, clipSize, clipSize, SAND, s.clip);
    if (!exiting && s.shown === 1 && s.grow === 1) {
      exiting = true;
      exit();
    }
  };
  gsap.ticker.add(tick);
  gsap.from('.pre-line, .pre-meta p', { yPercent: 60, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.1 });

  function exit() {
    window.scrollTo(0, 0);
    const tl = gsap.timeline({
      delay: 0.2,
      onComplete: () => { gsap.ticker.remove(tick); video.pause(); unlock(); },
    });
    tl.to('.pre-top, .pre-meta, .pre-clip', { autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, 0)
      .to(preBg, { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.3)
      .add(pageIn(), 0.3)
      .to(head, { autoAlpha: 1, duration: 0.8, ease: 'power2.out' }, 1.1);
    revealHome(tl, 0.35);
  }
}

window.addEventListener('resize', () => {
  if (pre.isConnected) { sizeClip(); if (markReady) { sizeFly(); flyDraw(1); } }
  drawHeroMark();
});

if (import.meta.env.DEV) window.gsap = gsap;
