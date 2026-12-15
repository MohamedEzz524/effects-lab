# 06 Kinetic type: scroll words with colour trails

**Live:** https://mohamedezz524.github.io/effects-lab/effects/06-kinetic-type-scroll/

**Inspired by:** [Choreographing Kinetic Typography on Scroll with GSAP](https://tympanus.net/codrops/2026/11/10/kinetic-typography-gsap/) by Antoine Wodniack (Codrops, Nov 10, 2026), and its demo [DoNotScroll](https://tympanus.net/Demos/DoNotScroll/). We followed the technique the article teaches and wrote our own code, words and grid. We use no files from the demo, and we don't use its font (PP Frama, licensed to Codrops for that demo only).

Round 1 was five unrelated type scenes. The reference is one short message read word by word, so this version rebuilds that: one technique done the way the demo does it.

## What it does
1. **Intro:** a small mono line, "Read this slowly", sits in the middle of a dark violet grid. It fades out over the first third of the next step.
2. **Three words:** "Read", "This" and "Slowly" each travel up through the screen as you scroll. Each move starts fast, slows almost to a stop at the centre so you can read the word, then speeds off. While it slows, the word zooms from 30% to full size with a snappy custom ease.
3. **Colour trails:** each letter is drawn six times (cream, amber, orange, pink, plum, violet). The copies lag a few frames behind each other, so fast scrolling stretches a trail behind every letter. Letters also lag each other, so each word moves as a wave.
4. **Overlap:** each word's scroll range runs to the top of the next step, so the next word is already rising while the last one leaves.
5. **Ending:** the last word stops at the centre. Scrolling past the end throws a random letter into the air: it dips first, then flies on a ballistic arc with spin and falls off screen. The letter grows back in place.
6. **Grid:** a 24px violet grid drifts at a fifth of the scroll speed.

**Reduced motion:** no smooth scroll, no travel, no trails, no throws. The words sit in the page as plain headings.

## Side-by-side check
Original (left) vs ours (right) at 1440x900: the first word slowing down, the hand-off between words, the ending. The left halves are screenshots of the Codrops demo, shown for comparison only; that page and its type belong to Codrops and the author.

![DoNotScroll vs ours, word slowing at centre](compare/06-pair-hold-1440.jpg)

![DoNotScroll vs ours, hand-off between words](compare/06-pair-handoff-1440.jpg)

![DoNotScroll vs ours, ending](compare/06-pair-end-1440.jpg)

## Differences still left
- **Font:** the demo uses PP Frama Bold, a paid geometric grotesk. We use Outfit ExtraBold (OFL), which comes close but has a narrower O and a different R leg. The mono labels use Space Mono instead of Supply Mono.
- Our words have four to six letters; theirs are two to six ("Do", "Not", "Scroll"). Longer words take a little longer to clear the screen at the hand-off.
- The ending frame shows thrown letters mid-flight. The demo frame on the left was taken with no throw.
- The demo also ships two discarded ending experiments (endless loop, faster letters). We only build the final one.

## Stack
Vite, GSAP 3 (ScrollTrigger, SplitText, CustomEase, SlowMo from EasePack, Physics2DPlugin), Lenis (its `virtual-scroll` event catches wheel and swipe at the end of the page). Fonts: Outfit Variable and Space Mono (OFL, self-hosted via Fontsource).

## Media
None. Type, a canvas grid and CSS colours only.

## How it works
- Each `.step` is 200lvh of scroll. Its inner layer is `position: fixed`, so the words never move with the page; only GSAP moves them.
- One paused timeline per word: ghosts go from `y: +offset` to `-offset` with `slow(0.25, 0.95)` and a 0.005s stagger, plus a `scale: 0.3 → 1` tween from 0.2 to 0.8 with the custom ease. ScrollTrigger's `onUpdate` sets the timeline's progress.
- Ghosts are listed letter by letter, six per letter, so one stagger value builds both the trail inside a letter and the wave across letters.
- Each ghost's `transform-origin` is set to the word's centre (`--ox`), so the word shrinks as one block instead of each letter shrinking in place.
- A thrown letter is a fixed-position clone. SplitText sets `position: relative` inline on every letter, so the clone sets `position: fixed` inline too.

## Porting to Shopify / Salla / Zid
- Good for a short brand statement or a launch teaser: three to five words, one section. Put the words in a repeater block (Shopify blocks, Salla `twilight.json` collection field, Zid Jinja list). The server renders plain `<h2>` text and the script splits it in the browser.
- Each step is 200lvh, so five words means about ten screens of scroll. Keep it short on product pages.
- Arabic: SplitText by chars breaks Arabic letter joins. Split by words instead and drop the per-letter wave. RTL needs no other change.
- In theme editors, re-run the setup on `shopify:section:load` and kill old triggers first; leave out the throw ending inside the editor.
- Keep the reduced-motion branch.
