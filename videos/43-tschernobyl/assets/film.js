// „Was wäre, wenn …“ – Video 08 „Kreuzfahrtschiff“ (Three.js), reine Funktion der Timeline-Zeit t.
// Einheiten: Meter. Fernsehturm steht im Ursprung. x = Osten, z = Süden.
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
  if (o.fireJacket) { const ym = new THREE.MeshStandardMaterial({ color: "#e8d030", roughness: 0.4, emissive: "#3a3000" }); for (const y of [1.36, 1.74]) { const b = mm(geo("fjB", () => new THREE.TorusGeometry(0.47, 0.045, 8, 32)), ym, 0, y, 0); b.rotation.x = Math.PI / 2; b.scale.set(1.04, 0.76, 1); root.add(b); } root.add(mm(ell(0.5, 0.05, 0.4), M("#2a2420"), 0, 1.12, 0)); }
  if (o.belt) root.add(mm(ell(0.5, 0.05, 0.4), M("#1c1410"), 0, 1.1, 0));
}
function addHeadGear(o, hp) {
  if (o.topHat) { const hm = M(o.topHat, { roughness: 0.45 }); hp(geo("thB", () => new THREE.CylinderGeometry(1.12, 1.12, 0.06, 40)), hm, 0, 0.66, 0); hp(geo("thC", () => new THREE.CylinderGeometry(0.72, 0.68, 1.0, 40)), hm, 0, 1.18, 0); hp(geo("thR", () => new THREE.CylinderGeometry(0.69, 0.69, 0.16, 40)), M("#5a1a1a"), 0, 0.77, 0); }
  if (o.flatCap) { const cm = M(o.flatCap, { roughness: 0.9 }); const c = hp(ell(1.08, 0.5, 1.1, 36), cm, 0, 0.66, -0.1); c.rotation.x = -0.12; const b = hp(ell(0.6, 0.06, 0.4), cm, 0, 0.66, 0.78); b.rotation.x = 0.12; }
  if (o.beanie) { const bm = M(o.hatCol || "#ffd23a", { roughness: 0.9 }); const b = hp(geo("bnie", () => new THREE.SphereGeometry(1.08, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42)), bm, 0, 0.05, 0); b.rotation.x = -0.3; const f = hp(geo("bnieF", () => new THREE.TorusGeometry(0.93, 0.14, 12, 40)), bm, 0, 0.42, -0.1); f.rotation.x = Math.PI / 2 - 0.3; hp(ell(0.22, 0.22, 0.22), bm, 0, 1.1, -0.35); }
  if (o.officerCap) { const cm = M(o.capCol || "#141a2e", { roughness: 0.6 }); hp(geo("ocW", () => new THREE.CylinderGeometry(1.1, 0.95, 0.38, 40)), M("#f4f2ee", { roughness: 0.5 }), 0, 0.92, 0); hp(geo("ocB", () => new THREE.CylinderGeometry(0.95, 0.95, 0.24, 40)), cm, 0, 0.66, 0);
    const v = hp(ell(0.66, 0.06, 0.4), M("#0a0a0a", { roughness: 0.2 }), 0, 0.52, 0.84); v.rotation.x = 0.3; hp(ell(0.13, 0.09, 0.05), M("#d8c070", { metalness: 1, roughness: 0.3 }), 0, 0.72, 0.96); }
  if (o.fireHelmet) { const hm = M(o.fireHelmet, { metalness: 0.55, roughness: 0.35 }); hp(geo("fhD", () => new THREE.SphereGeometry(1.1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5)), hm, 0, 0.12, -0.02, -0.35);
    hp(geo("fhB", () => new THREE.CylinderGeometry(1.24, 1.32, 0.06, 40)), hm, 0, 0.16, -0.1, -0.35); hp(ell(0.12, 0.2, 1.0), M(o.crest || "#d8c070", { metalness: 0.7, roughness: 0.3 }), 0, 1.06, -0.38, -0.35); }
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
  if (hs === "short" || hs === "pigtails" || hs === "bun" || hs === "long" || hs === "curls") { if (!o.topHat && !o.officerCap && !o.beanie && !o.fireHelmet) { hairCap(); lumps(hs === "curls" ? 16 : 8, o.seed + 3); } else hairCap(1.03, 0.5, -0.9); }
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
  c.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ex === "shock" || ex === "fear" ? 0.29 : sm ? 0.27 : 0.24; b.rotation.z = ex === "fear" ? -s * 0.3 : ex === "squint" || ex === "angry" ? s * 0.4 : 0; if (ex === "angry") b.position.y = 0.2; });
  const open = ex === "angry" ? 1.6 : ex === "shock" ? 2.6 : ex === "laugh" ? 2.0 + Math.abs(Math.sin(t * 14)) * 1.2 : ex === "fear" ? 1.8 : 1;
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
// ZONE (Video 43): Prypjat 1986 bei Nacht + Kernkraftwerk Tschernobyl (Block 4) im Norden.
// Stadt um den Ursprung, Hauptstraße entlang x (z -5…5), Feuerwache Nordseite. Kraftwerk bei z = PZ.
// Innenräume bei y = -200: Kontrollraum (x 0), Krankenhaus Moskau (x 40), Treppenhaus (x 80).
// Modi: night (0) / day (1, Morgen + heute), heute = überwuchert, Sarkophag-Bogen.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.12;
const FOG_N = new THREE.Color("#0a0e1a"), FOG_D = new THREE.Color("#9aa4ac");
ZONE.fog = new THREE.FogExp2(FOG_N.clone(), 0.0016);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const PZ = -420, B4X = 32;   // Kraftwerk: Block-4-Mitte (x 32, z PZ)
// ---------- Himmel ----------
const GLSL_STARS = `
  float sh1(vec3 q){ return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453); }
  float starL(vec3 d, float sc, float th){ vec3 q=d*sc; vec3 c=floor(q); float h=sh1(c); if(h<th) return 0.; vec3 o=vec3(sh1(c+1.3),sh1(c+2.7),sh1(c+4.1))*0.6+0.2; float r=length(fract(q)-o); return smoothstep(0.24,0.,r)*(0.35+0.65*sh1(c+9.1)); }
  float stars(vec3 d){ return starL(d,150.,0.978)*1.7 + starL(d,290.,0.972)*0.9 + starL(d,470.,0.968)*0.5; }`;
const skyU = { day: { value: 0 }, fire: { value: 0 }, fogC: { value: FOG_N.clone() } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform float day, fire; uniform vec3 fogC; varying vec3 p; ${GLSL_STARS}
      void main(){ vec3 d=normalize(p); float y=clamp(d.y,0.,1.);
        vec3 n=mix(vec3(0.035,0.05,0.1), vec3(0.008,0.012,0.03), smoothstep(0.,0.55,y)); n+=vec3(0.95,0.97,1.)*stars(d)*smoothstep(0.,0.1,d.y);
        vec3 dd=normalize(vec3(d.x,0.,d.z)+1e-4); float k=pow(max(dot(dd, vec3(0.,0.,-1.)),0.),3.); n+=vec3(1.,0.38,0.12)*fire*k*exp(-y*7.)*0.55;
        vec3 dy=mix(vec3(0.72,0.75,0.78), vec3(0.48,0.55,0.64), smoothstep(0.,0.7,y));
        vec3 col=mix(n, dy, day); col=mix(fogC, col, smoothstep(-0.02,0.06,d.y)); gl_FragColor=vec4(col,1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#5a6a96", "#0a0c10", 0.5); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#9fb0e0", 0.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 300 }); sun.shadow.bias = -0.0005; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x - 40, y + 70, z + 30); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#b8c4e8", 0, 14, 1.3); ZONE.add(camFill);
const fireL = new THREE.PointLight("#ff7a30", 0, 600, 1.0); fireL.position.set(B4X, 75, PZ + 12); ZONE.add(fireL);
const fireL2 = new THREE.PointLight("#ff8a40", 0, 60, 1.2); fireL2.position.set(B4X, 36, PZ + 40); ZONE.add(fireL2);
// ---------- Helfer ----------
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 24; } c.fillStyle = fg; c.fillText(text, W2 / 2, H2 / 2 + 6); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.neon ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!o.transparent, color: new THREE.Color(1.3, 1.3, 1.3) }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !!o.transparent })); }
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
const concTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#8e9196"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 600; i++) { c.fillStyle = r() > 0.5 ? "#878a8f" : "#979a9f"; c.fillRect(r() * w, r() * h, 3, 3); } c.fillStyle = "#7c7f84"; c.fillRect(0, 126, w, 3); c.fillRect(126, 0, 3, h); }, [40, 40]);
// ---------- Boden + Straßen ----------
const grassTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#4f7a3a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#476f33" : "#5a8642"; c.fillRect(r() * w, r() * h, 3, 3); } }, [300, 300]);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; p.receiveShadow = true; ZONE.add(p); }
const roadTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3e4148"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 1400; i++) { c.fillStyle = r() > 0.5 ? "#373a40" : "#464950"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#d8d4c8"; c.fillRect(0, 124, 120, 8); }, [40, 1]);
function road(x, z, w, d, rot = 0) { const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set((rot ? d : w) / 10, 1); const p = new THREE.Mesh(new THREE.PlaneGeometry(rot ? d : w, rot ? w : d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); p.rotation.x = -Math.PI / 2; if (rot) p.rotation.z = Math.PI / 2; p.position.set(x, 0.01, z); p.receiveShadow = true; ZONE.add(p); }
road(0, 0, 400, 10);                    // Hauptstraße (entlang x)
road(-6, -170, 8, 320, 1);              // Straße zum Kraftwerk (entlang z)
{ const sw = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.9 }); for (const z of [-7, 7]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(400, 4), sw); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.015, z); p.receiveShadow = true; ZONE.add(p); }
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), sw); ap.rotation.x = -Math.PI / 2; ap.position.set(-6, 0.02, -9); ZONE.add(ap);
  const pa = new THREE.Mesh(new THREE.PlaneGeometry(260, 120), sw); pa.rotation.x = -Math.PI / 2; pa.position.set(0, 0.02, PZ + 110); ZONE.add(pa); }
// ---------- Plattenbauten ----------
const facTex = canvasTex(512, 1152, (c, w, h) => { c.fillStyle = "#cfc8b8"; c.fillRect(0, 0, w, h); const cw = w / 4, rh = h / 9; c.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < 9; y++) c.fillRect(0, y * rh, w, 3); for (let x = 0; x < 4; x++) c.fillRect(x * cw, 0, 3, h);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) { const wx = x * cw + cw * 0.18, wy = y * rh + rh * 0.22; c.fillStyle = "#f2efe6"; c.fillRect(wx - 5, wy - 5, cw * 0.64 + 10, rh * 0.5 + 10); c.fillStyle = "#1c2430"; c.fillRect(wx, wy, cw * 0.64, rh * 0.5); c.fillStyle = "#e8e4da"; c.fillRect(wx + cw * 0.31, wy, 4, rh * 0.5);
    if (x % 2 === 1) { c.fillStyle = "#b8b0a0"; c.fillRect(x * cw + 6, y * rh + rh * 0.78, cw - 12, rh * 0.18); } } });
const facEm = (seed, lit) => canvasTex(256, 576, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); const r = mulberry32(seed); const cw = w / 4, rh = h / 9;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) if (r() < lit) { c.fillStyle = `hsl(${30 + r() * 14},85%,${45 + r() * 18}%)`; c.fillRect(x * cw + cw * 0.18, y * rh + rh * 0.22, cw * 0.64, rh * 0.5); } });
const FACEM = [facEm(11, 0.16), facEm(12, 0.1), facEm(13, 0.2)];
const FACMATS = [];
function panelBlock(x0, x1, z0, z1, floors, front, seed) {
  const w = x1 - x0, d = z1 - z0, h = floors * 3; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); ZONE.add(g);
  const mk = (len) => { const t = facTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 12, floors / 9); const e = FACEM[seed % 3].clone(); e.needsUpdate = true; e.wrapS = e.wrapT = THREE.RepeatWrapping; e.repeat.set(len / 12, floors / 9); e.offset.set(seed * 0.37, 0);
    const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 1, roughness: 0.85 }); FACMATS.push(m); return m; };
  const fw = mk(w), fd = mk(d); const sm = M("#bdb6a6", { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [fd, fd, M("#6a6660", { roughness: 0.9 }), sm, fw, fw]); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  plain(w + 0.4, 0.5, d + 0.4, M("#8a847a"), 0, h + 0.25, 0, g); return g; }
// Nordseite (Front +z), Südseite (Front -z), dahinter höhere Türme
panelBlock(-60, -22, -30, -18, 9, 1, 1); panelBlock(10, 46, -30, -18, 9, 1, 2); panelBlock(60, 100, -30, -18, 9, 1, 3);
panelBlock(-50, -14, 16, 28, 9, -1, 4); panelBlock(-4, 30, 16, 28, 9, -1, 5); panelBlock(40, 76, 16, 28, 9, -1, 6); panelBlock(-96, -62, 16, 28, 9, -1, 7);
panelBlock(-48, -34, -66, -52, 16, 1, 8); panelBlock(-90, -76, -40, -26, 16, 1, 9); panelBlock(84, 98, -70, -56, 16, 1, 10); panelBlock(-20, -6, 44, 58, 16, 1, 11); panelBlock(30, 44, 46, 60, 16, 1, 12); panelBlock(-110, -70, -100, -88, 9, 1, 13); panelBlock(100, 140, 40, 52, 9, 1, 14);
// Schriftzug auf dem Dach
const PRYSIGN = signMesh("PRYPJAT · 1970", 30, 4.6, "rgba(0,0,0,0)", "#ff4a3a", 150, { neon: true, transparent: true, glow: "#ff2a1a" }); PRYSIGN.position.set(28, 30.6, -21); ZONE.add(PRYSIGN);
{ const fm = M("#3a3a3a", { metalness: 0.6 }); for (const x of [16, 28, 40]) plain(0.15, 3, 0.15, fm, x, 28.8, -21.2); }
// Laternen
const LAMPS = []; const lampM = M("#2c3038", { roughness: 0.6 });
for (let x = -90; x <= 90; x += 20) for (const z of [-6.2, 6.2]) { const p = cyl(0.08, 0.1, 6, lampM, 8); p.position.set(x + (z > 0 ? 10 : 0), 3, z); ZONE.add(p); const arm = box(1.2, 0.1, 0.1, lampM); arm.position.set(x + (z > 0 ? 10 : 0), 6, z - Math.sign(z) * 0.5); arm.rotation.y = Math.PI / 2; ZONE.add(arm);
  const gl = glow("#ffb050", 3.2, 0.85); gl.position.set(x + (z > 0 ? 10 : 0), 5.9, z - Math.sign(z) * 1.0); ZONE.add(gl); LAMPS.push(gl); }
for (let z = -30; z > -320; z -= 32) { const p = cyl(0.08, 0.1, 6, lampM, 8); p.position.set(-1.2, 3, z); ZONE.add(p); const gl = glow("#ffb050", 3.2, 0.85); gl.position.set(-2, 5.9, z); ZONE.add(gl); LAMPS.push(gl); }
// Bäume (instanziert)
const TREES = instancer(ZONE); { const r = mulberry32(77); const put = (x, z, s) => { TREES.add("t", new THREE.CylinderGeometry(0.2, 0.28, 3, 8), M("#4a3626"), V(x, 1.5 * s, z), null, V(s, s, s)); for (let k = 0; k < 3; k++) TREES.add("l", new THREE.IcosahedronGeometry(1, 1), M("#2f5a2c", { roughness: 0.9, flatShading: true }), V(x + (r() - 0.5) * 1.4 * s, (3.4 + r() * 1.2) * s, z + (r() - 0.5) * 1.4 * s), null, V(1.5 * s, 1.3 * s, 1.5 * s)); };
  for (let x = -100; x <= 100; x += 9) { const xx = x + r() * 3; if (xx < -24 || xx > 14) put(xx, -10.5, 0.9 + r() * 0.3); put(x + r() * 3, 10.5, 0.9 + r() * 0.3); }
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 700, z = -60 - r() * 300; if (Math.abs(x + 6) < 12 || (z < PZ + 140 && Math.abs(x) < 150)) continue; put(x, z, 1 + r() * 0.8); }
  for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 500, z = 30 + r() * 200; if (Math.abs(x) < 110 && z < 70) continue; put(x, z, 1 + r() * 0.6); } }
const TREEI = TREES.flush(); Object.values(TREEI).forEach((m) => { m.castShadow = true; });
// Überwucherung (nur „heute“): Büsche + junge Bäume auf Straßen
const OVER = instancer(ZONE); { const r = mulberry32(91); for (let i = 0; i < 170; i++) { const x = (r() - 0.5) * 190, z = (r() - 0.5) * 22; const s = 0.6 + r() * 1.4; if (x > -24 && x < 2 && z > -1 && z < 8) continue; OVER.add("b", new THREE.IcosahedronGeometry(1, 1), M("#3f6a2c", { roughness: 0.95, flatShading: true }), V(x, s * 0.6, z), null, V(s * 1.3, s, s * 1.3)); }
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 180, z = (r() - 0.5) * 14; const s = 0.7 + r() * 0.6; if (x > -24 && x < 2 && z > -1 && z < 8) continue; OVER.add("t", new THREE.CylinderGeometry(0.12, 0.18, 3, 6), M("#4a3626"), V(x, 1.5 * s, z), null, V(s, s, s)); OVER.add("b", null, null, V(x, 3.6 * s, z), null, V(1.6 * s, 1.4 * s, 1.6 * s)); } }
const OVERI = OVER.flush();
// ---------- Feuerwache ----------
const WACHE = V(-6, 0, -12);   // Mitte der Front (Front zeigt nach +z)
const FSM = M("#d8cdb8", { roughness: 0.85 }), FSR = M("#7a2a24", { roughness: 0.7 });
{ const x0 = WACHE.x - 10, x1 = WACHE.x + 10, zb = WACHE.z - 12, h = 7.5;
  plain(20, h, 0.4, FSM, WACHE.x, h / 2, zb); plain(0.4, h, 12, FSM, x0, h / 2, WACHE.z - 6); plain(0.4, h, 12, FSM, x1, h / 2, WACHE.z - 6); plain(20.6, 0.5, 12.6, M("#6a6660"), WACHE.x, h + 0.25, WACHE.z - 6);
  // Front mit drei Toren (je 4.4 breit, 4.6 hoch)
  for (const x of [-10, -3.2, 3.2, 10]) plain(x === -10 || x === 10 ? 1.6 : 2.0, h, 0.4, FSM, WACHE.x + x + (x === -10 ? 0.6 : x === 10 ? -0.6 : 0), h / 2, WACHE.z);
  plain(20, h - 4.6, 0.4, FSM, WACHE.x, 4.6 + (h - 4.6) / 2, WACHE.z);
  const s = signMesh("FEUERWACHE", 12, 1.5, "#b2221c", "#ffffff", 120); s.position.set(WACHE.x, 6.0, WACHE.z + 0.22); ZONE.add(s);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(19.6, 11.6), M("#9a958c", { roughness: 0.9 })); f.rotation.x = -Math.PI / 2; f.position.set(WACHE.x, 0.03, WACHE.z - 6); ZONE.add(f);
  // Schlauchturm mit Uhr
  plain(4, 16, 4, FSM, x0 + 2.2, 8, zb + 2.2); plain(4.6, 0.6, 4.6, FSR, x0 + 2.2, 16.3, zb + 2.2); }
const CLOCK = new THREE.Group(); { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f4f0e0"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = "#222"; c.stroke(); c.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 10, 10, 20); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff2d0", emissiveIntensity: 0.6, emissiveMap: t })); CLOCK.add(f);
  const hm = M("#111"); const hh = box(0.12, 0.7, 0.04, hm); hh.geometry.translate(0, 0.3, 0); hh.position.z = 0.03; const mh = box(0.08, 1.05, 0.04, hm); mh.geometry.translate(0, 0.45, 0); mh.position.z = 0.05; CLOCK.add(hh, mh); CLOCK.userData = { hh, mh };
  CLOCK.position.set(WACHE.x - 7.8, 13, WACHE.z - 7.78); ZONE.add(CLOCK); }
const GLAMP = new THREE.Group(); { const b = cyl(0.25, 0.3, 0.4, NEON("#ff2020", 2.5), 16); GLAMP.add(b); const g = glow("#ff2a2a", 3.5, 0.9); GLAMP.add(g); GLAMP.userData.g = g; GLAMP.position.set(WACHE.x, 4.95, WACHE.z + 0.35); ZONE.add(GLAMP); }
const garL = new THREE.PointLight("#ffe0b0", 0, 18, 1.3); garL.position.set(WACHE.x, 5.5, WACHE.z - 5); ZONE.add(garL);
const apronL = new THREE.PointLight("#ffc890", 9, 22, 1.4); apronL.position.set(WACHE.x - 4, 6.5, WACHE.z + 3.5); ZONE.add(apronL);
const BENCH = V(WACHE.x + 12.5, 0, WACHE.z + 1.5); { const wm = M("#6a4a2a"); plain(2.2, 0.1, 0.5, wm, BENCH.x, 0.5, BENCH.z); plain(2.2, 0.5, 0.08, wm, BENCH.x, 0.85, BENCH.z - 0.25); for (const s of [-0.9, 0.9]) plain(0.1, 0.5, 0.5, M("#333"), BENCH.x + s, 0.25, BENCH.z); }
// ---------- Löschfahrzeug ----------
function makeTruck() { const g = new THREE.Group(); const red = M("#c41e1e", { roughness: 0.45, metalness: 0.2 }), wh = M("#f4f2ee"), dk = M("#1a1c20", { roughness: 0.4 });
  const cab = box(2.5, 2.2, 2.0, red, 0.15); cab.position.set(0, 1.75, 2.8); g.add(cab); const ws = box(2.3, 0.9, 0.05, M("#20303c", { roughness: 0.1, metalness: 0.4 })); ws.position.set(0, 2.2, 3.81); g.add(ws);
  for (const s of [-1, 1]) { const sw = box(0.05, 0.8, 1.2, M("#20303c", { roughness: 0.1, metalness: 0.4 })); sw.position.set(s * 1.26, 2.2, 2.8); g.add(sw); }
  const body = box(2.6, 2.4, 5.4, red, 0.12); body.position.set(0, 1.85, -1.1); g.add(body); const st = box(2.64, 0.18, 5.44, wh); st.position.set(0, 1.3, -1.1); g.add(st);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const d = box(0.04, 1.3, 1.5, M("#a8181a")); d.position.set(s * 1.31, 2.2, -2.9 + i * 1.75); g.add(d); }
  const bump = box(2.6, 0.35, 0.3, M("#c8ccd0", { metalness: 0.8, roughness: 0.3 })); bump.position.set(0, 0.7, 3.85); g.add(bump);
  const lm = M("#c8ccd0", { metalness: 0.8, roughness: 0.3 }); for (const s of [-0.7, 0.7]) { const r = box(0.08, 0.08, 6.2, lm); r.position.set(s, 3.2, -0.6); g.add(r); } for (let i = 0; i < 13; i++) { const r = box(1.4, 0.05, 0.05, lm); r.position.set(0, 3.2, -3.6 + i * 0.5); g.add(r); }
  const tm = M("#141414", { roughness: 0.8 }); for (const z of [2.6, -1.2, -2.8]) for (const s of [-1, 1]) { const w = cyl(0.55, 0.55, 0.4, tm, 18); w.rotation.z = Math.PI / 2; w.position.set(s * 1.15, 0.55, z); g.add(w); }
  const beac = [-0.6, 0.6].map((x) => { const b = box(0.35, 0.25, 0.35, NEON("#2a6bff", 2.6), 0.05); b.position.set(x, 2.98, 2.8); g.add(b); const gl = glow("#3a7bff", 3.4, 0.9); gl.position.set(x, 3.1, 2.8); g.add(gl); return gl; });
  for (const s of [-0.85, 0.85]) { const h = glow("#fff2d0", 1.6, 0.9); h.position.set(s, 1.15, 3.9); g.add(h); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return { g, beac }; }
const TRUCK = makeTruck(), TRUCK2 = makeTruck();
// ---------- Kraftwerk ----------
const PLM = M("#c4c6c2", { roughness: 0.85 }), PLD = M("#9a9c98", { roughness: 0.9 });
const hallTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#d6dad6"; c.fillRect(0, 0, w, h); c.fillStyle = "#3d6fa8"; c.fillRect(0, 20, w, 16); c.fillStyle = "#2a3440"; for (let x = 8; x < w; x += 32) c.fillRect(x, 56, 22, 40); c.fillStyle = "rgba(0,0,0,.1)"; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 3, h); }, [8, 1]);
{ const hm = new THREE.MeshStandardMaterial({ map: hallTex, roughness: 0.85 }); const b = new THREE.Mesh(new THREE.BoxGeometry(220, 30, 40), [PLM, PLM, M("#7c7e7a", { roughness: 0.95 }), PLM, hm, hm]); b.position.set(0, 15, PZ + 50); b.castShadow = b.receiveShadow = true; ZONE.add(b); }
plain(55, 72, 60, PLM, -32, 36, PZ);         // Block 3
plain(10, 62, 40, PLD, 0, 31, PZ);           // Zwischenbau
const B4LOW = plain(55, 45, 60, PLM, B4X, 22.5, PZ);
const B4TOP = plain(55, 27, 60, PLM, B4X, 58.5, PZ);
{ const s = signMesh("BLOCK 4", 30, 8, "#e8e6e0", "#b2221c", 190); s.position.set(B4X, 60, PZ + 30.05); B4TOP.add(s); s.position.sub(B4TOP.position); }
{ const s = signMesh("BLOCK 3", 30, 8, "#e8e6e0", "#2a3a5a", 190); s.position.set(-32, 60, PZ + 30.05); ZONE.add(s); }
const CHIM = new THREE.Group(); { const t = canvasTex(64, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f2ee" : "#c8261e"; c.fillRect(0, i * 32, w, 32); } }); const ch = cyl(3.6, 5, 90, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 24); ch.position.y = 45; CHIM.add(ch);
  const lm = M("#5a5c60", { metalness: 0.6 }); for (const y of [20, 45, 70]) { const r = mesh(new THREE.TorusGeometry(5.2 - y * 0.012, 0.25, 6, 24), lm); r.rotation.x = Math.PI / 2; r.position.y = y; CHIM.add(r); }
  CHIM.userData.av = [88, 60].map((y) => { const g = glow("#ff2020", 4, 0.9); g.position.set(0, y, 4.6); CHIM.add(g); return g; }); CHIM.position.set(0, 62, PZ); ZONE.add(CHIM); }
// Kraftwerkslichter
const PLLIGHTS = []; for (let x = -105; x <= 105; x += 10) { const g = glow("#ffe8c0", 2.6, 0.8); g.position.set(x, 30.8, PZ + 70.5); ZONE.add(g); PLLIGHTS.push(g); }
for (let x = -50; x <= 60; x += 14) { const g = glow("#ffe8c0", 2.2, 0.7); g.position.set(x, 4, PZ + 70.6); ZONE.add(g); PLLIGHTS.push(g); }
// Ruine von Block 4 (nach der Explosion)
const RUIN = new THREE.Group(); ZONE.add(RUIN); { const r = mulberry32(44); const rm = M("#8a8c88", { roughness: 0.95 }); const add = (x, z, w, d) => { const h = 3 + r() * 20; const b = box(w, h, d, rm); b.position.set(x, 45 + h / 2, z); b.rotation.set((r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12); b.castShadow = true; RUIN.add(b); };
  for (let i = 0; i < 12; i++) { const x = B4X - 25 + i * 4.6; if (r() > 0.25) add(x, PZ + 28.5, 4.2, 2.5); if (r() > 0.3) add(x, PZ - 28.5, 4.2, 2.5); }
  for (let i = 0; i < 12; i++) { const z = PZ - 25 + i * 4.6; if (r() > 0.2) add(B4X - 26, z, 2.5, 4.2); if (r() > 0.4) add(B4X + 26, z, 2.5, 4.2); }
  const core = new THREE.Mesh(new THREE.PlaneGeometry(48, 54), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff6a20").multiplyScalar(1.6), toneMapped: false })); core.rotation.x = -Math.PI / 2; core.position.set(B4X, 44, PZ); RUIN.add(core);
  for (let i = 0; i < 30; i++) { const b = box(1 + r() * 3, 0.6 + r() * 1.5, 1 + r() * 3, M("#3a3634", { roughness: 1 })); b.position.set(B4X + (r() - 0.5) * 40, 45 + r() * 0.8, PZ + (r() - 0.5) * 44); b.rotation.set(r(), r(), r()); RUIN.add(b); } }
// Deckel „Elena“ (1000 t)
const LID = new THREE.Group(); { const m = M("#8a8580", { metalness: 0.5, roughness: 0.5 }); const d = cyl(7, 7, 2.2, m, 40); LID.add(d); const tm = M("#5a5450", { metalness: 0.6 }); for (let i = 0; i < 60; i++) { const a = i * 2.4, rr = Math.sqrt(i / 60) * 6.2; const p = cyl(0.25, 0.25, 1.2, tm, 6); p.position.set(Math.cos(a) * rr, 1.6, Math.sin(a) * rr); LID.add(p); } LID.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(LID); }
// Feuer, Trümmer, Rauch, blauer Strahl
const FLAMES = []; { const r = mulberry32(55); const spots = [];
  for (let i = 0; i < 14; i++) spots.push([B4X + (r() - 0.5) * 44, 46 + r() * 4, PZ + (r() - 0.5) * 50, 10 + r() * 10]);
  for (let i = 0; i < 16; i++) spots.push([B4X - 22 + r() * 50, 31, PZ + 33 + r() * 32, 1.6 + r() * 2]);
  for (let i = 0; i < 6; i++) spots.push([-32 + (r() - 0.5) * 40, 73, PZ + (r() - 0.5) * 40, 6 + r() * 5]);
  for (const [x, y, z, s] of spots) { const a = glow("#ff7a20", s, 0.95), b = glow("#ffd060", s * 0.5, 0.9); a.position.set(x, y + s * 0.25, z); b.position.set(x, y + s * 0.15, z); ZONE.add(a, b); FLAMES.push({ a, b, s, y, ph: r() * 9 }); } }
const DEBRIS = []; { const r = mulberry32(66); const dm = M("#2a2826", { roughness: 1 }); for (let i = 0; i < 70; i++) { const b = box(0.6 + r() * 2.6, 0.5 + r() * 1.6, 0.6 + r() * 2.2, dm); ZONE.add(b); const a = r() * Math.PI * 2, sp = 10 + r() * 34; DEBRIS.push({ b, v: V(Math.cos(a) * sp, 30 + r() * 60, Math.sin(a) * sp * 0.8 + 6), rs: (r() - 0.5) * 8, d: r() * 0.5 }); } }
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const SMOKE = []; for (let i = 0; i < 70; i++) { const m = new THREE.SpriteMaterial({ map: smokeTex, color: "#4a4440", transparent: true, opacity: 0.6, depthWrite: false }); const s = new THREE.Sprite(m); s.material.rotation = i; ZONE.add(s); SMOKE.push(s); }
const BALLS = [0, 1].map(() => { const g = glow("#ffa040", 10, 1); ZONE.add(g); return g; });
const BEAM = new THREE.Group(); { const mk = (r0, r1, op, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 520, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.position.y = 260; BEAM.add(m); return m; };
  mk(5, 16, 0.18, new THREE.Color(0.35, 0.6, 1.6)); mk(2.2, 6, 0.32, new THREE.Color(0.6, 0.85, 1.8)); const g = glow("#7ab8ff", 40, 0.8); g.position.y = 6; BEAM.add(g); BEAM.position.set(B4X, 44, PZ); ZONE.add(BEAM); }
// Graphitbrocken + Schutt auf dem Turbinenhallen-Dach (y 30)
const ROOFY = 30.02;
const GRAPH = []; { const r = mulberry32(33); const gm = M("#1a1a1d", { roughness: 0.8, metalness: 0.2 }); for (let i = 0; i < 44; i++) { const s = 0.3 + r() * 0.9; const b = box(s * 1.2, s * 0.7, s, gm, 0.04); b.position.set(B4X - 24 + r() * 52, ROOFY + s * 0.35, PZ + 33 + r() * 30); b.rotation.set(0, r() * 3, (r() - 0.5) * 0.4); b.castShadow = true; ZONE.add(b); GRAPH.push(b); } }
const CHUNK = box(0.42, 0.26, 0.34, M("#1a1a1d", { roughness: 0.75, metalness: 0.25 }), 0.03); ZONE.add(CHUNK);
// Wasserstrahl
const SPRAY = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: "#d8ecff", roughness: 0.1, emissive: "#3a5a7a", transparent: true, opacity: 0.8 }), 120); SPRAY.frustumCulled = false; ZONE.add(SPRAY);
// Dosimeter
const DOSI = new THREE.Group(); { const t = canvasTex(256, 200, (c, w, h) => { c.fillStyle = "#f2ecd8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#222"; c.lineWidth = 4; c.beginPath(); c.arc(128, 170, 120, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.fillStyle = "#222"; c.font = "700 26px 'Lilita One'"; c.textAlign = "center";
    [["0", 1.17], ["1", 1.33], ["2", 1.5], ["3", 1.67], ["3,6", 1.83]].forEach(([s, a]) => c.fillText(s, 128 + Math.cos(a * Math.PI) * 96, 176 + Math.sin(a * Math.PI) * 96)); c.fillStyle = "#c0261e"; c.fillRect(196, 40, 40, 14); c.fillStyle = "#222"; c.font = "700 30px 'Lilita One'"; c.fillText("R/h", 128, 150); });
  const b = box(0.62, 0.42, 0.22, M("#3a4a3a", { roughness: 0.6 }), 0.04); DOSI.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.39), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.08 })); f.position.z = 0.112; DOSI.add(f);
  const n = box(0.012, 0.2, 0.01, M("#c0261e")); n.geometry.translate(0, 0.1, 0); n.position.set(0, -0.13, 0.12); DOSI.add(n); DOSI.userData.n = n; ZONE.add(DOSI); }
// Schlauch-Leitungen auf dem Dach
const HOSES = []; { const hm = M("#c8b48a", { roughness: 0.8 }); for (const [a, b] of [[V(B4X - 6, ROOFY, PZ + 70), V(B4X - 3.4, ROOFY + 0.9, PZ + 48.4)], [V(B4X + 8, ROOFY, PZ + 70), V(B4X + 6.2, ROOFY + 0.9, PZ + 46.6)]]) {
  const c = new THREE.CatmullRomCurve3([a, V(a.x, ROOFY + 0.08, a.z - 6), V(b.x + 0.5, ROOFY + 0.08, b.z + 3), V(b.x, ROOFY + 0.08, b.z + 1.2), b]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.07, 6), hm); ZONE.add(m); HOSES.push(m); } }
// Sarkophag-Bogen (heute)
const ARCH = new THREE.Group(); { const t = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#c8ccd0"; c.fillRect(0, 0, w, h); c.fillStyle = "#9aa0a6"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 4, h); for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 3); }, [6, 1]);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(56, 56, 70, 48, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: t, metalness: 0.55, roughness: 0.4, side: THREE.DoubleSide })); m.rotation.z = Math.PI / 2; ARCH.add(m);
  const em = M("#aab0b6", { metalness: 0.5, roughness: 0.5 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(56, 48, 0, Math.PI), em); e.rotation.y = s * Math.PI / 2; e.position.x = s * 35; ARCH.add(e); }
  ARCH.position.set(B4X + 2, 0, PZ - 2); ZONE.add(ARCH); }
// ---------- Riesenrad ----------
const FW = V(52, 15.5, -58);
const WHEEL = new THREE.Group(); const WHEELM = M("#f2c21a", { roughness: 0.5, metalness: 0.3 }); { const R = 13; const ring = mesh(new THREE.TorusGeometry(R, 0.3, 8, 64), WHEELM); WHEEL.add(ring); const ring2 = ring.clone(); ring2.position.z = -1.4; WHEEL.add(ring2);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const sp = box(0.14, R, 0.14, WHEELM); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, -0.7); sp.rotation.z = a - Math.PI / 2; WHEEL.add(sp); }
  const hub = cyl(0.9, 0.9, 2, M("#c41e1e"), 20); hub.rotation.x = Math.PI / 2; hub.position.z = -0.7; WHEEL.add(hub);
  const GCOL = ["#f2c21a", "#c41e1e", "#2e86c1", "#f2c21a"]; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.1; const g = box(1.7, 1.5, 1.5, M(GCOL[i % 4], { roughness: 0.6 }), 0.2); g.position.set(Math.cos(a) * R, Math.sin(a) * R - 1.1, -0.7); WHEEL.add(g); const roof = box(1.9, 0.15, 1.7, M("#f4f2ee")); roof.position.set(Math.cos(a) * R, Math.sin(a) * R - 0.25, -0.7); WHEEL.add(roof); }
  WHEEL.position.copy(FW); ZONE.add(WHEEL); const lm = M("#d8d0c0", { roughness: 0.6 }); for (const z of [1.2, -2.6]) for (const s of [-1, 1]) { const l = box(0.5, 17.5, 0.5, lm); l.position.set(FW.x + s * 3.8, 7.6, FW.z + z * 0.6); l.rotation.z = s * 0.24; ZONE.add(l); }
  const base = box(10, 0.6, 6, M("#8a8478")); base.position.set(FW.x, 0.3, FW.z - 0.7); ZONE.add(base); WHEEL.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
// ---------- Busse ----------
function makeBus() { const g = new THREE.Group(); const y = M("#f0a828", { roughness: 0.5, metalness: 0.15 }); const b = box(2.5, 2.7, 11, y, 0.25); b.position.y = 1.75; g.add(b); const st = box(2.54, 0.3, 11.04, M("#f4f2ee")); st.position.y = 1.15; g.add(st);
  const gm = M("#26343e", { roughness: 0.1, metalness: 0.4 }); for (const s of [-1, 1]) { const w = box(0.05, 0.9, 9.6, gm); w.position.set(s * 1.26, 2.35, -0.3); g.add(w); } const f = box(2.2, 1.2, 0.05, gm); f.position.set(0, 2.2, 5.51); g.add(f);
  const tm = M("#141414"); for (const z of [3.6, -3.4]) for (const s of [-1, 1]) { const w = cyl(0.5, 0.5, 0.35, tm, 16); w.rotation.z = Math.PI / 2; w.position.set(s * 1.15, 0.5, z); g.add(w); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const BUSES = Array.from({ length: 9 }, () => makeBus());
// Teddy + Koffer
const TEDDY = new THREE.Group(); { const m = M("#a8743a", { roughness: 0.95 }); const b = sph(0.2, m); b.scale.set(1, 1.15, 0.9); b.position.y = 0.2; TEDDY.add(b); const h = sph(0.15, m); h.position.y = 0.48; TEDDY.add(h); for (const s of [-1, 1]) { const e = sph(0.06, m); e.position.set(s * 0.11, 0.6, 0); TEDDY.add(e); const a = sph(0.07, m); a.scale.set(1, 1.6, 1); a.position.set(s * 0.2, 0.25, 0.04); TEDDY.add(a); }
  const sn = sph(0.06, M("#e8d0a8")); sn.position.set(0, 0.45, 0.13); TEDDY.add(sn); for (const s of [-1, 1]) { const ey = sph(0.022, M("#111")); ey.position.set(s * 0.05, 0.52, 0.13); TEDDY.add(ey); } ZONE.add(TEDDY); }
const SUITC = box(0.6, 0.45, 0.2, M("#5a3a24", { roughness: 0.6 }), 0.04); ZONE.add(SUITC);
// ---------- Innenräume (y = -200) ----------
const UGY = -200;
function room(gx, w, d, h, floorM, wallM, li = 22, col = "#fff2dc") { const g = new THREE.Group(); g.position.set(gx, UGY, 0); ZONE.add(g); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorM); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
  const mk = (W, H, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallM); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); return p; };
  mk(w, h, 0, h / 2, -d / 2, 0); mk(d, h, -w / 2, h / 2, 0, Math.PI / 2); mk(d, h, w / 2, h / 2, 0, -Math.PI / 2); mk(w, h, 0, h / 2, d / 2, Math.PI); const c = mk(w, d, 0, h, 0, 0); c.rotation.x = Math.PI / 2;
  const L = new THREE.PointLight(col, li, 26, 1.2); L.position.set(0, h - 0.4, 0.5); g.add(L); g.userData.L = L; return g; }
// Kontrollraum
const CTRL = room(0, 16, 12, 4.6, M("#7a7466", { roughness: 0.6 }), M("#c8cbbe", { roughness: 0.9, side: THREE.DoubleSide }), 16, "#f4f8ff");
const panelTex = canvasTex(1024, 300, (c, w, h) => { c.fillStyle = "#9fa89a"; c.fillRect(0, 0, w, h); const r = mulberry32(5); c.fillStyle = "#7e877a"; for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 4, h);
  for (let y = 18; y < h - 20; y += 22) for (let x = 14; x < w - 10; x += 22) { if (x > 400 && x < 620 && y > 30 && y < 270) continue; const k = r(); c.fillStyle = k < 0.55 ? "#e8e4d0" : k < 0.75 ? "#5ad06a" : k < 0.88 ? "#f0d040" : "#e0402a"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
  c.fillStyle = "#2a2e28"; c.fillRect(400, 30, 220, 240); for (let y = 0; y < 11; y++) for (let x = 0; x < 10; x++) { c.fillStyle = r() > 0.15 ? "#c8c8b8" : "#e0402a"; c.fillRect(412 + x * 20.5, 42 + y * 20.5, 14, 14); } });
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 4.2), new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.6, emissive: "#ffffff", emissiveMap: panelTex, emissiveIntensity: 0.18 })); p.position.set(0, 2.2, -5.95); CTRL.add(p);
  const deskTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#8a9384"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let x = 12; x < w; x += 18) for (let y = 14; y < h; y += 26) { c.fillStyle = r() > 0.8 ? "#e0402a" : r() > 0.5 ? "#2a2a2a" : "#e8e4d0"; c.fillRect(x, y, 10, 12); } });
  const dm = new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.6 }); for (const x of [-4.2, 0, 4.2]) { const d = box(4, 1.0, 1.1, M("#7e877a"), 0.05); d.position.set(x, 0.5, -3.2); CTRL.add(d); const top = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.9), dm); top.rotation.x = -1.05; top.position.set(x, 1.12, -3.25); CTRL.add(top); } }
const GAUGE = new THREE.Group(); { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f2ecd8"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 22; c.strokeStyle = "#e0402a"; c.beginPath(); c.arc(128, 128, 100, -0.35, 0.75); c.stroke(); c.strokeStyle = "#2a2a2a"; c.lineWidth = 4; c.beginPath(); c.arc(128, 128, 112, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
    c.fillStyle = "#222"; c.font = "700 30px 'Lilita One'"; c.textAlign = "center"; c.fillText("LEISTUNG", 128, 190); for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i * Math.PI * 0.15; c.fillRect(128 + Math.cos(a) * 104 - 3, 128 + Math.sin(a) * 104 - 3, 6, 6); } });
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25 })); GAUGE.add(f); const rim = mesh(new THREE.TorusGeometry(0.76, 0.05, 8, 40), M("#2a2a2a", { metalness: 0.6 })); GAUGE.add(rim);
  const n = box(0.035, 0.62, 0.02, M("#c0261e")); n.geometry.translate(0, 0.28, 0); n.position.z = 0.02; GAUGE.add(n); GAUGE.userData.n = n; GAUGE.position.set(4.6, UGY + 3.05, -5.9); GAUGE.position.x += 0; ZONE.add(GAUGE); }
const LEVER = new THREE.Group(); { const pl = box(0.9, 0.6, 0.06, M("#9a9888"), 0.02); LEVER.add(pl); const s1 = signMesh("NOTKÜHLUNG", 0.86, 0.16, "#9a9888", "#111", 70); s1.position.set(0, 0.2, 0.035); LEVER.add(s1);
  const lab = signMesh("EIN       AUS", 0.86, 0.12, "#9a9888", "#222", 60); lab.position.set(0, -0.22, 0.035); LEVER.add(lab);
  const arm = new THREE.Group(); arm.position.set(0, -0.04, 0.05); const st = cyl(0.025, 0.025, 0.26, M("#c8ccd0", { metalness: 0.8 }), 8); st.position.y = 0.13; arm.add(st); const kb = sph(0.055, M("#c0261e", { roughness: 0.3 })); kb.position.y = 0.27; arm.add(kb); LEVER.add(arm); LEVER.userData.arm = arm;
  const lp = sph(0.05, NEON("#40ff60", 2)); lp.position.set(0.34, 0.02, 0.05); LEVER.add(lp); LEVER.userData.lp = lp; LEVER.position.set(0.6, UGY + 1.155, -3.23); LEVER.rotation.x = -1.05; ZONE.add(LEVER); }
const ALARM = new THREE.Group(); { const b = cyl(0.2, 0.25, 0.35, NEON("#ff2020", 2.4), 16); ALARM.add(b); const g = glow("#ff3030", 3, 0.9); ALARM.add(g); ALARM.position.set(0, UGY + 4.35, -2); ZONE.add(ALARM); }
const alarmL = new THREE.PointLight("#ff2a1a", 0, 20, 1.2); alarmL.position.set(0, UGY + 3.6, -1); ZONE.add(alarmL);
// Krankenhaus (Moskau)
const tileTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#dfe8e4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c4d0cc"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); }, [4, 2]);
const HOSP = room(40, 8, 9, 3.3, M("#b8bcb0", { roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.6, side: THREE.DoubleSide }), 8, "#e8f4ff");
const BED = V(40, UGY, -1.4); { const g = new THREE.Group(); g.position.copy(BED); ZONE.add(g); const fm = M("#c8ccd0", { metalness: 0.6, roughness: 0.4 }); const f = box(1.1, 0.5, 2.2, fm, 0.03); f.position.y = 0.3; g.add(f);
  const mt = box(1.0, 0.16, 2.1, M("#f4f4f0", { roughness: 0.9 }), 0.06); mt.position.y = 0.63; g.add(mt); const pil = box(0.6, 0.12, 0.35, M("#ffffff"), 0.05); pil.position.set(0, 0.76, -0.85); g.add(pil);
  const hb = box(1.1, 0.9, 0.06, fm, 0.02); hb.position.set(0, 0.95, -1.1); g.add(hb); const bl = box(1.06, 0.34, 1.3, M("#b8d0e8", { roughness: 0.9 }), 0.08); bl.position.set(0, 0.9, 0.4); g.add(bl); BED.blanket = bl; }
const CURTAIN = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshStandardMaterial({ color: "#cfe6f0", transparent: true, opacity: 0.32, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false })); CURTAIN.position.set(40, UGY + 1.6, 0.6); ZONE.add(CURTAIN);
{ const rm = M("#c8ccd0", { metalness: 0.7 }); plain(6, 0.05, 0.05, rm, 40, UGY + 3.2, 0.6); const w = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), M("#cfe2ff", { emissive: "#dff0ff", emissiveIntensity: 0.9 })); w.position.set(43.98, UGY + 1.9, -1.6); w.rotation.y = -Math.PI / 2; ZONE.add(w);
  const st = box(0.5, 0.6, 0.4, M("#e8e4da"), 0.03); st.position.set(41.2, UGY + 0.3, -2.2); ZONE.add(st); }
const HELMB = new THREE.Group(); ZONE.add(HELMB);
const CARN = new THREE.Group(); { const s = cyl(0.01, 0.01, 0.5, M("#3a8a3a"), 5); s.rotation.z = Math.PI / 2; CARN.add(s); const f = sph(0.07, M("#d01a2a", { roughness: 0.7 })); f.position.x = 0.27; CARN.add(f); ZONE.add(CARN); }
// Treppenhaus
const STAIR = room(80, 8, 10, 9, M("#6a6c6a", { roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: concTex.clone(), roughness: 0.9, side: THREE.DoubleSide }), 10, "#ff9a7a");
STAIR.children.forEach((o) => { if (o.material && o.material.map) { o.material.map.repeat.set(3, 3); o.material.map.needsUpdate = true; } });
{ const sm = M("#8a8c88", { roughness: 0.9 }); for (let i = 0; i < 26; i++) { const b = box(2.2, 0.3, 0.32, sm); b.position.set(80 + 1.0, UGY + 0.15 + i * 0.3, 3.8 - i * 0.32); b.castShadow = b.receiveShadow = true; ZONE.add(b); const u = box(2.2, i * 0.3 + 0.01, 0.32, sm); u.position.set(81, UGY + (i * 0.3) / 2, 3.8 - i * 0.32); ZONE.add(u); }
  const rm = M("#c8a020", { metalness: 0.4 }); const rail = box(0.08, 0.08, 8.6, rm); rail.position.set(79.85, UGY + 4.9, -0.2); rail.rotation.x = Math.atan2(0.3, 0.32); ZONE.add(rail);
  const el = glow("#ff4a2a", 2, 0.9); el.position.set(84 - 0.1, UGY + 7.5, 0); ZONE.add(el); }
// ---------- Figuren ----------
const UNI = { top: "#3a4656", pants: "#323c4a", shoe: "#141414", fireJacket: true };
const PL = tagShadow(makeBlock({ seed: 43, ...UNI, skin: "#efc4a1", hair: "#6a4a2a", hairStyle: "short", fireHelmet: "#a8aeb2", crest: "#c8261e", scale: 0.62 }, ZONE));
PL.helm = []; PL.neck.traverse((o) => { if (o.isMesh && (o.material === M("#a8aeb2", { metalness: 0.55, roughness: 0.35 }) || o.material === M("#c8261e", { metalness: 0.7, roughness: 0.3 }))) PL.helm.push(o); });
const KOLL = tagShadow(makeBlock({ seed: 44, ...UNI, skin: "#e8b896", hair: "#2a1a12", hairStyle: "short", mustache: true, fireHelmet: "#a8aeb2", scale: 0.63 }, ZONE));
const FF = [45, 46, 47].map((s, i) => tagShadow(makeBlock({ seed: s, ...UNI, skin: SKINS[i * 2 + 1], hair: ["#3a2214", "#a8642e", "#1a1410"][i], hairStyle: "short", fireHelmet: "#a8aeb2", beard: i === 1, scale: 0.6 + i * 0.01 }, ZONE)));
const OFFZ = tagShadow(makeBlock({ seed: 48, ...UNI, skin: "#e8b896", hair: "#6a6a6a", hairStyle: "short", mustache: true, officerCap: true, capCol: "#2a3446", scale: 0.64 }, ZONE));
const OPS = [49, 50, 51].map((s, i) => tagShadow(makeBlock({ seed: s, top: "#f4f2ee", pants: "#d8d4cc", shoe: "#f4f2ee", coatLen: 1.3, skin: SKINS[i * 3], hair: ["#3a2214", "#1a1410", "#9a9a9a"][i], hairStyle: i === 2 ? "bald" : "short", beanie: true, hatCol: "#f4f2ee", glasses: i === 2, scale: 0.62 }, ZONE)));
const KIDS = [["#c0392b", "#d8b060", "short"], ["#2e86c1", "#6a3e1e", "pigtails"], ["#27ae60", "#1a1410", "short"], ["#f1c40f", "#a8642e", "bun"]].map(([top, hair, hs], i) => tagShadow(makeBlock({ seed: 60 + i, top, pants: "#2c3446", skin: SKINS[i * 2], hair, hairStyle: hs, scale: 0.4 }, ZONE)));
const MOM = tagShadow(makeBlock({ seed: 65, top: "#8e4a6a", pants: "#3a3228", coatLen: 1.2, skin: "#f2c9a0", hair: "#6a3e1e", hairStyle: "bun", scale: 0.6 }, ZONE));
const WIFE = tagShadow(makeBlock({ seed: 66, top: "#6a7a9a", pants: "#3a3a4a", coatLen: 1.3, skin: "#f2c9a0", hair: "#3a2214", hairStyle: "long", scale: 0.58 }, ZONE));
const EVAC = Array.from({ length: 12 }, (_, i) => tagShadow(makeBlock(randomLook(700 + i, { top: ["#6a4a3a", "#4a5a6a", "#7a6a4a", "#5a3a4a", "#3a5a4a", "#8a7a6a"][i % 6], hairStyle: ["short", "bun", "short", "long", "bald", "curls"][i % 6], scale: 0.58 + (i % 3) * 0.02 }), ZONE)));
const BALL = sph(0.16, M("#e2232b", { roughness: 0.4 })); ZONE.add(BALL);
// Helm auf dem leeren Bett (eigene Kopie)
{ const g = new THREE.Group(); const hm = M("#a8aeb2", { metalness: 0.55, roughness: 0.35 }); const d = mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hm); g.add(d); const b = cyl(0.48, 0.5, 0.03, hm, 32); g.add(b); const c = sph(0.1, M("#c8261e", { metalness: 0.6, roughness: 0.3 })); c.scale.set(0.5, 1, 4); c.position.y = 0.38; g.add(c); HELMB.add(g); }
// Tiere
const WOLVES = [0, 1, 2].map((i) => { const d = makeDog(ZONE, ["#7a7a80", "#8a8680", "#5a5a60"][i]); d.g.scale.setScalar(1.6); return d; });
const HORSES = [0, 1, 2].map((i) => { const d = makeDog(ZONE, ["#b08a5a", "#9a7448", "#c8a070"][i]); d.g.scale.set(2.6, 3.2, 2.8); return d; });
const BEAR = makeDog(ZONE, "#4a3222"); BEAR.g.scale.set(3.0, 2.6, 2.4);

// =====================================================================
// Video 43 „POV: Tschernobyl“ – Figuren, Effekte, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const ALL = [PL, KOLL, ...FF, OFFZ, ...OPS, ...KIDS, MOM, WIFE, ...EVAC];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const hose = (c) => { c.arms[0].rotation.set(-1.25, 0, -0.35); c.arms[1].rotation.set(-1.05, 0, 0.3); c.legs[0].rotation.x = -0.25; c.legs[1].rotation.x = 0.2; };
const lookUp = (c, k = 0.55) => { c.neck.rotation.x = -k; c.expr = "shock"; };
const SKIN0 = new THREE.Color("#efc4a1"), SKINR = new THREE.Color("#ec8a70"), SKIND = new THREE.Color("#9a5e4a");
const plSkin = M("#efc4a1", { roughness: 0.6 });
const NIGHT = (t) => !((t >= T.morgen && t < T.kranken) || (t >= T.rad && t < T.frage));
const TODAY = (t) => t >= T.rad && t < T.frage;
const BOOM = T.expl + 0.06, BOOM2 = T.expl + 0.5;
const ROOFP = { pl: V(B4X - 3, ROOFY, PZ + 49.5), ko: V(B4X + 6.8, ROOFY, PZ + 47.6) };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); WOLVES.concat(HORSES, [BEAR]).forEach((d) => (d.g.visible = false));
  BALL.visible = TEDDY.visible = SUITC.visible = CHUNK.visible = DOSI.visible = false;
  plSkin.color.copy(SKIN0); PL.helm.forEach((m) => (m.visible = !IN(T.kranken - 0.1, T.stirb, t)));
  // 2) Feuerwache: du sitzt auf der Bank, Kollege mit Tee
  if (IN(T.pl - 0.1, T.wache, t)) { const p = sitAt(PL, BENCH.x, 0.5, BENCH.z + 0.05, 0.15); p.neck.rotation.x = -0.45; p.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -0.2 : 0.2)); p.expr = "smile";
    const k = at(KOLL, BENCH.x - 1.7, 0, BENCH.z + 0.7, 0.9); POSE.coffee(k, t); k.expr = "smile"; k.neck.rotation.y = 0.5; }
  // 7–8) Kontrollraum: Operatoren
  if (IN(T.kontroll - 0.1, T.expl, t)) { const sh = t > T.gerat + 0.2; const o0 = at(OPS[0], 0.6, UGY, -2.35, Math.PI); const u = smooth(T.schalt + 0.05, T.schalt + 0.4, t) * (1 - smooth(T.ab + 0.3, T.ab + 0.6, t));
    o0.arms[1].rotation.set(lerp(-0.3, -1.2, u), 0, lerp(0, 0.35, u)); o0.neck.rotation.x = 0.3; o0.expr = sh ? "shock" : "neutral"; if (sh) { o0.root.rotation.y = 0.4; o0.arms.forEach((a, i) => a.rotation.set(-2.2, 0, i ? -0.4 : 0.4)); }
    const o1 = at(OPS[1], -1.6, UGY, -0.6, sh ? 0.2 : 0.35); o1.expr = sh ? "shock" : "squint"; if (!sh) o1.arms.forEach((a, i) => a.rotation.set(-1.0, 0, i ? 0.7 : -0.7)); else o1.arms[1].rotation.set(-2.4, 0, -0.2);
    const o2 = at(OPS[2], -4.2, UGY, -2.35, sh ? 0.6 : Math.PI); o2.expr = sh ? "fear" : "neutral"; o2.arms.forEach((a) => a.rotation.set(-0.9, 0, 0)); }
  // 13–14) Alarm in der Wache
  if (IN(T.alarm - 0.1, T.fahrt, t)) { const u = smooth(T.alarm + 0.15, T.alarm + 0.5, t);
    if (t < T.offz) { const p = walkTo(PL, V(BENCH.x - 1, 0, BENCH.z + 1.5), V(WACHE.x + 3.0, 0, WACHE.z - 2), T.alarm + 0.25, T.offz + 0.4, t, 11); PL.expr = "shock"; }
    [[0, -10, 6], [1, 9, 7], [2, -4, 10]].forEach(([i, x, z], k) => { walkTo(FF[i], V(WACHE.x + x, 0, WACHE.z + z), V(WACHE.x + x * 0.2 - 2 + k * 2, 0, WACHE.z - 3), T.alarm + 0.1 * k, T.fahrt + 0.4, t, 11); FF[i].expr = "fear"; });
    if (t >= T.offz) { const o = at(OFFZ, WACHE.x - 1.2, 0, WACHE.z + 3.8, 0.35); o.expr = "angry"; o.talk = talkAmt(t, "O"); o.arms[1].rotation.set(-2.5 + Math.sin(t * 9) * 0.25, 0, -0.2); o.arms[0].rotation.set(-0.5, 0, 0.3);
      const p = walkTo(PL, V(WACHE.x + 4.5, 0, WACHE.z + 5.5), V(WACHE.x + 1.6, 0, WACHE.z - 3.0), T.offz, T.fahrt + 0.3, t, 11); PL.expr = "fear";
      const k = walkTo(KOLL, V(WACHE.x + 6.5, 0, WACHE.z + 6.5), V(WACHE.x + 3.2, 0, WACHE.z - 2.8), T.offz + 0.2, T.fahrt + 0.4, t, 11); KOLL.expr = "fear"; } }
  // 16) Ankunft am Kraftwerk – ohne Schutzanzüge
  if (IN(T.ohne - 0.1, T.niemand, t)) { const fz = PZ + 104; [[PL, -1.0], [KOLL, 0.6], [FF[0], -2.6], [FF[1], 2.2]].forEach(([c, dx], i) => { const p = at(c, B4X - 26 + dx, 0, fz + (i > 1 ? 1.4 : 0), Math.PI + 0.25 + dx * 0.05); lookUp(p, 0.42); p.expr = i ? "fear" : "shock"; p.arms.forEach((a, k) => a.rotation.set(-0.15, 0, k ? -0.15 : 0.15)); }); }
  // 17) Dosimeter
  if (IN(T.niemand - 0.1, T.blau, t)) { const o = at(OPS[2], B4X - 18, 0, PZ + 106, 0.5); o.arms[1].rotation.set(-1.35, 0, -0.25); o.neck.rotation.y = lerp(0, 0.9, smooth(T.niemand + 0.4, T.niemand + 1.0, t)); o.expr = "fear";
    DOSI.visible = true; const h = handW(o, 1); DOSI.position.set(h.x - 0.1, h.y + 0.18, h.z + 0.08); DOSI.rotation.set(-0.25, 0.5, 0); DOSI.userData.n.rotation.z = -1.02 + Math.sin(t * 40) * 0.03;
    const k = at(OFFZ, B4X - 16.6, 0, PZ + 107.6, -2.2); k.expr = "squint"; }
  // 18) Blaues Licht – Silhouetten
  if (IN(T.blau - 0.1, T.dach, t)) [[PL, 0], [KOLL, 1.2], [FF[0], -1.4], [FF[2], 2.6]].forEach(([c, dx], i) => { const p = at(c, B4X - 22 + dx, 0, PZ + 112 + (i % 2) * 0.8, Math.PI + 0.2); lookUp(p, 0.6); p.expr = "fear"; });
  // 19–24) Dach
  if (IN(T.dach - 0.1, T.kolleg, t)) {
    const heb = IN(T.heb - 0.1, T.metall, t);
    if (heb) { const p = at(PL, B4X + 14, ROOFY, PZ + 44, 0.3); const u = smooth(T.heb + 0.05, T.heb + 0.5, t); p.arms[1].rotation.set(lerp(-0.4, -1.55, u), 0, -0.25); p.neck.rotation.x = lerp(0.45, 0.25, u); p.neck.rotation.y = lerp(0, -0.25, u); p.root.rotation.x = lerp(0.35, 0, u); p.expr = t > T.graphit ? "fear" : "neutral";
      CHUNK.visible = true; const h = handW(p, 1); CHUNK.position.set(h.x, h.y + 0.12, h.z + 0.08); CHUNK.rotation.set(0.3, t * 0.2, 0.2); }
    else if (t < T.heb) { const p = at(PL, ROOFP.pl.x, ROOFY, ROOFP.pl.z, Math.PI - 0.1); hose(p); p.expr = "squint"; }
    else { const p = at(PL, B4X + 14, ROOFY, PZ + 44, 0.3 + Math.PI * 0); plSkin.color.copy(SKIN0).lerp(SKINR, smooth(T.rot, T.rot + 0.6, t));
      if (t < T.rot) { p.expr = "squint"; p.arms[1].rotation.set(-2.3, 0, 0.35); p.talk = 0.1 + Math.abs(Math.sin(t * 7)) * 0.1; }
      else if (t < T.schlecht) { p.expr = "fear"; p.arms[0].rotation.set(-1.2, 0, 0.3); p.arms[1].rotation.set(-1.0, 0, -0.3); p.neck.rotation.x = 0.35; }
      else if (t < T.losch) { const u = smooth(T.schlecht, T.schlecht + 0.35, t); p.expr = "fear"; p.root.rotation.x = 0.55 * u; p.arms.forEach((a, i) => a.rotation.set(-0.7 * u, 0, i ? -0.2 : 0.2)); p.legs.forEach((l) => (l.rotation.x = -0.3 * u)); p.closed = 0.5 * u; }
      else { at(PL, ROOFP.pl.x, ROOFY, ROOFP.pl.z, Math.PI - 0.1); hose(PL); PL.expr = "squint"; plSkin.color.copy(SKINR); } }
    if (t >= T.losch) plSkin.color.copy(SKINR);
    if (t < T.kolleg) { const k = at(KOLL, ROOFP.ko.x, ROOFY, ROOFP.ko.z, Math.PI + 0.15); hose(k); k.expr = "squint"; }
    const f = at(FF[0], B4X - 13, ROOFY, PZ + 52, Math.PI + 0.5); f.arms.forEach((a, i) => a.rotation.set(-1.6, 0, i ? -0.2 : 0.2)); f.expr = "fear";
    const f2 = at(FF[1], B4X + 21, ROOFY, PZ + 56, Math.PI - 0.3); hose(f2); f2.expr = "squint"; }
  // 25) Kollege bricht zusammen
  if (IN(T.kolleg - 0.1, T.trag, t)) { const u = smooth(T.kolleg + 0.15, T.kolleg + 0.7, t); const k = at(KOLL, ROOFP.ko.x, ROOFY, ROOFP.ko.z, Math.PI + 0.15); k.expr = "fear"; k.closed = u;
    k.root.rotation.z = -1.35 * smooth(T.kolleg + 0.4, T.kolleg + 0.9, t); k.root.position.y -= 0.0; k.legs.forEach((l) => (l.rotation.x = -1.2 * u)); k.root.position.y = ROOFY - 0.45 * u * k.sc; k.arms.forEach((a, i) => a.rotation.set(-0.6 * u, 0, i ? -0.6 : 0.6));
    const p = at(PL, ROOFP.ko.x - 2.0, ROOFY, ROOFP.ko.z + 0.8, lerp(Math.PI, 2.2, smooth(T.kolleg + 0.4, T.kolleg + 0.8, t))); p.expr = "shock"; p.arms[1].rotation.set(-1.6, 0, -0.3); plSkin.color.copy(SKINR); }
  // 26) Treppenhaus
  if (IN(T.trag - 0.1, T.morgen, t)) { const u = clamp((t - T.trag + 0.1) / (T.morgen - T.trag + 0.1)); const i = lerp(22, 12, u); const y = UGY + 0.3 * (i + 1), z = 3.8 - 0.32 * i; const ph = t * 5;
    const p = at(PL, 80.55, y, z, 0); walkPose(p, ph, 0.5, 0.3); p.arms[1].rotation.set(-0.2, 0, 0.95); p.expr = "fear"; p.neck.rotation.x = 0.25; plSkin.color.copy(SKINR);
    const k = at(KOLL, 81.45, y - 0.08, z - 0.15, 0.1); walkPose(k, ph + 1, 0.25, 0); k.arms[0].rotation.set(-0.2, 0, -2.0); k.closed = 1; k.neck.rotation.set(0.45, 0, 0.35); k.expr = "fear"; }
  // 27–28) Morgen: Kinder spielen
  if (IN(T.morgen - 0.1, T.busse, t)) { const pos = [[1, 12.2], [5, 13.5], [3.2, 9.8], [-0.8, 14.6]];
    KIDS.forEach((c, i) => { const [x, z] = pos[i]; const k = at(c, x, 0, z, Math.atan2(2.6 - x, 12.4 - z)); k.expr = "laugh"; k.arms.forEach((a, j) => a.rotation.set(-0.6 + Math.sin(t * 6 + i + j) * 0.5, 0, j ? -0.4 : 0.4)); k.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.08; });
    BALL.visible = true; const ph = (t * 0.9) % 1, seg = Math.floor(t * 0.9) % 4; const a = pos[seg], b = pos[(seg + 2) % 4]; BALL.position.set(lerp(a[0], b[0], ph), 0.16 + Math.sin(ph * Math.PI) * 1.2, lerp(a[1], b[1], ph));
    const m = at(MOM, -3.5, 0, 16.0, 0.6); m.expr = "smile"; POSE.coffee(m, t); }
  // 29–32) Busse + Evakuierung
  if (IN(T.busse - 0.1, T.kranken, t)) {
    EVAC.forEach((c, i) => { if (t < T.fast - 0.1 || t >= T.dreitage) return; const x = -38 + i * 7.6 + (i % 2) * 1.5; walkTo(c, V(x, 0, 8.6 + (i % 3) * 0.6), V(x - 1.0, 0, 4.4), T.fast - 0.3 + (i % 4) * 0.2, T.dreitage + 1.5, t, 6); c.expr = "fear"; });
    if (IN(T.dreitage - 0.1, T.nie, t)) { const u = (t - T.dreitage) / (T.nie - T.dreitage); const m = walkTo(MOM, V(-2, 0, 9.2), V(-4.6, 0, 6.4), T.dreitage - 0.3, T.nie + 0.3, t, 5); MOM.expr = "smile"; MOM.arms[1].rotation.set(0.1, 0, -0.25);
      SUITC.visible = true; const h = handW(MOM, 0); SUITC.position.set(h.x, h.y - 0.12, h.z); SUITC.rotation.set(0, MOM.root.rotation.y + Math.PI / 2, 0);
      const k = walkTo(KIDS[1], V(-1.2, 0, 9.6), V(-3.8, 0, 6.8), T.dreitage - 0.3, T.nie + 0.3, t, 6); KIDS[1].expr = "neutral"; KIDS[1].arms[0].rotation.set(-0.6, 0, 0.8);
      TEDDY.visible = true; const th = handW(KIDS[1], 1); TEDDY.position.set(th.x, th.y - 0.35, th.z); TEDDY.rotation.set(0, KIDS[1].root.rotation.y, 0); TEDDY.scale.setScalar(0.9); }
    if (t >= T.nie) { TEDDY.visible = true; TEDDY.position.set(3.3, 0.02, 6.0); TEDDY.rotation.set(-1.3, 0.6, 0.2); TEDDY.scale.setScalar(1); } }
  // 33–35) Krankenhaus
  if (IN(T.kranken - 0.1, T.stirb, t)) { const p = at(PL, BED.x, BED.y + 0.93, BED.z + 0.95, 0); p.root.rotation.x = -Math.PI / 2; p.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.08 : 0.08)); p.expr = "fear"; p.closed = 0.45;
    plSkin.color.copy(SKINR).lerp(SKIND, smooth(T.dunkel, T.dunkel + 0.8, t)); if (t < T.dunkel) plSkin.color.lerp(SKIND, 0.3);
    if (t > T.familie) { p.neck.rotation.y = 0.0; p.closed = 0.2; }
    const w = at(WIFE, 40.2, UGY, 1.75, Math.PI); w.expr = "fear"; w.arms[1].rotation.set(-1.85, 0, 0.05); w.neck.rotation.x = 0.1; }
  if (t >= T.frage - 0.1) { const p = at(PL, B4X + 10, ROOFY, PZ + 50, 0.1); p.expr = "neutral"; p.arms[1].rotation.set(-0.3, 0, -0.15); p.neck.rotation.x = -0.05; plSkin.color.copy(SKIN0); }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
  // Tiere (heute)
  if (IN(T.zone - 0.1, T.keine, t)) {
    WOLVES.forEach((d, i) => { d.g.visible = true; const z = 1.5 + i * 1.6 - (i === 1 ? 0.6 : 0), x = -4 - (t - T.zone) * 2.4 + i * 3.2; d.g.position.set(x, 0, z); d.g.rotation.y = Math.PI / 2 + 0.05; const ph = t * 9 + i; d.legs.forEach((l, k) => (l.rotation.x = Math.sin(ph + (k % 2 ? 0 : Math.PI) + (k > 1 ? 0.6 : 0)) * 0.6)); d.tail.rotation.x = 0.2; });
    HORSES.forEach((d, i) => { d.g.visible = true; d.g.position.set(2 + i * 4.2, 0, 37 + (i % 2) * 2.4); d.g.rotation.y = 1.4 + i * 0.9; d.legs.forEach((l) => (l.rotation.x = 0)); d.tail.rotation.x = 0.4 + Math.sin(t * 3 + i) * 0.2; });
    BEAR.g.visible = true; BEAR.g.position.set(17, 0, 41); BEAR.g.rotation.y = -2.2; }
}
// ---------- Effekte ----------
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion();
const LIDT = BOOM2, LIDLAND = 3.44;
function fx(t) {
  const night = NIGHT(t), today = TODAY(t), boom = t >= BOOM;
  // Uhr, Lampen, Fenster
  const hm = (1 + 5 / 60 + (t / 60) * 0.1) / 12, mm2 = (5 + t * 0.1) / 60; CLOCK.userData.hh.rotation.z = -hm * Math.PI * 2; CLOCK.userData.mh.rotation.z = -mm2 * Math.PI * 2;
  LAMPS.forEach((g) => (g.visible = night)); PLLIGHTS.forEach((g, i) => (g.visible = night && (!boom || i % 3 !== 0)));
  FACMATS.forEach((m) => (m.emissiveIntensity = night ? 1 : 0)); PRYSIGN.visible = night;
  const al = IN(T.alarm, T.ohne, t); GLAMP.userData.g.material.opacity = al ? (Math.sin(t * 14) > 0 ? 1 : 0.15) : 0; garL.intensity = al ? 16 + Math.sin(t * 14) * 8 : 0; garL.color.set(al ? "#ff5a4a" : "#ffe0b0");
  [TRUCK, TRUCK2].forEach((tr, k) => tr.beac.forEach((g, i) => (g.visible = t >= T.alarm && night && Math.sin(t * 16 + i * Math.PI + k) > -0.2)));
  // Löschfahrzeuge
  if (t < T.ohne) { TRUCK.g.position.set(WACHE.x, 0, WACHE.z - 6 + Math.max(0, t - T.fahrt) * 16); TRUCK.g.rotation.y = 0; TRUCK2.g.position.set(WACHE.x - 6.6, 0, WACHE.z - 6); TRUCK2.g.rotation.y = 0; }
  else { TRUCK.g.position.set(B4X - 31, 0, PZ + 104); TRUCK.g.rotation.y = Math.PI + 0.35; TRUCK2.g.position.set(B4X - 44, 0, PZ + 110); TRUCK2.g.rotation.y = Math.PI + 0.6; }
  // Busse
  BUSES.forEach((b, i) => { b.visible = IN(T.busse - 0.1, T.kranken, t); if (!b.visible) return; let x = -30 + i * 13.5 + Math.max(0, T.fast - t) * 12; if (t >= T.nie) x -= 20 + (t - T.nie) * 14; b.position.set(x, 0, 2.6); b.rotation.y = -Math.PI / 2; });
  // Kraftwerk: intakt / Ruine / Bogen
  B4TOP.visible = !boom; RUIN.visible = boom && !today; ARCH.visible = today; CHIM.visible = !today; BEAM.visible = night && boom && (t >= T.blau - 0.3 || t >= T.frage);
  CHIM.userData.av.forEach((g, i) => (g.visible = night && Math.sin(t * 3 + i) > 0));
  const burning = boom && !today && (night || t < T.kranken);
  FLAMES.forEach((f, i) => { const on = boom && night && (i < 14 || i >= 30 || t >= T.blau - 0.3); f.a.visible = f.b.visible = on; if (!on) return; const k = 1 + Math.sin(t * 9 + f.ph) * 0.12 + Math.sin(t * 23 + f.ph * 2) * 0.06; f.a.scale.setScalar(f.s * k); f.b.scale.setScalar(f.s * 0.5 * k); f.a.position.y = f.y + f.s * 0.25 * k; });
  fireL.intensity = boom && night ? 170 * (1 + Math.sin(t * 7) * 0.12) : 0; fireL2.intensity = boom && night ? 12 * (1 + Math.sin(t * 11) * 0.15) : 0;
  // Explosion: Feuerbälle + Trümmer
  [BOOM, BOOM2].forEach((b0, i) => { const u = (t - b0) / 1.4; const g = BALLS[i]; g.visible = u > 0 && u < 1; if (!g.visible) return; g.scale.setScalar(lerp(30, 150 + i * 40, ease.out(u))); g.material.opacity = 1 - u * u; g.position.set(B4X, 70 + u * 40, PZ); });
  DEBRIS.forEach((d) => { const tt = t - BOOM - d.d; d.b.visible = tt > 0 && t < T.alarm && night; if (!d.b.visible) return; const k = Math.min(tt, 6); const y = Math.max(31, 66 + d.v.y * k - 0.5 * 30 * k * k); d.b.position.set(B4X + d.v.x * k, y, PZ + d.v.z * k); d.b.rotation.set(k * d.rs, k * d.rs * 0.6, 0); });
  // Deckel
  { const tau = t - LIDT; LID.visible = tau > 0 && !today; if (LID.visible) { const k = Math.min(tau, LIDLAND); LID.position.set(B4X + k * 1.5, 62 + 70 * k - 20 * k * k + (tau >= LIDLAND ? 2 : 0), PZ + k * 0.8); LID.rotation.set(k * 1.6, 0, k * 0.55); } }
  // Rauchsäule
  { const g = boom ? clamp((t - BOOM) / 5) : 0, dr = boom ? clamp((t - BOOM) / 7) : 0; const day = !night;
    SMOKE.forEach((s, i) => { const f = i / SMOKE.length; s.visible = boom && !today; if (!s.visible) return; const h = f * 460 * g; const wob = Math.sin(i * 1.7 + t * 0.4) * (4 + f * 20);
      s.position.set(B4X - f * f * 620 * dr + wob, 58 + h, PZ - f * 40 + Math.cos(i * 2.3) * f * 30); const sc = (12 + f * 130) * (0.85 + 0.15 * Math.sin(i * 3.1)); s.scale.set(sc, sc, 1);
      s.material.color.set(day ? "#8a8480" : f < 0.12 ? "#9a5030" : "#4a4440"); s.material.opacity = day ? 0.55 : 0.62; }); }
  // Wasserstrahlen
  { const on = IN(T.dach - 0.1, T.kolleg + 0.6, t) && !IN(T.heb - 0.1, T.losch, t); SPRAY.visible = on || IN(T.dach - 0.1, T.kolleg + 0.6, t);
    const noz = [V(ROOFP.pl.x - 0.15, ROOFY + 1.05, ROOFP.pl.z - 0.8), V(ROOFP.ko.x - 0.1, ROOFY + 1.05, ROOFP.ko.z - 0.8), V(B4X + 20.8, ROOFY + 1.0, PZ + 55.2)];
    const act = [on, t < T.kolleg + 0.2, true]; let n = 0;
    noz.forEach((N, k) => { const tgt = V(B4X + (k - 1) * 9, 0, PZ + 31); const dx = tgt.x - N.x, dz = tgt.z - N.z, L = Math.hypot(dx, dz) * 0.85;
      for (let i = 0; i < 40; i++, n++) { const u = (i / 40 + t * 1.4) % 1; const ok = act[k]; _m4.compose(ok ? V(N.x + dx / Math.hypot(dx, dz) * L * u, N.y + 9 * u - 8.2 * u * u, N.z + dz / Math.hypot(dx, dz) * L * u) : V(0, -999, 0), _q, V(1 + u * 1.6, 1 + u * 1.6, 1 + u * 1.6)); SPRAY.setMatrixAt(n, _m4); } });
    SPRAY.instanceMatrix.needsUpdate = true; }
  // Kontrollraum: Hebel, Anzeige, Alarm
  { const u = smooth(T.schalt + 0.35, T.schalt + 0.6, t); LEVER.userData.arm.rotation.z = lerp(0.55, -0.55, u); LEVER.userData.lp.material = u > 0.5 ? NEON("#ff3020", 2.2) : NEON("#40ff60", 2);
    const g = smooth(T.uhr + 0.1, T.gerat + 0.6, t); GAUGE.userData.n.rotation.z = lerp(0.94, -2.55, ease.in(g)) + (g > 0.5 ? Math.sin(t * 50) * 0.05 : 0);
    const a = t > T.uhr + 0.2 && t < T.expl + 1; ALARM.visible = true; ALARM.children[1].material.opacity = a ? (Math.sin(t * 12) > 0 ? 1 : 0.2) : 0; alarmL.intensity = a ? 20 + Math.sin(t * 12) * 14 : 0; CTRL.userData.L.intensity = a ? 8 : 16; }
  // Heute
  Object.values(OVERI).forEach((m) => (m.visible = today)); WHEELM.color.set(today ? "#a8743a" : "#f2c21a");
  HELMB.visible = CARN.visible = t >= T.stirb - 0.1 && t < T.rad; HELMB.position.set(BED.x + 0.05, BED.y + 0.71, BED.z - 0.55); HELMB.rotation.set(-0.2, 0.4, 0.1); CARN.position.set(BED.x - 0.1, BED.y + 0.73, BED.z + 0.05); CARN.rotation.set(0, 0.7, 0);
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const UG = UGY;
const PLT = V(B4X, 50, PZ);
// 1) Drohnenflug über das nächtliche Prypjat
shot(0, T.pl, (lt, t, d) => camSpline(lt, d, [V(80, 55, 90), V(40, 32, 42), V(35, 6, 12)], [V(0, 12, -60), V(0, 8, -40), V(BENCH.x - 2, 2.5, BENCH.z)], ease.io, 56, 50), { sun: [0, 0, 0], r: 60 });
// 2) Du auf der Bank vor der Wache
shot(T.pl, T.wache, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.6, 0.1, 3.4)), h.clone().add(V(1.0, 0.05, 2.6))], [h.clone().add(V(-0.5, -0.1, 0))], ease.sine, 48, 44); }, { sun: [BENCH.x, 0, BENCH.z], fill: 2.5, r: 10 });
// 3) Uhr am Turm (kurz nach eins)
shot(T.wache, T.stadt, (lt, t, d) => camSpline(lt, d, [V(CLOCK.position.x + 0.6, 12.4, CLOCK.position.z + 5.2), V(CLOCK.position.x + 0.2, 12.8, CLOCK.position.z + 3.6)], [CLOCK.position], ease.out, 40, 34), { sun: [WACHE.x, 0, WACHE.z], fill: 0 });
// 4) Die Stadt schläft – Kamera gleitet an den Plattenbauten vorbei
shot(T.stadt, T.akw, (lt, t, d) => camSpline(lt, d, [V(40, 18, 2), V(20, 15, 4)], [V(20, 12, -40), V(0, 10, -40)], ease.sine, 54, 54), { sun: [20, 0, -10], r: 50 });
// 5) Vom Dach aus: das Kraftwerk am Horizont
shot(T.akw, T.block, (lt, t, d) => camSpline(lt, d, [V(10, 29.5, 24), V(8, 30.5, 22)], [V(0, 30, PZ), V(4, 34, PZ)], ease.sine, 26, 22), { sun: [0, 0, 0], r: 40 });
// 6) BLOCK 4 – Froschperspektive
shot(T.block, T.kontroll, (lt, t, d) => camSpline(lt, d, [V(B4X + 24, 2, PZ + 112), V(B4X + 18, 2.5, PZ + 104)], [V(B4X, 55, PZ + 30)], ease.sine, 46, 42), { sun: [B4X, 0, PZ + 90], r: 60 });
// 7) Kontrollraum
shot(T.kontroll, T.schalt, (lt, t, d) => camSpline(lt, d, [V(5.5, UG + 3.4, 4.5), V(4.6, UG + 3.1, 3.8)], [V(-0.5, UG + 1.4, -3.5), V(0, UG + 1.5, -3.2)], ease.sine, 56, 52));
shot(T.schalt, T.ab, (lt, t, d) => { camSpline(lt, d, [V(1.15, UG + 1.75, -2.35), V(0.95, UG + 1.62, -2.55)], [V(0.6, UG + 1.16, -3.22)], ease.out, 40, 36); });
shot(T.ab, T.uhr, (lt, t, d) => { /*UG*/ const h = headW(OPS[1]); camSpline(lt, d, [h.clone().add(V(0.9, 0.0, 2.0)), h.clone().add(V(0.7, -0.05, 1.6))], [h.clone().add(V(0, -0.06, 0))], ease.sine, 44, 40); }, { fill: 0 });
// 8) 1:23 – Anzeige schießt in den roten Bereich
shot(T.uhr, T.gerat + 0.25, (lt, t, d) => { camSpline(lt, d, [V(4.75, UG + 3.0, -4.2), V(4.65, UG + 3.04, -4.65)], [V(4.6, UG + 3.05, -5.9)], ease.sine, 44, 40); if (t > T.gerat) shakeCam(t, 0.006); });
shot(T.gerat + 0.25, T.expl, (lt, t, d) => { camSpline(lt, d, [V(0.8, UG + 1.8, 2.6), V(0.5, UG + 1.75, 2.1)], [V(-1.6, UG + 1.4, -1.2)], ease.sine, 50, 46); shakeCam(t, 0.02); });
// 9) Explosion
shot(T.expl, T.deckel, (lt, t, d) => { camSpline(lt, d, [V(-40, 18, PZ + 300), V(-36, 18, PZ + 290)], [V(B4X, 50, PZ)], ease.sine, 40, 40); if (t > BOOM) shakeCam(t, 0.5 * Math.exp(-(t - BOOM) * 3) + 0.25 * Math.exp(-Math.max(0, t - BOOM2) * 3) * (t > BOOM2 ? 1 : 0)); }, { sun: [B4X, 30, PZ + 60], r: 80 });
// 10) Der Deckel fliegt – Froschperspektive, dann weit
shot(T.deckel, T.tausend, (lt, t, d) => { const k = LID.position; camSpline(lt, d, [V(B4X + 46, 3, PZ + 120), V(B4X + 42, 4, PZ + 114)], [k.clone(), k.clone()], ease.sine, 52, 50); shakeCam(t, 0.03); }, { sun: [B4X, 30, PZ + 60], r: 80 });
shot(T.tausend, T.staub, (lt, t, d) => camSpline(lt, d, [V(B4X + 230, 70, PZ + 160), V(B4X + 220, 76, PZ + 150)], [V(B4X + 2, 85, PZ), V(B4X + 4, 90, PZ)], ease.sine, 36, 36), { sun: [B4X, 30, PZ + 60], r: 80 });
// 11) Radioaktiver Staub steigt
shot(T.staub, T.wind, (lt, t, d) => camSpline(lt, d, [V(B4X + 150, 40, PZ + 200), V(B4X + 150, 150, PZ + 210)], [V(B4X, 80, PZ), V(B4X - 40, 260, PZ)], ease.sine, 54, 56), { sun: [B4X, 30, PZ + 60], r: 80 });
// 12) Der Wind trägt ihn nach Westen
shot(T.wind, T.alarm, (lt, t, d) => camSpline(lt, d, [V(260, 520, PZ + 520), V(220, 560, PZ + 480)], [V(-150, 250, PZ - 40), V(-260, 260, PZ - 40)], ease.sine, 50, 50), { sun: [0, 0, PZ], r: 80 });
// 13) Alarm in der Wache
shot(T.alarm, T.offz, (lt, t, d) => camSpline(lt, d, [V(WACHE.x + 9, 2.2, WACHE.z + 12), V(WACHE.x + 7, 2.0, WACHE.z + 10)], [V(WACHE.x + 1, 2.2, WACHE.z - 3)], ease.out, 50, 46), { sun: [WACHE.x, 0, WACHE.z], fill: 0, r: 16 });
// 14) Offizier: „Brand auf dem Dach!“ → alle rennen zum Wagen
shot(T.offz, T.los2, (lt, t, d) => { const h = headW(OFFZ); camSpline(lt, d, [h.clone().add(V(1.4, -0.05, 2.4)), h.clone().add(V(1.0, -0.08, 1.8))], [h.clone().add(V(0, -0.05, 0))], ease.out, 44, 40); shakeCam(t, 0.004); }, { sun: [WACHE.x, 0, WACHE.z], fill: 2, r: 14 });
shot(T.los2, T.fahrt, (lt, t, d) => camSpline(lt, d, [V(WACHE.x + 14, 5.5, WACHE.z + 7), V(WACHE.x + 13, 5, WACHE.z + 5)], [V(WACHE.x + 1, 1.2, WACHE.z - 2)], ease.sine, 50, 48), { sun: [WACHE.x, 0, WACHE.z], fill: 0, r: 16 });
// 15) Löschwagen rast aus dem Tor
shot(T.fahrt, T.ohne, (lt, t, d) => camSpline(lt, d, [V(WACHE.x + 3.2, 0.5, WACHE.z + 13), V(WACHE.x + 3.6, 0.6, WACHE.z + 12.5)], [V(WACHE.x, 2.0, WACHE.z - 2)], ease.sine, 56, 56), { sun: [WACHE.x, 0, WACHE.z], r: 16 });
// 16) Ankunft: keine Schutzanzüge
shot(T.ohne, T.niemand, (lt, t, d) => { const h = headW(PL).lerp(headW(KOLL), 0.5); camSpline(lt, d, [h.clone().add(V(0.9, 0.1, -4.6)), h.clone().add(V(0.6, 0.05, -3.8))], [h.clone().add(V(0, -0.2, 0))], ease.out, 46, 42); }, { sun: [B4X - 26, 0, PZ + 104], fill: 2.2, r: 14 });
// 17) Dosimeter am Anschlag
shot(T.niemand, T.blau, (lt, t, d) => { camSpline(lt, d, [DOSI.position.clone().add(V(0.55, 0.3, 0.8)), DOSI.position.clone().add(V(0.4, 0.22, 0.62))], [DOSI.position.clone()], ease.out, 40, 36); hand(t, 0.006); }, { sun: [B4X - 18, 0, PZ + 106], fill: 1.0, r: 10 });
// 18) Blaues Licht
shot(T.blau, T.dach, (lt, t, d) => camSpline(lt, d, [V(B4X - 18, 1.0, PZ + 124), V(B4X - 19, 1.3, PZ + 120)], [V(B4X, 110, PZ), V(B4X, 160, PZ)], ease.sine, 60, 60), { sun: [B4X - 20, 0, PZ + 112], fill: 0, r: 12 });
// 19) Dach: Brocken, Feuer, Schläuche (hohe Schräge)
shot(T.dach, T.heb, (lt, t, d) => camSpline(lt, d, [V(B4X + 16, ROOFY + 16, PZ + 74), V(B4X + 10, ROOFY + 13, PZ + 70)], [V(B4X + 2, ROOFY, PZ + 44), V(B4X + 1, ROOFY + 2, PZ + 42)], ease.sine, 52, 50), { sun: [B4X, ROOFY, PZ + 50], r: 30 });
// 20) Du hebst einen hoch
shot(T.heb, T.graphit, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.6, -0.2, 2.4)), h.clone().add(V(1.2, -0.25, 1.9))], [h.clone().add(V(0, -0.55, 0))], ease.sine, 50, 46); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 2.2, r: 10 });
// 21) Graphit – Detail
shot(T.graphit, T.metall, (lt, t, d) => { camSpline(lt, d, [CHUNK.position.clone().add(V(0.8, 0.6, 1.9)), CHUNK.position.clone().add(V(0.65, 0.5, 1.6))], [CHUNK.position.clone()], ease.out, 46, 42); hand(t, 0.004); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 3, r: 10 });
// 22) Metall im Mund
shot(T.metall, T.rot, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(0.5, 0.05, 1.7)), h.clone().add(V(0.35, 0.02, 1.35))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 44, 40); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 2.4, r: 10 });
// 23) Haut wird rot, dir wird schlecht
shot(T.rot, T.losch, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(-1.6, 0.3, 2.0)), h.clone().add(V(-1.3, 0.1, 1.6))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 46, 44); hand(t, 0.006); }, { sun: [B4X + 14, ROOFY, PZ + 44], fill: 2.4, r: 10 });
// 24) Stundenlang weiter löschen (Orbit)
shot(T.losch, T.kolleg, (lt, t, d) => camSpline(lt, d, [V(B4X + 1.5, ROOFY + 1.3, PZ + 57), V(B4X + 0.8, ROOFY + 1.4, PZ + 56)], [V(B4X - 4, ROOFY + 4, PZ + 40), V(B4X - 3.5, ROOFY + 5, PZ + 40)], ease.sine, 62, 60), { sun: [B4X + 2, ROOFY, PZ + 48], fill: 0, r: 20 });
// 25) Kollege bricht zusammen
shot(T.kolleg, T.trag, (lt, t, d) => camSpline(lt, d, [V(ROOFP.ko.x + 4.0, ROOFY + 1.5, ROOFP.ko.z + 3.0), V(ROOFP.ko.x + 3.2, ROOFY + 1.3, ROOFP.ko.z + 2.4)], [V(ROOFP.ko.x - 0.6, ROOFY + 0.8, ROOFP.ko.z)], ease.sine, 48, 46), { sun: [ROOFP.ko.x, ROOFY, ROOFP.ko.z], fill: 2, r: 10 });
// 26) Treppenhaus
shot(T.trag, T.morgen, (lt, t, d) => { camSpline(lt, d, [V(79.0, UG + 1.8, 4.6), V(79.1, UG + 2.0, 4.3)], [headW(PL).add(V(0.4, -0.3, 0))], ease.sine, 54, 50); hand(t, 0.01); });
// 27) Am Morgen: Kinder spielen – im Hintergrund die Rauchsäule
shot(T.morgen, T.warnt, (lt, t, d) => camSpline(lt, d, [V(6.5, 0.7, 21), V(5.5, 0.8, 19.5)], [V(2, 4, -60), V(1.5, 6, -60)], ease.sine, 54, 52), { sun: [2, 0, 12], r: 14 });
// 28) Niemand warnt sie – Kran nach oben
shot(T.warnt, T.busse, (lt, t, d) => camSpline(lt, d, [V(4, 3, 20), V(6, 14, 26)], [V(2.4, 0.5, 12.5), V(2.4, 4, 4)], ease.io, 50, 56), { sun: [2, 0, 12], r: 16 });
// 29) Busse kommen
shot(T.busse, T.fast, (lt, t, d) => camSpline(lt, d, [V(-44, 1.2, -4.5), V(-42, 1.4, -4.8)], [V(-20, 2, 2.6), V(-14, 2, 2.6)], ease.sine, 46, 44), { sun: [-30, 0, 2], r: 30 });
// 30) Fast 50.000 Menschen – Luftaufnahme
shot(T.fast, T.dreitage, (lt, t, d) => camSpline(lt, d, [V(-58, 26, 3), V(-52, 28, 3.5)], [V(0, 0, 3.5), V(6, 0, 3.5)], ease.sine, 50, 50), { sun: [-20, 0, 4], r: 50 });
// 31) Nur für drei Tage – Familie mit Koffer
shot(T.dreitage, T.nie, (lt, t, d) => { const h = headW(MOM); camSpline(lt, d, [h.clone().add(V(-1.4, -0.6, -3.0)), h.clone().add(V(-1.2, -0.5, -2.6))], [h.clone().add(V(0.6, -0.8, 0))], ease.sine, 50, 48); }, { sun: [-3, 0, 8], r: 12 });
// 32) Nie wieder zurück – Teddy auf der Straße, Busse fahren weg
shot(T.nie, T.kranken, (lt, t, d) => camSpline(lt, d, [V(5.6, 0.35, 6.6), V(5.3, 0.38, 6.4)], [V(-10, 1.2, 2.6)], ease.sine, 50, 48), { sun: [4, 0, 5], r: 14 });
// 33–35) Krankenhaus
shot(T.kranken, T.dunkel, (lt, t, d) => camSpline(lt, d, [V(42.9, UG + 2.9, 3.4), V(42.4, UG + 2.7, 3.0)], [V(40, UG + 0.8, -0.8)], ease.sine, 54, 50));
shot(T.dunkel, T.familie, (lt, t, d) => { /*UG*/ const h = headW(PL); camSpline(lt, d, [h.clone().add(V(0.25, 1.4, 0.9)), h.clone().add(V(0.18, 1.1, 0.7))], [h], ease.sine, 44, 40); });
shot(T.familie, T.stirb, (lt, t, d) => { const h = headW(WIFE); camSpline(lt, d, [V(39.2, UG + 1.55, -2.6), V(39.4, UG + 1.55, -2.2)], [h.clone().add(V(0, -0.1, 0))], ease.sine, 46, 42); });
shot(T.stirb, T.alt, (lt, t, d) => camSpline(lt, d, [V(42.8, UG + 2.9, 2.6), V(42.4, UG + 2.6, 2.2)], [V(40, UG + 0.7, -1.2)], ease.sine, 50, 46));
shot(T.alt, T.rad, (lt, t, d) => camSpline(lt, d, [V(41.0, UG + 1.45, -0.9), V(40.85, UG + 1.32, -1.1)], [V(40.05, UG + 0.85, -1.9)], ease.out, 44, 38));
// 36) Heute: Riesenrad (Froschperspektive)
shot(T.rad, T.leer, (lt, t, d) => camSpline(lt, d, [V(FW.x + 16, 1.4, FW.z + 24), V(FW.x + 12, 1.8, FW.z + 21)], [V(FW.x, 13, FW.z), V(FW.x, 15, FW.z)], ease.sine, 54, 52), { sun: [FW.x, 0, FW.z], r: 30 });
// 37) Leere, überwucherte Straße (Drohne rückwärts)
shot(T.leer, T.zone, (lt, t, d) => camSpline(lt, d, [V(-30, 5, 0), V(-10, 8, 0)], [V(-80, 4, 0), V(-70, 3, 0)], ease.sine, 54, 54), { sun: [-40, 0, 0], r: 40 });
// 38) Wölfe auf der Straße
shot(T.zone, T.wild, (lt, t, d) => camSpline(lt, d, [V(-14, 0.6, 3.6), V(-14.5, 0.7, 4.2)], [V(-6, 0.8, 3.2)], ease.sine, 50, 46), { sun: [-8, 0, 3], r: 14 });
// 39) Wildpferde und ein Bär
shot(T.wild, T.keine, (lt, t, d) => camSpline(lt, d, [V(12, 1.8, 58), V(10, 1.8, 55)], [V(9, 2.2, 39)], ease.sine, 46, 44), { sun: [9, 0, 39], r: 20 });
// 40) Keine Menschen – Luftaufnahme, Sarkophag am Horizont
shot(T.keine, T.frage, (lt, t, d) => camSpline(lt, d, [V(70, 60, 70), V(64, 66, 62)], [V(10, 10, -60), V(10, 20, -120)], ease.sine, 48, 46), { sun: [0, 0, -20], r: 80 });
// 41) Frage an die Zuschauer: du auf dem Dach, blaues Licht im Rücken
shot(T.frage, DURATION + 1, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(0.9, -0.3, 3.4)), h.clone().add(V(0.5, -0.35, 2.4))], [h.clone().add(V(-0.2, 0.45, 0))], ease.out, 50, 46); }, { sun: [B4X + 10, ROOFY, PZ + 50], fill: 2.6, r: 10 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.08; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  cast(t); fx(t);
  const ug = s.f.toString().includes("UG"); const night = NIGHT(t), today = TODAY(t);
  skyU.day.value = night ? 0 : 1; skyU.fire.value = night && t >= BOOM ? 1 : 0;
  const fc = night ? FOG_N : FOG_D; ZONE.fog.color.copy(fc); skyU.fogC.value.copy(fc); ZONE.fog.density = night ? 0.0016 : today ? 0.0024 : 0.002;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  if (ug) { sun.intensity = 0.0; hemi.intensity = 0.35; ZONE.environmentIntensity = 0.15; hemi.color.set("#ffffff"); }
  else if (night) { sun.intensity = 0.55; sun.color.set("#9fb0e0"); hemi.intensity = 0.55; hemi.color.set("#5a6a96"); hemi.groundColor.set("#0a0c10"); ZONE.environmentIntensity = 0.12; }
  else { sun.intensity = today ? 1.1 : 1.5; sun.color.set(today ? "#eef0f0" : "#fff0dc"); hemi.intensity = 1.0; hemi.color.set("#dfe6ee"); hemi.groundColor.set("#4a5040"); ZONE.environmentIntensity = 0.35; }
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(BOOM, 0.45, 0.85, "#fff2d0"); fl(BOOM2, 0.35, 0.6, "#ffd8a0");
  if (t > BOOM && t < BOOM + 0.4) g.rgb.value = 0.8 * (1 - (t - BOOM) / 0.4);
  if (IN(T.uhr, T.expl, t)) { g.rgb.value = Math.max(g.rgb.value, 0.15 + (Math.sin(t * 12) > 0 ? 0.1 : 0)); }
  if (IN(T.metall, T.losch, t)) { g.heat.value = 0.6; g.vig.value = 0.6; }
  if (IN(T.kranken, T.rad, t)) { g.sat.value = 0.7; g.vig.value = 0.55; }
  if (today) { g.sat.value = 0.72; g.vig.value = 0.45; }
  camera.near = 0.05; camera.far = 6000; camera.updateProjectionMatrix();
  bloom.strength = night ? 0.45 : 0.25; bloom.threshold = 0.9;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
