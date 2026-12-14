# 03 Floating product cloud

**Live:** https://mohamedezz524.github.io/effects-lab/effects/03-floating-product-cloud/

**Inspired by:** [Floema by Bürocratik](https://floema.com/en) (Awwwards Site of the Day, May 13, 2026, listed under Sites of the Month). This is our own recreation of the effect, written from scratch. No code, images, fonts, logos or copy from the original.

## What it does
1. **The cloud:** about 25 product cutouts (chairs, benches, lamps, planters, signposts, stools) float at different depths around a one-line tagline. Fog fades the far ones into the warm-grey background, and an oval behind the tagline stays clear.
2. **Idle drift:** each cutout bobs and turns slightly on its own slow loop.
3. **Pointer parallax (desktop):** the camera eases toward the cursor, so near objects slide more than far ones.
4. **Hover (desktop):** the cutout under the cursor lifts toward you and a name tag follows it. Hits use the texture's alpha, so empty corners of a cutout do not count.
5. **Scroll:** the cloud is pinned (CSS `position: sticky`). Scrolling pushes the camera forward through the cloud, the tagline lifts away, then the canvas fades while a full-bleed panel with a drawn landscape rises over it. The landscape layers move at different speeds.
6. **Touch:** no pointer parallax. The camera drifts on its own, scroll still flies through the cloud, and a tap on a cutout shows its name for a moment. 14 cutouts on narrow screens.
7. **Reduced motion:** a static arrangement, no drift, no camera flight. The scene renders only when something changes. The panel still scrolls into place.

## Stack
Vite, Three.js (WebGLRenderer, PerspectiveCamera, one shared PlaneGeometry, CanvasTexture), GSAP 3 (ticker, ScrollTrigger, `quickTo`), Lenis. Fonts: Fraunces and Inter (OFL, self-hosted via Fontsource).

Performance notes: pixel ratio capped at 2, one texture per catalog entry shared between cutouts, rendering stops once the panel covers the cloud, and geometry, materials, textures and the renderer are disposed on `pagehide`.

## Media
No image files. Every cutout is drawn with Canvas 2D in `objects.js` (384px square, transparent). The landscape in the panel is inline SVG. The brand "Ostra Objects" and all copy are made up.

## Porting to Shopify / Salla / Zid
- **Cutouts:** use 12 to 25 transparent product images (WebP with alpha, about 400px square). On Shopify pull them from a collection's featured images, on Salla or Zid from a chosen category. Swap `drawObject()` for `new THREE.TextureLoader().load(url)`; keep the alpha data by drawing the loaded image to a canvas once, or drop pixel-accurate hover and use the plane bounds.
- **Section:** the cloud is one `<canvas>` behind the tagline inside a sticky wrapper. Render the tagline, the panel heading and button as normal section settings so merchants can edit them.
- **Links:** put the product URL on each item and open it on click (desktop) or on a second tap (touch).
- **Weight:** Three.js adds about 130 KB gzipped. Load the section script only on the page that uses it, and lazy-start it with an `IntersectionObserver` if the section is not at the top.
- **Fallback:** if WebGL is missing, show the same images as a static CSS grid around the tagline.
