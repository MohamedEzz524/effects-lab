# Study: Son Daven (https://sondaven.com/en)

Read from the live site on 2026-12-15 at 1440x900. Built on Webflow with Barba, GSAP 3.13 (ScrollTrigger, SplitText, CustomEase, Flip) and Lenis. The animation code lives in one external script the site will not serve cross-origin, so every timing below comes from per-frame recordings of computed styles, not from their code.

## Design tokens
- Dark `#2c2824`, sand `#a89474`. Root eases: in-out `cubic-bezier(.76,0,.24,1)`, out `cubic-bezier(.25,1,.5,1)`; durations .4 / .6 / 1.2s.
- Display serif (KTF Metro Roman), uppercase, tight tracking (-0.064em): 56px stats, 40px hero lede. Labels in a lined wide grotesk at 12px, uppercase, +0.08em.
- Wordmark and preloader art use a vertical line raster: every column is a thin stroke, with a ragged comb where strokes stop.

## Preloader (first visit per session, `sessionStorage.hasVisited`)
- Dark screen. Top left: a small counter drawn in the same strokes, then a two-line tagline. Centre: a 360px square clip of a walking sheep, drawn as vertical strokes. Bottom: two label pairs and the full-width raster wordmark.
- The clip fades from .83 to 1 over the first .5s.
- When loading ends (about 3s on a warm cache) the dark layer fades out in .6s with a fast-start ease, the labels leave, and the wordmark moves from the bottom of the screen into the hero's title slot (about 52% of the width), turning from sand to dark as it lands. The rest of the hero follows.

## Page transition (Barba)
- A fixed layer holds a black sheet and a grid of 20 columns x 12 cells in sand.
- Leave: the cells scale on X from 0 to 1 (origin centre), .4s each on the in-out curve, staggered as a diagonal wave from the bottom-right cell to the top-left over about .56s. The black sheet fades to 1 over about 1s underneath.
- Hold about .4s while the next page loads.
- Enter: the same cells scale back to 0 in the same order while the black sheet fades out over about .78s. Total about 2.3s.

## Our rebuild
Brand "Vallmora", a made-up mountain lodge. A deer crossing snow (Pexels) stands in for their sheep: a warm-colour mask tracks it in JS, so the clip needs no keying. The wordmark is Inter 800, stretched 1.45x, rasterised into 300 strokes. Fraunces stands in for the display serif.
