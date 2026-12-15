# 07 Fluid x-ray reveal: busts to skeletons

**Live:** https://mohamedezz524.github.io/effects-lab/effects/07-cursor-paint-reveal/

**Inspired by:** [Building a Dual-Scene Fluid X-Ray Reveal Effect in Three.js](https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/) by Cullen Webber (Codrops, Mar 23, 2026), and its demo [Skeleton Fluid Reveal](https://tympanus.net/Tutorials/SkeletonFluidReveal/). We followed the pipeline the article describes and wrote our own code for three's WebGL renderer. No code or models come from the demo. Study notes: [docs/study/07-codrops-xray-reveal.md](../../docs/study/07-codrops-xray-reveal.md).

The folder keeps its old slug so links stay valid. Round 1 was a product "paint to see inside" hero with drawn art. The reference is a wall of glowing figures with skeletons inside, so this version rebuilds that.

## What it does
1. **Solid scene:** sixteen glowing busts stand in a staggered grid, seen from slightly above through a narrow 17° lens. Their edges glow bright blue, the faces toward the camera stay dark, and fog fades the back rows.
2. **X-ray scene:** the same grid with a skeleton in each bust (skull, neck vertebrae, collarbones, sternum, ribs), lit paler and with no glow.
3. **Fluid mask:** the cursor draws a thick, lagging stroke. Each frame the dark stroke spreads through noisy neighbouring pixels and heals back toward white in about a second. Where the mask is dark, you see the x-ray.
4. **Finish:** glow and scan lines on the solid scene only, then film grain, slight desaturation, navy-lifted blacks and the sRGB curve, which turns the clipped cyan pale.
5. **Camera:** drifts a little with the cursor while it keeps looking at the same point.
6. **Discoverable:** a short scripted stroke runs on load; real input takes over. On touch, drag a finger.

**Reduced motion** (or `?calm`): one still frame with a fixed reveal in the middle. No loop, no drift.

Debug views: `?debug=solid`, `wire`, `mask`, `xray` (all x-ray), `half`.

## Side-by-side check
Original (left) vs ours (right) at 1440x900: at rest, and just after a stroke. The left halves are screenshots of the Codrops demo, shown for comparison only; the models and render belong to the author.

![Skeleton Fluid Reveal vs ours, at rest](compare/07-pair-idle-1440.jpg)

![Skeleton Fluid Reveal vs ours, after a stroke](compare/07-pair-reveal-1440.jpg)

## Differences still left
- **Models:** they built a matched body and skeleton in Blender. We use a public head-and-shoulders scan and a public skull. The neck, collarbones and ribs are simple tubes and discs we build in code, so the rib cage looks schematic up close.
- **Softness:** their figures are blurrier, close to out of focus, and their busts are smoother (no face detail at that blur). Ours keep more face detail and a sharper edge. Their camera also sits closer, so fewer, bigger figures fill the frame.
- **Pose:** their figures are in full profile; ours are turned about 55°, because the scan's back of the head is rough.
- **Renderer:** they use WebGPU and TSL, with WebGL as a fallback branch. We use WebGL and GLSL only, with our own two-level blur standing in for their bloom pass.
- They have no scripted stroke on load.

## Stack
Vite, Three.js (WebGLRenderer, InstancedMesh, ShaderMaterial, ping-pong render targets), GSAP (ticker and the scripted stroke). Font: Space Mono (OFL, Fontsource).

## Media
[tools/prep-07.sh](../../tools/prep-07.sh) downloads both models, simplifies them with glTF-Transform and packs them into position-and-index binaries ([tools/pack-07.mjs](../../tools/pack-07.mjs)). Normals are rebuilt in the browser.

| File | Source | Licence | Size |
|---|---|---|---|
| `media/head.bin` | "Infinite, 3D Head Scan" by Lee Perry-Smith, Infinite Realities, based on a work at triplegangers.com, via the [three.js examples](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 10.6k triangles, 98 KB |
| `media/skull.bin` | "Skattering Skull" by Vladimir Petkovic / Adobe, [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ScatteringSkull) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | 11.3k triangles (from 189k), 111 KB |

The head scan needs attribution wherever the effect ships; the page footer carries it.

## How it works
- `figures.js` turns the packed meshes into geometry. The skeleton is the skull plus generated parts, merged into one geometry, so each scene is one instanced draw call.
- `figureFrag`: edge glow `1 − n·v` mixes a near-black core into the colour, plus a small key light. The body fades out toward the flat cut at the bottom, and fog by view depth.
- `fluidFrag`: the darkest of five samples (the pixel and four neighbours offset by fbm noise) spreads the stroke; `min` with the new stroke darkens it in; `+0.015` a frame heals it.
- `compFrag`: blurred copies of the solid scene at 1/4 and 1/8 size add the glow; a `sin` along y darkens every other line; the mask picks solid or x-ray; then grain, grade and sRGB.

## Porting to Shopify / Salla / Zid
- A hero for a medical, fitness, skincare or tech brand: swap the bust and skeleton for any pair of matched models (shoe and its sole tech, bottle and its formula, phone and its board). Both must share the same origin and scale.
- Models: Draco-compressed `.glb` in the platform's file storage (Shopify Files, Salla or Zid media), not the theme bundle. Keep each under about 300 KB.
- Three.js adds about 150 KB gzip. Import it dynamically when the section nears the viewport, and pause the loop when it scrolls out.
- On phones it runs at DPR 1.5 or below with half-size fluid targets. Keep the still-frame fallback for reduced motion and for devices without WebGL.
