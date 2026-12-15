# Study: Codrops "Building a Dual-Scene Fluid X-Ray Reveal Effect in Three.js"

Article: https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/ (Cullen Webber, Mar 23, 2026). Demo: https://tympanus.net/Tutorials/SkeletonFluidReveal/. Source: github.com/cullenwebber/three-skull (`main` is WebGPU/TSL, `webgl` branch has a WebGL take). Read on 2026-12-15 at 1440x900.

## Seen on the demo
- One full-screen canvas (1584x990 at DPR 1.1). Mono UI type (`ui-monospace`) in the corners.
- At rest: big, soft, pale-cyan busts in profile on navy, several rows deep. The front figures are cut by the frame; back rows fade into fog.
- Moving the cursor leaves a ragged dark blob that shows white skeletons (skull, spine, ribs) inside the busts, then heals in about a second.

## Pipeline (from the article)
1. **Trail canvas:** white canvas, one round black stroke from the last to the current lerped cursor position each frame. Line width `max(width × 0.2, 100)`. Opacity fades when the cursor rests.
2. **Fluid:** ping-pong render targets. Each pixel takes the `min` of itself and four neighbours offset by `fbm(uv × 20, 4 octaves) × aspect × 0.01`, then the `min` with the new trail, then `+0.015` toward white.
3. **Scenes:** the same camera, fog (black, 1 to 3), RoomEnvironment at 0.1 and a point light (0.75 at 1, 2, 1) in both. Twelve instances of each model in a hex-staggered grid (Z spacing 0.65 of X). Camera FOV 17°, damped follow of the cursor around a fixed look point.
4. **Material:** Fresnel `1 − n·v` (power 1) mixes core `(0, 0.05, 0.1)` into `(0.2, 0.6, 1.0)`, also used as emissive × 0.75. A smoothstep on local Y fades the torso cut.
5. **Post:** bloom (0.4, radius 0.05) on the solid pass only; scan lines `clamp(sin(y × 1250), −1, 0) × −0.15` subtracted; `mix(solid, wire, 1 − mask)`; grain `0.015`; desaturate to 0.985; `mix(vec3(0, 0, 0.2), c, 0.9)`.

## Our rebuild
- Same pipeline in WebGL and GLSL. Our own blur-based glow replaces the bloom pass, and an explicit sRGB step at the end matches their colour-managed output.
- Models: a CC BY head-and-shoulders scan and a CC0 skull, simplified and packed by `tools/prep-07.sh`. The neck, collarbones, sternum and ribs are generated in code.
