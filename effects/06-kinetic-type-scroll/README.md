# 06 Kinetic type on scroll

**Live:** https://mohamedezz524.github.io/effects-lab/effects/06-kinetic-type-scroll/

**Inspired by:** [Choreographing Kinetic Typography on Scroll with GSAP](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) (Codrops, Nov 10, 2026). This is our own recreation, written from scratch; the tutorial was used as a technique reference only. No code, images, fonts or copy from it.

## What it does
Five pinned scenes, each scrubbed by scroll with its own palette:
1. **Scatter:** the letters of "Unfold" start scattered in 3D (position, depth, three rotations) and lock into place.
2. **Weight:** four Fraunces lines slide in opposite directions. Odd lines go thin to heavy, even lines heavy to thin, driven through the `wght`, `opsz` and `SOFT` axes.
3. **Elastic:** a sine wave stretches "Elastic" letter by letter. Scroll speed skews the word.
4. **Reveal:** a sentence rises word by word out of masks while a pink band sweeps through it.
5. **Stack:** "Make it move" drops in with a bounce, holds, then blows apart.

A small HUD shows the active scene and progress. Headings stay real text: SplitText puts the full string on `aria-label` and hides the letter spans.

**Touch:** same scenes, sizes tuned with `vw` / `svh`. **Reduced motion** (or `?calm` in the URL): no pins, no scrubbing, no smooth scroll. Text shows in its final layout.

## Stack
Vite, GSAP 3 (core, ScrollTrigger, SplitText with `mask`), Lenis. Fonts: Anton, Inter Variable, Fraunces Variable with all axes (OFL, self-hosted via Fontsource). Neither font has a width axis, so no `wdth` is used.

## Media
None. All type, no images.

## Porting to Shopify / Salla / Zid
- Pick one or two scenes per page, not all five. Each one is a self-contained function in `main.js` (`sceneScatter`, `sceneWeight` and so on) that needs only its section's markup.
- Put the words in section settings (`section.settings.heading` / Salla `twilight.json` text field / Zid Jinja setting). Split on the client; the server renders plain text.
- GSAP and SplitText are free. Load them once in the theme layout, and load Lenis only if the theme does not already smooth-scroll.
- The variable-axis scene needs the full-axis Fraunces files (upright and italic, about 120 KB each for Latin). Swap in the store's own variable font if it has a weight axis.
- Keep the `prefers-reduced-motion` branch: it is what store visitors with motion sensitivity will see.
