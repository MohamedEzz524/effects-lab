# 03 Image tunnel hero + collection stack

Inspired by [Floema by Bürocratik](https://floema.com/en). Our own code, brand (Ostra Objects), copy and photo picks. Full study of the original: [docs/study/03-floema.md](../../docs/study/03-floema.md).

The folder keeps its old slug `03-floating-product-cloud` so links stay valid. The study showed the hero is a tunnel of photos flying at the camera, not a cloud you hover.

## What it does
- **Image tunnel** (Three.js): about 46 photo planes sit on a ring of radius 10 around the view axis, each placed at its index times the golden angle, 2 units apart in depth. They all move toward the camera; a plane that passes the camera jumps to the back of the line. Linear fog (0 to 78, `#f3efea`) fades far planes into the page.
- **The rush**: speed starts at 300 units/s and eases to 10 units/s over 1.1s with an exponential ease-out (1 - 2^(-6t)). Scrolling through the hero adds up to 40 units/s.
- **Headline**: lines rise from their masks (1.2s expo.out, stagger .1).
- **Collection stack**: a sticky full-screen frame holds three collections. Each next one wipes up from the bottom with `clip-path: inset(T 0 0 0)`, T going 100% to 0 over 2.3 viewport heights, starting 1.82 heights after the last one. Each photo drifts up 180px and scales to 1.03 while on screen. The text switches to the incoming collection when its wipe passes 40% of its travel, with lines rising and a progress line on the rail.
- Reduced motion: the tunnel stands still and the collections stack as plain full-screen sections.

## Side-by-side check
Original (left) vs ours (right) at 1440x900: the tunnel at rest and the first collection rising over it. The left halves are screenshots of floema.com, shown here for comparison only; their photos belong to Floema.

![Floema vs our rebuild, tunnel at 1440](compare/03-pair-hero-1440.jpg)

![Floema vs our rebuild, collection stack at 1440](compare/03-pair-stack-1440.jpg)

## Differences still left
- Their tunnel renders in a Web Worker on an OffscreenCanvas. Ours renders on the main thread and stops drawing once the stack covers it.
- Their headline face is Zimula; ours is Inter Tight at the same size and tracking.
- They show five collections plus a brochure card; we show three and no card.
- Their text swap animation was not measured frame by frame; ours uses a line rise.

## Media
Photos from Unsplash (Unsplash License), prepared with [tools/prep-03.sh](../../tools/prep-03.sh): tunnel planes 512px on the long side (WebP q78), collections 1920px wide (WebP q70).

| Use | Photo | Photographer |
|---|---|---|
| Benches | [HlhgXw-1r8A](https://unsplash.com/photos/brown-wooden-bench-HlhgXw-1r8A), [V4Q9cqeashY](https://unsplash.com/photos/V4Q9cqeashY) | Metin Ozer |
| Bench | [eydQ76ieKro](https://unsplash.com/photos/eydQ76ieKro) | Michael Fousert |
| Bench | [yY8PWYwrrYE](https://unsplash.com/photos/yY8PWYwrrYE) | Lisa Bresler |
| Lamps | [PvQtCNm4teI](https://unsplash.com/photos/PvQtCNm4teI), [GeIjvWCbrlk](https://unsplash.com/photos/GeIjvWCbrlk), [hv13s2lfCJ0](https://unsplash.com/photos/hv13s2lfCJ0) | Justus Menke, Timothy L Brock, Oxa Roxa |
| Chairs | [bxLhqZIp2LI](https://unsplash.com/photos/bxLhqZIp2LI), [bOOQ3z2WjOs](https://unsplash.com/photos/bOOQ3z2WjOs) | Ellen Qin |
| Planters | [JruJFy08KB8](https://unsplash.com/photos/JruJFy08KB8), [2oVsOVqTdu4](https://unsplash.com/photos/2oVsOVqTdu4), [vHkj3fX9wCk](https://unsplash.com/photos/vHkj3fX9wCk) | Annie Spratt, Zakkaria Ahmed, Stephanie Harvey |
| Bollards | [Q7w_xtLiYpE](https://unsplash.com/photos/Q7w_xtLiYpE), [vCursUOh4Fk](https://unsplash.com/photos/vCursUOh4Fk) | Richard Williams, Henry Lösing |
| Signs | [xTkqRDX5L_w](https://unsplash.com/photos/xTkqRDX5L_w), [suWgobaD7X4](https://unsplash.com/photos/suWgobaD7X4) | Melissa Laun, Adrian |
| Picnic table | [4JshwFfOcR4](https://unsplash.com/photos/4JshwFfOcR4) | Adrian Hernandez |
| Urban | [Oirxgq5IyCI](https://unsplash.com/photos/Oirxgq5IyCI) | Victor Malyushev |
| Parks | [61QkN9xtSqs](https://unsplash.com/photos/61QkN9xtSqs) | Dmytro Koplyk |
| Coast | [BIRmKR-SoM8](https://unsplash.com/photos/wooden-boardwalk-with-metal-railing-BIRmKR-SoM8) | Alexandr Popadin |

Font: Inter Tight (Fontsource, OFL).
