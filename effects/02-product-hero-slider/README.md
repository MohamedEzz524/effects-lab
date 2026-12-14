# 02 Product hero slider

**Live:** https://mohamedezz524.github.io/effects-lab/effects/02-product-hero-slider/

**Inspired by:** [Bucks Sauce](https://buckssauce.com/) (Awwwards Site of the Day, Jul 3, 2026). This is our own recreation of the effect, written from scratch. No code, images, fonts, logos or copy from the original.

## What it does
1. **Hero slider:** a sauce bottle stands on a coloured disc with its ingredients around it. Arrows, dots, a swipe or drag on the hero, or the arrow keys change the product.
2. **The change:** the old bottle tips and slides out, the new one swings in from the other side, the disc squashes as it lands, and the disc colour and background tint cross-fade (CSS variables tweened on `:root`). Old ingredients fly outward; new ones burst out from behind the bottle to their slots, then bob gently. A giant product word rolls through a mask behind the stage.
3. **Pointer parallax (desktop):** ingredients, bottle, disc and the big word drift by depth as the cursor moves.
4. **Scattered words:** the last words of a sentence start tilted and thrown across the section, then settle into place as you scroll (GSAP SplitText + scrubbed ScrollTrigger). The rest of the sentence fades up word by word.
5. **Marquee:** an infinite announcement bar. It pauses on mouse hover, runs backwards when you scroll up, and speeds up with scroll velocity.
6. **Touch:** swipe to change product, no parallax. Vertical scrolling stays native (`touch-action: pan-y`).
7. **Reduced motion:** product changes become a short cross-fade, no parallax or bobbing, the words sit in place and the marquee stands still.

## Stack
Vite, GSAP 3 (core, ScrollTrigger, SplitText, `quickTo`), Lenis. Fonts: Anton, Inter and Fraunces (OFL, self-hosted via Fontsource).

## Media
No image files. Bottles, chillies, citrus, leaves, garlic and berries are inline SVG drawn in `products.js`. The brand "Ruffo Sauce Co." and all copy are made up.

## Porting to Shopify / Salla / Zid
- **Data:** one slide per product. Use product metafields (Shopify) or custom fields (Salla, Zid) for the disc colour, background tint and up to seven ingredient images. Keep the colours as CSS variables on the section so the theme editor can override them.
- **Media:** export the bottle as a transparent WebP at stage height x 1.2 (about 760px tall), and each ingredient as a small transparent WebP or SVG (about 220px). Host them in Shopify Files or the Salla/Zid editor, not in the theme bundle.
- **Markup:** render every slide server-side (bottle + ingredient list + name, price, notes) and let the JS only animate between them, so the first product is visible without JS and crawlable.
- **Add to bag:** wire the button to the platform cart (`/cart/add` on Shopify, the `salla.cart` SDK, Zid's cart API) using the current slide's variant ID.
- **Marquee:** the announcement bar is a good fit for the theme's existing announcement block. Duplicate the messages once for the seamless loop and mark the copy `aria-hidden`.
- **Scattered words:** wrap the words to scatter in a `<span class="tail">` from a rich-text setting. SplitText ships free with GSAP 3.13+.
