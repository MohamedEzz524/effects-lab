# Study: Codrops "Choreographing Kinetic Typography on Scroll with GSAP"

Article: https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/ (Antoine Wodniack, Nov 10, 2026). Demo: https://tympanus.net/Demos/DoNotScroll/. Read on 2026-12-15 at 1440x900.

## Measured on the demo
- Page 6300px tall: an intro step of 900px (100lvh), then three 1800px steps (200lvh).
- Background `rgb(21, 0, 34)`. A canvas grid of 1px lines in `rgb(145, 0, 255)` at low alpha, about 26 device px apart (24 CSS px at DPR 1.1). Horizontal lines drift at about a fifth of the scroll speed.
- Words: PP Frama 700, 230.4px (16vw), line-height 0.78, letter-spacing -0.04em, uppercase, colour `#fffbf0`.
- Intro and labels: Supply Mono 12px, letter-spacing 0.2em, uppercase.
- Trail colours, front to back: `#fffbf0`, `#ffbd00`, `#ff5400`, `#ff0054`, `#9e0059`, `#3e0074`.

## Technique (from the article)
- A fixed inner layer per step; the outer step gives scroll distance.
- A paused timeline per word, driven by ScrollTrigger `onUpdate` from `top bottom` to `bottom top` (the last one ends at `bottom bottom`).
- Travel: `slow(0.25,0.95,false)`. Zoom: 0.3 → 1 over 0.6 from 0.2, with a custom ease that snaps then settles.
- Six ghost copies per letter with a 0.005s stagger make the trail; the transform-origin of each ghost is set to the word's centre.
- Ending: Lenis `virtual-scroll` at page end throws a random letter with Physics2D (velocity 0.75–1.125 × vh, angle −120° to −60°, gravity 1.6 × vh) after a 40px dip, at most 20 per second; the source letter scales back from 0 over 1.5s.

## Our rebuild
- Same structure and numbers, with our own words ("Read this slowly"), our own grid code and free fonts (Outfit, Space Mono).
