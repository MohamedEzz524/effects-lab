import '../../shared/lab.css';
import './style.css';
import { gsap, ScrollTrigger, initLenis, labBar, reducedMotion, isTouch } from '../../shared/lab.js';
import { createStage } from './stage.js';

labBar({
  title: '05 Painting dive: sketch dissolve between scenes',
  credit: "Shopify Editions Winter '26",
  creditUrl: 'https://www.shopify.com/editions/winter2026',
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const RM = reducedMotion();
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const media = import.meta.glob('./media/*.webp', { eager: true, import: 'default' });
const src = (n) => media[`./media/${n}.webp`];

const stage = createStage($('.stage'), {
  a: src('scene-a'), aMobile: src('scene-a-m'), b: src('scene-b'), mercury: src('mercury'), horse: src('horse'),
}, { reduced: RM });
const S = stage.state;
gsap.ticker.add(() => stage.render(performance.now()));
const lenis = initLenis();

const titleWrap = $('.title-wrap');
const card = $('.card');
const frame = $('.card-frame');
const lede = $('.card-lede');
const chapters = $('.chapters');
const chTitle = $('.chapter-title');
const chLede = $('.chapter-lede');

// ---------- Torn paper edge ----------
// A random walk with a few sharp notches, plus a lighter fringe just above it
// where the paper fibres show.
(function tear() {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pts = [];
  let y = 40;
  for (let x = 0; x <= 1440; x += 6 + rnd() * 10) {
    y += (rnd() - 0.5) * 9 + (40 - y) * 0.08;
    if (rnd() > 0.93) y += (rnd() - 0.5) * 26;
    pts.push([x, Math.max(6, Math.min(74, y))]);
  }
  pts.push([1440, pts[pts.length - 1][1]]);
  const path = (dy, jitter) => `M0 80 L${pts.map(([x, yy]) => `${x.toFixed(1)} ${(yy + dy + (rnd() - 0.5) * jitter).toFixed(1)}`).join(' L')} L1440 80Z`;
  $('.tear-fringe').setAttribute('d', path(-5, 5));
  $('.tear-paper').setAttribute('d', path(0, 0));
})();

// ---------- Scroll mapping ----------
// Thresholds in viewport heights, read from the reference at 1440 x 900.
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const range = (v, a, b) => clamp01((v - a) / (b - a));
const sine = gsap.parseEase('sine.inOut');
const out = gsap.parseEase('power2.out');
const lerp = (a, b, t) => a + (b - a) * t;

let cornerTl = null; // card -> corner move, scrubbed by the first 30% of a screen

function onScroll() {
  const H = window.innerHeight;
  const v = window.scrollY / H;
  S.approach = sine(range(v, 0, 0.8));
  S.orb = out(range(v, 0.6, 0.85)) * (1 - range(v, 0.92, 1.12));
  S.prog = range(v, 0.85, 1.5);
  cornerTl?.progress(range(v, 0, 0.3));

  // Chapter title: rises fast from below, slows near the top, then scrolls away.
  const rest = innerWidth < 768 ? H * 0.2 : H * 0.1; // clear of the corner mark on phones
  let ty;
  if (v < 1.5) ty = lerp(H * 1.02, H * 0.4, out(range(v, 1.1, 1.5)));
  else if (v < 2.1) ty = lerp(H * 0.4, rest, sine(range(v, 1.5, 2.1)));
  else ty = rest - (v - 2.1) * H;
  gsap.set(chTitle, { y: ty, autoAlpha: v > 1.08 && ty > -H * 0.4 ? 1 : 0 });

  let ly;
  const lrest = innerWidth < 768 ? H * 0.52 : H * 0.46;
  if (v < 2.2) ly = lerp(H * 1.05, lrest, out(range(v, 1.8, 2.2)));
  else ly = lrest - (v - 2.2) * H;
  gsap.set(chLede, { y: ly, autoAlpha: v > 1.78 && ly > -H * 0.6 ? 1 : 0 });
}
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: onScroll, onRefresh: onScroll });

// The edition title and chapter list move from the card to the page corners.
function buildCorner() {
  cornerTl?.revert();
  const pad = innerWidth < 768 ? 16 : 18;
  const tr = titleWrap.getBoundingClientRect();
  const cr = chapters.getBoundingClientRect();
  const scale = 0.66;
  cornerTl = gsap.timeline({ paused: true })
    .to(frame, { autoAlpha: 0, scale: 0.96, duration: 0.6, ease: 'power1.in' }, 0)
    .to(lede, { autoAlpha: 0, duration: 0.4 }, 0)
    .to(titleWrap, { x: `+=${pad - tr.left}`, y: `+=${34 + pad - tr.top}`, scale, duration: 1, ease: 'power2.inOut' }, 0)
    .to(chapters, { x: pad - cr.left, y: innerHeight - pad - cr.bottom, scale: 0.8, duration: 1, ease: 'power2.inOut' }, 0);
  onScroll();
}

// ---------- Intro ----------
const lines = $$('.lines path');
const grows = $$('.t-grow');

function intoCard() {
  // Title from the middle of the screen to the card's top-left corner.
  const fr = card.getBoundingClientRect();
  const tr = titleWrap.getBoundingClientRect();
  const pad = innerWidth < 768 ? 22 : 22;
  return { x: fr.left + pad - tr.left, y: fr.top + pad - tr.top };
}

function placeStatic() {
  S.intro = 1; S.enter = 1;
  gsap.set(lines, { strokeDashoffset: 0 });
  gsap.set('.lines', { autoAlpha: 0 });
  const d = intoCard();
  gsap.set(titleWrap, { x: d.x, y: d.y });
  gsap.set('[data-card]', { autoAlpha: 1 });
  gsap.set(frame, { scale: 1 });
}

stage.ready.then(() => document.fonts.ready).then(() => {
  if (RM) {
    placeStatic();
    buildCorner();
    return;
  }
  document.documentElement.classList.add('is-intro');
  lenis?.stop();
  gsap.set(grows, { width: 0 });
  gsap.set('.t-line', { yPercent: 40, autoAlpha: 0 });
  const tl = gsap.timeline({
    onComplete: () => {
      document.documentElement.classList.remove('is-intro');
      lenis?.start();
      buildCorner();
    },
  });
  tl.to(lines, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.05 }, 0)
    .to('.t-line', { yPercent: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.07 }, 0.15)
    .to(S, { intro: 1, duration: 1.5, ease: 'power2.inOut' }, 1.15)
    .to('.lines', { autoAlpha: 0, duration: 0.6 }, 1.35)
    .to(S, { enter: 1, duration: 1.7, ease: 'expo.out' }, 1.45)
    .to(grows, { width: 'auto', duration: 0.9, ease: 'expo.out' }, 1.9)
    .add(() => {
      const d = intoCard();
      gsap.to(titleWrap, { x: d.x, y: d.y, duration: 1.1, ease: 'expo.inOut' });
    }, 2.1)
    .to(frame, { scale: 1, duration: 1, ease: 'expo.out' }, 2.5)
    .to('[data-card]', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, startAt: { y: 14 } }, 2.75);
});

// ---------- Pointer depth (desktop) ----------
if (!RM && !isTouch()) {
  const qx = gsap.quickTo(S, 'px', { duration: 1.2, ease: 'power3.out' });
  const qy = gsap.quickTo(S, 'py', { duration: 1.2, ease: 'power3.out' });
  window.addEventListener('pointermove', (e) => {
    qx(e.clientX / innerWidth - 0.5);
    qy(e.clientY / innerHeight - 0.5);
  });
}

// ---------- Paper content reveals ----------
if (!RM) {
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: (els) => gsap.fromTo(els, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', stagger: 0.08 }),
  });
}

// Chapter link: glide to the painted Studio scene.
$('.chapters a').addEventListener('click', (e) => {
  e.preventDefault();
  const y = innerHeight * 1.55;
  if (lenis) lenis.scrollTo(y, { duration: 2 });
  else window.scrollTo({ top: y });
  chTitle.focus?.();
});

let rz;
window.addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    stage.resize();
    if (cornerTl) { cornerTl.revert(); gsap.set(titleWrap, { clearProps: 'transform' }); gsap.set(chapters, { clearProps: 'transform' }); const d = intoCard(); gsap.set(titleWrap, { x: d.x, y: d.y }); buildCorner(); }
    ScrollTrigger.refresh();
  }, 150);
});

if (import.meta.env.DEV) Object.assign(window, { gsap, S });
