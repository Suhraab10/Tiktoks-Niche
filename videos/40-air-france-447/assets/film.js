// Video 40 „Der Absturz von Air France 447“ (Rekonstruktion nach BEA-Abschlussbericht 2012)
// Low-Poly-Diorama-Stadt (Three.js), tausende Mini-Menschen, Zoom-Fahrten. Alles reine Funktion der Zeit t.
import * as THREE from "./lib/three.module.min.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { T, PK } from "./timing.js";

const W = 1080, H = 1920;
const canvas = document.getElementById("film-canvas");
const fonts = [new FontFace("Mont", "url(assets/fonts/Montserrat900.woff2)", { weight: "900" })];
await Promise.all(fonts.map((f) => f.load().then((x) => document.fonts.add(x)).catch(() => 0)));

// ---------- Hilfen ----------
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = mulberry32(3801);
const rnd = (a = 0, b = 1) => a + (b - a) * R();
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const hsh = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const sm = (u) => u * u * (3 - 2 * u);
const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eout = (u) => 1 - Math.pow(1 - u, 3);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (c) => new THREE.Color(c);
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.5, 9000);
const skyU = { top: { value: C("#6b8fd0") }, hor: { value: C("#f3d2b4") }, sunDir: { value: V(0.5, 0.3, -1).normalize() }, sunCol: { value: C("#ffd2a0") }, stars: { value: 0 },
  time: { value: 0 }, cLit: { value: C("#fff") }, cShade: { value: C("#999") }, cov: { value: 0.5 }, moon: { value: V(-0.3, 0.45, -0.85).normalize() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol, cLit, cShade, moon; uniform float stars, time, cov; varying vec3 p;
    float h3(vec3 q){ return fract(sin(dot(q, vec3(12.9898,78.233,37.719)))*43758.5453); }
    float h2(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
    float n2(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 x){ float v=0., a=0.5; for(int i=0;i<6;i++){ v+=a*n2(x); x=x*2.03+vec2(17.1,9.2); a*=0.5; } return v; }
    void main(){ vec3 d=normalize(p); float h=clamp(d.y*1.6,0.,1.);
      vec3 c=mix(hor,top,pow(h,0.5));
      c=mix(c, hor*1.08+vec3(0.03), exp(-abs(d.y)*14.)*0.6);                     // Dunst-Band am Horizont
      float s=max(dot(d,sunDir),0.);
      c+=sunCol*(smoothstep(0.9993,0.9997,s)*6.+pow(s,400.)*1.2+pow(s,12.)*0.35);  // Sonnenscheibe + Halo
      if(stars>0.){
        vec3 q=floor(d*520.); float r=h3(q); float tw=0.6+0.4*sin(time*3.+r*60.);
        c+=vec3(1.,0.95,0.85)*step(0.993,r)*stars*smoothstep(0.02,0.3,d.y)*(0.3+0.7*h3(q+3.))*tw;
        vec3 q2=floor(d*180.); c+=vec3(0.9,0.95,1.)*step(0.9985,h3(q2+7.))*stars*smoothstep(0.05,0.3,d.y)*1.4;
        float band=exp(-pow((d.x*0.8+d.z*0.6-0.1*d.y)*3.2,2.)); float mw=fbm(d.xz*6.+d.y*3.);
        c+=vec3(0.28,0.22,0.4)*stars*band*smoothstep(0.35,0.8,mw)*smoothstep(0.05,0.5,d.y)*1.6;
        float m=dot(d,moon); c+=vec3(1.,0.97,0.9)*stars*(smoothstep(0.99955,0.9997,m)*2.2+pow(max(m,0.),300.)*0.35+pow(max(m,0.),20.)*0.08);
      }
      if(d.y>0.005){                                                              // Wolken: zwei Schichten, ziehen langsam
        vec2 uv=d.xz/(d.y+0.12);
        float n=fbm(uv*1.3+vec2(time*0.012,time*0.004)); float k=smoothstep(1.-cov,1.-cov+0.28,n);
        float hi=fbm(uv*vec2(0.5,2.4)+vec2(time*0.02,0.)+31.); float ci=smoothstep(0.55,0.85,hi)*0.35*cov;
        float lit=clamp(0.55+0.6*(fbm(uv*1.3+vec2(time*0.012,time*0.004)+sunDir.xz*0.25)-n)*-4.+0.35*pow(s,4.),0.,1.);
        vec3 cc=mix(cShade,cLit,lit)+sunCol*pow(s,6.)*0.35;
        float fade=smoothstep(0.005,0.12,d.y);
        c=mix(c,cc,k*fade*0.92); c=mix(c,cLit*1.05,ci*fade);
      }
      gl_FragColor=vec4(c,1.); }` }));
sky.renderOrder = -1; scene.add(sky);
scene.fog = new THREE.FogExp2("#d9c9c0", 0.0012);
const hemi = new THREE.HemisphereLight("#cfe0ff", "#6a5a50", 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffe0b8", 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
Object.assign(sun.shadow.camera, { near: 1, far: 1400 }); scene.add(sun, sun.target);

// ---------- Tageszeit-Stimmungen ----------
const ENV = {
  morgen: { top: "#6d92d4", hor: "#f5d5b6", fog: "#dccbbd", fd: 0.0011, hs: "#d6e4ff", hg: "#6a5a50", hi: 0.95, sc: "#ffe2bd", si: 2.7, sd: [0.9, 0.45, 0.5], exp: 1.0, st: 0, bl: 0.12 , cl: "#fff1e2", cs: "#a9a9c4", cov: 0.55 },
  mittag: { top: "#5a8ad8", hor: "#e3e9ef", fog: "#cfd8e2", fd: 0.0010, hs: "#dfeaff", hg: "#6a6058", hi: 1.0, sc: "#fff1dc", si: 3.0, sd: [0.45, 1.0, 0.55], exp: 1.0, st: 0, bl: 0.1 , cl: "#ffffff", cs: "#aab7c9", cov: 0.5 },
  abend: { top: "#3f427e", hor: "#f2996a", fog: "#cf8f7c", fd: 0.0013, hs: "#9ba6e0", hg: "#5a4048", hi: 0.75, sc: "#ff9a5a", si: 2.3, sd: [-0.95, 0.22, -0.35], exp: 1.0, st: 0, bl: 0.25 , cl: "#ffb58a", cs: "#6b4e78", cov: 0.62 },
  covid: { top: "#7ea4d6", hor: "#e9edf0", fog: "#d6dde3", fd: 0.0011, hs: "#e4ecf6", hg: "#6c6a68", hi: 1.0, sc: "#fff6ea", si: 2.6, sd: [0.6, 0.9, 0.4], exp: 0.98, st: 0, bl: 0.08 , cl: "#ffffff", cs: "#b3bcc7", cov: 0.42 },
  klar: { top: "#2f73d6", hor: "#cfe2f4", fog: "#d2e2f0", fd: 0.0016, hs: "#dbe9ff", hg: "#6f6450", hi: 1.0, sc: "#fff3dc", si: 2.9, sd: [0.5, 0.8, 0.6], exp: 1.0, st: 0, bl: 0.08 , cl: "#ffffff", cs: "#b9c8d8", cov: 0.32 },
  nacht: { top: "#04071a", hor: "#1f2a50", fog: "#10173a", fd: 0.0012, hs: "#5566b0", hg: "#151524", hi: 1.0, sc: "#9aaae0", si: 0.7, sd: [-0.4, 0.8, 0.3], exp: 1.05, st: 1, bl: 0.7 , cl: "#38457a", cs: "#0b1022", cov: 0.3 },
};
const _a = new THREE.Color(), _b = new THREE.Color();
function applyEnv(k1, k2 = k1, u = 0, fdOverride) {
  const A = ENV[k1], B = ENV[k2], mix = (x, y) => _a.set(x).lerp(_b.set(y), u).clone();
  skyU.top.value.copy(mix(A.top, B.top)); skyU.hor.value.copy(mix(A.hor, B.hor)); scene.fog.color.copy(mix(A.fog, B.fog)); scene.fog.density = fdOverride ?? lerp(A.fd, B.fd, u);
  hemi.color.copy(mix(A.hs, B.hs)); hemi.groundColor.copy(mix(A.hg, B.hg)); hemi.intensity = lerp(A.hi, B.hi, u);
  sun.color.copy(mix(A.sc, B.sc)); sun.intensity = lerp(A.si, B.si, u); skyU.sunCol.value.copy(mix(A.sc, B.sc)).multiplyScalar(lerp(A.st ? 0 : 1, B.st ? 0 : 1, u));
  const sd = V(lerp(A.sd[0], B.sd[0], u), lerp(A.sd[1], B.sd[1], u), lerp(A.sd[2], B.sd[2], u)).normalize(); skyU.sunDir.value.copy(sd); SUNDIR.copy(sd);
  renderer.toneMappingExposure = lerp(A.exp, B.exp, u); skyU.stars.value = lerp(A.st, B.st, u); skyU.cLit.value.copy(mix(A.cl, B.cl)); skyU.cShade.value.copy(mix(A.cs, B.cs)); skyU.cov.value = lerp(A.cov, B.cov, u); bloom.strength = lerp(A.bl, B.bl, u);
}
const SUNDIR = V(0.5, 0.5, 0.5);
function sunFocus(x, y, z, r) { sun.target.position.set(x, y, z); sun.position.set(x + SUNDIR.x * 600, y + SUNDIR.y * 600, z + SUNDIR.z * 600); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }

// ---------- Nachbearbeitung: Vignette, Tilt-Shift (Miniatur-Look), Zoom-Blur ----------
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.2, 0.5, 0.82); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.38 }, dark: { value: 0 }, warm: { value: 0.04 }, grain: { value: 0.01 }, time: { value: 0 }, zb: { value: 0 }, tilt: { value: 1 }, flash: { value: 0 }, sat: { value: 1.08 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, dark, warm, grain, time, zb, tilt, flash, sat; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    void main(){ vec2 uv=vUv; vec3 c;
      float band = tilt*smoothstep(0.2,0.48,abs(uv.y-0.5));
      if(zb>0.002){ vec3 acc=vec3(0.); for(int i=0;i<12;i++){ float k=float(i)/11.; acc+=texture2D(tDiffuse, mix(uv, vec2(0.5,0.5), k*zb*0.14)).rgb; } c=acc/12.; }
      else if(band>0.01){ vec3 acc=vec3(0.); float r=band*0.0065; for(int i=0;i<8;i++){ float a=float(i)*0.785398; acc+=texture2D(tDiffuse, uv+vec2(cos(a),sin(a)*0.5625)*r).rgb; acc+=texture2D(tDiffuse, uv+vec2(cos(a+0.39),sin(a+0.39)*0.5625)*r*0.5).rgb; } c=acc/16.; }
      else c=texture2D(tDiffuse,uv).rgb;
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat);
      c += vec3(warm, warm*0.4, -warm*0.5)*c; vec2 d=uv-.5; d.x*=.62; c*=mix(1.,smoothstep(.85,.2,length(d)),vig);
      c += (h(uv*1000.)-.5)*grain; c*=1.-dark; c=mix(c,vec3(1.),flash); gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Bausteine ----------
const BOXG = new THREE.BoxGeometry(1, 1, 1);
const MC = {};
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return (MC[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, flatShading: true, ...o })); };
function box(w, h, d, c, x, y, z, o = {}) { const m = new THREE.Mesh(BOXG, o.mat || mat(c, o.m)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || scene).add(m); return m; }
function plane(w, d, c, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), o.mat || mat(c, o.m)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; (o.parent || scene).add(m); return m; }
const RED = "#d8483a", BLUE = "#3d6fb6";

// Fassaden-Texturen (Fenster) + Licht-Overlay (leuchtende Fenster nachts)
function facadeTex(rows, cols, glass) {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = glass ? "#d4dee8" : "#f3eee6"; g.fillRect(0, 0, w, h);
    const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * (glass ? 0.08 : 0.22), y = r * rh + rh * (glass ? 0.12 : 0.25), ww = cw * (glass ? 0.84 : 0.56), hh = rh * (glass ? 0.7 : 0.5);
      const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, glass ? "#7f9fc0" : "#6b7c90"); gr.addColorStop(1, glass ? "#4d6a8c" : "#4a5666");
      g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    }
    g.fillStyle = "rgba(0,0,0,0.12)"; for (let r = 1; r < rows; r++) g.fillRect(0, r * rh - 2, w, 3);
  });
}
function litTex(rows, cols, glass, seed) {
  const r0 = mulberry32(seed);
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    const rh = h / rows, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (r0() < 0.32) continue;
      const x = c * cw + cw * (glass ? 0.08 : 0.22), y = r * rh + rh * (glass ? 0.12 : 0.25), ww = cw * (glass ? 0.84 : 0.56), hh = rh * (glass ? 0.7 : 0.5);
      g.fillStyle = r0() < 0.75 ? "#ffc874" : r0() < 0.5 ? "#fff1cf" : "#9fd2ff"; g.fillRect(x, y, ww, hh);
    }
  });
}
const BLD = []; let ANTRED = null;
function addB(x, z, w, d, h, kind = "low", c) {
  const pal = kind === "tower" ? ["#dfe3e8", "#c9d4de", "#e8dfd2", "#b9c8d6", "#d8d0c4", "#a9bccc", "#eadbc9"] : ["#e9c9a0", "#dca27c", "#c98d6a", "#e8d6b6", "#bccace", "#dbb6a2", "#aebfa6", "#e3bc8c", "#cfa9a2", "#f1e2c9", "#c45f4f", "#8fa9c2"];
  BLD.push({ x, z, w, d, h, kind, c: c || pick(pal), seed: Math.floor(R() * 1e6) });
}
function buildCity() {
  const groups = {};
  for (const b of BLD) {
    const floors = Math.max(2, Math.round(b.h / (b.kind === "tower" ? 3.6 : 3.2)));
    const buckets = [2, 3, 4, 5, 6, 8, 10, 13, 17, 22, 28, 36, 44];
    const f = buckets.reduce((p, q) => (Math.abs(q - floors) < Math.abs(p - floors) ? q : p));
    const key = b.kind + f; (groups[key] ||= { kind: b.kind, f, list: [] }).list.push(b);
  }
  const inv = new THREE.MeshBasicMaterial({ visible: false });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const LIT = [];
  for (const k in groups) {
    const g = groups[k], glass = g.kind === "tower", cols = glass ? 6 : 4;
    const side = new THREE.MeshStandardMaterial({ map: facadeTex(g.f, cols, glass), roughness: glass ? 0.5 : 0.85, metalness: glass ? 0.15 : 0 });
    const roof = new THREE.MeshStandardMaterial({ color: "#d9d2c8", roughness: 0.9 });
    const mesh = new THREE.InstancedMesh(BOXG, [side, side, roof, roof, side, side], g.list.length);
    const litM = new THREE.MeshBasicMaterial({ map: litTex(g.f, cols, glass, g.f * 77 + (glass ? 5 : 1)), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    const lit = new THREE.InstancedMesh(BOXG, [litM, litM, inv, inv, litM, litM], g.list.length);
    g.list.forEach((b, i) => {
      m4.compose(V(b.x, b.h / 2, b.z), q, V(b.w, b.h, b.d)); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, C(b.c));
      m4.compose(V(b.x, b.h / 2, b.z), q, V(b.w + 0.08, b.h + 0.02, b.d + 0.08)); lit.setMatrixAt(i, m4); lit.setColorAt(i, C("#000"));
      b.lit = lit; b.li = i; b.rl = hsh(b.seed, 3);
    });
    mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh); lit.renderOrder = 2; scene.add(lit); LIT.push(lit);
  }
  // Details: Dachkante, Dachaufbauten, Wassertanks, Antennen, Läden mit Markisen
  const D = { par: [], rb: [], tank: [], ant: [], shop: [], awn: [] };
  for (const b of BLD) {
    const r = mulberry32(b.seed);
    D.par.push([b.x, b.h + 0.4, b.z, b.w + 0.5, 0.8, b.d + 0.5, "#bdb5aa"]);
    const n = 1 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) { const w = 1.4 + r() * 2.6, d = 1.4 + r() * 2.6, h = 0.8 + r() * 1.6; D.rb.push([b.x + (r() - 0.5) * (b.w - w - 1.2), b.h + 0.8 + h / 2, b.z + (r() - 0.5) * (b.d - d - 1.2), w, h, d, r() < 0.5 ? "#d9d6d0" : "#9da3a8"]); }
    if (b.kind === "low" && r() < 0.4) D.tank.push([b.x + (r() - 0.5) * (b.w - 4), b.h + 2.2, b.z + (r() - 0.5) * (b.d - 4)]);
    if (b.kind === "tower" && r() < 0.6) { const ah = 6 + r() * 16; D.ant.push([b.x + (r() - 0.5) * 3, b.h + 0.8 + ah / 2, b.z + (r() - 0.5) * 3, ah]); }
    if (b.kind === "low" && Math.abs(b.x) < 140 && b.z > -70 && b.z < 300) {
      D.shop.push([b.x, 1.8, b.z, b.w + 0.25, 3.6, b.d + 0.25, r() < 0.5 ? "#39424e" : "#4a3f3a"]);
      D.awn.push([b.x, 3.75, b.z, b.w + 1.6, 0.3, b.d + 1.6, ["#d8483a", "#2f8a4f", "#3d6fb6", "#e9b23a", "#f2efe9", "#8d5fd3"][Math.floor(r() * 6)]]);
    }
  }
  const inst = (list, geo, matl, fn) => { const m = new THREE.InstancedMesh(geo, matl, list.length); list.forEach((e, i) => { fn(e, i, m); }); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const boxFn = (e, i, m) => { m4.compose(V(e[0], e[1], e[2]), q, V(e[3], e[4], e[5])); m.setMatrixAt(i, m4); m.setColorAt(i, C(e[6])); };
  inst(D.par, BOXG, mat("#ffffff"), boxFn); inst(D.rb, BOXG, mat("#ffffff"), boxFn); inst(D.shop, BOXG, mat("#ffffff", { roughness: 0.35, metalness: 0.2 }), boxFn); inst(D.awn, BOXG, mat("#ffffff"), boxFn);
  const tg = new THREE.CylinderGeometry(1.3, 1.3, 2.4, 10); const legG = new THREE.CylinderGeometry(1.0, 1.0, 1.2, 6);
  inst(D.tank, tg, mat("#8a6f5a"), (e, i, m) => { m4.compose(V(e[0], e[1] + 0.6, e[2]), q, V(1, 1, 1)); m.setMatrixAt(i, m4); });
  inst(D.ant, BOXG, mat("#7d8288"), (e, i, m) => { m4.compose(V(e[0], e[1], e[2]), q, V(0.35, e[3], 0.35)); m.setMatrixAt(i, m4); });
  const red = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3020", toneMapped: false }), D.ant.length);
  D.ant.forEach((e, i) => { m4.compose(V(e[0], e[1] + e[3] / 2, e[2]), q, V(1, 1, 1)); red.setMatrixAt(i, m4); }); scene.add(red); ANTRED = red;
  return LIT;
}

function makePlane(tail) {
  const g = new THREE.Group();
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 34, 10), mat("#f5f6f8")); fus.rotation.x = Math.PI / 2; fus.position.y = 3.2; g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.9, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat("#f5f6f8")); nose.rotation.x = Math.PI / 2; nose.position.set(0, 3.2, 17); g.add(nose);
  const tailc = new THREE.Mesh(new THREE.ConeGeometry(1.9, 7, 10), mat("#f5f6f8")); tailc.rotation.x = -Math.PI / 2; tailc.position.set(0, 3.2, -20.5); g.add(tailc);
  const wing = new THREE.Mesh(BOXG, mat("#e4e6ea")); wing.scale.set(38, 0.5, 6); wing.position.set(0, 2.4, 1); g.add(wing);
  const st = new THREE.Mesh(BOXG, mat("#e4e6ea")); st.scale.set(13, 0.4, 3.4); st.position.set(0, 3.6, -19); g.add(st);
  const fin = new THREE.Mesh(BOXG, mat(tail)); fin.scale.set(0.5, 7, 5); fin.position.set(0, 7.2, -19.5); fin.rotation.x = -0.3; g.add(fin);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.5, 8), mat("#c9ccd2")); e.rotation.x = Math.PI / 2; e.position.set(s * 7, 1.4, 3); g.add(e); }
  const stripe = new THREE.Mesh(BOXG, mat(tail)); stripe.scale.set(3.9, 0.5, 30); stripe.position.set(0, 2.2, -1); g.add(stripe);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// ==================== VIDEO 40: Air France 447 – Rekonstruktion ====================
renderer.shadowMap.enabled = false;
camera.far = 40000;
Object.assign(ENV, {
  mond: { top: "#040922", hor: "#1d2b5c", fog: "#18224a", fd: 0.00022, hs: "#6a7cc4", hg: "#0e1224", hi: 0.6, sc: "#c3d0ff", si: 1.7, sd: [-0.55, 0.2, -0.8], exp: 1.12, st: 1, bl: 0.55, cl: "#38457a", cs: "#0b1022", cov: 0 },
  sturm: { top: "#07090f", hor: "#161c28", fog: "#1a1f2b", fd: 0.006, hs: "#4a5878", hg: "#0a0c12", hi: 0.55, sc: "#8090b8", si: 0.35, sd: [-0.3, 0.9, 0.2], exp: 1.12, st: 0, bl: 0.6, cl: "#222", cs: "#111", cov: 0 },
  unten: { top: "#0a0d16", hor: "#161d2c", fog: "#141b28", fd: 0.0009, hs: "#4a5a78", hg: "#05070a", hi: 0.6, sc: "#7d8bb0", si: 0.4, sd: [-0.3, 0.9, 0.2], exp: 1.18, st: 0, bl: 0.6, cl: "#222", cs: "#111", cov: 0 },
  tief: { top: "#010812", hor: "#03263f", fog: "#032236", fd: 0.028, hs: "#3d7ea6", hg: "#01060c", hi: 0.45, sc: "#5fa0c8", si: 0.2, sd: [0.1, 1, 0.1], exp: 1.2, st: 0, bl: 0.5, cl: "#000", cs: "#000", cov: 0 },
  daemmer: { top: "#41569a", hor: "#ffb27a", fog: "#d19c86", fd: 0.0004, hs: "#b8c4ef", hg: "#3a3040", hi: 0.85, sc: "#ffb070", si: 2.3, sd: [-0.92, 0.1, -0.38], exp: 1.0, st: 0, bl: 0.28, cl: "#ffc9a0", cs: "#6b5a88", cov: 0.45 },
});
const TAIL = "#1d3f8f";
const DECK_TOP = 1490, DECK_BASE = 900;

// ---------- Flugbahn (Hermite durch PK) + Lage ----------
function hermite(t, idx) {
  if (t <= PK[0][0]) return PK[0][idx];
  if (t >= PK[PK.length - 1][0]) return PK[PK.length - 1][idx];
  let i = 0; while (i < PK.length - 2 && t > PK[i + 1][0]) i++;
  const [t0, t1] = [PK[i][0], PK[i + 1][0]], p0 = PK[i][idx], p1 = PK[i + 1][idx];
  const sl = (j) => { const a = PK[Math.max(0, j - 1)], b = PK[Math.min(PK.length - 1, j + 1)]; return (b[idx] - a[idx]) / (b[0] - a[0]); };
  const h = t1 - t0, u = (t - t0) / h, m0 = sl(i) * h, m1 = sl(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
}
const heroT = (t) => (t < T.s1 ? t + T.ff : t);
function heroState(t) {
  const x = hermite(t, 1), y = Math.max(0, hermite(t, 2));
  let p = 0.045, r = 0;
  if (t >= T.apoff) {
    p = lerp(0.045, 0.2, sm(ramp(t, T.apoff + 0.5, T.apoff + 2.8))) + 0.03 * Math.sin(t * 0.9) * ramp(t, 17, 20);
    p = lerp(p, 0.28, sm(ramp(t, 24.5, 26.8)));
    r = 0.16 * sm(ramp(t, T.apoff, T.apoff + 0.7)) * (1 - sm(ramp(t, 16.2, 17.6))) + 0.06 * Math.sin(t * 1.6) * ramp(t, 16, 18);
    if (t > T.stall) {
      p = lerp(p, 0.24 + 0.07 * Math.sin(t * 0.7 + 1) + 0.03 * Math.sin(t * 2.3), ramp(t, T.stall, T.stall + 1));
      r = lerp(r, 0.34 * Math.sin((t - 27) * 0.95) + 0.08 * Math.sin(t * 3.1), ramp(t, T.stall, T.stall + 1.5));
      r = lerp(r, 0.34, sm(ramp(t, 43.3, 44.5))); r = lerp(r, 0.09, sm(ramp(t, 46.3, 48.3)));
      p = lerp(p, 0.28, ramp(t, 46, 48));
      const b = ramp(t, T.stall, T.stall + 0.5); p += 0.012 * Math.sin(t * 23) * b; r += 0.015 * Math.sin(t * 19) * b;
    }
  }
  return { x, y, z: 0, pitch: p, roll: r };
}
const _hm = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _he = new THREE.Euler(0, 0, 0, "YXZ");
function heroMatrix(t, out = _hm) { const s = heroState(t); _he.set(-s.pitch, -Math.PI / 2, s.roll); _hq.setFromEuler(_he); return out.compose(V(s.x, s.y, s.z), _hq, V(1, 1, 1)); }
const heroLocal = (t, lx, ly, lz) => V(lx, ly, lz).applyMatrix4(heroMatrix(t, new THREE.Matrix4()));
const heroPos = (t) => { const s = heroState(t); return V(s.x, s.y, s.z); };
const IMP = V(PK[PK.length - 1][1], 0, 0);

// ---------- Held: Airbus-artiges Großraumflugzeug (neutrale Lackierung) ----------
const HERO = new THREE.Group(); scene.add(HERO);
const heroBody = makePlane(TAIL); HERO.add(heroBody);
heroBody.children.forEach((m) => { if (m.scale && m.scale.z === 30) m.material = mat("#d9dde3"); });
const camKey = new THREE.DirectionalLight("#b8c8ff", 0); scene.add(camKey, camKey.target);
const winTex = canvasTex(1024, 32, (g, w, h) => { g.fillStyle = "#151a22"; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { g.fillStyle = hsh(i, 4) < 0.85 ? "#ffd9a0" : "#3a3020"; g.fillRect(i * 16 + 5, 9, 7, 14); } });
for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 0.5), new THREE.MeshBasicMaterial({ map: winTex, toneMapped: false, color: "#cdbb9a" })); m.position.set(sx * 1.92, 3.55, 0.5); m.rotation.y = sx * Math.PI / 2; heroBody.add(m); }
box(3.0, 0.55, 1.0, "#1b2530", 0, 3.75, 16.1, { parent: heroBody, cast: false });
const navG = new THREE.SphereGeometry(0.32, 8, 6), navM = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const nl = (c, x, y, z) => { const m = new THREE.Mesh(navG, navM(c)); m.position.set(x, y, z); heroBody.add(m); return m; };
nl("#ff3020", 19.1, 2.4, 1); nl("#30ff70", -19.1, 2.4, 1);
const STROBE = [nl("#ffffff", 19.1, 2.4, 0.2), nl("#ffffff", -19.1, 2.4, 0.2), nl("#ffffff", 0, 3.4, -24)];
const BEACON = [nl("#ff2010", 0, 5.2, 2), nl("#ff2010", 0, 1.2, 2)];
// Pitot-Sonden (Staurohre) an der Nase – 2× links, 1× rechts
const PITOT = [];
for (const [sx, z] of [[-1, 14.3], [1, 14.3], [1, 13.5]]) {
  const g = new THREE.Group(); g.position.set(sx * 1.84, 2.72, z); heroBody.add(g);
  const mast = new THREE.Mesh(BOXG, mat("#9aa0a8", { metalness: 0.6, roughness: 0.4 })); mast.scale.set(0.34, 0.07, 0.12); mast.position.set(sx * 0.17, 0, 0); g.add(mast);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.55, 8), mat("#c4cad2", { metalness: 0.7, roughness: 0.3 })); tube.rotation.x = Math.PI / 2; tube.position.set(sx * 0.33, 0, 0.2); g.add(tube);
  const ice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), mat("#eaf6ff", { roughness: 0.3, emissive: "#9fc8ff", emissiveIntensity: 0.35 })); ice.position.set(sx * 0.33, 0, 0.42); g.add(ice);
  PITOT.push({ g, ice });
}
// Eiskristalle (im Flugzeug-Koordinatensystem, strömen an der Nase vorbei)
const NCR = 520, CRY = []; for (let i = 0; i < NCR; i++) CRY.push({ x: rnd(-8, 8), y: rnd(-2, 9), o: R() * 60, s: rnd(0.7, 1.3) });
const cryM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.025, 0.8), new THREE.MeshBasicMaterial({ color: "#e3f0ff", toneMapped: false, transparent: true, opacity: 0.75 }), NCR); cryM.frustumCulled = false; HERO.add(cryM);
// Pfeile: Nasenrichtung (grün) vs. Flugrichtung (rot)
function arrow(c) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, depthTest: false });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1, 8), m); s.rotation.x = Math.PI / 2; s.position.z = 0.5; const hd = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 10), m); hd.rotation.x = Math.PI / 2;
  g.add(s, hd); g.sh = s; g.hd = hd; g.m = m; g.renderOrder = 9; s.renderOrder = hd.renderOrder = 9; scene.add(g); g.visible = false; return g; }
const ARN = arrow("#4dff7a"), ARV = arrow("#ff4040");

// ---------- Cockpit (Kind von HERO; +z = vorn, -x = rechts / Co-Pilot) ----------
const CK = new THREE.Group(); HERO.add(CK);
function cbx(w, h, d, c, x, y, z, rx = 0, o = {}) { const m = new THREE.Mesh(BOXG, o.mat || mat(c, o.m)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.x = rx; (o.parent || CK).add(m); return m; }
const EYE = V(-0.62, 3.74, 14.55);
cbx(3.2, 0.1, 3.8, "#2a2c30", 0, 2.15, 14.6);
cbx(3.0, 0.14, 0.36, "#1c1f23", 0, 3.48, 16.03);
const fcuTex = canvasTex(512, 32, (g, w, h) => { g.fillStyle = "#2c3036"; g.fillRect(0, 0, w, h); g.fillStyle = "#0c0d0f"; for (const x of [40, 150, 260, 370]) g.fillRect(x, 6, 70, 18); g.fillStyle = "#f0a020"; g.font = "bold 15px monospace"; ["275", "030", "35000", "----"].forEach((s, i) => g.fillText(s, [44, 154, 264, 374][i], 21)); });
cbx(2.1, 0.17, 0.06, "#30343a", 0, 3.39, 15.84, 0, { mat: new THREE.MeshBasicMaterial({ map: fcuTex, color: "#aaa" }) });
cbx(3.0, 1.0, 0.1, "#30353c", 0, 2.95, 16.02);
cbx(3.0, 0.3, 0.1, "#17191c", 0, 2.3, 16.15);
// Displays (Canvas-Texturen, pro Frame neu gezeichnet)
const DSP = {};
for (const k of ["pfd", "nd", "ec1", "ec2"]) { const c = document.createElement("canvas"); c.width = c.height = 512; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; DSP[k] = { c, g: c.getContext("2d"), tx, m: new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, color: "#e6e6e6" }) }; }
const dispG = new THREE.PlaneGeometry(0.42, 0.42);
for (const [k, x, y] of [["pfd", -1.06, 3.1], ["nd", -0.6, 3.1], ["ec1", 0, 3.2], ["ec2", 0, 2.73], ["nd", 0.6, 3.1], ["pfd", 1.06, 3.1]]) {
  cbx(0.48, 0.48, 0.04, "#101214", x, y, 15.985);
  const m = new THREE.Mesh(dispG, DSP[k].m); m.position.set(x, y, 15.96); m.rotation.y = Math.PI; CK.add(m);
}
// Windschutzscheibe: Rahmen + Pfosten
const SL = -0.503;
cbx(0.07, 1.16, 0.07, "#1a1d21", 0, 4.06, 15.86, SL);
for (const s of [-1, 1]) { cbx(0.24, 1.16, 0.14, "#2a2e34", s * 1.24, 4.06, 15.86, SL); cbx(0.1, 1.15, 3.4, "#454a52", s * 1.58, 2.75, 14.5); cbx(0.1, 0.4, 3.4, "#454a52", s * 1.58, 4.52, 14.5); cbx(0.12, 0.95, 0.12, "#2a2e34", s * 1.56, 3.9, 14.15); cbx(0.12, 0.95, 0.16, "#2a2e34", s * 1.5, 3.9, 15.85); }
cbx(3.3, 0.14, 0.55, "#24272c", 0, 4.6, 15.5);
cbx(3.3, 0.1, 2.8, "#454a52", 0, 4.74, 14.1);
const ovTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#3a3f47"; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let y = 10; y < h - 10; y += 22) for (let x = 10; x < w - 10; x += 20) { if (r() < 0.25) continue; g.fillStyle = "#1c1e22"; g.fillRect(x, y, 14, 12); if (r() < 0.25) { g.fillStyle = r() < 0.5 ? "#7cf2ff" : "#ffffff"; g.fillRect(x + 2, y + 2, 10, 3); } } });
cbx(1.6, 0.08, 1.7, "#fff", 0, 4.66, 14.35, 0.12, { mat: new THREE.MeshStandardMaterial({ map: ovTex, roughness: 0.7, emissive: "#ffffff", emissiveMap: ovTex, emissiveIntensity: 0.18 }) });
cbx(0.72, 0.85, 1.6, "#2e3238", 0, 2.6, 14.9);
for (const s of [-1, 1]) { cbx(0.07, 0.3, 0.07, "#c9ccd0", s * 0.1, 3.14, 15.12, 0.35); cbx(0.12, 0.08, 0.1, "#202225", s * 0.1, 3.3, 15.18); cbx(0.44, 0.8, 1.7, "#2e3238", s * 1.3, 2.62, 14.85); }
// Rückwand mit offener Tür
cbx(1.2, 2.5, 0.1, "#454a52", 1.0, 3.45, 13.0); cbx(1.2, 2.5, 0.1, "#454a52", -1.0, 3.45, 13.0); cbx(0.8, 0.4, 0.1, "#454a52", 0, 4.5, 13.0);
cbx(0.9, 2.6, 0.1, "#1b1b1d", 0, 3.4, 11.9); cbx(0.06, 2.1, 0.8, "#59606a", 0.43, 3.25, 12.55);
const doorL = new THREE.PointLight("#ffe2b0", 1.6, 3, 1); doorL.position.set(0, 4.2, 12.3); CK.add(doorL);
// Sitz links + Pilot (PNF)
cbx(0.56, 0.12, 0.56, "#2d343e", 0.62, 2.95, 14.25); cbx(0.56, 0.95, 0.12, "#2d343e", 0.62, 3.48, 13.93);
function pilot(standing) {
  const g = new THREE.Group(); const p = (w, h, d, c, x, y, z, par = g) => { const m = new THREE.Mesh(BOXG, mat(c)); m.scale.set(w, h, d); m.position.set(x, y, z); par.add(m); return m; };
  p(0.44, 0.6, 0.26, "#eef1f5", 0, 0.3, 0); p(0.13, 0.04, 0.2, "#1d2438", 0.17, 0.61, 0); p(0.13, 0.04, 0.2, "#1d2438", -0.17, 0.61, 0); p(0.045, 0.4, 0.02, "#1d2438", 0, 0.38, 0.135);
  const head = new THREE.Group(); head.position.set(0, 0.8, 0); g.add(head);
  p(0.1, 0.1, 0.1, "#d4a07a", 0, -0.13, 0, head); p(0.22, 0.26, 0.24, "#d9a77f", 0, 0.02, 0, head); p(0.235, 0.09, 0.255, "#2b211c", 0, 0.14, -0.015, head);
  p(0.04, 0.03, 0.01, "#1a1a1a", 0.05, 0.05, 0.121, head); p(0.04, 0.03, 0.01, "#1a1a1a", -0.05, 0.05, 0.121, head); p(0.07, 0.015, 0.01, "#7a4a3a", 0, -0.05, 0.121, head);
  p(0.26, 0.03, 0.05, "#111", 0, 0.19, 0, head); p(0.05, 0.11, 0.11, "#111", 0.13, 0.03, 0, head); p(0.05, 0.11, 0.11, "#111", -0.13, 0.03, 0, head); p(0.02, 0.02, 0.17, "#111", 0.1, -0.06, 0.09, head);
  const aL = new THREE.Group(), aR = new THREE.Group(); aL.position.set(0.27, 0.55, 0); aR.position.set(-0.27, 0.55, 0); g.add(aL, aR);
  for (const a of [aL, aR]) { p(0.11, 0.34, 0.11, "#eef1f5", 0, -0.17, 0, a); p(0.1, 0.3, 0.1, "#eef1f5", 0, -0.45, 0.1, a).rotation.x = -0.9; p(0.08, 0.1, 0.08, "#d9a77f", 0, -0.55, 0.28, a); }
  if (standing) { p(0.17, 0.85, 0.18, "#1d2438", 0.1, -0.42, 0); p(0.17, 0.85, 0.18, "#1d2438", -0.1, -0.42, 0); }
  else { p(0.17, 0.15, 0.48, "#1d2438", 0.1, -0.02, 0.22); p(0.17, 0.15, 0.48, "#1d2438", -0.1, -0.02, 0.22); p(0.15, 0.5, 0.15, "#1d2438", 0.1, -0.3, 0.44); p(0.15, 0.5, 0.15, "#1d2438", -0.1, -0.3, 0.44); }
  g.head = head; g.aL = aL; g.aR = aR; CK.add(g); return g;
}
const PNF = pilot(false); PNF.position.set(0.62, 3.03, 14.25);
const CAPT = pilot(true); CAPT.position.set(0.05, 3.08, 12.6);
// Sidestick rechts + Arm aus der Ich-Perspektive
const STK = new THREE.Group(); STK.position.set(-1.3, 3.02, 15.12); CK.add(STK);
cbx(0.16, 0.03, 0.16, "#1a1b1e", 0, 0, 0, 0, { parent: STK });
const stkS = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 8), mat("#1a1b1e")); stkS.position.y = 0.1; STK.add(stkS);
const stkH = new THREE.Mesh(BOXG, mat("#26282c")); stkH.scale.set(0.07, 0.13, 0.08); stkH.position.y = 0.25; STK.add(stkH);
const ARM = [cbx(1, 1, 1, "#a9b0ba", 0, 0, 0), cbx(1, 1, 1, "#a9b0ba", 0, 0, 0), cbx(1, 1, 1, "#d9a77f", 0, 0, 0)];
const _zA = V(0, 0, 1);
function limb(m, a, b, th) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(_zA, d.normalize()); m.scale.set(th, th, L); }
// Warnleuchten Glareshield
const mwTex = (txt, c) => canvasTex(128, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#000"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; txt.split(" ").forEach((s, i) => g.fillText(s, 64, 28 + i * 22)); });
const MW = [], MCL = [];
for (const s of [-1, 1]) { MW.push(cbx(0.13, 0.07, 0.03, "#fff", s * 0.95, 3.6, 15.84, -0.3, { mat: new THREE.MeshBasicMaterial({ map: mwTex("MASTER WARN", "#ff2a1a"), toneMapped: false }) }));
  MCL.push(cbx(0.13, 0.07, 0.03, "#fff", s * 0.95 - s * 0.16, 3.6, 15.84, -0.3, { mat: new THREE.MeshBasicMaterial({ map: mwTex("MASTER CAUT", "#ffb21a"), toneMapped: false }) })); }
const ckLight = new THREE.PointLight("#ffd8a8", 1.7, 7, 1); ckLight.position.set(0, 4.35, 14.4); CK.add(ckLight);
const redL = new THREE.PointLight("#ff2a1a", 0, 4, 1); redL.position.set(-0.4, 3.75, 15.2); CK.add(redL);
// Scheiben-Overlay: Elmsfeuer + Regen
const WS = document.createElement("canvas"); WS.width = 512; WS.height = 256; const wsG = WS.getContext("2d"); const wsTx = new THREE.CanvasTexture(WS); wsTx.colorSpace = THREE.SRGBColorSpace;
const wsM = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.16), new THREE.MeshBasicMaterial({ map: wsTx, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
wsM.position.set(0, 4.06, 15.88); wsM.rotation.x = SL; CK.add(wsM);

// ---------- Anzeigen zeichnen ----------
const altM = (y) => (y > 1750 ? 10670 + (y - 1750) * 8.667 : y * 6.097);
const vsAt = (t) => (hermite(t + 0.05, 2) - hermite(t - 0.05, 2)) * 10;
function iasAt(t) {
  if (t < T.apoff) return 275 + Math.sin(t * 2) * 1.5;
  if (t < T.apoff + 0.5) return lerp(275, 60, ramp(t, T.apoff, T.apoff + 0.5));
  if (t < 17.8) return null;
  if (t < 27) return lerp(215, 180, ramp(t, 17.8, 27)) + Math.sin(t * 5) * 3;
  if (t < 33) return lerp(180, 95, ramp(t, 27, 33)) + Math.sin(t * 7) * 6;
  return Math.sin(t * 2.1) > 0.2 ? null : 60 + Math.sin(t * 9) * 10;
}
function drawPFD(g, t) {
  const s = heroState(t); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  g.save(); g.beginPath(); g.rect(130, 92, 250, 300); g.clip(); g.translate(255, 242); g.rotate(-s.roll); g.translate(0, s.pitch * 57.3 * 7);
  g.fillStyle = "#2f8bd8"; g.fillRect(-500, -900, 1000, 900); g.fillStyle = "#7c4a22"; g.fillRect(-500, 0, 1000, 900);
  g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(-500, 0); g.lineTo(500, 0); g.stroke(); g.lineWidth = 2; g.fillStyle = "#fff"; g.font = "bold 17px sans-serif"; g.textAlign = "center";
  for (let d = -40; d <= 40; d += 5) { if (!d) continue; const y = -d * 7, w = d % 10 === 0 ? 70 : 34; g.beginPath(); g.moveTo(-w / 2, y); g.lineTo(w / 2, y); g.stroke(); if (d % 10 === 0) { g.fillText(Math.abs(d), -w / 2 - 18, y + 6); g.fillText(Math.abs(d), w / 2 + 18, y + 6); } }
  g.restore();
  g.strokeStyle = "#000"; g.lineWidth = 11; const sym = () => { g.beginPath(); g.moveTo(170, 242); g.lineTo(228, 242); g.lineTo(228, 258); g.moveTo(340, 242); g.lineTo(282, 242); g.lineTo(282, 258); g.stroke(); };
  sym(); g.strokeStyle = "#ffd21a"; g.lineWidth = 6; sym(); g.fillStyle = "#ffd21a"; g.fillRect(249, 237, 12, 12);
  g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(255, 242, 135, -Math.PI * 0.75, -Math.PI * 0.25); g.stroke();
  // Geschwindigkeitsband
  const ias = iasAt(t); g.fillStyle = "#3b4048"; g.fillRect(18, 92, 94, 300);
  if (ias == null) { g.fillStyle = "#ff3030"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("SPD", 65, 258); }
  else {
    g.save(); g.beginPath(); g.rect(18, 92, 94, 300); g.clip(); g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.font = "bold 22px sans-serif"; g.textAlign = "right";
    for (let v = Math.floor((ias - 70) / 10) * 10; v <= ias + 70; v += 10) { const y = 242 - (v - ias) * 2.4; g.beginPath(); g.moveTo(96, y); g.lineTo(112, y); g.stroke(); if (v % 20 === 0) g.fillText(v, 90, y + 8); }
    if (t > 22) { const yb = 242 - (150 - ias) * 2.4; for (let y = yb; y < 400; y += 16) { g.fillStyle = (Math.floor((y - yb) / 16) % 2) ? "#000" : "#ff2020"; g.fillRect(100, y, 12, 16); } }
    g.restore(); g.fillStyle = "#ffd21a"; g.fillRect(100, 240, 30, 4);
  }
  // Höhenband
  const ft = altM(s.y) * 3.281; g.fillStyle = "#3b4048"; g.fillRect(398, 92, 82, 300);
  g.save(); g.beginPath(); g.rect(398, 92, 82, 300); g.clip(); g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.textAlign = "left";
  for (let v = Math.floor((ft - 700) / 100) * 100; v <= ft + 700; v += 100) { const y = 242 - (v - ft) * 0.22; g.beginPath(); g.moveTo(398, y); g.lineTo(410, y); g.stroke(); if (v % 500 === 0) g.fillText(String(Math.round(v / 100)).padStart(3, "0"), 414, y + 7); }
  g.restore(); g.fillStyle = "#000"; g.fillRect(392, 222, 100, 40); g.strokeStyle = "#ffd21a"; g.lineWidth = 3; g.strokeRect(392, 222, 100, 40);
  g.fillStyle = "#3dff6a"; g.font = "bold 26px monospace"; g.textAlign = "center"; g.fillText(String(Math.max(0, Math.round(ft / 20) * 20)), 442, 251);
  const vs = vsAt(t), fpm = vs > 0 ? Math.min(7000, vs * 500) : Math.max(-10900, vs * 109);
  if (Math.abs(fpm) > 300) { g.fillStyle = fpm < -6000 ? "#ffb21a" : "#3dff6a"; g.font = "bold 22px monospace"; g.fillText((fpm > 0 ? "+" : "") + Math.round(fpm / 100), 498 - 6, fpm > 0 ? 120 : 380); }
  // FMA
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 84); g.strokeStyle = "#777"; g.lineWidth = 2; for (const x of [100, 200, 300, 400]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x, 78); g.stroke(); }
  g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillStyle = "#3dff6a";
  g.fillText(t < T.apoff ? "SPEED" : "", 50, 32); g.fillText("ALT CRZ", 150, 32); g.fillText("NAV", 250, 32);
  g.fillStyle = "#fff"; if (t < T.apoff) g.fillText("AP1", 450, 26); g.fillText("1FD2", 450, 50); if (t < T.apoff) g.fillText("A/THR", 450, 74);
  if (t > T.apoff + 0.3) { g.fillStyle = "#ffb21a"; g.fillText("MAN", 50, 32); g.fillText("THR", 50, 56); if (Math.floor(t * 2) % 2 || t > 20) { g.font = "bold 22px sans-serif"; g.fillText("ALTN LAW", 255, 422); } }
  // Kurs
  g.fillStyle = "#3b4048"; g.fillRect(140, 445, 230, 50); g.fillStyle = "#fff"; g.font = "bold 20px sans-serif";
  for (let h = 0; h < 6; h++) g.fillText(String((1 + h) % 36).padStart(2, "0"), 160 + h * 38 - ((t * 3) % 38), 478);
  g.fillStyle = "#ffd21a"; g.fillRect(253, 445, 4, 22);
}
const WX = []; { const r = mulberry32(912); for (let i = 0; i < 34; i++) WX.push({ x: 600 - r() * 4600, z: (r() - 0.5) * 1400, r: 60 + r() * 220, k: r() }); }
function drawND(g, t) {
  const s = heroState(t); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  const cx = 256, cy = 430, sc = 330 / 1600;
  g.save(); g.beginPath(); g.arc(cx, cy, 335, Math.PI, 2 * Math.PI); g.lineTo(cx + 335, cy + 40); g.lineTo(cx - 335, cy + 40); g.clip();
  for (const w of WX) { const f = s.x - w.x, l = w.z - s.z, px = cx - l * sc, py = cy - f * sc, rr = w.r * sc * 1.2;
    for (const [c, k] of [["#1fbf3a", 1], ["#e8d21a", 0.62], ["#e0201a", 0.3 * (w.k > 0.4 ? 1 : 0)]]) { if (!k) continue; g.fillStyle = c; g.beginPath(); g.ellipse(px, py, rr * k, rr * k * 0.75, w.k * 3, 0, 7); g.fill(); } }
  g.restore();
  g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 335, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.setLineDash([6, 8]); g.beginPath(); g.arc(cx, cy, 168, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#fff"; g.font = "bold 20px sans-serif"; g.textAlign = "center";
  for (let a = -40; a <= 40; a += 10) { const r = (a - 90) * Math.PI / 180; g.beginPath(); g.moveTo(cx + Math.cos(r) * 335, cy + Math.sin(r) * 335); g.lineTo(cx + Math.cos(r) * 318, cy + Math.sin(r) * 318); g.stroke(); if (a % 30 === 0) g.fillText(String(((3 + a / 10) + 36) % 36), cx + Math.cos(r) * 300, cy + Math.sin(r) * 300 + 7); }
  g.strokeStyle = "#3dff6a"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, 40); g.stroke();
  g.fillStyle = "#ff4dff"; g.save(); g.translate(cx, 150); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); g.fillText("TASIL", cx + 46, 157);
  g.strokeStyle = "#ffd21a"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 34, cy - 8); g.lineTo(cx + 34, cy - 8); g.moveTo(cx, cy - 30); g.lineTo(cx, cy + 24); g.moveTo(cx - 14, cy + 18); g.lineTo(cx + 14, cy + 18); g.stroke();
  g.textAlign = "left"; g.font = "bold 20px sans-serif"; g.fillStyle = "#fff"; g.fillText("GS", 12, 28); g.fillText("TAS", 92, 28); g.fillStyle = "#3dff6a";
  const ias = iasAt(t) ?? 60; g.fillText(Math.round(ias * 1.75), 44, 28); g.fillText(Math.round(ias * 1.78), 136, 28);
  g.textAlign = "right"; g.fillStyle = "#ff4dff"; g.fillText("TASIL", 500, 28); g.fillStyle = "#fff"; g.fillText("02:20", 500, 52);
}
function drawEC1(g, t) {
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512); g.lineWidth = 4;
  for (const [cx, n] of [[150, 1], [362, 2]]) { const v = t < T.apoff ? 0.82 : t < 22 ? 0.82 + 0.1 * ramp(t, 17, 19) : t < 31 ? 0.95 : 0.98; g.strokeStyle = "#fff"; g.beginPath(); g.arc(cx, 120, 72, Math.PI * 0.8, Math.PI * 2.05); g.stroke();
    g.strokeStyle = "#3dff6a"; g.beginPath(); g.moveTo(cx, 120); const a = Math.PI * 0.8 + v * Math.PI * 1.25; g.lineTo(cx + Math.cos(a) * 66, 120 + Math.sin(a) * 66); g.stroke();
    g.fillStyle = "#3dff6a"; g.font = "bold 28px monospace"; g.textAlign = "center"; g.fillText((v * 104).toFixed(1), cx, 178); g.fillStyle = "#4cc9ff"; g.font = "bold 18px sans-serif"; g.fillText("N1 %", 256, 128); }
  g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 300); g.lineTo(502, 300); g.stroke();
  g.textAlign = "left"; g.font = "bold 23px monospace";
  if (t >= T.apoff) {
    const L = [["AUTO FLT AP OFF", "#ff3030", Math.floor(t * 3) % 2 || t > 18], ["AUTO FLT A/THR OFF", "#ffb21a", t > T.apoff + 0.6], ["F/CTL ALTN LAW", "#ffb21a", t > T.apoff + 1.2], ["  (PROT LOST)", "#ffb21a", t > T.apoff + 1.2], ["NAV ADR DISAGREE", "#ffb21a", t > 30]];
    L.forEach(([s, c, on], i) => { if (on) { g.fillStyle = c; g.fillText(s, 20, 336 + i * 32); } });
  } else { g.fillStyle = "#3dff6a"; g.fillText("SEAT BELTS", 290, 336); g.fillText("NO SMOKING", 290, 368); }
}
function drawEC2(g, t) {
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512); g.font = "bold 22px monospace"; g.textAlign = "left";
  g.fillStyle = "#4cc9ff"; g.fillText("CRUISE", 196, 40); g.fillStyle = "#fff"; g.fillText("F.USED", 30, 110); g.fillText("CAB V/S", 30, 230); g.fillText("TAT", 30, 430); g.fillText("SAT", 30, 470); g.fillText("UTC", 330, 450);
  g.fillStyle = "#3dff6a"; g.fillText("27180 KG", 210, 110); g.fillText("0 FT/MIN", 210, 230); g.fillText("-22 °C", 100, 430); g.fillText("-40 °C", 100, 470);
  const rs = 7805 + (t - T.apoff) * 7.9; g.fillText("0" + Math.floor(rs / 3600) + ":" + String(Math.floor(rs / 60) % 60).padStart(2, "0"), 400, 450);
}
function drawWS(t, elmo, rain) {
  wsG.clearRect(0, 0, 512, 256);
  if (elmo > 0) { const r = mulberry32(Math.floor(t * 14)); wsG.lineWidth = 1.6;
    for (let i = 0; i < 16; i++) { let x = r() < 0.5 ? (r() < 0.5 ? 4 : 508) : r() * 512, y = r() < 0.5 ? 252 : r() * 256; wsG.strokeStyle = `rgba(${150 + r() * 60},${120 + r() * 60},255,${(0.5 + r() * 0.5) * elmo})`; wsG.beginPath(); wsG.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 40 + (256 - x) * 0.06; y += (r() - 0.5) * 30 + (128 - y) * 0.06; wsG.lineTo(x, y); } wsG.stroke(); } }
  if (rain > 0) { const r = mulberry32(31); for (let i = 0; i < 220; i++) { const x = r() * 512, sp = 200 + r() * 400, y = 256 - ((r() * 256 + t * sp) % 290), L = 8 + r() * 26;
      wsG.strokeStyle = `rgba(190,205,230,${0.35 * rain})`; wsG.lineWidth = 1.2; wsG.beginPath(); wsG.moveTo(x, y); wsG.lineTo(x + (r() - 0.5) * 6, y + L); wsG.stroke(); }
    for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 256, ph = (t * 3 + r()) % 1; wsG.fillStyle = `rgba(200,215,240,${0.4 * rain * (1 - ph)})`; wsG.fillRect(x, y, 2.5, 2.5); } }
  wsTx.needsUpdate = true;
}

// ---------- Meer (Low-Poly, Wellen im Vertex-Shader) ----------
const oceanU = { time: { value: 0 }, amp: { value: 1.6 } };
const oceanM = new THREE.MeshStandardMaterial({ color: "#0b1826", roughness: 0.38, metalness: 0.15, flatShading: true });
oceanU.foam = { value: 0.6 };
oceanM.onBeforeCompile = (s) => { s.uniforms.time = oceanU.time; s.uniforms.amp = oceanU.amp; s.uniforms.foam = oceanU.foam;
  s.fragmentShader = "uniform float foam; varying float vH;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62,0.68,0.74), smoothstep(0.72, 1.05, vH) * foam);");
  s.vertexShader = "uniform float time; uniform float amp; varying float vH;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    vec4 wq = modelMatrix * vec4(position, 1.0);
    vH = (sin(wq.x*0.05 + time*1.1)*0.6 + sin(wq.z*0.07 - time*1.3 + wq.x*0.02)*0.5 + sin((wq.x+wq.z)*0.13 + time*2.1)*0.25 + sin((wq.x*0.7-wq.z)*0.31 + time*3.0)*0.1) / 1.2 + 0.15*sin(wq.x*0.9+wq.z*0.7);
    transformed.y += amp * (sin(wq.x*0.05 + time*1.1)*0.6 + sin(wq.z*0.07 - time*1.3 + wq.x*0.02)*0.5 + sin((wq.x+wq.z)*0.13 + time*2.1)*0.25 + sin((wq.x*0.7-wq.z)*0.31 + time*3.0)*0.1);`); };
const oG = new THREE.PlaneGeometry(1800, 1800, 200, 200); oG.rotateX(-Math.PI / 2);
const OCEAN = new THREE.Mesh(oG, oceanM); scene.add(OCEAN);
const oceanFarM = new THREE.MeshStandardMaterial({ color: "#0b1826", roughness: 0.5, metalness: 0.1 });
const OFAR = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), oceanFarM); OFAR.rotation.x = -Math.PI / 2; OFAR.position.y = -1.8; scene.add(OFAR);

// ---------- Gewitter-Wolkendecke ----------
function blobTex(seed, base, rgb, n = 900) {
  const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = mulberry32(seed);
    for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 60, a = 0.05 + r() * 0.14, c = rgb[i % rgb.length];
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox + rr < 0 || x + ox - rr > w || y + oy + rr < 0 || y + oy - rr > h) continue; const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rr); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + ox - rr, y + oy - rr, 2 * rr, 2 * rr); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(36, 36); return t;
}
const topM = new THREE.MeshStandardMaterial({ color: "#aeb9dc", map: blobTex(11, "#9aa6c8", ["255,255,255", "60,70,110"]), roughness: 1, emissive: "#151c36", emissiveIntensity: 1 });
const DTOP = new THREE.Mesh(new THREE.PlaneGeometry(30000, 30000), topM); DTOP.rotation.x = -Math.PI / 2; DTOP.position.set(-2000, DECK_TOP, 0); scene.add(DTOP);
const baseM = new THREE.MeshStandardMaterial({ color: "#2a3142", map: blobTex(12, "#262c3a", ["10,12,18", "90,100,130"]), roughness: 1, emissive: "#a8b6e8", emissiveIntensity: 0 });
const DBASE = new THREE.Mesh(new THREE.PlaneGeometry(30000, 30000), baseM); DBASE.rotation.x = Math.PI / 2; DBASE.position.set(-2000, DECK_BASE, 0); scene.add(DBASE);
const PUF = [], PUFB = [], TOW = [[-1000, 1000], [-1500, -900], [-2200, 1150], [-3100, -1000], [-3700, 1100], [-600, -1500], [300, -900], [-2600, -1700]];
{ const r = mulberry32(77);
  for (let x = 900; x > -4700; x -= 85) for (let z = -1800; z <= 1800; z += 85) { if (r() < 0.25) continue; const rr = 55 + r() * 70; PUF.push([x + (r() - 0.5) * 60, DECK_TOP - 25 + r() * 35, z + (r() - 0.5) * 60, rr, rr * 0.55, 0.78 + r() * 0.2]); }
  for (const [tx, tz] of TOW) for (let k = 0; k < 46; k++) { const h = k / 46, an = h > 0.82, rr = (an ? 150 : 170 * (1 - h * 0.45)) * (0.7 + r() * 0.5), sp = an ? 360 : 90 + h * 40;
    PUF.push([tx + (r() - 0.5) * sp * 2 + (an ? 120 : 0), DECK_TOP + h * 820, tz + (r() - 0.5) * sp * 2, rr, rr * (an ? 0.45 : 0.85), 0.85 + r() * 0.15]); }
  for (let x = -2500; x > -4700; x -= 90) for (let z = -1500; z <= 1500; z += 90) { if (r() < 0.25) continue; const rr = 45 + r() * 50; PUFB.push([x + (r() - 0.5) * 60, DECK_BASE + 8 + r() * 10, z + (r() - 0.5) * 60, rr, rr * 0.6, 0.16 + r() * 0.08]); }
}
function puffMesh(list, col) { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1, flatShading: true, emissive: col, emissiveIntensity: 1 }), list.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach((p, i) => { q.setFromEuler(new THREE.Euler(0, hsh(i, 9) * 6, 0)); m4.compose(V(p[0], p[1], p[2]), q, V(p[3], p[4], p[3])); m.setMatrixAt(i, m4); m.setColorAt(i, C("#c8d2f2").multiplyScalar(p[5])); });
  scene.add(m); return m; }
const PUFM = puffMesh(PUF, "#0e1428"), PUFBM = puffMesh(PUFB, "#05070c");
// Blitze
const FL = []; { const r = mulberry32(447); let t = 0.7; while (t < 48.3) { const dense = t > 31; FL.push({ t, dx: -200 - r() * 700, dz: (r() < 0.5 ? -1 : 1) * (250 + r() * 600), k: 0.6 + r() * 0.5, tw: Math.floor(r() * TOW.length), bolt: r() < 0.7, seed: Math.floor(r() * 1e6) }); t += dense ? 0.8 + r() * 1.2 : 1.4 + r() * 2.0; } }
FL.push({ t: 47.75, dx: -150, dz: 260, k: 1.3, tw: 0, bolt: true, seed: 21 }, { t: 1.0, dx: -200, dz: -300, k: 1.0, tw: 0, bolt: true, seed: 8 }, { t: 2.3, dx: -260, dz: 300, k: 1.2, tw: 0, bolt: true, seed: 5 }, { t: 40.6, dx: -300, dz: -380, k: 1.2, tw: 0, bolt: true, seed: 9 }, { t: 37.1, dx: -200, dz: 200, k: 1.3, tw: 0, bolt: false, seed: 3 });
function flashAt(t) { let v = 0, f = null; for (const x of FL) { const d = t - x.t; if (d >= 0 && d < 0.45) { const a = (d < 0.05 ? 1 : d < 0.09 ? 0.25 : d < 0.15 ? 0.85 : Math.exp(-(d - 0.15) * 12)) * x.k; if (a > v) { v = a; f = x; } } } return [v, f]; }
const flashL = new THREE.PointLight("#d8e0ff", 0, 0, 0); scene.add(flashL);
const BOLT = []; const boltM = new THREE.MeshBasicMaterial({ color: "#eef0ff", toneMapped: false });
for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(BOXG, boltM); m.visible = false; scene.add(m); BOLT.push(m); }
function placeBolt(f, hp, on) {
  if (!on) { BOLT.forEach((m) => (m.visible = false)); return; }
  const r = mulberry32(f.seed); let a = V(hp.x + f.dx, DECK_BASE, hp.z + f.dz);
  for (let i = 0; i < BOLT.length; i++) { const b = a.clone().add(V((r() - 0.5) * 90, -DECK_BASE / BOLT.length, (r() - 0.5) * 90)); if (i === BOLT.length - 1) b.y = 0; limb(BOLT[i], a, b, 2.2); BOLT[i].visible = true; a = b; }
}
// Regen (um die Kamera)
const NR = 1800, RAIN = []; for (let i = 0; i < NR; i++) RAIN.push(V(R() * 140, R() * 140, R() * 140));
const rainM = new THREE.InstancedMesh(BOXG, new THREE.MeshBasicMaterial({ color: "#8f9bb8", transparent: true, opacity: 0.45, toneMapped: false }), NR); rainM.frustumCulled = false; scene.add(rainM);
// Gischt + Trümmer beim Aufprall
const NSP = 1200, SPR = []; for (let i = 0; i < NSP; i++) { const a = R() * Math.PI * 2, up = Math.pow(R(), 0.7); SPR.push({ v: V(Math.cos(a) * (1 - up) * rnd(15, 70) - rnd(0, 40), up * rnd(25, 120), Math.sin(a) * (1 - up) * rnd(15, 70)), d: R() * 0.3, s: rnd(0.5, 2.4), o: V(rnd(-14, 14), 0, rnd(-8, 8)) }); }
const sprM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: "#cfd8e6", toneMapped: false }), NSP); sprM.frustumCulled = false; scene.add(sprM);
const NDB = 40, DEB = []; for (let i = 0; i < NDB; i++) DEB.push({ v: V(-rnd(10, 60), rnd(10, 60), rnd(-35, 35)), w: V(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)), s: V(rnd(0.6, 4), rnd(0.2, 1.4), rnd(0.6, 3)), o: V(rnd(-15, 15), 2, rnd(-6, 6)) });
const debM = new THREE.InstancedMesh(BOXG, mat("#e8eaee"), NDB); debM.frustumCulled = false; scene.add(debM);
const ringM = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: "#dfe8f2", transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); ringM.rotation.x = -Math.PI / 2; ringM.position.copy(IMP).add(V(0, 1.2, 0)); scene.add(ringM);

// ---------- Meeresgrund (3.900 m) ----------
const SB = V(9000, -800, 9000);
const sbG = new THREE.PlaneGeometry(700, 700, 120, 120); sbG.rotateX(-Math.PI / 2);
{ const p = sbG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 2.2 * Math.sin(x * 0.06) * Math.cos(z * 0.05) + 1.2 * Math.sin(x * 0.17 + z * 0.11) + (hsh(i, 3) - 0.5) * 0.5); } sbG.computeVertexNormals(); }
const SEA = new THREE.Group(); SEA.position.copy(SB); scene.add(SEA);
SEA.add(new THREE.Mesh(sbG, mat("#5b6470", { roughness: 1 })));
const wreckM = new THREE.MeshStandardMaterial({ color: "#c7cbd1", roughness: 0.8, side: THREE.DoubleSide, flatShading: true });
for (const [x, z, len, th, ry, rz] of [[0, 0, 10, 3.4, 0.4, 1.7], [-15, 9, 6, 2.6, -0.8, 2.2], [11, -14, 5, 2.2, 1.9, 1.2]]) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, len, 14, 1, true, 0, th), wreckM); m.position.set(x, 1.0, z); m.rotation.set(Math.PI / 2, ry, rz); m.rotation.order = "YXZ"; SEA.add(m);
  const wb = new THREE.Mesh(BOXG, mat("#283240")); wb.scale.set(0.3, 0.35, len * 0.9); wb.position.set(x + Math.cos(ry) * 0.4, 2.3, z - Math.sin(ry) * 0.4); wb.rotation.y = ry; SEA.add(wb);
}
{ const e = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 4.5, 12), mat("#aeb3ba")); e.rotation.set(Math.PI / 2, 0, 0.7); e.position.set(9, 1.1, 6); SEA.add(e);
  const ed = new THREE.Mesh(new THREE.CircleGeometry(0.95, 12), mat("#1c1f24")); ed.position.set(9 + Math.sin(0.7) * 2.26, 1.1, 6 + Math.cos(0.7) * 2.26); ed.rotation.y = 0.7; SEA.add(ed);
  const w = new THREE.Mesh(BOXG, wreckM); w.scale.set(13, 0.45, 4.2); w.position.set(-7, 0.9, -11); w.rotation.set(0.15, 0.5, 0.25); SEA.add(w);
  for (let i = 0; i < 4; i++) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.45, 12), mat("#1b1c1f")); wh.position.set(15 + (i % 2) * 1.4, 0.7, 4 + Math.floor(i / 2) * 1.5); wh.rotation.z = Math.PI / 2 + 0.2; SEA.add(wh); }
  const r = mulberry32(39); for (let i = 0; i < 90; i++) { const d = new THREE.Mesh(BOXG, i % 5 ? wreckM : mat("#3b4350")); const a = r() * 6.28, dd = 4 + r() * 34; d.scale.set(0.3 + r() * 1.6, 0.08 + r() * 0.3, 0.3 + r() * 1.4); d.position.set(Math.cos(a) * dd, 0.6 + r() * 0.4, Math.sin(a) * dd); d.rotation.set(r() * 0.6, r() * 6, r() * 0.6); SEA.add(d); }
  for (let i = 0; i < 14; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat("#3e444c")); const a = r() * 6.28, dd = 20 + r() * 40; k.scale.set(1 + r() * 3, 0.8 + r() * 1.5, 1 + r() * 3); k.position.set(Math.cos(a) * dd, 0.6, Math.sin(a) * dd); SEA.add(k); } }
const spot = new THREE.SpotLight("#e8f4ff", 0, 140, 0.55, 0.6, 1); scene.add(spot, spot.target);
const NSN = 600, SNOW = []; for (let i = 0; i < NSN; i++) SNOW.push(V(R() * 60, R() * 60, R() * 60));
const snowM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: "#cfe6f2", toneMapped: false, transparent: true, opacity: 0.7 }), NSN); snowM.frustumCulled = false; scene.add(snowM);

// ---------- Morgen danach: Seitenleitwerk treibt, Flugzeug mit Kondensstreifen ----------
const FIN = IMP.clone().add(V(25, 0, 35));
const finShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(8, 0), new THREE.Vector2(9.5, 8), new THREE.Vector2(6, 8)]);
const FING = new THREE.Group(); scene.add(FING);
{ const g = new THREE.ExtrudeGeometry(finShape, { depth: 0.5, bevelEnabled: false }); g.translate(-4.5, -1, -0.25); const m = new THREE.Mesh(g, mat("#eef0f3")); FING.add(m);
  const st = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(6.9, 4.5), new THREE.Vector2(8.86, 4.5), new THREE.Vector2(9.5, 8), new THREE.Vector2(6, 8)]), { depth: 0.56, bevelEnabled: false }), mat(TAIL)); st.geometry.translate(-4.5, -1, -0.28); FING.add(st); }
const FLOAT = []; { const r = mulberry32(17); for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(BOXG, mat(i % 4 ? "#e4e6ea" : "#5a6170")); m.scale.set(0.6 + r() * 2.5, 0.2, 0.5 + r() * 1.8); const a = r() * 6.28, d = 10 + r() * 70; m.position.set(FIN.x + Math.cos(a) * d, 0, FIN.z + Math.sin(a) * d); m.rotation.y = r() * 6; scene.add(m); FLOAT.push(m); } }
const OVP = makePlane("#7a8794"); OVP.rotation.y = -Math.PI / 2; scene.add(OVP);
const contrM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.75, toneMapped: false, depthWrite: false });
const CONTR = [new THREE.Mesh(BOXG, contrM), new THREE.Mesh(BOXG, contrM)]; scene.add(...CONTR);
const ovpAt = (t) => V(FIN.x + 1500 - 240 * (t - T.s15b), 1650, FIN.z - 900);
const wave = (x, z, t) => oceanU.amp.value * (Math.sin(x * 0.05 + t * 1.1) * 0.6 + Math.sin(z * 0.07 - t * 1.3 + x * 0.02) * 0.5 + Math.sin((x + z) * 0.13 + t * 2.1) * 0.25);

// ---------- Kamera-Shots ----------
const LOCAL = (t, l) => heroLocal(heroT(t), l.x, l.y, l.z);
const UPV = (t) => heroLocal(heroT(t), 0, 1, 0).sub(heroPos(heroT(t)));
const dirMix = (pairs, u) => { let d = pairs[0][1]; for (let i = 1; i < pairs.length; i++) d = d.clone().lerp(pairs[i][1], sm(ramp(u, pairs[i][0][0], pairs[i][0][1]))); return d; };
function pov(t, d, fov = 78) { const e = LOCAL(t, EYE), l = LOCAL(t, EYE.clone().add(d)); return [e, l, fov, UPV(t)]; }
const S = [
  { a: 0, b: T.s1, env: "auto", tilt: 0.4, fn: (t, u) => { const h = heroPos(heroT(t)); return [h.clone().add(V(-30, 80 - 6 * u, 62 - 6 * u)), h.clone().add(V(-4, -42, 0)), 46]; } },
  { a: T.s1, b: T.s2, env: "auto", tilt: 0.55, fn: (t, u) => { const h = heroPos(t); return [h.clone().add(V(52 - 30 * u, 9 - 2 * u, 70 - 12 * u)), h.clone().add(V(-14, -2, 0)), 38]; } },
  { a: T.s2, b: T.s3, env: "auto", pov: true, fn: (t, u) => pov(t, dirMix([[0, V(-0.14, -0.3, 1)], [[0.35, 0.55], V(1, -0.32, 0.5)], [[0.75, 0.95], V(-0.16, -0.24, 1)]], u)) },
  { a: T.s3, b: T.s4, env: "auto", tilt: 0.9, fn: (t, u) => { const k = eio(u); return [LOCAL(t, V(lerp(-7.5, -3.5, k), lerp(4.6, 3.2, k), lerp(23, 17, k))), LOCAL(t, V(lerp(-1.2, -2.0, k), lerp(3.4, 2.85, k), lerp(14.5, 14.65, k))), 36, UPV(t)]; } },
  { a: T.s4, b: T.s5, env: "auto", pov: true, fn: (t, u) => pov(t, dirMix([[0, V(-0.2, -0.36, 1)], [[0.5, 0.8], V(-0.3, -0.48, 1)]], u), 74) },
  { a: T.s5, b: T.s6, env: "auto", pov: true, fn: (t, u) => pov(t, dirMix([[0, V(-0.72, -0.95, 0.55)], [[0.45, 0.85], V(-0.08, 0.02, 1)]], u), 82) },
  { a: T.s6, b: T.s7, env: "auto", tilt: 0.55, fn: (t, u) => { const h = heroPos(t); return [h.clone().add(V(-28 + 36 * u, -14 + 4 * u, 78)), h.clone().add(V(-4, 3, 0)), 40]; } },
  { a: T.s7, b: T.s8, env: "auto", pov: true, shake: 1, fn: (t, u) => pov(t, dirMix([[0, V(-0.05, -0.18, 1)], [[0.4, 0.6], V(-0.35, -0.55, 1)], [[0.8, 0.95], V(0, -0.1, 1)]], u), 80) },
  { a: T.s8, b: T.s9, env: "auto", tilt: 0.5, fn: (t, u) => { const h = heroPos(t); return [V(h.x + 110, lerp(1830, 1790, u), 230), h.clone().add(V(-10, -40 * u, 0)), 44]; } },
  { a: T.s9, b: T.s10, env: "auto", pov: true, shake: 1, fn: (t, u) => pov(t, dirMix([[0, V(0, -0.15, 1)], [[0.12, 0.32], V(0.55, -0.1, -1)], [[0.7, 0.88], V(-0.05, -0.2, 1)]], u), 80) },
  { a: T.s10, b: T.s11, env: "auto", tilt: 0.45, arrows: true, fn: (t, u) => { const h = heroPos(t); return [V(h.x - 70, 700 - 40 * u, 165), h.clone().add(V(-6, 0, 0)), 46]; } },
  { a: T.s11, b: T.s12, env: "auto", pov: true, shake: 1.3, fn: (t, u) => pov(t, dirMix([[0, V(-0.15, -0.4, 1)], [[0.35, 0.6], V(-1, -0.5, 0.25)], [[0.8, 0.97], V(-0.1, -0.15, 1)]], u), 80) },
  { a: T.s12, b: T.s13, env: "unten", tilt: 0.4, fn: (t, u) => { const tg = t < T.impact ? heroPos(t) : IMP.clone().add(V(0, 18, 0)); const look = t < T.impact ? tg : IMP.clone().add(V(0, 18 + 30 * ramp(t, T.impact, T.impact + 1), 0)); return [IMP.clone().add(V(-95 + 12 * u, 9, 125 - 12 * u)), look, 44]; } },
  { a: T.s13, b: T.s14, env: "unten", dark: 1, fn: () => [IMP.clone().add(V(-160, 14, 200)), IMP.clone(), 46] },
  { a: T.s14, b: T.s15, env: "tief", tilt: 0.35, fn: (t, u) => [SB.clone().add(V(-34 + 20 * u, 8 - 2.5 * u, 30 - 16 * u)), SB.clone().add(V(2 - 2 * u, 0.6, 0)), 50] },
  { a: T.s15, b: T.s15b, env: "daemmer", tilt: 0.5, fn: (t, u) => [FIN.clone().add(V(-30 + 9 * u, 3.4, -15 + 5 * u)), FIN.clone().add(V(0, 2.4, 0)), 40] },
  { a: T.s15b, b: T.s16, env: "daemmer", tilt: 0.3, fn: (t, u) => { const c = FIN.clone().add(V(55, 4 + 6 * u, 30)); return [c, ovpAt(t).add(V(-100, 0, 0)).lerp(c.clone().add(V(-300, 520, -500)), 0.0), 40]; } },
  { a: T.s16, b: T.ende, env: "daemmer", tilt: 0.3, cont: true, fn: (t, u) => { const c = FIN.clone().add(V(55, 10 + 12 * u, 30)); const tg = ovpAt(t).add(V(-100, 0, 0)).lerp(FIN.clone().add(V(-1400, 30, -580)), sm(ramp(u, 0.05, 0.85))); return [c, tg, 40]; } },
];
const PUNCH = [T.apoff, T.stall, T.capt, T.impact];

// ---------- Welt pro Frame ----------
const m4 = new THREE.Matrix4(), qI = new THREE.Quaternion(), q1 = new THREE.Quaternion();
function envFor(y) { // Kamera-Höhe → Stimmung über / in / unter den Wolken
  if (y > DECK_TOP + 40) return ["mond", "mond", 0, 0.00022];
  if (y > DECK_TOP - 30) { const u = ramp(y, DECK_TOP + 40, DECK_TOP - 30); return ["mond", "sturm", u, lerp(0.00022, 0.006, u * u)]; }
  if (y > DECK_BASE + 20) return ["sturm", "sturm", 0, 0.006];
  if (y > DECK_BASE - 40) { const u = ramp(y, DECK_BASE + 20, DECK_BASE - 40); return ["sturm", "unten", u, lerp(0.006, 0.0009, Math.sqrt(u))]; }
  return ["unten", "unten", 0, 0.0009];
}
function renderAt(t) {
  const si = S.findIndex((s) => t >= s.a && t < s.b), sh = S[si < 0 ? S.length - 1 : si];
  const u = clamp((t - sh.a) / (sh.b - sh.a)), ht = heroT(t), hs = heroState(ht);
  heroMatrix(ht).decompose(HERO.position, HERO.quaternion, HERO.scale);
  heroBody.visible = !sh.pov && ht < T.impact + 0.04; CK.visible = !!sh.pov;
  let [pos, look, fov, up] = sh.fn(t, u);
  const [pp] = sh.fn(Math.max(sh.a, t - 1 / 30), clamp((Math.max(sh.a, t - 1 / 30) - sh.a) / (sh.b - sh.a))); const camVel = pos.clone().sub(pp).multiplyScalar(30);
  // Übergänge (Zoom), Punches, Wackeln
  const tin = t - sh.a, tout = sh.b - t; let zb = 0; const nx = S[si + 1];
  if (tout < 0.22 && nx && !nx.cont) { const e = 1 - tout / 0.22; fov *= 1 - 0.32 * e * e; zb = e * e; }
  if (tin < 0.26 && si > 0 && !sh.cont) { const e = 1 - tin / 0.26; fov *= 1 + 0.45 * e * e; zb = Math.max(zb, e * e); }
  const pk = PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.5 ? Math.exp(-(t - p) * 8) : 0), 0); fov *= 1 - 0.12 * pk; zb = Math.max(zb, pk * 0.5);
  const buf = ht > T.stall && ht < T.impact ? 0.6 + 0.4 * Math.sin(t * 1.7) ** 2 : 0;
  const shk = (sh.shake || 0) * (0.5 + buf) + (t > T.apoff && t < T.apoff + 0.6 ? 1.5 * (1 - ramp(t, T.apoff, T.apoff + 0.6)) : 0) + (t > T.impact && t < T.impact + 1.2 ? 4 * (1 - ramp(t, T.impact, T.impact + 1.2)) : 0) + (!sh.pov ? buf * 0.4 : 0);
  const n3 = (k) => V(Math.sin(t * 37 + k) + Math.sin(t * 23 + k * 2) * 0.5, Math.sin(t * 41 + k + 1) + Math.sin(t * 29 + k) * 0.5, Math.sin(t * 31 + k + 2));
  if (shk > 0) { if (sh.pov) { const d = look.clone().sub(pos); look = pos.clone().add(d.add(n3(0).multiplyScalar(0.012 * shk * d.length()))); pos = pos.clone().add(n3(5).multiplyScalar(0.006 * shk)); } else pos = pos.clone().add(n3(0).multiplyScalar(0.5 * shk)); }
  camera.near = sh.pov ? 0.03 : 0.5;
  camera.up.copy(up || V(0, 1, 0)); camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  // Stimmung
  let fd; if (sh.env === "auto") { const [e1, e2, eu, f] = envFor(pos.y); applyEnv(e1, e2, eu, f); fd = f; } else { applyEnv(sh.env, sh.env, 0, sh.env === "daemmer" && t > T.s15b ? 0.00014 : undefined); fd = scene.fog.density; }
  if (sh.env === "unten") { scene.fog.density = 0.0012; }
  // Blitze
  const lightning = t < T.impact + 0.2 && !["tief", "daemmer"].includes(sh.env);
  let [fv, ff] = lightning ? flashAt(t) : [0, null];
  const inside = scene.fog.density > 0.003, below = pos.y < DECK_BASE;
  if (ff) { const hp = heroPos(ht); if (pos.y > DECK_TOP && ff.t < 31) { const tw = TOW[ff.tw % TOW.length], tp = V(tw[0], DECK_TOP + 500, tw[1]); flashL.position.copy(tp.add(pos.clone().sub(tp).setY(0).normalize().multiplyScalar(260))); }
    else flashL.position.set(hp.x + ff.dx, below ? DECK_BASE - 60 : hp.y + 100, hp.z + ff.dz); }
  flashL.intensity = fv * (inside ? 2.5 : 5.5);
  hemi.intensity += fv * (inside ? 1.6 : 0.5); baseM.emissiveIntensity = fv * 0.55;
  if (inside) scene.fog.color.lerp(C("#9aa4c2"), fv * 0.75); else if (below) scene.fog.color.lerp(C("#36405a"), fv * 0.6);
  placeBolt(ff, heroPos(ht), ff && ff.bolt && below && fv > 0.15);
  // Meer
  const calm = sh.env === "daemmer"; oceanU.amp.value = calm ? 0.45 : 1.7; oceanU.time.value = t;
  oceanM.color.set(calm ? "#3f6c92" : "#14263a"); oceanFarM.color.set(calm ? "#3f6c92" : "#14263a"); oceanM.roughness = calm ? 0.3 : 0.38; oceanU.foam.value = calm ? 0.12 : 0.7;
  OCEAN.position.set(Math.round(pos.x / 9) * 9, 0, Math.round(pos.z / 9) * 9); OCEAN.visible = OFAR.visible = sh.env !== "tief";
  // Flugzeug-Lichter
  const st = (t % 1.1) < 0.05 || ((t % 1.1) > 0.12 && (t % 1.1) < 0.16); STROBE.forEach((m) => m.scale.setScalar(st ? 3 : 0.01)); BEACON.forEach((m) => m.scale.setScalar((t % 1.3) < 0.18 ? 2 : 0.4));
  // Pitot vereist
  const ice = ramp(t, T.s3 + 0.6, T.apoff - 0.2); PITOT.forEach((p, i) => { const k = 0.01 + ice * (1.3 + 0.2 * i); p.ice.scale.set(k * 1.3, k * 1.2, k * 3.2); });
  // Eiskristalle
  const cry = ramp(t, T.s2 + 1, T.s2 + 2) * (1 - ramp(t, 18.5, 19)); cryM.visible = cry > 0;
  if (cry > 0) CRY.forEach((c, i) => { const z = 40 - ((t * 95 * c.s + c.o) % 60), inF = Math.hypot(c.x, c.y - 3.2) < 2.3 && z < 19.5; m4.compose(V(c.x, c.y, z), qI, inF || hsh(i, 2) > cry ? V(0.001, 0.001, 0.001) : V(1, 1, 1)); cryM.setMatrixAt(i, m4); });
  cryM.instanceMatrix.needsUpdate = true;
  // Pfeile Nase vs. Flugbahn
  ARN.visible = ARV.visible = !!sh.arrows && u > 0.2; if (sh.arrows) { const a = sm(ramp(u, 0.2, 0.5)), hp = heroPos(ht), nose = heroLocal(ht, 0, 3.2, 30).sub(heroLocal(ht, 0, 3.2, 0)).normalize(), vel = heroPos(ht + 0.05).sub(heroPos(ht - 0.05)).normalize();
    for (const [A, d] of [[ARN, nose], [ARV, vel]]) { const L = 34 * a + 0.01, o = hp.clone().add(d.clone().multiplyScalar(26)); A.position.copy(o); A.quaternion.setFromUnitVectors(_zA, d); A.sh.scale.set(1, L, 1); A.sh.position.z = L / 2; A.hd.position.z = L + 2.5; A.m.opacity = a; } }
  // Regen
  const rainOn = (pos.y < DECK_TOP - 20 && lightning) ? 1 : 0; rainM.visible = rainOn > 0;
  if (rainOn) { const rv = V(0, -32, 0).sub(camVel), L = clamp(rv.length() * 0.03, 0.6, 9); q1.setFromUnitVectors(_zA, rv.clone().normalize()); const mn = sh.pov ? 4 : 1.5;
    RAIN.forEach((b, i) => { const q = V(((b.x - pos.x) % 140 + 140) % 140 - 70, ((b.y - 32 * t - pos.y) % 140 + 140) % 140 - 70, ((b.z - pos.z) % 140 + 140) % 140 - 70); const ok = q.length() > mn && pos.y + q.y > 0.5;
      m4.compose(q.add(pos), q1, ok ? V(0.07, 0.07, L) : V(0.001, 0.001, 0.001)); rainM.setMatrixAt(i, m4); });
    rainM.instanceMatrix.needsUpdate = true; rainM.material.color.set(fv > 0.3 ? "#dfe6ff" : "#7d89a6"); }
  // Aufprall: Gischt, Trümmer, Ring
  const di = t - T.impact; sprM.visible = debM.visible = ringM.visible = di > 0 && di < 6 && sh.env === "unten";
  if (sprM.visible) {
    SPR.forEach((p, i) => { const d = di - p.d; let y = -1, P = V(); if (d > 0) { P = IMP.clone().add(p.o).add(p.v.clone().multiplyScalar(d)); P.y -= 0.5 * 38 * d * d; y = P.y; } m4.compose(P, qI, y > -0.5 ? V(p.s, p.s, p.s).multiplyScalar(1 + d * 0.8) : V(0.001, 0.001, 0.001)); sprM.setMatrixAt(i, m4); });
    sprM.instanceMatrix.needsUpdate = true;
    DEB.forEach((p, i) => { const P = IMP.clone().add(p.o).add(p.v.clone().multiplyScalar(di)); P.y -= 0.5 * 30 * di * di; q1.setFromEuler(new THREE.Euler(p.w.x * di, p.w.y * di, p.w.z * di)); m4.compose(P, q1, P.y > -1 ? p.s : V(0.001, 0.001, 0.001)); debM.setMatrixAt(i, m4); });
    debM.instanceMatrix.needsUpdate = true; const rr = 8 + eout(clamp(di / 3)) * 110; ringM.scale.set(rr, rr, rr); ringM.material.opacity = 0.8 * (1 - clamp(di / 4));
  }
  // Meeresgrund
  spot.intensity = sh.env === "tief" ? 60 : 0; snowM.visible = sh.env === "tief";
  if (sh.env === "tief") { spot.position.copy(pos).add(V(0, 1.5, 0)); spot.target.position.copy(look);
    SNOW.forEach((b, i) => { const q = V(((b.x - pos.x + Math.sin(t + i) * 0.5) % 60 + 60) % 60 - 30, ((b.y - pos.y + t * 0.4) % 60 + 60) % 60 - 30, ((b.z - pos.z) % 60 + 60) % 60 - 30); m4.compose(q.add(pos), qI, V(1, 1, 1)); snowM.setMatrixAt(i, m4); }); snowM.instanceMatrix.needsUpdate = true; }
  // Morgen
  FING.visible = calm; FLOAT.forEach((m) => { m.visible = calm; m.position.y = wave(m.position.x, m.position.z, t) + 0.05; });
  if (calm) { FING.position.set(FIN.x, wave(FIN.x, FIN.z, t) - 0.4, FIN.z); FING.rotation.order = "YXZ"; FING.rotation.set(0.22 + Math.sin(t * 0.9) * 0.05, -2.0, -0.35 + Math.sin(t * 0.7) * 0.04); }
  OVP.visible = CONTR[0].visible = CONTR[1].visible = calm && t > T.s15b - 0.5;
  if (OVP.visible) { const p = ovpAt(t); OVP.position.copy(p); const L = Math.min(1500, 260 + (t - T.s15b) * 240);
    CONTR.forEach((c, i) => { c.position.set(p.x + 24 + L / 2, p.y + 1.4, p.z + (i ? 7 : -7)); c.scale.set(L, 1.3 + 0.0012 * L, 1.3 + 0.0012 * L); }); }
  DTOP.visible = DBASE.visible = PUFM.visible = PUFBM.visible = !calm && sh.env !== "tief";
  // Cockpit: Displays, Warnlichter, Arm, Kapitän
  if (sh.pov) {
    drawPFD(DSP.pfd.g, ht); DSP.pfd.tx.needsUpdate = true; drawND(DSP.nd.g, ht); DSP.nd.tx.needsUpdate = true; drawEC1(DSP.ec1.g, ht); DSP.ec1.tx.needsUpdate = true; drawEC2(DSP.ec2.g, ht); DSP.ec2.tx.needsUpdate = true;
    drawWS(t, t < T.s5 ? ramp(t, T.s2 + 0.3, T.s2 + 1) * 0.9 : 0, pos.y < DECK_TOP - 20 ? 1 : 0);
    const warn = (t > T.apoff && t < T.apoff + 2.6) || (t > T.stall && t < T.impact), blink = warn && Math.floor(t * 3) % 2 === 0;
    MW.forEach((m) => m.material.color.set(blink ? "#ffffff" : "#3a3a3a")); MCL.forEach((m) => m.material.color.set(t > T.apoff + 0.5 && t < T.impact && Math.floor(t * 2.2) % 2 ? "#ffffff" : "#3a3a3a"));
    redL.intensity = blink ? 2.2 : 0; ckLight.intensity = 1.7;
    let pull = 0; if (t > T.apoff) pull = 0.05 * Math.sin(t * 6) * (1 - ramp(t, 16.5, 17)) + 0.24 * sm(ramp(t, 16.4, 17.6)) + 0.03 * Math.sin(t * 3.3); if (t > T.stall) pull = 0.27 + 0.03 * Math.sin(t * 5);
    STK.rotation.set(-pull, 0, 0.06 * Math.sin(t * 2.7) * (t > T.apoff ? 1 : 0));
    const head = V(0, 0.25, 0).applyEuler(STK.rotation).add(STK.position), sh0 = V(-0.86, 3.46, 14.45), el = sh0.clone().add(head).multiplyScalar(0.5).add(V(-0.1, -0.14, -0.06));
    limb(ARM[0], sh0, el, 0.1); limb(ARM[1], el, head.clone().add(V(0.02, 0.02, -0.05)), 0.085); limb(ARM[2], head.clone().add(V(0.02, 0.0, -0.06)), head.clone().add(V(0.0, 0.05, 0.05)), 0.075);
    PNF.head.rotation.set(0.1 + (t > T.stall ? 0.25 : 0), t > T.s2 + 1.6 && t < T.s2 + 3 ? -0.55 : t > T.apoff ? -0.2 + 0.25 * Math.sin(t * 0.8) : 0, 0);
    PNF.aR.rotation.x = t > T.apoff ? -0.5 : 0;
    CAPT.visible = t > T.capt - 0.3; const cu = sm(ramp(t, T.capt - 0.3, T.capt + 1.2)); CAPT.position.set(0.05, 3.08, lerp(12.3, 13.3, cu)); CAPT.head.rotation.set(0.25, 0, 0); CAPT.aR.rotation.x = -0.6 * cu; CAPT.aL.rotation.x = -0.4 * cu;
  }
  // Licht/Schatten-Fokus + Nachbearbeitung
  sunFocus(pos.x, pos.y, pos.z, 200);
  camKey.intensity = sh.pov || ["daemmer", "tief"].includes(sh.env) ? 0 : 0.9; camKey.position.copy(pos).add(V(0, 30, 0)); camKey.target.position.copy(look);
  skyU.time.value = t; grade.uniforms.zb.value = zb; grade.uniforms.time.value = t;
  let dark = (sh.dark || 0) + (t < 0.2 ? 1 - t / 0.2 : 0); if (t > T.impact + 0.35 && t < T.s13) dark = Math.max(dark, ramp(t, T.impact + 0.35, T.impact + 1.1));
  grade.uniforms.dark.value = clamp(dark);
  let fl = 0.22 * PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.12 ? 1 - (t - p) / 0.12 : 0), 0);
  if (di > 0 && di < 0.6) fl = Math.max(fl, 1 - di / 0.6); fl = Math.max(fl, fv * (inside ? 0.25 : sh.pov ? 0.12 : 0.08));
  grade.uniforms.flash.value = fl; grade.uniforms.sat.value = sh.env === "tief" ? 1.0 : 1.08; grade.uniforms.tilt.value = sh.tilt ?? 0;
  grade.uniforms.vig.value = sh.pov ? 0.5 : 0.38; grade.uniforms.grain.value = 0.014;
  if (dark >= 0.999) { renderer.setClearColor("#000"); renderer.clear(); composer.render(); return; }
  composer.render();
}
let ready = false, pending = 0;
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; window.ready = true; renderAt(pending); })();
