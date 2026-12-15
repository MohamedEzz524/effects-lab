import"./lab-Fo4H8-cO.js";import{l as be,r as xe,g as l,a as we,S as X,i as ye}from"./lab-BSr92rDW.js";import{W as Ae,e as ke,T as _e,a as ae,O as re,b as se,M as ne,f as Be,V as ie,c as qe,g as Re,L as Se,h as Me}from"./three.module-B08KT9_Y.js";const Le="/effects-lab/assets/horse-DSic4kng.webp",De="/effects-lab/assets/mercury-DWsJs7c8.webp",$e="/effects-lab/assets/scene-a-m-Cj2VWuNt.webp",Te="/effects-lab/assets/scene-a-CYXKb5V9.webp",We="/effects-lab/assets/scene-b-DTzkOhZm.webp",Ce=`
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
}`,Pe=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;function Oe(e,t,{reduced:r=!1}={}){const p=new Ae({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance"});p.outputColorSpace=ke;const f=Math.min(window.devicePixelRatio||1,1.5);p.setPixelRatio(f);const o={intro:0,enter:0,approach:0,prog:0,orb:0,px:0,py:0,time:0},y=new _e,k=(h,c=!0)=>new Promise((n,a)=>{y.load(h,u=>{u.generateMipmaps=c,u.minFilter=c?Re:Se,u.anisotropy=2,n(u)},void 0,a)}),S=new ae,b=new re(-1,1,1,-1,-10,10),fe=new se(1,1),P=h=>{const c=new ne(fe,new qe({transparent:!0,depthTest:!1}));return c.renderOrder=h,S.add(c),c},M=P(0),O=P(1),E=P(2);let _=null;const d={tA:{value:null},tB:{value:null},res:{value:new ie(1,1)},time:{value:0},intro:{value:0},prog:{value:0},orb:{value:0},bAspect:{value:.78},mobile:{value:0},centre:{value:new ie(.5,.5)}},de=new ne(new se(2,2),new Be({uniforms:d,vertexShader:Pe,fragmentShader:Ce,depthTest:!1})),K=new ae;K.add(de);const me=new re(-1,1,1,-1,0,1);let s=1,i=1,z=1.36,H=.32,F=1.1;const U=()=>s<768;function Q(){const h=1-o.enter,c=o.approach,n={},a={};U()?(n.h=i*.5,n.w=n.h*H,n.x=s*.03+c*s*.06-h*s*.6+o.px*14,n.y=i*.3-c*i*.02+o.py*10,a.w=s*.72,a.h=a.w/F,a.x=s*.34-c*s*.06+h*s*.7+o.px*10,a.y=i*.55+o.py*8):(n.h=i*.8,n.w=n.h*H,n.x=s*.25-n.w/2+c*s*.07-h*s*.45+o.px*26,n.y=i*.17-c*i*.03+o.py*18,a.w=s*.36,a.h=a.w/F,a.x=s*.62-c*s*.05+h*s*.45+o.px*18,a.y=i*.45-a.h*.38+c*i*.02+o.py*12);const u={x:n.x+n.w*.66,y:n.y+n.h*.03},B={x:a.x+a.w*.07,y:a.y+a.h*.38},D={x:u.x+(B.x-u.x)*.5,y:u.y+(B.y-u.y)*.45};return{m:n,h:a,orb:D}}const I=(h,c,n,a,u)=>{h.position.set(c+a/2-s/2,i/2-(n+u/2),0),h.scale.set(a,u,1)};function ee(){s=window.innerWidth,i=window.innerHeight,p.setSize(s,i,!1),b.left=-s/2,b.right=s/2,b.top=i/2,b.bottom=-i/2,b.updateProjectionMatrix(),_==null||_.dispose(),_=new Me(Math.round(s*f),Math.round(i*f),{depthBuffer:!1}),d.tA.value=_.texture,d.res.value.set(s,i),d.mobile.value=U()?1:0,L=!0}let te=!1,L=!0;const ve=Promise.all([k(U()?t.aMobile:t.a,!1),k(t.b,!1),k(t.mercury),k(t.horse)]).then(([h,c,n,a])=>{M.material.map=h,M.material.transparent=!1,E.material.map=n,O.material.map=a,[M,E,O].forEach(u=>{u.material.needsUpdate=!0}),z=h.image.width/h.image.height,H=n.image.width/n.image.height,F=a.image.width/a.image.height,d.tB.value=c,d.bAspect.value=c.image.width/c.image.height,te=!0,L=!0});let oe={};function ge(h){if(!te)return;r||(o.time=h/1e3);const c=!r&&(o.prog>0||o.orb>0||o.intro>0&&o.intro<1),n=`${o.intro}|${o.enter}|${o.approach}|${o.prog}|${o.orb}|${o.px}|${o.py}|${s}|${i}`;if(!c&&!L&&n===oe.key)return;oe.key=n,L=!1;const{m:a,h:u,orb:B}=Q(),D=1.04+o.approach*.08+(1-o.enter)*.06;let $=s,q=s/z;q<i&&(q=i,$=i*z),$*=D,q*=D,I(M,(s-$)/2+o.px*8,(i-q)/2+o.py*6,$,q),I(E,a.x,a.y,a.w,a.h),I(O,u.x,u.y,u.w,u.h),p.setRenderTarget(_),p.render(S,b),p.setRenderTarget(null),d.time.value=o.time,d.intro.value=o.intro,d.prog.value=o.prog,d.orb.value=o.orb,d.centre.value.set(B.x/s,1-B.y/i),p.render(K,me)}return ee(),{state:o,render:ge,resize:ee,ready:ve,layout:Q}}be({title:"05 Painting dive: sketch dissolve between scenes",credit:"Shopify Editions Winter '26",creditUrl:"https://www.shopify.com/editions/winter2026"});"scrollRestoration"in history&&(history.scrollRestoration="manual");window.scrollTo(0,0);const W=xe(),m=(e,t=document)=>t.querySelector(e),ue=(e,t=document)=>[...t.querySelectorAll(e)],Ee=Object.assign({"./media/horse.webp":Le,"./media/mercury.webp":De,"./media/scene-a-m.webp":$e,"./media/scene-a.webp":Te,"./media/scene-b.webp":We}),R=e=>Ee[`./media/${e}.webp`],C=Oe(m(".stage"),{a:R("scene-a"),aMobile:R("scene-a-m"),b:R("scene-b"),mercury:R("mercury"),horse:R("horse")},{reduced:W}),g=C.state;l.ticker.add(()=>C.render(performance.now()));const w=we(),A=m(".title-wrap"),ze=m(".card"),Z=m(".card-frame"),He=m(".card-lede"),V=m(".chapters"),T=m(".chapter-title"),Fe=m(".chapter-lede");(function(){let t=7;const r=()=>(t=t*16807%2147483647,t/2147483647),p=[];let f=40;for(let y=0;y<=1440;y+=6+r()*10)f+=(r()-.5)*9+(40-f)*.08,r()>.93&&(f+=(r()-.5)*26),p.push([y,Math.max(6,Math.min(74,f))]);p.push([1440,p[p.length-1][1]]);const o=(y,k)=>`M0 80 L${p.map(([S,b])=>`${S.toFixed(1)} ${(b+y+(r()-.5)*k).toFixed(1)}`).join(" L")} L1440 80Z`;m(".tear-fringe").setAttribute("d",o(-5,5)),m(".tear-paper").setAttribute("d",o(0,0))})();const Ue=e=>Math.min(1,Math.max(0,e)),x=(e,t,r)=>Ue((e-t)/(r-t)),ce=l.parseEase("sine.inOut"),j=l.parseEase("power2.out"),G=(e,t,r)=>e+(t-e)*r;let v=null;function Y(){const e=window.innerHeight,t=window.scrollY/e;g.approach=ce(x(t,0,.8)),g.orb=j(x(t,.6,.85))*(1-x(t,.92,1.12)),g.prog=x(t,.85,1.5),v==null||v.progress(x(t,0,.3));const r=innerWidth<768?e*.2:e*.1;let p;t<1.5?p=G(e*1.02,e*.4,j(x(t,1.1,1.5))):t<2.1?p=G(e*.4,r,ce(x(t,1.5,2.1))):p=r-(t-2.1)*e,l.set(T,{y:p,autoAlpha:t>1.08&&p>-e*.4?1:0});let f;const o=innerWidth<768?e*.52:e*.46;t<2.2?f=G(e*1.05,o,j(x(t,1.8,2.2))):f=o-(t-2.2)*e,l.set(Fe,{y:f,autoAlpha:t>1.78&&f>-e*.6?1:0})}X.create({start:0,end:"max",onUpdate:Y,onRefresh:Y});function N(){v==null||v.revert();const e=innerWidth<768?16:18,t=A.getBoundingClientRect(),r=V.getBoundingClientRect();v=l.timeline({paused:!0}).to(Z,{autoAlpha:0,scale:.96,duration:.6,ease:"power1.in"},0).to(He,{autoAlpha:0,duration:.4},0).to(A,{x:`+=${e-t.left}`,y:`+=${34+e-t.top}`,scale:.66,duration:1,ease:"power2.inOut"},0).to(V,{x:e-r.left,y:innerHeight-e-r.bottom,scale:.8,duration:1,ease:"power2.inOut"},0),Y()}const he=ue(".lines path"),le=ue(".t-grow");function J(){const e=ze.getBoundingClientRect(),t=A.getBoundingClientRect(),r=(innerWidth<768,22);return{x:e.left+r-t.left,y:e.top+r-t.top}}function Ie(){g.intro=1,g.enter=1,l.set(he,{strokeDashoffset:0}),l.set(".lines",{autoAlpha:0});const e=J();l.set(A,{x:e.x,y:e.y}),l.set("[data-card]",{autoAlpha:1}),l.set(Z,{scale:1})}C.ready.then(()=>document.fonts.ready).then(()=>{if(W){Ie(),N();return}document.documentElement.classList.add("is-intro"),w==null||w.stop(),l.set(le,{width:0}),l.set(".t-line",{yPercent:40,autoAlpha:0}),l.timeline({onComplete:()=>{document.documentElement.classList.remove("is-intro"),w==null||w.start(),N()}}).to(he,{strokeDashoffset:0,duration:1.1,ease:"power2.inOut",stagger:.05},0).to(".t-line",{yPercent:0,autoAlpha:1,duration:.8,ease:"expo.out",stagger:.07},.15).to(g,{intro:1,duration:1.5,ease:"power2.inOut"},1.15).to(".lines",{autoAlpha:0,duration:.6},1.35).to(g,{enter:1,duration:1.7,ease:"expo.out"},1.45).to(le,{width:"auto",duration:.9,ease:"expo.out"},1.9).add(()=>{const t=J();l.to(A,{x:t.x,y:t.y,duration:1.1,ease:"expo.inOut"})},2.1).to(Z,{scale:1,duration:1,ease:"expo.out"},2.5).to("[data-card]",{autoAlpha:1,y:0,duration:.8,ease:"power3.out",stagger:.08,startAt:{y:14}},2.75)});if(!W&&!ye()){const e=l.quickTo(g,"px",{duration:1.2,ease:"power3.out"}),t=l.quickTo(g,"py",{duration:1.2,ease:"power3.out"});window.addEventListener("pointermove",r=>{e(r.clientX/innerWidth-.5),t(r.clientY/innerHeight-.5)})}W||X.batch("[data-reveal]",{start:"top 88%",onEnter:e=>l.fromTo(e,{y:28,autoAlpha:0},{y:0,autoAlpha:1,duration:1,ease:"power3.out",stagger:.08})});m(".chapters a").addEventListener("click",e=>{var r;e.preventDefault();const t=innerHeight*1.55;w?w.scrollTo(t,{duration:2}):window.scrollTo({top:t}),(r=T.focus)==null||r.call(T)});let pe;window.addEventListener("resize",()=>{clearTimeout(pe),pe=setTimeout(()=>{if(C.resize(),v){v.revert(),l.set(A,{clearProps:"transform"}),l.set(V,{clearProps:"transform"});const e=J();l.set(A,{x:e.x,y:e.y}),N()}X.refresh()},150)});
