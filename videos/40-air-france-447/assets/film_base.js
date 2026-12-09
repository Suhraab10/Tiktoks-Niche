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
