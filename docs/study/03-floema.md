# Study: Floema by Bürocratik (https://floema.com/en)

Read from the live site's worker bundle and computed styles on 2026-12-15 at 1440x900. Parameters in our own words. No code copied.

## Stack
Nuxt, Three.js (their own thin wrapper, rendering in a Web Worker on an OffscreenCanvas), GSAP, Lenis.

## Design tokens
- Page `#f2efea`, text `#241f21`. Fog colour `#f3efea`, a hair lighter than the page so far planes melt into it.
- Headline: a geometric grotesk (Zimula), 57.2px / 60px, weight 400, letter-spacing -0.04em, centred, max about 733px wide.
- Pill nav buttons (white, 12px uppercase), small labels 14px medium.

## Hero: image tunnel
- A perspective camera (fov 75) sits at z 5. About 46 textured planes (image size 1.5 units plus up to 0.5 random, keeping each photo's aspect) sit on a ring of radius 10 around the view axis. Each plane's angle is its index times the golden angle, so the ring fills evenly.
- Planes are spaced 2 units apart along z, from z -78 backwards. Every frame each plane moves toward the camera; once it passes the camera it jumps to the back of the line. Linear fog from 0 to 78 fades the far ones into the page colour, so they appear out of the haze.
- Speed: starts at 300 units/s and eases to an idle 10 units/s over 1.1s with an exponential ease-out (1 - 2^(-6t)). That gives the opening "rush" of images. Scroll progress through the hero adds up to 40 units/s with the same ease.
- No mouse interaction on the tunnel.

## Scroll: collection stack
- The hero canvas stays put while a sticky 100vh wrapper scrolls up over it (the first collection simply rises from below, ordinary scroll).
- Five full-bleed collections are stacked inside the sticky wrapper. Each next one wipes in from the bottom with `clip-path: inset(T 0 0 0)`, T going 100% to 0 linearly over about 2.3 viewport heights of scroll. The wipes overlap: the next one starts when the current one is about 75% done.
- Inside each collection the photo sits in a 121%-tall frame that drifts up to y -180px and scales to 1.03 while that collection is on screen.
- The text block (tag pill, two-line headline ~44px, outlined button) switches to the incoming collection once its wipe passes about 60%. A counter "01" with a thin progress line and a "Scroll to Explore" label sit fixed on the left.

## Our rebuild plan
Same tunnel maths and timing in our own Three.js code with our own free-licence photos of street furniture and outdoor objects; the clip-path collection stack with three collections and our own copy; Inter Tight as a close free stand-in for the grotesk.
