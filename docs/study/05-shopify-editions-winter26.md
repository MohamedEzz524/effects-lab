# Study: Shopify Editions Winter '26 (https://www.shopify.com/editions/winter2026)

Read from the live site on 2026-12-15 at 1440x900. The hero is one full-screen WebGL2 canvas behind the DOM, with Lenis smooth scroll. The page is about 54,000px tall, one scene per chapter. There are no computed styles for the scene, so the thresholds below come from screenshots taken at fixed `scrollY` values after a 1s settle.

## Intro (on load, about 3s)
- Black page with thin white construction lines: verticals, a few horizontals, small square notches and a large quarter arc, like a Renaissance proportion study.
- Centre-left: "The *ai* Edition", three short lines with the middle word in italic serif.
- The painting tears open from the middle. The ragged edge has a white paper fringe and the lines fade out. Cut-out figures (two jumping figures, a skateboard, a bird) slide in from the sides over a landscape plate.
- The middle word grows into "Ren*ai*ssance", a thin white frame draws around the title, and a tagline and a 12-chapter list with roman numerals fade in inside the frame.

## Scroll map (scrollY at 900px tall)
| scrollY | What happens |
|---|---|
| 0–150 | Frame and tagline fade; the title shrinks to the top-left corner and the chapter list to the bottom-left. |
| 0–700 | The figures drift toward each other, reaching for a point between their hands. |
| 650–800 | A bright ring of sparks opens at that point. |
| 800–1000 | From the ring outward, the painting turns into white edge lines over a dark night sky. The centre breaks into sparkling particles. |
| 1000–1300 | The next scene (a portrait over stars) grows out from the same centre, first as lines, then painted. |
| 1050–1350 | The chapter title ("Sidekick") rises fast from below the fold to the middle, then slows. |
| 1500–2100 | The title drifts to the top; a serif lede with a drop cap rises under it. |
| 2100–2600 | A torn-paper edge, light paper colour, scrolls up over the scene and carries the chapter content. |

## Type and colour
- Big chapter titles: heavy grotesk, tight tracking, white, about 150px.
- Ledes and content heads: light serif with an oversized italic first letter.
- Paper section: warm off-white with dark ink.

## Our rebuild
- Same structure and thresholds, with our own made-up brand ("The Re*new*al Edition") and copy.
- Scene A is Bruegel's *The Harvesters* with two Giambologna bronzes (Mercury and a horse) as cut-outs. Scene B is Bronzino's *Portrait of a Young Man*. All are Met Open Access, public domain.
- The bronzes were photographed on grey studio sweeps. `tools/key-05.mjs` keys them with a flood fill from the frame edge that crosses the sweep's gradient and floor shadow but stops at the bronze.
- One Three.js canvas draws everything in two passes. Pass 1 composes the landscape and the bronzes into a render target. Pass 2 does the tear, the ring, a Sobel line-sketch over a procedural starfield, and scene B's growth.
