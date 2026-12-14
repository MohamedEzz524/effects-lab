import './style.css';
import { SplitText } from 'gsap/SplitText';
import { gsap, ScrollTrigger, labBar, initLenis, reducedMotion } from '../../shared/lab.js';

gsap.registerPlugin(SplitText);

labBar({
  title: '06 Kinetic type on scroll',
  credit: 'Codrops',
  creditUrl: 'https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/',
});

// Calm version for reduced motion. `?calm` forces it, so it can be checked without OS settings.
const calm = reducedMotion() || new URLSearchParams(location.search).has('calm');
if (calm) {
  document.documentElement.classList.add('calm');
} else {
  init();
}

/** Small seeded random, so the "random" scatter looks the same on every visit. */
function seeded(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (min, max) => min + next() * (max - min);
}

async function init() {
  initLenis();
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Split only after the display fonts are in, or letter boxes get measured on fallback fonts.
  await Promise.all([
    document.fonts.load('400 100px Anton'),
    document.fonts.load('400 100px "Fraunces Variable"'),
    document.fonts.load('600 100px "Inter Variable"'),
  ]).catch(() => {});
  await document.fonts.ready;

  const hud = setupHud();
  // Shared ScrollTrigger settings: pin the scene for `length` of extra scroll and report to the HUD.
  const pinned = (sel, length, scrub = true) => ({
    trigger: sel,
    start: 'top top',
    end: `+=${length}%`,
    pin: true,
    scrub,
    onToggle: (self) => self.isActive && hud.label(sel),
    onUpdate: (self) => hud.progress(self.progress),
  });

  sceneScatter(pinned);
  sceneWeight(pinned);
  sceneElastic(pinned);
  sceneReveal(pinned);
  sceneStack(pinned);

  ScrollTrigger.create({
    trigger: '.intro', start: 'top top', end: 'bottom top',
    onToggle: (self) => self.isActive && hud.label('.intro'),
    onUpdate: (self) => hud.progress(self.progress),
  });
  ScrollTrigger.refresh();
}

/* 01: letters start scattered in 3D space and lock into place. */
function sceneScatter(pinned) {
  const r = seeded(11);
  // aria: 'auto' (default) puts the full word on the heading's aria-label and hides the letter spans.
  const split = SplitText.create('.s1-word', { type: 'chars', charsClass: 'c' });
  gsap.set(split.chars, { transformPerspective: 900 });

  gsap.timeline({ scrollTrigger: pinned('.s1', 170, 0.8) })
    .from(split.chars, {
      xPercent: () => r(-420, 420),
      yPercent: () => r(-260, 260),
      z: () => r(-900, 300),
      rotationX: () => r(-220, 220),
      rotationY: () => r(-220, 220),
      rotationZ: () => r(-90, 90),
      opacity: 0.12, // faint, so the scattered state already reads as a composition
      duration: 1,
      ease: 'power3.out',
      stagger: { each: 0.07, from: 'random' },
    })
    .from('.s1 .note', { y: 24, opacity: 0, duration: 0.3, ease: 'power2.out' }, '-=0.25')
    .to({}, { duration: 0.35 }); // short hold on the locked word before the pin releases
}

/* 02: lines slide in opposite directions while Fraunces' wght / opsz / SOFT axes travel. */
function sceneWeight(pinned) {
  const lines = gsap.utils.toArray('.s2-line');
  const tl = gsap.timeline({ scrollTrigger: pinned('.s2', 190) });
  lines.forEach((line, i) => {
    const dir = i % 2 ? -1 : 1;
    const thinToHeavy = i % 2 === 0; // odd lines do the reverse, so the block keeps its balance
    tl.fromTo(
      line,
      {
        xPercent: 42 * dir,
        '--wght': thinToHeavy ? 100 : 900,
        '--opsz': thinToHeavy ? 9 : 144,
        '--soft': thinToHeavy ? 0 : 100,
      },
      {
        xPercent: 0,
        '--wght': thinToHeavy ? 900 : 120,
        '--opsz': thinToHeavy ? 144 : 9,
        '--soft': thinToHeavy ? 100 : 0,
        duration: 1,
        ease: 'power1.inOut',
      },
      i * 0.07,
    );
  });
}

/* 03: each letter stretches in a travelling sine wave; scroll speed leans the word. */
function sceneElastic(pinned) {
  const word = document.querySelector('.s3-word');
  const split = SplitText.create(word, { type: 'chars', charsClass: 'c' });
  const setY = split.chars.map((c) => gsap.quickSetter(c, 'scaleY'));
  const lean = gsap.quickTo(word, 'skewX', { duration: 0.6, ease: 'power3' });
  const n = split.chars.length;

  const wave = (p) => {
    const env = Math.sin(p * Math.PI); // 0 at both ends, so the word enters and leaves at rest
    for (let i = 0; i < n; i++) {
      const phase = p * Math.PI * 5 - i * 0.62;
      setY[i](1 + env * 1.45 * (0.5 + 0.5 * Math.sin(phase)));
    }
  };
  wave(0);

  const st = pinned('.s3', 220);
  ScrollTrigger.create({
    ...st,
    onUpdate(self) {
      st.onUpdate(self);
      wave(self.progress);
      lean(gsap.utils.clamp(-14, 14, self.getVelocity() / -220));
    },
    onToggle(self) {
      st.onToggle(self);
      if (!self.isActive) lean(0);
    },
  });
}

/* 04: words rise out of masks; a pink colour band sweeps through behind the reveal. */
function sceneReveal(pinned) {
  const split = SplitText.create('.s4-text', { type: 'words', wordsClass: 'w', mask: 'words' });
  const plain = split.words.filter((w) => !w.closest('em'));
  const fg = getComputedStyle(document.querySelector('.s4')).getPropertyValue('--fg').trim();
  const ac = getComputedStyle(document.querySelector('.s4')).getPropertyValue('--ac').trim();

  gsap.timeline({ scrollTrigger: pinned('.s4', 170) })
    .from(split.words, {
      yPercent: 110, rotate: 5, transformOrigin: '0% 100%',
      duration: 0.5, ease: 'power3.out', stagger: 0.06,
    }, 0)
    .fromTo(plain, { color: ac }, { color: fg, duration: 0.45, ease: 'none', stagger: 0.06 * (split.words.length / plain.length) }, 0.3)
    .to({}, { duration: 0.25 });
}

/* 05: letters drop and stack with a bounce, hold, then blow apart. */
function sceneStack(pinned) {
  const r = seeded(5);
  const split = SplitText.create('.s5-word', { type: 'chars', charsClass: 'c' });

  gsap.timeline({ scrollTrigger: pinned('.s5', 260) })
    .from(split.chars, {
      yPercent: () => r(-900, -600),
      rotation: () => r(-50, 50),
      duration: 1,
      ease: 'bounce.out',
      stagger: { each: 0.08, from: 'random' },
    })
    .to({}, { duration: 0.5 })
    .to(split.chars, {
      xPercent: () => r(-700, 700),
      yPercent: () => r(-450, 450),
      rotation: () => r(-240, 240),
      scale: () => r(0.4, 2.2),
      opacity: 0,
      duration: 1,
      ease: 'power2.in',
      stagger: { each: 0.015, from: 'center' },
    })
    .from('.s5-end', { y: 30, opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.35');
}

/* Bottom-right label + bar showing the active scene and how far through it you are. */
function setupHud() {
  const label = document.querySelector('.hud-label');
  const bar = document.querySelector('.hud-bar i');
  const scenes = gsap.utils.toArray('.scene');
  const setBar = gsap.quickSetter(bar, 'scaleX');
  return {
    label(sel) {
      const el = document.querySelector(sel);
      const i = scenes.indexOf(el);
      label.textContent = `${String(i).padStart(2, '0')} ${el.dataset.name}`;
    },
    progress: (p) => setBar(p),
  };
}
