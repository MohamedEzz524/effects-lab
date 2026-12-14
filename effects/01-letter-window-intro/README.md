# 01 Letter-window intro + product hover

**Live:** https://mohamedezz524.github.io/effects-lab/effects/01-letter-window-intro/

**Inspired by:** [Outfit by ++hellohello](https://outfit.hellohello.is/) (Awwwards Site of the Day, May 11, 2026). This is our own recreation of the effect, written from scratch. No code, images, fonts, logos or copy from the original.

## What it does
1. **Intro:** the first "O" of the wordmark is a window. Products flick through it while a counter runs to 100. The window then grows to fill the screen and lifts away to show the page.
2. **Product hover:** the alt view wipes up over the front view on a bold colour field, the art scales a little, and a round "View" bubble follows the cursor.
3. **Touch:** no bubble. The alt view shows while a card crosses the middle of the screen.
4. **Reduced motion:** no intro, no scale. The hover still swaps views.

## Stack
Vite, GSAP 3 (core, ScrollTrigger, `quickTo`), Lenis. Fonts: Anton and Inter (OFL, self-hosted via Fontsource).

## Media
Product art is SVG drawn in `products.js`. No photos. The brand "LOOP" is made up.

## Porting to Shopify / Salla / Zid
- **Hover:** render the product's first two images as `.card-front` and `.card-alt` inside the card. The CSS wipe (`clip-path`) needs no JS. Add the bubble once in the layout and the 10 lines of `quickTo` code.
- **Intro:** feed the window with 6 to 12 product images (`collection.products` / the store's featured products). Run it once per session (`sessionStorage`), since a store visitor should not wait on every page.
- Keep the alt image small (card width x 1.2, WebP) and lazy-load it.
