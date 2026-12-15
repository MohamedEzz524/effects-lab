// GLSL for effect 07. Written for three's ShaderMaterial (WebGL2).

export const figureVert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vView;
  varying float vY;
  varying float vDepth;
  void main() {
    mat4 im = mat4(1.0);
    #ifdef USE_INSTANCING
      im = instanceMatrix;
    #endif
    vec4 wp = modelMatrix * im * vec4(position, 1.0);
    vec4 mv = viewMatrix * wp;
    vN = normalize(normalMatrix * mat3(im) * normal);
    vView = -mv.xyz;
    vY = position.y;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// Edge glow: surfaces facing the camera stay near-black, edges go bright.
// A soft key light gives the forms some shape, fog fades far figures to black
// and the torso fades out toward its cut.
export const figureFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uPow;
  uniform float uGain;
  uniform float uLight;
  uniform vec2 uFade;   // local y where the body fades out .. fully in
  uniform vec2 uFog;    // view depth where fog starts .. ends
  uniform vec3 uLightDir;
  varying vec3 vN;
  varying vec3 vView;
  varying float vY;
  varying float vDepth;
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vView);
    if (!gl_FrontFacing) n = -n;
    float f = pow(clamp(1.0 - dot(n, v), 0.0, 1.0), uPow);
    vec3 col = mix(uCore, uColor, f);
    float lam = max(dot(n, normalize(uLightDir)), 0.0);
    col += uColor * lam * uLight;
    col *= smoothstep(uFade.x, uFade.y, vY);
    col *= uGain;
    float fog = smoothstep(uFog.x, uFog.y, vDepth);
    gl_FragColor = vec4(col * (1.0 - fog), 1.0);
  }
`;

export const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { s += a * (vnoise(p) * 2.0 - 1.0); p *= 2.03; a *= 0.5; }
    return s;
  }
`;

// Fluid mask: white = solid scene, black = x-ray. Each frame the darkest of
// five noisy neighbours spreads outward, the new trail is darkened in, and a
// little white is added back so everything heals in about a second.
export const fluidFrag = /* glsl */ `
  uniform sampler2D tPrev;
  uniform sampler2D tInput;
  uniform vec2 uAspect;
  uniform float uHeal;
  varying vec2 vUv;
  ${noise}
  void main() {
    vec2 disp = fbm(vUv * 20.0) * uAspect * 0.01;
    vec3 c = texture2D(tPrev, vUv).rgb;
    c = min(c, texture2D(tPrev, vUv + vec2(disp.x, 0.0)).rgb);
    c = min(c, texture2D(tPrev, vUv - vec2(disp.x, 0.0)).rgb);
    c = min(c, texture2D(tPrev, vUv + vec2(0.0, disp.y)).rgb);
    c = min(c, texture2D(tPrev, vUv - vec2(0.0, disp.y)).rgb);
    c = min(c, texture2D(tInput, vUv).rgb);
    gl_FragColor = vec4(min(vec3(1.0), c + uHeal), 1.0);
  }
`;

export const blurFrag = /* glsl */ `
  uniform sampler2D tSrc;
  uniform vec2 uDir;
  varying vec2 vUv;
  void main() {
    vec3 s = texture2D(tSrc, vUv).rgb * 0.2270270270;
    s += texture2D(tSrc, vUv + uDir * 1.3846153846).rgb * 0.3162162162;
    s += texture2D(tSrc, vUv - uDir * 1.3846153846).rgb * 0.3162162162;
    s += texture2D(tSrc, vUv + uDir * 3.2307692308).rgb * 0.0702702703;
    s += texture2D(tSrc, vUv - uDir * 3.2307692308).rgb * 0.0702702703;
    gl_FragColor = vec4(s, 1.0);
  }
`;

// Final image: glow and scan lines on the solid scene only, the mask picks
// solid or x-ray, then grain, a touch of desaturation, lifted blue blacks
// and the sRGB curve.
export const compFrag = /* glsl */ `
  uniform sampler2D tSolid;
  uniform sampler2D tWire;
  uniform sampler2D tBloomA;
  uniform sampler2D tBloomB;
  uniform sampler2D tMask;
  uniform float uBloom;
  uniform float uTime;
  uniform float uScanFreq;
  uniform float uForce; // debug: 1 shows the x-ray everywhere
  varying vec2 vUv;
  ${noise}
  void main() {
    vec3 solid = texture2D(tSolid, vUv).rgb;
    vec3 glow = texture2D(tBloomA, vUv).rgb * 0.6 + texture2D(tBloomB, vUv).rgb * 0.8;
    solid += glow * uBloom;
    float scan = clamp(sin(vUv.y * uScanFreq), -1.0, 0.0) * -0.15;
    solid *= 1.0 - scan;
    vec3 wire = texture2D(tWire, vUv).rgb;
    float m = max(1.0 - texture2D(tMask, vUv).r, uForce);
    vec3 c = mix(solid, wire, m);
    c -= vnoise(vUv * 2000.0 + uTime * 20.0) * 0.015;
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(vec3(l), c, 0.985);
    c = mix(vec3(0.0, 0.0, 0.2), c, 0.9);
    // Linear to sRGB last, as a colour-managed renderer would: this is what
    // turns the clipped cyan pale and the lifted blacks navy.
    c = max(c, 0.0);
    c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    gl_FragColor = vec4(c, 1.0);
  }
`;
