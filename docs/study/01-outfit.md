# Study: Outfit by ++hellohello (https://outfit.hellohello.is/)

Read from the live site's JS and computed styles on 2026-12-15. Parameters in our own words. No code copied.

## Stack
Next.js (Turbopack), GSAP 3.14.2 with ScrollTrigger, CustomEase, useGSAP; Lenis (stopped during the preloader); a page-transition router; Shopify Storefront data. Three themes: red (default), light, dark.

## Design tokens
- Colours: cream `#ede4dd` page, red `#ff0001` text and wordmark, black `#000`, card placeholder `#d2cac3`.
- Type: one grotesk (weights 400, 700, 800), close to Inter Tight / Helvetica Now. Body 16px. Hero meta text 12px bold uppercase. Product title 18px / 20px leading. Category tag 11px uppercase with an 8px dot.
- Layout: page padding 16px (24px from lg). Hero meta grid 8 columns mobile, 16 from md, gap 24px. Product sections: first row a 2-col (mobile) / 4-col (lg) grid, gap 16/24px; then editorial rows on a 16-col grid mixing 3-col and 8-col items (e.g. 3 + 3 + 8, or 5 + 3 + 3), margin-bottom ~136px between rows.

## Preloader (first load)
- Full-screen black layer, cream content. Centre: a stack of 6 portrait photos (aspect 9:12, 12vw wide; 30vw on mobile) piled on top of each other, plus the OUTFIT wordmark SVG (one path per letter, 28rem wide, max 70% on mobile) with `mix-blend-mode: difference` so the cards show through the letters.
- A counter beside the wordmark counts 000 to 100 over 3s, `circ.inOut`, zero-padded to 3 digits. Starts after .4s.
- At the same time (defaults .6s power3.out): photos scale 0 to 1 and rotate to a random -20..20deg, stagger .2 from first; letters rise from yPercent 110 to 0, stagger .2 in random order.
- At 90% of the count: counter slides up and fades (1s circ.inOut); letters exit up to yPercent -120 (1.2s expo.inOut, stagger .08 random); photos scale to 0 with a new random rotation (.6s expo.inOut, stagger .1 from last); the black layer wipes upward with clip-path `inset(0 0 100% 0)` (1.4s power2.inOut, starts 30% in). Scroll unlocks .8s later.
- So the "flicker inside the T" seen at a glance is the photo stack showing through the difference-blended wordmark, not frames inside a letter.

## Hero (after preloader)
- Giant red OUTFIT wordmark SVG full width (viewBox 1391x296), letters rise from yPercent 110 (1.4s power4.out, stagger .06 random).
- A 5px red rule under it scales from 0 to 1 from the left (1.6s expo.out, starts 20% in).
- Meta row items fade up from y 32 (1.4s expo.out, stagger .2); the paragraph splits into lines that rise from yPercent 100 (1.8s expo.out, stagger .15).
- First product row: each card fades up from y 75% (1.2s expo.out, delay .6, stagger .08).

## Product card
- Image aspect 3:4 (source 390x520 on mobile).
- Image reveal when the card enters view (IntersectionObserver): a `#d2cac3` cover slides off to the right (x 100%, .8s expo.out) while the photo comes in from scale 1.4 and x -50% (.8s expo.out); timeline played at .85 speed. Every card runs this reveal through a `data-inview` wrapper (opacity 0 until in view). The grid also toggles an `is-inview` class at ScrollTrigger start "top 75%", once; no CSS uses it.
- Hover: the second photo wipes in left to right with clip-path polygon from zero width to full, scales from 1.2 to 1, and its filter goes from brightness 400% / contrast 150% to normal. 500ms, cubic-bezier(0.87, 0, 0.13, 1). The overexposed start gives the white flash.
- Under the photo: title left, price right (18px), then dot + category (11px uppercase).

## Cursor (desktop only, hidden for touch or width ≤768px)
- 8px red dot that follows the mouse with `expo.out` over .8s.
- Over a product it grows to a 100px red circle with "VIEW MORE" (12px medium uppercase, white) fading in over .4s; size change 200ms ease-in-out.
- Over draggable areas it becomes a 50px outlined ring.

## Links
- Underline hover: a pseudo line max(2px, .1em) at bottom -.1em scales from 0 to 1 from the left, .5s cubic-bezier(.83,0,.17,1).

## Mobile (390)
- Taken from the class rules (the pane could not render 390 frames): preloader photos 30vw, wordmark max 70%; hero meta on 8 columns; first row 2 columns gap 16px; editorial rows on 8 columns; custom cursor off.

## Page transition (for reference)
- Leave: page fades to .9, scales to .9 from the top and moves up 16vh (1s power3.inOut) while a black layer wipes up with clip-path; wordmark letters rise inside it (stagger .06 random). Enter reverses: letters exit up, layer wipes off the top.

## Our rebuild plan
Same timings, eases, grid and cursor; our own brand name and wordmark, our own copy, free-licence apparel photography (two shots per product), and a free grotesk close to theirs.
