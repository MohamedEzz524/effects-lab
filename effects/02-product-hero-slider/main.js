import '../../shared/lab.css';
import './style.css';
import { gsap, ScrollTrigger, initLenis, labBar, reducedMotion, isTouch } from '../../shared/lab.js';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { products, introFoods, media } from './products.js';

gsap.registerPlugin(SplitText, CustomEase);

labBar({ title: '02 Product hero slider', credit: 'Bucks Sauce', creditUrl: 'https://buckssauce.com/' });

const RM = reducedMotion();
const desktop = () => window.innerWidth >= 1024;

// Motion tokens measured on the reference (seconds / eases).
const D = { fast: 0.3, base: 0.5, slow: 0.8, title: 0.48, bigCopy: 1.25 };
const E = { base: 'power2.out', inOut: 'power2.inOut', backUi: 'back.out(1.2)', backLow: 'back.out(1.4)', backBase: 'back.out(1.7)', backMed: 'back.out(2.5)' };
// Overshoot to ~1.1 at 20%, a small dip, then settle.
CustomEase.create('bigCopy', 'M0,0 C0.084,0.61 0.1,1.09 0.2,1.1 0.306,1.11 0.295,0.978 0.386,0.978 0.444,0.978 0.477,1 0.519,1 0.619,1 0.888,1 1,1');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Logo (our own mark: two flames over a five-letter wordmark) ---------- */
function logoSVG() {
  const letters = 'RUFFO'.split('').map((ch, i) =>
    `<text class="lg-letter" x="${48 + i * 26}" y="98" text-anchor="middle">${ch}</text>`).join('');
  return `<svg viewBox="0 0 200 140" role="img" aria-label="Ruffo Sauce Co.">
    <g fill="currentColor" font-family="Anton, Impact, sans-serif">
      <path class="lg-horn-l" d="M70 52c-12-8-14-24-4-38 2 10 8 14 14 18 6 4 8 12 4 20-4-4-8-4-14 0z"/>
      <path class="lg-horn-r" d="M130 52c12-8 14-24 4-38-2 10-8 14-14 18-6 4-8 12-4 20 4-4 8-4 14 0z"/>
      <circle cx="100" cy="46" r="9"/>
      <g font-size="50">${letters}</g>
      <text class="lg-sauce" x="100" y="122" font-size="13" text-anchor="middle" letter-spacing="4">SAUCE CO.</text>
    </g></svg>`;
}
$('.logo').innerHTML = logoSVG();
$('.launch-logo').innerHTML = logoSVG();

/* ---------- Banner marquee: ~45px/s to the left ---------- */
{
  const bolt = '<svg viewBox="0 0 10 14" aria-hidden="true"><path fill="currentColor" d="M6 0 0 8h4l-1 6 7-9H6z"/></svg>';
  const item = '<span class="banner-item">Free shipping on <b>two bottles</b> or more ' + bolt + '</span>';
  const strip = item.repeat(8);
  const track = $('.banner-track');
  track.innerHTML = `<div style="display:flex">${strip}</div><div style="display:flex" aria-hidden="true">${strip}</div>`;
  if (!RM) {
    const half = track.firstElementChild.offsetWidth || 2000;
    gsap.to(track, { x: -half, duration: half / 45, ease: 'none', repeat: -1 });
  }
}

/* ---------- Build the slider ---------- */
const stage = $('[data-stage]');
const bottlesEl = $('[data-bottles]');
const backEl = $('[data-back]');
const frontEl = $('[data-front]');
const labelSVG = (p) => {
  const words = p.name.toUpperCase().split(' ');
  const lines = words.length > 2 ? [words.slice(0, -1).join(' '), words.at(-1)] : words;
  return `<svg class="label" viewBox="0 0 100 104" aria-hidden="true">
    <rect x="1" y="1" width="98" height="102" rx="4" fill="#15100b" stroke="#f5e4c7" stroke-width=".6"/>
    <g fill="#f5e4c7" font-family="Anton, Impact, sans-serif" text-anchor="middle">
      <text x="50" y="30" font-size="22">RUFFO</text>
      <text x="50" y="40" font-size="5.5" letter-spacing="2">SAUCE CO.</text>
      ${lines.map((l, i) => `<text x="50" y="${62 + i * 15}" font-size="${l.length > 9 ? 11 : 14}" fill="${p.color}">${l}</text>`).join('')}
      <text x="50" y="96" font-size="4.5" letter-spacing="1.5">SMALL BATCH HOT SAUCE</text>
    </g></svg>`;
};

const fruitEl = (f) => {
  const el = document.createElement('div');
  el.className = `fruit slot-${f.slot}`;
  el.innerHTML = `<div class="float"><div class="para"><img src="${f.src}" alt="" draggable="false" /></div></div>`;
  return el;
};

const bottles = [], fronts = [], backs = [];
products.forEach((p) => {
  const b = document.createElement('div');
  b.className = 'bottle';
  b.innerHTML = `<img src="${media.bottle}" alt="${p.name} hot sauce bottle" draggable="false" />${labelSVG(p)}`;
  bottlesEl.append(b);
  bottles.push(b);
  const fr = [], bk = [];
  p.fruits.forEach((f) => {
    const el = fruitEl(f);
    (f.slot.startsWith('front') ? frontEl : backEl).append(el);
    (f.slot.startsWith('front') ? fr : bk).push(el);
  });
  fronts.push(fr);
  backs.push(bk);
});

const numsEl = $('[data-numbers]');
const namesEl = $('[data-names]');
numsEl.innerHTML = products.map((_, i) => `<span>${i + 1}</span>`).join('');
namesEl.innerHTML = products.map((p) => `<span>${p.name}</span>`).join('');
const nums = [...numsEl.children];
const names = [...namesEl.children];

const arrowIcon = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 11h15M12 5l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const [prevBtn, nextBtn] = $$('[data-arrow]');
[prevBtn, nextBtn].forEach((btn, i) => {
  btn.innerHTML = `<span class="ic ic-1">${arrowIcon}</span><span class="ic ic-2" style="opacity:0">${arrowIcon}</span>`;
  const dir = i === 0 ? -1 : 1;
  const [a, b] = $$('.ic', btn);
  btn.addEventListener('pointerenter', () => {
    if (RM || isTouch()) return;
    gsap.to(a, { xPercent: 160 * dir, opacity: 0, duration: D.fast, ease: E.base, overwrite: true });
    gsap.fromTo(b, { xPercent: -160 * dir, opacity: 0 }, { xPercent: 0, opacity: 1, duration: D.fast, ease: E.base, overwrite: true });
  });
  btn.addEventListener('pointerleave', () => {
    if (RM || isTouch()) return;
    gsap.to(a, { xPercent: 0, opacity: 1, duration: D.fast, ease: E.base, overwrite: true });
    gsap.to(b, { opacity: 0, duration: D.fast, ease: E.base, overwrite: true });
  });
  btn.addEventListener('pointerdown', () => gsap.to(btn, { scale: 0.92, duration: 0.15, ease: E.base }));
  btn.addEventListener('pointerup', () => gsap.to(btn, { scale: 1, duration: D.base, ease: E.backMed }));
  btn.addEventListener('pointercancel', () => gsap.to(btn, { scale: 1, duration: D.base, ease: E.base }));
});
$$('.ic').forEach((s) => Object.assign(s.style, { gridArea: '1 / 1', display: 'grid' }));

const slider = $('[data-slider]');
const disc = $('[data-disc]');
const discInner = $('[data-disc-inner]');
const topBar = $('[data-top-bar]');
const midRule = $('[data-middle-bar]');
const bottomBar = $('[data-bottom-bar]');
const title = $('[data-title]');

let index = 0;
let busy = true; // held until the hero intro ends, so a click mid-intro cannot race it
const allFruits = (i) => [...fronts[i], ...backs[i]];

// Hide everything that is not the current product.
products.forEach((_, i) => {
  if (i === index) return;
  gsap.set([bottles[i], ...allFruits(i), nums[i], names[i]], { opacity: 0 });
});
gsap.set(discInner, { backgroundColor: products[index].color });
gsap.set(bottles[index], { rotate: 5 });

/* ---------- Floating cutouts: sine float, scroll parallax, pull toward the mouse ---------- */
const pulls = [];
function setupFruit(el) {
  const float = $('.float', el);
  const para = $('.para', el);
  const a = Math.random();
  const amp = 25 * a, rot = 5 * a;
  gsap.fromTo(float, { yPercent: -amp, rotation: -rot }, { yPercent: amp, rotation: rot, duration: 3 + 2 * Math.random(), ease: 'sine.inOut', repeat: -1, yoyo: true });
  const speed = 2.5 * (0.15 + 0.35 * Math.random());
  gsap.to(para, { yPercent: -50 * speed, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  pulls.push({
    el,
    max: 80 * (0.3 + 0.7 * Math.random()),
    qx: gsap.quickTo(para, 'x', { duration: 1.8, ease: 'power1.out' }),
    qy: gsap.quickTo(para, 'y', { duration: 1.8, ease: 'power1.out' }),
  });
}
if (!RM) {
  [...fronts.flat(), ...backs.flat()].forEach(setupFruit);
  if (!isTouch()) {
    window.addEventListener('mousemove', (e) => {
      for (const p of pulls) {
        const r = p.el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const k = Math.max(0, 1 - Math.hypot(dx, dy) / 1000);
        const o = k * k * p.max;
        if (o > 0.1) { const ang = Math.atan2(dy, dx); p.qx(-Math.cos(ang) * o); p.qy(-Math.sin(ang) * o); }
        else { p.qx(0); p.qy(0); }
      }
    });
  }
}

/* ---------- Disc breathing ---------- */
const breathe = gsap.to(disc, { scale: 0.9, ease: E.inOut, duration: 2, repeat: -1, yoyo: true, paused: true });

/* ---------- Title split ---------- */
function splitTitle(el) {
  return SplitText.create(el, { type: 'lines,words,chars', wordsClass: 'word', charsClass: 'char', linesClass: 'line' });
}
function titleIn(el, tl, pos = '<') {
  const split = splitTitle(el);
  tl.set(split.chars, { opacity: 0, y: 60, scaleX: 0.8, scaleY: 0.5 }, pos);
  tl.set(el, { opacity: 1 }, '<');
  tl.to(split.chars, { opacity: 1, scaleX: 1, scaleY: 1, y: 0, duration: D.title, stagger: 0.028, ease: E.backBase }, '<');
  return split;
}

/* ---------- Hero intro (runs when the launch opens) ---------- */
function heroIntro() {
  const tl = gsap.timeline({ defaults: { duration: D.slow, ease: E.backLow } });
  titleIn(title, tl, 0);
  tl.to(slider, { opacity: 1, duration: D.fast, ease: E.base }, '<50%');
  tl.fromTo(disc, { scale: 0 }, { scale: 1, duration: D.slow, ease: E.backUi }, '<');
  tl.fromTo(bottles[index], { scale: 0.25, yPercent: 10, rotate: -5 }, { scale: 1, yPercent: 0, rotate: 5, duration: D.slow, ease: 'back.out(1.1)' }, '<10%');
  tl.fromTo(topBar, { opacity: 0, y: 16 }, { opacity: 1, y: 0 }, '<');
  tl.fromTo(midRule, { opacity: 0 }, { opacity: 1 }, '<');
  tl.fromTo(allFruits(index), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: D.base, ease: E.base, stagger: { from: 'random', amount: 0.15 } }, '<25%');
  tl.fromTo([prevBtn, nextBtn], { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: D.base, ease: desktop() ? E.backMed : E.base }, '<25%');
  tl.fromTo(bottomBar, { opacity: 0, y: 16 }, { opacity: 1, y: 0 }, '<');
  tl.call(() => { busy = false; breathe.play(); });
}

/* ---------- Change product ---------- */
function go(dir) {
  if (busy) return;
  const prev = index;
  index = (index + dir + products.length) % products.length;
  const next = index;
  if (RM) {
    gsap.set([bottles[prev], ...allFruits(prev), nums[prev], names[prev]], { opacity: 0 });
    gsap.set([bottles[next], ...allFruits(next), nums[next], names[next]], { opacity: 1, scale: 1 });
    gsap.set([numsEl, namesEl], { yPercent: -100 * next });
    gsap.set(discInner, { backgroundColor: products[next].color });
    return;
  }
  breathe.pause();
  const s0 = Number(gsap.getProperty(disc, 'scale')) || 1;
  busy = true;
  const tl = gsap.timeline({ delay: 0.1, onComplete: () => { busy = false; breathe.restart(true); } });
  tl.addLabel('start');
  tl.to([prevBtn, nextBtn], { scale: 0, duration: 0.45, ease: E.base }, 'start');
  tl.to(bottles[prev], { scale: 0.25, xPercent: 100 * dir, rotate: 15 * dir, duration: 0.9, ease: E.base }, 'start');
  tl.to(bottles[prev], { opacity: 0, duration: 0.45 }, 'start+=0.25');
  tl.fromTo(disc, { scale: s0 }, { scale: 0.5, duration: 0.36, ease: 'back.in(1.1)' }, 'start');
  tl.to(allFruits(prev), { scale: 0, opacity: 0, duration: 0.72, ease: E.base }, '<');
  tl.to([names[prev], nums[prev]], { opacity: 0, duration: 0.45, ease: 'power2.in' }, 'start');
  tl.to(bottles[next], { opacity: 1, duration: 0.45 }, 'start');
  tl.fromTo(bottles[next], { scale: 0.25, xPercent: -100 * dir, rotate: -15 * dir }, { scale: 1, xPercent: 0, rotate: 5, duration: 0.9, ease: E.base }, '<');
  tl.to(disc, { scale: 1, duration: 0.54, ease: 'back.out(2)' }, 'start+=0.36');
  tl.to(discInner, { backgroundColor: products[next].color, ease: E.base, duration: 0.9 }, '<');
  tl.fromTo(allFruits(next), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.72, stagger: 0.12, ease: E.base }, '<');
  tl.fromTo([names[next], nums[next]], { opacity: 0 }, { opacity: 1, duration: 0.9, ease: E.base }, 'start');
  tl.to([namesEl, numsEl], { yPercent: -100 * next, duration: 0.9, ease: E.base }, '<');
  tl.to([prevBtn, nextBtn], { scale: 1, duration: 0.45, ease: desktop() ? E.backMed : E.base });
}
prevBtn.addEventListener('click', () => go(-1));
nextBtn.addEventListener('click', () => go(1));
window.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});
{ // Swipe on the stage for touch.
  let x0 = null;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  });
}

/* ---------- Big copy: words tumble in once 25% visible ---------- */
const big = $('[data-big-copy]');
$$('[data-ico]', big).forEach((img) => { img.src = media[img.dataset.ico]; });
function onceInView(el, fn, threshold = 0.25) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { threshold });
  io.observe(el);
}
if (!RM) {
  const split = SplitText.create(big, { type: 'words', wordsClass: 'word' });
  const targets = [...split.words, ...$$('.ico', big)];
  gsap.set(targets, { opacity: 0, y: 100, scaleX: 0.5, scaleY: 1.5, rotation: 'random(-30, 30)' });
  onceInView(big, () => gsap.to(targets, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, rotation: 0, delay: 0.1, duration: D.bigCopy, stagger: 0.035, ease: 'bigCopy' }));

  const closer = $('[data-title-scroll]');
  gsap.set(closer, { opacity: 0 });
  onceInView(closer, () => titleIn(closer, gsap.timeline(), 0));
}

/* ---------- Launch intro: circles burst, logo and food fly out, a hole opens ---------- */
const lenis = initLenis({ smoothWheel: true });
const launch = $('.launch');
const hero = $('[data-hero]');

function finishLaunch(animated) {
  document.body.classList.remove('is-launching');
  lenis?.start();
  if (animated) {
    gsap.fromTo(hero, { y: 0.2 * window.innerHeight, opacity: 0 }, { y: 0, opacity: 1, duration: D.base, ease: E.base });
  }
  heroIntro();
}

if (RM) {
  launch.remove();
  document.body.classList.remove('is-launching');
  gsap.set([slider, topBar, midRule, bottomBar, prevBtn, nextBtn, title, disc], { opacity: 1, scale: 1 });
  busy = false;
} else {
  lenis?.stop();
  window.scrollTo(0, 0);
  gsap.set([slider, title, topBar, bottomBar, midRule, prevBtn, nextBtn], { opacity: 0 });
  gsap.set(hero, { opacity: 0 });

  const foodsWrap = $('.launch-foods');
  introFoods.forEach((f) => {
    const d = document.createElement('div');
    d.className = `launch-food ${f.cls}`;
    d.innerHTML = `<img src="${f.src}" alt="" />`;
    foodsWrap.append(d);
  });
  const circles = $$('.launch-circle', launch);
  const colorCircles = circles.slice(0, 3);
  const circlesWrap = $('.launch-circles', launch);
  const logo = $('.launch-logo svg');
  const hornL = $('.lg-horn-l', logo), hornR = $('.lg-horn-r', logo);
  const letters = $$('.lg-letter', logo);
  const sauce = $$('.lg-sauce, circle', logo);
  const foods = $$('.launch-food', launch);

  const box = launch.getBoundingClientRect();
  const cx = box.width / 2, cy = box.height / 2;
  const small = window.innerWidth < 1024;
  const slots = foods.map((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top - box.top, left: r.left - box.left, x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, size: Math.max(r.width, r.height) };
  });
  // Fly each food straight out from the centre, past the screen edge.
  const out = slots.map((s) => {
    let dx = s.x - cx, dy = s.y - cy;
    if (!dx && !dy) dx = 1;
    const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const toEdgeX = ux > 0 ? (box.width - s.x) / ux : ux < 0 ? -s.x / ux : 0;
    const toEdgeY = uy > 0 ? (box.height - s.y) / uy : uy < 0 ? -s.y / uy : 0;
    const dist = (Math.max(toEdgeX, toEdgeY) + 12 * s.size * 0.5) * (small ? 1.8 : 1.4);
    return { x: ux * dist, y: uy * dist };
  });

  const setMask = (p) => {
    const g = `radial-gradient(circle, transparent ${p}%, black ${p}%)`;
    circlesWrap.style.maskImage = g;
    circlesWrap.style.webkitMaskImage = g;
  };
  setMask(0);
  gsap.set(circles, { scale: 0 });
  gsap.set(logo, { scale: 0, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set(hornL, { opacity: 0, rotate: -25, transformOrigin: '100% 100%' });
  gsap.set(hornR, { opacity: 0, rotate: 25, transformOrigin: '0% 100%' });
  gsap.set([...letters, ...sauce], { opacity: 0, scale: 0.2, y: 4, transformOrigin: '50% 100%' });
  gsap.set(foods, { opacity: 0, scale: 0, rotate: () => (Math.random() < 0.5 ? -90 : 90), top: '50%', left: '50%', bottom: 'auto', right: 'auto', xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' });

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    finishLaunch(true);
    const m = { p: 0 };
    gsap.to(m, { p: 150, duration: D.base, ease: 'power3.inOut', onUpdate: () => setMask(m.p), onComplete: () => launch.remove() });
  };

  const tl = gsap.timeline({ onComplete: open });
  tl.to(circles, { scale: 1, duration: 1.6, ease: E.inOut, stagger: 0.2 });
  tl.addLabel('logoStart', 1);
  tl.to(logo, { scale: 1, opacity: 1, duration: D.slow, ease: E.base }, 'logoStart');
  tl.to([hornL, hornR], { opacity: 1, rotate: 0, duration: 0.6, ease: E.base, stagger: 0.05 }, '<15%');
  tl.to(letters, { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.02, ease: E.base }, '<35%');
  tl.fromTo(letters[0], { rotate: -5 }, { rotate: 0, duration: 0.6, ease: E.base }, '<');
  tl.fromTo(letters.at(-1), { rotate: 5 }, { rotate: 0, duration: 0.6, ease: E.base }, '<');
  tl.to(sauce, { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.02, ease: E.base }, '<');
  tl.to(foods, { opacity: 1, scale: 1, rotate: 0, top: (i) => slots[i].top, left: (i) => slots[i].left, xPercent: 0, yPercent: 0, duration: D.slow, stagger: 0.08, ease: E.base }, '<');
  tl.addLabel('flyout', '+=1.0');
  tl.to(colorCircles, { opacity: 0, duration: 0.25, ease: 'power1.in' }, 'flyout');
  tl.to(logo, { y: -2000, scale: 5, duration: 1, ease: E.inOut }, 'flyout');
  tl.to(foods, { scale: 12, x: (i) => out[i].x, y: (i) => out[i].y, duration: 0.9, ease: E.inOut, stagger: 0.04 }, 'flyout+=0.03');
  tl.call(open, null, 'flyout+=0.21');
}

ScrollTrigger.refresh();
if (import.meta.env.DEV) window.gsap = gsap;
