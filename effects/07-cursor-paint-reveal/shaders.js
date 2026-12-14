// GLSL for the paint reveal. Written in GLSL 1 style; three.js converts it for WebGL 2.

export const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // Smooth value noise, 0..1.
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
`;

/**
 * Mask simulation, run once per frame into the "write" target.
 * prev (advected a little by noise) * decay - fade, plus a soft capsule
 * stamped along the brush segment uFrom -> uTo.
 */
export const simFrag = /* glsl */ `
  precision highp float;
  uniform sampler2D uPrev;
  uniform vec2 uFrom;
  uniform vec2 uTo;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uDecay;
  uniform float uFade;
  uniform float uAspect;
  uniform float uTime;
  uniform float uClear;
  varying vec2 vUv;
  ${noise}

  float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    vec2 asp = vec2(uAspect, 1.0);
    // Sample slightly "upstream" along a slow noise flow, so old paint creeps and curls like liquid.
    vec2 flow = vec2(noise(vUv * asp * 3.0 + uTime * 0.15),
                     noise(vUv * asp * 3.0 + 13.7 - uTime * 0.12)) - 0.5;
    float prev = texture2D(uPrev, vUv - flow * 0.004).r;
    prev = max(prev * uDecay - uFade, 0.0) * (1.0 - uClear);

    // Brush: capsule along the segment, in aspect-corrected space so it stays round.
    float d = segDist(vUv * asp, uFrom * asp, uTo * asp);
    float r = uRadius * (0.8 + 0.4 * noise(vUv * asp * 18.0 + uTime));
    float splat = uStrength * smoothstep(r, r * 0.15, d);

    float m = prev + splat * (1.0 - prev * 0.6); // soft saturation instead of a hard clamp
    gl_FragColor = vec4(min(m, 1.5), 0.0, 0.0, 1.0);
  }
`;

/**
 * Composite: two products (crossfaded by uMix), each with an outer and inner drawing,
 * mixed by a noisy threshold of the mask. The mask gradient bends the image at the edge
 * and a thin bright line marks the liquid front.
 */
export const compFrag = /* glsl */ `
  precision highp float;
  uniform sampler2D uOuter0;
  uniform sampler2D uInner0;
  uniform sampler2D uOuter1;
  uniform sampler2D uInner1;
  uniform sampler2D uMask;
  uniform float uMix;
  uniform float uAspect;
  uniform float uTime;
  uniform vec2 uTexel;
  varying vec2 vUv;
  ${noise}

  vec3 outerAt(vec2 uv) { return mix(texture2D(uOuter0, uv).rgb, texture2D(uOuter1, uv).rgb, uMix); }
  vec3 innerAt(vec2 uv) { return mix(texture2D(uInner0, uv).rgb, texture2D(uInner1, uv).rgb, uMix); }

  void main() {
    vec2 asp = vec2(uAspect, 1.0);
    float m = texture2D(uMask, vUv).r;
    vec2 dx = vec2(uTexel.x * 2.0, 0.0);
    vec2 dy = vec2(0.0, uTexel.y * 2.0);
    vec2 grad = vec2(texture2D(uMask, vUv + dx).r - texture2D(uMask, vUv - dx).r,
                     texture2D(uMask, vUv + dy).r - texture2D(uMask, vUv - dy).r);

    // Noise on the threshold gives the edge its wobbly, liquid outline.
    float nz = noise(vUv * asp * 5.0 + vec2(uTime * 0.2, -uTime * 0.15)) * 0.6
             + noise(vUv * asp * 13.0 - uTime * 0.3) * 0.4;
    float v = m + (nz - 0.5) * 0.35;
    float reveal = smoothstep(0.32, 0.5, v);
    float rim = smoothstep(0.24, 0.36, v) * (1.0 - smoothstep(0.42, 0.56, v));

    vec2 bend = grad * 0.05;
    vec3 a = outerAt(vUv + bend * 0.5);
    vec3 b = innerAt(vUv - bend);
    vec3 col = mix(a, b, reveal);

    vec3 rimCol = mix(vec3(0.62, 1.0, 0.88), vec3(0.6, 0.92, 1.0), uMix);
    col = mix(col, rimCol, rim * 0.5);
    gl_FragColor = vec4(col, 1.0);
  }
`;
