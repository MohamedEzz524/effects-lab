# Effects Lab

**Live:** https://mohamedezz524.github.io/effects-lab/

Motion and interaction effects from award-winning sites, rebuilt from scratch by Stellar Vision as small standalone demos for Shopify, Salla and Zid storefronts. Each demo folder has its own README with the inspiration credit, what it does and how to port it.

| # | Effect | Inspired by |
|---|---|---|
| 01 | [Photo-stack preloader + product grid](effects/01-letter-window-intro/) | [Outfit by ++hellohello](https://outfit.hellohello.is/) |
| 02 | [Product hero slider with flying ingredients](effects/02-product-hero-slider/) | [Bucks Sauce](https://buckssauce.com/) |
| 03 | [Image tunnel hero + collection stack](effects/03-floating-product-cloud/) | [Floema by Bürocratik](https://floema.com/en) |
| 04 | [Line-raster preloader + cell transition](effects/04-preloader-blinds-transition/) | [Son Daven by The First The Last](https://sondaven.com/en) |
| 05 | [Painting dive: sketch dissolve between scenes](effects/05-layered-scroll-dive/) | [Shopify Editions Winter '26](https://www.shopify.com/editions/winter2026) |
| 06 | [Kinetic type: scroll words with colour trails](effects/06-kinetic-type-scroll/) | [Codrops tutorial](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) |
| 07 | [Fluid x-ray reveal: busts to skeletons](effects/07-cursor-paint-reveal/) | [Codrops tutorial](https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/) |

## About the code
All code is our own. No code, images, video, fonts, logos or copy were taken from the inspiration sites. Placeholder art is drawn in SVG, canvas or shaders. Fonts are Anton, Inter and Fraunces (SIL Open Font License) via Fontsource.

## Run it
```
npm install
npm run dev      # http://localhost:5173/effects-lab/
bash tools/deploy.sh   # build and publish to GitHub Pages
```
Stack: Vite, GSAP, Three.js, Lenis.
