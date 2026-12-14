import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isTouch = () => window.matchMedia('(hover: none)').matches;

/** Lenis smooth scroll wired to GSAP's ticker. Skipped for reduced motion. */
export function initLenis(options = {}) {
  if (reducedMotion()) return null;
  const lenis = new Lenis({ lerp: 0.1, ...options });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/**
 * Adds the small top bar: back to the lab index, effect name, credit link.
 * @param {{title: string, credit: string, creditUrl: string}} info
 */
export function labBar({ title, credit, creditUrl }) {
  const bar = document.createElement('nav');
  bar.className = 'lab-bar';
  bar.setAttribute('aria-label', 'Effects Lab');
  bar.innerHTML = `
    <a href="../../">&larr; Effects Lab</a>
    <span class="lab-title">${title}</span>
    <a href="${creditUrl}" target="_blank" rel="noopener">Inspired by ${credit} &nearr;</a>`;
  document.body.prepend(bar);
}

export { gsap, ScrollTrigger };
