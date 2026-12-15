import '@fontsource-variable/outfit';
import '@fontsource/space-mono/700.css';
import '../../shared/lab.css';
import './style.css';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { SlowMo } from 'gsap/EasePack';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { gsap, ScrollTrigger, initLenis, labBar, reducedMotion } from '../../shared/lab.js';

gsap.registerPlugin(SplitText, CustomEase, SlowMo, Physics2DPlugin);
document.documentElement.classList.add('js');

labBar({
  title: '06 Kinetic type: scroll words with colour trails',
  credit: 'Codrops, Kinetic Typography',
  creditUrl: 'https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/',
});
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const RM = reducedMotion();
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];

const GHOSTS = 6;
// Fast in, long readable middle, fast out: SlowMo with a 25% linear middle.
const travel = 'slow(0.25,0.95,false)';
// A zoom that snaps most of the way, then settles slowly.
const zoom = CustomEase.create('zoom', 'M0,0 C0.44,0 0.39,0.58 0.43,0.71 0.46,0.82 0.42,1 1,1');

// ---------- Grid ----------
// 24px cells, 1px violet lines at 20%, drifting at a fifth of the scroll speed.
const grid = $('.grid');
const gctx = grid.getContext('2d');
const CELL = 24;
let gw = 0, gh = 0, gdpr = 1, lastGridY = null;
function sizeGrid() {
  gdpr = Math.min(window.devicePixelRatio || 1, 2);
  gw = innerWidth; gh = innerHeight;
  grid.width = Math.round(gw * gdpr);
  grid.height = Math.round(gh * gdpr);
  lastGridY = null;
  drawGrid();
}
function drawGrid() {
  const off = ((-(window.scrollY * 0.2) % CELL) + CELL) % CELL;
  if (off === lastGridY) return;
  lastGridY = off;
  gctx.setTransform(gdpr, 0, 0, gdpr, 0, 0);
  gctx.clearRect(0, 0, gw, gh);
  gctx.fillStyle = 'rgba(145, 0, 255, 0.2)';
  const px = 1 / gdpr;
  const x0 = (gw / 2) % CELL; // keep a line through the centre column
  for (let x = x0; x < gw; x += CELL) gctx.fillRect(Math.round(x * gdpr) / gdpr, 0, px * Math.max(1, gdpr / 1.5), gh);
  for (let y = off; y < gh; y += CELL) gctx.fillRect(0, Math.round(y * gdpr) / gdpr, gw, px * Math.max(1, gdpr / 1.5));
}
sizeGrid();

// ---------- Words ----------
const steps = $$('.step--word');
const intro = $('.intro-text');
const lenis = initLenis();
let timelines = [];
let triggers = [];

function buildLetters(word) {
  const split = SplitText.create(word, { type: 'chars', charsClass: 'char', aria: 'auto' });
  split.chars.forEach((ch, i) => {
    ch.style.zIndex = split.chars.length - i; // earlier letters overlap later ones
    const box = document.createElement('span');
    box.className = 'ghosts';
    box.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < GHOSTS; k++) {
      const g = document.createElement('span');
      g.className = 'ghost';
      g.textContent = ch.textContent;
      box.append(g);
    }
    ch.append(box);
  });
  return split.chars;
}

// Every ghost scales around the centre of its word, not its own letter, so
// the word shrinks as one block instead of opening gaps.
function setOrigins() {
  steps.forEach((step) => {
    const word = $('.word', step);
    const r = word.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    $$('.char', word).forEach((ch) => {
      const ox = cx - ch.getBoundingClientRect().left;
      $$('.ghost', ch).forEach((g) => g.style.setProperty('--ox', `${ox}px`));
    });
  });
}

function buildTimelines() {
  timelines.forEach((t) => t.kill());
  triggers.forEach((t) => t.kill());
  timelines = [];
  triggers = [];
  gsap.set('.ghost', { clearProps: 'transform' });
  setOrigins();

  const introTl = gsap.timeline({ paused: true }).fromTo(intro, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none' });

  steps.forEach((step, i) => {
    const word = $('.word', step);
    const ghosts = $$('.ghost', word);
    const last = i === steps.length - 1;
    const offset = innerHeight * 0.5 + word.offsetHeight * 0.5;
    const tl = gsap.timeline({ paused: true });
    // Ghosts are ordered letter by letter, six per letter, so one small
    // stagger makes both the trail (inside a letter) and the wave (across letters).
    tl.fromTo(ghosts, { y: offset }, { y: last ? 0 : -offset, duration: 1, ease: last ? 'expo.out' : travel, stagger: { each: 0.005 } }, 0)
      .fromTo(ghosts, { scale: 0.3 }, { scale: 1, duration: 0.6, ease: zoom, stagger: { amount: 0.1 } }, 0.2);
    timelines.push(tl);

    triggers.push(ScrollTrigger.create({
      trigger: step,
      start: 'top bottom',
      end: last ? 'bottom bottom' : 'bottom top', // overlap: the next word enters before this one leaves
      onUpdate: (self) => {
        tl.progress(self.progress);
        if (i === 0) introTl.progress(Math.min(1, self.progress * 3));
      },
      onRefresh: (self) => {
        tl.progress(self.progress);
        if (i === 0) introTl.progress(Math.min(1, self.progress * 3));
      },
    }));
  });
  $$('.word').forEach((w) => w.classList.add('is-ready'));
}

// ---------- Ending: throw letters ----------
const hint = $('.hint');
const sign = $('.sign');
const atEnd = () => window.scrollY >= ScrollTrigger.maxScroll(window) - 4;
let lastThrow = 0;

function throwLetter() {
  const chars = $$('.step--last .char');
  if (!chars.length) return;
  const ch = gsap.utils.random(chars);
  const r = ch.getBoundingClientRect();
  const word = ch.closest('.word');
  const clone = ch.cloneNode(true);
  clone.classList.add('thrown');
  clone.setAttribute('aria-hidden', 'true');
  Object.assign(clone.style, {
    left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
    position: 'fixed', margin: 0, fontSize: getComputedStyle(word).fontSize, zIndex: 8, // SplitText sets position inline
  });
  document.body.append(clone);

  const velocity = gsap.utils.random(0.75, 1.125) * innerHeight;
  const angle = gsap.utils.random(-120, -60);
  const gravity = innerHeight * 1.6;
  const windup = 40;
  // Time until the letter falls fully below the screen.
  const vy = Math.sin((angle * Math.PI) / 180) * velocity;
  const fall = Math.max(0, innerHeight + r.height - r.top - windup);
  const duration = (-vy + Math.sqrt(vy * vy + 2 * gravity * fall)) / gravity;

  gsap.timeline({ onComplete: () => clone.remove() })
    .to(clone, { y: windup, duration: 0.1, ease: 'power1.inOut' }) // pull back before the throw
    .to(clone, { physics2D: { velocity, angle, gravity }, rotation: gsap.utils.random(-100, 100), duration, ease: 'none' });

  // The letter left behind grows back.
  gsap.fromTo($$('.ghost', ch), { scale: 0 }, { scale: 1, duration: 1.5, ease: zoom, overwrite: 'auto' });
}

function onWheelAtEnd({ deltaY, event }) {
  if (!atEnd()) return;
  if (event.type !== 'wheel' && event.type !== 'touchmove') return;
  if (event.ctrlKey || (event.touches && event.touches.length > 1)) return;
  if (deltaY <= 0) return;
  const now = performance.now();
  if (now - lastThrow < 50) return; // at most 20 a second
  lastThrow = now;
  throwLetter();
}

// ---------- Start ----------
document.fonts.ready.then(() => {
  if (RM) {
    gsap.set(sign, { autoAlpha: 1 });
    return;
  }
  steps.forEach((s) => buildLetters($('.word', s)));
  buildTimelines();
  lenis?.on('virtual-scroll', onWheelAtEnd);
  ScrollTrigger.create({
    trigger: '.step--last',
    start: 'bottom-=10 bottom',
    onEnter: () => gsap.to([hint, sign], { autoAlpha: 1, duration: 0.6 }),
    onLeaveBack: () => gsap.to([hint, sign], { autoAlpha: 0, duration: 0.3 }),
  });
});

gsap.ticker.add(drawGrid);

let rz;
window.addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    sizeGrid();
    if (!RM && timelines.length) { buildTimelines(); ScrollTrigger.refresh(); }
  }, 150);
});

if (import.meta.env.DEV) Object.assign(window, { gsap, ScrollTrigger });
