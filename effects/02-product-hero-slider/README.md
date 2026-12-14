# 02 Product hero slider

Inspired by [Bucks Sauce](https://buckssauce.com/). Our own code, brand (Ruffo Sauce Co.), wordmark, label and copy. Full study of the original: [docs/study/02-bucks-sauce.md](../../docs/study/02-bucks-sauce.md).

## What it does
- **Launch intro** on every hard load: gold, orange, red and dark circles burst from the centre (scale 0 to 1, 1.6s power2.inOut, stagger .2). The logo pops in at 1s, flames rotate in from ±25deg, letters rise with stagger .02, and four ingredients fly from the centre to the corners. After a 1s hold the logo flies up (y -2000, scale 5), the food scales to 12 and flies outward, and a radial mask hole opens (0 to 150%, .5s power3.inOut).
- **Hero intro**: title chars from y 60, scaleX .8, scaleY .5 (.48s back.out 1.7, stagger .028); disc scales in with back.out 1.2; bottle from scale .25, rotate -5 to rotate 5; fruits pop in from random order; arrows back.out 2.5. Then the disc breathes (scale .9, 2s yoyo).
- **Product change**: arrows shrink; the old bottle swings out (xPercent 100·dir, rotate 15·dir, scale .25, .9s power2.out); the disc dips to .5 with back.in and returns with back.out 2 while its colour tweens; fruits swap with stagger .12; the number and name roll by yPercent.
- **Floating ingredients**: sine float (3 to 5s, up to ±25% and ±5deg), scroll parallax (yPercent -50·speed) and a mouse push of up to 80px with (1 - d/1000)² falloff through `gsap.quickTo` (1.8s power1.out).
- **Big copy**: words tumble in from y 100, scaleX .5, scaleY 1.5, random rotation ±30deg (1.25s custom overshoot curve, stagger .035).
- **Banner marquee** at about 45px/s.
- Arrow keys, arrow buttons and touch swipe change the sauce. Reduced motion skips the launch and all tweens.

## Side-by-side check
Original (left) vs ours (right), hero at rest, 1440x900, both pages loaded fresh and left to settle. The left half is a screenshot of buckssauce.com, shown here for comparison only; its photos and logos belong to Bucks Sauce.

![Bucks Sauce vs our rebuild, hero at 1440](compare/02-pair-hero-1440.jpg)

What the pair showed and what we changed:
- Their arrows are circles. Ours were rounded squares; now circles.
- Their headline runs three lines at 1440 and the stage starts lower. Ours runs two lines with a shorter headline, so the stage sits about 80px higher.
- Header, marquee, dashed rules, product number, name and disc placement match.

## Differences still left
- The display face is Anton, not their custom condensed caps, so the title runs a little wider.
- Their bottle and fruit renders are studio 3D-style images. Ours are photo cutouts, so some edges are softer and a faint shadow remains under the peach and peppers.
- Our label is a flat SVG laid over a blank amber bottle. It doesn't wrap around the glass.
- We skipped the card stack section below the big copy (scope: launch, slider, floating ingredients, big copy).
- The big-copy trigger on their page was not confirmed; ours fires once at 25% in view.
- Their mobile layout was measured by class rules, not by a live 390 recording.

## Media
Photos from Unsplash (Unsplash License), cut out with our own [tools/cutout.mjs](../../tools/cutout.mjs), WebP q80 at 420px on the long side (bottle 820px).

| File | Photo | Photographer |
|---|---|---|
| bottle | [hhxjE6qjKq0](https://unsplash.com/photos/hhxjE6qjKq0) | Jan Gunnar Nygård |
| peach | [rqABly7c9j0](https://unsplash.com/photos/rqABly7c9j0) | charlesdeluvio |
| peach-half | [sAjOJNx9XX4](https://unsplash.com/photos/sAjOJNx9XX4) | Collab Media |
| pineapple | [q5uIJgFapEI](https://unsplash.com/photos/q5uIJgFapEI) | Irene Kredenets |
| peppers | [LTiSeCFK9Ig](https://unsplash.com/photos/LTiSeCFK9Ig) | Peter Schad |
| chilis | [hWoGHRo0ZcU](https://unsplash.com/photos/hWoGHRo0ZcU) | Vu Nghi Thai |
| cherries, cherry | [JLFk320AT3U](https://unsplash.com/photos/JLFk320AT3U), [ZMxHvB9J7YU](https://unsplash.com/photos/ZMxHvB9J7YU) | Bermix Studio |

Fonts: Anton and Inter Tight (Fontsource, OFL).
