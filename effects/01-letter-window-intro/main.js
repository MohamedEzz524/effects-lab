import './style.css';
import { gsap, ScrollTrigger, labBar, initLenis, reducedMotion, isTouch } from '../../shared/lab.js';
import { products, productSVG } from './products.js';

labBar({
  title: '01 Letter-window intro + product hover',
  credit: 'Outfit by ++hellohello',
  creditUrl: 'https://outfit.hellohello.is/',
});

// ---------- Build the grid ----------
const grid = document.querySelector('.grid');
const items = [...products, ...products.map((p) => ({ ...p, name: p.name + ' II' }))];
grid.innerHTML = items
  .map(
    (p) => `
  <li class="card">
    <a href="#" aria-label="${p.name}, ${p.price}">
      <div class="card-media">
        <div class="card-front">${productSVG(p)}</div>
        <div class="card-alt">${productSVG(p, true)}</div>
      </div>
      <div class="card-info"><span>${p.name}</span><span>${p.price}</span></div>
      <div class="card-tag">Apparel</div>
    </a>
  </li>`,
  )
  .join('');
grid.addEventListener('click', (e) => e.target.closest('a') && e.preventDefault());

initLenis();

// ---------- Cursor bubble (pointer devices) ----------
const bubble = document.querySelector('.bubble');
if (!isTouch()) {
  const xTo = gsap.quickTo(bubble, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(bubble, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
  grid.querySelectorAll('.card a').forEach((a) => {
    a.addEventListener('pointerenter', () => gsap.to(bubble, { scale: 1, duration: 0.4, ease: 'back.out(2)' }));
    a.addEventListener('pointerleave', () => gsap.to(bubble, { scale: 0, duration: 0.3, ease: 'power2.in' }));
  });
} else {
  // Touch: show the alt view while a card crosses the middle of the screen.
  grid.querySelectorAll('.card').forEach((card) => {
    ScrollTrigger.create({
      trigger: card, start: 'top 55%', end: 'bottom 45%',
      toggleClass: { targets: card, className: 'is-active' },
    });
  });
}

// ---------- Intro ----------
const intro = document.querySelector('.intro');
const markLetters = document.querySelectorAll('.mark span, .mark sup');

function revealPage() {
  gsap.from(markLetters, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.06 });
  gsap.from('.hero-meta p, .card', { y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.05, delay: 0.25 });
}

if (reducedMotion()) {
  intro.remove();
} else {
  playIntro();
}

function playIntro() {
  document.documentElement.style.overflow = 'hidden';
  const frames = intro.querySelector('.intro-frames');
  const pool = products.flatMap((p) => [productSVG(p), productSVG(p, true)]);
  frames.innerHTML = pool.map((s) => `<div class="f">${s}</div>`).join('');
  const nodes = [...frames.children];
  nodes.forEach((n) => (n.style.visibility = 'hidden'));

  const count = intro.querySelector('.intro-count');
  const state = { i: 0, pct: 0 };
  const flicks = pool.length * 2; // two passes through the pool
  let last = -1;

  const tl = gsap.timeline({
    onComplete: () => {
      document.documentElement.style.overflow = '';
      intro.remove();
      ScrollTrigger.refresh();
    },
  });

  tl.from('.intro-l, .intro-window', { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.05 })
    .to(state, {
      i: flicks - 1, pct: 100, duration: 1.8, ease: 'power1.inOut',
      onUpdate() {
        const k = Math.round(state.i) % nodes.length;
        if (k !== last) {
          if (last > -1) nodes[last].style.visibility = 'hidden';
          nodes[k].style.visibility = 'visible';
          last = k;
        }
        count.textContent = Math.round(state.pct);
      },
    })
    .add(() => zoomOut(tl), '+=0.15');
}

// The window grows into a full-screen frame, then lifts away to show the page.
function zoomOut(parent) {
  const win = intro.querySelector('.intro-window');
  const r = win.getBoundingClientRect();
  const zoom = document.createElement('div');
  zoom.className = 'intro-zoom';
  zoom.innerHTML = win.querySelector('.f[style*="visible"]')?.innerHTML ?? '';
  Object.assign(zoom.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: getComputedStyle(win).borderRadius });
  document.body.append(zoom);
  zoom.querySelector('svg')?.setAttribute('preserveAspectRatio', 'xMidYMid slice');

  parent.pause();
  gsap.timeline({ onComplete: () => { zoom.remove(); parent.resume(); } })
    .to('.intro-l, .intro-count', { yPercent: -120, autoAlpha: 0, duration: 0.6, ease: 'power3.in', stagger: 0.03 }, 0)
    .set(win, { autoAlpha: 0 }, 0)
    .to(zoom, { left: 0, top: 0, width: innerWidth, height: innerHeight, borderRadius: 0, duration: 1, ease: 'expo.inOut' }, 0.15)
    .set(intro, { autoAlpha: 0 })
    .add(revealPage)
    .to(zoom, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '<');
}
