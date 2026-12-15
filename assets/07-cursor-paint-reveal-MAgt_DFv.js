import"./lab-Fo4H8-cO.js";/* empty css            */import{B as ae,i as _,j as ye,k as J,l as A,m as be,n as we,W as Se,e as Ue,a as $,P as Ae,M as Me,b as Te,O as De,h as k,L as M,H as Be,f as P,V as I,C as Fe,o as Ge,I as ee,D as Ce,p as ze}from"./three.module-B08KT9_Y.js";import{l as Ee,r as Re,i as ke,g as L}from"./lab-BSr92rDW.js";function Pe(e,t=!1){const r=e[0].index!==null,u=new Set(Object.keys(e[0].attributes)),l=new Set(Object.keys(e[0].morphAttributes)),c={},o={},h=e[0].morphTargetsRelative,v=new ae;v.morphTargetsRelative=h;let f=0;for(let i=0;i<e.length;++i){const n=e[i];let a=0,m=0;if(r!==(n.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const s in n.attributes){if(!u.has(s))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+'. All geometries must have compatible attributes; make sure "'+s+'" attribute exists among all geometries, or in none of them.'),null;c[s]===void 0&&(c[s]=[]),c[s].push(n.attributes[s]),a++}if(a!==u.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". Make sure all geometries have the same number of attributes."),null;if(h!==n.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const s in n.morphAttributes){if(!l.has(s))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+".  .morphAttributes must be consistent throughout all geometries."),null;if(n.morphAttributes[s].length!==e[0].morphAttributes[s].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+'. All geometries must have the same number of morph targets for the "'+s+'" morph attribute.'),null;o[s]===void 0&&(o[s]=[]),o[s].push(n.morphAttributes[s]),m++}if(m!==l.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". Make sure all geometries have the same number of morph attributes."),null;if(t){let s;if(r)s=n.index.count;else if(n.attributes.position!==void 0)s=n.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+i+". The geometry must have either an index or a position attribute"),null;v.addGroup(f,s,i),f+=s}}if(r){let i=0;const n=[];for(let a=0;a<e.length;++a){const m=e[a].index;for(let s=0;s<m.count;++s)n.push(m.getX(s)+i);i+=e[a].attributes.position.count}v.setIndex(n)}for(const i in c){const n=te(c[i]);if(!n)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+i+" attribute."),null;v.setAttribute(i,n)}for(const i in o){const n=o[i][0].length;if(n!==0){v.morphAttributes=v.morphAttributes||{},v.morphAttributes[i]=[];for(let a=0;a<n;++a){const m=[];for(let x=0;x<o[i].length;++x)m.push(o[i][x][a]);const s=te(m);if(!s)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+i+" morphAttribute."),null;v.morphAttributes[i].push(s)}}}return v}function te(e){let t,r,u,l=-1,c=0;for(let f=0;f<e.length;++f){const i=e[f];if(t===void 0&&(t=i.array.constructor),t!==i.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(r===void 0&&(r=i.itemSize),r!==i.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(u===void 0&&(u=i.normalized),u!==i.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(l===-1&&(l=i.gpuType),l!==i.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;c+=i.count*r}const o=new t(c),h=new _(o,r,u);let v=0;for(let f=0;f<e.length;++f){const i=e[f];if(i.isInterleavedBufferAttribute){const n=v/r;for(let a=0,m=i.count;a<m;a++)for(let s=0;s<r;s++){const x=i.getComponent(a,s);h.setComponent(a+n,s,x)}}else o.set(i.array,v);v+=i.count*r}return l!==void 0&&(h.gpuType=l),h}async function re(e){const t=await(await fetch(e)).arrayBuffer(),r=new DataView(t),u=r.getUint32(0,!0),l=r.getUint32(4,!0),c=[0,1,2].map(a=>r.getFloat32(8+a*4,!0)),o=[0,1,2].map(a=>r.getFloat32(20+a*4,!0)),h=new Int16Array(t,32,u*3),v=u*6%4?2:0,f=new Uint16Array(t,32+u*6+v,l),i=new Float32Array(u*3);for(let a=0;a<u*3;a++){const m=a%3;i[a]=c[m]+(h[a]+32768)/65535*(o[m]-c[m])}const n=new ae;return n.setAttribute("position",new _(i,3)),n.setIndex(new _(Uint16Array.from(f),1)),n}const ue=e=>{for(const t of Object.keys(e.attributes))t!=="position"&&t!=="normal"&&e.deleteAttribute(t);return e.index||(e=He(e)),e.attributes.normal||e.computeVertexNormals(),e};function He(e){const t=e.attributes.position.count;return e.setIndex([...Array(t).keys()]),e}function le(e,t){e.computeBoundingBox();const r=e.boundingBox,u=r.getCenter(new A);e.translate(-u.x,-u.y,-u.z);const l=t/(r.max.y-r.min.y);return e.scale(l,l,l),e}function Ie(e){const t=le(e.clone(),1);return t.computeVertexNormals(),ue(t)}function Le(e,{skullYaw:t=0,skullPitch:r=0,skullH:u=.44,skullY:l=.215,skullZ:c=-.01}={}){const o=e.clone();o.rotateY(t),o.rotateX(r),le(o,u),o.translate(0,l,c),o.computeVertexNormals();const h=[o],v=(n,a,m=40)=>new be(new we(n),m,a,8,!1),f=(n,a,m)=>new A(n,a,m);for(let n=0;n<10;n++){const a=-.02-n*.05,m=-.07-Math.max(0,n-5)*.012,s=new ye(.034,.037,.034,14);s.translate(0,a,m),h.push(s);const x=new J(.022,.022,.06);x.translate(0,a-.006,m-.05),h.push(x)}for(const n of[-1,1])h.push(v([f(.025*n,-.285,.085),f(.15*n,-.27,.085),f(.28*n,-.26,.02),f(.39*n,-.275,-.04)],.014));const i=new J(.045,.2,.02);i.translate(0,-.39,.1),h.push(i);for(let n=0;n<5;n++){const a=-.31-n*.045,m=.2+Math.sin((n+1)/6*Math.PI)*.1;for(const s of[-1,1])h.push(v([f(.03*s,a+.01,-.12),f(m*.75*s,a+.015,-.14),f(m*s,a-.03,-.02),f(m*.7*s,a-.065,.075),f(.04*s,a-.075,.1)],.01))}return Pe(h.map(ue))}const We=`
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
`,Ve=`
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
`,j=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`,ce=`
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
`,qe=`
  uniform sampler2D tPrev;
  uniform sampler2D tInput;
  uniform vec2 uAspect;
  uniform float uHeal;
  varying vec2 vUv;
  ${ce}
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
`,Oe=`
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
`,je=`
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
  ${ce}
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
`,Ne="/effects-lab/assets/head-Bj8VeqF6.bin",_e="/effects-lab/assets/skull-DriTvc_f.bin";Ee({title:"07 Fluid x-ray reveal: busts to skeletons",credit:"Codrops, Fluid X-Ray Reveal",creditUrl:"https://tympanus.net/codrops/2026/03/23/building-a-dual-scene-fluid-x-ray-reveal-effect-in-three-js/"});const K=new URLSearchParams(location.search),N=Re()||K.has("calm"),G=K.get("debug"),Ye=document.querySelector(".stage");let p;try{p=new Se({canvas:Ye,antialias:!0,powerPreference:"high-performance"})}catch{throw document.querySelector(".fallback").hidden=!1,new Error("WebGL unavailable")}p.outputColorSpace=Ue;p.setClearColor(0,1);p.autoClear=!0;const C=16,F=1.25,Xe=-.95;function ie(e){return new P({vertexShader:We,fragmentShader:Ve,side:Ce,uniforms:{uColor:{value:new A(...e.color)},uCore:{value:new A(0,.05,.1)},uPow:{value:e.pow},uGain:{value:e.gain},uLight:{value:e.light},uFade:{value:new I(-.5,-.22)},uFog:{value:new I(4.6,9)},uLightDir:{value:new A(.6,1,.7)}}})}function ne(e){const t=Math.ceil(Math.sqrt(C)),r=(t-1)*F/2,u=F*.65,l=(Math.ceil(C/t)-1)*u/2,c=new ze;for(let o=0;o<C;o++){const h=o%t,v=Math.floor(o/t),f=v%2===1?F/2:0;c.position.set(h*F-r+f-F*.25,0,v*u-l),c.rotation.set(0,Xe,0),c.updateMatrix(),e.setMatrixAt(o,c.matrix)}e.instanceMatrix.needsUpdate=!0}const me=new $,fe=new $,D=new Ae(17,1,.1,60),$e=new A(0,0,0),B=new A(0,2.4,6.2);class Ke{constructor(){this.canvas=document.createElement("canvas"),this.ctx=this.canvas.getContext("2d"),this.texture=new Ge(this.canvas),this.texture.minFilter=this.texture.magFilter=M,this.texture.generateMipmaps=!1,this.cur=null,this.last=null,this.opacity=0,this.moved=0}resize(t,r){this.canvas.width=t,this.canvas.height=r,this.lineWidth=Math.max(t*.2,100*(t/innerWidth)),this.ctx.fillStyle="#fff",this.ctx.fillRect(0,0,t,r),this.texture.needsUpdate=!0}update(t,r){const u=t*this.canvas.width,l=r*this.canvas.height;if(!this.cur){this.cur={x:u,y:l},this.last={x:u,y:l};return}this.cur.x+=(u-this.cur.x)*.25,this.cur.y+=(l-this.cur.y)*.25;const c=Math.hypot(this.cur.x-this.last.x,this.cur.y-this.last.y);this.opacity=c>.5?Math.min(1,this.opacity+.15):Math.max(0,this.opacity-.05);const{ctx:o,canvas:h}=this;o.fillStyle="#fff",o.fillRect(0,0,h.width,h.height),this.opacity>.01&&(o.beginPath(),o.moveTo(this.last.x,this.last.y),o.lineTo(this.cur.x,this.cur.y),o.lineCap="round",o.lineWidth=this.lineWidth,o.strokeStyle=`rgba(0,0,0,${this.opacity})`,o.stroke()),this.last.x=this.cur.x,this.last.y=this.cur.y,this.texture.needsUpdate=!0}}const R=new Ke,ve=new Me(new Te(2,2)),he=new $;he.add(ve);const Qe=new De(-1,1,1,-1,0,1),Q={minFilter:M,magFilter:M,depthBuffer:!1},z=new k(1,1,{minFilter:M,magFilter:M,samples:4}),W=new k(1,1,{minFilter:M,magFilter:M,samples:4}),g=[0,1,2,3].map(()=>new k(1,1,{...Q,type:Be}));let S=new k(1,1,Q),E=new k(1,1,Q);const V=new P({vertexShader:j,fragmentShader:qe,uniforms:{tPrev:{value:null},tInput:{value:R.texture},uAspect:{value:new I(1,1)},uHeal:{value:.015}}}),T=new P({vertexShader:j,fragmentShader:Oe,uniforms:{tSrc:{value:null},uDir:{value:new I}}}),w=new P({vertexShader:j,fragmentShader:"uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb, 1.0); }",uniforms:{tSrc:{value:null}}}),q=new P({vertexShader:j,fragmentShader:je,uniforms:{tSolid:{value:z.texture},tWire:{value:W.texture},tBloomA:{value:g[1].texture},tBloomB:{value:g[3].texture},tMask:{value:S.texture},uBloom:{value:.9},uTime:{value:0},uScanFreq:{value:1250},uForce:{value:G==="xray"?1:G==="half"?.5:0}}});function U(e,t){ve.material=e,p.setRenderTarget(t),p.render(he,Qe)}function Ze(){p.setClearColor(16777215,1);for(const e of[S,E])p.setRenderTarget(e),p.clear();p.setClearColor(0,1)}function de(){V.uniforms.tPrev.value=S.texture,U(V,E),[S,E]=[E,S],q.uniforms.tMask.value=S.texture}function oe(e,t,r,u,l,c){w.uniforms.tSrc.value=e.texture,U(w,r);for(let o=0;o<2;o++)T.uniforms.tSrc.value=r.texture,T.uniforms.uDir.value.set(c/u,0),U(T,t),T.uniforms.tSrc.value=t.texture,T.uniforms.uDir.value.set(0,c/l),U(T,r)}let y=1,b=1,Z=!1,Y=null,X=null;function pe(){y=innerWidth,b=innerHeight;const e=Math.min(window.devicePixelRatio||1,1.5);p.setPixelRatio(e),p.setSize(y,b,!1);const t=Math.round(y*e),r=Math.round(b*e);z.setSize(t,r),W.setSize(t,r),g[0].setSize(t>>2,r>>2),g[1].setSize(t>>2,r>>2),g[2].setSize(t>>3,r>>3),g[3].setSize(t>>3,r>>3);const u=Math.round(y/2),l=Math.round(b/2);S.setSize(u,l),E.setSize(u,l),R.resize(u,l);const c=l/u;V.uniforms.uAspect.value.set(u<l?1:c,u<l?1/c:1),q.uniforms.uScanFreq.value=r*.9,D.aspect=y/b,B.z=y/b<1?6.2+(1-y/b)*3.5:6.2;for(const o of[Y,X])o==null||o.uniforms.uFog.value.set(B.z-1.6,B.z+2.8);D.updateProjectionMatrix(),Ze()}const d={x:.5,y:.5,tx:.5,ty:.5,live:!1};function ge(e){d.tx=e.clientX/y,d.ty=e.clientY/b,d.live||(d.live=!0,H==null||H.kill())}window.addEventListener("pointermove",ge,{passive:!0});window.addEventListener("pointerdown",ge,{passive:!0});let H=null;function Je(){const e={t:0};H=L.to(e,{t:1,duration:2.6,delay:.6,ease:"sine.inOut",onUpdate:()=>{d.live||(d.tx=.3+e.t*.4,d.ty=.42+Math.sin(e.t*Math.PI*2)*.12)}})}const et=new Fe;function O(){const e=et.getElapsedTime();if(d.x+=(d.tx-d.x)*.06,d.y+=(d.ty-d.y)*.06,D.position.set(B.x+(d.x-.5)*.9,B.y-(d.y-.5)*.5,B.z),D.lookAt($e),N||(R.update(d.tx,d.ty),de()),p.setRenderTarget(z),p.render(me,D),p.setRenderTarget(W),p.render(fe,D),oe(z,g[0],g[1],g[1].width,g[1].height,1.6),oe(g[1],g[2],g[3],g[3].width,g[3].height,1.8),q.uniforms.uTime.value=e,G==="solid"){w.uniforms.tSrc.value=z.texture,U(w,null);return}if(G==="wire"){w.uniforms.tSrc.value=W.texture,U(w,null);return}if(G==="mask"){w.uniforms.tSrc.value=S.texture,U(w,null);return}U(q,null)}function xe(){const{ctx:e,canvas:t}=R;e.fillStyle="#fff",e.fillRect(0,0,t.width,t.height),e.fillStyle="#000",e.beginPath(),e.ellipse(t.width*.5,t.height*.45,t.width*.12,t.height*.2,0,0,Math.PI*2),e.fill(),R.texture.needsUpdate=!0,V.uniforms.uHeal.value=0;for(let r=0;r<24;r++)de();O()}async function tt(){const[e,t]=await Promise.all([re(Ne),re(_e)]);Y=ie({color:[.2,.6,1],pow:1,gain:1.25,light:.2}),X=ie({color:[.75,.88,1],pow:1.6,gain:.75,light:.8});const r=new ee(Ie(e),Y,C),u=new ee(Le(t),X,C);if(ne(r),ne(u),me.add(r),fe.add(u),pe(),Z=!0,N){xe();return}(ke()||!K.has("nodemo"))&&Je(),L.ticker.add(O)}let se;window.addEventListener("resize",()=>{clearTimeout(se),se=setTimeout(()=>{Z&&(pe(),N&&xe())},150)});document.addEventListener("visibilitychange",()=>{N||!Z||(document.hidden?L.ticker.remove(O):L.ticker.add(O))});tt();
