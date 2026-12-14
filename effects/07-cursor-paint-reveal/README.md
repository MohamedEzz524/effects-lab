# 07 Cursor paint reveal

**Live:** https://mohamedezz524.github.io/effects-lab/effects/07-cursor-paint-reveal/

**Inspired by:** [Building a Dual-Scene Fluid X-Ray Reveal Effect in Three.js](https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/) (Codrops, Mar 23, 2026). This is our own recreation, written from scratch; the tutorial was used as a technique reference only. No code, images, models or copy from it.

## What it does
1. **Paint:** moving the cursor paints a soft, liquid trail that reveals a second image under the first: an amber serum bottle over its formula cutaway, or a sneaker over its x-ray. The trail drifts, wobbles at the edge and fades in about two seconds.
2. **Brush:** each frame stamps a capsule from the last pointer position to the new one, so fast moves leave no gaps. Faster strokes paint a wider brush.
3. **Switch:** the Serum / Sneaker toggle crossfades both layers in the shader and swaps the copy.
4. **Discoverable:** a scripted figure-eight stroke plays on load and after each switch. Any real input cancels it.
5. **Touch:** drag a finger on the product to paint. The text column and the strip below the hero still scroll the page.
6. **Reduced motion** (or `?calm` in the URL, or no WebGL): a static before / after slider with a keyboard-accessible range input. No animation loop.

## Stack
Vite, Three.js (WebGLRenderer, two half-float render targets ping-ponged at about 384 px, two `ShaderMaterial`s), GSAP for the demo stroke and crossfade. Fonts: Anton, Inter, Fraunces (OFL, Fontsource). DPR capped at 2; the loop pauses when the hero is off screen.

## Media
None. Both products are drawn with Canvas 2D in `art.js` and uploaded as textures. Brand names (Verdane, Kinetic Runner) are made up.

## Porting to Shopify / Salla / Zid
- Replace the drawings with two images per product: the hero shot and an "inside" shot (cutaway, ingredients flat lay, x-ray render). Load each with `THREE.TextureLoader` and size them like the hero (width x 1.2, WebP). Add cover-fit UV maths in `compFrag` once real photos replace the layout-aware drawings.
- Use product media (`product.media[0]` / `[1]`, Salla and Zid product images) or two image pickers in section settings.
- Three.js adds about 150 KB gzip. Load it only on the page with this section, and import it dynamically when the section scrolls near.
- Keep the slider fallback for reduced motion and for devices without WebGL.
