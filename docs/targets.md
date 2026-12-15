# Targets

Running list of sites we study, the effects worth taking, and their status.

- **Stack evidence**: `verified` means checked on the live site on 2026-12-14 (`window.gsapVersions`, `window.__THREE__`, `[data-barba]`, the `lenis` class, or keyword search in the site's own JS bundles). `tags` means taken from the Awwwards page only. Blank means unknown.
- **Difficulty**: S (a day or less), M (2 to 3 days), L (a week or more).
- **Status**: `idea`, `shortlist`, `approved`, `building`, `live`, `dropped`.

## Round 1 (approved 2026-12-15, live)

Lab index: https://mohamedezz524.github.io/effects-lab/ (repo: https://github.com/MohamedEzz524/effects-lab)

| # | Effect | Inspiration | Category | Diff. | Why this one |
|---|---|---|---|---|---|
| 1 | Photo-stack preloader + product grid | Outfit (++hellohello) | Hero intro, hover | S | Portraits spin in behind a difference-blended wordmark while a counter runs to 100, the screen wipes up, then product cards reveal and flash to a second shot on hover with a "View more" cursor. Reworked 2026-12-15 to match the original (see docs/study/01-outfit.md). |
| 2 | Product hero slider with flying ingredients + scattered words | Bucks Sauce | Product reveal, text, marquee | M | The bottle swaps with ingredient cutouts flying around it, and scattered words tilt into place on scroll; the best PDP hero pattern for food, beauty and perfume stores, and it brings a marquee bar along. |
| 3 | Floating product cloud hero | Floema (Bürocratik) | WebGL, scroll scene | M | Product cutouts float at different depths around the headline and drift with the cursor and scroll, then a full-bleed image rises over them; a catalogue-as-hero idea for furniture and home stores. |
| 4 | Dithered preloader, blinds reveal and page transition | Son Daven (The First The Last) | Hero intro, page transition | M | A dithered mascot with a % counter, then vertical bars wipe open onto the hero, with Barba page transitions; covers the page-transition category and works on agency sites. |
| 5 | Layered painting dive on scroll | Shopify Renaissance Edition | Scroll scene | M | Cutout layers of one painting zoom apart as you scroll and open into a sparkle portal; we can build it with layered DOM and GSAP first, then add a light Three.js particle pass. |
| 6 | Kinetic typography on scroll | Codrops tutorial (technique reference) | Text animation | S | Headline letters choreographed on scroll; text animation is the cheapest premium touch for any storefront section. |
| 7 | Cursor-painted image reveal | Codrops "fluid X-ray reveal" (technique reference) | WebGL image, cursor | M | The cursor paints a fluid mask that shows a second image under the first; a strong before/after for skincare, renovation or product-inside shots. |

Gaps: no standout marquee this round (Bucks Sauce has a plain announcement marquee, included in #2). Codrops entries are technique references only: we write our own code, not their demo source.

## Long list (Round 1)

| Site | URL | Source / award | Effects worth taking | Stack | Diff. | Status |
|---|---|---|---|---|---|---|
| Outfit (++hellohello) | https://outfit.hellohello.is/ | Awwwards SOTD May 11, 2026 | Photo-stack preloader through a difference-blended wordmark; product hover with alt image and cursor bubble; bag interactions | verified: GSAP 3.14.2, ScrollTrigger, Flip, Lenis, OGL keyword. tags: React, Shopify | S | live: effects/01-letter-window-intro/ |
| Bucks Sauce | https://buckssauce.com/ | Awwwards SOTD Jul 3, 2026 | Hero product slider with fruit cutouts; scattered-word scroll text; announcement marquee; bottle stop-motion (Awwwards element) | verified: GSAP 3.14.2, ScrollTrigger, SplitText, Observer, Draggable, Flip, Lenis | M | live: effects/02-product-hero-slider/ |
| Floema (Bürocratik) | https://floema.com/en | Awwwards SOTD May 13, 2026; listed under Sites of the Month | Floating product cloud hero; full-bleed image rise; scroll video zoom and menu/search interaction (Awwwards elements) | verified: GSAP 3.13.0, Three.js r181, Lenis. tags: Nuxt.js, WebGL | M | live: effects/03-floating-product-cloud/ |
| Son Daven (The First The Last) | https://sondaven.com/en | Awwwards SOTD Jun 5, 2026; listed under Sites of the Month | Line-raster preloader with counter and wordmark flight; 20x12 cell-grid page transition (Barba) | verified: GSAP 3.13.0, Lenis, Barba, Webflow | M | live: effects/04-preloader-blinds-transition/ |
| The Renaissance Edition (Shopify Design) | https://www.shopify.com/editions/winter2026 | Awwwards SOTD Feb 9, 2026; listed under Sites of the Month | Intro tear; cut-out figures over a painted plate; line-sketch dissolve over stars into the next scene; torn-paper content edge | verified: Three.js r181, Lenis, 12 videos. tags: Shopify, Blender | M | live: effects/05-layered-scroll-dive/ |
| MindMarket | https://mindmarket.com/ | Awwwards SOTD Dec 29, 2025; listed under Sites of the Month | Illustrated path on scroll (Rive); cards stack on scroll (Awwwards element); Swup page transitions | verified: GSAP 3.13.0, Lenis, Rive, Swup | M | idea. Path-on-scroll overlaps Sayed's Experiment-4 repo |
| Oryzo AI (Lusion) | https://oryzo.ai/ | Awwwards SOTD Apr 13, 2026; listed under Sites of the Month | 3D to 2D to 3D product transition; hover-reactive product; footer particles (Awwwards elements) | verified: Astro. tags: WebGL, GSAP, Three.js | L | idea |
| Lando Norris (OFF+BRAND.) | https://landonorris.com/ | Awwwards SOTD Nov 17, 2025; listed under Sites of the Month | WebGL hero with gesture interaction ("tap to lock") | verified: Webflow, Lenis, 21 canvases. tags: WebGL, GSAP | L | idea |
| ERA Residence (The First The Last) | https://www.era-residence.com/ | Awwwards SOTD Aug 31, 2026; listed under Sites of the Month | Horizontal scroll gallery; day/night theme switch; preloader (Awwwards elements) | tags: GSAP, Webflow | M | idea. Not visited |
| Lama Lama | https://lamalama.com/ | Awwwards SOTD Jul 20, 2026; listed under Sites of the Month | Intro animation from the icon logo; content morphs (Awwwards elements) | tags: WebGL, GSAP | M | idea. Not visited |
| Grids (Obys) | https://grids03.obys.agency/ | Awwwards SOTD Nov 2, 2026; listed under Sites of the Month | Grid hover; grid loading (Awwwards elements) | tags: WebGL, GSAP, Locomotive Scroll | M | idea. Not visited |
| Daylight | https://daylightcomputer.com/ | Awwwards SOTD Jun 18, 2024 | Tablet parallax product hero; hover interaction (Awwwards elements) | | S | idea. Not visited |
| Insta360 X6 | https://www.insta360.com/product/insta360-x6 | Awwwards Nominee Dec 10, 2026 | Scroll-driven product page with transitions | tags: React, CSS | M | idea. Not visited |
| Slosh Seltzer (Buttermax) | https://sloshseltzer.com/ | Awwwards SOTD Jun 5, 2024 | Mouse fluid; landing carousel (Awwwards elements) | | M | idea. Entry gate blocked my check |
| Terminal Industries | https://terminal-industries.com/ | Awwwards SOTD Sep 3, 2025 | Scroll storytelling | tags: CSS, Vue.js | M | idea. Not visited |
| Zentry | https://zentry.com/ | Awwwards SOTD Aug 28, 2024 | Scroll storytelling with sound | | M | idea. Not visited |
| Cartier Into the Wild (Immersive Garden) | thefwa.com, 11 Dec 2026 | FWA, 100% jury yes | Immersive interactive journey | | L | idea. Not visited |
| Messenger (abeto) | https://messenger.abeto.co/ | Awwwards SOTD Nov 10, 2025 | Whole 3D world | tags: Three.js, WebSockets | L | idea. Low reuse for stores |
| Why Zero | https://why.zero.university/ | Awwwards SOTD Sep 7, 2026; listed under Sites of the Month | Hold to proceed; shader interactions; narrative scroll (Awwwards elements) | tags: GSAP, Three.js, Blender | L | idea. Low reuse for stores |
| SPYLT | https://www.spylt.com/ | Awwwards SOTD Mar 14, 2025 | Product presentation, preloader | | | dropped. Award site gone, now a Shopify password page |

### Codrops technique references (2026)
| Tutorial | URL | Use for |
|---|---|---|
| Choreographing Kinetic Typography on Scroll with GSAP | https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/ | live: effects/06-kinetic-type-scroll/ |
| Building a Dual-Scene Fluid X-Ray Reveal Effect in Three.js | https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/ | live: effects/07-cursor-paint-reveal/ |
| SVG Mask Transitions on Scroll with GSAP and ScrollTrigger | https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/ | idea (close to #4 blinds) |
| Building an Infinite GSAP Scroll Gallery with Parallax and Flip Transitions | https://tympanus.net/codrops/2026/07/30/building-an-infinite-gsap-scroll-gallery-with-parallax-and-flip-transitions/ | idea (collection grid to PDP) |
| Beyond the Circle: Custom-Shaped Cursor Trail with Three.js and TSL | https://tympanus.net/codrops/2026/09/24/custom-shaped-cursor-trail/ | idea (cursor) |
| An Infinite Carousel of Cloth Posters with WebGPU | https://tympanus.net/codrops/2026/11/17/cloth-posters-webgpu/ | idea (WebGPU support still thin) |

## Sources checked, Round 1
- Awwwards Sites of the Month list, e-commerce Sites of the Day, Shopify category: used.
- FWA home feed (Dec 2026): used, mostly games and immersive pieces.
- Codrops 2026 archives (Mar, Jul, Sep, Oct, Nov): used.
- Godly: `godly.website` now redirects to recent.design, which needs a login. Not used.
- CSS Design Awards: blocked by a bot check. Not used.
- Skipped on purpose: `siena-film-foundation` and `drop-edition` on Awwwards may be Sayed's own work (matching repos). Already built by Sayed, so not repeated: scramble hover, SVG path draw on scroll, text-path preloader, cinematic reveal, liquid slider, MacBook GSAP page.
