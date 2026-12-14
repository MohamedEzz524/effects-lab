import '../../shared/lab.css';
import './style.css';
import { gsap, ScrollTrigger, initLenis, labBar, reducedMotion, isTouch } from '../../shared/lab.js';
import { SplitText } from 'gsap/SplitText';
import { products, rows } from './products.js';

gsap.registerPlugin(SplitText);
labBar({ title: '01 Photo-stack preloader + product grid', credit: 'Outfit by ++hellohello', creditUrl: 'https://outfit.hellohello.is/' });

const RM = reducedMotion();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WORD = 'THREAD';

/* ---------- Wordmarks: each letter sits in its own overflow window ---------- */
function buildMark(el) {
  el.innerHTML = WORD.split('').map((c) => `<span class="ch"><span>${c}</span></span>`).join('');
  return $$('.ch > span', el);
}
const loaderLetters = buildMark($('[data-loader-mark]'));
const heroLetters = buildMark($('[data-hero-mark]'));

// Scale a mark's font so its letters fill the box width.
function fit(el, width) {
  el.style.fontSize = '100px';
  const w = el.scrollWidth || 1;
  el.style.fontSize = `${(100 * width) / w}px`;
}
function fitAll() {
  const hero = $('[data-hero-mark]');
  fit(hero, hero.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(hero.parentElement).paddingLeft));
  const lm = $('[data-loader-mark]'); // gone once the preloader is removed
  if (lm) fit(lm, lm.parentElement.clientWidth);
}

/* ---------- Cards ---------- */
// Slot width x 1.2 (hub media rule): first row 50vw / 25vw from 1024; editorial rows 50vw / span/16 from 768.
const sizes = (span) => (span
  ? `(min-width: 768px) ${Math.round((span / 16) * 120)}vw, 60vw`
  : '(min-width: 1024px) 30vw, 60vw');
const card = (p, span, col) => `
  <a class="card" href="#" ${span ? `style="--span:${span};--col:${col}"` : ''} data-card>
    <div class="card-media" data-inview>
      <img class="card-main" src="${p.a}" srcset="${p.sm} 400w, ${p.a} 800w" sizes="${sizes(span)}" alt="${p.name}" loading="lazy" width="800" height="1068" />
      <img class="card-alt" src="${p.b}" srcset="${p.bsm} 400w, ${p.b} 800w" sizes="${sizes(span)}" alt="" loading="lazy" width="800" height="1068" />
      <span class="card-cover"></span>
    </div>
    <div class="card-info">
      <p class="card-title">${p.name}</p><p class="card-price">${p.price}</p>
      <p class="card-cat">${p.cat}</p>
    </div>
  </a>`;
$('[data-first]').innerHTML = products.slice(0, 4).map((p) => card(p)).join('');
let k = 4;
$('[data-rows]').innerHTML = rows.map((spans) =>
  `<div class="row">${spans.map(([c, s]) => card(products[k++ % products.length], s, c)).join("")}</div>`).join("");

/* Image reveal: grey cover slides off right while the photo settles from scale 1.4, x -50% */
function reveal(media) {
  const img = $('.card-main', media);
  const cover = $('.card-cover', media);
  gsap.timeline({ defaults: { duration: 0.8, ease: 'expo.out' } })
    .set(media, { opacity: 1 })
    .fromTo(cover, { xPercent: 0 }, { xPercent: 100 }, 0)
    .fromTo(img, { scale: 1.4, xPercent: -50 }, { scale: 1, xPercent: 0 }, 0)
    .timeScale(0.85);
}
let revealOn = false;
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting || !revealOn) continue;
    io.unobserve(e.target);
    reveal(e.target);
  }
}, { threshold: 0.15 });

/* ---------- Cursor: dot follows with expo.out .8s; grows over a card ---------- */
if (!RM && !isTouch() && window.innerWidth > 768) {
  const cur = $('.cursor');
  const qx = gsap.quickTo(cur, 'x', { duration: 0.8, ease: 'expo.out' });
  const qy = gsap.quickTo(cur, 'y', { duration: 0.8, ease: 'expo.out' });
  gsap.set(cur, { x: -50, y: -50 });
  window.addEventListener('pointermove', (e) => { qx(e.clientX); qy(e.clientY); });
  document.addEventListener('pointerover', (e) => cur.classList.toggle('is-view', !!e.target.closest('[data-card]')));
}

/* ---------- Hero intro ---------- */
function heroIntro() {
  const tl = gsap.timeline();
  tl.fromTo(heroLetters, { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'power4.out', stagger: { each: 0.06, from: 'random' } }, 0);
  tl.fromTo('[data-rule]', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'expo.out' }, 0.28);
  tl.fromTo('[data-meta]', { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out', stagger: 0.2 }, 0.2);
  const split = SplitText.create('[data-copy]', { type: 'lines', mask: 'lines', linesClass: 'line' });
  tl.fromTo(split.lines, { yPercent: 100 }, { yPercent: 0, duration: 1.8, ease: 'expo.out', stagger: 0.15 }, 0.3);
  const first = $$('[data-first] [data-card]');
  tl.fromTo(first, { opacity: 0, y: (i, el) => el.offsetHeight * 0.75 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 0.6);
  tl.call(() => {
    revealOn = true;
    $$('[data-inview]').forEach((m) => io.observe(m));
  }, null, 0.6);
}

/* ---------- Preloader ---------- */
const lenis = initLenis();

function start() {
  fitAll();
  window.addEventListener('resize', fitAll);
  if (RM) {
    $('.loader').remove();
    document.body.classList.remove('is-loading');
    $$('[data-inview]').forEach((m) => { m.style.opacity = 1; });
    return;
  }
  lenis?.stop();
  const stack = $('.loader-stack');
  stack.innerHTML = products.slice(0, 6).map((p) => `<div class="loader-card"><img src="${p.sm}" alt="" /></div>`).join('');
  const cards = $$('.loader-card', stack);
  const count = $('[data-count]');
  const rand = () => gsap.utils.random(-20, 20);
  gsap.set(loaderLetters, { yPercent: 110 });
  gsap.set(heroLetters, { yPercent: 110 });
  gsap.set(['[data-meta]', '[data-first] [data-card]'], { opacity: 0 });
  gsap.set('[data-rule]', { scaleX: 0 });
  gsap.set(cards, { scale: 0 });

  const tl = gsap.timeline({ defaults: { duration: 0.6, ease: 'power3.out' } });
  const n = { v: 0 };
  let exited = false;
  tl.to(n, {
    v: 100, duration: 3, ease: 'circ.inOut',
    onUpdate() {
      count.textContent = String(Math.round(n.v)).padStart(3, '0');
      if (!exited && n.v >= 90) { exited = true; exit(); }
    },
  }, 0.4);
  tl.to(cards, { scale: 1, rotation: rand, stagger: 0.2 }, 0.4);
  tl.to(loaderLetters, { yPercent: 0, stagger: { each: 0.2, from: 'random' } }, 0.4);

  function exit() {
    const out = gsap.timeline();
    out.to(count, { yPercent: -100, opacity: 0, duration: 1, ease: 'circ.inOut' }, 0);
    out.to(loaderLetters, { yPercent: -120, duration: 1.2, ease: 'expo.inOut', stagger: { each: 0.08, from: 'random' } }, 0);
    out.to(cards, { scale: 0, rotation: rand, duration: 0.6, ease: 'expo.inOut', stagger: { each: 0.1, from: 'end' } }, 0);
    out.to('.loader', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.4, ease: 'power2.inOut' }, '30%');
    out.call(heroIntro, null, '<0.35');
    out.call(() => {
      $('.loader').remove();
      document.body.classList.remove('is-loading');
      lenis?.start();
      ScrollTrigger.refresh();
    }, null, '+=0.8');
  }
}

window.scrollTo(0, 0);
Promise.all([document.fonts.load('800 100px "Inter Tight Variable"'), document.fonts.ready]).then(start, start);
if (import.meta.env.DEV) window.gsap = gsap;
