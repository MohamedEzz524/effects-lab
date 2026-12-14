# 04 Line-raster preloader + cell transition

**Live:** https://mohamedezz524.github.io/effects-lab/effects/04-preloader-blinds-transition/

Inspired by [Son Daven by The First The Last](https://sondaven.com/en). Our own code, brand (Vallmora), copy and media. Full study of the original: [docs/study/04-son-daven.md](../../docs/study/04-son-daven.md).

The folder keeps its old slug so links stay valid. The study showed the reference uses a vertical line raster and a grid of cells, not a Bayer dither and vertical blinds, so round 1's version was replaced.

## What it does
1. **Preloader:** a dark screen with a deer crossing snow, drawn live as vertical strokes. A warm-colour mask finds the deer in each frame and a smoothed centre keeps it framed. A counter and the full-width wordmark use the same strokes; the wordmark's strokes grow in from their centres while the counter runs.
2. **Reveal:** at 100% the labels leave, the dark layer fades out in 0.6s, and the wordmark flies from the bottom of the screen into the hero title slot (1.3s, the reference's in-out curve), turning from sand to dark as it lands. The photo settles from 1.1x and the hero copy rises.
3. **Page transition:** the nav switches between three hash routes. A 20 x 12 grid of sand cells (8 x 12 on phones) scales in on X as a diagonal wave from the bottom-right (0.4s per cell, 0.56s spread) over a black sheet that fades in over about 1s. After a 0.25s hold the cells scale out in the same order while the sheet fades over 0.78s. Back, forward and deep links work; focus moves to the new heading.
4. **Reduced motion:** a still frame of the deer, the wordmark drawn in full, a short fade, and route crossfades.

## Side-by-side check
Original (left) vs ours (right) at 1440x900. The left halves are screenshots of sondaven.com, shown for comparison only; their art, photos and wordmark belong to Son Daven. Their transition frame is the reveal half; ours is the cover half.

![Son Daven vs ours, preloader](compare/04-pair-preloader-1440.jpg)

![Son Daven vs ours, hero](compare/04-pair-hero-1440.jpg)

![Son Daven vs ours, cell transition](compare/04-pair-transition-1440.jpg)

## Differences still left
- Their wordmark is a drawn SVG with a ladder pattern inside the letters; ours is Inter 800 rasterised to strokes, so the letter shapes differ.
- Their clip is a pre-rendered sheep on black; ours keys a deer from snow at runtime, so the silhouette loses the legs where they meet snow.
- Their counter is a tiny bar glyph; ours draws the digits in strokes.
- Their site moves between real pages with Barba; ours swaps templates on hash routes, and the hold is a fixed 0.25s instead of a network wait.
- Display face: KTF Metro Roman there, Fraunces here.

## Stack
Vite, GSAP 3 (CustomEase, SplitText), Lenis, canvas 2D. Fonts: Inter and Fraunces (OFL, Fontsource).

## Media
Prepared with [tools/prep-04.sh](../../tools/prep-04.sh): heads 1920px wide (WebP q72), room cards 840px (WebP q78), deer clip 540x300 H.264 (287 KB) with a WebP poster.

| Use | Source | Author |
|---|---|---|
| Deer clip | [Pexels 20170979](https://www.pexels.com/video/20170979/) | Bogdan Krupin |
| Hero | [Unsplash blAamEUKKGA](https://unsplash.com/photos/blAamEUKKGA) | Rafael Peier |
| Rooms head | [Unsplash UoWlZ_jTi78](https://unsplash.com/photos/UoWlZ_jTi78) | Anton Borzenkov |
| About head | [Unsplash hmyVTVUxQek](https://unsplash.com/photos/hmyVTVUxQek) | Anastasia Petrova |
| Hayloft | [Unsplash 9sTuZHhYyMw](https://unsplash.com/photos/9sTuZHhYyMw) | Andrew Ridley |
| Stove Room | [Unsplash bQTVoJHrkO0](https://unsplash.com/photos/bQTVoJHrkO0) | Hans |
| Sauna Wing | [Unsplash nT8eHVXHw5o](https://unsplash.com/photos/nT8eHVXHw5o) | HUUM |
| North Gable | [Unsplash b-HIPPuBgeM](https://unsplash.com/photos/b-HIPPuBgeM) | Sam McNamara |

## How it works
- `raster.js`: `drawShaded` turns a value field into strokes whose width follows the value (the clip); `drawComb` draws solid strokes with a stable ragged end per column (text). `textField` rasterises a word into the stroke grid. `createClipField` keys and tracks the deer on a 90x50 copy, then samples a square window at 120x120.
- The wordmark sits on a fixed canvas during the preloader so it can fly; on landing the hero's own canvas takes over.
- One `hashchange` handler drives everything; a hash change during a transition is applied after it ends.

## Porting to Shopify / Salla / Zid
- **Transition:** stores are multi-page, so use Barba.js or the View Transitions API (`@view-transition { navigation: auto; }`). Keep the cells layer in the layout file (`theme.liquid`, Salla `master.twig`, Zid `layout.jinja`); run the cover on leave and the reveal on enter. With Barba, re-init cart and slider scripts in the `after` hook.
- **Preloader:** once per session (`sessionStorage`). Feed the store name to `textField`; swap the clip for a short brand video with a plain background and adjust the mask.
- **RTL:** start the wave from the bottom-left (`from: [ROWS - 1, 0]` style index) when `dir="rtl"`.
