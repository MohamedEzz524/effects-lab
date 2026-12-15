// The whole picture is one WebGL canvas, drawn in two passes.
// Pass 1 composes scene A (the landscape plus two bronze cut-outs) into a
// render target, so pass 2 can read it as a single image.
// Pass 2 is a full-screen shader: the intro tear, the glowing orb, the
// sketch dissolve (white edge lines over a starfield) and scene B growing in.
import * as THREE from 'three';

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tA, tB;
uniform vec2 res;
uniform float time, intro, prog, orb, bAspect, mobile;
uniform vec2 centre;
varying vec2 vUv;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

// Sobel edge strength: the line-sketch look comes from this alone.
float edge(sampler2D t, vec2 uv, vec2 px) {
  float tl = luma(texture2D(t, uv + px * vec2(-1, 1)).rgb);
  float tc = luma(texture2D(t, uv + px * vec2(0, 1)).rgb);
  float tr = luma(texture2D(t, uv + px * vec2(1, 1)).rgb);
  float ml = luma(texture2D(t, uv + px * vec2(-1, 0)).rgb);
  float mr = luma(texture2D(t, uv + px * vec2(1, 0)).rgb);
  float bl = luma(texture2D(t, uv + px * vec2(-1, -1)).rgb);
  float bc = luma(texture2D(t, uv + px * vec2(0, -1)).rgb);
  float br = luma(texture2D(t, uv + px * vec2(1, -1)).rgb);
  float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
  float gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);
  return length(vec2(gx, gy));
}

// Night sky: two layers of dim nebula and three layers of stars, the
// brightest with four-point glints.
vec3 stars(vec2 p) {
  vec3 col = vec3(0.012, 0.016, 0.03);
  float n = fbm(p * 1.6 + vec2(3.1, time * 0.004));
  float n2 = fbm(p * 4.0 - vec2(time * 0.006, 1.7));
  col += vec3(0.17, 0.18, 0.26) * pow(n * n2 * 1.7, 2.2);
  for (int i = 0; i < 3; i++) {
    float s = 38.0 + float(i) * 52.0;
    vec2 g = p * s + float(i) * 17.0;
    vec2 c = floor(g), f = fract(g);
    float h = hash(c);
    if (h > 0.962) {
      vec2 o = vec2(hash(c + 1.3), hash(c + 7.1)) * 0.6 + 0.2;
      vec2 q = abs(f - o);
      float tw = 0.55 + 0.45 * sin(time * (1.2 + h * 3.0) + h * 40.0);
      float core = smoothstep(0.09, 0.0, length(f - o));
      float glint = 0.0;
      if (h > 0.991) glint = 0.6 * (smoothstep(0.5, 0.0, q.x * 26.0 + q.y * 1.2) + smoothstep(0.5, 0.0, q.y * 26.0 + q.x * 1.2));
      col += vec3(1.0, 0.97, 0.92) * (core + glint) * tw * (1.0 - float(i) * 0.25);
    }
  }
  return col;
}

void main() {
  vec2 uv = vUv;
  float asp = res.x / res.y;
  vec2 p = (uv - centre) * vec2(asp, 1.0);
  float R = length(vec2(asp, 1.0)) * 1.05;

  vec3 a = texture2D(tA, uv).rgb;
  vec3 st = stars((uv - 0.5) * vec2(asp, 1.0));
  float linesA = smoothstep(0.10, 0.38, edge(tA, uv, 1.25 / res));

  // Scene B: height-fit on the right on wide screens, its left edge fading
  // into the stars; cover-fit on phones.
  vec2 buv; float bm; vec2 pxB;
  if (mobile > 0.5) {
    float k = asp / bAspect;
    buv = vec2((uv.x - 0.5) * k + 0.5, uv.y);
    bm = 1.0;
    pxB = 1.25 / res * vec2(k, 1.0);
  } else {
    float bw = bAspect / asp;
    buv = vec2((uv.x - (1.0 - bw)) / bw, uv.y);
    bm = smoothstep(0.0, 0.32, buv.x) * step(0.0, buv.x);
    pxB = 1.25 / res * vec2(1.0 / bw, 1.0);
  }
  vec3 b = mix(st, texture2D(tB, clamp(buv, 0.0, 1.0)).rgb, bm);
  float linesB = smoothstep(0.08, 0.32, edge(tB, clamp(buv, 0.0, 1.0), pxB)) * bm;

  // A ragged front grows from the orb. Behind it the painting turns to white
  // lines over the night sky; a second front brings scene B in, first as
  // lines, then fully painted.
  float ang = atan(p.y, p.x);
  float wob = (fbm(vec2(ang * 2.2, length(p) * 3.0) + time * 0.03) - 0.5) * 0.34
            + (noise(vec2(ang * 14.0, time * 0.2)) - 0.5) * 0.05;
  float d = length(p) + wob * smoothstep(0.0, 0.3, length(p)); // no noise at the centre, so d never goes negative
  float p1 = smoothstep(0.0, 0.62, prog);
  float p2 = smoothstep(0.32, 1.0, prog);
  float r1 = p1 * R * 1.15;
  float r2 = p2 * R * 1.25;

  float sk = smoothstep(r1 + 0.02, r1 - 0.18, d) * step(0.0001, p1);
  float deep = smoothstep(r1 - 0.12, r1 - 0.6, d);
  vec3 sketch = mix(a * 0.2 + st * 0.65, st, deep) + vec3(linesA) * (1.0 - deep * 0.8) * 0.9;
  vec3 col = mix(a, sketch, sk);

  float front = exp(-pow((d - r1) / 0.012, 2.0)) * (1.0 - p2) * step(0.0001, p1);
  col += vec3(1.0, 0.98, 0.95) * front * smoothstep(0.55, 0.9, noise(vec2(ang * 60.0, time * 0.5))) * 0.5;

  float inB = smoothstep(r2 + 0.02, r2 - 0.07, d) * step(0.0001, p2);
  vec3 bLook = mix(st + vec3(linesB) * 0.95, b, smoothstep(r2 - 0.03, r2 - 0.32, d));
  col = mix(col, bLook, inB);

  // Orb: a bright ring with a soft core where the figures nearly meet.
  float lo = length(p);
  float ringR = 0.03 + 0.055 * orb;
  float oa = atan(p.y, p.x);
  float ring = exp(-pow((lo - ringR) / (0.004 + 0.006 * orb), 2.0)) * (0.35 + 0.65 * noise(vec2(oa * 9.0, time * 1.5)));
  // Sparks scattered just around the ring.
  float sp = smoothstep(0.82, 1.0, noise(vec2(oa * 70.0, lo * 90.0 - time * 3.0))) * exp(-pow((lo - ringR) / 0.03, 2.0));
  float core = exp(-lo * lo / (0.0003 + 0.0012 * orb));
  col += vec3(1.0, 0.96, 0.88) * (ring * 1.6 + sp * 1.2 + core * 0.45) * orb;

  // Intro: the picture tears open from the middle of a black page.
  vec2 q = (uv - 0.5) * vec2(asp, 1.0);
  float aq = atan(q.y, q.x);
  float tear = (fbm(vec2(aq * 3.0, 1.0) + 3.0) - 0.5) * 0.3
             + (noise(vec2(aq * 60.0, 2.0)) - 0.5) * 0.035
             + (noise(vec2(aq * 220.0, 5.0)) - 0.5) * 0.012;
  float dq = length(q) + tear * smoothstep(0.0, 0.3, length(q));
  float rI = intro * R * 1.3;
  float inside = smoothstep(rI, rI - 0.004, dq) * step(0.0001, intro);
  float fringe = smoothstep(rI - 0.03, rI - 0.006, dq) * inside * (0.6 + 0.4 * noise(vec2(aq * 90.0, 9.0)));
  col = mix(vec3(0.0), col, inside);
  col = mix(col, vec3(0.94, 0.93, 0.9), fringe * 0.9 * (1.0 - smoothstep(0.8, 1.0, intro)));

  gl_FragColor = vec4(col, 1.0);
}`;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export function createStage(canvas, urls, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // textures pass straight through
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);

  // State the page timeline writes; render() reads it.
  const s = { intro: 0, enter: 0, approach: 0, prog: 0, orb: 0, px: 0, py: 0, time: 0 };

  const loader = new THREE.TextureLoader();
  const load = (url, mips = true) => new Promise((resolve, reject) => {
    loader.load(url, (t) => {
      t.generateMipmaps = mips;
      t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
      t.anisotropy = 2;
      resolve(t);
    }, undefined, reject);
  });

  // Pass 1: scene A in CSS pixels, origin at the centre, y up.
  const sceneA = new THREE.Scene();
  const camA = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const plane = new THREE.PlaneGeometry(1, 1);
  const mk = (z) => {
    const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false }));
    m.renderOrder = z;
    sceneA.add(m);
    return m;
  };
  const bg = mk(0);
  const horse = mk(1);
  const mercury = mk(2);
  let rt = null;

  // Pass 2
  const uniforms = {
    tA: { value: null }, tB: { value: null },
    res: { value: new THREE.Vector2(1, 1) },
    time: { value: 0 }, intro: { value: 0 }, prog: { value: 0 }, orb: { value: 0 },
    bAspect: { value: 0.78 }, mobile: { value: 0 },
    centre: { value: new THREE.Vector2(0.5, 0.5) },
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false }));
  const sceneB = new THREE.Scene();
  sceneB.add(quad);
  const camB = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let W = 1, H = 1, aspA = 1.36, aspM = 0.32, aspH = 1.1;
  const isMobile = () => W < 768;

  // Where the two figures sit. Returns CSS-pixel rects (top-left origin) and
  // the orb point between the raised hand and the horse's muzzle.
  function layout() {
    const e = 1 - s.enter;
    const ap = s.approach;
    const m = {}, h = {};
    if (isMobile()) {
      m.h = H * 0.5; m.w = m.h * aspM;
      m.x = W * 0.03 + ap * W * 0.06 - e * W * 0.6 + s.px * 14; m.y = H * 0.3 - ap * H * 0.02 + s.py * 10;
      h.w = W * 0.72; h.h = h.w / aspH;
      h.x = W * 0.34 - ap * W * 0.06 + e * W * 0.7 + s.px * 10; h.y = H * 0.55 + s.py * 8;
    } else {
      m.h = H * 0.8; m.w = m.h * aspM;
      m.x = W * 0.25 - m.w / 2 + ap * W * 0.07 - e * W * 0.45 + s.px * 26; m.y = H * 0.17 - ap * H * 0.03 + s.py * 18;
      h.w = W * 0.36; h.h = h.w / aspH;
      h.x = W * 0.62 - ap * W * 0.05 + e * W * 0.45 + s.px * 18; h.y = H * 0.45 - h.h * 0.38 + ap * H * 0.02 + s.py * 12;
    }
    const hand = { x: m.x + m.w * 0.66, y: m.y + m.h * 0.03 };
    const muzzle = { x: h.x + h.w * 0.07, y: h.y + h.h * 0.38 };
    const orb = { x: hand.x + (muzzle.x - hand.x) * 0.5, y: hand.y + (muzzle.y - hand.y) * 0.45 };
    return { m, h, orb };
  }

  const place = (mesh, x, y, w, hh) => {
    mesh.position.set(x + w / 2 - W / 2, H / 2 - (y + hh / 2), 0);
    mesh.scale.set(w, hh, 1);
  };

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camA.left = -W / 2; camA.right = W / 2; camA.top = H / 2; camA.bottom = -H / 2;
    camA.updateProjectionMatrix();
    rt?.dispose();
    rt = new THREE.WebGLRenderTarget(Math.round(W * dpr), Math.round(H * dpr), { depthBuffer: false });
    uniforms.tA.value = rt.texture;
    uniforms.res.value.set(W, H);
    uniforms.mobile.value = isMobile() ? 1 : 0;
    dirty = true;
  }

  let ready = false;
  let dirty = true;
  const readyP = Promise.all([
    load(isMobile() ? urls.aMobile : urls.a, false),
    load(urls.b, false),
    load(urls.mercury),
    load(urls.horse),
  ]).then(([ta, tb, tm, th]) => {
    bg.material.map = ta; bg.material.transparent = false;
    mercury.material.map = tm;
    horse.material.map = th;
    [bg, mercury, horse].forEach((o) => { o.material.needsUpdate = true; });
    aspA = ta.image.width / ta.image.height;
    aspM = tm.image.width / tm.image.height;
    aspH = th.image.width / th.image.height;
    uniforms.tB.value = tb;
    uniforms.bAspect.value = tb.image.width / tb.image.height;
    ready = true;
    dirty = true;
  });

  let last = {};
  function render(now) {
    if (!ready) return;
    if (!reduced) s.time = now / 1000;
    // Stars and the orb flicker, so those states redraw every frame; the
    // plain painting only redraws when something moved.
    const live = !reduced && (s.prog > 0 || s.orb > 0 || (s.intro > 0 && s.intro < 1));
    const key = `${s.intro}|${s.enter}|${s.approach}|${s.prog}|${s.orb}|${s.px}|${s.py}|${W}|${H}`;
    if (!live && !dirty && key === last.key) return;
    last.key = key;
    dirty = false;

    const { m, h, orb } = layout();
    // Background: cover-fit, with a slow push-in as the figures approach.
    const zoom = 1.04 + s.approach * 0.08 + (1 - s.enter) * 0.06;
    let bw = W, bh = W / aspA;
    if (bh < H) { bh = H; bw = H * aspA; }
    bw *= zoom; bh *= zoom;
    place(bg, (W - bw) / 2 + s.px * 8, (H - bh) / 2 + s.py * 6, bw, bh);
    place(mercury, m.x, m.y, m.w, m.h);
    place(horse, h.x, h.y, h.w, h.h);

    renderer.setRenderTarget(rt);
    renderer.render(sceneA, camA);
    renderer.setRenderTarget(null);

    uniforms.time.value = s.time;
    uniforms.intro.value = s.intro;
    uniforms.prog.value = s.prog;
    uniforms.orb.value = s.orb;
    uniforms.centre.value.set(orb.x / W, 1 - orb.y / H);
    renderer.render(sceneB, camB);
  }

  resize();
  return { state: s, render, resize, ready: readyP, layout };
}
