// Video 38 „Was wäre, wenn jeder Mensch gleichzeitig aufhört zu arbeiten?“
// Low-Poly-Diorama-Stadt (Three.js), tausende Mini-Menschen, Zoom-Fahrten. Alles reine Funktion der Zeit t.
import * as THREE from "./lib/three.module.min.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { T } from "./timing.js";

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
plane(900, 36, "#4f84ad", 0, 0.04, -80, { m: { roughness: 0.25, metalness: 0.1 } });   // Fluss
plane(900, 3, "#8c8780", 0, 0.06, -61);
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
// Bank-Gebäude (Geldautomaten) + Supermarkt (offener Schnitt)
addB(20, 115, 22, 22, 16, "low", "#e8dcc6");
const MARKT = { x0: -34, x1: -10, z0: 60, z1: 94 };
box(24, 7, 0.8, "#efe8dc", -22, 0, MARKT.z0); box(24, 7, 0.8, "#efe8dc", -22, 0, MARKT.z1); box(0.8, 7, 34, "#efe8dc", MARKT.x0, 0, 77);
plane(24, 34, "#e8e4dc", -22, 0.08, 77);
box(0.8, 1.6, 34, "#3c9a5c", MARKT.x1, 5.4, 77);           // grünes Band oben vorn
const marktSign = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = "#2f8a4f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 92px Mont"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SUPERMARKT", w / 2, h / 2 + 4); });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.6), new THREE.MeshStandardMaterial({ map: marktSign, emissive: "#ffffff", emissiveMap: marktSign, emissiveIntensity: 0.15 })); s.position.set(MARKT.x1 + 0.45, 6.6, 77); s.rotation.y = Math.PI / 2; scene.add(s); }
box(0.6, 5.4, 0.6, "#efe8dc", MARKT.x1, 0, 61); box(0.6, 5.4, 0.6, "#efe8dc", MARKT.x1, 0, 93);
const SHELF = [];
for (let r = 0; r < 4; r++) { const z = 67 + r * 6.5; box(18, 2.4, 1.4, "#dcd7cf", -23, 0, z); for (let l = 0; l < 3; l++) for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 22; i++) SHELF.push({ x: -31.5 + i * 0.8, y: 0.25 + l * 0.75 + 0.3, z: z + s * 0.85, c: pick(["#e84a3c", "#f2b33d", "#3a86ff", "#2a9d8f", "#ff70a6", "#ffffff", "#8d5fd3", "#90be6d"]), k: R() }); }
const shelfMesh = new THREE.InstancedMesh(BOXG, mat("#ffffff"), SHELF.length); shelfMesh.castShadow = true; scene.add(shelfMesh);
SHELF.forEach((p, i) => shelfMesh.setColorAt(i, C(p.c)));
box(2.4, 1.1, 1.2, "#b9b4ac", -13, 0, 64); box(2.4, 1.1, 1.2, "#b9b4ac", -13, 0, 70);   // Kassen

// Geldautomaten an der Bank (Fassade x = 9)
const atmTexA = canvasTex(256, 192, (g, w, h) => { g.fillStyle = "#1d5fbf"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 34px Mont"; g.textAlign = "center"; g.fillText("BITTE KARTE", w / 2, 85); g.fillText("EINFÜHREN", w / 2, 130); });
const atmTexB = canvasTex(256, 192, (g, w, h) => { g.fillStyle = "#c5281c"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "900 40px Mont"; g.textAlign = "center"; g.fillText("KEIN", w / 2, 82); g.fillText("BARGELD", w / 2, 132); });
const atmScreens = [];
for (let i = 0; i < 3; i++) { const z = 108 + i * 3.4; box(1.2, 2.6, 2.2, "#4b5563", 8.6, 0, z); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshStandardMaterial({ map: atmTexA, emissive: "#fff", emissiveMap: atmTexA, emissiveIntensity: 0.5 })); s.position.set(7.98, 1.9, z); s.rotation.y = -Math.PI / 2; scene.add(s); atmScreens.push(s); }
const bankSign = canvasTex(512, 128, (g, w, h) => { g.fillStyle = "#123d7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23a"; g.font = "900 70px Mont"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("€ BANK", w / 2, h / 2 + 3); });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshStandardMaterial({ map: bankSign, emissive: "#fff", emissiveMap: bankSign, emissiveIntensity: 0.2 })); s.position.set(8.9, 5.2, 111.4); s.rotation.y = -Math.PI / 2; scene.add(s); }

// Müll (schwarze Säcke)
const BAGS = [];
const bagPiles = [[-20, 22], [-20, 22], [-20, 22], [-8.8, 46], [8.8, 52], [-8.8, 104], [8.8, 74], [8.8, 96], [-8.8, 128], [8.8, 140], [-36, 30], [36, 32], [-36, -28], [-8.8, 150], [8.8, 160]];
bagPiles.forEach(([px, pz], pi) => { const n = 26 + Math.floor(R() * 16); for (let i = 0; i < n; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 3.4; BAGS.push({ x: px + Math.cos(a) * r * 0.6, z: pz + Math.sin(a) * r, y: 0.5 + (1 - r / 3.4) * 1.3 * R(), s: rnd(0.55, 0.85), k: i / n * 0.85 + R() * 0.15, rot: R() * 6 }); } });
const bagMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#16181c", roughness: 0.28, metalness: 0.1, flatShading: true }), BAGS.length); bagMesh.castShadow = true; scene.add(bagMesh);

// Hafenkräne (Südufer West) + Containerschiffe
const CRANES = []; const craneLamp = new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#ffe9b0", emissiveIntensity: 0 });
for (const [cx, col] of [[-128, RED], [-102, BLUE], [-76, RED]]) {
  const g = new THREE.Group(); g.position.set(cx, 0, -58); scene.add(g);
  for (const [lx, lz] of [[-4, 2], [4, 2], [-4, -6], [4, -6]]) box(1, 26, 1, col, lx, 0, lz, { parent: g });
  box(9, 1.2, 1, col, 0, 12, 2, { parent: g }); box(9, 1.2, 1, col, 0, 12, -6, { parent: g });
  box(2.2, 1.8, 52, col, 0, 26, -18, { parent: g }); box(6, 4, 7, "#e9e4da", 0, 27.8, 4, { parent: g });
  for (let k = 0; k < 6; k++) box(0.5, 0.5, 0.5, "#f0f0f0", 0, 25, -40 + k * 8, { parent: g, cast: false, mat: craneLamp });
  const tr = box(3, 1.2, 3, "#3a3f48", 0, 24.6, -30, { parent: g });
  const cable = box(0.15, 1, 0.15, "#2b2b2b", 0, 0, -30, { parent: g, cast: false });
  const cont = box(2.6, 2.6, 6.2, pick(["#2a9d8f", "#e76f51", "#f4a261", "#3a86ff"]), 0, 0, -30, { parent: g });
  CRANES.push({ g, tr, cable, cont, ph: R() });
}
const CONT = [];
for (const [sx, sl] of [[-108, 70], [-20, 40]]) {
  box(sl, 4, 12, "#30343c", sx, -1, -86); box(sl, 0.6, 12.2, "#b23a30", sx, -1.2, -86); box(6, 8, 10, "#f2efe9", sx + sl / 2 - 5, 3, -86);
  for (let i = 0; i < sl / 7 - 1.6; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2 + Math.floor(R() * 3); k++) CONT.push([sx - sl / 2 + 4 + i * 6.6, 3 + k * 2.6, -90.5 + j * 2.9]);
}
{ const m = new THREE.InstancedMesh(BOXG, mat("#ffffff"), CONT.length); const m4 = new THREE.Matrix4(); CONT.forEach(([x, y, z], i) => { m4.compose(V(x, y + 1.3, z), new THREE.Quaternion(), V(6.2, 2.5, 2.7)); m.setMatrixAt(i, m4); m.setColorAt(i, C(pick(["#2a9d8f", "#e76f51", "#f4a261", "#3a86ff", "#e63946", "#90be6d", "#264653", "#ffb703"]))); }); m.castShadow = true; scene.add(m); }

// Bahn-Viadukt (x = 55) über den Fluss + Zug
const VX = 55;
box(6, 1.4, 470, "#9a8f84", VX, 6.6, -205);
for (let z = -430; z <= 20; z += 14) if (z < -105 || z > -55) box(2.2, 6.6, 2.2, "#8a7f74", VX, 0, z);
box(2.5, 6.6, 3, "#8a7f74", VX, 0, -104); box(2.5, 6.6, 3, "#8a7f74", VX, 0, -58);
for (const s of [-1, 1]) { for (let i = 0; i <= 16; i++) { const z = -104 + i * 3, a = Math.sin((i / 16) * Math.PI) * 9; box(0.5, a + 0.1, 0.5, RED, VX + s * 3, 8, z); }
  for (let i = 0; i < 16; i++) { const z0 = -104 + i * 3, a0 = Math.sin((i / 16) * Math.PI) * 9, a1 = Math.sin(((i + 1) / 16) * Math.PI) * 9; const m = box(0.7, 0.7, 3.3, RED, VX + s * 3, 8 + (a0 + a1) / 2 - 0.35, z0 + 1.5); m.rotation.x = -Math.atan2(a1 - a0, 3); } }
box(0.2, 0.25, 470, "#555", VX - 0.8, 8, -205, { cast: false }); box(0.2, 0.25, 470, "#555", VX + 0.8, 8, -205, { cast: false });
const TRAIN = new THREE.Group(); scene.add(TRAIN);
const trainWin = new THREE.MeshStandardMaterial({ color: "#2c3440", emissive: "#ffd99a", emissiveIntensity: 0, roughness: 0.4 });
for (let i = 0; i < 6; i++) { const z = -i * 12.4; box(3.2, 3.6, 12, "#f4f4f2", 0, 0.4, z, { parent: TRAIN }); box(3.25, 0.5, 12.05, RED, 0, 1.1, z, { parent: TRAIN, cast: false }); box(3.28, 0.9, 11, "#2c3440", 0, 2.2, z, { parent: TRAIN, mat: trainWin, cast: false });
  if (i === 0) box(3, 2.4, 1.4, RED, 0, 0.4, 6.4, { parent: TRAIN }); }

// ---------- FLUGHAFEN-HALLE (x = 2000) ----------
const HX = 2000;
plane(200, 200, "#d9d6d0", HX, 0.02, 0);
for (let i = -6; i <= 6; i++) plane(0.15, 200, "#c4c0b8", HX + i * 6, 0.04, 0);
box(120, 24, 2, "#eceae5", HX, 0, -16); box(2, 24, 80, "#e2dfd8", HX - 40, 0, 20); box(2, 24, 80, "#e2dfd8", HX + 40, 0, 20);
for (let i = -5; i <= 5; i++) if (Math.abs(i) > 2) box(1.4, 24, 1.4, "#c8c4bc", HX + i * 8, 0, -14.6);
const board = document.createElement("canvas"); board.width = 1024; board.height = 520; const bctx = board.getContext("2d");
const boardTex = new THREE.CanvasTexture(board); boardTex.colorSpace = THREE.SRGBColorSpace; boardTex.anisotropy = 8;
{ box(30, 13, 1.2, "#1d1f24", HX, 5.5, -14); const s = new THREE.Mesh(new THREE.PlaneGeometry(28.6, 11.8), new THREE.MeshBasicMaterial({ map: boardTex, toneMapped: false })); s.position.set(HX, 12, -13.35); scene.add(s);
  box(0.8, 6, 0.8, "#2a2c31", HX - 10, 0, -14); box(0.8, 6, 0.8, "#2a2c31", HX + 10, 0, -14); }
const hallLight = new THREE.PointLight("#fff4e0", 900, 140, 1.6); hallLight.position.set(HX, 20, 12); scene.add(hallLight);
const FLIGHTS = [["08:05", "LH 400", "NEW YORK"], ["08:15", "AF 1219", "PARIS"], ["08:20", "TK 1592", "ISTANBUL"], ["08:30", "BA 903", "LONDON"], ["08:40", "EK 46", "DUBAI"], ["08:45", "IB 3127", "MADRID"], ["08:55", "LX 1071", "ZÜRICH"], ["09:05", "SK 636", "KOPENHAGEN"]];
function drawBoard(t) {
  const g = bctx, w = 1024, h = 520; g.fillStyle = "#0d0f13"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffd23a"; g.font = "900 46px Mont"; g.textBaseline = "middle"; g.fillText("✈ ABFLUG", 26, 40);
  g.fillStyle = "#8b8f99"; g.font = "900 22px Mont"; g.fillText("ZEIT", 26, 86); g.fillText("FLUG", 150, 86); g.fillText("ZIEL", 320, 86); g.fillText("STATUS", 700, 86);
  const chars = "ABCDEFGHIKLMNOPRSTUZ0123456789";
  FLIGHTS.forEach(([tm, fl, dest], i) => {
    const y = 128 + i * 50; g.fillStyle = i % 2 ? "#14171d" : "#181b22"; g.fillRect(14, y - 22, w - 28, 44);
    g.font = "900 30px Mont"; g.fillStyle = "#f2f2f2"; g.fillText(tm, 26, y); g.fillText(fl, 150, y); g.fillText(dest, 320, y);
    const tf = T.s5 + 0.5 + i * 0.22, dt = t - tf;
    let s = "PLANMÄSSIG", col = "#6fe07a";
    if (dt > 0 && dt < 0.28) { s = ""; for (let k = 0; k < 10; k++) s += chars[Math.floor(hsh(i * 97 + k, Math.floor(t * 30)) * chars.length)]; col = "#f2f2f2"; }
    else if (dt >= 0.28) { s = "ANNULLIERT"; col = "#ff3b30"; }
    if (dt >= 0.28) { g.fillStyle = "rgba(255,59,48,0.18)"; g.fillRect(690, y - 20, 310, 40); }
    g.fillStyle = col; g.fillText(s, 700, y);
  });
  boardTex.needsUpdate = true;
}

// ---------- VORFELD mit geparkten Flugzeugen (x = 3500) ----------
const AX = 3500;
plane(1600, 1600, "#8f9298", AX, 0.02, 0, { m: { roughness: 0.95 } });
for (let r = -6; r <= 6; r++) plane(1600, 0.6, "#e8c547", AX, 0.04, r * 44 + 22);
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
const TAILS = ["#1d3f8f", "#c8102e", "#0a7c66", "#f2a900", "#5b2a86", "#0a6fb8", "#e05a1e"];
for (let r = -5; r <= 5; r++) for (let c = -6; c <= 6; c++) {
  if (R() < 0.08) continue; const p = makePlane(pick(TAILS)); p.position.set(AX + c * 44 + (r % 2) * 10, 0, r * 44); p.rotation.y = Math.PI / 2 + (r % 2 ? 0.0 : Math.PI) + rnd(-0.08, 0.08); scene.add(p);
}
box(500, 18, 40, "#d6d3cc", AX, 0, -270);

// Nachtflieger über der Stadt (Neustart)
const JET = makePlane("#c8102e"); JET.scale.setScalar(1.2); scene.add(JET);
const blink = []; for (const [x, c] of [[-18, "#ff2a2a"], [18, "#2aff5a"], [0, "#ffffff"]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); b.position.set(x, 2.6, x ? 1 : -22); JET.add(b); blink.push(b); }

// ---------- HIMALAYA-SICHT (Jalandhar, x = -3000) ----------
const HIX = -3000;
plane(4000, 4000, "#a8a073", HIX, 0.02, -1000, { m: { roughness: 1 } });
{
  const n = 360, roofs = [], walls = [];
  for (let i = 0; i < n; i++) { const a = R() * 6.28, r = 20 + Math.sqrt(R()) * 210; const x = HIX + Math.cos(a) * r * 1.3, z = 40 + Math.sin(a) * r * 0.9 - 60; if (Math.abs(x - HIX) < 14 && z > 60) continue; const w = rnd(6, 11), d = rnd(6, 11), h = rnd(4, 11); walls.push([x, z, w, d, h, pick(["#f1d9a8", "#e6b88a", "#f4e7cf", "#d98f6b", "#cfe0e8", "#f2c4c4", "#c9e3c2", "#f5f0e6", "#e9a96e"])]); roofs.push([x, z, w, d, h]); }
  const wm = new THREE.InstancedMesh(BOXG, mat("#ffffff"), walls.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  walls.forEach(([x, z, w, d, h, c], i) => { m4.compose(V(x, h / 2, z), q, V(w, h, d)); wm.setMatrixAt(i, m4); wm.setColorAt(i, C(c)); }); wm.castShadow = wm.receiveShadow = true; scene.add(wm);
  const rm = new THREE.InstancedMesh(BOXG, mat("#ffffff"), roofs.length);
  roofs.forEach(([x, z, w, d, h], i) => { m4.compose(V(x, h + 0.3, z), q, V(w + 0.4, 0.6, d + 0.4)); rm.setMatrixAt(i, m4); rm.setColorAt(i, C(pick(["#b5543c", "#d9d2c3", "#8a8f99", "#c4663f"]))); }); rm.castShadow = true; scene.add(rm);
  for (let i = 0; i < 40; i++) { const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(3, 5), 0), mat("#5f8a3e")); tr.position.set(HIX + rnd(-300, 300), 4, rnd(-260, 120)); tr.castShadow = true; scene.add(tr); }
}
const MOUNTS = new THREE.Group(); scene.add(MOUNTS);
for (let i = 0; i < 26; i++) {
  const x = HIX + (i - 13) * 210 + rnd(-60, 60), z = -2500 + rnd(-200, 200), h = rnd(260, 480), r = h * rnd(1.1, 1.5);
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6 + Math.floor(R() * 3)), mat("#6f7c95")); m.position.set(x, h / 2 - 20, z); m.rotation.y = R() * 6; MOUNTS.add(m);
  const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, m.geometry.parameters.radialSegments), mat("#f6f8fc", { roughness: 0.6 })); s.position.set(x, h - 20 - h * 0.21 + 1, z); s.rotation.y = m.rotation.y; MOUNTS.add(s);
}

// ---------- Lichter-Feld für den Neustart (Straßenlaternen bis zum Horizont) ----------
const WAVE_O = V(180, 0, -2900);
const LP = [], LPN = 9000;
for (let i = 0; i < LPN; i++) {
  let x, z; if (i < 6500) { x = rnd(-2200, 2200); z = rnd(-3000, -480); } else { x = rnd(-320, 320); z = rnd(-470, 340); }
  if (i < 6500) { const gx = Math.round(x / 40) * 40, gz = Math.round(z / 40) * 40; if (R() < 0.5) x = gx; else z = gz; }
  LP.push(x, 0.8, z);
}
const lpGeo = new THREE.BufferGeometry(); lpGeo.setAttribute("position", new THREE.Float32BufferAttribute(LP, 3)); const lpCol = new Float32Array(LPN * 3); lpGeo.setAttribute("color", new THREE.BufferAttribute(lpCol, 3));
const dot = canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,0.7)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
const lamps = new THREE.Points(lpGeo, new THREE.PointsMaterial({ size: 4.5, sizeAttenuation: false, vertexColors: true, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); scene.add(lamps);
const LPD = []; for (let i = 0; i < LPN; i++) LPD.push(Math.hypot(LP[i * 3] - WAVE_O.x, LP[i * 3 + 2] - WAVE_O.z));

const LITS = buildCity();
BLD.forEach((b) => (b.dw = Math.hypot(b.x - WAVE_O.x, b.z - WAVE_O.z)));
const CAMD = Math.hypot(0 - WAVE_O.x, 110 - WAVE_O.z);
const waveR = (t) => (t < T.welle ? -1 : 60 + Math.pow(ramp(t, T.welle, T.s15 + 0.4), 1.35) * (CAMD + 300));
window.__wave = (t) => Math.max(0, CAMD - waveR(t)) * 1.8; // Meter bis zur Lichtwelle (für das HUD)

// ---------- MENSCHEN ----------
const bodyG = new THREE.CylinderGeometry(0.27, 0.32, 1.15, 6); bodyG.translate(0, 0.6, 0);
const headG = new THREE.SphereGeometry(0.22, 7, 5); headG.translate(0, 1.45, 0);
const PPL = [];
const SHIRTS = ["#e63946", "#f4a261", "#2a9d8f", "#264653", "#e9c46a", "#457b9d", "#ffffff", "#8d5fd3", "#ff70a6", "#3a86ff", "#fb5607", "#222222", "#90be6d", "#ffbe0b", "#06d6a0"];
const SKIN = ["#f1c8a5", "#d9a37c", "#a8714d", "#7a4b32", "#f5d6bd", "#c68a5e"];
function addP(zone, n, gen) { for (let i = 0; i < n; i++) { const p = { zone, k: R(), col: pick(SHIRTS), skin: pick(SKIN), ph: R() * 6.28, spd: rnd(0.9, 1.6), ...gen(i) }; PPL.push(p); } }
const inRect = (x0, x1, z0, z1, walk = 0.3) => () => { let x, z; do { x = rnd(x0, x1); z = rnd(z0, z1); } while (Math.hypot(x, z) < 6.3 || Math.hypot(x + 20, z - 22) < 4.2 || (Math.abs(x - TOWER.x) < 5 && Math.abs(z - TOWER.z) < 5)); return { x, z, walk: R() < walk, dir: R() * 6.28, rect: [x0, x1, z0, z1] }; };
addP("platz", 2600, inRect(-41, 41, -31, 32, 0.25));
addP("allee", 520, () => ({ x: rnd(-8.5, 8.5), z: rnd(34, 270), walk: R() < 0.6, dir: R() < 0.5 ? Math.PI / 2 : -Math.PI / 2, rect: [-9, 9, 34, 270] }));
addP("halle", 900, () => ({ x: HX + rnd(-36, 36), z: rnd(-4, 50), walk: R() < 0.2, dir: R() * 6.28, rect: [HX - 37, HX + 37, -6, 52] }));
addP("atm", 46, (i) => ({ x: 6.9 + Math.sin(i * 1.7) * 0.25, z: 106 + i * 0.95 - (i > 14 ? 0 : 0), walk: false, dir: -Math.PI / 2, q: i }));
addP("markt", 70, (i) => ({ x: rnd(-31, -12), z: 64 + Math.floor(R() * 5) * 6.5 + rnd(-0.4, 0.4) + 3.2, walk: R() < 0.7, dir: R() < 0.5 ? 0 : Math.PI, rect: [-32, -12, 62, 92] }));
addP("schlange", 40, (i) => ({ x: -7.2, z: 62 - i * 0.95 + 14, walk: false, dir: Math.PI, q: i }));
addP("hima", 700, () => { const a = R() * 6.28, r = 10 + Math.sqrt(R()) * 160; return { x: HIX + Math.cos(a) * r * 0.7, z: 70 + Math.sin(a) * r * 0.28, walk: R() < 0.15, dir: R() * 6.28, rect: [HIX - 140, HIX + 140, 20, 120], look: true }; });
const NP = PPL.length;
const bodyM = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.8, flatShading: true }), NP);
const headM = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.7, flatShading: true }), NP);
bodyM.castShadow = headM.castShadow = true; bodyM.frustumCulled = headM.frustumCulled = false; scene.add(bodyM, headM);
PPL.forEach((p, i) => { bodyM.setColorAt(i, C(p.col)); headM.setColorAt(i, C(p.skin)); });
const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));
function zoneFrac(z, t) {
  const lock = t >= T.s10 && t < T.s11;
  if (z === "platz") return lock ? 0.004 : t >= T.s13 && t < T.welle ? 0.55 : 1;
  if (z === "allee") return lock ? 0 : t >= T.s13 && t < T.welle ? 0.3 : 1;
  if (z === "atm") return t < T.s8 - 1 ? 0.25 : lerp(0.3, 1, ramp(t, T.s8 - 0.3, T.s8 + 2.6));
  if (z === "markt") return t < T.s7 ? 0.9 : lerp(0.9, 0.35, ramp(t, T.s7, T.s8));
  if (z === "schlange") return t < T.s7 ? 0.2 : lerp(0.3, 1, ramp(t, T.s7, T.s7 + 2.5));
  return 1;
}
const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), Y = V(0, 1, 0), ZERO = V(0, 0, 0), sc1 = V(1.25, 1.25, 1.25);
function updatePeople(t) {
  for (let i = 0; i < NP; i++) {
    const p = PPL[i], f = zoneFrac(p.zone, t);
    if (p.k >= f) { m4.makeScale(0, 0, 0); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4); continue; }
    let x = p.x, z = p.z, y = 0, ry = -p.dir + Math.PI / 2;
    if (p.walk) { x += Math.cos(p.dir) * p.spd * t; z += Math.sin(p.dir) * p.spd * t; x = wrap(x, p.rect[0], p.rect[1]); z = wrap(z, p.rect[2], p.rect[3]); y = Math.abs(Math.sin(t * 7 + p.ph)) * 0.12; }
    else { x += Math.sin(t * 0.7 + p.ph) * 0.15; z += Math.cos(t * 0.6 + p.ph) * 0.15; ry = p.ph + Math.sin(t * 0.4 + p.ph) * 0.6; if (p.look) ry = Math.PI; }
    if (p.zone === "platz" && t >= T.welle) { const u = (t - T.welle) * 1.4, a = Math.atan2(p.z, p.x); x += Math.cos(a) * u; z += Math.sin(a) * u; ry = -a + Math.PI / 2; y = Math.abs(Math.sin(t * 8 + p.ph)) * 0.12; }
    qq.setFromAxisAngle(Y, ry); m4.compose(V(x, y, z), qq, sc1); bodyM.setMatrixAt(i, m4); headM.setMatrixAt(i, m4);
  }
  bodyM.instanceMatrix.needsUpdate = headM.instanceMatrix.needsUpdate = true;
}

// ---------- Stadt-Zustand pro Zeit ----------
function storyHours(t) { // Uhrzeit der Geschichte in Stunden
  if (t < T.s10) return 8 + (t / T.s10) * 11.2;
  if (t < T.s13) return 11 + (t - T.s10) * 0.05;
  return 24 - (T.glocke - t) / 3600 + (t > T.glocke ? (t - T.glocke) * 0.02 : 0);
}
window.__hours = storyHours;
function updateWorld(t) {
  const hrs = storyHours(t) % 12, mins = (storyHours(t) * 60) % 60;
  for (const [hh, mh] of HANDS) { hh.rotation.z = -(hrs / 12) * Math.PI * 2; mh.rotation.z = -(mins / 60) * Math.PI * 2; }
  // Zug: fährt, bremst bei „halt“, fährt beim Neustart wieder an
  const v0 = 22, a = v0 / (T.halt - T.s3 + 0.8), stopZ = -50; let zf;
  if (t < T.halt) { const d = T.halt - t; zf = stopZ - (d < T.halt - T.s3 + 0.8 ? 0.5 * a * d * d : v0 * d); } else if (t < T.z1 - 0.2) zf = stopZ; else zf = stopZ + 0.5 * 9 * Math.pow(t - T.z1 + 0.2, 2);
  TRAIN.position.set(VX, 7.3, zf); trainWin.emissiveIntensity = t > T.s13 ? (t > T.welle ? 1.4 : 0) : 0;
  // Kräne: heben bis „frier“, dann erstarrt, beim Neustart wieder an
  const tt = t < T.frier ? t : t < T.z2 - 0.1 ? T.frier : T.frier + (t - T.z2 + 0.1) * 1.6;
  CRANES.forEach((c, i) => { const u = clamp((tt - (T.s4 - 3 - i * 1.5)) / 6.5); const cz = lerp(-34, -22, eio(clamp(u * 1.4 - 0.4))), cy = lerp(3.5, 19, eio(clamp(u * 1.6))) - (i === 1 ? 2 : 0);
    const sw = t < T.frier ? Math.sin(t * 2.2 + i) * 0.08 : 0; c.tr.position.z = cz; c.cont.position.set(0, cy, cz); c.cont.rotation.z = sw; c.cable.position.set(0, cy + 2.6, cz); c.cable.scale.y = Math.max(0.1, 24.6 - cy - 2.6); });
  // Supermarkt-Regale leeren sich
  const gone = t < T.s7 ? 0.05 : lerp(0.05, 0.92, eio(ramp(t, T.s7, T.s8 + 0.5)));
  SHELF.forEach((p, i) => { if (p.k < gone) m4.makeScale(0, 0, 0); else m4.compose(V(p.x, p.y, p.z), qq.identity(), V(0.6, 0.6, 0.5)); shelfMesh.setMatrixAt(i, m4); }); shelfMesh.instanceMatrix.needsUpdate = true;
  // Müll türmt sich (ab s6 bleibt er liegen)
  const bagU = t < T.s6 ? 0.04 : lerp(0.15, 1, eout(ramp(t, T.s6 - 0.2, T.s6 + 2.8)));
  BAGS.forEach((b, i) => { const vis = b.k < bagU, pop = vis ? clamp((bagU - b.k) * 8) : 0; m4.compose(V(b.x, b.y * pop, b.z), qq.setFromAxisAngle(Y, b.rot), V(b.s * pop, b.s * 0.85 * pop, b.s * pop)); bagMesh.setMatrixAt(i, m4); }); bagMesh.instanceMatrix.needsUpdate = true;
  // Geldautomaten
  atmScreens.forEach((s, i) => { const red = t > T.s8 + 0.9 + i * 0.35; s.material.map = s.material.emissiveMap = red ? atmTexB : atmTexA; });
  // Fensterlicht: Abend → ein paar Fenster, Nacht → aus, Lichtwelle → alle an
  const R0 = waveR(t), night = t >= T.s13, eve = t >= T.s9 && t < T.s10 ? ramp(t, T.s9, T.s10) : 0, lockdown = t >= T.s10 && t < T.s11;
  for (const b of BLD) {
    let l = 0;
    if (night) { l = b.rl < 0.05 ? 0.35 : 0; if (R0 > 0) l = Math.max(l, clamp((R0 - b.dw) / 60) * (0.75 + 0.5 * b.rl)); }
    else if (eve) l = b.rl < 0.55 ? eve * 0.8 : 0;
    else if (lockdown) l = 0;
    b.lit.setColorAt(b.li, _a.setRGB(l, l * 0.95, l * 0.9));
  }
  LITS.forEach((m) => { m.instanceColor.needsUpdate = true; m.visible = night || eve > 0; });
  craneLamp.emissiveIntensity = t > T.welle ? 6 : 0; faceMat.emissiveIntensity = night ? 0.9 : eve * 0.6;
  // Laternen bis zum Horizont
  for (let i = 0; i < LPN; i++) { let l = 0; if (night) { l = (i % 23 === 0 ? 0.25 : 0); if (R0 > 0) l = Math.max(l, clamp((R0 - LPD[i]) / 50)); } else if (eve) l = i >= 6500 ? eve * 0.6 : eve * 0.25; l *= 1.1; lpCol[i * 3] = l; lpCol[i * 3 + 1] = l * 0.78; lpCol[i * 3 + 2] = l * 0.45; }
  lpGeo.attributes.color.needsUpdate = true; lamps.visible = night || eve > 0;
  // Nachtflug
  JET.visible = t > T.s14; JET.position.set(-130 + (t - T.z3) * 70, 80 + (t - T.z3) * 2, -40); JET.rotation.set(0, Math.PI / 2, -0.06);
  blink.forEach((b, i) => (b.visible = i < 2 || Math.sin(t * 12) > 0.4));
  drawBoard(t); updateBackground(t);
}


// ---------- Hintergrund-Leben ----------
const BZ = -101, BY = 16;
box(900, 1.6, 6, "#9a8f84", 0, BY - 1.6, BZ);
for (let x = -420; x <= 420; x += 30) if (Math.abs(x - VX) > 8) box(2.4, BY - 1.6, 3, "#8a7f74", x, 0, BZ);
for (let x0 = -210; x0 < 210; x0 += 30) for (const s2 of [-1, 1]) {
  for (let i = 0; i < 10; i++) { const xa = x0 + i * 3, xb = xa + 3, a0 = Math.sin((i / 10) * Math.PI) * 7, a1 = Math.sin(((i + 1) / 10) * Math.PI) * 7; const m = box(3.3, 0.6, 0.6, RED, (xa + xb) / 2, BY + (a0 + a1) / 2 - 0.3, BZ + s2 * 2.8, { cast: false }); m.rotation.z = Math.atan2(a1 - a0, 3); if (i % 2) box(0.4, a0, 0.4, RED, xa, BY, BZ + s2 * 2.8, { cast: false }); }
}
const TRAIN2 = new THREE.Group(); scene.add(TRAIN2);
for (let i = 0; i < 8; i++) { box(11.5, 3.2, 3, i ? "#f2f2ee" : "#e8c547", -i * 12, 0, 0, { parent: TRAIN2 }); box(11.55, 0.8, 3.05, "#2c3440", -i * 12, 1.7, 0, { parent: TRAIN2, mat: trainWin, cast: false }); box(11.6, 0.35, 3.08, "#3d6fb6", -i * 12, 0.6, 0, { parent: TRAIN2, cast: false }); }
function train2X(t) {
  const v = 34, a = T.s3, b = T.s3 + 2.4, c = T.welle + 1, d = c + 2.4;
  let s1 = v * Math.min(t, a); if (t > a) { const u = Math.min(t, b) - a; s1 += v * (u - (u * u) / (2 * (b - a))); }
  if (t > c) { const u = Math.min(t, d) - c; s1 += v * (u * u) / (2 * (d - c)) + v * Math.max(0, t - d); }
  return -330 + ((s1 % 760) + 760) % 760 - 0;
}
const SKYPL = [];
for (let i = 0; i < 2; i++) { const p = makePlane(i ? "#1d3f8f" : "#0a7c66"); scene.add(p);
  const trail = new THREE.Mesh(BOXG, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false, fog: false })); scene.add(trail); SKYPL.push({ p, trail, i }); }
const BIRDS = [], NB = 26;
const wingG = new THREE.BoxGeometry(1.1, 0.08, 0.45); wingG.translate(0.55, 0, 0);
const wingL = new THREE.InstancedMesh(wingG, mat("#2a2a30"), NB), wingR = new THREE.InstancedMesh(wingG, mat("#2a2a30"), NB); wingL.frustumCulled = wingR.frustumCulled = false; scene.add(wingL, wingR);
for (let i = 0; i < NB; i++) BIRDS.push({ r: 26 + R() * 22, y: 32 + R() * 16, ph: R() * 6.28, sp: 0.35 + R() * 0.15, fl: R() * 6 });
function updateBackground(t) {
  TRAIN2.position.set(train2X(t), BY, BZ);
  SKYPL.forEach(({ p, trail, i }) => {
    const on = t < T.s5 + 0.2 || t > T.welle + 1.2; p.visible = on; trail.visible = on && t < T.s13;
    const x = i ? 420 - ((t * 38 + 150) % 900) : -460 + ((t * 42 + 80) % 900), y = i ? 230 : 175, z = i ? -520 : -360;
    p.position.set(x, y, z); p.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; p.scale.setScalar(1.6);
    const L = 220; trail.scale.set(L, 1.6, 1.6); trail.position.set(x + (i ? 1 : -1) * (L / 2 + 30), y + 4, z); trail.material.opacity = 0.45;
  });
  const q2 = new THREE.Quaternion(), e = new THREE.Euler();
  BIRDS.forEach((b, i) => { const vis = t < T.s13; const a = b.ph + t * b.sp, x = Math.cos(a) * b.r, z = Math.sin(a) * b.r * 0.8, y = b.y + Math.sin(t * 0.7 + i) * 2; const fl = Math.sin(t * 9 + b.fl) * 0.7;
    for (const [m, sg] of [[wingL, -1], [wingR, 1]]) { if (!vis) { m4.makeScale(0, 0, 0); m.setMatrixAt(i, m4); continue; } e.set(0, -a + (sg < 0 ? Math.PI : 0), sg * fl * (sg < 0 ? -1 : 1)); q2.setFromEuler(e); m4.compose(V(x, y, z), q2, V(1.2, 1.2, 1.2)); m.setMatrixAt(i, m4); } });
  wingL.instanceMatrix.needsUpdate = wingR.instanceMatrix.needsUpdate = true;
  if (ANTRED) ANTRED.visible = t > T.s9 && Math.sin(t * 4) > -0.2;
}
// ---------- KAMERA: Shots mit Zoom-Fahrten ----------
// k = [[pos], [ziel], fov] Start → Ende; env = Stimmung; sh = Schatten-Fokus
const S = [];
const shot = (a, b, k0, k1, o = {}) => S.push({ a, b, k0, k1, ease: eio, ...o });
const ENVAT = (t) => {
  if (t < T.s10) { if (t < 14) return ["morgen", "mittag", ramp(t, 4, 14)]; if (t < T.s9) return ["mittag", "abend", ramp(t, 24, T.s9 + 1) * 0.35]; return ["mittag", "abend", lerp(0.35, 1, ramp(t, T.s9, T.s9 + 1.6))]; }
  if (t < T.s12) return ["covid", "covid", 0]; if (t < T.s13) return ["klar", "klar", 0]; return ["nacht", "nacht", 0];
};
shot(0, T.s1, [[4, 13, 36], [TOWER.x, 38.5, TOWER.z], 9], [[6, 34, 92], [4, 31, -60], 52], { ease: (u) => eio(u), sh: [0, 0, -10, 120] });
shot(T.s1, T.s2, [[-10, 52, 118], [0, 40, -60], 54], [[-4, 46, 98], [0, 35, -60], 48], { sh: [0, 0, -20, 170] });
shot(T.s2, T.s3, [[-8, 70, 36], [0, 0, 2], 48], [[-3, 16, 14], [0, 0, 1], 34], { sh: [0, 0, 0, 60] });
shot(T.s3, T.s4, [[6, 30, -40], [VX, 8, -76], 46], [[16, 22, -52], [VX, 8, -70], 34], { sh: [VX, 0, -70, 60] });
shot(T.s4, T.s5, [[-82, 24, -30], [-102, 17, -70], 26], [[-58, 42, 6], [-102, 15, -72], 46], { sh: [-100, 0, -70, 80] });
shot(T.s5, T.s6, [[HX, 16, 120], [HX, 3, -10], 52], [[HX, 12, 64], [HX, 4.5, -13], 42], { sh: [HX, 0, 10, 70], hall: 1 });
shot(T.s6, T.s7, [[-2, 34, 60], [-20, 0, 22], 46], [[4, 17, 42], [-20, 0, 22], 36], { sh: [0, 0, 60, 60] });
shot(T.s7, T.s8, [[6, 30, 104], [-22, 0, 78], 44], [[-2, 17, 92], [-22, 0, 78], 38], { sh: [-22, 0, 77, 50] });
shot(T.s8, T.s9, [[-6, 8, 132], [8, 1.6, 114], 38], [[-3, 5, 124], [8, 1.8, 112], 30], { sh: [6, 0, 115, 40] });
shot(T.s9, T.s10, [[0, 22, 40], [0, 10, -60], 30], [[0, 90, 230], [0, 66, -120], 56], { ease: eout, sh: [0, 0, -40, 200] });
shot(T.s10, T.s11, [[0, 26, 50], [0, 16, -40], 46], [[0, 50, 106], [0, 40, -60], 54], { sh: [0, 0, -10, 120] });
shot(T.s11, T.s12, [[AX + 8, 55, 4], [AX + 6, 0, 0], 30], [[AX + 30, 520, 120], [AX, 0, -40], 50], { ease: (u) => eio(u), sh: [AX, 0, 0, 300] });
shot(T.s12, T.s13, [[HIX, 30, 210], [HIX, 30, -1500], 50], [[HIX, 32, 200], [HIX, 90, -2400], 34], { sh: [HIX, 0, 40, 200], haze: 1 });
shot(T.s13, T.s14, [[TOWER.x - 2, 39, TOWER.z + 30], [TOWER.x, 38.5, TOWER.z], 20], [[0, 40, 80], [10, 14, -40], 48], { sh: [0, 0, -10, 120] });
shot(T.s14, T.z1, [[0, 480, 430], [0, 0, -1500], 50], [[0, 400, 340], [0, 0, -1200], 44], { sh: [0, 0, -40, 200] });
shot(T.z1, T.z2, [[10, 26, -44], [VX, 8, -62], 40], [[20, 20, -54], [VX, 8, -58], 28], { sh: [VX, 0, -50, 60] });
shot(T.z2, T.z3, [[-70, 34, -10], [-102, 18, -66], 42], [[-78, 30, -24], [-102, 18, -66], 28], { sh: [-100, 0, -70, 80] });
shot(T.z3, T.stempel, [[0, 20, 60], [-128, 80, -40], 30], [[0, 20, 60], [-52, 82, -40], 22], { sh: [0, 0, 0, 100] });
shot(T.stempel, T.s16, [[0, 22, 60], [0, 14, -40], 36], [[0, 90, 220], [0, 34, -90], 52], { ease: eout, sh: [0, 0, 0, 200] });
shot(T.s16, T.ende + 1, [[0, 90, 220], [0, 34, -90], 52], [[0, 150, 330], [0, 40, -160], 56], { ease: (u) => u, sh: [0, 0, 0, 200], dark: 0.35 });
const PUNCH = [T.halt, T.frier, T.s5 + 1.0, T.s6 + 0.6, T.s8 + 0.9, T.glocke, T.welle, T.z1, T.z2, T.z3, T.stempel];
window.__punch = PUNCH;

const _p = V(0, 0, 0), _l = V(0, 0, 0);
function renderAt(t) {
  const sh = S.find((s) => t >= s.a && t < s.b) || S[S.length - 1];
  const u = sh.ease(clamp((t - sh.a) / (sh.b - sh.a)));
  _p.set(...sh.k0[0]).lerp(V(...sh.k1[0]), u); _l.set(...sh.k0[1]).lerp(V(...sh.k1[1]), u);
  let fov = lerp(sh.k0[2], sh.k1[2], u);
  // Zoom-Übergang: Ende jedes Shots reinzoomen, Anfang des nächsten aus dem Zoom kommen + Zoom-Blur
  const tin = t - sh.a, tout = sh.b - t; let zb = 0;
  if (tout < 0.22 && sh !== S[S.length - 1]) { const e = 1 - tout / 0.22; fov *= 1 - 0.32 * e * e; zb = e * e; }
  if (tin < 0.26 && sh !== S[0]) { const e = 1 - tin / 0.26; fov *= 1 + 0.45 * e * e; zb = Math.max(zb, e * e); }
  const pk = PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.5 ? Math.exp(-(t - p) * 8) : 0), 0);
  fov *= 1 - 0.12 * pk; zb = Math.max(zb, pk * 0.5);
  camera.position.copy(_p); camera.lookAt(_l); camera.fov = fov; camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  const [e1, e2, eu] = ENVAT(t);
  let fd; if (sh.haze) fd = lerp(0.0016, 0.00022, eio(ramp(t, sh.a + 0.4, sh.a + 3.0))); if (t >= T.s13) fd = 0.0011;
  applyEnv(e1, e2, eu, fd);
  MOUNTS.visible = t >= T.s12 - 0.1 && t < T.s13;
  hallLight.visible = !!sh.hall; const s4 = sh.sh; sunFocus(s4[0], s4[1], s4[2], s4[3]);
  grade.uniforms.zb.value = zb; grade.uniforms.time.value = t; skyU.time.value = t; grade.uniforms.dark.value = (sh.dark || 0) * ramp(t, sh.a, sh.a + 0.8) + (t < 0.25 ? 1 - t / 0.25 : 0);
  grade.uniforms.flash.value = 0.22 * PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.12 ? 1 - (t - p) / 0.12 : 0), 0);
  grade.uniforms.sat.value = t >= T.s10 && t < T.s11 ? 0.75 : 1.08; grade.uniforms.tilt.value = sh.haze ? 0.3 : 1;
  updatePeople(t); updateWorld(t);
  composer.render();
}
let ready = false, pending = 0;
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; renderAt(pending); })();
