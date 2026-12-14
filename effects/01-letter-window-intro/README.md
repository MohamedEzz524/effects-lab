# 01 Photo-stack preloader + product grid

Inspired by [Outfit by ++hellohello](https://outfit.hellohello.is/). Our own code, label name (THREAD), copy and photo crops. Full study of the original: [docs/study/01-outfit.md](../../docs/study/01-outfit.md).

The folder keeps its old slug `01-letter-window-intro` so links stay valid. The study showed the original has no letter window: the effect is a photo stack seen through a difference-blended wordmark.

## What it does
- **Preloader**: black screen, six portraits stacked in the centre (9:12, 12vw; 30vw on mobile). Each scales in with a random ±20deg turn (stagger .2). The wordmark letters rise from yPercent 110 in random order, and `mix-blend-mode: difference` lets the photos show through the letters. A counter runs 000 to 100 over 3s (circ.inOut).
- **Exit at 90%**: the counter slides up, letters leave to yPercent -120 (1.2s expo.inOut, random stagger .08), photos scale to 0 from the last one, and the black layer wipes upward with `clip-path: inset(0 0 100% 0)` (1.4s power2.inOut). Scroll unlocks .8s later.
- **Hero**: full-width wordmark letters rise (1.4s power4.out, random stagger .06), a 5px rule grows from the left (1.6s expo.out), meta items fade up from 32px (stagger .2), copy lines rise from their masks (1.8s, stagger .15), and the first row of cards comes up from 75% of their height (1.2s expo.out, delay .6, stagger .08).
- **Card reveal** in view: a #d2cac3 cover slides off right while the photo settles from scale 1.4 and x -50% (.8s expo.out, played at .85 speed).
- **Card hover**: the second photo wipes in left to right with a clip-path polygon, scales 1.2 to 1 and drops from brightness 400% / contrast 150% to normal (500ms cubic-bezier(.87,0,.13,1)). The overexposed start gives the white flash.
- **Cursor**: an 8px red dot follows with expo.out .8s. Over a card it grows to a 100px circle reading VIEW MORE. Off for touch and widths ≤768px.
- **Layout**: 16px page padding (24px from 1024), first row 2 / 4 columns, editorial rows on a 16-column grid (3 + 3 + 8, 5 + 3 + 3) with 136px between rows. Links get a growing underline (.5s cubic-bezier(.83,0,.17,1)).

## Side-by-side check
Original (left) vs ours (right) at 1440x900: the preloader at counter ~030 and the hero at rest. The left halves are screenshots of outfit.hellohello.is, shown here for comparison only; their photos and wordmark belong to ++hellohello.

![Outfit vs our rebuild, preloader at 1440](compare/01-pair-preloader-1440.jpg)

![Outfit vs our rebuild, hero at 1440](compare/01-pair-hero-1440.jpg)

What the pairs showed and what we changed:
- Their wordmark letters sit at normal spacing; ours were tighter. Spacing is now -0.025em.
- Their header links are 16px regular, not small caps; their meta text and paragraph are 11 to 12px. Ours now match.
- Preloader layout, counter position, card stack size and the difference blend match.

## Differences still left
- The editorial rows use our own column starts (1, 5, 9 and 1, 9, 13). The study recorded spans only.
- Their wordmark is a custom-drawn SVG. Ours is Inter Tight 800 text fitted to the width, so the letter shapes differ.
- Their hover shows a second photo of the same garment. Our sources are single shots, so the hover shows a tighter crop of the same photo (the jersey uses a second frame from the same shoot).
- The page transition and the 50px drag ring cursor are not rebuilt (this page has no drag area or second route).
- Their product data and the theme switcher (red, light, dark) are left out; we ship the red theme only.

## Media
Photos from Unsplash (Unsplash License), cropped to 3:4 with [tools/prep-01.sh](../../tools/prep-01.sh): 800x1068 WebP q80 for cards (a 676px display slot × 1.2), 400x534 for the preloader stack.

| Piece | Photo | Photographer |
|---|---|---|
| Long Line Blazer | [BjJNVibNro0](https://unsplash.com/photos/BjJNVibNro0) | GALINA BOGDANOVA |
| Studio Lounge Set | [k9NTIo3w-pg](https://unsplash.com/photos/k9NTIo3w-pg) | Reza Roshan |
| Black Shell Shirt | [3MRevbAozh0](https://unsplash.com/photos/3MRevbAozh0) | Christian Agbede |
| Field Jacket | [nIs-xAS752k](https://unsplash.com/photos/nIs-xAS752k) | McFollis |
| Patchwork Coat | [ssq_48Nd2fE](https://unsplash.com/photos/ssq_48Nd2fE) | Tony Saiko |
| Cobalt Tee | [mQ_dXtuoD4g](https://unsplash.com/photos/mQ_dXtuoD4g) | Superr |
| Gloss Bomber | [g_aXoG0kcKI](https://unsplash.com/photos/g_aXoG0kcKI) | Erwi |
| Number 25 Jersey | [pBN2MDNmxvg](https://unsplash.com/photos/pBN2MDNmxvg), [MoGF3aX09tw](https://unsplash.com/photos/MoGF3aX09tw) | McFollis |

Font: Inter Tight (Fontsource, OFL).
