# Study: Bucks Sauce (https://buckssauce.com/)

Read from the live site's JS and CSS on 2026-12-15. These are the parameters, described in our own words. No code copied.

## Stack
Next.js (Turbopack), GSAP 3.14.2 with ScrollTrigger, SplitText, Observer, Draggable, Flip, CustomEase. Lenis as a root instance with `smoothWheel: true`, `autoRaf: false` (driven by the GSAP ticker), library defaults otherwise (lerp .1). Content from Prismic.

## Design tokens
- Colours: background `#100b06`, foreground (cream) `#f5e4c7`, gold `#be8d3f`, orange `#f15726`, peach `#ef8f4a`, red `#da1f27`, menu `#322c23`. Each product sets a theme colour for its disc.
- Type: body Inter Tight (Google). Display: a custom condensed caps face, used uppercase, tight leading (~0.88) and -0.02em tracking. The first words of the hero title are outlined: text filled with the background colour plus a 2px cream text stroke.
- Durations (s): hover .25, fast .3, medium .4, base .5, slow .8, title .48, paragraph .7, bigCopy 1.25.
- Eases: base power2.out, inOut power2.inOut, back ui 1.2 / low 1.4 / base 1.7 / medium 2.5 / high 4, copy power3.out, bigCopy = custom curve that overshoots to ~1.1 at 20% then settles with a small wobble.
- Staggers: text .03, base .05, title .028, paragraph .035, bigCopy .035.

## Launch intro (every hard load; skipped only on client-side navigation)
- Full-screen fixed layer over the page. Four concentric circles (gold, orange, red, then background colour), each 200% of the viewport width (280% / 400% on mobile), all start at scale 0.
- Circles scale to 1 one after another: 1.6s power2.inOut, stagger .2. The last (background) circle covers everything.
- At 1.0s: the logo pops in (scale 0 to 1, opacity, .8s power2.out). The logo's two horn paths rotate in from ±25deg, then the letters of the wordmark rise (from scale .2, y 4) with stagger .02, first and last letter rotating from -5/+5deg.
- Four food cutouts (pineapple, habanero, cherry, peach) start at the centre at scale 0 and a random ±90deg rotation, then fly to their corner slots (.8s power2.out, stagger .08).
- Hold 1s. Flyout: logo flies up (y -2000, scale 5, 1s power2.inOut); each food scales to 12 and flies outwards along its line from the centre to past the screen edge (.9s power2.inOut, stagger .04).
- Exit: a radial mask on the circles opens a transparent hole from the centre (0% to 150% over .5s power3.inOut), revealing the page. The hero starts 20vh lower and transparent and eases up (.5s power2.out).

## Hero slider
- Layout: title (centred, up to 8 of 12 columns) then a 60vh (mobile) / 90vh (lg) / 80vh (xl) stage. Three dashed 1px cream/30% rules: top bar (product "No.0X" number on the left, product name on the right), middle bar behind the arrows, bottom bar with a "Shop now" button.
- Stage: a coloured disc (theme colour) centred behind the bottle; bottle 60% wide (70% lg) of a 500px column; ingredient cutouts split into a back layer (behind the bottle) and a front layer, each 100 to 280px.
- Intro timeline (defaults .8s back.out(1.4)), positions in GSAP terms:
  - title chars animate in at 0 (see Title)
  - slider fades in (.3s power2.out) at `<50%`; disc scales 0 to 1 (back.out(1.2)) at `<`
  - bottle from scale .25, yPercent 10, rotate -5 to scale 1, rotate 5 (back.out(1.1)) at `<10%`; top bar up 16px + fade and middle rule fade at `<`
  - front and back fruits pop from scale 0 (.5s power2.out, stagger from random, total amount .15) at `<25%`
  - arrows pop from scale 0 (.5s, back.out(2.5) on desktop) at `<25%`; bottom bar at `<` Then the disc breathes: scale 1 to .9, 2s power2.inOut, yoyo forever.
- Change product (direction d = +1 next, -1 prev), all starting together:
  - arrows shrink to 0 (.45s power2.out), return at the end with back.out(2.5)
  - old bottle: scale .25, xPercent 100·d, rotate 15·d (.9s power2.out), fades out from .25s
  - disc: shrinks to .5 (.36s back.in(1.1)), then back to 1 (.54s back.out(2)) while its colour tweens to the new theme (.9s)
  - old fruits scale to 0 (.72s); new bottle comes from scale .25, xPercent -100·d, rotate -15·d to scale 1, rotate 5 (.9s power2.out)
  - new fruits pop from 0 (.72s, stagger .12); product number and name columns slide by yPercent -100·index (.9s) like a rolling counter
- Ingredient cutouts (every page): each floats on a sine yoyo (3 to 5s random, ±25% y, ±5deg rotation, sine.inOut), has a scroll parallax (yPercent up to -50·speed, scrubbed from "top bottom" to "bottom top"), and is pushed away from the mouse: force = (1 - distance/1000px)² × max 80px, eased with quickTo over 1.8s power1.out.

## Measured sizes
- 1746px-wide window (Chrome at 1440 with OS scaling): h1 121px / 107px leading (~6.95vw), title box 1144px wide; stage 541px tall; slider column 500px; disc 500px; bottle box 405x669 (overflows the stage upward); arrows 88px; fruit boxes 180 to 280px.
- 390px: h1 52px / 46px leading; stage 228x413; disc 228px; bottle 137x413; arrows 60px at the screen edges; fruit boxes 100 to 120px. Top-bar number hidden below lg.
- Announcement marquee: 25px tall, 16px caps text, moves left at ~45px/s, 8 items per strip, two strips.
- Root font size 16px, Tailwind spacing .25rem.

## Text animations
- Title: SplitText lines/words/chars; chars from opacity 0, y 60, scaleX .8, scaleY .5 to normal, .48s, stagger .028, back.out(1.7).
- Paragraph: lines from opacity 0, yPercent 50, .7s, stagger .035, power3.out.
- Big copy helper: words from opacity 0, y 100, scaleX .5, scaleY 1.5, random rotation ±30deg to rest, 1.25s with the overshoot curve, stagger .035, .1s delay.
- The "scattered words" paragraph (with small inline icons between words) sits above the card stack. On the live home page no element carries the big-copy attribute; the visible paragraph uses the title-on-scroll / text-on-scroll helpers. Exact trigger not confirmed. Our build: big-copy word animation fired once when the block is 25% in view.

## Other sections seen
- Announcement bar: a marquee of "Build your own 3-pack & save $4" with a bolt icon between items, dismissible.
- Card stack ("No corn syrup" etc.): cards with a cream header pill stack on scroll, each starting offset (xPercent ±25, rotate ±5deg) and pinned from "top top".

## Our rebuild plan
Same timings, eases and layout; our own brand, copy, logo and photos. Real product photography: cutout bottles and ingredient photos (free licence), prepared to WebP. Display font: a free condensed caps face close to theirs.
