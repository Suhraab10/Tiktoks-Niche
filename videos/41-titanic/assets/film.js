// POV „Du bist auf der Titanic“ – Video 41 (Three.js), reine Funktion der Timeline-Zeit t.
// Einheiten: Meter, Wasserlinie y = 0.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T, TALK } from "./timing.js";

const W = 1080, H = 1920, DURATION = T.ende;
const canvas = document.getElementById("film-canvas");
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sine: (u) => 0.5 - Math.cos(Math.PI * u) / 2, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
{ const ff = new FontFace("Lilita One", "url(assets/fonts/LilitaOne.ttf)"); document.fonts.add(ff); await ff.load(); }

// ---------- Renderer + Post ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 120000);
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
const rpass = new RenderPass(new THREE.Scene(), camera); composer.addPass(rpass);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.85, 0.55, 0.78); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.5 }, grain: { value: 0.012 }, time: { value: 0 }, rgb: { value: 0 }, tear: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 0.97, 0.9) }, sat: { value: 1 }, warm: { value: 0 }, dark: { value: 0 }, heat: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, grain, time, rgb, tear, flash, sat, warm, dark, heat; uniform vec3 flashCol; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*37.1) * 43758.5453); }
    float hl(float y){ return fract(sin(floor(y)*91.7 + floor(time*24.)*13.1)*43758.5); }
    void main(){ vec2 uv=vUv; float band=hl(uv.y*28.); uv.x += tear*(band>0.72 ? (band-0.72)*1.6-0.2 : 0.)*0.5;
      uv.x += heat*sin(uv.y*90.+time*20.)*0.0025;
      vec3 c; c.r=texture2D(tDiffuse,uv+vec2(rgb*0.012,0.)).r; c.g=texture2D(tDiffuse,uv).g; c.b=texture2D(tDiffuse,uv-vec2(rgb*0.012,0.)).b;
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, c*vec3(1.25,0.95,0.7), warm);
      vec2 d=vUv-.5; d.x*=.62; c*=mix(1.,smoothstep(.8,.2,length(d)),vig);
      c += (h(vUv*1000.)-.5)*grain; c*=1.-dark; c=mix(c, flashCol, clamp(flash,0.,1.)); gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Material-Helfer ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o })); return matCache.get(k); }
function NEON(color, k = 2.2) { const key = "neon" + color + k; if (!matCache.has(key)) matCache.set(key, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false })); return matCache.get(key); }
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
const box = (w, h, d, m, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m);
const sph = (r, m, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75)), m);
const cyl = (a, b, h, m, s = 24) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const UBOX = new THREE.BoxGeometry(1, 1, 1);
const QY = (ry) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry);
// Instanz-Sammler pro Szene
function instancer(scene) {
  const G = {};
  return { add(key, geo, mat, pos, q, scl, color) { (G[key] ||= { geo, mat, list: [] }).list.push([new THREE.Matrix4().compose(pos, q || new THREE.Quaternion(), scl), color]); },
    flush() { const out = {}; for (const k in G) { const { geo, mat, list } = G[k]; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([m, c], i) => { im.setMatrixAt(i, m); if (c) im.setColorAt(i, new THREE.Color(c)); }); im.frustumCulled = false; scene.add(im); out[k] = im; } return out; } };
}
// Glüh-Sprite (radialer Verlauf)
const glowTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
function glow(color, size, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); s.scale.set(size, size, 1); return s; }
const NEONC = ["#00e5ff", "#ff2bd6", "#ff8a00", "#7a5cff", "#39ff88", "#ff3355", "#ffe14a", "#3d8bff"];
// Fenster-Raster-Textur (Plattenbau / Bürohaus) – emissive
function windowTex(seed, cols, rows, warmth = 0.6, lit = 0.45) {
  return canvasTex(256, 512, (c, w, h) => { c.fillStyle = "#05060c"; c.fillRect(0, 0, w, h); const r = mulberry32(seed); const cw = w / cols, rh = h / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (r() > lit) { c.fillStyle = "#0d1020"; } else { const k = r(); c.fillStyle = k < warmth ? `hsl(${32 + r() * 18},90%,${55 + r() * 20}%)` : k < warmth + 0.25 ? `hsl(${190 + r() * 30},90%,${60 + r() * 20}%)` : `hsl(${290 + r() * 40},85%,${62 + r() * 15}%)`; }
      c.fillRect(x * cw + cw * 0.18, y * rh + rh * 0.2, cw * 0.64, rh * 0.55); } });
}
// ---------- Outfit-Details: Prints, Ketten, Hosen-Streifen, Risse, Sohlen, Rucksack, Kopfhörer ----------
const printCache = new Map();
function printTex(kind, base, acc) {
  const key = kind + base + acc; if (printCache.has(key)) return printCache.get(key);
  const t = canvasTex(256, 272, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = acc; c.strokeStyle = acc; c.lineWidth = 10; c.textAlign = "center"; c.textBaseline = "middle";
    const txt = (s, size, y = 140) => { c.font = `700 ${size}px "Lilita One"`; c.fillText(s, 128, y); };
    if (kind === "smile") { c.beginPath(); c.arc(128, 140, 62, 0, 7); c.fill(); c.fillStyle = base; c.fillRect(102, 112, 14, 22); c.fillRect(140, 112, 14, 22); c.lineWidth = 9; c.strokeStyle = base; c.beginPath(); c.arc(128, 145, 32, 0.25, Math.PI - 0.25); c.stroke(); }
    if (kind === "flame") { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(70 + i * 29, 220); c.quadraticCurveTo(60 + i * 29, 150 - (i % 2) * 40, 84 + i * 29, 70 + (i % 2) * 30); c.quadraticCurveTo(100 + i * 29, 160, 98 + i * 29, 220); c.fill(); } }
    if (kind === "bolt") { c.beginPath(); c.moveTo(150, 50); c.lineTo(85, 150); c.lineTo(125, 150); c.lineTo(100, 235); c.lineTo(175, 120); c.lineTo(135, 120); c.closePath(); c.fill(); }
    if (kind === "star") { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 30 : 72, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(128 + Math.cos(a) * r, 140 + Math.sin(a) * r); } c.fill(); }
    if (kind === "heart") { c.beginPath(); c.moveTo(128, 210); c.bezierCurveTo(30, 140, 70, 60, 128, 110); c.bezierCurveTo(186, 60, 226, 140, 128, 210); c.fill(); }
    if (kind === "ghost") { c.beginPath(); c.arc(128, 120, 55, Math.PI, 0); c.lineTo(183, 210); for (let i = 0; i < 4; i++) c.lineTo(183 - (i + 0.5) * 27.5, i % 2 ? 210 : 190); c.lineTo(73, 210); c.fill(); c.fillStyle = base; c.fillRect(103, 105, 14, 22); c.fillRect(139, 105, 14, 22); }
    if (kind === "stripes") { for (let y = 0; y < h; y += 46) c.fillRect(0, y, w, 20); }
    if (kind === "check") { for (let y = 0; y < h; y += 34) for (let x = 0; x < w; x += 34) if (((x + y) / 34) % 2 === 0) c.fillRect(x, y, 34, 34); }
    if (kind === "argyle") { c.globalAlpha = 0.55; for (let y = -40; y < h; y += 80) for (let x = 0; x < w + 64; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 32, y + 40); c.lineTo(x, y + 80); c.lineTo(x - 32, y + 40); c.fill(); } c.globalAlpha = 1; c.fillStyle = "#e8e0d0"; for (let i = 0; i < 4; i++) c.fillRect(124, 40 + i * 60, 8, 8); }
    if (kind === "floral") { const r = mulberry32(3); for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 10, y + Math.sin(k * 1.26) * 10, 8, 0, 7); c.fill(); } c.fillStyle = "#ffe26a"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.fillStyle = acc; } }
    if (kind === "raincoat") { c.fillStyle = "#cfd6dc"; c.fillRect(0, 150, w, 22); c.fillStyle = "#e0b200"; c.fillRect(124, 0, 8, h); c.fillStyle = "#333"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(146, 40 + i * 60, 7, 0, 7); c.fill(); } }
    if (kind === "post") { c.fillStyle = "#1f2a44"; c.beginPath(); c.arc(128, 115, 48, 0, 7); c.fill(); c.fillStyle = base; c.beginPath(); c.arc(128, 115, 34, 0, 7); c.fill(); c.fillStyle = "#1f2a44"; c.fillRect(100, 108, 56, 14); txt("POST", 46, 205); }
    if (kind === "brot") { c.fillStyle = "#c8873e"; c.beginPath(); c.ellipse(128, 120, 70, 38, 0, 0, 7); c.fill(); c.strokeStyle = "#8a5a22"; c.lineWidth = 6; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(108 + i * 30, 100); c.lineTo(122 + i * 30, 140); c.stroke(); } c.fillStyle = "#3b2a20"; txt("BROT", 44, 205); c.fillStyle = "rgba(255,255,255,.5)"; const r = mulberry32(8); for (let i = 0; i < 60; i++) c.fillRect(r() * w, r() * h, 4, 4); }
    if (kind.startsWith("txt:")) { const s = kind.slice(4); txt(s, s.length > 6 ? 40 : s.length > 3 ? 64 : 96); }
    if (kind.startsWith("num:")) { txt(kind.slice(4), 120, 150); }
  });
  printCache.set(key, t); return t;
}
const TZ = 0.355; // Vorderseite des runden Rumpfs
function addOutfit(o, root, legs, top) {
  if (o.lifevest) { const vm = M("#efe9dc", { roughness: 0.85 }); const v = mm(cap(0.47, 0.3, 1.14, 0.84), vm, 0, 1.68, 0); root.add(v); for (const x of [-0.2, 0.2]) root.add(mm(ell(0.02, 0.36, 0.02, 8), M("#b8a888"), x, 1.68, 0.39)); root.add(mm(ell(0.55, 0.04, 0.42), M("#c8b89a"), 0, 1.4, 0)); }
  if (o.blanket) { root.add(mm(cap(0.55, 0.6, 1.15, 0.9), M(o.blanket, { roughness: 1 }), 0, 1.6, 0)); }
  if (o.pearls) { const pm = new THREE.MeshStandardMaterial({ color: "#f4f0e6", roughness: 0.15, metalness: 0.1 }); for (let i = 0; i <= 12; i++) { const u = i / 12, a = (u - 0.5) * 2.0; root.add(mm(ell(0.035, 0.035, 0.035, 10), pm, Math.sin(a) * 0.36, 2.06 - Math.sin(u * Math.PI) * 0.16, Math.cos(a) * 0.3 + 0.04)); } }
  if (o.suit) { const sh = mm(ell(0.2, 0.34, 0.06), M("#f4f2ee", { roughness: 0.5 }), 0, 1.84, TZ - 0.03); root.add(sh); root.add(mm(cap(0.045, 0.32), M(o.tie || "#111114", { roughness: 0.4 }), 0, 1.78, TZ + 0.01));
    for (const s of [-1, 1]) { const la = mm(ell(0.08, 0.36, 0.05), M(o.top || "#111"), s * 0.2, 1.84, TZ - 0.02); la.rotation.z = s * 0.3; root.add(la); } }
  if (o.bowtie) { const bm = M(o.bowtie); for (const s of [-1, 1]) root.add(mm(ell(0.08, 0.06, 0.04), bm, s * 0.07, 2.04, TZ + 0.02)); }
  if (o.scarf) { const sm = M(o.scarf, { roughness: 0.9 }); const t = mm(geo("scarf", () => new THREE.TorusGeometry(0.33, 0.13, 14, 28)), sm, 0, 2.1, 0); t.rotation.x = Math.PI / 2; t.scale.set(1, 0.85, 1); root.add(t); root.add(mm(cap(0.09, 0.3, 1.4, 0.6), sm, 0.2, 1.84, TZ + 0.03)); }
  if (o.belt) root.add(mm(ell(0.5, 0.05, 0.4), M("#1c1410"), 0, 1.1, 0));
}
function addHeadGear(o, hp) {
  if (o.topHat) { const hm = M(o.topHat, { roughness: 0.45 }); hp(geo("thB", () => new THREE.CylinderGeometry(1.12, 1.12, 0.06, 40)), hm, 0, 0.66, 0); hp(geo("thC", () => new THREE.CylinderGeometry(0.72, 0.68, 1.0, 40)), hm, 0, 1.18, 0); hp(geo("thR", () => new THREE.CylinderGeometry(0.69, 0.69, 0.16, 40)), M("#5a1a1a"), 0, 0.77, 0); }
  if (o.flatCap) { const cm = M(o.flatCap, { roughness: 0.9 }); const c = hp(ell(1.08, 0.5, 1.1, 36), cm, 0, 0.66, -0.1); c.rotation.x = -0.12; const b = hp(ell(0.6, 0.06, 0.4), cm, 0, 0.66, 0.78); b.rotation.x = 0.12; }
  if (o.officerCap) { const cm = M("#141a2e", { roughness: 0.6 }); hp(geo("ocW", () => new THREE.CylinderGeometry(1.1, 0.95, 0.38, 40)), M("#f4f2ee", { roughness: 0.5 }), 0, 0.92, 0); hp(geo("ocB", () => new THREE.CylinderGeometry(0.95, 0.95, 0.24, 40)), cm, 0, 0.66, 0);
    const v = hp(ell(0.66, 0.06, 0.4), M("#0a0a0a", { roughness: 0.2 }), 0, 0.52, 0.84); v.rotation.x = 0.3; hp(ell(0.13, 0.09, 0.05), M("#d8c070", { metalness: 1, roughness: 0.3 }), 0, 0.72, 0.96); }
  if (o.bonnet) { const bm = M(o.bonnet, { roughness: 0.8 }); const b = hp(geo("bnB", () => new THREE.CylinderGeometry(1.35, 1.35, 0.05, 40)), bm, 0, 0.62, 0.05); b.rotation.x = -0.18; hp(ell(0.82, 0.45, 0.82), bm, 0, 0.72, -0.05); hp(ell(0.2, 0.2, 0.2), M(o.bonnetFlower || "#f4f2ee"), 0.6, 0.82, 0.45); }
}

// ---------- Klötzchen-Menschen (Roblox-Look) mit Neon-Konturen ----------
const blocks = [];
const eyeW = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 });
const pupM = new THREE.MeshStandardMaterial({ color: "#0b0b0e", roughness: 0.2 });
const mouthM = new THREE.MeshStandardMaterial({ color: "#2a0c10", roughness: 0.6 });
const toothM = M("#f4f1ea", { roughness: 0.4 });
const RB = (w, h, d, m, r = 0.06) => box(w, h, d, m, r);
const edgeCache = new Map();
function outline(parent, w, h, d, color, y = 0, z = 0) { const k = [w, h, d].join(","); if (!edgeCache.has(k)) edgeCache.set(k, new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 1.02, h * 1.02, d * 1.02)));
  const l = new THREE.LineSegments(edgeCache.get(k), lineMat(color)); l.position.set(0, y, z); parent.add(l); return l; }
const lineMats = new Map();
function lineMat(color) { if (!lineMats.has(color)) lineMats.set(color, new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.4), toneMapped: false, transparent: true, opacity: 0.9 })); return lineMats.get(color); }
// ---------- Runde Cartoon-Figuren (großer Kugelkopf, weiche Formen, Clean-Cartoon) ----------
const HR = 0.7, HC = 0.66, FS = 1.35;   // Kopfradius, Kopfmitte über Hals, Gesichts-Skalierung
const GEO = new Map(); const geo = (k, f) => { if (!GEO.has(k)) GEO.set(k, f()); return GEO.get(k); };
const ell = (sx, sy, sz, seg = 28) => geo(`e${sx},${sy},${sz},${seg}`, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)).scale(sx, sy, sz));
const cap = (r, l, sx = 1, sz = 1) => geo(`c${r},${l},${sx},${sz}`, () => new THREE.CapsuleGeometry(r, l, 8, 20).scale(sx, 1, sz));
const mm = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const fz = (x, y, d = 0) => Math.sqrt(Math.max(0, (HR / FS) ** 2 - x * x - y * y)) - d;   // Kugeloberfläche im Gesichtsraum
const eyeM = new THREE.MeshStandardMaterial({ color: "#2b1a14", roughness: 0.18, metalness: 0.05 });
const hiM = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const blushM = new THREE.MeshStandardMaterial({ color: "#f29a94", roughness: 0.8, transparent: true, opacity: 0.55, depthWrite: false });
function makeBlock(o, scene) {
  const sc = o.scale || 0.62, root = new THREE.Group(); root.scale.setScalar(sc); scene.add(root);
  const skin = M(o.skin || "#f2c9a0", { roughness: 0.6 }), top = M(o.top || "#3a6ea5", { roughness: 0.75 }), pants = M(o.pants || "#2c3446", { roughness: 0.85 }), shoeM = M(o.shoe || "#1c1c20", { roughness: 0.5 });
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.22, 1.0, 0); g.add(mm(cap(0.19, 0.5), pants, 0, -0.38, 0)); g.add(mm(ell(0.21, 0.14, 0.3), shoeM, 0, -0.88, 0.07)); root.add(g); return g; });
  root.add(mm(cap(0.44, 0.42, 1.12, 0.8), top, 0, 1.58, 0));   // Rumpf (weich, rund)
  root.add(mm(ell(0.5, 0.28, 0.4), pants, 0, 1.08, 0));         // Hüfte
  if (o.coatLen) { const c = mm(geo(`coat${o.coatLen}`, () => new THREE.CylinderGeometry(0.47, 0.5 + o.coatLen * 0.16, o.coatLen, 28, 1, true)), new THREE.MeshStandardMaterial({ color: o.top, roughness: 0.75, side: THREE.DoubleSide }), 0, 1.25 - o.coatLen / 2, 0); c.scale.z = 0.82; root.add(c); }
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.62, 2.0, 0); g.add(mm(ell(0.2, 0.2, 0.2), o.sleeve === false ? skin : top, 0, -0.02, 0)); g.add(mm(cap(0.15, 0.52), o.sleeve === false ? skin : top, 0, -0.44, 0)); g.add(mm(ell(0.19, 0.2, 0.19), skin, 0, -0.96, 0.02)); root.add(g); return g; });
  addOutfit(o, root, legs, top);
  const neck = new THREE.Group(); neck.position.y = 2.12; neck.rotation.order = "YXZ"; root.add(neck);
  const head = mm(ell(HR, HR * 0.97, HR * 0.95, 40), skin, 0, HC, 0); neck.add(head);
  for (const s of [-1, 1]) neck.add(mm(ell(0.11, 0.15, 0.08), skin, s * HR * 0.97, HC - 0.02, -0.02));   // Ohren
  const face = new THREE.Group(); face.position.set(0, HC, 0); face.scale.setScalar(FS); neck.add(face);
  const eyes = [-1, 1].map((s) => { const x = s * 0.17, y = 0.04; const e = mm(ell(0.062, 0.078, 0.04), eyeM, x, y, fz(x, y, 0.012)); face.add(e);
    const p = mm(ell(0.018, 0.018, 0.012, 12), hiM, x + 0.022, y + 0.03, fz(x, y, -0.03)); face.add(p); return { e, p, s }; });
  const browG = geo("brow", () => new THREE.CapsuleGeometry(0.018, 0.1, 4, 10).rotateZ(Math.PI / 2));
  const brows = [-1, 1].map((s) => { const b = mm(browG, M(o.brow || o.hair || "#3a2a1a"), s * 0.17, 0.24, fz(s * 0.17, 0.2, -0.008)); face.add(b); return b; });
  const mouth = mm(ell(0.07, 0.022, 0.02), mouthM, 0, -0.2, fz(0, -0.2, 0.004)); face.add(mouth);
  const teeth = mm(ell(0.055, 0.012, 0.012), toothM, 0, -0.18, fz(0, -0.18, -0.008)); face.add(teeth);
  const corners = [-1, 1].map((s) => { const c = mm(ell(0.016, 0.03, 0.012), mouthM, s * 0.17, -0.17, fz(s * 0.07, -0.17, 0.002)); face.add(c); return c; });
  face.add(mm(ell(0.055, 0.048, 0.05), skin, 0, -0.06, fz(0, -0.06, 0.012)));   // Knubbelnase
  for (const s of [-1, 1]) { const b = mm(ell(0.07, 0.045, 0.02), blushM, s * 0.29, -0.09, fz(s * 0.29, -0.09, 0.004)); b.rotation.y = s * 0.55; face.add(b); }
  const hairM = M(o.hair || "#3a2a1a", { roughness: 0.85 });
  const HG = new THREE.Group(); HG.position.y = HC; HG.scale.setScalar(HR); neck.add(HG);   // Einheits-Kopfraum
  const hp = (g, m, x, y, z, rx = 0) => { const q = mm(g, m, x, y, z); q.rotation.x = rx; HG.add(q); return q; };
  const hairCap = (r = 1.05, th = 0.4, tilt = -0.42) => hp(geo(`hc${r},${th}`, () => new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI * th)), hairM, 0, 0, 0, tilt);
  const lumps = (n, seed) => { const r = mulberry32(seed); for (let i = 0; i < n; i++) { const a = -0.4 + r() * 3.9, el = 0.55 + r() * 0.75; const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el) * 0.9 - 0.1).normalize(); if (d.z > 0.45 && d.y < 0.75) continue; hp(ell(0.34, 0.26, 0.34, 18), hairM, d.x * 0.9, d.y * 0.92, d.z * 0.92); } };
  const hs = o.hairStyle || "short";
  if (hs === "short" || hs === "pigtails" || hs === "bun" || hs === "long" || hs === "curls") { if (!o.topHat && !o.officerCap) { hairCap(); lumps(hs === "curls" ? 16 : 8, o.seed + 3); } else hairCap(1.03, 0.5, -0.9); }
  if (hs === "bun") hp(ell(0.36, 0.32, 0.36), hairM, 0, 0.78, -0.62);
  if (hs === "pigtails") for (const s of [-1, 1]) hp(ell(0.26, 0.42, 0.26), hairM, s * 0.98, -0.15, -0.25);
  if (hs === "long") hp(ell(0.95, 1.0, 0.5), hairM, 0, -0.35, -0.55);
  if (hs === "bald") hp(geo("bald", () => new THREE.SphereGeometry(1.03, 32, 8, Math.PI * 0.6, Math.PI * 0.8, Math.PI * 0.48, Math.PI * 0.2)), hairM, 0, 0, 0);
  if (o.beard) hp(ell(0.82, 0.5, 0.6), hairM, 0, -0.52, 0.32);
  if (o.mustache) for (const s of [-1, 1]) { const q = hp(ell(0.17, 0.07, 0.08), hairM, s * 0.13, -0.26, 0.95); q.rotation.z = -s * 0.25; }
  addHeadGear(o, hp);
  const phone = RB(0.24, 0.42, 0.05, M("#111"), 0.03); phone.position.set(0, -1.12, 0.18); phone.rotation.x = -1.2; arms[1].add(phone); phone.visible = false;
  const cup = RB(0.18, 0.28, 0.18, M("#f4f2ee"), 0.03); cup.position.set(0, -1.15, 0.12); arms[0].add(cup); cup.visible = !!o.cup;
  const c = { o, root, legs, arms, neck, head, eyes, brows, mouth, teeth, corners, phone, cup, expr: "neutral", talk: 0, sc, props: [] };
  blocks.push(c); return c;
}
function resetPose(c) { c.legs.forEach((l) => l.rotation.set(0, 0, 0)); c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.06 : 0.06)); c.neck.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.expr = "neutral"; c.talk = 0; c.phone.visible = false; }
function walkPose(c, ph, amt = 1, armAmt = 1) { const a = Math.sin(ph) * 0.65 * amt; c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * 0.8 * armAmt; c.arms[1].rotation.x = a * 0.8 * armAmt; c.root.position.y += Math.abs(Math.cos(ph)) * 0.05 * amt * c.sc; }
function faceUpdate(c, t) {
  const blink = Math.min(((t * 0.9 + c.o.seed * 0.37) % 4) < 0.12 ? 0.15 : 1, 1 - 0.93 * (c.closed || 0)); const wide = c.expr === "shock" || c.expr === "fear" ? 1.25 : 1;
  c.eyes.forEach(({ e, p }) => { e.scale.set(1, wide * blink, 1); p.scale.set(c.expr === "shock" ? 0.7 : 1, blink, 1); });
  const ex = c.expr; const ta = c.talk; const sm = ex === "smile" || ex === "laugh";
  c.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ex === "shock" || ex === "fear" ? 0.29 : sm ? 0.27 : 0.24; b.rotation.z = ex === "fear" ? -s * 0.3 : ex === "squint" ? s * 0.25 : 0; });
  const open = ex === "shock" ? 2.6 : ex === "laugh" ? 2.0 + Math.abs(Math.sin(t * 14)) * 1.2 : ex === "fear" ? 1.8 : 1;
  c.mouth.scale.set(sm ? 1.3 : ex === "shock" ? 0.8 : 1, (sm ? 1.6 : open * 1.4) + ta * 2.0, 1); c.mouth.position.y = -0.2 - ta * 0.05 - (open - 1) * 0.02;
  c.teeth.visible = (sm && ex === "laugh") || ta > 0.25; c.teeth.position.y = -0.185;
  c.corners.forEach((k, i) => { const s = i ? 1 : -1; k.visible = sm; k.position.x = s * 0.075; k.position.y = -0.18; k.rotation.z = -s * 0.6; });
}
// Gesten (Arme lokal: x negativ = nach vorne/oben)
const POSE = {
  phoneEar(c, t) { c.arms[1].rotation.set(-2.5, 0, -0.65); c.phone.visible = true; c.phone.rotation.set(0, 0, 0); c.phone.position.set(-0.05, -1.12, 0.12); c.talk = 0.15 + Math.abs(Math.sin(t * 11 + c.o.seed)) * 0.35; c.arms[0].rotation.x += Math.sin(t * 2.2 + c.o.seed) * 0.25 - 0.2; },
  phoneLook(c, t) { c.arms[1].rotation.set(-1.2, 0, -0.35); c.arms[0].rotation.set(-1.1, 0, 0.35); c.phone.visible = true; c.phone.position.set(-0.1, -1.12, 0.12); c.phone.rotation.set(-0.35, 0, 0); c.neck.rotation.x = 0.35; },
  selfie(c, t) { c.arms[1].rotation.set(-2.2, 0.0, -0.35 + Math.sin(t * 1.5) * 0.1); c.phone.visible = true; c.phone.position.set(0, -1.14, 0.1); c.phone.rotation.set(-1.8, Math.PI, 0); c.expr = "smile"; c.arms[0].rotation.set(-0.3, 0, 0.9 + Math.sin(t * 3) * 0.2); c.neck.rotation.z = 0.15; },
  talk(c, t) { const s = c.o.seed; c.talk = 0.12 + Math.abs(Math.sin(t * 12 + s)) * 0.35; c.arms[0].rotation.set(-0.6 - Math.abs(Math.sin(t * 2.6 + s)) * 0.7, 0, 0.3 + Math.sin(t * 3.1 + s) * 0.25); c.arms[1].rotation.set(-0.3 - Math.abs(Math.sin(t * 1.9 + s * 2)) * 0.5, 0, -0.25); c.neck.rotation.y = Math.sin(t * 1.3 + s) * 0.25; },
  laugh(c, t) { c.expr = "laugh"; c.arms[0].rotation.set(-0.5, 0, 0.5); c.arms[1].rotation.set(-1.6, 0, -0.2); c.neck.rotation.x = -0.25 + Math.sin(t * 14) * 0.05; c.root.position.y += Math.abs(Math.sin(t * 14)) * 0.02; },
  wave(c, t) { c.arms[1].rotation.set(-2.9, 0, -0.3 + Math.sin(t * 9) * 0.35); c.expr = "smile"; },
  point(c, t) { c.arms[1].rotation.set(-2.6, 0, -0.15); c.expr = "shock"; c.neck.rotation.x = -0.55; },
  guitar(c, t) { c.arms[0].rotation.set(-1.0, 0, 0.6); c.arms[1].rotation.set(-0.7 + Math.sin(t * 16) * 0.25, 0, -0.5); c.neck.rotation.x = 0.2 + Math.sin(t * 4) * 0.08; c.legs[1].rotation.x = Math.max(0, Math.sin(t * 8)) * -0.2; },
  pockets(c) { c.arms.forEach((a, i) => a.rotation.set(0.25, 0, i ? 0.12 : -0.12)); },
  coffee(c, t) { c.arms[0].rotation.set(-1.4 - Math.max(0, Math.sin(t * 0.9 + c.o.seed)) * 0.6, 0, 0.3); c.cup.visible = true; },
  shield(c, t, u = 1) { for (const [i, a] of c.arms.entries()) { const s = i ? -1 : 1; a.rotation.x = lerp(a.rotation.x, -2.55, u); a.rotation.z = lerp(a.rotation.z, s * 0.55, u); } c.neck.rotation.x = lerp(c.neck.rotation.x, 0.45, u); c.expr = "fear"; c.legs[0].rotation.x = lerp(0, 0.25, u); c.root.rotation.x = lerp(0, 0.12, u); },
};
// Zufälliges, individuelles Aussehen
const SKINS = ["#f6d2b0", "#efc2a0", "#e8b896", "#d9a07a", "#c99772", "#b07a55", "#8d5a3c", "#6e4430", "#4f3022", "#f2c9a0"];
const HAIRS = ["#1a1410", "#3a2214", "#6a3e1e", "#a8642e", "#d8b060", "#e8e0d0", "#9a9a9a", "#c0392b", "#ff6fa8", "#3d8bff", "#7a5cff", "#20201f"];
const STYLES = ["short", "short", "long", "bun", "afro", "curls", "mohawk", "beanie", "pigtails", "bald", "short", "long"];
const TOPC = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#e67e22", "#16a085", "#f1c40f", "#e84393", "#00a8cc", "#30336b", "#111114", "#f4f2ee", "#ff6b81", "#1e272e", "#6ab04c", "#4b4b6b"];
const PANTC = ["#1f2a44", "#2c3446", "#3a3228", "#111114", "#5a6a7a", "#7a6a4a", "#8a8f98", "#2e4a3a", "#4a2a3a", "#d8d4cc"];
const PRINTS = ["smile", "flame", "bolt", "star", "heart", "ghost", "stripes", "check", "txt:BERLIN", "txt:B", "num:030", "txt:KIEZ", "txt:SPREE", "num:23", "txt:ICH", "txt:LOVE", "floral", null, null];
function randomLook(seed, extra = {}) {
  const r = mulberry32(seed * 131 + 7); const pick = (a) => a[Math.floor(r() * a.length)];
  const top = pick(TOPC), hs = pick(STYLES);
  const o = { seed, skin: pick(SKINS), hair: pick(HAIRS), hairStyle: hs, top, pants: pick(PANTC), shoe: pick(["#1c1c20", "#f4f2ee", "#c0392b", "#2e86c1", "#e8e0d0"]),
    neon: pick(NEONC), print: pick(PRINTS), printCol: pick(["#ffffff", "#ffe14a", "#00e5ff", "#ff2bd6", "#39ff88", "#111111"]), scale: 0.58 + r() * 0.08,
    hatCol: pick(["#c0392b", "#f1c40f", "#2e86c1", "#111", "#f4f2ee", "#8e44ad"]), hatCol2: pick(["#f4f2ee", "#111", "#ffe14a"]) };
  if (o.printCol === top) o.printCol = "#ffffff";
  if (r() > 0.75) o.chain = pick(["#d8c070", "#d0d4da"]);
  if (r() > 0.8) o.glasses = pick([true, "#c0392b", "#d8c070"]);
  if (r() > 0.75) o.headphones = pick(["#111", "#f4f2ee", "#ff2bd6", "#00e5ff"]);
  if (r() > 0.8) o.backpack = pick(["#ff6fa8", "#2e86c1", "#27ae60", "#111", "#f1c40f"]);
  if (r() > 0.85) o.stripes = pick(["#ffffff", "#ffe14a", "#00e5ff"]);
  if (r() > 0.85) o.rips = true;
  if (r() > 0.55) { o.sole = pick(NEONC); o.soleGlow = true; }
  if (r() > 0.85 && hs !== "beanie") o.hat = "cap";
  if (r() > 0.88) o.scarf = pick(["#c0392b", "#f4f2ee", "#8e44ad"]);
  if (r() > 0.85) o.beard = true; else if (r() > 0.9) o.mustache = true;
  if (r() > 0.8) o.coatLen = 0.4 + r() * 0.4;
  if (r() > 0.85) o.bag = pick(["#3a2a1e", "#111", "#7a1f24"]);
  return { ...o, ...extra };
}
// Hund (Klötzchen)
function makeDog(scene, col = "#c8873e") { const g = new THREE.Group(); const m = M(col); const b = RB(0.3, 0.26, 0.62, m, 0.05); b.position.y = 0.36; g.add(b); const h = RB(0.26, 0.24, 0.26, m, 0.05); h.position.set(0, 0.56, 0.36); g.add(h); const sn = RB(0.12, 0.1, 0.12, M("#2a1a10"), 0.02); sn.position.set(0, 0.52, 0.52); g.add(sn);
  const legs = []; for (const [x, z] of [[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]]) { const l = RB(0.08, 0.26, 0.08, m, 0.02); l.geometry.translate(0, -0.13, 0); l.position.set(x, 0.26, z); g.add(l); legs.push(l); }
  const tail = RB(0.06, 0.06, 0.24, m, 0.02); tail.position.set(0, 0.48, -0.38); tail.rotation.x = 0.6; g.add(tail); scene.add(g); return { g, legs, tail }; }
// Fahrrad (Klötzchen)
function makeBike(scene, col) { const g = new THREE.Group(); const fm = M(col, { metalness: 0.5, roughness: 0.4 }); const tm = M("#111");
  const wheels = [-0.55, 0.55].map((z) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 8, 24), tm); w.rotation.y = Math.PI / 2; w.position.set(0, 0.34, z); g.add(w); return w; });
  const f1 = box(0.05, 0.05, 1.0, fm); f1.position.set(0, 0.62, 0); g.add(f1); const f2 = box(0.05, 0.5, 0.05, fm); f2.position.set(0, 0.55, -0.2); g.add(f2); const f3 = box(0.05, 0.6, 0.05, fm); f3.position.set(0, 0.7, 0.48); f3.rotation.x = -0.3; g.add(f3);
  const hb = box(0.6, 0.05, 0.05, fm); hb.position.set(0, 0.98, 0.56); g.add(hb); const seat = box(0.14, 0.05, 0.26, tm); seat.position.set(0, 0.82, -0.22); g.add(seat);
  const lamp = glow("#fff2c0", 0.5); lamp.position.set(0, 0.85, 0.62); g.add(lamp); scene.add(g); return { g, wheels }; }

// =====================================================================
// TITANIC: Nacht 14./15. April 1912 – spiegelglattes Meer, kein Mond, Sterne.
// Einheiten Meter, y = oben, Wasserlinie y = 0. Schiff fährt Richtung −z (Bug lokal z = −135).
// Zwei Hälften F (Bug) und A (Heck), Bruchstelle lokal z = ZB.
// =====================================================================
const SEA = new THREE.Scene(); SEA.environment = ENV; SEA.environmentIntensity = 0.1;
const FOG_AIR = new THREE.Color("#060a14"), FOG_UNDER = new THREE.Color("#021820"), FOG_DAWN = new THREE.Color("#9a8494");
SEA.fog = new THREE.FogExp2(FOG_AIR.clone(), 0.0011);
const ZB = 32;
// ---------- Sterne (Himmel + Spiegelung im Wasser) ----------
const GLSL_STARS = `
  float sh1(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
  float starL(vec3 d, float sc, float th){ vec3 q=d*sc; vec3 c=floor(q); float h=sh1(c); if(h<th) return 0.; vec3 o=vec3(sh1(c+1.3),sh1(c+2.7),sh1(c+4.1))*0.6+0.2; float r=length(fract(q)-o); return smoothstep(0.24,0.,r)*(0.35+0.65*sh1(c+9.1)); }
  float stars(vec3 d){ return starL(d,150.,0.978)*1.7 + starL(d,290.,0.972)*0.9 + starL(d,470.,0.968)*0.5; }
  vec3 dawnSky(vec3 d){ float y=clamp(d.y,0.,1.); float e=max(dot(normalize(vec3(d.x,0.,d.z)+1e-4), vec3(1.,0.,0.)),0.);
    vec3 c=mix(vec3(1.0,0.56,0.42), vec3(0.45,0.5,0.72), smoothstep(0.,0.3,y)); c=mix(c, vec3(0.2,0.26,0.45), smoothstep(0.3,0.9,y)); return c + vec3(1.,0.62,0.3)*pow(e,5.)*exp(-y*9.)*0.9; }`;
const skyU = { time: { value: 0 }, dawn: { value: 0 }, fogC: { value: FOG_AIR.clone() } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform float time, dawn; uniform vec3 fogC; varying vec3 p; ${GLSL_STARS}
      float h2(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(p); float y=clamp(d.y,0.,1.);
        vec3 col=mix(vec3(0.03,0.045,0.085), vec3(0.006,0.01,0.025), smoothstep(0.,0.55,y));
        float bd=dot(d,normalize(vec3(0.55,0.2,-0.8))); vec2 mq=vec2(atan(d.z,d.x)*3., bd*14.);
        float mw=exp(-bd*bd/0.016)*(0.45+0.55*n2(mq*2.)*n2(mq*5.3+3.)); col+=vec3(0.085,0.09,0.12)*mw*smoothstep(0.02,0.35,d.y);
        col+=vec3(0.95,0.97,1.)*stars(d)*smoothstep(0.,0.1,d.y)*(1.+mw*0.6)*(1.-dawn);
        col=mix(col, dawnSky(d), dawn);
        col=mix(fogC, col, smoothstep(-0.02,0.05,d.y)); gl_FragColor=vec4(col,1.); }` }));
  sk.frustumCulled = false; SEA.add(sk); }
const sHemi = new THREE.HemisphereLight("#4a5a86", "#04070c", 0.42); SEA.add(sHemi);
const starL = new THREE.DirectionalLight("#8094c0", 0.32); starL.position.set(-200, 400, 150); SEA.add(starL);
const dawnL = new THREE.DirectionalLight("#ffb090", 0); dawnL.position.set(600, 120, -100); SEA.add(dawnL);
const camFill = new THREE.PointLight("#a8b8dc", 0, 12, 1.4); SEA.add(camFill);
// ---------- Ozean: spiegelglatt (GPU + identische CPU-Version) ----------
const W5 = [[1, 0.3, 62, 1.1], [0.7, 1, 37, 0.7], [-0.4, 1, 21, 0.38], [1, -0.6, 11, 0.18], [0.2, -1, 6.3, 0.09]].map(([x, z, L, A]) => { const l = Math.hypot(x, z); return [x / l, z / l, L, A]; });
const seaU = { uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uCalm: { value: 0.2 }, uDawn: { value: 0 }, uStar: { value: 1 } };
const GLSL_H = `uniform float uT, uCalm; uniform vec2 uOff;
  float Wv(vec2 p, vec2 d, float L, float A){ float k=6.2831/L; float ph=dot(p,d)*k - uT*sqrt(9.8*k); float s=sin(ph)*0.5+0.5; return A*(pow(s,1.6)*2.-1.); }
  float H(vec2 p){ float h=0.; ${W5.map(([x, z, L, A]) => `h+=Wv(p,vec2(${x.toFixed(4)},${z.toFixed(4)}),${L.toFixed(1)},${A.toFixed(2)});`).join(" ")} return h*uCalm; }`;
const seaState = { calm: 0.2 };
function waveH(x, z, t) { let h = 0; for (const [dx, dz, L, A] of W5) { const k = 6.2831 / L; const ph = (x * dx + z * dz) * k - t * Math.sqrt(9.8 * k); const s = Math.sin(ph) * 0.5 + 0.5; h += A * (Math.pow(s, 1.6) * 2 - 1); } return h * seaState.calm; }
const oceanGeo = (() => { const R = 220, SG = 448, RMAX = 2600, K = 6; const pos = [0, 0, 0], idx = [];
  for (let i = 1; i <= R; i++) { const r = RMAX * (Math.exp(i / R * K) - 1) / (Math.exp(K) - 1); for (let j = 0; j < SG; j++) { const a = j / SG * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < SG; j++) idx.push(0, 1 + (j + 1) % SG, 1 + j);
  for (let i = 1; i < R; i++) for (let j = 0; j < SG; j++) { const a = 1 + (i - 1) * SG + j, b = 1 + (i - 1) * SG + (j + 1) % SG, c = 1 + i * SG + j, d = 1 + i * SG + (j + 1) % SG; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); return g; })();
const oceanM = new THREE.MeshStandardMaterial({ color: "#0a2232", roughness: 0.16, metalness: 0.1, envMapIntensity: 0.12, side: THREE.DoubleSide });
oceanM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, seaU);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL_H + "\nvarying vec3 vWp; varying vec3 vWN;")
    .replace("#include <beginnormal_vertex>", `vec2 wq=position.xz+uOff; float ee=0.22+length(position.xz)*0.012; vec3 objectNormal=normalize(vec3(H(wq-vec2(ee,0.))-H(wq+vec2(ee,0.)), 2.*ee, H(wq-vec2(0.,ee))-H(wq+vec2(0.,ee)))); vWN=objectNormal;`)
    .replace("#include <begin_vertex>", `vec2 wp=position.xz+uOff; vec3 transformed=vec3(wp.x, H(wp), wp.y); vWp=transformed;`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDawn, uStar, uT; varying vec3 vWp; varying vec3 vWN;\nfloat rh2(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }\nfloat rn2(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(rh2(i),rh2(i+vec2(1,0)),f.x),mix(rh2(i+vec2(0,1)),rh2(i+vec2(1,1)),f.x),f.y); }\n" + GLSL_STARS)
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      { vec3 vd=normalize(vWp-cameraPosition); float dist=length(vWp-cameraPosition); vec3 nn=normalize(vWN);
        float fade=exp(-dist*0.012); vec2 q=vWp.xz; 
        vec2 g1=vec2(rn2(q*0.9+vec2(uT*0.35,uT*0.2))-rn2(q*0.9+vec2(0.37,0.)+vec2(uT*0.35,uT*0.2)), rn2(q*0.9+vec2(uT*0.35,uT*0.2))-rn2(q*0.9+vec2(0.,0.37)+vec2(uT*0.35,uT*0.2)));
        vec2 g2=vec2(rn2(q*3.1-vec2(uT*0.6,0.))-rn2(q*3.1+vec2(0.11,0.)-vec2(uT*0.6,0.)), rn2(q*3.1-vec2(uT*0.6,0.))-rn2(q*3.1+vec2(0.,0.11)-vec2(uT*0.6,0.)));
        nn=normalize(nn+vec3(g1.x*0.9+g2.x*0.5,0.,g1.y*0.9+g2.y*0.5)*fade);
        if(dot(nn,vd)>0.) nn=-nn; vec3 rf=reflect(vd,nn);
        totalEmissiveRadiance += vec3(0.006,0.022,0.032)*(1.-uDawn);
        if(rf.y>0.0 && cameraPosition.y>vWp.y){ float fr=0.22+0.78*pow(1.-max(dot(-vd,nn),0.),4.);
          totalEmissiveRadiance += vec3(0.9,0.95,1.)*stars(normalize(rf))*fr*uStar*(1.-uDawn)*0.3;
          totalEmissiveRadiance += mix(vec3(0.12,0.16,0.24), vec3(0.02,0.03,0.06), smoothstep(0.,0.35,rf.y))*fr*(1.-uDawn);
          totalEmissiveRadiance += dawnSky(rf)*fr*uDawn*0.7; } }`); };
const ocean = new THREE.Mesh(oceanGeo, oceanM); ocean.frustumCulled = false; SEA.add(ocean);
// ---------- Partikel ----------
const _m = new THREE.Matrix4(), _s = V(1, 1, 1), _p = V(0, 0, 0), _qi = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
const BUB_N = 170; const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.55, depthWrite: false }), BUB_N); bubbles.frustumCulled = false; SEA.add(bubbles); bubbles.visible = false;
function updateBubbles(t, c, fwd) { const r = mulberry32(4); for (let i = 0; i < BUB_N; i++) { const d = 0.5 + r() * 4; const x = c.x + fwd.x * d + (r() - 0.5) * 3, z = c.z + fwd.z * d + (r() - 0.5) * 3; const y = c.y - 2.5 + ((r() * 4 + t * (1 + r() * 2)) % 4.5); _p.set(x + Math.sin(t * 3 + i) * 0.1, y, z); _s.setScalar(0.006 + r() * 0.02); _m.compose(_p, _qi, _s); bubbles.setMatrixAt(i, _m); } _s.set(1, 1, 1); bubbles.instanceMatrix.needsUpdate = true; }
const SPL_N = 120; const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshStandardMaterial({ color: "#dfeef6", roughness: 0.3, emissive: "#5a7a8a", emissiveIntensity: 0.6 }), SPL_N); splash.frustumCulled = false; SEA.add(splash); splash.visible = false;
function updateSplash(o, dt, k = 1) { const r = mulberry32(12); for (let i = 0; i < SPL_N; i++) { const a = r() * 6.283, v = (2 + r() * 5) * k, vy = (4 + r() * 7) * k; const tt = dt * (0.7 + r() * 0.5); _p.set(o.x + Math.cos(a) * v * tt, o.y + vy * tt - 9.8 * tt * tt, o.z + Math.sin(a) * v * tt); _s.setScalar(Math.max(0, (0.06 + r() * 0.14) * k * (1 - tt / 1.6))); _m.compose(_p, _qi, _s); splash.setMatrixAt(i, _m); } _s.set(1, 1, 1); splash.instanceMatrix.needsUpdate = true; }
// Funken beim Bruch
const SPK_N = 140; const sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), NEON("#ffb44a", 3.2), SPK_N); sparks.frustumCulled = false; SEA.add(sparks); sparks.visible = false;
function updateSparks(o, dt) { const r = mulberry32(31); for (let i = 0; i < SPK_N; i++) { const a = r() * 6.283, v = 4 + r() * 12, vy = 3 + r() * 14; const tt = dt * (0.6 + r() * 0.6) - r() * 0.4; if (tt < 0) { _s.setScalar(0); } else _s.setScalar(Math.max(0, (0.3 + r() * 0.4) * (1 - tt / 1.4)));
    _p.set(o.x + Math.cos(a) * v * Math.max(tt, 0), o.y + vy * Math.max(tt, 0) - 9.8 * tt * tt, o.z + Math.sin(a) * v * 0.5 * Math.max(tt, 0)); _m.compose(_p, _qi, _s); sparks.setMatrixAt(i, _m); } _s.set(1, 1, 1); sparks.instanceMatrix.needsUpdate = true; }
// Atemwolke (Kälte)
const breath = glow("#dfe8f2", 1, 0.0); breath.material.blending = THREE.NormalBlending; SEA.add(breath);
// =====================================================================
// Das Schiff
// =====================================================================
const F = new THREE.Group(), A = new THREE.Group(); SEA.add(F, A); F.name = "bug"; A.name = "heck";
const half = (z) => (z < ZB ? F : A);
const LITM = []; // Materialien mit Licht (gehen beim Bruch aus)
const hw = (z) => (z < -95 ? 14 * Math.max(0, 1 - ((-95 - z) / 40) ** 2) : z > 105 ? 14 * Math.sqrt(Math.max(0, 1 - ((z - 105) / 30) ** 2)) : 14);
const sheer = (z) => (z < 0 ? 2.8 : 1.6) * smooth(98, 135, Math.abs(z)) ** 1.5;
const keelY = (z) => -10 + 7 * smooth(118, 135, -z) ** 1.4 + 5.5 * smooth(122, 135, z) ** 1.3;
// Rumpf als Loft: Spanten entlang z, Bilge rund, Bug scharf (V-Form), Decksprung an Bug und Heck
function hullLoft(z0, z1, ybF, ytF, sideOnly = false) {
  const zs = []; for (let z = z0; z < z1 - 0.01; z += 1.2) zs.push(z); zs.push(z1);
  const K = 16, pos = [], uv = [], idx = [], dpos = [], didx = [];
  const ring = (z) => { const yt = ytF(z), yb = ybF(z), w = Math.max(0.03, hw(z)); const vee = smooth(80, 130, Math.abs(z)); const fl = 1 + 0.05 * smooth(95, 135, -z); const pts = [];
    for (let k = 0; k <= K; k++) { const y = lerp(yt, yb, k / K); let x;
      if (y >= 0) x = w * lerp(1, fl, y / Math.max(1, yt)); else { const u = clamp((y - yb) / Math.max(0.5, -yb)); const ex = lerp(0.16, 0.85, vee); x = w * Math.pow(u, ex) * (1 - 0.06 * (1 - u)); }
      pts.push([Math.max(0.02, x), y]); }
    return pts; };
  const rings = zs.map(ring), RN = (K + 1) * 2;
  rings.forEach((pts, i) => { const z = zs[i]; for (const s of [1, -1]) for (const [x, y] of pts) { pos.push(s * x, y, z); uv.push(z / 40, (y + 10) / 28); } });
  for (let i = 0; i < zs.length - 1; i++) { const a = i * RN, b = (i + 1) * RN; for (let side = 0; side < 2; side++) for (let k = 0; k < K; k++) { const o = side * (K + 1) + k; const p0 = a + o, p1 = a + o + 1, q0 = b + o, q1 = b + o + 1; if (side === 0) idx.push(p0, q0, p1, p1, q0, q1); else idx.push(p0, p1, q0, p1, q1, q0); }
    // Kiel-Naht
    idx.push(a + K, b + K, a + 2 * K + 1, a + 2 * K + 1, b + K, b + 2 * K + 1); }
  // Endkappen (Bruchkante / Spiegel)
  for (const [i, flip] of [[0, false], [zs.length - 1, true]]) { const a = i * RN; for (let k = 0; k < K; k++) { const p = a + k, q = a + k + 1, pp = a + K + 1 + k, qq = a + K + 1 + k + 1; if (flip) idx.push(p, q, pp, q, qq, pp); else idx.push(p, pp, q, q, pp, qq); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (sideOnly) return g;
  // Deck (flach)
  zs.forEach((z) => { const yt = ytF(z), w = Math.max(0.02, hw(z) * (1 + 0.05 * smooth(95, 135, -z)) - 0.02); dpos.push(w, yt, z, -w, yt, z); });
  for (let i = 0; i < zs.length - 1; i++) { const a = i * 2, b = a + 2; didx.push(a, a + 1, b, a + 1, b + 1, b); }
  const d = new THREE.BufferGeometry(); d.setAttribute("position", new THREE.Float32BufferAttribute(dpos, 3)); d.setAttribute("uv", new THREE.Float32BufferAttribute(dpos.filter((_, k) => k % 3 !== 1).map((v, k) => v / (k % 2 ? 6 : 6)), 2)); d.setIndex(didx); d.computeVertexNormals();
  return [g, d]; }
// Rumpf-Textur 40 m × 28 m (y −10 … 18): Stahlplatten, Nieten-Nähte, Goldlinie, Rostspuren, Antifouling-Rot, Bullaugen
function hullTex(kind) { const tx = canvasTex(1024, 720, (c, w, h) => { const pm = h / 28, Y = (y) => (18 - y) * pm, emi = kind === "emi", bump = kind === "bump"; const r = mulberry32(5);
    c.fillStyle = emi ? "#000" : bump ? "#808080" : "#141417"; c.fillRect(0, 0, w, h);
    if (!emi) { if (!bump) { c.fillStyle = "#5e1c16"; c.fillRect(0, Y(0), w, h); const g = c.createLinearGradient(0, Y(0) - 30, 0, Y(0)); g.addColorStop(0, "rgba(60,30,20,0)"); g.addColorStop(1, "rgba(60,30,20,.5)"); c.fillStyle = g; c.fillRect(0, Y(0) - 30, w, 30); }
      // Plattengänge (horizontal) + Stöße (vertikal, versetzt)
      for (let y = -9; y < 18; y += 1.8) { c.fillStyle = bump ? "rgba(40,40,40,.9)" : "rgba(0,0,0,.55)"; c.fillRect(0, Y(y), w, 2); c.fillStyle = bump ? "rgba(200,200,200,.6)" : "rgba(255,255,255,.05)"; c.fillRect(0, Y(y) + 2, w, 1);
        const off = ((y + 9) / 1.8 | 0) % 2 ? 0 : 77; for (let x = off; x < w; x += 154) { c.fillStyle = bump ? "rgba(40,40,40,.9)" : "rgba(0,0,0,.45)"; c.fillRect(x, Y(y + 1.8), 2, 1.8 * pm); } }
      if (!bump) { c.fillStyle = "#c9a24a"; c.fillRect(0, Y(11.7), w, 3); for (let i = 0; i < 60; i++) { const x = r() * w, y0 = Y(2 + r() * 9); const g = c.createLinearGradient(0, y0, 0, y0 + 40 + r() * 60); g.addColorStop(0, "rgba(90,50,30,.28)"); g.addColorStop(1, "rgba(90,50,30,0)"); c.fillStyle = g; c.fillRect(x, y0, 2 + r() * 3, 100); }
        for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.05})`; c.fillRect(r() * w, r() * Y(0), 3, 3); } } }
    const rr = mulberry32(9); for (const y of [10.3, 8.1, 5.8, 3.5]) { let x = 10; while (x < w) { const grp = 2 + (rr() * 4 | 0); for (let k = 0; k < grp && x < w; k++, x += 20) { const on = rr() < 0.6; const cy = Y(y);
          if (bump) { c.fillStyle = "#b0b0b0"; c.beginPath(); c.arc(x, cy, 6.5, 0, 7); c.fill(); continue; }
          if (!emi) { c.fillStyle = "#3a3a3e"; c.beginPath(); c.arc(x, cy, 6.5, 0, 7); c.fill(); }
          c.beginPath(); c.arc(x, cy, 4.6, 0, 7); c.fillStyle = emi ? (on ? `hsl(${34 + rr() * 10},90%,${48 + rr() * 22}%)` : "#000") : (on ? "#e8c890" : "#0a0c10"); c.fill(); } x += 26 + rr() * 30; } } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; }
const plankTex = (() => { const t = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(3); for (let x = 0; x < w; x += 16) { const l = 52 + r() * 10; c.fillStyle = `hsl(32,${28 + r() * 10}%,${l}%)`; c.fillRect(x, 0, 16, h); c.fillStyle = "rgba(40,28,18,.55)"; c.fillRect(x, 0, 1.5, h); for (let y = (r() * 200) | 0; y < h; y += 180 + r() * 120) c.fillRect(x, y, 16, 1.5);
      for (let k = 0; k < 18; k++) { c.fillStyle = `rgba(60,40,20,${r() * 0.12})`; c.fillRect(x + r() * 14, r() * h, 1, 20 + r() * 60); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const deckMat = (rx, ry) => { const t = plankTex.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffe2b8", emissiveIntensity: 0.32, roughness: 0.7, color: "#f0e2c8" }); LITM.push(m); return m; };
const deckWood = deckMat(1, 1), deckPale = deckMat(4, 4);
const hullM0 = new THREE.MeshStandardMaterial({ map: hullTex("col"), emissiveMap: hullTex("emi"), bumpMap: hullTex("bump"), bumpScale: 1.2, emissive: "#ffffff", emissiveIntensity: 1.25, roughness: 0.52, metalness: 0.25 }); LITM.push(hullM0); const hullM = hullM0;
const dk = (z) => 12 + sheer(z);
for (const [G, z0, z1] of [[F, -135, ZB], [A, ZB, 135]]) { const [g, d] = hullLoft(z0, z1, keelY, dk); G.add(new THREE.Mesh(g, hullM)); G.add(new THREE.Mesh(d, deckWood)); }
// Back (Vorschiff) und Poop (Achterdeck) als erhöhte Aufbauten mit Rumpfoptik
{ const [g, d] = hullLoft(-135, -108, dk, (z) => dk(z) + 3.4); F.add(new THREE.Mesh(g, hullM)); F.add(new THREE.Mesh(d, deckWood)); const [g2, d2] = hullLoft(106, 135, dk, (z) => dk(z) + 3.4); A.add(new THREE.Mesh(g2, hullM)); A.add(new THREE.Mesh(d2, deckWood)); }
// Name am Bug + Anker
{ const nt = canvasTex(1024, 128, (c) => { c.font = "700 92px Georgia, serif"; c.fillStyle = "#d8b860"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("T I T A N I C", 512, 68); });
  for (const s of [1, -1]) { const nm = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshStandardMaterial({ map: nt, transparent: true, roughness: 0.4, metalness: 0.6 })); const z = -124; nm.position.set(s * (hw(z) * 1.04 + 0.06), dk(z) + 1.2, z); nm.rotation.y = s * (Math.PI / 2) + s * 0.32 * -1 * s * s; nm.rotation.y = s > 0 ? Math.PI / 2 - 0.3 : -Math.PI / 2 + 0.3; F.add(nm);
    const an = box(0.5, 2.6, 1.6, M("#1a1a1c", { metalness: 0.7, roughness: 0.4 }), 0.1); const za = -127; an.position.set(s * (hw(za) + 0.25), dk(za) - 3.5, za); an.rotation.y = s * 0.45; F.add(an); } }
// Aufbauten: weiße Farbe, Fenster mit Rahmen und Spiegelung, A-Deck mit Promenadenöffnungen
function supTex(kind, prom) { return canvasTex(512, 128, (c, w, h) => { const emi = kind === "emi"; const r = mulberry32(prom ? 12 : 8); c.fillStyle = emi ? "#000" : "#e9e4d8"; c.fillRect(0, 0, w, h);
    if (!emi) { for (let x = 0; x < w; x += 64) { c.fillStyle = "rgba(0,0,0,.06)"; c.fillRect(x, 0, 1.5, h); } c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, h - 5, w, 5); c.fillStyle = "rgba(120,90,60,.12)"; c.fillRect(0, h - 14, w, 9); }
    const n = prom ? 6 : 12; for (let i = 0; i < n; i++) { const ww = prom ? 62 : 22, hh = prom ? 66 : 42, x = i * (w / n) + (w / n - ww) / 2, y = prom ? 22 : 34; const on = r() < (prom ? 0.85 : 0.7);
      if (!emi) { c.fillStyle = "#8a8478"; c.fillRect(x - 3, y - 3, ww + 6, hh + 6); const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, on ? "#f4d8a0" : "#2a3340"); g.addColorStop(1, on ? "#c89850" : "#0c1018"); c.fillStyle = g; c.fillRect(x, y, ww, hh); c.fillStyle = "#6a645a"; c.fillRect(x + ww / 2 - 1, y, 2, hh); if (prom) c.fillRect(x, y + hh * 0.45, ww, 2); }
      else if (on) { c.fillStyle = `hsl(${34 + r() * 10},85%,${42 + r() * 20}%)`; c.fillRect(x, y, ww, hh); c.fillStyle = "#000"; c.fillRect(x + ww / 2 - 1, y, 2, hh); } } }); }
const SUP = { col: supTex("col", false), emi: supTex("emi", false), pcol: supTex("col", true), pemi: supTex("emi", true) };
function winMat(rx, ry, prom = false) { const a = (prom ? SUP.pcol : SUP.col).clone(), b = (prom ? SUP.pemi : SUP.emi).clone(); for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; }
  const m = new THREE.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: "#ffffff", emissiveIntensity: 1.0, roughness: 0.6 }); LITM.push(m); return m; }
function wblock(hx, y0, h, z0, z1, top = deckPale, prom = false) { const d = z1 - z0, side = winMat(d / 24, h / 3, prom), front = winMat(hx * 2 / 24, h / 3, prom);
  const b = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, h, d), [side, side, top, top, front, front]); b.position.set(0, y0 + h / 2, (z0 + z1) / 2); half((z0 + z1) / 2).add(b); return b; }
// B/C-Deck (bündig mit dem Rumpf), A-Deck, Bootsdeck
wblock(13.7, 12, 4.5, -88, ZB); wblock(13.7, 12, 4.5, ZB, 95);
wblock(11.6, 16.5, 3, -78, ZB, deckPale, true); wblock(11.6, 16.5, 3, ZB, 66, deckPale, true);
const BD = 19.65; // Bootsdeck-Oberkante
for (const [z0, z1] of [[-78, ZB], [ZB, 66]]) { const s = box(25.2, 0.3, z1 - z0, [deckPale, deckPale, deckMat(25.2 / 6, (z1 - z0) / 6), deckPale, deckPale, deckPale]); s.position.set(0, BD - 0.15, (z0 + z1) / 2); half(z0).add(s); }
// Deckshäuser auf dem Bootsdeck
for (const [z0, z1, hx] of [[-78, -58, 7.5], [-40, -26, 6], [-6, 6, 5.5], [20, 28, 5], [36, 44, 5], [54, 64, 6]]) wblock(hx, BD, 2.8, z0, z1, M("#d8d2c4"));
// Kuppel über der großen Treppe (Glaskuppel leuchtet)
{ const d = sph(3.2, new THREE.MeshStandardMaterial({ color: "#f0e0b0", emissive: "#ffcf80", emissiveIntensity: 0.9, roughness: 0.3 }), 20); d.scale.set(1, 0.38, 1.4); d.position.set(0, BD + 2.8, -33); F.add(d); LITM.push(d.material); }
// Brücke + Brückennocken + Positionslichter
{ const wh = wblock(6, BD, 2.6, -81, -78); const wing = box(27, 0.25, 2.2, M("#ebe5d6")); wing.position.set(0, BD + 0.9, -79.6); F.add(wing);
  for (const [x, c] of [[-13.4, "#ff2a2a"], [13.4, "#2aff6a"]]) { const g = glow(c, 2.4, 0.9); g.position.set(x, BD + 1.6, -79.6); F.add(g); const s = box(0.3, 0.3, 0.3, NEON(c, 2)); s.position.set(x, BD + 1.3, -79.6); F.add(s); } }
// Schornsteine (ocker mit schwarzer Kappe), nach hinten geneigt
const FUN_Z = [-49, -17, 15, 47];
const funM = M("#c88f3c", { roughness: 0.55 }), funTop = M("#0c0c0e", { roughness: 0.5 });
for (const z of FUN_Z) { const f = cyl(1, 1, 20, funM, 28); f.scale.set(3.1, 1, 4.3); f.rotation.x = 0.1; f.position.set(0, BD + 9.6, z + 1); half(z).add(f);
  const tp = cyl(1.02, 1.02, 4.2, funTop, 28); tp.position.y = 8; f.add(tp); const cs = box(9, 2.6, 11, M("#d8d2c4")); cs.position.set(0, BD + 1.3, z); half(z).add(cs); }
// Masten, Krähennest, Glocke, Stage
const mastM = M("#b8925a", { roughness: 0.6 }); const FM_Z = -100;
{ const m = cyl(0.36, 0.42, 48, mastM, 12); m.position.set(0, 12 + 24, FM_Z); m.rotation.x = 0.05; F.add(m);
  const nest = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.95, 20, 1, true), M("#c8a070", { roughness: 0.6, side: THREE.DoubleSide })); nest.position.set(0, 37.65, FM_Z - 1.3); F.add(nest);
  const fl = cyl(1.25, 1.25, 0.12, M("#8a6a44"), 20); fl.position.set(0, 37.2, FM_Z - 1.3); F.add(fl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.06, 6, 24), M("#6a4a2a")); rim.rotation.x = Math.PI / 2; rim.position.set(0, 38.12, FM_Z - 1.3); F.add(rim);
  const am = cyl(0.3, 0.36, 40, mastM, 12); am.position.set(0, 15.5 + 20, 112); am.rotation.x = 0.05; A.add(am);
  const lineM = new THREE.LineBasicMaterial({ color: "#2a2a30" }); const ln = (G, a, b) => { const g = new THREE.BufferGeometry().setFromPoints([a, b]); G.add(new THREE.Line(g, lineM)); };
  ln(F, V(0, 15.5, -135), V(0, 59, FM_Z + 1)); ln(F, V(0, 59, FM_Z + 1), V(0, 50, ZB - 0.5)); ln(A, V(0, 50, ZB + 0.5), V(0, 55, 113)); ln(A, V(0, 55, 113), V(0, 15.5, 135));
  for (const s of [-1, 1]) { ln(F, V(0, 40, FM_Z), V(s * 13, 12, FM_Z + 4)); ln(A, V(0, 40, 112), V(s * 12, 15.5, 116)); }
  const mh = glow("#fff4dc", 3, 0.9); mh.position.set(0, 50, FM_Z - 0.6); F.add(mh); const sl = glow("#fff4dc", 2.4, 0.8); sl.position.set(0, 46, 112.6); A.add(sl); }
const BELL = new THREE.Group(); { const b = cyl(0.12, 0.26, 0.36, M("#d8b050", { metalness: 0.9, roughness: 0.3 }), 14); b.position.y = -0.2; BELL.add(b); const k = sph(0.05, M("#8a6a2a"), 8); k.position.y = -0.42; BELL.add(k); } BELL.position.set(-0.55, 39.1, FM_Z - 0.4); F.add(BELL);
// Reling (instanziert pro Hälfte)
const railM = M("#d8d0be", { roughness: 0.5, metalness: 0.2 });
const RAILS = { F: [], A: [] };
function railRun(x, y, z0, z1, h = 1.05) { for (const G of [F, A]) { const a = Math.max(z0, G === F ? -999 : ZB), b = Math.min(z1, G === F ? ZB : 999); if (b <= a) continue;
    const top = box(0.1, 0.1, b - a, railM); top.position.set(x, y + h, (a + b) / 2); G.add(top); const mid = box(0.05, 0.05, b - a, railM); mid.position.set(x, y + h * 0.5, (a + b) / 2); G.add(mid);
    for (let z = a + 0.7; z < b; z += 1.4) RAILS[G === F ? "F" : "A"].push(V(x, y + h / 2, z)); } }
for (const s of [-1, 1]) { railRun(s * 12.5, BD, -78, 66); railRun(s * 13.75, 12, -108, -88); railRun(s * 13.75, 12, 95, 108); }
for (const k of ["F", "A"]) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1.05, 0.07), railM, RAILS[k].length); RAILS[k].forEach((p, i) => { _m.compose(p, _qi, _s); im.setMatrixAt(i, _m); }); (k === "F" ? F : A).add(im); }
// Deckslampen + Punktlichter
for (const z of [-70, -52, -36, -22, -10, 10, 24]) for (const s of [-1, 1]) { const g = glow("#ffd9a0", 1.5, 0.85); g.position.set(s * 6.9, BD + 2.2, z); F.add(g); }
for (const z of [40, 58]) for (const s of [-1, 1]) { const g = glow("#ffd9a0", 1.5, 0.85); g.position.set(s * 6.9, BD + 2.2, z); A.add(g); }
{ const g = glow("#ffd9a0", 2, 0.85); g.position.set(0, 15.8, -88.4); F.add(g); }
const SHIPL = [[F, 9, BD + 3.5, -38, 70], [F, 8, BD + 3.5, -18, 60], [F, 8, BD + 3.5, -62, 55], [F, 0, 16, -94, 55], [A, 8, BD + 3.5, 50, 60], [F, -9, BD + 3.5, -30, 50]].map(([G, x, y, z, i]) => { const L = new THREE.PointLight("#ffd29a", i * 0.14, 30, 1.6); L.position.set(x, y, z); G.add(L); L.userData.i = i * 0.14; return L; });
// Rettungsboote an Davits
function makeBoat(occ = 0, seed = 1) { const g = new THREE.Group(); const hull = box(2.2, 1.0, 8.4, M("#ece8de", { roughness: 0.5 }), 0.4); g.add(hull);
  const gw = box(2.26, 0.12, 8.46, M("#6a4a2a"), 0.05); gw.position.y = 0.5; g.add(gw); const fl = box(1.9, 0.08, 7.9, M("#8a6a44")); fl.position.y = 0.45; g.add(fl);
  for (const z of [-2.4, 0, 2.4]) { const th = box(1.9, 0.1, 0.3, M("#7a5a3a")); th.position.set(0, 0.6, z); g.add(th); }
  g.occ = []; const r = mulberry32(seed); for (let i = 0; i < occ; i++) { const p = new THREE.Group(); const k = r(); const kid = k > 0.75; const sc = kid ? 0.32 : 0.44;
    const body = box(0.95 * sc / 0.62 * 0.62, 0.9 * sc, 0.55 * sc, M(["#6a1f2a", "#2e3a5a", "#e8e0d0", "#3a4a3a", "#1c1c22", "#5a4a6a"][i % 6])); body.position.y = 0.45 * sc; p.add(body);
    const vest = box(1.0 * sc, 0.5 * sc, 0.6 * sc, M("#efe9dc")); vest.position.y = 0.55 * sc; p.add(vest);
    const hd = box(0.86 * sc, 0.86 * sc, 0.86 * sc, M(["#f6d2b0", "#efc2a0", "#e8b896", "#d9a07a"][i % 4]), 0.05); hd.position.y = 1.35 * sc; p.add(hd);
    if (r() > 0.4) { const hat = box(1.1 * sc, 0.12 * sc, 1.1 * sc, M(["#5a1a2a", "#2a2a3a", "#e8e0d0"][i % 3])); hat.position.y = 1.85 * sc; p.add(hat); }
    p.position.set((i % 2 ? 0.5 : -0.5), 0.5, -3.2 + Math.floor(i / 2) * 1.0 + (r() - 0.5) * 0.2); p.rotation.y = (r() - 0.5) * 0.8; g.add(p); g.occ.push(p); }
  return g; }
const BOATZ = [-71, -61, -51, -41, 36, 46, 56];
const BOATS = []; const davM = M("#e6e0d0", { roughness: 0.5 });
for (const s of [-1, 1]) for (const z of BOATZ) { const G = half(z); const b = makeBoat(s > 0 && z === -41 ? 10 : 0, z + 3); b.position.set(s * 12.35, BD + 1.55, z); G.add(b); BOATS.push({ b, s, z, G, y0: BD + 1.55 });
  for (const dz of [-3.7, 3.7]) { const p = box(0.24, 2.9, 0.24, davM); p.position.set(s * 11.85, BD + 1.45, z + dz); G.add(p); const a = box(0.95, 0.22, 0.22, davM); a.position.set(s * 12.25, BD + 2.85, z + dz); G.add(a); } }
const LB = BOATS.find((q) => q.s > 0 && q.z === -41); // das Boot, das ohne dich ablegt
const ROPE = []; for (const dz of [-3.7, 3.7]) { const r = box(0.03, 1, 0.03, M("#c8b890")); LB.G.add(r); ROPE.push({ r, dz }); }
// Liegestühle
const CHAIRS = []; function makeChair() { const g = new THREE.Group(); const wm = M("#7a5232", { roughness: 0.6 }); const seat = box(0.6, 0.08, 1.2, wm); seat.position.y = 0.35; g.add(seat); const back = box(0.6, 0.8, 0.08, wm); back.position.set(0, 0.7, -0.6); back.rotation.x = -0.4; g.add(back); for (const [x, z] of [[-0.27, 0.5], [0.27, 0.5], [-0.27, -0.5], [0.27, -0.5]]) { const l = box(0.06, 0.35, 0.06, wm); l.position.set(x, 0.17, z); g.add(l); } return g; }
for (const [x, z] of [[9.2, -30], [9.0, -27.5], [-9, -20], [-9.2, -24], [9, -6], [9.4, 12]]) { const c = makeChair(); c.position.set(x, BD, z); c.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; F.add(c); CHAIRS.push({ c, x, z }); }
// Eisbrocken auf dem Vorderdeck (fallen beim Streifen herunter)
const iceM = new THREE.MeshStandardMaterial({ color: "#e4f0f6", roughness: 0.25, emissive: "#24485e", emissiveIntensity: 0.25, flatShading: true });
const ICE = []; { const r = mulberry32(61); for (let i = 0; i < 26; i++) { const s = 0.18 + r() * 0.42; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), iceM); const x = 2 + r() * 11, z = -107 + r() * 18; m.position.set(x, 12 + s * 0.5, z); m.rotation.set(r() * 3, r() * 3, r() * 3); F.add(m); ICE.push({ m, x, z, s, d: r() * 1.6, y0: 12 + s * 0.5 }); } }
// Leck im Rumpf (Steuerbord, unter Wasser)
const GASH = []; { const r = mulberry32(71); for (let z = -128; z < -74; z += 1.6) { const g = box(0.08, 0.18 + r() * 0.35, 1.5, M("#020203", { roughness: 1 })); const x = hw(z) + 0.04; const sl = (hw(z + 0.5) - hw(z - 0.5)); g.position.set(x, -4 + (r() - 0.5) * 1.2, z); g.rotation.y = -Math.atan(sl); g.rotation.x = (r() - 0.5) * 0.3; F.add(g); GASH.push({ g, z }); } }
// Notraketen (Weiß), Funken-Sterne
const ROCKETS = [T.sinkt + 0.35, T.rak + 0.05, T.rak + 0.8, T.fern + 0.2].map((t0, i) => { const trail = glow("#fff2d8", 3, 0.9); SEA.add(trail); const stars = []; for (let k = 0; k < 22; k++) { const s = glow("#fffaf0", 5, 1); SEA.add(s); stars.push(s); } return { t0, trail, stars, seed: 90 + i }; });
const rocketL = new THREE.PointLight("#f2f4ff", 0, 400, 1.2); SEA.add(rocketL);
// =====================================================================
// Eisberg(e)
// =====================================================================
// Realistischer Eisberg: 3D-fbm mit Graten, Klippen-Terrassen, Vertex-Farben (Schnee, blaues Gletschereis, nasse Wasserlinie)
const vhash = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
function vnoise(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, k) => a + (b - a) * k; const c = (i, j, k) => vhash(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1; }
const fbm3 = (x, y, z, o = 5) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return s; };
const ridge3 = (x, y, z) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(vnoise(x * f + 9, y * f, z * f))); a *= 0.5; f *= 2.1; } return s; };
function bergGeo(seed, sx, sy, sz, det = 5) { const g = new THREE.SphereGeometry(1, det * 36, det * 22); const p = g.attributes.position; const o = seed * 7.3; const col = [];
  const cSnow = new THREE.Color("#eef4f8"), cIce = new THREE.Color("#7fa6bc"), cDeep = new THREE.Color("#3e6680"), cWet = new THREE.Color("#5a7686");
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let n = 1 + 0.38 * fbm3(x * 1.3 + o, y * 1.3, z * 1.3) + 0.18 * (ridge3(x * 2.2 + o, y * 2.2, z * 2.2) - 0.5);
    const peak = Math.max(0, 1 - Math.hypot(x - 0.25, z + 0.1) * 1.6); let yy = y * n; if (yy > 0) yy *= 0.75 + 0.9 * peak; else yy *= 1.5;
    let xx = x * n, zz = z * n; if (yy > 0.15) { const terr = Math.floor(yy * 6) / 6; yy = lerp(yy, terr, 0.1); } // Abbruchkanten
    p.setXYZ(i, xx * sx, yy * sy, zz * sz);
    const crev = clamp(0.5 - fbm3(x * 6 + o, y * 6, z * 6, 3) * 1.4); const top = clamp(y * 1.6 + 0.2); const c = cIce.clone().lerp(cDeep, crev * 0.7).lerp(cSnow, top * (1 - crev * 0.6));
    if (yy < 0.08 && yy > -0.12) c.lerp(cWet, 0.5); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
const bergM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.0, emissive: "#1a3446", emissiveIntensity: 0.22 });
const bergMF = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: "#1a3446", emissiveIntensity: 0.3 });
const BERG = new THREE.Mesh(bergGeo(3, 11, 17, 14), bergM); SEA.add(BERG); const BERG0 = V(25.2, 2.5, -135);
const FARBERGS = [[620, 0, -900, 2.2], [-760, 0, -1300, 3], [1100, 0, 300, 2.6], [-1300, 0, 500, 3.4], [480, 0, 900, 1.6], [900, 0, -400, 1.2]].map(([x, y, z, s], i) => { const b = new THREE.Mesh(bergGeo(10 + i, 11 * s, 14 * s, 13 * s, 3), bergMF); b.position.set(x, 2, z); b.rotation.y = i; SEA.add(b); return b; });
// fallende Eisbrocken ins Wasser
const DROP_N = 36; const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), iceM, DROP_N); drops.frustumCulled = false; SEA.add(drops); drops.visible = false;
// =====================================================================
// Menschen (Klötzchen im Stil von 1912)
// =====================================================================
const P_HAIR = ["#1a1410", "#3a2214", "#6a3e1e", "#a8642e", "#d8b060", "#8a8a8a"], P_SKIN = ["#f6d2b0", "#efc2a0", "#e8b896", "#d9a07a", "#c99772"];
function period(seed, kind, ex = {}) { const r = mulberry32(seed * 977 + 3); const pick = (a) => a[Math.floor(r() * a.length)];
  const o = { seed, lines: false, skin: pick(P_SKIN), hair: pick(P_HAIR), shoe: "#1c1c20", scale: 0.6 + r() * 0.05, hairStyle: "short" };
  if (kind === "rich") Object.assign(o, { top: pick(["#141418", "#1c1f2a", "#26262c"]), pants: "#141418", suit: true, tie: "#f4f2ee", bowtie: "#141418", hairStyle: pick(["short", "bald"]), topHat: r() > 0.45 ? "#111114" : undefined, mustache: r() > 0.5, coatLen: r() > 0.5 ? 0.55 : undefined });
  if (kind === "lady") Object.assign(o, { top: pick(["#6a1f2a", "#2e3a5a", "#5a4a6a", "#e8e0d0", "#3a4a3a", "#7a5a3a", "#1c1c22"]), hairStyle: "bun", coatLen: 1.55, pearls: r() > 0.6, bonnet: r() > 0.35 ? pick(["#2a1a2a", "#e8e0d0", "#6a1f2a", "#3a3a4a"]) : undefined, bonnetFlower: pick(["#f4f2ee", "#e07090", "#f0d060"]) }), (o.pants = o.top);
  if (kind === "third") Object.assign(o, { top: pick(["#4a3a2a", "#3a3a3a", "#5a4a3a", "#2e3a4a", "#4a2e2a"]), pants: pick(["#3a3228", "#2a2a2a", "#4a4036"]), flatCap: r() > 0.3 ? pick(["#4a3a2a", "#2a2a2a", "#5a5048"]) : undefined, beard: r() > 0.7, mustache: r() > 0.6 });
  if (kind === "kid") Object.assign(o, { scale: 0.42, top: pick(["#c0392b", "#2e86c1", "#e8e0d0", "#6a1f2a", "#3a4a3a"]), pants: pick(["#2a2a2a", "#3a3228"]), hairStyle: pick(["short", "pigtails"]), flatCap: r() > 0.6 ? "#4a3a2a" : undefined });
  if (kind === "crew") Object.assign(o, { top: "#161c30", pants: "#161c30", flatCap: "#161c30", hairStyle: "short", beard: r() > 0.6 });
  if (kind === "band") Object.assign(o, { top: "#16161c", pants: "#16161c", suit: true, tie: "#f4f2ee", bowtie: "#141418", hairStyle: "short", mustache: r() > 0.5 });
  return { ...o, ...ex }; }
// Spieler: marineblauer Mantel, braune Schiebermütze, roter Schal (Signatur-Outfit)
const PLO = { seed: 41, lines: false, top: "#22304e", pants: "#3a3228", coatLen: 0.62, flatCap: "#6a4626", scarf: "#c0392b", hairStyle: "short", hair: "#6a3e1e", skin: "#efc2a1", shoe: "#1c1c20", scale: 0.62 };
const PSKIN = M("#efc2a1", { roughness: 0.6 });
const PL = makeBlock(PLO, SEA), PLV = makeBlock({ ...PLO, lifevest: true }, SEA);
// Liebespaar ganz vorne am Bug (sie vorne mit ausgebreiteten Armen, er hinter ihr)
const COUPLE = [makeBlock(period(600, "lady", { bonnet: undefined, top: "#e8dcc8", pants: "#e8dcc8", hair: "#a8642e", pearls: true, scale: 0.6 }), F), makeBlock(period(601, "rich", { topHat: undefined, coatLen: undefined, top: "#22222a", pants: "#22222a", hair: "#3a2214", scale: 0.68 }), F)];
// Ausguck im Krähennest
const LOOKOUT = makeBlock(period(7, "crew", { scale: 0.6, scarf: "#d8d0c0" }), F);
// Offizier
const OFFICER = makeBlock(period(9, "crew", { flatCap: undefined, officerCap: true, suit: true, tie: "#141418", top: "#141a2e", pants: "#141a2e", mustache: true, scale: 0.63 }), F);
// Kapelle (4 Musiker) mit Instrumenten
const BAND = [0, 1, 2, 3].map((i) => { const c = makeBlock(period(20 + i, "band", { scale: 0.61 }), F); c.inst = i === 2 ? "cello" : "violin"; return c; });
const woodI = M("#8a3a16", { roughness: 0.35, metalness: 0.1 }), darkI = M("#1c120c", { roughness: 0.4 });
for (const c of BAND) { if (c.inst === "violin") { const v = new THREE.Group(); const b = box(0.36, 0.12, 0.72, woodI, 0.05); v.add(b); const n = box(0.08, 0.07, 0.6, darkI); n.position.z = 0.62; v.add(n); const hd = box(0.1, 0.1, 0.14, woodI); hd.position.z = 0.96; v.add(hd);
    v.position.set(-0.5, 2.02, 0.36); v.rotation.set(-0.15, 0.55, 0.3); c.root.add(v);
    const bow = box(0.03, 0.03, 1.2, M("#d8c8a0")); bow.position.set(0, -1.05, 0.35); c.arms[1].add(bow); c.bow = bow; }
  else { const v = new THREE.Group(); const b = box(0.8, 1.25, 0.38, woodI, 0.1); b.position.y = 0.95; v.add(b); const n = box(0.12, 1.0, 0.1, darkI); n.position.y = 2.0; v.add(n); const pin = box(0.04, 0.4, 0.04, darkI); pin.position.y = 0.15; v.add(pin);
    v.position.set(0, 0, 0.75); v.rotation.x = -0.18; c.root.add(v); const bow = box(1.3, 0.03, 0.03, M("#d8c8a0")); bow.position.set(-0.35, -1.0, 0.2); c.arms[1].add(bow); c.bow = bow;
    const ch = new THREE.Group(); const seat = box(1.0, 0.12, 0.9, M("#5a3a22")); seat.position.y = 0.92; ch.add(seat); for (const [x, z] of [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]]) { const l = box(0.08, 0.9, 0.08, M("#5a3a22")); l.position.set(x, 0.45, z); ch.add(l); } c.root.add(ch); ch.position.z = -0.25; } }
// Passagiere auf dem Vorderdeck (lachen, spielen mit dem Eis)
const WELL = [["third", -2, -98, 0.6], ["third", 5.5, -101, -2.2], ["kid", 7.5, -95.5, 2.8], ["third", -5.5, -94.5, 1.2], ["rich", 9.5, -99, -1.5], ["third", 1.5, -104, 0.2], ["lady", -7, -101, 0.8]].map(([k, x, z, y], i) => ({ c: makeBlock(period(100 + i, k), F), x, z, yaw: y, i }));
// Menschenmenge am Boot (mit Schwimmwesten)
const CROWD = [["lady", 10.6, -38.5, -2.6], ["kid", 11.1, -39.2, -2.3], ["lady", 9.6, -37.4, -2.8], ["rich", 8.6, -36.2, -2.4], ["third", 7.6, -38.4, -1.8], ["lady", 9.9, -35.4, 3.1], ["kid", 10.8, -36.6, 2.6], ["third", 7.2, -34.6, 2.2], ["rich", 6.8, -40.8, -1.2], ["third", 8.2, -42.6, -0.6], ["lady", 6.4, -36.9, 2.0], ["third", 5.6, -33.2, 1.6], ["rich", 9.4, -31.6, 2.9], ["third", 10.4, -29.8, 3.0]]
  .map(([k, x, z, y], i) => ({ c: makeBlock(period(200 + i, k, { lifevest: true }), F), x, z, yaw: y, i, k }));
// Menschen am Heck (klammern sich an die Reling)
const STERNP = [[-3, 128], [2, 130], [6, 127], [-7, 125], [9, 123], [0, 133.2]].map(([x, z], i) => ({ c: makeBlock(period(300 + i, i % 3 ? "third" : "rich", { lifevest: i % 2 === 0 }), A), x, z, i }));
// Treibende Menschen mit Schwimmwesten (die meisten erfrieren)
const FLOAT = []; { const r = mulberry32(61); for (let i = 0; i < 44; i++) { const k = r(); const c = makeBlock(period(500 + i, k < 0.45 ? "third" : k < 0.65 ? "lady" : k < 0.9 ? "rich" : "crew", { lifevest: true, topHat: undefined, bonnet: undefined }), SEA); FLOAT.push({ c, a: r() * 6.283, d: 3.2 + Math.pow(r(), 0.9) * 26, yaw: r() * 6.283, s: r() * 9, i }); } }
// =====================================================================
// Trümmer, Rettungsboote mit Laternen (fahren davon)
// =====================================================================
const DEBRIS = []; { const r = mulberry32(51); const geoB = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 110; i++) { const k = r(); let m; if (k < 0.3) { m = makeChair(); m.scale.setScalar(1.1); } else if (k < 0.6) { m = new THREE.Mesh(geoB, M("#efe9dc", { roughness: 0.9 })); m.scale.set(0.9, 0.22, 0.7); } else if (k < 0.85) { m = new THREE.Mesh(geoB, M(["#6a4a2a", "#5a3a22", "#8a6a44"][i % 3])); m.scale.set(0.4 + r() * 2.2, 0.2, 0.3 + r() * 0.5); } else { m = new THREE.Mesh(geoB, M("#3a2a1e")); m.scale.set(0.6, 0.6, 0.6); }
    SEA.add(m); DEBRIS.push({ m, a: r() * 6.283, d: 2 + r() * 30, ry: r() * 6.283, s: r() * 9, chair: k < 0.3 }); } }
const VIOLIN = new THREE.Group(); { const b = box(0.36, 0.12, 0.72, woodI, 0.05); VIOLIN.add(b); const n = box(0.08, 0.07, 0.6, darkI); n.position.z = 0.62; VIOLIN.add(n); } SEA.add(VIOLIN);
const ROWB = [makeBoat(10, 77), makeBoat(9, 78)]; ROWB.forEach((b) => { SEA.add(b); const l = glow("#ffc070", 2.2, 0.95); l.position.set(0, 1.9, 3.6); b.add(l); const p = box(0.05, 1.3, 0.05, M("#3a2a1a")); p.position.set(0, 1.0, 3.6); b.add(p); const lm = box(0.18, 0.24, 0.18, M("#ffd9a0", { emissive: "#ffb060", emissiveIntensity: 1.4 })); lm.position.set(0, 1.75, 3.6); b.add(lm); });


// =====================================================================
// Zustand der Welt (reine Funktion von t)
// =====================================================================
const TC = T.schramm - 0.25;          // Kontakt mit dem Eisberg
const TB = T.bricht + 0.7;            // Bruch
const KB = 5.5 / (T.heck + 0.4 - TB); const UH = (T.heck - TB) * KB;
const uOf = (t) => (t < T.heck ? (t - TB) * KB : UH + 0.5 * clamp((t - T.heck) / (T.weg - T.heck)) + (11.5 - UH - 0.5) * smooth(T.weg - 0.2, T.weg + 1.2, t));    // Zeitraffer des Untergangs passend zum Sprechtempo
const shipZ = (t) => (t < TC ? -11 * (t - TC) : -60 * (1 - Math.exp(-(t - TC) * 11 / 60)));
const pitchAt = (t) => (t < T.sinkt - 0.05 ? 0 : lerp(0.035, 0.09, smooth(T.sinkt, T.schraeg, t)) + 0.1 * smooth(T.schraeg, TB, t));
const sinkAt = (t) => (t < T.sinkt - 0.05 ? 0 : lerp(-4, -9, smooth(T.sinkt, T.schraeg, t)) - 3 * smooth(T.schraeg, TB, t));
const listAt = (t) => (t < T.sinkt - 0.05 ? 0 : 0.012 + 0.03 * smooth(T.boote, TB, t));
function placeHalf(G, pz, pitch, roll, pw) { G.quaternion.setFromEuler(_e.set(-pitch, 0, roll)); G.position.copy(pw).sub(V(0, 0, pz).applyQuaternion(G.quaternion)); G.updateMatrixWorld(true); }
const Pb = V(0, 0, 0); let P0 = 0, R0 = 0;
function shipAt(t) {
  const bob = Math.sin(t * 0.5) * 0.04;
  if (t < TB) { const p = pitchAt(t), r = listAt(t), pw = V(0, sinkAt(t) + bob, shipZ(t)); placeHalf(F, 0, p, r, pw); placeHalf(A, 0, p, r, pw); F.visible = A.visible = true; return; }
  P0 = pitchAt(TB); R0 = listAt(TB); placeHalf(F, 0, P0, R0, V(0, sinkAt(TB) + Math.sin(TB * 0.5) * 0.04, shipZ(TB))); Pb.copy(F.localToWorld(V(0, 0, ZB)));
  const u = uOf(t);
  placeHalf(F, ZB, P0 + 0.55 * smooth(0, 3.5, u), R0, Pb.clone().add(V(0, -3 * smooth(0, 1, u) - 45 * smooth(0.8, 5, u), -5 * smooth(0, 4, u))));
  placeHalf(A, ZB, P0 - 0.1 * smooth(0, 1.2, u) + 1.42 * smooth(1, 5.5, u), R0 * (1 - smooth(0, 3, u)), Pb.clone().add(V(0, -50 * smooth(1, 6, u) - 130 * smooth(7, 11.5, u), 2 * smooth(0, 3, u))));
  F.visible = u < 6.5; A.visible = u < 12.5; }
const bergLocalZ = (t) => BERG0.z - shipZ(t);
function bergAt(t) { BERG.visible = t > T.eisberg - 0.5; if (t < T.sinkt - 0.05) BERG.position.set(BERG0.x + 18 * smooth(TC + 2.5, T.sinkt, t), BERG0.y, BERG0.z); else BERG.position.set(420, 2.5, -460); BERG.rotation.y = 0.3; }
const lightK = (t) => (t < TB - 0.55 ? 1 : t > TB + 0.15 ? 0 : (Math.sin(t * 57) > -0.2 ? 1 : 0.12) * (1 - smooth(TB - 0.2, TB + 0.15, t)));
const SHIPG = []; for (const G of [F, A]) G.traverse((o) => { if (o.isSprite) { SHIPG.push(o); o.userData.op = o.material.opacity; } });
for (const m of LITM) m.userData.ei = m.emissiveIntensity;
function lightsAt(t) { const k = lightK(t); for (const m of LITM) m.emissiveIntensity = m.userData.ei * k; for (const L of SHIPL) L.intensity = L.userData.i * k; for (const g of SHIPG) g.material.opacity = g.userData.op * k; }
// Sprung- und Wasserpunkte (deterministisch aus dem Schiffszustand)
const JT0 = T.spring + 0.35; shipAt(JT0);
const JUMP0 = A.localToWorld(V(11.75, BD + 1.62, 50)); const W0 = V(JUMP0.x + 6, 0, JUMP0.z + 1);
for (const R of ROCKETS) { shipAt(R.t0); R.base = F.localToWorld(V(12, BD + 3, -58)); }
const PP = W0.clone().add(V(26, 0, 8.5)); const CC = PP;
const PK = [[T.wasser, W0.x, W0.z], [lerp(T.wasser, T.messer, 0.55), W0.x + 22, W0.z + 7], [T.messer + 0.6, PP.x, PP.z]];
function PXZ(t) { let x = PK[0][1], z = PK[0][2]; for (let i = 0; i < PK.length - 1; i++) if (t >= PK[i][0]) { const u = smooth(PK[i][0], PK[i + 1][0], t); x = lerp(PK[i][1], PK[i + 1][1], u); z = lerp(PK[i][2], PK[i + 1][2], u); } return [x + Math.sin(t * 0.7) * 0.12, z + Math.cos(t * 0.53) * 0.1]; }
const talking = (who, t) => TALK.some((q) => q.who === who && t >= q.s && t <= q.e + 0.05);
const headW = (c) => { c.neck.updateMatrixWorld(true); return c.neck.localToWorld(V(0, 0.66, 0)); };
function deckPose(c, G, lp, yaw) { G.updateMatrixWorld(true); c.root.position.copy(G.localToWorld(lp.clone())); c.root.quaternion.copy(G.quaternion).multiply(QY(yaw)); }
// =====================================================================
// Spieler
// =====================================================================
const HANDICE = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), iceM); HANDICE.position.set(0, -1.15, 0.2); PL.arms[1].add(HANDICE);
const RAIL_P = V(11.55, BD, -34);
function playerAt(t) {
  const vest = t > T.sinkt - 0.05; const c = vest ? PLV : PL; PL.root.visible = !vest; PLV.root.visible = vest;
  resetPose(c); c.expr = "neutral"; c.talk = 0; c.closed = 0; HANDICE.visible = false;
  if (t < T.lachen) { deckPose(c, F, RAIL_P, Math.PI / 2); c.arms.forEach((a, i) => a.rotation.set(-1.0, 0, (i ? 1 : -1) * 0.12)); c.neck.rotation.x = 0.12;
    c.expr = t < T.kalt ? "smile" : t < T.eisberg ? "squint" : "shock"; if (t > T.kalt && t < T.eisberg) c.root.position.x += Math.sin(t * 50) * 0.008; if (t > T.eisberg) c.neck.rotation.y = 0.9; }
  else if (t < T.sinkt) { deckPose(c, F, V(3.2, 12, -97.5), -Math.PI / 2); c.expr = "laugh"; c.arms[1].rotation.set(-1.4, 0, -0.1); HANDICE.visible = true; c.arms[0].rotation.set(-0.4, 0, -0.3); }
  else if (t < T.bricht) { let p = V(11.35, BD, -36.2), yaw = Math.PI * 0.75; c.expr = "fear";
    if (t > T.frauen && t < T.schraeg) { yaw = Math.PI; c.arms[1].rotation.set(-1.5, 0, 0.1); c.expr = "shock"; }
    if (t > T.schraeg) { yaw = Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.05, 0, 0)); }
    if (t > T.band) { p = V(9.6, BD, -23.5); yaw = -Math.PI / 2 - 0.3; c.expr = "neutral"; }
    deckPose(c, F, p, yaw); }
  else if (t < T.wasser) { deckPose(c, A, V(11.6, BD, 50), Math.PI / 2); c.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); c.expr = "fear"; }
  else { const [x, z] = PXZ(t); const h = waveH(x, z, t); let y = h - 1.2; if (t < T.wasser + 1.3) y = lerp(-2.8, h - 1.2, smooth(T.wasser, T.wasser + 1.3, t));
    const k = 1 - smooth(T.haende, T.still, t); // Kraft lässt nach
    c.root.position.set(x, y, z); c.root.rotation.order = "YXZ"; c.root.rotation.set(-0.12 - 0.75 * smooth(T.still + 0.8, T.einer, t), 0.6 + Math.sin(t * 0.2) * 0.05, 0); const w = t * 5.5;
    c.arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(lerp(-0.4, -0.9 + Math.sin(w + i) * 0.35, k), 0, s * lerp(1.0, 1.15 + Math.sin(w + i * 1.3) * 0.35, k)); });
    c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.5 * k)); c.expr = t < T.haende ? "shock" : "fear"; c.talk = k * (0.15 + Math.abs(Math.sin(t * 7)) * 0.2);
    if (t > T.hilfe && t < T.umdreh) { c.expr = "shock"; c.talk = 0.5 + Math.abs(Math.sin(t * 9)) * 0.5; c.arms[1].rotation.set(-2.7 + Math.sin(t * 8) * 0.2, 0, -0.2); }
    c.root.position.x += Math.sin(t * 45) * 0.012 * smooth(T.messer, T.haende, t) * k; // Zittern
    c.closed = smooth(T.still + 0.4, T.tote - 0.1, t); if (c.closed > 0.5) { c.expr = "neutral"; c.talk = 0; } c.neck.rotation.x = -0.45 * smooth(T.tote, T.einer, t); c.neck.rotation.z = 0.2 * c.closed; c.root.position.y += 0.45 * smooth(T.still + 0.8, T.einer, t); }
  faceUpdate(c, t); return c; }
// POV-Arme (marineblaue Mantelärmel)
const POVA = new THREE.Group(); SEA.add(POVA);
const povArm = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.21, -0.27, 0.02); POVA.add(sh); const sl = mm(cap(0.065, 0.5), M("#22304e", { roughness: 0.8 }), 0, 0, -0.3); sl.rotation.x = Math.PI / 2; sh.add(sl);
  const hd = mm(ell(0.085, 0.07, 0.09), PSKIN, 0, 0, -0.66); sh.add(hd); return { sh, hd, s }; });
const POVICE = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), iceM); POVICE.position.set(0, 0.05, -0.76); povArm[1].sh.add(POVICE);
function povArms(mode, t) { POVA.visible = !!mode; POVICE.visible = mode === "ice"; if (!mode) return; POVA.position.copy(camera.position); POVA.quaternion.copy(camera.quaternion); POVA.updateMatrixWorld(true);
  for (const { sh, s } of povArm) { sh.rotation.set(0, 0, 0); sh.position.set(s * 0.21, -0.27, 0.02);
    if (mode === "tread") sh.rotation.set(-0.22 + Math.sin(t * 5.5 + s) * 0.12, s * (0.35 + Math.sin(t * 5.5 + s * 1.3) * 0.3), 0);
    if (mode === "rail") sh.rotation.set(0.02 + Math.sin(t * 1.3 + s) * 0.02, s * 0.12, 0);
    if (mode === "rub") { sh.rotation.set(0.1 + Math.sin(t * 9 + s) * 0.05, s * 0.28, 0); sh.position.z += Math.sin(t * 15 + s * 1.7) * 0.035; sh.position.y += Math.sin(t * 11 + s) * 0.01; }
    if (mode === "ice") { if (s > 0) sh.rotation.set(0.02 + Math.sin(t * 2) * 0.03, 0.22, 0); else sh.rotation.set(-0.5, 0.2, 0); }
    if (mode === "reach") { if (s > 0) sh.rotation.set(-0.12 + Math.sin(t * 9) * 0.03, 0.14 + Math.sin(t * 7) * 0.04, 0); else sh.rotation.set(-0.45, 0.25, 0); }
    if (mode === "fall") sh.rotation.set(0.8 + Math.sin(t * 13 + s) * 0.45, -s * (0.5 + Math.sin(t * 11 + s) * 0.2), 0);
    if (mode === "pale") { sh.rotation.set(0.24 + Math.sin(t * 1.1 + s) * 0.03, s * 0.12, 0); sh.position.y += 0.03; sh.position.x += Math.sin(t * 47 + s) * 0.004; sh.position.y += Math.sin(t * 53 + s * 2) * 0.004; }
    if (mode === "climb") { const ph = t * 4 + (s > 0 ? 1.6 : 0); sh.rotation.set(-0.02 + Math.sin(ph) * 0.2, s * 0.14, 0); sh.position.z -= Math.max(0, Math.sin(ph)) * 0.06; } } }
// =====================================================================
// Nebenfiguren
// =====================================================================
function lookoutAt(t) { const c = LOOKOUT; resetPose(c); c.root.position.set(0.35, 37.26, FM_Z - 1.6); c.root.rotation.y = Math.PI; c.expr = "neutral"; c.root.visible = t < T.sinkt;
  if (t > T.eisberg - 0.15) { c.expr = "shock"; c.arms[1].rotation.set(-2.55 + Math.sin(t * 9) * 0.06, 0, -0.1); c.arms[0].rotation.set(-1.6, 0, 0.2); c.neck.rotation.x = -0.1; }
  c.talk = talking("W", t) ? 0.35 + Math.abs(Math.sin(t * 13)) * 0.45 : 0; BELL.rotation.z = t > T.eisberg - 0.2 && t < T.zuspaet + 1 ? Math.sin(t * 17) * 0.55 : 0; faceUpdate(c, t); }
const CZ = -129.6, CY = dk(CZ) + 3.4;
const CZ2 = -112, CY2 = dk(CZ2) + 3.4;
function coupleAt(t) { const late = t > T.paar - 0.2 && t < T.platz; const vis = t < T.eisberg - 0.3 || late; COUPLE.forEach((c, i) => { c.root.visible = vis; if (!vis) return; resetPose(c); c.root.position.set(-0.08, late ? CY2 : CY, (late ? CZ2 : CZ) + i * 0.5); c.root.rotation.y = Math.PI; c.expr = "smile";
    if (i === 0) { c.arms.forEach((a, k) => a.rotation.set(-0.1, 0, (k ? 1 : -1) * (1.45 + Math.sin(t * 1.3 + k) * 0.05))); c.neck.rotation.x = -0.12; }
    else { c.arms.forEach((a, k) => a.rotation.set(-0.95, 0, (k ? -1 : 1) * 0.42)); c.neck.rotation.x = 0.05; c.neck.rotation.y = 0.25; c.root.position.x = 0.32; }
    faceUpdate(c, t); }); }
function officerAt(t) { const c = OFFICER; c.root.visible = t > T.sinkt - 0.05 && t < T.bricht + 0.4; if (!c.root.visible) return; resetPose(c); c.root.position.set(10.9, BD, -45.6); c.root.rotation.y = 0; c.expr = "fear";
  if (t > T.frauen - 0.2) { c.expr = "shock"; c.arms[1].rotation.set(0, 0, 1.45 + Math.sin(t * 6) * 0.06); c.arms[0].rotation.set(-1.6, 0, -0.7); c.neck.rotation.y = 0.15; }
  c.talk = talking("O", t) ? 0.35 + Math.abs(Math.sin(t * 12)) * 0.5 : 0; faceUpdate(c, t); }
function bandAt(t) { const vis = t > T.sinkt - 0.05 && t < T.bricht + 0.6; BAND.forEach((c, i) => { c.root.visible = vis; if (!vis) return; resetPose(c); const z = -22.6 + i * 1.6; c.root.position.set(6.3 - (i === 2 ? 0.4 : 0), BD, z); c.root.rotation.y = Math.PI / 2 - 0.08 * (i - 1.5); c.expr = i === 0 ? "neutral" : "smile";
    if (c.inst === "violin") { c.arms[0].rotation.set(-1.25, -0.2, -0.35); c.arms[1].rotation.set(-1.2 + Math.sin(t * 5.5 + i) * 0.22, 0, 0.75 + Math.sin(t * 5.5 + i) * 0.3); c.neck.rotation.z = 0.22; c.neck.rotation.x = 0.12; }
    else { c.root.position.y -= 0.3 * c.sc; c.legs.forEach((l, k) => l.rotation.set(-1.0, 0, (k ? -1 : 1) * 0.35)); c.arms[0].rotation.set(-1.9, 0, -0.15); c.arms[1].rotation.set(-0.9, 0, 0.5 + Math.sin(t * 4.2) * 0.35); c.neck.rotation.x = 0.25; }
    c.root.position.y += Math.abs(Math.sin(t * 2.2 + i)) * 0.01; faceUpdate(c, t); }); }
function wellAt(t) { const vis = t < T.sinkt - 0.05; for (const w of WELL) { const c = w.c; c.root.visible = vis; if (!vis) continue; resetPose(c); c.root.position.set(w.x, 12, w.z); c.root.rotation.y = w.yaw; c.expr = "neutral";
    if (t > T.lachen - 0.6) { const k = w.i % 3; c.expr = k === 1 ? "smile" : "laugh"; if (k === 0) POSE.laugh(c, t + w.i); if (k === 1) { c.legs[1].rotation.x = -0.9 * Math.max(0, Math.sin(t * 4 + w.i)); c.arms[0].rotation.set(-0.5, 0, -0.4); c.arms[1].rotation.set(-0.5, 0, 0.4); }
      if (k === 2) { c.arms.forEach((a, i) => a.rotation.set(-2.7 + Math.sin(t * 5 + i) * 0.15, 0, (i ? 1 : -1) * 0.25)); } } faceUpdate(c, t); } }
function crowdAt(t) { const vis = t > T.sinkt - 0.05 && t < T.bricht + 0.5; for (const w of CROWD) { const c = w.c; c.root.visible = vis; if (!vis) continue; resetPose(c); let x = w.x, z = w.z, yaw = w.yaw; c.expr = w.i % 3 ? "fear" : "shock";
    if (w.i % 4 === 1) POSE.talk(c, t); if (w.k === "kid") { c.arms[1].rotation.set(-2.2, 0, 0.3); }
    if (w.i < 2 && t > T.frauen) { const u = smooth(T.frauen, T.platz, t); x = lerp(w.x, 12.3, u); z = lerp(w.z, -40, u); walkPose(c, t * 7, 0.6 * (1 - u)); c.root.visible = t < T.platz - 0.1; }
    if (t > T.schraeg) { yaw = Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); x = Math.max(x, 11.4 - (w.i % 3) * 0.2); c.root.rotation.z = 0; }
    c.root.position.set(x, BD, z); c.root.rotation.y = yaw; faceUpdate(c, t); } }
function sternAt(t) { for (const w of STERNP) { const c = w.c; resetPose(c); c.root.position.set(w.x, 15.5, w.z); c.root.rotation.y = Math.PI; c.expr = "fear"; c.arms.forEach((a) => a.rotation.set(-2.6 + Math.sin(t * 3 + w.i) * 0.2, 0, 0)); faceUpdate(c, t); } }
function floatAt(t) { const vis = t > T.wasser - 0.2; const k = 1 - smooth(T.schreie, T.still, t); for (const q of FLOAT) { const c = q.c; c.root.visible = vis; if (!vis) continue; resetPose(c); c.root.rotation.order = "YXZ";
    const x = CC.x + Math.cos(q.a) * q.d, z = CC.z + Math.sin(q.a) * q.d; const h = waveH(x, z, t); const dead = q.i % 3 === 0 ? 1 : 1 - k;
    c.root.position.set(x + Math.sin(t * 0.3 + q.s) * 0.2, h - lerp(1.12 * c.sc / 0.62, 0.42, dead), z); c.root.rotation.set(-0.1 - 1.3 * dead, q.yaw + t * 0.01, Math.sin(t * 0.5 + q.s) * 0.06);
    const w = t * 5 + q.s; c.arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(lerp(-0.3, -1.6 + Math.sin(w + i) * 0.4, 1 - dead), 0, s * lerp(1.1, 1.3, 1 - dead)); });
    c.closed = dead; c.expr = dead > 0.5 ? "neutral" : "fear"; c.talk = (1 - dead) * Math.abs(Math.sin(t * 8 + q.s)) * 0.4; c.neck.rotation.x = -0.4 * dead; c.neck.rotation.z = (q.i % 2 ? 0.25 : -0.25) * dead; faceUpdate(c, t); } }
// Boote, Eis, Leck, Raketen, Trümmer
function boatsAt(t) { for (const q of BOATS) { let vis = true; if (t > T.sinkt - 0.05) vis = q === LB || (q.s > 0 && q.z === -51 && t < T.platz) || (q.s < 0 && q.z === -41); q.b.visible = vis; q.b.position.y = q.y0; }
  const low = 10.5 * ease.io(smooth(T.platz + 0.1, T.schraeg - 0.05, t)); LB.b.position.y = LB.y0 - low; LB.b.position.x = lerp(12.35, 15.6, smooth(T.platz - 0.5, T.platz + 0.1, t)); LB.b.visible = t < T.band; LB.b.occ.forEach((p, i) => { p.visible = t > T.frauen - 0.3 + i * 0.12; p.rotation.x = t > T.platz ? -0.35 : 0; });
  for (const { r, dz } of ROPE) { r.visible = LB.b.visible; const a = V(12.75, BD + 2.85, LB.z + dz), b = V(LB.b.position.x, LB.b.position.y + 0.5, LB.z + dz); r.position.copy(a).add(b).multiplyScalar(0.5); r.scale.y = Math.max(0.01, a.distanceTo(b)); r.rotation.z = Math.atan2(b.x - a.x, a.y - b.y); }
  const rr = smooth(T.sinkt - 0.1, T.bricht + 3, t); ROWB[0].visible = ROWB[1].visible = t > T.sinkt - 0.05;
  if (t < T.wasser) { ROWB[0].position.set(lerp(36, 95, rr), waveH(36, -40, t) + 0.05, lerp(-60, -10, rr)); ROWB[0].rotation.y = 0.9; ROWB[1].position.set(lerp(-34, -90, rr), 0.05, lerp(-30, 10, rr)); ROWB[1].rotation.y = -0.7; }
  else ROWB.forEach((b, i) => { const a = [0.35, -0.55][i], dd = [lerp(26, 62, smooth(T.hilfe - 2, T.ende, t)), lerp(48, 90, smooth(T.wasser, T.ende, t))][i]; const x = PP.x + Math.cos(a) * dd, z = PP.z + Math.sin(a) * dd; b.position.set(x, waveH(x, z, t) + 0.05, z); b.rotation.set(0, Math.atan2(Math.cos(a), Math.sin(a)), Math.sin(t * 0.9 + i) * 0.03); });
  ROWB.forEach((b) => b.occ.forEach((p) => (p.visible = true))); }
function iceAt(t) { for (const q of ICE) { const t0 = TC + 0.2 + q.d * 0.7; q.m.visible = t > t0; if (!q.m.visible) continue; const u = clamp((t - t0) / 0.55); q.m.position.y = q.y0 + 9 * (1 - u) * (1 - u); }
  drops.visible = t > TC && t < TC + 4 && t < T.lachen; if (drops.visible) { const r = mulberry32(17); for (let i = 0; i < DROP_N; i++) { const ts = TC + i * 0.09, dt = t - ts; const x = BERG.position.x - 9 + r() * 3, z = BERG.position.z + (r() - 0.5) * 16, y0 = 6 + r() * 12; const y = y0 - 4.9 * dt * dt; const s = 0.25 + r() * 0.5;
      _s.setScalar(dt > 0 && y > -1 ? s : 0); _p.set(x - dt * 1.5, y, z); _q2.setFromEuler(_e.set(dt * 3 + i, i, 0)); _m.compose(_p, _q2, _s); drops.setMatrixAt(i, _m); } _s.set(1, 1, 1); drops.instanceMatrix.needsUpdate = true; }
  const bz = bergLocalZ(t); for (const g of GASH) g.g.visible = t > TC && g.z < Math.min(bz, -74); }
function rocketsAt(t) { rocketL.intensity = 0; for (const R of ROCKETS) { const dt = t - R.t0; const on = dt > 0 && dt < 3.6 && t < TB; R.trail.visible = on && dt < 1.1; R.stars.forEach((s) => (s.visible = on && dt >= 1.1)); if (!on) continue;
    const base = R.base;
    const rise = 62 * ease.out(clamp(dt / 1.1)); R.trail.position.set(base.x + dt * 3, base.y + rise, base.z); R.trail.scale.setScalar(3 + Math.sin(t * 40) * 0.6);
    if (dt >= 1.1) { const b = dt - 1.1; const c = V(base.x + 3.3, base.y + 62, base.z); const r = mulberry32(R.seed); const fade = 1 - smooth(0.6, 2.5, b);
      R.stars.forEach((s) => { const a = r() * 6.283, el = (r() - 0.3) * 1.6, sp = 10 + r() * 8; const k = 1 - Math.exp(-b * 2.6); s.position.set(c.x + Math.cos(a) * Math.cos(el) * sp * k, c.y + Math.sin(el) * sp * k - 2.5 * b * b, c.z + Math.sin(a) * Math.cos(el) * sp * k); s.material.opacity = 0.95 * fade; s.scale.setScalar(3.2 * (0.6 + fade * 0.4)); });
      rocketL.position.copy(c); rocketL.intensity = Math.max(rocketL.intensity, 260 * fade * (b < 0.15 ? b / 0.15 : 1)); } } }

function debrisAt(t) { const vis = t > T.wasser - 0.2; for (const q of DEBRIS) { q.m.visible = vis; if (!vis) continue; const x = CC.x + Math.cos(q.a) * q.d, z = CC.z + Math.sin(q.a) * q.d; const h = waveH(x, z, t);
    if (Math.hypot(x - PP.x, z - PP.z) < 2.6) { q.m.visible = false; continue; } q.m.position.set(x + Math.sin(t * 0.3 + q.s) * 0.3, h + (q.chair ? -0.25 : 0.02), z); q.m.rotation.set(Math.sin(t * 0.8 + q.s) * 0.08 + (q.chair ? 1.2 : 0), q.ry + t * 0.02, Math.cos(t * 0.6 + q.s) * 0.08); }
  VIOLIN.visible = vis; const vx = CC.x + 1.2, vz = CC.z + 0.6; VIOLIN.position.set(vx, waveH(vx, vz, t) + 0.04, vz); VIOLIN.rotation.set(Math.sin(t) * 0.05, 0.8 + t * 0.03, 0); }
// =====================================================================
// Kamera-Helfer
// =====================================================================
const UPW = V(0, 1, 0);
function camLocal(G, pos, tgt, fov, worldUp = false, roll = 0) { G.updateMatrixWorld(true); camera.position.copy(G.localToWorld(pos.clone())); camera.up.copy(worldUp ? UPW : V(0, 1, 0).applyQuaternion(G.quaternion)); camera.lookAt(tgt.isWorld ? tgt : G.localToWorld(tgt.clone())); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
const Wd = (v) => { v.isWorld = true; return v; };
function splineLocal(G, lt, d, pts, tgts, e, fov0, fov1, worldUp = false) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal").getPoint(u); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal").getPoint(u) : tgts[0].clone(); if (tgts[0].isWorld) Tt.isWorld = true; camLocal(G, P, Tt, lerp(fov0, fov1, u), worldUp); }
function povLocal(G, lp, yaw, pitch, fov, roll = 0) { const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); camLocal(G, lp, lp.clone().add(dir), fov, false, roll); st.pov = true; }
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); camera.position.copy(new THREE.CatmullRomCurve3(pts, false, "centripetal").getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal").getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function look(pos, tgt, fov) { camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.fov = fov; camera.updateProjectionMatrix(); }
const EYE = BD + 1.62;
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const ST0 = { gash: false, pov: false, arms: null, uw: null, dark: 0, vig: 0.5, sat: 1, warm: 0, breath: 0, fill: 0, fog: null, lit: false, star: 1 };
const st = { ...ST0 };
// 1) Luftaufnahme: die leuchtende Titanic auf dem schwarzen, spiegelglatten Meer – Sturzflug zur Reling
shot(0, T.deck, (lt, t, d) => splineLocal(F, lt, d, [V(150, 95, -300), V(72, 50, -150), V(27, 25, -54), V(15.6, 22.2, -37.5)], [V(0, 14, -60), V(4, 18, -50), V(10, 20.5, -38), V(11.6, 21.1, -34)], ease.io, 54, 46, true));
// 2) Du an der Reling (Gesicht, Lichter hinter dir)
shot(T.deck, T.bord, (lt, t, d) => { st.fill = 2.4; { const hw2 = headW(PL); splineLocal(F, lt, d, [V(15.0, 21.95, -32.0), V(14.3, 21.75, -32.7)], [Wd(hw2.clone().add(V(0, 0.05, 0)))], ease.sine, 40, 38, true); hand(t, 0.015); }; });
// 3) Ego: über die Reling aufs spiegelglatte Meer
shot(T.glatt, lerp(T.glatt, T.kalt, 0.45), (lt, t, d) => { povLocal(F, V(11.6, EYE, -34), Math.PI / 2 - 0.3 + lt * 0.06, lerp(-0.45, -0.1, ease.sine(clamp(lt / d))), 62); st.arms = "rail"; st.breath = 0.5; hand(t, 0.01); });
// 4) Ganz vorne am Bug: ein Liebespaar breitet die Arme aus – über ihnen nur Sterne, kein Mond
shot(lerp(T.glatt, T.kalt, 0.45), T.kalt, (lt, t, d) => { st.fill = 2.4; const u = ease.sine(clamp(lt / d)); const a = lerp(-0.5, 0.35, u); camLocal(F, V(Math.sin(a) * 4.6, CY + lerp(1.0, 1.3, u), CZ - Math.cos(a) * 4.6), V(0, CY + 1.25, CZ + 0.3), 50, true); hand(t, 0.01); });
// 5) Ego: eiskalt – Hände reiben, Atemwolken
shot(T.kalt, T.warn, (lt, t, d) => { povLocal(F, V(11.6, EYE, -34), Math.PI / 2 - 0.12, -0.22, 60); st.arms = "rub"; st.breath = 1; hand(t, 0.012); });
// 6) Krähennest: der Ausguck schreit und läutet
shot(T.eisberg, T.voraus + 0.75, (lt, t, d) => { st.fill = 2.4; { const h = headW(LOOKOUT); splineLocal(F, lt, d, [V(2.6, 37.9, FM_Z - 6.4), V(2.1, 38.1, FM_Z - 5.6)], [Wd(h.clone().add(V(0, -0.35, 0)))], ease.sine, 46, 42, true); hand(t, 0.02); }; });
// 7) Ego vom Ausguck: der Eisberg taucht aus der Dunkelheit auf
shot(T.voraus + 0.75, T.zuspaet, (lt, t, d) => { const bl = F.worldToLocal(BERG.position.clone()); const e = V(0.35, 38.85, FM_Z - 1.9); povLocal(F, e, Math.atan2(bl.x - e.x, bl.z - e.z), Math.atan2(bl.y + 4 - e.y, Math.hypot(bl.x - e.x, bl.z - e.z)), lerp(62, 40, ease.out(clamp(lt / d)))); hand(t, 0.03); });
// 8) Luft: zu spät – der Bug läuft auf den Eisberg zu
shot(T.zuspaet, T.schramm, (lt, t, d) => { camSpline(lt, d, [V(78, 50, -182), V(68, 42, -172)], [V(10, 2, -130)], ease.sine, 50, 46); });
// 9) Wasserlinie: das Eis schrammt am Rumpf entlang
shot(T.schramm, T.reisst, (lt, t, d) => { look(V(20.6, 2.7, -169), V(14, 4.5, -140 + lt * 2), 54); shakeCam(t, 0.05 + 0.04 * smooth(0, 0.3, lt)); });
// 10) Unter Wasser: der Rumpf reißt auf
shot(T.reisst, T.kessel, (lt, t, d) => { splineLocal(F, lt, d, [V(8.5, -3.4, -143), V(9.6, -3.8, -139)], [V(12.8, -4.4, -112)], ease.sine, 62, 58, true); st.uw = true; st.fog = 0.03; st.fill = 60; st.gash = true; shakeCam(t, 0.025); });
// 11) Vorderdeck: die Leute lachen und spielen mit dem Eis
shot(T.lachen, lerp(T.lachen, T.sinkt, 0.55), (lt, t, d) => { st.fill = 2.4; { const a = lerp(-0.55, 0.55, ease.sine(clamp(lt / d))); camLocal(F, V(3 + 6.2 * Math.cos(a), 14.3, -98 + 6.2 * Math.sin(a)), V(1.5, 12.9, -98.5), 52, true); hand(t, 0.02); }; });
// 12) Ego: du hältst einen Eisbrocken
shot(lerp(T.lachen, T.sinkt, 0.55), T.sinkt, (lt, t, d) => { povLocal(F, V(3.2, 12 + 1.62, -97.5), -Math.PI / 2 + 0.12 + lt * 0.05, -0.12, 60); st.arms = "ice"; hand(t, 0.012); });
// 13) Eine Stunde später: Bug sackt ab, Notrakete
shot(T.sinkt, lerp(T.sinkt, T.boote, 0.5), (lt, t, d) => { camSpline(lt, d, [V(-72, 3.2, -215), V(-66, 3.6, -208)], [V(0, 12, -120)], ease.sine, 48, 46); });
// 14) Ego: Blick nach oben – Notrakete über den Schornsteinen
shot(lerp(T.sinkt, T.boote, 0.5), T.boote, (lt, t, d) => { povLocal(F, V(10.6, EYE, -37.5), 3.05 + lt * 0.05, lerp(0.85, 0.98, lt / d), 66); hand(t, 0.012); });
// 15) Von oben: zu wenige Rettungsboote, Menschen mit Schwimmwesten
shot(T.boote, T.sos, (lt, t, d) => { st.fill = 2.4; splineLocal(F, lt, d, [V(18.8, 29.5, -21), V(18.2, 27.2, -30)], [V(9.5, 20, -38), V(10, 20, -44)], ease.sine, 50, 46, true); });
// 16) Offizier: „Frauen und Kinder zuerst!“
shot(T.frauen, T.paar, (lt, t, d) => { st.fill = 2.4; { const h = headW(OFFICER); splineLocal(F, lt, d, [V(9.9, BD + 1.8, -42.8), V(10.15, BD + 1.72, -43.35)], [Wd(h.clone().add(V(0, -0.05, 0)))], ease.sine, 44, 40, true); hand(t, 0.015); }; });
// 17) Ego: das Boot wird ohne dich heruntergelassen
shot(T.platz, T.schraeg, (lt, t, d) => { povLocal(F, V(12.8, EYE - 0.3, -40.2), Math.PI / 2 + 0.15, lerp(-1.15, -1.3, lt / d), 66); st.arms = "reach"; hand(t, 0.01); });
// 18) Das Deck wird immer schräger (Horizont gerade, Deck kippt)
shot(T.schraeg, T.band, (lt, t, d) => { splineLocal(F, lt, d, [V(-9.6, BD + 1.1, -22), V(-10.0, BD + 1.0, -25)], [V(-12.5, BD - 2.5, -88)], ease.sine, 60, 58, true); hand(t, 0.012); });
// 19) Die Kapelle spielt weiter
shot(T.band, T.bricht, (lt, t, d) => { st.fill = 2.4; { const a = lerp(-0.6, 0.45, ease.sine(clamp(lt / d))); camLocal(F, V(6.2 + 4.3 * Math.cos(a), BD + 1.75, -20.2 + 4.3 * Math.sin(a)), V(6.0, BD + 1.35, -20.2), 48, true); hand(t, 0.012); }; });
// 20) Totale: Lichter gehen aus, die Titanic bricht in zwei Teile
shot(T.bricht, T.spring, (lt, t, d) => { camSpline(lt, d, [V(125, 9, 30), V(116, 10, 32)], [V(0, 8, -30)], ease.sine, 48, 46); if (t > TB) shakeCam(t, 0.25 * (1 - smooth(TB, TB + 1.6, t))); });
// 21) Ego: du springst
shot(T.spring, T.wasser, (lt, t, d) => { if (t < JT0) { povLocal(A, V(11.75, EYE, 50), Math.PI / 2, -0.7 + Math.sin(t * 3) * 0.03, 64); st.arms = "rail"; shakeCam(t, 0.006); return; }
  const u = clamp((t - JT0) / (T.wasser - JT0)); const p = V(lerp(JUMP0.x, W0.x, ease.out(u)), lerp(JUMP0.y, 0.25, ease.in(u)), lerp(JUMP0.z, W0.z, u)); const pitch = lerp(-0.55, -1.25, u);
  camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(p.clone().add(V(Math.cos(pitch), Math.sin(pitch), 0.1))); camera.rotateZ(Math.sin(u * 3) * 0.25); camera.fov = 70; camera.updateProjectionMatrix(); st.pov = true; st.arms = "fall"; });
// 22) Unter Wasser: minus zwei Grad
shot(T.wasser, lerp(T.wasser, T.messer, 0.5), (lt, t, d) => { const u = lt / d; camera.position.set(W0.x, lerp(-2.6, -0.8, u), W0.z); camera.up.set(0, 1, 0); camera.lookAt(W0.x + 1.2 + Math.sin(t * 3) * 0.4, 1.5, W0.z + 0.6); camera.fov = 72; camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 4) * 0.2); st.pov = true; st.uw = true; st.arms = "tread"; st.fill = 0.6; });
// 23) Ego: das Heck steht senkrecht in der Nacht
shot(lerp(T.wasser, T.messer, 0.5), T.messer + 0.1, (lt, t, d) => { const [x, z] = PXZ(t); const h = waveH(x, z, t); camera.position.set(x, h + 0.32 + Math.sin(t * 2.2) * 0.05, z); A.updateMatrixWorld(true); const tg = A.localToWorld(V(0, 10, 100)); const yaw = Math.atan2(tg.x - x, tg.z - z);
  camera.up.set(0, 1, 0); camera.lookAt(x + Math.sin(yaw), camera.position.y + 0.62, z + Math.cos(yaw)); camera.fov = 70; camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 2.6) * 0.05); st.pov = true; st.arms = "tread"; st.breath = 1; hand(t, 0.02); });
// 24) Nah: es sticht wie tausend Messer
shot(T.messer + 0.1, T.heck, (lt, t, d) => { st.fill = 2.4; const h = headW(PLV); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(lerp(2.7, 2.2, lt / d))).add(sd.multiplyScalar(0.55)); c.y = Math.max(waveH(c.x, c.z, t) + 0.25, h.y + 0.1); look(c, h.clone().add(V(0, 0.02, 0)), 44); shakeCam(t, 0.006); st.breath = 1; });
// 25) Froschperspektive knapp über dem Wasser: du schreist um Hilfe
shot(T.hilfe, T.umdreh, (lt, t, d) => { st.fill = 2.4; const h = headW(PLV); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(lerp(3.3, 2.8, lt / d))).add(sd.multiplyScalar(-1.0)); c.y = waveH(c.x, c.z, t) + 0.22; look(c, h.clone().add(V(0, 0.15, 0)), 46); shakeCam(t, 0.008); st.breath = 1; });
// 26) Ego: die Laternen der Rettungsboote entfernen sich
shot(T.umdreh, T.haende, (lt, t, d) => { const [x, z] = PXZ(t); const h = waveH(x, z, t); camera.position.set(x, h + 0.3 + Math.sin(t * 2) * 0.04, z); const b = ROWB[0].position; camera.up.set(0, 1, 0); camera.lookAt(b.x, b.y + 1.0, b.z); camera.fov = lerp(60, 48, ease.sine(clamp(lt / d))); camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 2.4) * 0.04); st.pov = true; st.arms = "reach"; st.breath = 0.8; hand(t, 0.015); });
// 27) Ego: deine Hände – weiß, zitternd, gefühllos
shot(T.haende, T.schreie, (lt, t, d) => { const [x, z] = PXZ(t); const h = waveH(x, z, t); camera.position.set(x, h + 0.62, z); camera.up.set(0, 1, 0); camera.lookAt(x + Math.sin(0.6) * 1, h + 0.62 - lerp(0.5, 0.6, lt / d), z + Math.cos(0.6) * 1); camera.fov = 70; camera.updateProjectionMatrix(); st.pov = true; st.arms = "pale"; st.breath = 0.6; st.lit = true; st.fill = 1.2; st.sat = 0.6; st.vig = 0.8; hand(t, 0.006); });
// 28) Hohe Totale: hunderte treibende Menschen, die Boote weit weg
shot(T.schreie, T.carp, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); camSpline(lt, d, [PP.clone().add(V(-22, 9, -18)), PP.clone().add(V(-26, 12, -14))], [PP.clone().add(V(10, 0, 6))], ease.sine, 50, 48); st.sat = 0.7; st.vig = 0.7; });
// 29) Nah: deine Augen fallen zu
shot(T.still, T.tote, (lt, t, d) => { st.fill = 2.0; const h = headW(PLV); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(lerp(3.0, 2.5, ease.sine(clamp(lt / d))))).add(V(0, lerp(0.1, 0.45, ease.sine(clamp(lt / d))), 0)); look(c, h.clone().add(V(0, -0.02, 0)), 42); st.sat = 0.6; st.vig = 0.85; });
// 30) Vogelperspektive: Drohne steigt über das Feld der Schwimmwesten
shot(T.tote, T.einer, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); const p = V(CC.x + 2, lerp(9, 42, u), CC.z + 1); camera.position.copy(p); camera.up.set(Math.sin(0.4 + u * 0.3), 0, -Math.cos(0.4 + u * 0.3)); camera.lookAt(p.x, 0, p.z - 0.01); camera.fov = 52; camera.updateProjectionMatrix(); st.sat = 0.4; st.vig = 0.8; st.star = 0.2; });
// 31) Von oben auf dich: einer von ihnen – Kamera zieht langsam hoch
shot(T.einer, T.frage, (lt, t, d) => { st.star = 0.2; const h = headW(PLV); const u = ease.sine(clamp(lt / d)); const yaw = PLV.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(fw.z, 0, -fw.x); const c = h.clone().add(fw.multiplyScalar(0.6)).add(V(0, lerp(2.2, 6.5, u), 0)); camera.position.copy(c); camera.up.copy(fw); camera.lookAt(h); camera.fov = 44; camera.updateProjectionMatrix(); st.sat = 0.45; st.vig = 0.85; });
// 32) Leeres, stilles Meer unter den Sternen
shot(T.frage, DURATION + 1, (lt, t, d) => { const u = ease.sine(clamp(lt / d)); const p = PP.clone().add(V(-60, 1.4 + u * 0.6, 40)); look(p, p.clone().add(V(-Math.cos(0.4), lerp(0.03, 0.28, u), Math.sin(0.4))), 56); st.sat = 0.6; st.vig = 0.7; });

// ===== Verlängerung (> 1 min) =====
const CARPL = new THREE.Group(); for (let i = 0; i < 11; i++) { const g = glow(i % 4 ? "#ffd9a0" : "#ff6a4a", i % 4 ? 7 : 9, 0.95); g.position.set((i - 5) * 6, i % 3 ? 4 : 9, 0); CARPL.add(g); } CARPL.position.copy(PP.clone().add(V(-640, 0, -560))); SEA.add(CARPL); CARPL.visible = false;
const WM = (lt, d) => lerp(0, 1, ease.sine(clamp(lt / d)));
shot(T.bord, T.glatt, (lt, t, d) => { st.fill = 2.4; splineLocal(F, lt, d, [V(-58, 24, -125), V(-50, 19, -45)], [V(0, 12, -95), V(0, 12, -25)], ease.sine, 50, 50); });
const WM1 = lerp(T.warn, T.eisberg, 0.5);
shot(T.warn, WM1, (lt, t, d) => { splineLocal(F, lt, d, [V(-16, 4.5, -182), V(-11, 5.5, -170)], [V(0, 11, -120)], ease.sine, 54, 52); hand(t, 0.03); });
shot(WM1, T.eisberg, (lt, t, d) => { st.fill = 2.4; splineLocal(F, lt, d, [V(22, 44, -40), V(16, 40, -62)], [V(0, 12, -105), V(0, 12, -118)], ease.sine, 54, 52); });
shot(T.kessel, T.lachen, (lt, t, d) => { splineLocal(F, lt, d, [V(15.5, -6.5, -96), V(14.6, -5.8, -104)], [V(12.6, -4.4, -126)], ease.sine, 56, 52); hand(t, 0.02); });
shot(T.sos, T.rak, (lt, t, d) => { camSpline(lt, d, [V(-86, 5, -120), V(-80, 5.6, -112)], [V(0, 12, -70)], ease.sine, 46, 44); });
shot(T.rak, T.fern, (lt, t, d) => { camSpline(lt, d, [V(-62, 4, -58), V(-57, 4.4, -62)], [V(8, 32, -110)], ease.sine, 56, 54); });
shot(T.fern, T.frauen, (lt, t, d) => { povLocal(F, V(12.6, EYE, -44), Math.PI / 2 + 0.25 - lt * 0.05, -0.02, 58); hand(t, 0.01); });
shot(T.paar, T.platz, (lt, t, d) => { st.fill = 2.4; const a = lerp(-2.3, -1.2, ease.sine(clamp(lt / d))); camLocal(F, V(-0.08 + 4.6 * Math.cos(a), CY2 + 1.4, CZ2 + 0.25 + 4.6 * Math.sin(a)), V(-0.08, CY2 + 1.05, CZ2 + 0.25), 50, true); });
shot(T.heck, T.weg, (lt, t, d) => { camSpline(lt, d, [V(98, 3.5, 42), V(92, 3.8, 38)], [V(0, 24, -25)], ease.sine, 50, 48); st.sat = 0.8; });
shot(T.weg, T.hilfe, (lt, t, d) => { camSpline(lt, d, [V(72, 2.2, 66), V(68, 2.0, 62)], [V(0, 10, -15)], ease.sine, 46, 44); st.sat = 0.75; });
shot(T.carp, T.spaet, (lt, t, d) => { const c = PP.clone().add(V(-6, 1.1 + Math.sin(t * 1.2) * 0.12, 8)); look(c, CARPL.position.clone().add(V(0, 30 - lt * 2, 0)), lerp(40, 34, WM(lt, d))); st.sat = 0.6; st.vig = 0.7; });
shot(T.spaet, T.still, (lt, t, d) => { camSpline(lt, d, [PP.clone().add(V(16, 7, 14)), PP.clone().add(V(12, 6, 10))], [PP.clone()], ease.sine, 50, 48); st.sat = 0.55; st.vig = 0.75; });
// =====================================================================
// Rendern
// =====================================================================
function gashBubbles(t) { const r = mulberry32(8); const bz = Math.min(bergLocalZ(t), -74); for (let i = 0; i < BUB_N; i++) { const z = -127 + r() * (bz + 127); const ph = (r() + t * (0.8 + r())) % 1; const x = hw(z) + 0.1 + (1 - ph) * (1.5 + r() * 2.5); const y = -4 + (r() - 0.5) * 1.6 + Math.sin(t * 5 + i) * 0.1;
    _p.copy(F.localToWorld(V(x, y, z + (r() - 0.5)))); _s.setScalar((0.03 + r() * 0.06) * (0.4 + ph)); _m.compose(_p, _qi, _s); bubbles.setMatrixAt(i, _m); } _s.set(1, 1, 1); bubbles.instanceMatrix.needsUpdate = true; }
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  oceanM.envMapIntensity = t > T.wasser - 0.1 ? 0 : 0.12; seaU.uT.value = t; shipAt(t); bergAt(t); lightsAt(t);
  const pc = playerAt(t); coupleAt(t); lookoutAt(t); officerAt(t); bandAt(t); wellAt(t); crowdAt(t); sternAt(t); floatAt(t); boatsAt(t); iceAt(t); rocketsAt(t); debrisAt(t); CARPL.visible = t > T.carp - 0.2;
  CHAIRS.forEach((q, i) => { q.c.position.z = q.z - (t > T.schraeg ? (i < 2 ? 3.5 : 1.5) * ease.in(smooth(T.schraeg, T.bricht, t)) : 0); });
  PSKIN.color.set("#efc2a1").lerp(new THREE.Color("#a8b4c4"), 0.75 * smooth(T.haende - 0.5, T.tote, t));
  SEA.updateMatrixWorld(true);
  s.f(lt, t, d);
  SEA.updateMatrixWorld(true);
  const cp = camera.position; const under = st.uw ?? cp.y < waveH(cp.x, cp.z, t) - 0.03;
  // Spieler im POV ausblenden
  if (st.pov) { PL.root.visible = false; PLV.root.visible = false; } povArms(st.pov ? st.arms : null, t);
  // Splash beim Sprung
  splash.visible = false; if (t > T.wasser - 0.05 && t < T.wasser + 1.7 && !under) { splash.visible = true; updateSplash(V(W0.x, 0, W0.z), t - T.wasser + 0.05, 1.2); }
  // Funken beim Bruch
  sparks.visible = t > TB - 0.1 && t < TB + 2; if (sparks.visible) updateSparks(Pb.clone().add(V(13, 10, 0)), t - TB + 0.1);
  // Atem
  breath.visible = st.breath > 0; if (breath.visible) { const fw = new THREE.Vector3(); camera.getWorldDirection(fw); const ph = (t * 0.55) % 1; const pos = st.pov ? cp.clone().add(fw.clone().multiplyScalar(0.45 + ph * 0.5)).add(V(0, -0.1 + ph * 0.12, 0)) : headW(pc).add(V(0, -0.15 + ph * 0.25, 0)).add(V(Math.sin(pc.root.rotation.y), 0, Math.cos(pc.root.rotation.y)).multiplyScalar(0.45 + ph * 0.4));
    breath.position.copy(pos); breath.scale.setScalar((st.pov ? 0.35 : 0.5) + ph * 0.6); breath.material.opacity = 0.13 * st.breath * Math.sin(ph * Math.PI); }
  // Morgengrauen
  const dawn = 0; skyU.dawn.value = dawn; seaU.uDawn.value = dawn; skyU.time.value = t;
  sHemi.color.set("#4a5a86").lerp(new THREE.Color("#c8a8bc"), dawn); sHemi.groundColor.set("#04070c").lerp(new THREE.Color("#3a3040"), dawn); sHemi.intensity = lerp(0.42, 1.0, dawn); starL.intensity = 0.32 * st.star; dawnL.intensity = 1.6 * dawn;
  // Nebel/Unterwasser
  if (under) { SEA.fog.color.copy(FOG_UNDER); SEA.fog.density = st.fog ?? 0.09; skyU.fogC.value.copy(FOG_UNDER); g.sat.value = 0.75; g.vig.value = 0.8; bubbles.visible = true; const fw = new THREE.Vector3(); camera.getWorldDirection(fw); if (st.gash) gashBubbles(t); else updateBubbles(t, cp, fw); camFill.decay = 1; } else camFill.decay = 1.4; if (under) {
  } else { SEA.fog.color.copy(FOG_AIR).lerp(FOG_DAWN, dawn); SEA.fog.density = lerp(0.0011, 0.00055, dawn); skyU.fogC.value.copy(SEA.fog.color); bubbles.visible = false; }
  // Licht an der Kamera
  camFill.position.copy(cp).add(under ? V(0, -0.6, 0.3) : V(0, 1.0, 0.3)); camFill.intensity = st.pov && !under && !st.lit ? 0 : st.fill * (1 - dawn * 0.6); camFill.distance = under ? 30 : 14;
  g.dark.value = st.dark; g.vig.value = Math.max(g.vig.value, st.vig); if (st.pov && !under) g.vig.value = Math.max(g.vig.value, 0.6); g.sat.value = Math.min(g.sat.value, st.sat); g.warm.value = st.warm;
  camera.near = st.pov ? 0.04 : 0.08; camera.far = 9000; camera.updateProjectionMatrix();
  seaU.uOff.value.set(Math.round(cp.x * 4) / 4, Math.round(cp.z * 4) / 4);
  bloom.strength = 0.6; bloom.threshold = 0.82;
  rpass.scene = SEA; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(SEA, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
