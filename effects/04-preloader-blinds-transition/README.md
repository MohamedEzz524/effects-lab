# 04 Dither preloader + blinds transition

**Live:** https://mohamedezz524.github.io/effects-lab/effects/04-preloader-blinds-transition/

**Inspired by:** [Son Daven by The First The Last](https://sondaven.com/en) (Awwwards Site of the Day, Jun 5, 2026; listed under Sites of the Month). This is our own recreation of the effect, written from scratch. No code, images, fonts, logos or copy from the original.

## What it does
1. **Preloader:** a dark bark-brown screen. Our ibex mascot and the brand word "VALLMORA" render through an 8x8 Bayer ordered dither in canvas 2D. The dots fill in as the counter runs 0 to 100. The counter follows real loading (`document.fonts.ready` plus an explicit Anton load, capped at 4 s) with a 2.6 s minimum, and holds at 90% until the fonts land.
2. **Reveal:** the dither dissolves, and 26 vertical bars (16 on phones) roll up in a staggered wave onto the hero: a drawn dusk landscape with the title tucked between the back and front ridges.
3. **Page transition:** the nav switches between three hash routes (`#/`, `#/rooms`, `#/about`). The same blinds close, `<main>` swaps to the next `<template>`, and the blinds open with the page entrance. Back/forward and deep links work, scroll resets, the title updates, and focus moves to the new heading.
4. **Reduced motion:** the dither appears finished with no animation, the preloader fades out, and routes crossfade in 0.5 s. No blinds, no mist drift.

## Stack
Vite, GSAP 3 (core), Lenis, canvas 2D. Fonts: Anton, Inter and Fraunces (OFL, self-hosted via Fontsource). The monospace line uses the system mono stack.

## Media
None. The mascot is drawn with canvas paths in `dither.js`, the landscapes are procedural SVG from `landscape.js`. The brand "Vallmora" and all copy are made up.

## How it works
- `dither.js`: the mascot is painted once in grays to an offscreen 150x150 canvas and its brightness is cached. Each frame compares `brightness x progress` with the Bayer threshold and writes a 1-bit `ImageData`. The visible canvas is scaled with `image-rendering: pixelated`. No `getImageData` per frame.
- Blinds are flex `<span>`s with a 1 px overlap so no seams show between scaled bars.
- One `hashchange` handler drives everything. A hash change during a transition is queued and applied after the blinds open.

## Porting to Shopify / Salla / Zid
- **Page transitions:** a real store is multi-page, so the hash router here stands in for **Barba.js** (intercepts links, fetches the next page, swaps the container) or the native **View Transitions API** (`@view-transition { navigation: auto; }` plus a `::view-transition-old/new` animation for cross-document navigation). Keep the blinds markup in the layout (`theme.liquid`, Salla `master.twig`, Zid `layout.jinja`) and run `closeBlinds()` on leave and `openBlinds()` on enter. With Barba, re-init theme scripts (cart, sliders) in the `after` hook.
- **Preloader:** run it once per session (`sessionStorage`). Swap the mascot for the store logo drawn to the offscreen canvas (an `<img>` of the logo SVG via `drawImage` works) and the word for the shop name.
- **Hero:** replace the SVG landscape with the section's image setting (width = display width x 1.2, WebP), and keep the title between two layers only if the merchant supplies a cut-out foreground PNG/WebP.
- RTL: the blinds wave runs `from: 'start'`; use `from: 'end'` when `dir="rtl"` so it follows reading direction.
