# Media plan for the 01 and 02 rework (awaiting download approval)

All photos come from Unsplash under the Unsplash License: free for commercial use, no attribution required. We will still credit each photographer in the demo README. We download a CDN rendition at 1200px wide (JPEG, about 100 to 300 KB each), not the multi-MB original. Then ffmpeg keys out the white backdrop for the cutouts and writes WebP at q 80 with each file sized to its slot × 1.2.

## 02 Bucks rework: 9 photos, all on plain white backdrops

| File | Unsplash page | Use |
|---|---|---|
| bottle.webp | https://unsplash.com/photos/hhxjE6qjKq0 | Blank amber bottle. Our own SVG label sits on top. |
| peach.webp | https://unsplash.com/photos/rqABly7c9j0 | Whole peach, back layer |
| peach-half.webp | https://unsplash.com/photos/sAjOJNx9XX4 | Peach half, front layer |
| pineapple-wedge.webp | https://unsplash.com/photos/q5uIJgFapEI | Pineapple wedges, front layer |
| pineapple-ring.webp | https://unsplash.com/photos/FmMlzpBbJcg | Pineapple ring, back layer |
| peppers.webp | https://unsplash.com/photos/LTiSeCFK9Ig | Yellow and red peppers |
| chilis.webp | https://unsplash.com/photos/hWoGHRo0ZcU | Red chilis |
| cherries.webp | https://unsplash.com/photos/JLFk320AT3U | Cherry trio |
| cherry.webp | https://unsplash.com/photos/ZMxHvB9J7YU | Single cherry |

We drop stock sauce bottles because every one shows a real brand label (Tabasco, Heinz, Nando's).

## 01 Outfit rework: about 12 photos

These are studio streetwear portraits from one Unsplash search ("black streetwear studio"). They serve as product front shots, hover alt shots and the 6 preloader cards. Before downloading, we confirm the front and alt pairs come from the same shoot and show no third-party logos.
BjJNVibNro0, k9NTIo3w-pg, 3MRevbAozh0, 5gFQzriiBuY, V_GCacVGFYA, nIs-xAS752k, ssq_48Nd2fE, mQ_dXtuoD4g, g_aXoG0kcKI, MoGF3aX09tw, pBN2MDNmxvg, EiYH9QupDIs (each at https://unsplash.com/photos/<id>).

## Fonts
- Inter Tight: the exact body face on Bucks and close to Outfit's grotesk. Installed from npm `@fontsource-variable/inter-tight` (OFL, about 100 KB).
- Bucks display: Anton, which is already installed. It is close to their custom condensed caps face but not rounded.

## Tools
ffmpeg is already on the PC at C:\ffmpeg. We need no new tools.
