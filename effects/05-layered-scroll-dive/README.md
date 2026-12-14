# 05 Layered scroll dive

**Live:** https://mohamedezz524.github.io/effects-lab/effects/05-layered-scroll-dive/

**Inspired by:** [Shopify Editions Winter '26, "The Renaissance Edition"](https://www.shopify.com/editions/winter2026) (Awwwards Site of the Day, Feb 9, 2026; listed under Sites of the Month). This is our own recreation of the effect, written from scratch. No code, images, fonts, logos or copy from the original.

## What it does
1. **Painted scene:** a lapis-to-apricot sky, a low sun, sage hills, clouds, two marble columns (one broken, with an abstract bust), birds, terracotta mounds with cypresses and a framed title card for a made-up campaign, "The Meridian Edition".
2. **Scroll dolly:** the scene pins for 320% of the viewport height. Each cut-out layer scales and slides out of frame by its depth, nearest layers fastest, so the camera seems to push through the picture.
3. **Portal:** a circle opens in the centre, behind the near layers, onto a dark starfield. It grows until it fills the screen, the stars stretch into streaks as the view dives, then settle while "Step through" fades in.
4. **Content:** the feature list ("140 updates", our own copy) arrives on the same night colour, so there is no seam, with staggered reveals.
5. **Pointer parallax (desktop):** each layer drifts against the cursor by depth and the title card tilts. Touch screens skip it.
6. **Mobile:** same scroll scene, repositioned art, 240 stars instead of 680.
7. **Reduced motion:** no pin, no Lenis, no starfield. One static painted frame, then the content, all visible.

## Stack
Vite, GSAP 3 (ScrollTrigger pin + scrub, `matchMedia`, `quickTo`, `ScrollTrigger.batch`), Lenis, canvas 2D for the starfield. Fonts: Anton, Inter and Fraunces (OFL, self-hosted via Fontsource).

## Media
None. Every piece of the scene is SVG generated in `scene.js`; the grain is a 140 px noise tile drawn to a canvas at runtime. The brand "Fairlight" and the campaign copy are made up.

## How it works
- Layers are full-frame `<div class="layer">`s listed back to front in `index.html`. `data-depth`, `data-dx` and `data-dy` drive one scrubbed tween per layer. Parallax moves the inner `.inner` wrapper so the two never fight.
- The portal is a `clip-path: circle()` whose radius is a CSS variable set from the timeline. A glow ring follows it.
- `portal.js` is a ~90-line perspective starfield (x/z, y/z). It draws nothing while the portal is closed and stops its loop once the pin ends. DPR capped at 1.5.
- The original used Three.js; canvas 2D is enough for this many points and keeps the demo light.

## Porting to Shopify / Salla / Zid
- Make it a single hero section. Each layer becomes an image setting (transparent WebP cut-outs, width = display width x 1.2, max 1920) with a depth setting; the title card text becomes section text settings.
- Load GSAP + ScrollTrigger once in the layout; init the section on `DOMContentLoaded` and, on Shopify, again on `shopify:section:load` (kill the old timeline first).
- Pinning inside theme editors can misbehave: in Shopify's editor (`Shopify.designMode`) and in Salla/Zid previews, skip the pin and show the static frame.
- RTL: mirror `data-dx` (multiply by -1) when `dir="rtl"`, and swap the left/right art.
- Keep the starfield count low on phones and keep the next section's background the same colour as the portal so the hand-off has no seam.
