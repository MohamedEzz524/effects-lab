import './style.css';
import { gsap, labBar, initLenis, reducedMotion } from '../../shared/lab.js';
import { sceneSVG } from './landscape.js';
import { createDither, paintMascot, brandPainter, wordRatio } from './dither.js';

labBar({
  title: '04 Dither preloader + blinds transition',
  credit: 'Son Daven',
  creditUrl: 'https://sondaven.com/en',
});

// The router owns scroll: every page (and every reload under the preloader) starts at the top.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const RM = reducedMotion();
const BRAND = 'VALLMORA';
const main = document.querySelector('#main');
const status = document.querySelector('#route-status');
const lenis = initLenis();

// ---------- Blinds ----------
const blinds = document.querySelector('.blinds');
const BAR_COUNT = window.innerWidth < 600 ? 16 : 26;
blinds.innerHTML = '<span></span>'.repeat(BAR_COUNT);
const bars = [...blinds.children];

function closeBlinds() {
  return gsap
    .timeline()
    .set(blinds, { visibility: 'visible' })
    .set(bars, { transformOrigin: '50% 100%' })
    .fromTo(bars, { scaleY: 0 }, {
      scaleY: 1, duration: 0.75, ease: 'expo.inOut',
      stagger: { amount: 0.45, from: 'start', ease: 'sine.in' },
    });
}

function openBlinds() {
  return gsap
    .timeline({ onComplete: () => gsap.set(blinds, { visibility: 'hidden' }) })
    .set(bars, { transformOrigin: '50% 0%' })
    .to(bars, {
      scaleY: 0, duration: 1, ease: 'expo.inOut',
      stagger: { amount: 0.5, from: 'start', ease: 'sine.out' },
    })
    .add(pageIn(), 0.3);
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

function splitChars(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.innerHTML = [...text]
    .map((c) => `<span class="ch" aria-hidden="true"><span>${c === ' ' ? '&nbsp;' : c}</span></span>`)
    .join('');
}

let current = null;

function render(name) {
  main.replaceChildren(document.getElementById(ROUTES[name].tpl).content.cloneNode(true));
  main.querySelectorAll('[data-scene]').forEach((el) => {
    const seed = +el.dataset.seed;
    el.querySelector('.scene-back').innerHTML = sceneSVG(el.dataset.scene, 'back', seed);
    el.querySelector('.scene-front').innerHTML = sceneSVG(el.dataset.scene, 'front', seed);
  });
  main.querySelectorAll('[data-view]').forEach((el) => {
    el.querySelector('.room-view').innerHTML = sceneSVG(el.dataset.view, 'all', +el.dataset.seed);
  });
  main.querySelectorAll('.split').forEach(splitChars);

  document.querySelectorAll('.site-head [data-route]').forEach((a) => {
    if (a.dataset.route === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `${ROUTES[name].title} | 04 Dither preloader + blinds | Effects Lab`;
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
  current = name;
}

// Entrance for whatever page is in <main>: landscape settles, title letters rise.
function pageIn() {
  const tl = gsap.timeline();
  tl.fromTo(main.querySelectorAll('[data-layer]'), { scale: 1.14 }, { scale: 1, duration: 1.8, ease: 'expo.out', stagger: 0.1 }, 0)
    .fromTo(main.querySelectorAll('.split .ch > span'), { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.045 }, 0.12)
    .fromTo(main.querySelectorAll('[data-reveal]'), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.45);
  return tl;
}

// ---------- Router ----------
// One hashchange handler drives links, back and forward. If the hash changes
// while a transition runs, we finish it and then catch up to the latest hash.
let busy = true; // stays true until the preloader is gone

async function go() {
  const next = routeFromHash();
  if (busy || next === current) return;
  busy = true;
  if (RM) {
    await gsap.to(main, { autoAlpha: 0, duration: 0.2, ease: 'power1.out' });
    render(next);
    await gsap.to(main, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' });
  } else {
    await closeBlinds();
    render(next);
    await openBlinds();
  }
  status.textContent = `${ROUTES[next].title} page`;
  main.querySelector('h1')?.focus({ preventScroll: true });
  busy = false;
  if (routeFromHash() !== current) go();
}
window.addEventListener('hashchange', go);

// ---------- Preloader ----------
const pre = document.querySelector('.preloader');
const countEl = pre.querySelector('.pre-count');
const brandCv = pre.querySelector('.pre-brand');
// Whole-pixel cells: derive the cell count from the CSS box so every dot is the
// same size (fractional scaling makes dots alternate in width and shimmer).
function fitCells(canvas, target) {
  const box = canvas.getBoundingClientRect().width;
  const cell = Math.max(2, Math.round(box / target));
  const n = Math.floor(box / cell);
  canvas.style.width = `${n * cell}px`;
  return n;
}
const mascotCv = pre.querySelector('.pre-mascot');
const mCells = fitCells(mascotCv, 150);
const mascot = createDither(mascotCv, mCells, mCells, paintMascot);
let brand = null;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Canvas-only fonts are not requested by document.fonts.ready, so ask for Anton
// explicitly. Cap the wait so a slow font can never hang the page.
const fontsReady = Promise.race([
  Promise.all([document.fonts.ready, document.fonts.load('400 100px Anton')]),
  wait(4000),
]);

function makeBrand() {
  const bw = fitCells(brandCv, Math.max(140, Math.min(460, Math.round(window.innerWidth / 3))));
  const bh = Math.max(20, Math.round(bw * wordRatio(BRAND)));
  brand = createDither(brandCv, bw, bh, brandPainter(BRAND));
}

render(routeFromHash()); // deep links: the requested page sits under the preloader
document.documentElement.classList.add('is-loading');
lenis?.stop();

// A reload can restore an old scroll position under the preloader; clear it before the reveal.
function toTop() {
  window.scrollTo(0, 0);
  lenis?.scrollTo(0, { immediate: true, force: true });
}

function unlock() {
  document.documentElement.classList.remove('is-loading');
  lenis?.start();
  busy = false;
  if (routeFromHash() !== current) go();
}

if (RM) {
  // Calm version: draw the finished dither once, no counting, short fade.
  mascot(1);
  fontsReady.then(() => {
    makeBrand();
    brand(1);
    countEl.textContent = '100';
    gsap.set(blinds, { visibility: 'hidden' });
    toTop();
    gsap.to(pre, { autoAlpha: 0, duration: 0.4, delay: 0.3, onComplete: () => { pre.remove(); unlock(); } });
  });
} else {
  let loaded = false;
  fontsReady.then(() => { loaded = true; makeBrand(); });

  const MIN_TIME = 2.6; // seconds: keeps the moment readable on fast connections
  const t0 = performance.now();
  const s = { shown: 0, brand: 0 };

  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    const target = Math.min(t / MIN_TIME, loaded ? 1 : 0.9); // hold at 90% until fonts land
    s.shown += (target - s.shown) * (1 - 0.9 ** gsap.ticker.deltaRatio());
    if (target === 1 && 1 - s.shown < 0.004) s.shown = 1;
    countEl.textContent = Math.round(s.shown * 100);
    mascot(1 - (1 - s.shown) ** 2);
    if (brand) {
      s.brand = Math.min(1, s.brand + 0.018 * gsap.ticker.deltaRatio());
      brand(s.brand, 0.8);
    }
    if (s.shown === 1 && s.brand === 1) {
      gsap.ticker.remove(tick);
      exit();
    }
  };
  gsap.ticker.add(tick);
  gsap.from('.pre-line span, .pre-meta p', { yPercent: 100, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.06 });

  function exit() {
    const d = { p: 1 };
    gsap
      .timeline({ delay: 0.25 })
      .to('.pre-line span, .pre-meta p', { yPercent: -100, autoAlpha: 0, duration: 0.5, ease: 'power3.in', stagger: 0.04 }, 0)
      .to(d, { p: 0, duration: 0.7, ease: 'power2.in', onUpdate: () => { mascot(d.p); brand(d.p, 0.8); } }, 0)
      .add(() => {
        // The blinds are already closed underneath and share the preloader colour,
        // so removing the preloader is invisible. Then the bars open onto the page.
        pre.remove();
        toTop();
        openBlinds().then(unlock);
      });
  }
}
