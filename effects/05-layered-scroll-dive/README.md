# 05 Painting dive: sketch dissolve between scenes

**Live:** https://mohamedezz524.github.io/effects-lab/effects/05-layered-scroll-dive/

Inspired by [Shopify Editions Winter '26, "The Renaissance Edition"](https://www.shopify.com/editions/winter2026). Our own code, brand and copy; the art is public-domain museum work. Full study of the original: [docs/study/05-shopify-editions-winter26.md](../../docs/study/05-shopify-editions-winter26.md).

The folder keeps its old slug so links stay valid. Round 1 drew an SVG landscape with a starfield portal. The study showed the reference uses painted scenes with cut-out figures, a line-sketch dissolve between scenes and a torn-paper hand-off, so this version replaces it.

## What it does
1. **Intro:** thin construction lines draw on black around "The *new* Edition". The painting tears open from the middle with a white paper fringe, two bronze figures slide in from the sides, and the title grows to "The Re*new*al Edition" inside a thin frame with a chapter list.
2. **Corner marks:** over the first 30% of a screen of scroll, the frame fades, the title moves to the top-left corner and the chapter list to the bottom-left.
3. **Approach and orb:** Mercury and the horse drift toward each other while the landscape pushes in, and a ring of sparks opens between the raised hand and the muzzle.
4. **Sketch dissolve:** from the ring outward, the scene turns into white edge lines over a night sky. A second ragged front brings the portrait in, first as lines and then painted.
5. **Chapter type:** "Studio" rises fast from below the fold and slows near the top. A serif lede with a drop cap follows.
6. **Torn paper:** the content section scrolls up over the scene with a torn top edge and fibre fringe.
7. **Pointer depth (desktop):** the landscape and the two bronzes shift by different amounts.
8. **Reduced motion:** no intro (the card is already in place), no pointer depth, no Lenis, no flicker. Scroll still drives the dissolve, because it only changes the picture when the reader scrolls.

## Side-by-side check
Original (left) vs ours (right) at 1440x900: hero after the intro, mid-dissolve, chapter scene. The left halves are screenshots of shopify.com, shown for comparison only; their art and type belong to Shopify.

![Shopify Editions vs ours, hero](compare/05-pair-hero-1440.jpg)

![Shopify Editions vs ours, sketch dissolve](compare/05-pair-sketch-1440.jpg)

![Shopify Editions vs ours, chapter scene](compare/05-pair-chapter-1440.jpg)

## Differences still left
- Their figures are commissioned collage art, lit to match the plate. Ours are museum bronzes on a 1565 painting, so the hero is darker and less playful.
- At mid-dissolve their centre breaks into sparkling particles of the painting. Ours fades to a starfield with nebula. Their stars are also larger and brighter.
- Their sketch keeps some of the painting's colour under the lines. Ours is closer to pure white lines on black.
- Their chapter title sits near the centre; ours sits left so it clears the portrait.
- They run 12 chapters, each with its own scene. We build one transition and list the other chapters as plain text.
- The torn edge is a generated SVG path with a flat fringe, not a scanned paper texture.

## Stack
Vite, Three.js (two-pass render: an orthographic scene into a render target, then a full-screen shader), GSAP 3 (ScrollTrigger, quickTo), Lenis. Fonts: Inter and Fraunces (OFL, Fontsource).

## Media
All from [The Met Open Access](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access), public domain (CC0). [tools/prep-05.sh](../../tools/prep-05.sh) downloads and sizes them; [tools/key-05.mjs](../../tools/key-05.mjs) cuts out the bronzes.

| Use | Work | Size |
|---|---|---|
| Scene A | Pieter Bruegel the Elder, *The Harvesters*, 1565 ([Met 435809](https://www.metmuseum.org/art/collection/search/435809)) | 1920px wide, WebP q64, 343 KB; 1120px tall copy for phones, 220 KB |
| Scene B | Bronzino, *Portrait of a Young Man*, 1530s ([Met 435802](https://www.metmuseum.org/art/collection/search/435802)) | 1080px tall, WebP q78, 31 KB |
| Cut-out | Giambologna, *Mercury* ([Met 205648](https://www.metmuseum.org/art/collection/search/205648)) | keyed, WebP with alpha |
| Cut-out | After Giambologna, *Trotting horse* ([Met 207007](https://www.metmuseum.org/art/collection/search/207007)) | keyed, WebP with alpha |

## How it works
- `stage.js` owns the canvas. Pass 1 places the landscape (cover-fit, with push-in) and the bronzes in CSS pixels and renders them to a target at DPR 1.5 or below. Pass 2's shader reads that image plus the portrait.
- The sketch is a Sobel edge filter on the composed scene, thresholded to white lines. The starfield and nebula are procedural (hash and fbm), so no star images are loaded.
- Both fronts use the distance from the orb point plus angular fbm noise, so they grow as ragged blobs. The intro tear uses the same idea at a finer scale and adds a pale fringe just inside the edge.
- `main.js` turns `scrollY / innerHeight` into the state values (`approach`, `orb`, `prog`) using the thresholds from the study. The canvas redraws only when a value changes, or every frame while stars or the orb are on screen.

## Porting to Shopify / Salla / Zid
- Make it a hero section with settings: scene A image, up to three cut-out images (transparent WebP) with position and depth, scene B image, the chapter title and the lede. Prepare images per the hub media rule; cut-outs at display size × 1.2.
- Load Three.js only on pages that use the section. Init on `DOMContentLoaded` and, in the Shopify editor, again on `shopify:section:load`, disposing the old renderer first.
- In theme editors (`Shopify.designMode`, Salla and Zid previews), skip the intro and the scroll lock.
- RTL: mirror the layout (`x → W − x − w`) and start the chapter title from the right; the shader needs no change.
- Phones: the portrait switches to cover-fit, and DPR stays capped at 1.5 to keep the shader cheap.
