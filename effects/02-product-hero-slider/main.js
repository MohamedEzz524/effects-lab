import './style.css';
import { gsap, ScrollTrigger, labBar, initLenis, reducedMotion, isTouch } from '../../shared/lab.js';
import { SplitText } from 'gsap/SplitText';
import { products, bottleSVG, ingredientSVG, layoutFor } from './products.js';

gsap.registerPlugin(SplitText);

labBar({
  title: '02 Product hero slider',
  credit: 'Bucks Sauce',
  creditUrl: 'https://buckssauce.com/',
});

const RM = reducedMotion();
const TOUCH = isTouch();
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');

const hero = $('.hero');
const stage = $('.stage');
const disc = $('.disc');
const bottleBox = $('.bottle');
const back = $('.ings-back');
const front = $('.ings-front');
const bigword = $('.bigword');

let current = 0;
let changeTl = null;
const pointer = { x: 0, y: 0 }; // normalised -1..1, read by new ingredients
let live = []; // ingredient nodes on stage: { outer, inner, art, depth, xTo, yTo }

const lenis = initLenis();

// ---------- Palette: CSS variables tweened on :root ----------
function setPalette(p, duration = 0) {
  const vars = { '--bg': p.bg, '--disc': p.disc, '--glow': p.glow, '--sauce': p.sauce };
  if (!duration) gsap.set(root, vars);
  else gsap.to(root, { ...vars, duration, ease: 'power2.inOut' });
}

// ---------- Static UI ----------
const dots = $('.dots');
dots.innerHTML = products
  .map((p, i) => `<button type="button" role="tab" aria-label="${p.name}" data-i="${i}"><span></span></button>`)
  .join('');
$('.info-total').textContent = pad(products.length);

function setInfo(i) {
  const p = products[i];
  $('.info-idx').textContent = pad(i + 1);
  $('.info-name').textContent = p.name;
  $('.info-notes').textContent = p.notes;
  $('.buy-price').textContent = p.price;
  $('.heat').innerHTML =
    `<span class="lab-sr">Heat ${p.heat} of 5</span>` +
    Array.from({ length: 5 }, (_, k) => `<i class="${k < p.heat ? 'on' : ''}" aria-hidden="true"></i>`).join('');
  dots.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
}

// ---------- Bottle, big word, ingredients ----------
function makeBottle(i) {
  const el = document.createElement('div');
  el.className = 'bottle-item';
  el.innerHTML = bottleSVG(products[i], i);
  bottleBox.append(el);
  return el;
}

function makeWord(i) {
  const el = document.createElement('span');
  el.textContent = products[i].word;
  bigword.append(el);
  return el;
}

// Three nested layers per ingredient so tweens never fight over x/y:
// outer = pointer parallax, inner = burst in/out, art = idle bob.
function makeIngredients(i) {
  return layoutFor(i).map((ing) => {
    const outer = document.createElement('div');
    outer.className = 'ing';
    outer.style.cssText = `left:${ing.x}%;top:${ing.y}%;--s:${ing.s}`;
    outer.innerHTML = `<div class="ing-in"><div class="ing-art">${ingredientSVG(ing)}</div></div>`;
    (ing.front ? front : back).append(outer);
    const node = {
      outer, ing,
      inner: outer.firstElementChild,
      art: outer.firstElementChild.firstElementChild,
      depth: ing.depth,
    };
    if (!TOUCH && !RM) {
      node.xTo = gsap.quickTo(outer, 'x', { duration: 0.9, ease: 'power3' });
      node.yTo = gsap.quickTo(outer, 'y', { duration: 0.9, ease: 'power3' });
      node.xTo(pointer.x * 34 * node.depth);
      node.yTo(pointer.y * 26 * node.depth);
    }
    gsap.set(node.inner, { rotation: ing.r });
    return node;
  });
}

function bob(node) {
  if (RM) return;
  node.bob = gsap.to(node.art, {
    y: gsap.utils.random(-10, -4),
    rotation: gsap.utils.random(-7, 7),
    duration: gsap.utils.random(2.2, 3.4),
    ease: 'sine.inOut', yoyo: true, repeat: -1,
  });
}

function removeNodes(nodes) {
  nodes.forEach((n) => { n.bob?.kill(); n.outer.remove(); });
}

// Offset (px) from an ingredient's slot to the centre of the stage.
const toCentre = (ing) => ({
  x: ((50 - ing.x) / 100) * stage.offsetWidth,
  y: ((50 - ing.y) / 100) * stage.offsetHeight,
});

// ---------- The change ----------
function go(next, dir = next > current ? 1 : -1) {
  next = (next + products.length) % products.length;
  if (next === current) return;
  // A change mid-flight jumps to its end, so rapid clicks never stack up.
  if (changeTl) changeTl.progress(1);

  const p = products[next];
  const oldBottle = bottleBox.querySelector('.bottle-item');
  const oldWord = bigword.querySelector('span');
  const oldNodes = live;
  current = next;
  setInfo(next);

  const newBottle = makeBottle(next);
  const newWord = makeWord(next);
  live = makeIngredients(next);

  if (RM) {
    // Calm version: a short cross-fade, nothing flies.
    setPalette(p, 0.4);
    changeTl = gsap.timeline({ onComplete: () => { oldBottle?.remove(); oldWord?.remove(); removeNodes(oldNodes); } })
      .to([oldBottle, oldWord, ...oldNodes.map((n) => n.outer)], { autoAlpha: 0, duration: 0.3 }, 0)
      .from([newBottle, newWord, ...live.map((n) => n.outer)], { autoAlpha: 0, duration: 0.4 }, 0.1);
    return;
  }

  setPalette(p, 0.9);
  const tl = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete: () => {
      oldBottle?.remove(); oldWord?.remove(); removeNodes(oldNodes);
      changeTl = null;
    },
  });
  changeTl = tl;

  // Old ingredients fly outward and fade.
  oldNodes.forEach((n, k) => {
    n.bob?.kill();
    const c = toCentre(n.ing);
    tl.to(n.inner, {
      x: -c.x * 0.9, y: -c.y * 0.9, scale: 0.4, rotation: `+=${dir * 120}`, autoAlpha: 0,
      duration: 0.55, ease: 'power3.in',
    }, k * 0.02);
  });

  // Bottle: old one tips and slides out, new one swings in from the other side.
  if (oldBottle) {
    tl.to(oldBottle, { xPercent: -dir * 130, yPercent: 6, rotation: -dir * 26, autoAlpha: 0, duration: 0.7, ease: 'power3.in' }, 0);
  }
  tl.fromTo(newBottle,
    { xPercent: dir * 130, yPercent: -4, rotation: dir * 22, autoAlpha: 0 },
    { xPercent: 0, yPercent: 0, rotation: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out' }, 0.42);

  // Disc gives a small squash as the bottle lands.
  tl.fromTo(disc, { scale: 0.86 }, { scale: 1, duration: 1.3, ease: 'elastic.out(1, 0.55)' }, 0.38);

  // Big word: old rolls up and out of its mask, new rolls in.
  if (oldWord) tl.to(oldWord, { yPercent: -dir * 105, duration: 0.7, ease: 'power3.in' }, 0);
  tl.fromTo(newWord, { yPercent: dir * 105 }, { yPercent: 0, duration: 1.1, ease: 'expo.out' }, 0.5);

  // New ingredients burst out from behind the bottle to their slots.
  live.forEach((n, k) => {
    const c = toCentre(n.ing);
    tl.fromTo(n.inner,
      { x: c.x, y: c.y, scale: 0.15, rotation: n.ing.r - dir * 140, autoAlpha: 0 },
      {
        x: 0, y: 0, scale: 1, rotation: n.ing.r, autoAlpha: 1,
        duration: 1.3, ease: 'expo.out',
        onComplete: () => bob(n),
      }, 0.55 + k * 0.035);
  });

  // Info copy swap.
  tl.fromTo('.info-name, .info-notes, .heat, .buy', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05 }, 0.45);
}

// ---------- First paint ----------
setPalette(products[0]);
setInfo(0);
makeBottle(0);
makeWord(0);
live = makeIngredients(0);

function intro() {
  if (RM) { live.forEach(bob); return; }
  const tl = gsap.timeline({ delay: 0.15 });
  tl.from('.hero-title, .eyebrow', { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 })
    .from(disc, { scale: 0, duration: 1.2, ease: 'expo.out' }, 0.1)
    .from(bigword.querySelector('span'), { yPercent: 105, duration: 1.2, ease: 'expo.out' }, 0.2)
    .from('.bottle-item', { yPercent: 40, autoAlpha: 0, rotation: -8, duration: 1.3, ease: 'expo.out' }, 0.35)
    .from('.hero-bottom > *', { y: 20, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.6);
  live.forEach((n, k) => {
    const c = toCentre(n.ing);
    tl.from(n.inner, {
      x: c.x, y: c.y, scale: 0.15, rotation: n.ing.r - 140, autoAlpha: 0,
      duration: 1.4, ease: 'expo.out', onComplete: () => bob(n),
    }, 0.6 + k * 0.04);
  });
}

// ---------- Controls: arrows, dots, keys, swipe ----------
$('.prev').addEventListener('click', () => go(current - 1, -1));
$('.next').addEventListener('click', () => go(current + 1, 1));
dots.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) go(Number(b.dataset.i));
});
$('.buy').addEventListener('click', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select')) return;
  if (hero.getBoundingClientRect().bottom < 120) return; // only while the hero is on screen
  if (e.key === 'ArrowRight') go(current + 1, 1);
  if (e.key === 'ArrowLeft') go(current - 1, -1);
});

// Swipe / drag on the stage. touch-action: pan-y keeps vertical scroll native.
let drag = null;
hero.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a')) return;
  drag = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  drag = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    dx < 0 ? go(current + 1, 1) : go(current - 1, -1);
  }
});
window.addEventListener('pointercancel', () => (drag = null));

// ---------- Pointer parallax (desktop only) ----------
if (!TOUCH && !RM) {
  const bx = gsap.quickTo(bottleBox, 'x', { duration: 1, ease: 'power3' });
  const br = gsap.quickTo(bottleBox, 'rotation', { duration: 1, ease: 'power3' });
  const dx = gsap.quickTo(disc, 'x', { duration: 1.2, ease: 'power3' });
  const dy = gsap.quickTo(disc, 'y', { duration: 1.2, ease: 'power3' });
  const wx = gsap.quickTo(bigword, 'x', { duration: 1.4, ease: 'power3' });
  hero.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / innerHeight - 0.5) * 2;
    bx(pointer.x * -10); br(pointer.x * 2.5);
    dx(pointer.x * 12); dy(pointer.y * 10);
    wx(pointer.x * -28);
    live.forEach((n) => { n.xTo?.(pointer.x * 34 * n.depth); n.yTo?.(pointer.y * 26 * n.depth); });
  });
}

// ---------- Marquee: infinite, pauses on hover, follows scroll direction ----------
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z"/></svg>';
const msgs = ['Free shipping over $40', 'Berry Smoke is back', 'Cooked in batches of 200', 'Heat scale 1 to 5', 'No gums, no fillers'];
const group = `<div class="marquee-group">${[...msgs, ...msgs].map((m) => `<span>${m}</span>${STAR}`).join('')}</div>`;
const track = $('.marquee-track');
track.innerHTML = group + group.replace('class="marquee-group"', 'class="marquee-group" aria-hidden="true"');

if (!RM) {
  const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
  loop.totalTime(loop.duration() * 500); // headroom so it can also run backwards
  let dir = 1;
  let hovering = false;
  const marquee = $('.marquee');
  marquee.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering = true;
    gsap.to(loop, { timeScale: 0, duration: 0.5, ease: 'power2.out', overwrite: true });
  });
  marquee.addEventListener('pointerleave', () => {
    hovering = false;
    gsap.to(loop, { timeScale: dir, duration: 0.6, ease: 'power2.in', overwrite: true });
  });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate(self) {
      if (hovering) return;
      dir = self.direction;
      const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 700, 4);
      gsap.to(loop, {
        timeScale: dir * boost, duration: 0.2, overwrite: true,
        onComplete: () => gsap.to(loop, { timeScale: dir, duration: 0.9, ease: 'power2.out' }),
      });
    },
  });
}

// ---------- Lineup cards ----------
const list = $('.lineup-grid');
list.innerHTML = products
  .map((p, i) => `
  <li class="card" style="--c:${p.disc};--b:${p.bg}">
    <button type="button" data-i="${i}" aria-label="Show ${p.name} in the hero">
      <span class="card-media"><span class="card-disc"></span><span class="card-bottle">${bottleSVG(p, i)}</span></span>
      <span class="card-info"><span>${p.name}</span><span>${p.price}</span></span>
      <span class="card-notes">${p.notes}</span>
    </button>
  </li>`)
  .join('');
list.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = Number(b.dataset.i);
  const show = () => go(i);
  if (lenis) lenis.scrollTo(0, { duration: 1.2, onComplete: show });
  else { window.scrollTo(0, 0); show(); }
});

// ---------- Scattered words that settle on scroll ----------
function scatter() {
  const el = $('.scatter');
  const split = SplitText.create(el, { type: 'words', wordsClass: 'w' });
  const tail = [...el.querySelectorAll('.tail .w')];
  const head = split.words.filter((w) => !tail.includes(w));
  if (RM) return; // reduced motion: words simply sit in place

  // Seeded-ish spread so every load looks composed, not chaotic.
  const spread = [
    { x: -0.22, y: -0.5, r: -28 }, { x: 0.18, y: 0.7, r: 22 },
    { x: -0.12, y: 1.1, r: -14 }, { x: 0.26, y: -0.3, r: 34 },
  ];
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.manifesto', start: 'top 80%', end: 'center 45%', scrub: 1,
      invalidateOnRefresh: true,
    },
  });
  tl.fromTo(head, { opacity: 0.18 }, { opacity: 1, stagger: 0.04, ease: 'none', duration: 0.6 }, 0);
  tail.forEach((w, k) => {
    const s = spread[k % spread.length];
    tl.fromTo(w,
      { x: () => s.x * innerWidth, y: () => s.y * innerHeight * 0.35, rotation: s.r, scale: 1.25 },
      { x: 0, y: 0, rotation: 0, scale: 1, ease: 'power3.out', duration: 1 }, 0.1 + k * 0.06);
  });
}

// Fonts first: SplitText and ScrollTrigger must measure the real glyphs.
document.fonts.ready.then(() => {
  intro();
  scatter();
  ScrollTrigger.refresh();
});
