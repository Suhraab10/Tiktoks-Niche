// Video 39 „Simulation: Flugzeugabsturz über der Stadt“ – Vogelschlag, Notwasserung im Fluss, Evakuierung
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
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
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

// ---------- STADT (Platz bei 0,0) ----------
plane(9000, 9000, "#a49d94", 0, 0, 0, { m: { roughness: 1 } });
plane(84, 66, "#dccfbb", 0, 0.03, 0);                          // Platz
for (let i = -3; i <= 3; i++) plane(84, 0.25, "#c4b6a1", 0, 0.05, i * 9.4);
for (let i = -4; i <= 4; i++) plane(0.25, 66, "#c4b6a1", i * 9.4, 0.05, 0);
plane(20, 240, "#77736e", 0, 0.03, 155);                     // Allee nach Süden
plane(3, 240, "#c9c0b2", -9.5, 0.06, 155); plane(3, 240, "#c9c0b2", 9.5, 0.06, 155);
for (let z = 40; z < 270; z += 8) plane(0.4, 3.5, "#efe9dc", 0, 0.05, z);
plane(1900, 36, "#4f84ad", -350, 0.04, -80, { m: { roughness: 0.25, metalness: 0.1 } });   // Fluss
plane(1900, 3, "#8c8780", -350, 0.06, -61); plane(1900, 3, "#8c8780", -350, 0.06, -99);
// Brunnen
{ const r = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.4, 1, 16), mat("#cdbfa9")); r.position.set(0, 0.5, 0); r.castShadow = r.receiveShadow = true; scene.add(r);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.2, 16), mat("#6fa3c8", { roughness: 0.2 })); w.position.set(0, 0.95, 0); scene.add(w);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 3, 8), mat("#cdbfa9")); s.position.set(0, 1.5, 0); s.castShadow = true; scene.add(s); }
// Uhrturm
const TOWER = V(22, 0, -36);
box(8, 34, 8, "#e2d2b4", TOWER.x, 0, TOWER.z); box(8.8, 1, 8.8, "#c9b48f", TOWER.x, 34, TOWER.z); box(8.4, 7, 8.4, "#e8dcc2", TOWER.x, 35, TOWER.z); box(9, 0.8, 9, "#c9b48f", TOWER.x, 42, TOWER.z);
{ const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 14, 4), mat("#3f7a5a")); roof.rotation.y = Math.PI / 4; roof.position.set(TOWER.x, 49.8, TOWER.z); roof.castShadow = true; scene.add(roof);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.4, 4, 6), mat("#d9b24a", { metalness: 0.6, roughness: 0.4 })); sp.position.set(TOWER.x, 60.5, TOWER.z); scene.add(sp); }
const faceTex = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f7f1e2"; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = "#2b2b33"; g.stroke(); g.fillStyle = "#2b2b33"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.rotate(a); g.fillRect(-4, -12, 8, i % 3 ? 16 : 26); g.restore(); } });
const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.6, emissive: "#fff2c8", emissiveMap: faceTex, emissiveIntensity: 0 });
// Uhrturm-Details: Sockel, Ecklisenen, Fenster, Tür, Galerie, Fialen, Zifferblatt-Ringe
box(10.5, 3, 10.5, "#cdbb98", TOWER.x, 0, TOWER.z); box(9.2, 0.8, 9.2, "#c9b48f", TOWER.x, 3, TOWER.z);
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(1.3, 31, 1.3, "#d4c09c", TOWER.x + sx * 3.9, 3.8, TOWER.z + sz * 3.9); const pn = new THREE.Mesh(new THREE.ConeGeometry(0.8, 4.5, 4), mat("#3f7a5a")); pn.position.set(TOWER.x + sx * 4.2, 45, TOWER.z + sz * 4.2); pn.rotation.y = Math.PI / 4; pn.castShadow = true; scene.add(pn); box(1.2, 1.8, 1.2, "#e2d2b4", TOWER.x + sx * 4.2, 42.8, TOWER.z + sz * 4.2); }
for (const [nx, nz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
  for (const y of [9, 16, 23, 29]) { box(nz ? 1.4 : 0.2, 3.2, nz ? 0.2 : 1.4, "#3b3f4a", TOWER.x + nx * 4.02, y, TOWER.z + nz * 4.02, { cast: false }); box(nz ? 2 : 0.3, 0.4, nz ? 0.3 : 2, "#c9b48f", TOWER.x + nx * 4.1, y + 3.2, TOWER.z + nz * 4.1, { cast: false }); }
  if (nz === 1) box(2.4, 4.2, 0.3, "#5a3b2a", TOWER.x, 3, TOWER.z + 4.1);
}
for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; const r = 4.25; box(0.25, 1.3, 0.25, "#c9b48f", TOWER.x + Math.max(-1, Math.min(1, Math.cos(a) * 1.42)) * r, 35, TOWER.z + Math.max(-1, Math.min(1, Math.sin(a) * 1.42)) * r, { cast: false }); }
const HANDS = [];
for (const [nx, nz, ry] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
  const g = new THREE.Group(); g.position.set(TOWER.x + nx * 4.25, 38.5, TOWER.z + nz * 4.25); g.rotation.y = ry; scene.add(g);
  const f = new THREE.Mesh(new THREE.CircleGeometry(3, 32), faceMat); g.add(f); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.28, 6, 32), mat("#c9a548", { metalness: 0.6, roughness: 0.35 })); g.add(ring);
  const hh = new THREE.Group(), mh = new THREE.Group(); g.add(hh, mh);
  const a = new THREE.Mesh(BOXG, mat("#22222a")); a.scale.set(0.35, 1.7, 0.1); a.position.set(0, 0.75, 0.1); hh.add(a);
  const b = new THREE.Mesh(BOXG, mat("#22222a")); b.scale.set(0.22, 2.5, 0.1); b.position.set(0, 1.15, 0.16); mh.add(b);
  HANDS.push([hh, mh]);
}

// Häuser rund um den Platz
for (let x = -120; x <= 150; x += 17) { if (x > 12 && x < 32) continue; if (x > 42 && x < 68) continue; addB(x, -49, rnd(13, 16), rnd(12, 15), rnd(10, 19)); }
for (let z = -26; z <= 28; z += 15) { addB(-52, z, 14, 13, rnd(11, 22)); addB(52, z, 14, 13, rnd(11, 22)); addB(-72, z, rnd(12, 16), 13, rnd(9, 18)); addB(72, z, rnd(12, 16), 13, rnd(9, 18)); }
for (let z = 46; z <= 270; z += 17) {
  if (!(z > 52 && z < 100)) addB(-22, z, 20, 14, rnd(10, 20));
  if (!(z > 98 && z < 128)) addB(22, z, 20, 14, rnd(10, 20));
  addB(-50, z, rnd(14, 20), 14, rnd(9, 22)); addB(50, z, rnd(14, 20), 14, rnd(9, 22));
}
for (let x = -300; x <= 300; x += 28) for (let z = -30; z <= 330; z += 28) {
  if (Math.abs(x) < 85 && z < 290) continue; if (x < -95 && z < -10) continue;
  addB(x + rnd(-3, 3), z + rnd(-3, 3), rnd(13, 21), rnd(13, 21), rnd(8, 26));
}
// Skyline nördlich vom Fluss
for (let x = -420; x <= 420; x += 30) for (let z = -122; z >= -470; z -= 30) {
  if (Math.abs(x - 55) < 16) continue; if (R() < 0.12) continue;
  const c = Math.exp(-Math.pow(x / 230, 2)) * Math.exp(-Math.pow((z + 260) / 200, 2));
  const h = 20 + 100 * c * rnd(0.5, 1.15) + rnd(0, 16);
  addB(x + rnd(-4, 4), z + rnd(-4, 4), rnd(14, 22), rnd(14, 22), h, h > 45 ? "tower" : "low");
}
// Bahn-Viadukt (x = 55) über den Fluss + Zug
const VX = 55;
box(6, 1.4, 470, "#9a8f84", VX, 6.6, -205);
for (let z = -430; z <= 20; z += 14) if (z < -105 || z > -55) box(2.2, 6.6, 2.2, "#8a7f74", VX, 0, z);
box(2.5, 6.6, 3, "#8a7f74", VX, 0, -104); box(2.5, 6.6, 3, "#8a7f74", VX, 0, -58);
for (const s of [-1, 1]) { for (let i = 0; i <= 16; i++) { const z = -104 + i * 3, a = Math.sin((i / 16) * Math.PI) * 9; box(0.5, a + 0.1, 0.5, RED, VX + s * 3, 8, z); }
  for (let i = 0; i < 16; i++) { const z0 = -104 + i * 3, a0 = Math.sin((i / 16) * Math.PI) * 9, a1 = Math.sin(((i + 1) / 16) * Math.PI) * 9; const m = box(0.7, 0.7, 3.3, RED, VX + s * 3, 8 + (a0 + a1) / 2 - 0.35, z0 + 1.5); m.rotation.x = -Math.atan2(a1 - a0, 3); } }
box(0.2, 0.25, 470, "#555", VX - 0.8, 8, -205, { cast: false }); box(0.2, 0.25, 470, "#555", VX + 0.8, 8, -205, { cast: false });
const TRAIN = new THREE.Group(); scene.add(TRAIN);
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

// ==================== VIDEO 39: Absturz-Geschichte ====================
const TAILS = ["#1d3f8f", "#c8102e", "#0a7c66", "#f2a900", "#5b2a86", "#0a6fb8", "#e05a1e"];
// ---------- Flughafen im Osten ----------
plane(900, 500, "#97a184", 1350, 0.02, -80, { m: { roughness: 1 } });
plane(520, 22, "#4a4d52", 1330, 0.05, -80);
for (let x = 1090; x < 1580; x += 22) plane(10, 0.8, "#f2f2f2", x, 0.07, -80);
plane(520, 0.5, "#f2f2f2", 1330, 0.07, -90); plane(520, 0.5, "#f2f2f2", 1330, 0.07, -70);
box(180, 14, 36, "#dcd8d0", 1330, 0, -160); box(180, 2, 38, "#8fa9c2", 1330, 14, -160);
box(6, 30, 6, "#e6e2da", 1450, 0, -140); box(11, 5, 11, "#3a4a5c", 1450, 30, -140); box(12, 1, 12, "#e6e2da", 1450, 35, -140);
for (let i = 0; i < 4; i++) { const p = makePlane(TAILS[i]); p.position.set(1270 + i * 45, 0, -128); p.rotation.y = Math.PI; scene.add(p); }

for (let x = 330; x <= 1000; x += 30) for (let z = -30; z <= 300; z += 30) { if (R() < 0.15) continue; addB(x + rnd(-4, 4), z + rnd(-4, 4), rnd(13, 21), rnd(13, 21), rnd(7, 22) * (1 - (x - 330) / 1400)); }
for (let x = 430; x <= 1000; x += 32) for (let z = -125; z >= -330; z -= 32) { if (R() < 0.2) continue; addB(x + rnd(-4, 4), z + rnd(-4, 4), rnd(14, 22), rnd(14, 22), rnd(10, 40) * (1 - (x - 430) / 1500)); }
// ---------- Held: Flug 3801 ----------
const HERO = new THREE.Group(); scene.add(HERO);
const heroBody = makePlane("#0a6fb8"); HERO.add(heroBody);
box(3.86, 0.42, 26, "#26303c", 0, 3.45, 0.5, { parent: heroBody, cast: false });                       // Fensterband
box(3.0, 0.55, 1.0, "#1b2530", 0, 3.75, 16.1, { parent: heroBody, cast: false });                       // Cockpitfenster
for (const sx of [-7, 7]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.95, 12), mat("#2a2d33")); f.position.set(sx, 1.4, 5.27); heroBody.add(f); }
const HS = 0.8; HERO.scale.setScalar(HS);
// Notrutschen (gelb), aufblasbar
const SLIDES = [];
for (const [sx, sz] of [[-1, 11], [1, 11], [-1, -11], [1, -11]]) { const g = new THREE.Group(); g.position.set(sx * 1.9, 2.2, sz); g.rotation.z = -sx * 0.55; heroBody.add(g); const m = box(7, 0.6, 2.2, "#f2c230", sx * 3.5, -0.3, 0, { parent: g }); g.scale.set(0.001, 1, 1); SLIDES.push(g); }
// Feuer + Rauch der Triebwerke
const FIRE = []; for (const sx of [-7, 7]) { const f = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff7a1a", toneMapped: false, transparent: true, opacity: 0.9 })); f.position.set(sx, 1.4, -0.5); heroBody.add(f); FIRE.push(f); }

// Flugbahn: kubische Hermite-Interpolation durch PK
function hermite(t, idx) {
  if (t <= PK[0][0]) return PK[0][idx];
  let i = 0; while (i < PK.length - 2 && t > PK[i + 1][0]) i++;
  const [t0, t1] = [PK[i][0], PK[i + 1][0]], p0 = PK[i][idx], p1 = PK[i + 1][idx];
  if (t >= PK[PK.length - 1][0]) return PK[PK.length - 1][idx];
  const sl = (j) => { const a = PK[Math.max(0, j - 1)], b = PK[Math.min(PK.length - 1, j + 1)]; return (b[idx] - a[idx]) / (b[0] - a[0]); };
  const h = t1 - t0, u = (t - t0) / h, m0 = sl(i) * h, m1 = sl(i + 1) * h;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
}
function heroState(t) {
  const x = hermite(t, 1); let y = Math.max(0, hermite(t, 2));
  let pitch = 0; if (t < 7.4) pitch = 0.14 * sm(ramp(t, 5.6, 6.6)); else if (t < 13.6) pitch = lerp(0.14, 0.03, ramp(t, 12.8, 13.6)); else if (t < T.touch) pitch = lerp(0.03, 0.13, sm(ramp(t, 35.0, 35.9))); else pitch = lerp(0.13, -0.02, sm(ramp(t, T.touch, T.touch + 1.2)));
  if (t < 13.6) pitch = Math.min(pitch, 0.14);
  let roll = t > T.hit && t < T.touch ? Math.sin(t * 1.3) * 0.05 + Math.sin(t * 3.1) * 0.02 : 0;
  if (t >= T.touch) { roll = Math.sin(t * 0.8) * 0.015 * (1 + 3 * Math.exp(-(t - T.touch) * 1.5)); }
  if (t >= T.touch) y = -1.15 - 0.05 * ramp(t, T.touch + 3, 66) + Math.sin(t * 1.1) * 0.06 + 1.0 * Math.exp(-(t - T.touch) * 3) * Math.abs(Math.sin((t - T.touch) * 9));
  return { x, y, z: -80, pitch, roll };
}
const _hm = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _he = new THREE.Euler(0, 0, 0, "YXZ");
function heroMatrix(t, out = _hm) { const s = heroState(t); _he.set(-s.pitch, -Math.PI / 2, s.roll); _hq.setFromEuler(_he); return out.compose(V(s.x, s.y, s.z), _hq, V(HS, HS, HS)); }
const heroLocal = (t, lx, ly, lz) => V(lx, ly, lz).applyMatrix4(heroMatrix(t, new THREE.Matrix4()));

// Rauch (ab Vogelschlag bis Aufsetzen)
const SMOKE = []; for (let te = T.hit + 0.12; te < T.hit + 7.5; te += 0.04) SMOKE.push({ te, side: SMOKE.length % 2 ? 7 : -7, r: R() });
const smokeM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1, flatShading: true }), SMOKE.length); smokeM.frustumCulled = false; scene.add(smokeM);
SMOKE.forEach((s) => (s.pos = heroLocal(s.te, s.side, 1.4, -3)));
// Vögel (Vogelschlag)
const NBIRD = 46, BIRD = []; for (let i = 0; i < NBIRD; i++) BIRD.push({ side: i % 2 ? 7 : -7, hitme: i < 6, oy: rnd(-6, 12), oz: rnd(-14, 14), d: rnd(0, 30), fl: R() * 6 });
const bwG = new THREE.BoxGeometry(0.9, 0.08, 0.35); bwG.translate(0.45, 0, 0);
const bwL = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NBIRD), bwR = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NBIRD); bwL.frustumCulled = bwR.frustumCulled = false; scene.add(bwL, bwR);
const FEATH = []; for (let i = 0; i < 80; i++) FEATH.push({ side: i % 2 ? 7 : -7, v: V(rnd(-6, 6), rnd(2, 10), rnd(-6, 6)), r: R() });
const feathM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.25), mat("#e8e4dc"), FEATH.length); feathM.frustumCulled = false; scene.add(feathM);
// Gischt beim Aufprall
const SPRAY = []; for (let i = 0; i < 900; i++) { const te = T.touch + Math.pow(R(), 1.6) * 3.0; SPRAY.push({ te, dz: (R() < 0.5 ? -1 : 1) * rnd(1, 11), dx: rnd(-8, 8), vy: rnd(6, 22) * Math.exp(-(te - T.touch) * 0.5), vz: rnd(-1, 1) * 8, s: rnd(0.3, 0.95) }); }
SPRAY.forEach((p) => (p.x0 = heroState(p.te).x + p.dx));
const sprayM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#f4f8fb", roughness: 0.6, flatShading: true }), SPRAY.length); sprayM.frustumCulled = false; scene.add(sprayM);
const wake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#eaf3f8", transparent: true, opacity: 0.6, depthWrite: false })); wake.rotation.x = -Math.PI / 2; scene.add(wake);
// Rettungsboote + Einsatzwagen
const BOATS = [];
for (const [x0, z0, x1, z1, c] of [[-420, -66, -175, -70, "#d8483a"], [120, -94, -140, -92, "#f2efe9"], [-60, -66, -150, -68, "#f2c230"], [-380, -94, -190, -91, "#f2efe9"]]) {
  const g = new THREE.Group(); scene.add(g); box(14, 2.6, 5.5, c, 0, -1, 0, { parent: g }); box(14.1, 0.5, 5.6, "#2f4a7a", 0, 0.4, 0, { parent: g }); box(6, 2.6, 4.2, "#f2f2f2", -1, 1.6, 0, { parent: g }); box(2.6, 1.4, 3.4, "#2c3440", -1, 4.2, 0, { parent: g });
  const lt = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 4), new THREE.MeshBasicMaterial({ color: "#3aa0ff", toneMapped: false })); lt.position.set(-1, 5.4, 0); g.add(lt);
  BOATS.push({ g, x0, z0, x1, z1, lt, k: BOATS.length });
}
const TRUCKS = [];
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(-215 + i * 16, 0, -52); g.rotation.y = 0.2 * (i % 2 ? 1 : -1); scene.add(g); box(3, 3, 8, i % 2 ? "#f2f2f2" : "#d8302a", 0, 0.4, 0, { parent: g }); box(3.02, 0.4, 8.02, i % 2 ? "#d8302a" : "#f2f2f2", 0, 1.5, 0, { parent: g, cast: false });
  const a = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 4), new THREE.MeshBasicMaterial({ color: "#3a7bff", toneMapped: false })); a.position.set(-0.8, 3.6, 2.5); g.add(a); const b = a.clone(); b.position.x = 0.8; g.add(b); TRUCKS.push({ g, a, b, i }); }

// ---------- KABINE (Schnitt, x = 5000) ----------
const CX = 5000, ROWS = 30;
plane(8, ROWS * 1.9 + 10, "#4a5568", CX, 0.02, ROWS * 0.95);
plane(1.2, ROWS * 1.9 + 8, "#7b2d3a", CX, 0.04, ROWS * 0.95);
for (const sx of [-1, 1]) { box(0.4, 3.2, ROWS * 1.9 + 10, "#e9e6e0", CX + sx * 3.9, 0, ROWS * 0.95); box(1.4, 0.9, ROWS * 1.9 + 8, "#f2f0ec", CX + sx * 3.1, 2.4, ROWS * 0.95);
  for (let r = 0; r < ROWS; r++) box(0.1, 0.7, 0.9, "#7ea6cf", CX + sx * 3.68, 1.5, r * 1.9 + 0.4, { cast: false });
  const strip = new THREE.Mesh(BOXG, new THREE.MeshBasicMaterial({ color: "#ff5040", toneMapped: false })); strip.scale.set(0.08, 0.05, ROWS * 1.9); strip.position.set(CX + sx * 0.66, 0.06, ROWS * 0.95); scene.add(strip); }
const SEATX = [-2.75, -2.05, -1.35, 1.35, 2.05, 2.75];
for (let r = 0; r < ROWS; r++) for (const sx of SEATX) { box(0.62, 0.45, 0.6, "#2f4a7a", CX + sx, 0.25, r * 1.9, { cast: false }); box(0.62, 1.15, 0.16, "#27406b", CX + sx, 0.45, r * 1.9 + 0.36); }
const cabLight = new THREE.PointLight("#fff2dd", 500, 90, 1.5); cabLight.position.set(CX, 14, 30); scene.add(cabLight);

// ---------- MENSCHEN ----------
const bodyG = new THREE.CylinderGeometry(0.27, 0.32, 1.15, 6); bodyG.translate(0, 0.6, 0);
const headG = new THREE.SphereGeometry(0.22, 7, 5); headG.translate(0, 1.45, 0);
const PPL = [];
const SHIRTS = ["#e63946", "#f4a261", "#2a9d8f", "#264653", "#e9c46a", "#457b9d", "#ffffff", "#8d5fd3", "#ff70a6", "#3a86ff", "#fb5607", "#222222", "#90be6d", "#ffbe0b", "#06d6a0"];
const SKIN = ["#f1c8a5", "#d9a37c", "#a8714d", "#7a4b32", "#f5d6bd", "#c68a5e"];
function addP(zone, n, gen) { for (let i = 0; i < n; i++) PPL.push({ zone, k: R(), col: pick(SHIRTS), skin: pick(SKIN), ph: R() * 6.28, spd: rnd(0.9, 1.6), i, ...gen(i) }); }
addP("platz", 1500, () => { let x, z; do { x = rnd(-41, 41); z = rnd(-31, 32); } while (Math.hypot(x, z) < 6.3 || (Math.abs(x - TOWER.x) < 6 && Math.abs(z - TOWER.z) < 6)); return { x, z, walk: R() < 0.3, dir: R() * 6.28, rect: [-41, 41, -31, 32] }; });
addP("ufer", 500, () => ({ x: rnd(-320, 40), z: rnd(-61, -57.5), walk: false, dir: 0 }));
addP("ufer2", 300, () => ({ x: rnd(-320, 40), z: rnd(-104, -100.5), walk: false, dir: 0 }));
addP("kabine", ROWS * 6, (i) => ({ x: CX + SEATX[i % 6], z: Math.floor(i / 6) * 1.9 - 0.05, row: Math.floor(i / 6), walk: false }));
// Evakuierung: Ziele in Flugzeug-Koordinaten (Tragflächen + Rutschen)
addP("evak", 150, (i) => { const side = i % 2 ? 1 : -1, onWing = i < 110; const k = Math.floor(i / 2);
  if (onWing) { const row = k % 11, col = Math.floor(k / 11); return { side, lx: side * (3 + row * 1.35), lz: 2.4 - col * 1.2 + (row * 0.1), ly: 2.75, te: T.s12 + 0.7 + i * 0.045, door: [side * 1.9, 2.8, 0.5] }; }
  const sl = (k - 55) % 2, j = Math.floor((k - 55) / 2); return { side, lx: side * (4 + j * 1.0), lz: sl ? 11 : -11, ly: 0.4 - j * 0.25, te: T.s12 + 1.4 + (i - 110) * 0.09, door: [side * 1.9, 2.8, sl ? 11 : -11] }; });
const NP = PPL.length;
const bodyM = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.8, flatShading: true }), NP);
const headM = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.7, flatShading: true }), NP);
bodyM.castShadow = headM.castShadow = true; bodyM.frustumCulled = headM.frustumCulled = false; scene.add(bodyM, headM);
PPL.forEach((p, i) => { bodyM.setColorAt(i, C(p.col)); headM.setColorAt(i, C(p.skin)); });
const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), Y = V(0, 1, 0), sc1 = V(1.25, 1.25, 1.25), _e = new THREE.Euler(), _v = V(0, 0, 0);
function updatePeople(t) {
  const hm = heroMatrix(t, new THREE.Matrix4());
  for (let i = 0; i < NP; i++) {
    const p = PPL[i]; let x = p.x, z = p.z, y = 0, ry = p.ph, sc = sc1, hide = false;
    if (p.zone === "platz") { if (p.walk) { x = wrap(x + Math.cos(p.dir) * p.spd * t, -41, 41); z = wrap(z + Math.sin(p.dir) * p.spd * t, -31, 32); ry = -p.dir + Math.PI / 2; y = Math.abs(Math.sin(t * 7 + p.ph)) * 0.12; } }
    else if (p.zone === "ufer" || p.zone === "ufer2") { hide = p.k > ramp(t, T.s11 - 1, T.s14); ry = Math.sin(t * 0.5 + p.ph) * 0.4; y = Math.abs(Math.sin(t * 5 + p.ph)) * 0.08 * (p.k < 0.3 ? 1 : 0); }
    else if (p.zone === "kabine") {
      const b = sm(ramp(t, T.s8 + 0.5 + (ROWS - p.row) * 0.03, T.s8 + 1.3 + (ROWS - p.row) * 0.03)); const sh = t > T.s8 ? (Math.sin(t * 23 + p.ph) * 0.03) : 0;
      _e.set(-1.05 * b + sh, 0, Math.sin(t * 17 + p.ph) * 0.02, "YXZ"); qq.setFromEuler(_e); m4.compose(V(x, 0.62, z), qq, V(1.15, 0.85, 1.15)); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4); continue;
    }
    else if (p.zone === "evak") {
      const u = (t - p.te) / 1.3; if (u < 0) hide = true; else {
        const w = sm(clamp(u)); _v.set(lerp(p.door[0], p.lx, w), lerp(p.door[1], p.ly, w), lerp(p.door[2], p.lz, w)).applyMatrix4(hm); x = _v.x; y = _v.y; z = _v.z; ry = p.side > 0 ? 0 : Math.PI;
        if (u < 1) y += Math.abs(Math.sin(t * 9 + p.ph)) * 0.15; }
    }
    if (hide) { m4.makeScale(0, 0, 0); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4); continue; }
    qq.setFromAxisAngle(Y, ry); m4.compose(V(x, y, z), qq, sc); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4);
  }
  bodyM.instanceMatrix.needsUpdate = headM.instanceMatrix.needsUpdate = true;
}

// ---------- Welt pro Zeit ----------
const LITS = buildCity();
const BIRDS = [], NB = 22;
const wingL = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NB), wingR = new THREE.InstancedMesh(bwG, mat("#2a2a30"), NB); wingL.frustumCulled = wingR.frustumCulled = false; scene.add(wingL, wingR);
for (let i = 0; i < NB; i++) BIRDS.push({ r: 26 + R() * 22, y: 32 + R() * 16, ph: R() * 6.28, sp: 0.35 + R() * 0.15, fl: R() * 6 });
let BS = 1.3;
function setBird(mL, mR, i, pos, yaw, t, fl, vis) {
  for (const [m, sg] of [[mL, -1], [mR, 1]]) { if (!vis) { m4.makeScale(0, 0, 0); m.setMatrixAt(i, m4); continue; } const f = Math.sin(t * 10 + fl) * 0.7; _e.set(0, yaw + (sg < 0 ? Math.PI : 0), -f, "XYZ"); qq.setFromEuler(_e); m4.compose(pos, qq, V(BS, BS, BS)); m.setMatrixAt(i, m4); }
}
function updateWorld(t) {
  const hrs = (15.6 + t * 0.012) % 12, mins = ((15.6 + t * 0.012) * 60) % 60;
  for (const [hh, mh] of HANDS) { hh.rotation.z = -(hrs / 12) * Math.PI * 2; mh.rotation.z = -(mins / 60) * Math.PI * 2; }
  // Held
  const st = heroState(t); heroMatrix(t); HERO.position.set(st.x, st.y, st.z); HERO.quaternion.copy(_hq);
  FIRE.forEach((f, i) => { const a = t > T.hit && t < T.hit + 2.6 ? (1 - ramp(t, T.hit, T.hit + 2.6)) * (0.7 + 0.5 * Math.sin(t * 40 + i * 2)) : 0; f.visible = a > 0.02; f.scale.setScalar(0.5 + a * 1.6); });
  SLIDES.forEach((g, i) => { const u = eout(ramp(t, T.s12 + 0.25 + i * 0.35, T.s12 + 0.85 + i * 0.35)); g.scale.set(Math.max(0.001, u), 1, 1); g.visible = u > 0.002; });
  // Rauch
  SMOKE.forEach((s, i) => { const age = t - s.te; if (age < 0 || age > 7 || t > T.touch + 2) { m4.makeScale(0, 0, 0); smokeM.setMatrixAt(i, m4); return; }
    const sc = (1.0 + age * 2.6) * (1 - ramp(age, 5, 7)); m4.compose(V(s.pos.x + age * 2.5 + (s.r - 0.5) * 2, s.pos.y + age * 1.1 + (s.r - 0.5) * 2, s.pos.z + (s.r - 0.5) * (2 + age * 3)), qq.identity(), V(sc, sc * 0.85, sc)); smokeM.setMatrixAt(i, m4);
    const g = 0.42 + 0.4 * ramp(age, 0, 3); smokeM.setColorAt(i, _a.setRGB(g, g, g * 1.02)); });
  smokeM.instanceMatrix.needsUpdate = true; if (smokeM.instanceColor) smokeM.instanceColor.needsUpdate = true;
  // Vogelschwarm: fliegt von vorn auf die Maschine zu
  BIRD.forEach((b, i) => { const dt = T.hit - t, vis = t > T.s3 - 0.5 && (dt > 0 || !b.hitme) && t < T.hit + 2.5;
    const eng = heroLocal(Math.min(t, T.hit + 3), b.side, 1.4, 5); const ahead = dt * 34 + (b.hitme ? 0 : b.d);
    const pos = V(eng.x - ahead + (b.hitme ? 0 : 0), eng.y + (b.hitme ? 0 : b.oy) + Math.sin(t * 2 + i) * 0.6, eng.z + (b.hitme ? 0 : b.oz) * (1 + Math.max(0, -dt) * 0.4));
    BS = 0.6; setBird(bwL, bwR, i, pos, Math.PI / 2, t, b.fl, vis); }); BS = 1.3;
  bwL.instanceMatrix.needsUpdate = bwR.instanceMatrix.needsUpdate = true;
  FEATH.forEach((f, i) => { const age = t - T.hit; if (age < 0 || age > 2.2) { m4.makeScale(0, 0, 0); feathM.setMatrixAt(i, m4); return; } const e = heroLocal(T.hit, f.side, 1.4, -3);
    _e.set(t * 7 + f.r * 6, t * 5, 0); qq.setFromEuler(_e); m4.compose(V(e.x + f.v.x * age + age * 30, e.y + f.v.y * age - 6 * age * age, e.z + f.v.z * age), qq, V(1, 1, 1)); feathM.setMatrixAt(i, m4); });
  feathM.instanceMatrix.needsUpdate = true;
  // Gischt + Kielwasser
  SPRAY.forEach((p, i) => { const a = t - p.te; const y = p.vy * a - 12 * a * a; if (a < 0 || y < -0.5) { m4.makeScale(0, 0, 0); sprayM.setMatrixAt(i, m4); return; }
    const sc = p.s * (1 - ramp(a, 0.8, 2.6) * 0.7); m4.compose(V(p.x0 - a * 4, y, -80 + p.dz + p.vz * a * 0.3 + Math.sign(p.dz) * a * 3), qq.identity(), V(sc, sc, sc)); sprayM.setMatrixAt(i, m4); });
  sprayM.instanceMatrix.needsUpdate = true;
  if (t > T.touch) { const x0 = heroState(T.touch).x + 20, x1 = st.x; wake.visible = true; wake.scale.set(Math.max(1, x0 - x1), 9, 1); wake.position.set((x0 + x1) / 2, 0.07, -80); wake.material.opacity = 0.6 * (1 - ramp(t, T.touch + 6, T.ende)); } else wake.visible = false;
  // Boote + Einsatzwagen
  BOATS.forEach((b) => { const u = eio(ramp(t, T.s14 - 1.5 + b.k * 0.6, T.s14 + 3.5 + b.k * 0.6)); b.g.visible = t > T.s13; b.g.position.set(lerp(b.x0, b.x1, u), 0.2 + Math.sin(t * 1.5 + b.k) * 0.1, lerp(b.z0, b.z1, u)); b.g.rotation.y = b.x1 < b.x0 ? Math.PI : 0; b.lt.visible = Math.sin(t * 10 + b.k) > 0; });
  TRUCKS.forEach((k) => { k.g.visible = t > T.s11; k.a.visible = Math.sin(t * 11 + k.i) > 0; k.b.visible = !k.a.visible; });
  // Vögel über dem Platz
  BIRDS.forEach((b, i) => { const a = b.ph + t * b.sp; setBird(wingL, wingR, i, V(Math.cos(a) * b.r, b.y + Math.sin(t * 0.7 + i) * 2, Math.sin(a) * b.r * 0.8), -a, t, b.fl, true); });
  wingL.instanceMatrix.needsUpdate = wingR.instanceMatrix.needsUpdate = true;
  // Abendlicht: einige Fenster an
  const eve = ramp(t, T.s15, T.ende) * 0.7;
  for (const b of BLD) b.lit.setColorAt(b.li, _a.setRGB(b.rl < 0.5 ? eve : 0, b.rl < 0.5 ? eve * 0.95 : 0, b.rl < 0.5 ? eve * 0.9 : 0));
  LITS.forEach((m) => { m.instanceColor.needsUpdate = true; m.visible = eve > 0; });
  if (ANTRED) ANTRED.visible = t > T.s14 && Math.sin(t * 4) > -0.2;
}

// ---------- KAMERA ----------
const S = [];
const P = (t) => { const s = heroState(t); return V(s.x, s.y + 2.2, s.z); };
const shot = (a, b, fn, o = {}) => S.push({ a, b, fn, ...o });
// fn(t, u) → [pos, ziel, fov]
shot(0, T.s1, (t, u) => { const p = P(t); return [p.clone().add(V(lerp(-22, -60, eio(u)), lerp(3, 16, eio(u)), lerp(14, 52, eio(u)))), p.clone().add(V(-4, lerp(1, 8, u), 0)), lerp(34, 42, u)]; }, { sh: [1450, 0, -80, 80] });
shot(T.s1, T.s2, (t, u) => [V(1300, 5, -26), P(t).add(V(-10, 0, 0)), lerp(36, 22, eio(u))], { sh: [1330, 0, -80, 120] });
shot(T.s2, T.s3, (t, u) => [V(1150, 3, -40), P(t), lerp(44, 30, eio(u))], { sh: [1200, 0, -80, 120] });
shot(T.s3, T.s4, (t, u) => { const p = P(t); return [p.clone().add(V(lerp(-46, -36, u), lerp(9, 7, u), lerp(30, 24, u))), p.clone().add(V(-12, 0, 0)), lerp(36, 30, u)]; }, { sh: [1080, 0, -80, 120] });
shot(T.s4, T.s5, (t, u) => { const p = P(t); return [p.clone().add(V(lerp(30, 40, u), lerp(8, 12, u), lerp(26, 34, u))), p.clone().add(V(-14, 0, 0)), lerp(40, 46, u)]; }, { sh: [950, 0, -80, 140] });
shot(T.s5, T.s6, (t, u) => [V(860, 48, 70), P(t), lerp(26, 48, eio(u))], { sh: [780, 0, -60, 200] });
shot(T.s6, T.s7, (t, u) => { const c = V(lerp(560, 720, eio(u)), 0, -80); return [c.clone().add(V(-20, lerp(380, 1280, eio(u)), 0.01)), c, 46]; }, { sh: [700, 0, -80, 600], tilt: 0.6, fd: 0.00012, up: [-1, 0, 0] });
shot(T.s7, T.s8, (t, u) => [V(-120, 9, -80), P(t), lerp(9, 14, u)], { sh: [100, 0, -80, 300] });
shot(T.s8, T.s9, (t, u) => [V(CX + 0.5, lerp(9, 6.5, eio(u)), ROWS * 1.9 + lerp(10, 4, eio(u))), V(CX, 0, ROWS * 0.95 - 6), lerp(52, 44, u)], { sh: [CX, 0, 30, 50], cabin: 1, shake: 0.6 });
shot(T.s9, T.s10, (t, u) => [V(VX - 30, 5, -72), V(VX + 80, lerp(20, 26, u), -80), lerp(50, 56, u)], { sh: [VX, 0, -80, 80] });
shot(T.s10, T.s11, (t, u) => [V(-55, lerp(6, 9, u), -59), P(t).add(V(-8, -1, 0)), lerp(40, 34, u)], { sh: [-80, 0, -80, 120], shake: 0 });
shot(T.s11, T.s12, (t, u) => { const c = P(t); const a = lerp(-0.9, 0.5, eio(u)); return [c.clone().add(V(Math.sin(a) * 62, 22, Math.cos(a) * 62)), c.clone().add(V(0, -1, 0)), 40]; }, { sh: [-150, 0, -80, 80] });
shot(T.s12, T.s13, (t, u) => { const c = P(t); return [c.clone().add(V(lerp(-6, 4, u), lerp(16, 13, u), lerp(34, 28, u))), c.clone().add(V(0, -1.5, 0)), lerp(40, 34, u)]; }, { sh: [-155, 0, -80, 60] });
shot(T.s13, T.s14, (t, u) => { const c = P(t); return [c.clone().add(V(-4, lerp(60, 40, eio(u)), lerp(14, 10, eio(u)))), c.clone().add(V(0, -2, 0)), lerp(42, 34, u)]; }, { sh: [-160, 0, -80, 60] });
shot(T.s14, T.s15, (t, u) => { const c = P(t); return [c.clone().add(V(lerp(80, 110, u), lerp(34, 46, u), lerp(60, 80, u))), c.clone().add(V(-10, -2, 0)), lerp(40, 48, u)]; }, { sh: [-170, 0, -80, 140] });
shot(T.s15, T.s16, (t, u) => { const c = P(t); return [c.clone().add(V(60, lerp(60, 120, eio(u)), lerp(150, 260, eio(u)))), c.clone().add(V(40, 10, 0)), lerp(44, 52, u)]; }, { sh: [-100, 0, -40, 260] });
shot(T.s16, T.ende + 1, (t, u) => { const c = P(t); return [c.clone().add(V(60, lerp(120, 170, u), lerp(260, 340, u))), c.clone().add(V(40, 18, 0)), lerp(52, 56, u)]; }, { sh: [-100, 0, -40, 260], dark: 0.35 });
const PUNCH = [T.hit, T.s4 + 0.3, T.bruecke, T.touch, T.s12 + 0.3];
const ENVAT = (t) => (t < T.s11 ? ["mittag", "abend", 0.1 * ramp(t, 0, T.s11)] : ["mittag", "abend", lerp(0.1, 0.85, ramp(t, T.s11, T.ende))]);

function renderAt(t) {
  const sh = S.find((s) => t >= s.a && t < s.b) || S[S.length - 1];
  const u = clamp((t - sh.a) / (sh.b - sh.a));
  updateWorld(t); updatePeople(t);
  let [pos, look, fov] = sh.fn(t, u);
  const tin = t - sh.a, tout = sh.b - t; let zb = 0;
  if (tout < 0.22 && sh !== S[S.length - 1]) { const e = 1 - tout / 0.22; fov *= 1 - 0.32 * e * e; zb = e * e; }
  if (tin < 0.26 && sh !== S[0]) { const e = 1 - tin / 0.26; fov *= 1 + 0.45 * e * e; zb = Math.max(zb, e * e); }
  const pk = PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.5 ? Math.exp(-(t - p) * 8) : 0), 0);
  fov *= 1 - 0.12 * pk; zb = Math.max(zb, pk * 0.5);
  let shk = (sh.shake || 0) + (t > T.hit && t < T.hit + 0.8 ? 1.2 * (1 - ramp(t, T.hit, T.hit + 0.8)) : 0) + (t > T.touch && t < T.touch + 2.5 ? 1.6 * (1 - ramp(t, T.touch, T.touch + 2.5)) : 0);
  if (shk > 0) { pos = pos.clone().add(V(Math.sin(t * 37) * 0.3, Math.sin(t * 41 + 1) * 0.3, Math.sin(t * 29 + 2) * 0.3).multiplyScalar(shk)); }
  camera.up.set(...(sh.up || [0, 1, 0])); camera.position.copy(pos); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  const [e1, e2, eu] = ENVAT(t); applyEnv(e1, e2, eu, sh.fd ?? 0.0005);
  cabLight.visible = !!sh.cabin; const s4 = sh.sh; sunFocus(s4[0], s4[1], s4[2], s4[3]);
  skyU.time.value = t; grade.uniforms.zb.value = zb; grade.uniforms.time.value = t;
  grade.uniforms.dark.value = (sh.dark || 0) * ramp(t, sh.a, sh.a + 0.8) + (t < 0.25 ? 1 - t / 0.25 : 0);
  grade.uniforms.flash.value = 0.25 * PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.12 ? 1 - (t - p) / 0.12 : 0), 0);
  grade.uniforms.sat.value = 1.08; grade.uniforms.tilt.value = sh.tilt ?? (sh.cabin ? 0.5 : 1);
  composer.render();
}
let ready = false, pending = 0;
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; renderAt(pending); })();
