import './style.css';
import { gsap, ScrollTrigger, labBar, initLenis } from '../../shared/lab.js';
import { buildScene, grainURL } from './scene.js';
import { createStarfield } from './portal.js';

labBar({
  title: '05 Layered scroll dive',
  credit: "Shopify Editions Winter '26",
  creditUrl: 'https://www.shopify.com/editions/winter2026',
});

const stage = document.querySelector('.stage');
buildScene(stage);
stage.querySelector('.grain').style.backgroundImage = `url(${grainURL()})`;
initLenis(); // returns null (native scroll) under reduced motion

// The static, stacked layout is the CSS default. Motion is opted into here,
// so reduced motion needs no undo logic: gsap.matchMedia reverts everything.
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const root = document.documentElement;
  root.classList.add('is-animated');

  const ring = stage.querySelector('.portal-ring');
  const field = createStarfield(stage.querySelector('.portal-canvas'), window.innerWidth < 700 ? 240 : 680);
  const portal = { r: 0 };
  const maxR = () => Math.hypot(stage.clientWidth, stage.clientHeight) / 2 + 24;
  const setR = () => {
    stage.style.setProperty('--r', portal.r.toFixed(1));
    field.state.active = portal.r > 0.5;
  };
  setR();

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.dive',
      start: 'top top',
      end: '+=320%',
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
      onLeave: () => field.stop(),
      onEnterBack: () => field.start(),
    },
  });

  // 1. Layers fly toward the camera: deeper (nearer) layers scale and travel more.
  stage.querySelectorAll('.layer').forEach((layer) => {
    const d = +layer.dataset.depth;
    const dx = +(layer.dataset.dx ?? 0);
    const dy = +(layer.dataset.dy ?? 0);
    tl.to(layer, { scale: 1 + d * 2.4, xPercent: dx * d * 28, yPercent: dy * d * 22, ease: 'power2.in', duration: 6 }, 0)
      .to(layer, { autoAlpha: 0, duration: 1.2, ease: 'power1.in' }, 4.6 + (1.2 - d) * 0.6);
  });

  // 2. Title card pushes past the viewer.
  tl.to('.scroll-cue', { autoAlpha: 0, duration: 0.6 }, 0)
    .to('.card', { scale: 1.35, duration: 3.5, ease: 'power1.in' }, 0)
    .to('.card', { scale: 3.2, autoAlpha: 0, duration: 1.8, ease: 'power2.in' }, 3.5);

  // 3. The portal opens from the centre until it fills the frame.
  tl.to(portal, { r: maxR, duration: 6, ease: 'power2.in', onUpdate: setR }, 1)
    .fromTo(ring, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 1)
    .to(ring, { autoAlpha: 0, duration: 1.2 }, 5.8);

  // 4. Dive: stars streak, then settle as the next section arrives.
  tl.to(field.state, { warp: 1, duration: 4, ease: 'power2.in' }, 3)
    .to(field.state, { warp: 0.12, duration: 2.5, ease: 'power2.out' }, 7)
    .fromTo('.dive-line', { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 1.4, ease: 'power3.out' }, 7.2)
    .to('.dive-line', { autoAlpha: 0, y: -40, duration: 1 }, 9.2);

  field.start();
  const onResize = () => field.resize();
  window.addEventListener('resize', onResize);

  // Content arrives in small staggered batches.
  gsap.set('.update, .updates-head > *', { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch('.update, .updates-head > *', {
    start: 'top 88%',
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });

  // Pointer parallax (mouse/trackpad only). It moves each layer's inner wrapper,
  // so it never fights the scroll tween on the outer one.
  let onMove = null;
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const movers = [...stage.querySelectorAll('.layer')].map((layer) => {
      const inner = layer.querySelector('.inner');
      return {
        d: +layer.dataset.depth,
        x: gsap.quickTo(inner, 'x', { duration: 1, ease: 'power3' }),
        y: gsap.quickTo(inner, 'y', { duration: 1, ease: 'power3' }),
      };
    });
    const cardInner = stage.querySelector('.card-wrap');
    gsap.set(cardInner, { transformPerspective: 900 });
    const rx = gsap.quickTo(cardInner, 'rotationX', { duration: 1, ease: 'power3' });
    const ry = gsap.quickTo(cardInner, 'rotationY', { duration: 1, ease: 'power3' });
    onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      movers.forEach((m) => { m.x(-nx * m.d * 60); m.y(-ny * m.d * 34); });
      ry(nx * 10);
      rx(-ny * 8);
    };
    window.addEventListener('pointermove', onMove);
  }

  return () => {
    field.stop();
    window.removeEventListener('resize', onResize);
    if (onMove) window.removeEventListener('pointermove', onMove);
    stage.style.removeProperty('--r');
    root.classList.remove('is-animated');
  };
});
