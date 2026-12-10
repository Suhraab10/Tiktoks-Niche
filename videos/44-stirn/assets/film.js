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
  if (o.belt) root.add(mm(ell(0.5, 0.05, 0.4), M("#1c1410"), 0, 1.1, 0));
}
function addHeadGear(o, hp) {
  if (o.topHat) { const hm = M(o.topHat, { roughness: 0.45 }); hp(geo("thB", () => new THREE.CylinderGeometry(1.12, 1.12, 0.06, 40)), hm, 0, 0.66, 0); hp(geo("thC", () => new THREE.CylinderGeometry(0.72, 0.68, 1.0, 40)), hm, 0, 1.18, 0); hp(geo("thR", () => new THREE.CylinderGeometry(0.69, 0.69, 0.16, 40)), M("#5a1a1a"), 0, 0.77, 0); }
  if (o.flatCap) { const cm = M(o.flatCap, { roughness: 0.9 }); const c = hp(ell(1.08, 0.5, 1.1, 36), cm, 0, 0.66, -0.1); c.rotation.x = -0.12; const b = hp(ell(0.6, 0.06, 0.4), cm, 0, 0.66, 0.78); b.rotation.x = 0.12; }
  if (o.beanie) { const bm = M(o.hatCol || "#ffd23a", { roughness: 0.9 }); const b = hp(geo("bnie", () => new THREE.SphereGeometry(1.08, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42)), bm, 0, 0.05, 0); b.rotation.x = -0.3; const f = hp(geo("bnieF", () => new THREE.TorusGeometry(0.93, 0.14, 12, 40)), bm, 0, 0.42, -0.1); f.rotation.x = Math.PI / 2 - 0.3; hp(ell(0.22, 0.22, 0.22), bm, 0, 1.1, -0.35); }
  if (o.officerCap) { const cm = M(o.capCol || "#141a2e", { roughness: 0.6 }); hp(geo("ocW", () => new THREE.CylinderGeometry(1.1, 0.95, 0.38, 40)), M("#f4f2ee", { roughness: 0.5 }), 0, 0.92, 0); hp(geo("ocB", () => new THREE.CylinderGeometry(0.95, 0.95, 0.24, 40)), cm, 0, 0.66, 0);
    const v = hp(ell(0.66, 0.06, 0.4), M("#0a0a0a", { roughness: 0.2 }), 0, 0.52, 0.84); v.rotation.x = 0.3; hp(ell(0.13, 0.09, 0.05), M("#d8c070", { metalness: 1, roughness: 0.3 }), 0, 0.72, 0.96); }
  if (o.balaclava) { const bm = M(o.balaclava, { roughness: 0.95 }); hp(geo("bclT", () => new THREE.SphereGeometry(1.07, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.4)), bm, 0, 0, 0); hp(geo("bclB", () => new THREE.SphereGeometry(1.07, 40, 16, 0, Math.PI * 2, Math.PI * 0.535, Math.PI * 0.465)), bm, 0, 0, 0); hp(ell(0.75, 0.45, 0.75), bm, 0, -0.75, -0.05); }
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
  if (hs === "short" || hs === "pigtails" || hs === "bun" || hs === "long" || hs === "curls") { if (!o.topHat && !o.officerCap && !o.beanie && !o.balaclava) { hairCap(); lumps(hs === "curls" ? 16 : 8, o.seed + 3); } else hairCap(1.03, 0.5, -0.9); }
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
// TOWN (Video 42): bunte Kleinstadt – Männerknast, Platz mit Frauenstatue, Bibliothek. Straße entlang x (Fahrbahn z 4…12),
// Nordseite (z < 0): JVA (Knast) · Café BLOXX · Kita/Nagelstudio mit Spielplatz.
// Zeitebenen (Ära): 0 = heute, 1 / 10 / 25 / 300 Jahre später.
// =====================================================================
const TOWN = new THREE.Scene(); TOWN.environment = ENV; TOWN.environmentIntensity = 0.3;
const SKYC = new THREE.Color("#cfe8ff"); TOWN.fog = new THREE.Fog(SKYC.clone(), 80, 360);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
{ const tx = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2f7fe6"); g.addColorStop(0.45, "#6cb6ff"); g.addColorStop(0.62, "#d6eeff"); g.addColorStop(1, "#ffe2b8"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; TOWN.add(sky); TOWN.userData.sky = sky; }
const hemi = new THREE.HemisphereLight("#e4f2ff", "#8a7a5a", 0.8); TOWN.add(hemi);
const sun = new THREE.DirectionalLight("#fff3dc", 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 }); sun.shadow.bias = -0.0005; TOWN.add(sun, sun.target);
function sunAt(x, z, r = 24) { sun.target.position.set(x, 0, z); sun.position.set(x + 28, 50, z + 34); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 2);
// ---------- Noppen-Bausteine ----------
const studTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { const g = c.createRadialGradient(x - 6, y - 6, 2, x, y, 22); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#e4e4e4"); g.addColorStop(1, "#b9b9b9"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; c.stroke(); } c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [1, 1]);
const brickMats = new Map();
function brickMat(color, w, d) { return M(color, { roughness: 0.55 }); const k = color + w + "x" + d; if (!brickMats.has(k)) { const t = studTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.2, d / 1.2); brickMats.set(k, new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.55 })); } return brickMats.get(k); }
function brick(w, h, d, color, x, y, z, parent = TOWN) { const side = M(color, { roughness: 0.6 }); const top = brickMat(color, w, d);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
// ---------- Boden ----------
{ const g = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#79c95a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#6dbd50" : "#86d466"; c.fillRect(r() * w, r() * h, 3, 3); } }, [120, 120]);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: g, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; p.receiveShadow = true; TOWN.add(p); }
const roadTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#44484f"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 1400; i++) { c.fillStyle = r() > 0.5 ? "#3d4148" : "#4c5058"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#f4f2ee"; c.fillRect(0, 122, 150, 12); }, [24, 1]);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.0, 8); p.receiveShadow = true; TOWN.add(p); }
const swTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#d8d2c6"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b9b2a4"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [100, 2]);
for (const z of [2, 14]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(200, 4), new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.01, z); p.receiveShadow = true; TOWN.add(p);
  const curb = box(200, 0.12, 0.25, M("#bdb6a8")); curb.position.set(0, 0.06, z === 2 ? 4 : 12); curb.receiveShadow = true; TOWN.add(curb); }
// ---------- Gebäude ----------
const BLD = [];
function facadeTex(base, w, h, seed, o = {}) {
  const cols = Math.max(1, Math.round(w / 3.2)), rows = Math.max(1, Math.round(h / 3.1));
  return canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = base; c.fillRect(0, 0, W2, H2); const cw = W2 / cols, rh = H2 / rows; const r = mulberry32(seed);
    c.fillStyle = "rgba(255,255,255,.12)"; for (let y = 0; y < rows; y++) c.fillRect(0, y * rh + rh - 6, W2, 6);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (y === rows - 1 && o.door != null && Math.abs(x - o.door) < 0.5) continue; if (o.skipGround && y === rows - 1) continue;
      const wx = x * cw + cw * 0.2, wy = y * rh + rh * 0.18, ww = cw * 0.6, wh = rh * 0.56; c.fillStyle = "#f8f8f4"; c.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
      const g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, "#9fd4ff"); g.addColorStop(1, r() > 0.3 ? "#3f7fc0" : "#ffd98a"); c.fillStyle = g; c.fillRect(wx, wy, ww, wh); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(wx + ww * 0.1, wy + wh * 0.08, ww * 0.18, wh * 0.6);
      if (o.bars) { c.fillStyle = "#2a2e34"; for (let k = 1; k < 5; k++) c.fillRect(wx + ww * k / 5 - 3, wy, 6, wh); } }
    if (o.door != null) { const dx = o.door * cw + cw * 0.18, dw = cw * 0.64; c.fillStyle = "#6a4022"; c.fillRect(dx, H2 - rh * 0.78, dw, rh * 0.78); c.fillStyle = "#9fd4ff"; c.fillRect(dx + dw * 0.15, H2 - rh * 0.7, dw * 0.7, rh * 0.32); } });
}
function building(x0, x1, z0, z1, h, color, o = {}) {
  const front = o.front ?? 1; const w = x1 - x0, d = z1 - z0; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); TOWN.add(g);
  const ft = facadeTex(color, w, h, Math.round(x0 * 7 + z0 * 3 + 1000), o); const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.7 }); const sm = M(color, { roughness: 0.7 });
  const mats = [sm, sm, sm, sm, front > 0 ? fm : sm, front > 0 ? sm : fm];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const roof = brick(w + 0.5, 0.6, d + 0.5, o.roof || shade(color, 0.8), 0, h + 0.3, 0, g);
  const b = { g, body, roof, h, w, d, front, x0, x1, z0, z1, fz: front > 0 ? z1 : z0, color }; BLD.push(b); return b;
}
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 24; } c.fillStyle = fg; c.fillText(text, W2 / 2, H2 / 2 + 6); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.neon ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }
function lamp(x, z) { const p = cyl(0.07, 0.09, 4.2, M("#2c3038"), 8); p.position.set(x, 2.1, z); TOWN.add(p); const h = box(0.5, 0.25, 0.5, M("#2c3038"), 0.05); h.position.set(x, 4.3, z); TOWN.add(h); }
const leafM = M("#3fae4a", { roughness: 0.8 }), trunkM = M("#7a4f2a", { roughness: 0.9 });
function tree(x, z, s = 1, seed = 1, parent = TOWN) { const g = new THREE.Group(); g.position.set(x, 0, z); const r = mulberry32(seed); const t = cyl(0.18 * s, 0.26 * s, 2.6 * s, trunkM, 12); t.position.y = 1.3 * s; g.add(t);
  for (let i = 0; i < 4; i++) { const k = (0.9 + r() * 0.5) * s; const l = sph(k, leafM, 20); l.position.set((r() - 0.5) * 1.3 * s, 2.9 * s + r() * 1.1 * s, (r() - 0.5) * 1.3 * s); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); parent.add(g); return g; }
function chair(x, z, ry, col = "#5a3220") { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const m = M(col); const s = box(0.55, 0.07, 0.5, m, 0.02); s.position.y = 0.48; g.add(s); const b = box(0.55, 0.6, 0.07, m, 0.02); b.position.set(0, 0.8, -0.24); g.add(b); for (const [a, c] of [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.2], [0.23, 0.2]]) { const l = box(0.05, 0.48, 0.05, m); l.position.set(a, 0.24, c); g.add(l); } g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); TOWN.add(g); return g; }
function table(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); const top = cyl(0.62, 0.62, 0.06, M("#f4f2ee", { roughness: 0.35 }), 24); top.position.y = 0.78; g.add(top); const p = cyl(0.06, 0.06, 0.76, M("#333"), 10); p.position.y = 0.39; g.add(p); const f = cyl(0.3, 0.3, 0.04, M("#333"), 16); f.position.y = 0.02; g.add(f); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); TOWN.add(g); return g; }
// Ferne Hügel und runde Wolken
{ const r = mulberry32(55); const hm = [M("#7cc964", { roughness: 1 }), M("#69b955", { roughness: 1 }), M("#8fd472", { roughness: 1 })];
  for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 150 + r() * 220; const h = sph(1, hm[i % 3], 24); h.scale.set(30 + r() * 40, 12 + r() * 22, 30 + r() * 40); h.position.set(Math.cos(a) * d, -4, Math.sin(a) * d); TOWN.add(h); }
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.3 });
  for (let i = 0; i < 22; i++) { const g = new THREE.Group(); const a = r() * 6.283, d = 90 + r() * 260; g.position.set(Math.cos(a) * d, 55 + r() * 50, Math.sin(a) * d); for (let k = 0; k < 6; k++) { const b = sph(3 + r() * 4, cm, 18); b.position.set((r() - 0.5) * 14, (r() - 0.5) * 2, (r() - 0.5) * 7); b.scale.y = 0.7; g.add(b); } TOWN.add(g); } }
// =====================================================================
// Video 42: Orte
// =====================================================================
const plain = (w, h, d, m, x, y, z, parent = TOWN, cast = true) => { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; parent.add(b); return b; };
function ground(w, d, x, z, col, tex) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), tex ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }) : M(col, { roughness: 0.95 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); p.receiveShadow = true; TOWN.add(p); return p; }
const paveTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#cfc6b6"; c.fillRect(0, 0, w, h); const r = mulberry32(12); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 0 : 24; x < w; x += 48) { c.fillStyle = `hsl(36,${12 + r() * 8}%,${70 + r() * 10}%)`; c.fillRect(x + 2, y + 2, 44, 28); } }, [10, 10]);
const concTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#a9adb3"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 600; i++) { c.fillStyle = r() > 0.5 ? "#a2a6ac" : "#b2b6bc"; c.fillRect(r() * w, r() * h, 3, 3); } c.fillStyle = "#979ba1"; c.fillRect(0, 126, w, 3); c.fillRect(126, 0, 3, h); }, [8, 5]);
// ---------- Männerknast ----------
const PRI = { x0: -44, x1: -14, gx: -28, gw: 4 };
ground(30, 14, -29, -7, null, concTex);
{ const wm = M("#9aa3ad", { roughness: 0.8 }), cap = M("#7d8690", { roughness: 0.7 });
  plain(PRI.gx - PRI.gw / 2 - PRI.x0, 4.5, 0.6, wm, (PRI.x0 + PRI.gx - PRI.gw / 2) / 2, 2.25, 0); plain(PRI.x1 - PRI.gx - PRI.gw / 2, 4.5, 0.6, wm, (PRI.x1 + PRI.gx + PRI.gw / 2) / 2, 2.25, 0);
  for (const x of [PRI.x0, PRI.x1]) plain(0.6, 4.5, 14, wm, x, 2.25, -7);
  for (const s of [-1, 1]) plain(1.2, 7.4, 1.2, cap, PRI.gx + s * (PRI.gw / 2 + 0.6), 3.7, 0);
  plain(PRI.gw + 2.4, 1.4, 1.0, cap, PRI.gx, 6.9, 0);
  const wire = M("#30343a", { metalness: 0.6, roughness: 0.4 }); for (let x = PRI.x0; x <= PRI.x1; x += 0.5) { if (Math.abs(x - PRI.gx) < 2.6) continue; const t = cyl(0.03, 0.03, 0.9, wire, 6); t.position.set(x, 4.9, 0); t.rotation.z = (x * 13) % 2 > 1 ? 0.5 : -0.5; TOWN.add(t); }
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 12), wire); for (let x = PRI.x0 + 0.3; x < PRI.x1; x += 0.6) { if (Math.abs(x - PRI.gx) < 2.6) continue; const k = coil.clone(); k.position.set(x, 4.85, 0); k.rotation.y = Math.PI / 2; TOWN.add(k); } }
building(-42, -16, -24, -14, 11, "#8e98a3", { bars: true, roof: "#5d6670" });
const PRI_SIGN = signMesh("FINANZAMT", 7.4, 1.15, "#1f2a44", "#ffffff", 86, { border: "#3d8bff" }); PRI_SIGN.position.set(PRI.gx, 6.9, 0.52); TOWN.add(PRI_SIGN);
const GATE = new THREE.Group(); GATE.position.set(PRI.gx - PRI.gw / 2, 0, 0.1); TOWN.add(GATE);
{ const gm = M("#2e3238", { metalness: 0.7, roughness: 0.35 }); for (let i = 0; i <= 10; i++) { const b = cyl(0.055, 0.055, 4.2, gm, 8); b.position.set(0.18 + i * 0.36, 2.1, 0); b.castShadow = true; GATE.add(b); } for (const y of [0.3, 2.1, 3.9]) { const b = box(PRI.gw, 0.12, 0.1, gm); b.position.set(PRI.gw / 2, y, 0); GATE.add(b); } }
// Freiheitspunkte-Anzeige (wird live beschrieben)
const SCORE = { c: document.createElement("canvas"), v: -1 }; SCORE.c.width = 768; SCORE.c.height = 300; SCORE.tex = new THREE.CanvasTexture(SCORE.c); SCORE.tex.colorSpace = THREE.SRGBColorSpace;
function setScore(n, done = false) { if (n === SCORE.v) return; SCORE.v = n; const c = SCORE.c.getContext("2d"); c.fillStyle = "#101522"; c.fillRect(0, 0, 768, 300); c.strokeStyle = done ? "#39ff88" : "#ffcf3a"; c.lineWidth = 12; c.strokeRect(6, 6, 756, 288);
  c.textAlign = "center"; c.font = "700 66px 'Lilita One'"; c.fillStyle = "#ffffff"; c.fillText("FREIHEITSPUNKTE", 384, 92); c.font = "700 118px 'Lilita One'"; c.fillStyle = done ? "#39ff88" : "#ffcf3a"; c.fillText(n.toLocaleString("de-DE") + " / 10.000", 384, 232); SCORE.tex.needsUpdate = true; }
setScore(0);
const SCOREM = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.5), new THREE.MeshBasicMaterial({ map: SCORE.tex, toneMapped: false })); SCOREM.position.set(-36.5, 3.0, -0.4); SCOREM.rotation.y = Math.PI; TOWN.add(SCOREM);
plain(6.7, 2.8, 0.15, M("#2a2e36"), -36.5, 3.0, -0.32);
// Messlatte „MIN. 1,95 m“
const HLINE = 2.45;
{ const t = canvasTex(256, 640, (c, w, h) => { c.fillStyle = "#f6f6f2"; c.fillRect(0, 0, w, h); c.fillStyle = "#30343a"; for (let i = 0; i < 32; i++) { const y = h - i * h / 32; c.fillRect(0, y - 2, i % 4 ? 50 : 100, 4); } const ly = h - HLINE / 3.2 * h; c.fillStyle = "#e2232b"; c.fillRect(0, ly - 7, w, 14); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); b.position.set(-20.5, 1.6, 0.32); TOWN.add(b);
  const s = signMesh("NUR 8–9 UHR", 2.4, 0.7, "#e2232b", "#ffffff", 120); s.position.set(-20.5, HLINE + 0.05, 0.36); TOWN.add(s); }
// ---------- Platz mit Frauenstatue ----------
ground(22, 24, 0, -13, null, paveTex);
const STONE = { skin: "#d7d2c6", top: "#d7d2c6", pants: "#d7d2c6", hair: "#c9c3b5", shoe: "#c9c3b5", brow: "#bdb6a6" };
plain(4.2, 2.4, 4.2, M("#e8e2d4", { roughness: 0.6 }), 0, 1.2, -17); plain(4.8, 0.4, 4.8, M("#d8d0c0"), 0, 0.2, -17);
{ const s = signMesh("UNSERE STADT", 3.8, 0.8, "#c9a24a", "#ffffff", 110); s.position.set(0, 1.6, -14.88); TOWN.add(s); }
const LADY = makeBlock({ seed: 900, ...STONE, hairStyle: "long", coatLen: 1.5, scale: 2.1, lines: false }, TOWN); LADY.root.position.set(0, 2.4, -17);
{ const torch = new THREE.Group(); const h = cyl(0.12, 0.08, 1.0, M("#c9a24a", { metalness: 0.8, roughness: 0.3 }), 12); torch.add(h); const f = sph(0.22, NEON("#ffb43a", 1.6), 14); f.position.y = 0.6; f.scale.y = 1.5; torch.add(f); torch.position.set(0, -1.25, 0.1); LADY.arms[1].add(torch); }
// Gesetzes-Plakat §2
{ const t = canvasTex(640, 400, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e2232b"; c.fillRect(0, 0, w, 70); c.fillStyle = "#ffffff"; c.font = "700 50px 'Lilita One'"; c.textAlign = "center"; c.fillText("§ 1  STADTGESETZ", w / 2, 52);
    c.fillStyle = "#151a24"; c.font = "700 84px 'Lilita One'"; c.fillText("WAS EIN MANN", w / 2, 160); c.fillText("SAGT, BLEIBT", w / 2, 245); c.fillStyle = "#e2232b"; c.fillText("STEHEN.", w / 2, 335); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
  const g = new THREE.Group(); g.position.set(-7.2, 0, -5.5); g.rotation.y = 0.45; TOWN.add(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); p.position.set(0, 3.4, 0.08); g.add(p);
  plain(5.0, 3.2, 0.12, M("#2a2e36"), 0, 3.4, 0, g); for (const x of [-1.8, 1.8]) plain(0.18, 2.0, 0.18, M("#2a2e36"), x, 1.0, 0, g); }
// Bühne mit Banner
const STAGE = V(0, 0.7, -8.6);
{ plain(9, 0.7, 4.2, M("#c0262d", { roughness: 0.6 }), 0, 0.35, -8.6); plain(9.2, 0.08, 4.4, M("#f4f2ee"), 0, 0.72, -8.6, TOWN, false);
  const b = signMesh("WÄHLT HORST!", 8.6, 1.3, "#7a2bd6", "#ffe14a", 78, { border: "#ffe14a" }); b.position.set(0, 4.1, -10.6); TOWN.add(b); for (const x of [-4.3, 4.3]) plain(0.16, 4.8, 0.16, M("#3a3a42"), x, 2.4, -10.7);
  const fl = ["#e2232b", "#ffd23a", "#3db8ff", "#39c06a", "#ff5fa2"]; for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), M(fl[i % 5], { side: THREE.DoubleSide })); f.rotation.x = Math.PI; f.position.set(-4.1 + i * 0.63, 4.95 - Math.sin(i / 13 * Math.PI) * 0.3, -10.6); TOWN.add(f); } }
// Statue von mir (Gold) – wird zerstört
const GOLD = { skin: "#e0b04a", top: "#e0b04a", pants: "#e0b04a", hair: "#c99a36", shoe: "#c99a36", brow: "#b8892c" };
const MYST = V(7.4, 0, -3.6);
const MYPL = new THREE.Group(); MYPL.position.copy(MYST); TOWN.add(MYPL); plain(2.0, 1.7, 2.0, M("#e8e2d4"), 0, 0.85, 0, MYPL); { const s = signMesh("HELD DER FRAUENRECHTE", 1.9, 0.45, "#1f2a44", "#ffe14a", 64); s.position.set(0, 1.0, 1.01); MYPL.add(s); }
const MYSTAT = makeBlock({ seed: 42, ...GOLD, hairStyle: "short", beanie: true, scale: 0.95, lines: false }, TOWN);
const goldM = new THREE.MeshStandardMaterial({ color: "#e0b04a", metalness: 0.7, roughness: 0.3 }); MYSTAT.root.traverse((o) => { if (o.isMesh && o.material !== hiM && o.material !== eyeM) o.material = goldM; });
const CHUNKS = []; { const r = mulberry32(77); for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + r() * 0.25, 0), i % 3 ? goldM : M("#e8e2d4")); TOWN.add(m); CHUNKS.push({ m, v: V((r() - 0.5) * 7, 3 + r() * 6, (r() - 0.2) * 6), y0: 1.8 + r() * 2.4, x0: (r() - 0.5) * 1.2, z0: (r() - 0.5) * 1.0, rs: r() * 9 }); } }
// ---------- Stadtbibliothek ----------
const LIB = building(14, 30, -12, 0, 8, "#efe0bd", { skipGround: true, roof: "#c0563a" });
{ const s = signMesh("STADTBIBLIOTHEK", 7, 1.1, "#5a3220", "#ffe9c2", 100, { border: "#c9a24a" }); s.position.set(22, 4.6, 0.06); TOWN.add(s);
  for (const x of [19.4, 24.6]) { const c = cyl(0.35, 0.4, 4.0, M("#f4efe2"), 20); c.position.set(x, 2.0, 0.6); c.castShadow = true; TOWN.add(c); }
  plain(6.2, 0.5, 2.0, M("#e8e2d4"), 22, 0.25, 0.8); plain(2.2, 3.2, 0.1, M("#2a1a10"), 22, 1.6, 0.02); }
const DOOR = new THREE.Group(); DOOR.position.set(21.0, 0.5, 0.12); TOWN.add(DOOR);
{ const d = box(1.9, 2.9, 0.12, M("#7a4a26", { roughness: 0.6 }), 0.03); d.position.set(0.95, 1.45, 0); d.castShadow = true; DOOR.add(d); const k = sph(0.08, M("#d8c070", { metalness: 1, roughness: 0.3 })); k.position.set(1.7, 1.4, 0.1); DOOR.add(k); }
// ---------- Notrufsäulen ----------
function sosPost(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; TOWN.add(g); const p = cyl(0.12, 0.14, 2.0, M("#f4f2ee"), 14); p.position.y = 1.0; g.add(p);
  const h = box(0.6, 0.8, 0.4, M("#e2232b", { roughness: 0.4 }), 0.1); h.position.y = 2.2; g.add(h); const b = sph(0.16, NEON("#ff3344", 1.8), 16); b.position.set(0, 2.15, 0.2); b.scale.z = 0.5; g.add(b);
  const s = signMesh("SOS", 0.5, 0.2, "#e2232b", "#ffffff", 150); s.position.set(0, 2.5, 0.21); g.add(s); const gl = glow("#ff4050", 1.2, 0.6); gl.position.set(0, 2.15, 0.35); g.add(gl); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
const SOS = sosPost(12.2, 2.9, 0); sosPost(-10.6, 2.9); sosPost(34, 13.2, Math.PI); sosPost(-34, 13.2, Math.PI);
// ---------- Gratis-Plakate + Automat (Südseite) ----------
building(-8, 8, 16.5, 28, 9, "#ff8fab", { front: -1, skipGround: true });
{ const p1 = signMesh("BINDEN GRATIS", 2.6, 3.2, "#ff3d9a", "#ffffff", 120, { border: "#ffffff" }); const p2 = signMesh("TAMPONS GRATIS", 2.6, 3.2, "#7a3cff", "#ffffff", 110, { border: "#ffffff" });
  for (const [p, x] of [[p1, -3.2], [p2, -0.2]]) { p.position.set(x, 2.1, 16.44); p.rotation.y = Math.PI; TOWN.add(p); }
  const vm = box(1.5, 2.6, 0.9, M("#ff5fa2", { roughness: 0.4 }), 0.12); vm.position.set(3.2, 1.3, 15.9); vm.castShadow = true; TOWN.add(vm); const gl = box(1.0, 1.3, 0.05, M("#cfefff", { emissive: "#bfe8ff", emissiveIntensity: 0.6 }), 0.03); gl.position.set(3.2, 1.6, 15.43); TOWN.add(gl);
  const s = signMesh("GRATIS", 1.3, 0.35, "#ffffff", "#ff3d9a", 140); s.position.set(3.2, 2.45, 15.43); s.rotation.y = Math.PI; TOWN.add(s); }
// ---------- Selbstverteidigung im Park ----------
ground(14, 9, 41, -6, "#6dbd50");
for (let i = 0; i < 4; i++) plain(2.4, 0.1, 2.4, M(i % 2 ? "#3d6bff" : "#2a52d6", { roughness: 0.8 }), 36 + i * 2.6, 0.06, -5, TOWN, false);
{ const s = signMesh("SELBSTVERTEIDIGUNG – GRATIS", 7, 1.0, "#ffffff", "#e2232b", 72, { border: "#e2232b" }); s.position.set(40, 2.6, -9.2); TOWN.add(s); for (const x of [36.8, 43.2]) plain(0.14, 3.1, 0.14, M("#3a3a42"), x, 1.55, -9.25); }
// ---------- Bank mit Regenwolke ----------
const BENCH = V(48.5, 0, 1.6);
{ const g = new THREE.Group(); g.position.copy(BENCH); TOWN.add(g); const m = M("#7a4a2a"); const s = box(2.0, 0.1, 0.55, m, 0.03); s.position.y = 0.48; g.add(s); const b = box(2.0, 0.5, 0.08, m, 0.03); b.position.set(0, 0.85, -0.25); g.add(b); for (const x of [-0.85, 0.85]) { const l = box(0.08, 0.48, 0.5, M("#333")); l.position.set(x, 0.24, 0); g.add(l); } g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const RAIN = new THREE.Group(); TOWN.add(RAIN);
{ const cm = M("#7d8794", { roughness: 1 }); for (let i = 0; i < 7; i++) { const b = sph(0.35 + (i % 3) * 0.12, cm, 16); b.position.set((i - 3) * 0.3, Math.sin(i * 1.7) * 0.12, Math.cos(i * 2.3) * 0.2); RAIN.add(b); } }
const DROPS = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.018, 0.14, 2, 6), new THREE.MeshStandardMaterial({ color: "#8fc8ff", roughness: 0.2 }), 40); DROPS.frustumCulled = false; RAIN.add(DROPS);
// ---------- weitere Häuser, Laternen, Bäume ----------
building(-70, -46, -12, 0, 11, "#f6b26b"); building(48, 66, -12, 0, 12, "#93c47d", { door: 2 }); building(67, 84, -12, 0, 9, "#6fa8dc");
[[-46, -31, 11, "#f6b26b"], [-30, -15, 8, "#8e7cc3"], [-14, -9, 10, "#76d7c4"], [9, 24, 12, "#ffd966"], [25, 40, 10, "#a4c2f4"], [41, 58, 13, "#c27ba0"]].forEach(([a, b, h, c]) => building(a, b, 16.5, 28, h, c, { front: -1, door: 1 }));
for (const x of [-40, -12, 9, 32, 46]) lamp(x, 3.75); for (const x of [-36, -16, 12, 30]) lamp(x, 12.3);
for (const [x, z] of [[-48, 3.2], [-11.5, -22], [11.5, -22], [13, -3], [33, -11], [46.5, -11], [-24, 13], [26, 13]]) tree(x, z, 1.0, x * 3 + z);
// =====================================================================
// Innenräume unter der Welt (y = -200)
// =====================================================================
function room(gx, w, d, h, floorM, wallM, parent) { const g = new THREE.Group(); g.position.set(gx, -200, 0); TOWN.add(g); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorM); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
  const mk = (W, H, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wallM); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); return p; };
  mk(w, h, 0, h / 2, -d / 2, 0); mk(d, h, -w / 2, h / 2, 0, Math.PI / 2); mk(d, h, w / 2, h / 2, 0, -Math.PI / 2); mk(w, h, 0, h / 2, d / 2, Math.PI); const c = mk(w, d, 0, h, 0, 0); c.rotation.x = Math.PI / 2;
  const L = new THREE.PointLight("#fff2dc", 22, 20, 1.2); L.position.set(0, h - 0.4, 0.5); g.add(L); return g; }
const woodTex = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(6); for (let x = 0; x < w; x += 32) { c.fillStyle = `hsl(30,${40 + r() * 10}%,${52 + r() * 8}%)`; c.fillRect(x, 0, 32, h); c.fillStyle = "rgba(60,30,10,.35)"; c.fillRect(x, 0, 2, h); } }, [5, 5]);
const brickTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#b9b2a6"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { c.fillStyle = `hsl(30,${6 + r() * 6}%,${66 + r() * 8}%)`; c.fillRect(x + 3, y + 3, 58, 26); } }, [3, 2]);
// Klassenzimmer
const CLASS = room(0, 10, 9, 3.6, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff4d6", { roughness: 0.9, side: THREE.DoubleSide }));
{ const bb = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.6), new THREE.MeshStandardMaterial({ map: canvasTex(512, 186, (c, w, h) => { c.fillStyle = "#2d5a3a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a5a2a"; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.fillStyle = "#f4f2ee"; c.font = "700 54px 'Lilita One'"; c.textAlign = "center"; c.fillText("MATHE: 2x + 3 = 11", w / 2, 82); c.font = "700 36px 'Lilita One'"; c.fillText("(x = 4)", w / 2, 140); }), roughness: 0.8 }));
  bb.position.set(0, 1.9, -4.48); CLASS.add(bb);
  for (const x of [-4.98]) for (const z of [-2, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), M("#bfe6ff", { emissive: "#dff3ff", emissiveIntensity: 0.8 })); w.position.set(x + 0.01, 2.0, z); w.rotation.y = Math.PI / 2; CLASS.add(w); } }
const DESKS = []; for (let r2 = 0; r2 < 2; r2++) for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(-2.6 + k * 2.6, 0, -1.0 + r2 * 2.2); CLASS.add(g); const t = box(1.3, 0.07, 0.7, M("#d8b07a"), 0.02); t.position.y = 0.72; g.add(t); for (const [a, b] of [[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]]) { const l = cyl(0.03, 0.03, 0.72, M("#6a7078"), 6); l.position.set(a, 0.36, b); g.add(l); }
  const ch = new THREE.Group(); ch.position.set(0, 0, 0.62); g.add(ch); const s = box(0.5, 0.06, 0.45, M("#3d6bff"), 0.02); s.position.y = 0.42; ch.add(s); const bk = box(0.5, 0.5, 0.05, M("#3d6bff"), 0.02); bk.position.set(0, 0.7, 0.22); ch.add(bk); DESKS.push(g); }
// Zelle (mit Strichliste) – auch Säuglingsstation mit Gitterbett
const CELL = room(40, 4.4, 7, 3.2, new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9, side: THREE.DoubleSide }));
{ const gm = M("#2e3238", { metalness: 0.7, roughness: 0.35 }); for (let i = 0; i < 12; i++) { const b = cyl(0.045, 0.045, 3.2, gm, 8); b.position.set(-2.1 + i * 0.38, 1.6, 1.0); CELL.add(b); } const hb = box(4.4, 0.1, 0.1, gm); hb.position.set(0, 2.6, 1.0); CELL.add(hb);
  const tally = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.0), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 256, (c, w, h) => { c.strokeStyle = "#222"; c.lineWidth = 7; for (let g = 0; g < 3; g++) { for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(40 + g * 150 + k * 24, 30); c.lineTo(36 + g * 150 + k * 24, 120); c.stroke(); } c.beginPath(); c.moveTo(20 + g * 150, 110); c.lineTo(130 + g * 150, 40); c.stroke(); } c.fillStyle = "#222"; c.font = "700 74px 'Lilita One'"; c.textAlign = "center"; c.fillText("15 JAHRE", w / 2, 220); }) }));
  tally.position.set(0.4, 2.0, -3.48); CELL.add(tally); const bed = box(1.0, 0.35, 2.2, M("#6a7078"), 0.05); bed.position.set(-1.6, 0.35, -1.6); CELL.add(bed); const mat = box(0.95, 0.15, 2.1, M("#f4f2ee"), 0.06); mat.position.set(-1.6, 0.6, -1.6); CELL.add(mat); }
const CRIB = new THREE.Group(); CRIB.position.set(0.75, 0, -1.2); CELL.add(CRIB);
{ const wm = M("#f4f2ee"); const base = box(1.3, 0.12, 0.8, wm, 0.03); base.position.y = 0.55; CRIB.add(base); const mt = box(1.2, 0.12, 0.72, M("#8fd0ff"), 0.05); mt.position.y = 0.66; CRIB.add(mt);
  for (let i = 0; i <= 9; i++) for (const z of [-0.4, 0.4]) { const b = cyl(0.025, 0.025, 0.75, M("#2e3238", { metalness: 0.6 }), 6); b.position.set(-0.62 + i * 0.138, 0.9, z); CRIB.add(b); } for (const z of [-0.4, 0.4]) { const r = box(1.3, 0.06, 0.06, M("#2e3238")); r.position.set(0, 1.27, z); CRIB.add(r); } }
// =====================================================================
// Figuren
// =====================================================================
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
const numTex = new Map(); function numPlate(c, txt) { if (!numTex.has(txt)) numTex.set(txt, canvasTex(256, 128, (x, w, h) => { x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h); x.fillStyle = "#151a24"; x.font = "700 86px 'Lilita One'"; x.textAlign = "center"; x.fillText(txt, w / 2, 96); }));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), new THREE.MeshStandardMaterial({ map: numTex.get(txt), roughness: 0.6 })); p.position.set(0, 1.72, 0.37); c.root.add(p); return p; }
const ORANGE = { top: "#ff8a1e", pants: "#ff8a1e", shoe: "#f4f2ee" };
const ME = tagShadow(makeBlock({ seed: 42, ...ORANGE, skin: "#f2c9a0", hair: "#5a3a1e", hairStyle: "short", beanie: true, hatCol: "#ffd23a", scale: 0.62 }, TOWN)); numPlate(ME, "M-042");
const MEDAL = new THREE.Group(); { const d = cyl(0.16, 0.16, 0.04, M("#e0b04a", { metalness: 0.9, roughness: 0.25 }), 20); d.rotation.x = Math.PI / 2; d.position.set(0, 1.55, 0.4); MEDAL.add(d); for (const s of [-1, 1]) { const r = box(0.08, 0.4, 0.02, M("#e2232b"), 0.01); r.position.set(s * 0.1, 1.82, 0.38); r.rotation.z = s * 0.35; MEDAL.add(r); } ME.root.add(MEDAL); }
const HAMMER = new THREE.Group(); { const h = cyl(0.05, 0.05, 1.4, M("#7a4a26"), 8); h.position.y = -0.3; HAMMER.add(h); const hd = box(0.5, 0.28, 0.28, M("#5a5f68", { metalness: 0.7, roughness: 0.3 }), 0.04); hd.position.y = 0.4; HAMMER.add(hd); HAMMER.position.set(0, -1.0, 0.1); HAMMER.rotation.x = Math.PI / 2; ME.arms[1].add(HAMMER); }
const PAD = box(0.9, 1.1, 0.4, M("#e2232b", { roughness: 0.6 }), 0.18); PAD.position.set(0, 1.6, 0.6); ME.root.add(PAD);
const CHECK = new THREE.Group(); { const t = canvasTex(640, 280, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#39c06a"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#1f2a44"; c.font = "700 52px 'Lilita One'"; c.textAlign = "left"; c.fillText("FRAUEN-HILFSWERK", 40, 80); c.font = "700 104px 'Lilita One'"; c.fillStyle = "#1a8a3a"; c.fillText("1.000.000 €", 40, 200); c.font = "italic 34px serif"; c.fillStyle = "#555"; c.fillText("Unterschrift: M-042", 340, 252); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); CHECK.add(p); const b = box(3.24, 1.44, 0.05, M("#e8e8e8")); b.position.z = -0.04; CHECK.add(b); TOWN.add(CHECK); }
const BABY = tagShadow(makeBlock({ seed: 3, ...ORANGE, skin: "#f6d2b0", hairStyle: "bald", hair: "#c8a070", scale: 0.26 }, TOWN)); numPlate(BABY, "M-1");
const SHORTY = tagShadow(makeBlock({ seed: 51, ...ORANGE, skin: "#e8b896", hair: "#2a1a12", hairStyle: "curls", scale: 0.48 }, TOWN)); numPlate(SHORTY, "M-314");
const GUARDO = (seed, hair, skin) => ({ seed, top: "#1f3a6a", pants: "#1f3a6a", shoe: "#1c1c20", skin, hair, hairStyle: "bun", officerCap: true, capCol: "#1f3a6a", scale: 0.63 });
const GUARD = [tagShadow(makeBlock(GUARDO(61, "#e8c26a", "#f2c9a0"), TOWN)), tagShadow(makeBlock(GUARDO(62, "#2a1a12", "#b07a55"), TOWN))];
const TAPEMAN = tagShadow(makeBlock({ seed: 70, ...ORANGE, skin: "#d9a07a", hair: "#1a1410", hairStyle: "short", beard: true, scale: 0.62 }, TOWN)); numPlate(TAPEMAN, "M-208");
{ const tm = M("#c8c4bc", { roughness: 0.9 }); const f = TAPEMAN.mouth.parent; for (const s of [-1, 1]) { const t = box(0.26, 0.05, 0.02, tm, 0.01); t.position.set(0, -0.2, 0.47); t.rotation.z = s * 0.45; f.add(t); } }
const BRO = tagShadow(makeBlock({ seed: 81, top: "#3db8ff", pants: "#2c3446", skin: "#f2c9a0", hair: "#5a3a1e", hairStyle: "short", scale: 0.42 }, TOWN));
const DINO = new THREE.Group(); { const m = M("#39c06a", { roughness: 0.5 }); const b = sph(0.2, m); b.scale.set(1, 0.8, 1.4); DINO.add(b); const h = sph(0.13, m); h.position.set(0, 0.16, 0.26); DINO.add(h); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 10), m); tl.rotation.x = -Math.PI / 2; tl.position.z = -0.35; DINO.add(tl); for (const z of [-0.1, 0.05, 0.18]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 6), M("#ffd23a")); sp.position.set(0, 0.17, z); DINO.add(sp); } DINO.position.set(0, -1.2, 0.15); BRO.arms[1].add(DINO); }
const GIRL = tagShadow(makeBlock({ seed: 82, top: "#ff8ad8", pants: "#7a3cff", skin: "#f6d2b0", hair: "#e8c26a", hairStyle: "pigtails", scale: 0.42 }, TOWN));
{ const t = canvasTex(128, 128, (c) => { c.font = "96px Emoji, sans-serif"; c.textAlign = "center"; c.fillText("🦄", 64, 100); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.position.set(0, 1.62, 0.37); GIRL.root.add(p); }
const KIDS = [["#ffd23a", "#2a1a12", "short"], ["#39c06a", "#a8642e", "pigtails"], ["#e2232b", "#1a1410", "curls"], ["#7a3cff", "#e8c26a", "bun"]].map(([top, hair, hs], i) => tagShadow(makeBlock({ seed: 90 + i, top, pants: "#2c3446", skin: SKINS[i * 2 + 1], hair, hairStyle: hs, scale: 0.42 }, TOWN)));
const TEACHER = tagShadow(makeBlock({ seed: 95, top: "#c0392b", pants: "#2c3446", skin: "#e8b896", hair: "#6a3e1e", hairStyle: "bun", glasses: true, coatLen: 1.4, scale: 0.62 }, TOWN));
const BROBIG = tagShadow(makeBlock({ seed: 83, ...ORANGE, skin: "#f2c9a0", hair: "#5a3a1e", hairStyle: "short", beard: true, scale: 0.62 }, TOWN)); numPlate(BROBIG, "M-115");
const UNCLE = tagShadow(makeBlock({ seed: 84, top: "#6a4a2a", pants: "#3a3228", skin: "#e8b896", hair: "#8a8a8a", hairStyle: "bald", mustache: true, flatCap: "#4a3a2a", scale: 0.62 }, TOWN));
const LADYB = tagShadow(makeBlock({ seed: 85, top: "#7a3cff", pants: "#7a3cff", coatLen: 1.4, skin: "#c99772", hair: "#1a1410", hairStyle: "bun", scale: 0.6 }, TOWN));
const BOOKS = new THREE.Group(); ["#e2232b", "#3d6bff", "#ffd23a", "#39c06a"].forEach((c, i) => { const b = box(0.55, 0.12, 0.4, M(c), 0.02); b.position.set(Math.sin(i) * 0.04, i * 0.125, 0); BOOKS.add(b); }); BOOKS.position.set(0, 1.45, 0.55); LADYB.root.add(BOOKS);
const WOMEN = [["#ff5fa2", "#e8c26a", "long"], ["#3ad6a0", "#2a1a12", "bun"], ["#ffd23a", "#a8642e", "pigtails"], ["#3db8ff", "#1a1410", "long"], ["#e2232b", "#6a3e1e", "curls"], ["#7a3cff", "#d8b060", "long"], ["#ff8a5a", "#2a1a12", "bun"], ["#39c06a", "#8a4a2a", "long"]]
  .map(([top, hair, hs], i) => tagShadow(makeBlock({ seed: 200 + i, top, pants: i % 2 ? "#2c3446" : "#f4f2ee", shoe: "#f4f2ee", skin: SKINS[(i * 3) % 9], hair, hairStyle: hs, coatLen: i % 3 === 0 ? 1.3 : undefined, scale: 0.58 + (i % 3) * 0.02 }, TOWN)));
const MEN = [0, 1, 2].map((i) => tagShadow(makeBlock({ seed: 300 + i, ...ORANGE, skin: SKINS[i * 3 + 2], hair: "#2a1a12", hairStyle: i ? "short" : "bald", scale: 0.62 }, TOWN)));
MEN.forEach((c, i) => numPlate(c, "M-" + (17 + i * 41)));
// ---------- Erweiterung (Verlängerung auf > 1 min) ----------
// Blumenstrauß
const FLOWERS = new THREE.Group(); { const st = M("#3a9a3a"); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.08 : 0; const s = cyl(0.012, 0.012, 0.45, st, 5); s.position.set(Math.cos(a) * r * 0.5, 0.2, Math.sin(a) * r * 0.5); FLOWERS.add(s); const b = sph(0.07, M(["#ff3d6e", "#ffd23a", "#ff8ad8", "#e2232b"][i % 4]), 10); b.position.set(Math.cos(a) * r, 0.45, Math.sin(a) * r); FLOWERS.add(b); }
  const w = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12, 1, true), M("#f4f2ee", { side: THREE.DoubleSide })); w.rotation.x = Math.PI; w.position.y = 0.22; FLOWERS.add(w); TOWN.add(FLOWERS); }
// Café-Tisch für Opa & Oma
const OPAT = V(34.6, 0, 2.2); table(OPAT.x, OPAT.z); chair(OPAT.x - 0.85, OPAT.z, Math.PI / 2); chair(OPAT.x + 0.85, OPAT.z, -Math.PI / 2);
const PLATE = cyl(0.2, 0.17, 0.03, M("#ffffff", { roughness: 0.3 }), 20); TOWN.add(PLATE);
// Spülstation + Spendenbox im Hof
const SINK = V(-23.5, 0, -6.5);
{ plain(2.6, 0.95, 0.9, M("#c9ced6", { metalness: 0.5, roughness: 0.35 }), SINK.x, 0.475, SINK.z); const w = box(1.0, 0.05, 0.6, M("#6fb8ff", { roughness: 0.1 })); w.position.set(SINK.x - 0.4, 0.94, SINK.z); TOWN.add(w);
  const pm = M("#ffffff", { roughness: 0.3 }); for (let i = 0; i < 14; i++) { const p = cyl(0.2, 0.17, 0.03, pm, 20); p.position.set(SINK.x + 0.75, 0.97 + i * 0.045, SINK.z + Math.sin(i) * 0.02); TOWN.add(p); }
  const s = signMesh("SPÜLDIENST", 2.0, 0.45, "#3d6bff", "#ffffff", 90); s.position.set(SINK.x, 0.6, SINK.z + 0.46); TOWN.add(s); }
const DBOX = V(-19.5, 0, -6.5);
{ plain(1.4, 1.2, 1.0, M("#ff3d9a", { roughness: 0.5 }), DBOX.x, 0.6, DBOX.z); plain(0.7, 0.04, 0.1, M("#222"), DBOX.x, 1.21, DBOX.z);
  const s = signMesh("SPENDEN", 1.38, 0.5, "#ffffff", "#ff3d9a", 52); s.position.set(DBOX.x, 0.75, DBOX.z + 0.51); TOWN.add(s); }
const billTex = canvasTex(128, 64, (c, w, h) => { c.fillStyle = "#8fd18a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#2f7a2a"; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#2f7a2a"; c.font = "700 40px 'Lilita One'"; c.textAlign = "center"; c.fillText("50 €", w / 2, 46); });
const BILLS = []; for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: 0.7 })); TOWN.add(b); BILLS.push(b); }
const STACK = box(0.36, 0.2, 0.18, new THREE.MeshStandardMaterial({ map: billTex, roughness: 0.7 }), 0.02);
// Buch mit leeren Seiten
const BOOK = new THREE.Group(); { const t = canvasTex(400, 560, (c, w, h) => { c.fillStyle = "#7a2bd6"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.font = "700 50px 'Lilita One'"; c.textAlign = "center"; ["WIE MAN", "ALS MANN", "EINFACH", "MAL STILL", "IST"].forEach((l, i) => c.fillText(l, w / 2, 110 + i * 70)); c.font = "700 32px 'Lilita One'"; c.fillStyle = "#ffffff"; c.fillText("von M-042", w / 2, 500); });
  const b = box(0.5, 0.7, 0.08, M("#5a1ea8"), 0.02); BOOK.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.68), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); f.position.z = 0.042; BOOK.add(f); TOWN.add(BOOK); }
const OPENBOOK = new THREE.Group(); { const pm = M("#fbf8f0", { roughness: 0.8, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), pm); p.position.x = s * 0.255; p.rotation.y = -s * 0.18; OPENBOOK.add(p); } const sp = box(0.04, 0.7, 0.04, M("#5a1ea8")); OPENBOOK.add(sp); TOWN.add(OPENBOOK); }
// Figuren: Opa, Oma, Bürgermeisterin
const OPA = tagShadow(makeBlock({ seed: 401, top: "#8a6a4a", pants: "#4a4238", skin: "#efc2a0", hair: "#e8e0d0", hairStyle: "bald", mustache: true, glasses: true, scale: 0.6 }, TOWN));
const OMA = tagShadow(makeBlock({ seed: 402, top: "#b07ac0", pants: "#6a5a7a", coatLen: 1.3, skin: "#f2c9a0", hair: "#e8e0d0", hairStyle: "bun", glasses: true, scale: 0.57 }, TOWN));
const MAYOR = tagShadow(makeBlock({ seed: 403, top: "#c0262d", pants: "#2c3446", coatLen: 1.35, skin: "#c99772", hair: "#1a1410", hairStyle: "bun", pearls: true, scale: 0.62 }, TOWN));
{ const s = box(0.18, 1.25, 0.05, M("#ffd23a", { metalness: 0.4, roughness: 0.4 }), 0.02); s.position.set(0, 1.62, 0.37); s.rotation.z = 0.6; MAYOR.root.add(s); }
// Tränen der Wärterinnen
const TEARM = new THREE.MeshStandardMaterial({ color: "#7fd0ff", roughness: 0.05, emissive: "#2a7fbf", emissiveIntensity: 0.4 });
GUARD.forEach((g) => { g.tears = [-1, 1].map((s) => { const q = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), TEARM); q.scale.set(0.8, 1.3, 0.6); g.mouth.parent.add(q); q.userData.s = s; return q; }); });

// =====================================================================
// Video 44 „Stirn“: Alles, was ein Mann sagt, bleibt auf seiner Stirn stehen.
// Neue Orte (Bad, Küche, Büro unter der Welt), Bushaltestelle, Steuer-Plakat, Figuren, Stirn-Schrift.
// =====================================================================
// alte Requisiten aus Video 42 ausblenden
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
const OLD = blocks.filter((c) => c !== LADY);
// ---------- Stirn-Schrift ----------
function brTex(text, col = "#111", bg = null) {
  return canvasTex(1024, 256, (c, w, h) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
    const words = text.split(" "); let lines = [text], fs = 150; const fit = (ls, f) => { c.font = `700 ${f}px 'Lilita One'`; return ls.every((l) => c.measureText(l).width < w * 0.94) && ls.length * f * 1.02 < h * 0.98; };
    for (let n = 1; n <= 4; n++) { const per = Math.ceil(words.length / n); const ls = []; for (let i = 0; i < words.length; i += per) ls.push(words.slice(i, i + per).join(" ")); let f = 170; while (f > 30 && !fit(ls, f)) f -= 4; if (n === 1 || f > fs) { fs = f; lines = ls; } if (f >= 120) break; }
    c.font = `700 ${fs}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    lines.forEach((l, i) => { const y = h / 2 + (i - (lines.length - 1) / 2) * fs * 1.0; c.lineWidth = fs * 0.16; c.strokeStyle = "rgba(255,255,255,.85)"; c.strokeText(l, w / 2, y); c.fillStyle = col; c.fillText(l, w / 2, y); }); });
}
// Text auf die Stirn kleben (Gesichtsraum: Brauen bei y 0.24, Kopfradius ~0.52)
function brow(c, text, col = "#111", o = {}) {
  const face = c.mouth.parent; const r = o.r || 0.47, hh = o.h || 0.2, a = o.a || 0.78;
  const g = new THREE.CylinderGeometry(r, r, hh, 32, 1, true, -a, 2 * a);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: brTex(text, col, o.bg), transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(0, o.y || 0.36, -0.04); m.rotation.x = -0.12; face.add(m); m.visible = false; (c.brows2 ||= []).push(m); return m;
}
// ---------- Räume unter der Welt ----------
const tileT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e8f2f4"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8d6da"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); }, [4, 2]);
const BATH = room(80, 5, 5, 3.0, M("#c8d0d4", { roughness: 0.5 }), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.5, side: THREE.DoubleSide }));
{ plain(1.4, 0.9, 0.6, M("#f4f2ee", { roughness: 0.3 }), 0, 0.45, -2.2, BATH); const mi = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshStandardMaterial({ color: "#bcd8e8", metalness: 0.9, roughness: 0.05 })); mi.position.set(0, 1.75, -2.48); BATH.add(mi);
  plain(0.08, 0.3, 0.08, M("#c8ccd0", { metalness: 0.8 }), 0, 1.05, -2.35, BATH); }
const SPONGE = box(0.22, 0.12, 0.14, M("#ffd23a", { roughness: 0.95 }), 0.03); TOWN.add(SPONGE);
const FOAM = new THREE.Group(); for (let i = 0; i < 9; i++) { const b = sph(0.05 + (i % 3) * 0.02, M("#ffffff", { roughness: 0.3 }), 10); b.position.set((i % 3 - 1) * 0.09, Math.floor(i / 3) * 0.06, 0); FOAM.add(b); } TOWN.add(FOAM);
const KITCH = room(120, 7, 6, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#7ab8a0", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.6, KITCH); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.6, KITCH); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.75, KITCH);
  const t = cyl(0.7, 0.7, 0.06, M("#d8b07a"), 28); t.position.set(1.2, 0.78, 0.4); KITCH.add(t); const p = cyl(0.06, 0.06, 0.76, M("#5a3a24"), 8); p.position.set(1.2, 0.39, 0.4); KITCH.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#cfe8ff", { emissive: "#e6f4ff", emissiveIntensity: 0.9 })); w.position.set(3.48, 1.8, -0.5); w.rotation.y = -Math.PI / 2; KITCH.add(w);
  const fr = canvasTex(256, 200, (c, w2, h2) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w2, h2); c.fillStyle = "#e2232b"; c.font = "700 64px 'Lilita One'"; c.textAlign = "center"; c.fillText("♥ 20 JAHRE ♥", w2 / 2, 120); });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.78), new THREE.MeshStandardMaterial({ map: fr })); pic.position.set(1.6, 1.9, -2.98); KITCH.add(pic); }
const OFFICE = room(160, 7, 6, 3.0, M("#8a8f98", { roughness: 0.8 }), M("#eef0f2", { roughness: 0.9, side: THREE.DoubleSide }));
{ plain(2.4, 0.08, 1.2, M("#f4f2ee", { roughness: 0.3 }), 0, 0.78, -0.8, OFFICE); for (const x of [-1.1, 1.1]) plain(0.06, 0.78, 1.1, M("#333"), x, 0.39, -0.8, OFFICE);
  plain(0.5, 0.35, 0.05, M("#151515"), 0.5, 1.0, -1.1, OFFICE); const s = signMesh("PERSONALABTEILUNG", 3.0, 0.45, "#1f2a44", "#ffffff", 70); s.position.set(0, 2.4, -2.98); OFFICE.add(s);
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), M("#6a4022")); dr.position.set(-3.48, 1.1, 1.2); dr.rotation.y = Math.PI / 2; OFFICE.add(dr); const ex = signMesh("AUSGANG", 0.9, 0.3, "#1aa84a", "#ffffff", 80); ex.position.set(-3.47, 2.45, 1.2); ex.rotation.y = Math.PI / 2; OFFICE.add(ex); }
chair(160, 0.55, Math.PI); chair(160, -1.85, 0); TOWN.children.slice(-2).forEach((g) => (g.position.y = -200));
// ---------- Bushaltestelle (Südseite) ----------
const BUS = V(-2, 0, 15.3);
{ const g = new THREE.Group(); g.position.copy(BUS); TOWN.add(g); const fm = M("#2e3440", { metalness: 0.5, roughness: 0.4 }); for (const x of [-1.9, 1.9]) plain(0.1, 2.6, 0.1, fm, x, 1.3, 0.55, g); plain(4.2, 0.1, 1.5, fm, 0, 2.62, 0, g);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.2), new THREE.MeshStandardMaterial({ color: "#bfe0ff", transparent: true, opacity: 0.25, roughness: 0.05 })); gl.position.set(0, 1.45, 0.62); g.add(gl);
  plain(3.0, 0.08, 0.45, M("#c0392b"), 0, 0.5, 0.3, g); for (const x of [-1.3, 1.3]) plain(0.08, 0.5, 0.08, fm, x, 0.25, 0.3, g);
  const s = signMesh("H", 0.6, 0.6, "#ffd23a", "#1a7a2a", 120); s.position.set(2.4, 2.6, 0); g.add(s); plain(0.08, 2.6, 0.08, fm, 2.4, 1.3, -0.05, g); }
// Steuer-Plakat vorm Finanzamt
const TAXB = new THREE.Group(); { const t = canvasTex(512, 640, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#151a24"; c.font = "700 88px 'Lilita One'"; c.textAlign = "center"; c.fillText("STEUERN", w / 2, 110);
    c.fillStyle = "#e2232b"; c.beginPath(); c.moveTo(w / 2, 150); c.lineTo(w / 2 + 130, 330); c.lineTo(w / 2 + 55, 330); c.lineTo(w / 2 + 55, 470); c.lineTo(w / 2 - 55, 470); c.lineTo(w / 2 - 55, 330); c.lineTo(w / 2 - 130, 330); c.fill(); c.font = "700 120px 'Lilita One'"; c.fillText("+20 %", w / 2, 600); c.strokeStyle = "#151a24"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); p.position.set(0, 2.6, 0.07); TAXB.add(p); plain(2.6, 3.2, 0.1, M("#2a2e36"), 0, 2.6, 0, TAXB); for (const x of [-1, 1]) plain(0.14, 1.1, 0.14, M("#2a2e36"), x, 0.55, 0, TAXB);
  TAXB.position.set(-12.2, 0, 1.6); TAXB.rotation.y = 0.3; TOWN.add(TAXB); }
// Eiswagen-Sonne: Eis in der Hand
const ICE = new THREE.Group(); { const k = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 12), M("#d8a060")); k.rotation.x = Math.PI; ICE.add(k); const b = sph(0.08, M("#ff9ac8"), 14); b.position.y = 0.13; ICE.add(b); TOWN.add(ICE); }
const SWEAT = []; for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: "#9fd8ff", roughness: 0.05, transparent: true, opacity: 0.85 })); d.scale.set(0.7, 1.2, 0.6); SWEAT.push(d); }
// Herzen
const HEARTS = []; { const t = canvasTex(128, 128, (c) => { c.font = "100px Emoji, sans-serif"; c.textAlign = "center"; c.fillText("❤️", 64, 104); }); for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(0.25, 0.25, 1); TOWN.add(s); HEARTS.push(s); } }
const PHONE2 = RB(0.12, 0.22, 0.03, M("#111"), 0.02); TOWN.add(PHONE2);
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const WALK = [["#2e86c1", "#3a2214", "short", "SCHÖNES WETTER HEUTE"], ["#27ae60", "#1a1410", "bald", "WO IST MEIN HANDY?"], ["#e67e22", "#a8642e", "short", "ICH HAB HUNGER"], ["#8e44ad", "#6a3e1e", "bald", "BIN GLEICH DA"]]
  .map(([top, hair, hs, txt], i) => { const c = mk({ seed: 500 + i, top, pants: PANTC[i], skin: SKINS[i * 2 + 1], hair, hairStyle: hs, beard: i === 2, scale: 0.6 + (i % 2) * 0.02 }); c.txt = brow(c, txt); return c; });
const SCRUB = mk({ seed: 510, top: "#f4f2ee", pants: "#3a6ea5", skin: "#e8b896", hair: "#3a2214", hairStyle: "bald", scale: 0.6 }); SCRUB.txt = brow(SCRUB, "UPS, FALSCHE NUMMER");
const PAPA = mk({ seed: 511, top: "#3a6ea5", pants: "#3a3228", skin: "#efc2a0", hair: "#6a4a2a", hairStyle: "bald", mustache: true, scale: 0.63 }); PAPA.txt = brow(PAPA, "ICH LIEBE DICH", "#e2232b");
const MAMA = mk({ seed: 512, top: "#ff6b81", pants: "#4a2a3a", coatLen: 1.25, skin: "#f2c9a0", hair: "#a8642e", hairStyle: "bun", scale: 0.6 });
const MAYOR_O = { top: "#1f2a44", pants: "#1f2a44", suit: true, tie: "#e2232b", skin: "#f0c6a2", hair: "#9a9a9a", hairStyle: "bald", scale: 0.64 };
const HORST = mk({ seed: 513, ...MAYOR_O }); HORST.txt = brow(HORST, "ICH SENKE DIE STEUERN!");
const HORSTB = mk({ seed: 513, ...MAYOR_O, beanie: true, hatCol: "#3d6bff" }); HORSTB.txt = brow(HORSTB, "…STEUERN!", "#111", { y: 0.3, h: 0.12 });
[HORST, HORSTB].forEach((h) => { const s = box(0.18, 1.25, 0.05, M("#ffd23a", { metalness: 0.4, roughness: 0.4 }), 0.02); s.position.set(0, 1.62, 0.37); s.rotation.z = 0.6; h.root.add(s); });
const TYPO = [{ top: "#c0392b", pants: "#c0392b", stripes: true, hair: "#1a1410", hairStyle: "short", skin: "#e8b896" }, { top: "#f4f2ee", pants: "#2c3446", hair: "#d8b060", hairStyle: "short", skin: "#f2c9a0", chain: "#d8c070" }, { top: "#111114", pants: "#111114", hair: "#2a1a12", hairStyle: "bald", beard: true, skin: "#c99772" }];
const TXT3 = [["GEILE T***N!", "#e2232b"], ["#@%&*!! ███", "#111"], ["███ ██ ████!", "#111"]];
const TYP = TYPO.map((o, i) => { const c = mk({ seed: 520 + i, ...o, scale: 0.62 }); c.txt = brow(c, TXT3[i][0], TXT3[i][1]); return c; });
const TYPB = TYPO.map((o, i) => mk({ seed: 520 + i, ...o, balaclava: "#16161a", beard: false, scale: 0.62 }));
const SIS = mk({ seed: 530, top: "#ffd23a", pants: "#3db8ff", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#3a2214", hairStyle: "long", scale: 0.58, bag: "#7a1f24" });
const WALKW = mk({ seed: 531, top: "#39c06a", pants: "#2c3446", coatLen: 1.2, skin: "#c99772", hair: "#1a1410", hairStyle: "curls", scale: 0.6 });
const CHEFIN = mk({ seed: 532, top: "#1f2a44", pants: "#1f2a44", suit: true, tie: "#1f2a44", coatLen: 1.2, skin: "#e8b896", hair: "#e8c26a", hairStyle: "bun", glasses: true, scale: 0.62 });
const DATEW = mk({ seed: 533, top: "#e84393", pants: "#30336b", skin: "#f6d2b0", hair: "#1a1410", hairStyle: "long", scale: 0.59 });
const MUTTER = mk({ seed: 534, top: "#8a6a9a", pants: "#4a4238", coatLen: 1.35, skin: "#efc2a0", hair: "#9a9a9a", hairStyle: "bun", glasses: true, scale: 0.6 });
const ICHM = mk({ seed: 540, top: "#ff8a1e", pants: "#3a5a8a", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#6a3e1e", hairStyle: "short", scale: 0.56 }); ICHM.txt = brow(ICHM, "DU BIST DAS SCHÖNSTE, WAS ICH JE GESEHEN HABE", "#e2232b", { h: 0.24, y: 0.37 });
const LENA = mk({ seed: 541, top: "#7a5cff", pants: "#2c3446", shoe: "#f4f2ee", skin: "#f6d2b0", hair: "#c0502a", hairStyle: "long", scale: 0.54 });
const CROWD = Array.from({ length: 9 }, (_, i) => mk(randomLook(600 + i, { scale: 0.58 + (i % 3) * 0.02 })));
[BATH, KITCH, OFFICE].forEach((g) => g.children.forEach((o) => { if (o.isPointLight) { o.intensity = 4; o.position.z = 1.0; } }));

// =====================================================================
// Video 44 „Stirn“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const talkIn = (t, a, b) => (t >= a && t < b ? 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45 : 0);
const ALL = [...OLD, ...WALK, SCRUB, PAPA, MAMA, HORST, HORSTB, ...TYP, ...TYPB, SIS, WALKW, CHEFIN, DATEW, MUTTER, ICHM, LENA, ...CROWD];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const laughP = (c, t, k = 0) => { c.expr = "laugh"; c.arms[0].rotation.set(-0.5, 0, 0.5); c.arms[1].rotation.set(-1.5, 0, -0.2); c.neck.rotation.x = -0.25 + Math.sin(t * 14 + k) * 0.05; };
const shout = (c, t) => { c.expr = "laugh"; c.arms[1].rotation.set(-2.2, 0, -0.5); c.arms[0].rotation.set(-1.0, 0, 0.3); c.neck.rotation.x = -0.15; };
const handMouth = (c) => { c.arms[1].rotation.set(-2.55, 0, 0.55); c.neck.rotation.x = 0.1; c.expr = "fear"; };
// Stirn-Schrift einblenden (mit Pop)
function txtOn(c, t0, t) { const m = c.txt; if (!m) return; m.visible = t >= t0; const u = clamp((t - t0) / 0.18); m.scale.setScalar(t < t0 + 0.4 ? lerp(1.6, 1, ease.out(u)) : 1); }
const UG = -200, UGY = -200;
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; (c.brows2 || []).forEach((m) => (m.visible = false)); });
  SPONGE.visible = FOAM.visible = ICE.visible = PHONE2.visible = false; HEARTS.forEach((h) => (h.visible = false)); SWEAT.forEach((d) => d.parent && d.parent.remove(d));
  // 1) Passanten mit Sätzen auf der Stirn
  if (t < T.wort) WALK.forEach((c, i) => { const z = i % 2 ? 3.2 : 2.0, dir = i % 2 ? -1 : 1, x0 = [-5, 7, -9, 3][i]; walkTo(c, V(x0, 0, z), V(x0 + dir * 8, 0, z), -0.5, 3.5, t, 6.5); c.expr = i === 1 ? "fear" : "smile"; txtOn(c, -1, t); });
  // 2) Schrubben im Bad
  if (IN(T.wort - 0.1, T.papa, t)) { const c = at(SCRUB, 80, UG, -1.2, 0); c.expr = "angry"; const k = Math.sin(t * 16); c.arms[1].rotation.set(-2.7, 0, 0.45 + k * 0.12); c.arms[0].rotation.set(-0.3, 0, 0.2); txtOn(c, -1, t);
    SPONGE.visible = FOAM.visible = true; const h = headW(c); SPONGE.position.set(h.x + 0.36 + k * 0.06, h.y + 0.16, h.z + 0.4); SPONGE.rotation.set(0, 0, k * 0.3); FOAM.position.set(h.x + 0.3, h.y + 0.08, h.z + 0.44); }
  // 3) Papa & Mama in der Küche
  if (IN(T.papa - 0.1, T.mayor, t)) { const p = at(PAPA, 119.0, UG, 0.6, Math.PI / 2); p.expr = "smile"; p.talk = talkAmt(t, "O"); txtOn(p, T.liebeE - 0.05, t);
    const m = at(MAMA, 120.3, UG, 0.6, -Math.PI / 2); m.expr = "smile"; if (t > T.liebeE) { m.arms.forEach((a, i) => a.rotation.set(-1.4, 0, i ? 0.3 : -0.3)); }
    if (t > T.mama2) { const u = smooth(T.mama2, T.mama2 + 0.4, t); m.root.position.x -= 0.35 * u; m.root.rotation.x = 0.2 * u; m.neck.rotation.x = -0.35 * u; m.closed = u; p.closed = u * 0.8; p.neck.rotation.x = 0.15 * u;
      HEARTS.forEach((hh, i) => { const ph = (t * 0.7 + i / 8) % 1; hh.visible = true; const h = headW(p); hh.position.set(h.x + 0.6 + Math.sin(i * 2.1) * 0.3, h.y + 0.5 + ph * 1.2, h.z + Math.cos(i * 1.7) * 0.3); hh.material.opacity = 1 - ph; }); } }
  // 4) Wahlkampf
  if (IN(T.mayor - 0.1, T.mutze, t)) { const h = at(HORST, 0, 0.72, -8.4, 0); h.talk = talkAmt(t, "B"); txtOn(h, T.senkeE - 0.05, t);
    if (t < T.gestieg) { h.expr = "laugh"; h.arms[1].rotation.set(-2.8, 0, -0.2 + Math.sin(t * 5) * 0.15); h.arms[0].rotation.set(-0.8, 0, 0.4); }
    else { h.expr = "fear"; h.arms[0].rotation.set(-2.5, 0, 0.5); h.neck.rotation.x = 0.1; SWEAT.forEach((d, i) => { h.mouth.parent.add(d); const ph = (t * 1.2 + i * 0.27) % 1; d.position.set(-0.32 + i * 0.2, 0.3 - ph * 0.4, 0.42 - ph * 0.08); }); }
    CROWD.forEach((c, i) => { const x = -4 + (i % 5) * 2.0 + (i > 4 ? 1 : 0), z = -3.5 + Math.floor(i / 5) * 1.6; const p = at(c, x, 0, z, Math.atan2(-x, -8.4 - z)); if (t < T.gestieg) { p.expr = "smile"; p.arms[i % 2].rotation.set(-2.6, 0, i % 2 ? -0.3 : 0.3); p.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.06; } else { p.expr = "angry"; p.arms.forEach((a, k) => a.rotation.set(-0.9, 0, k ? 0.6 : -0.6)); } }); }
  // 5) Mütze im Sommer
  if (IN(T.mutze - 0.1, T.uberleg, t)) { const h = walkTo(HORSTB, V(2, 0, 2.8), V(9, 0, 2.8), T.mutze - 0.2, T.uberleg + 0.5, t, 5); HORSTB.expr = "fear"; txtOn(HORSTB, -1, t);
    SWEAT.forEach((d, i) => { HORSTB.mouth.parent.add(d); const ph = (t * 1.3 + i * 0.27) % 1; d.position.set(-0.3 + i * 0.2, 0.22 - ph * 0.4, 0.44 - ph * 0.08); });
    if (t > T.sommer) { ICE.visible = true; HORSTB.arms[1].rotation.set(-1.3, 0, 0.1); const p = handW(HORSTB, 1); ICE.position.set(p.x, p.y + 0.15, p.z + 0.1); } }
  // 6) Männer halten sich den Mund zu
  if (IN(T.uberleg - 0.1, T.fast, t)) [0, 1, 2].forEach((i) => { const c = WALK[i]; walkTo(c, V(-2 + i * 3, 0, 2.2 + (i % 2)), V(4 + i * 3, 0, 2.2 + (i % 2)), T.uberleg - 0.3, T.fast + 1, t, 6); handMouth(c); txtOn(c, -1, t); });
  // 7) Bushaltestelle
  if (IN(T.fast - 0.1, T.job, t)) {
    const t0 = at(TYP[0], BUS.x - 0.9, 0, BUS.z - 0.6, Math.PI + 0.15), t1 = sitAt(TYP[1], BUS.x + 0.4, 0.42, BUS.z + 0.25, Math.PI), t2 = at(TYP[2], BUS.x + 1.6, 0, BUS.z - 0.3, Math.PI - 0.5);
    [t0, t1, t2].forEach((c, i) => { c.expr = "smile"; c.neck.rotation.y = Math.sin(t * 0.7 + i) * 0.2; });
    t2.arms[0].rotation.set(-1.2, 0, 0.6); t0.arms.forEach((a, i) => a.rotation.set(0.2, 0, i ? -0.25 : 0.25));
    if (IN(T.ruft - 0.3, T.zack, t)) { shout(t0, t); t0.talk = talkAmt(t, "M"); t0.root.rotation.y = Math.PI - 0.6; }
    if (t >= T.zack) { t0.root.rotation.y = Math.PI + 0.15; t0.expr = t < T.kumpel ? "shock" : "fear"; t0.arms[0].rotation.set(-2.3, 0, 0.4); }
    txtOn(t0, T.ruftE - 0.02, t);
    if (t >= T.kumpel) { laughP(t1, t, 1); laughP(t2, t, 2); }
    if (t >= T.rufen) { shout(t1, t); shout(t2, t); t1.talk = 0.2 + Math.abs(Math.sin(t * 13)) * 0.4; t2.talk = 0.2 + Math.abs(Math.sin(t * 11 + 1)) * 0.4; }
    if (t >= T.dreien) { [t1, t2].forEach((c) => { resetPose(c); c.expr = "fear"; c.arms[1].rotation.set(-2.5, 0, 0.5); }); t1.legs.forEach((l) => (l.rotation.x = -1.45)); }
    txtOn(t1, T.rufen + 0.5, t); txtOn(t2, T.rufen + 0.85, t);
    // Schwester läuft vorbei, dreht sich um, lacht
    const s = walkTo(SIS, V(-14, 0, 13.0), V(12, 0, 13.0), T.schw - 0.6, T.dreien + 2.5, t, 6.5); SIS.expr = "neutral";
    if (t > T.ruftE && t < T.kumpel) { resetPose(SIS); SIS.root.rotation.y = -Math.PI / 2 - 0.2; SIS.expr = "angry"; SIS.root.position.x = lerp(-14, 12, clamp((T.ruftE - T.schw + 0.6) / (T.dreien + 2.5 - T.schw + 0.6))); }
    if (t >= T.kumpel) { laughP(SIS, t); SIS.neck.rotation.y = -1.0; } }
  // 8) Vorstellungsgespräch
  if (IN(T.job - 0.1, T.date, t)) { const c = sitAt(TYP[0], 160, UG + 0.45, 0.6, Math.PI); c.expr = t > T.tur ? "fear" : "smile"; txtOn(c, -1, t); c.arms.forEach((a) => a.rotation.set(-0.9, 0, 0));
    const f = sitAt(CHEFIN, 160, UG + 0.45, -1.9, 0); f.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); f.expr = t > T.chefin ? "squint" : "neutral"; if (t > T.chefin) f.neck.rotation.x = -0.1;
    if (t > T.tur) { at(CHEFIN, 160.3, UG, -1.7, 0.2); f.expr = "angry"; f.arms[0].rotation.set(-1.6, 0, 1.25); walkTo(TYP[0], V(160, UG, 0.9), V(156.9, UG, 1.2), T.tur + 0.2, T.date, t, 6); TYP[0].expr = "fear"; } }
  // 9) Date im Café
  if (IN(T.date - 0.1, T.dritte, t)) { const c = sitAt(TYP[1], OPAT.x - 0.85, 0.45, OPAT.z, Math.PI / 2); c.expr = "smile"; txtOn(c, -1, t); c.arms.forEach((a) => a.rotation.set(-1.2, 0, 0));
    const d = sitAt(DATEW, OPAT.x + 0.85, 0.45, OPAT.z, -Math.PI / 2); d.expr = "smile"; d.arms.forEach((a) => a.rotation.set(-1.1, 0, 0));
    if (t > T.taxi) { d.expr = "squint"; d.neck.rotation.x = -0.12; } if (t > T.taxi + 0.7) { at(DATEW, OPAT.x + 1.2, 0, OPAT.z + 0.3, 0.6); DATEW.expr = "angry"; POSE.phoneEar(DATEW, t); c.expr = "fear"; } }
  // 10) Der Dritte bei Mama
  if (IN(T.dritte - 0.1, T.haube, t)) { const c = walkTo(TYP[2], V(13.5, 0, 12.6), V(13.5, 0, 15.0), T.dritte - 0.1, T.mutter, t, 6); txtOn(TYP[2], -1, t); TYP[2].expr = t > T.mutter ? "fear" : "smile";
    if (t > T.mutter - 0.1) { const m = at(MUTTER, 13.5, 0, 16.15, Math.PI); m.expr = "angry"; m.arms.forEach((a, i) => a.rotation.set(0.3, 0, i ? 1.1 : -1.1)); m.arms[1].rotation.set(-2.2, 0, -0.2); m.talk = 0.2 + Math.abs(Math.sin(t * 14)) * 0.5; } }
  // 11) Sturmhauben
  if (IN(T.haube - 0.1, T.ich, t)) { TYPB.forEach((c, i) => { const p = at(c, BUS.x - 1.2 + i * 1.2, 0, BUS.z - 0.4 + (i === 1 ? 0.3 : 0), Math.PI); p.expr = "fear"; if (t > T.keiner + 0.3) { p.neck.rotation.x = 0.45; p.neck.rotation.y = 0; } else p.neck.rotation.y = Math.sin(t + i) * 0.15; });
    walkTo(WALKW, V(-10, 0, 13.0), V(8, 0, 13.0), T.keiner - 0.6, T.ich + 0.8, t, 6); WALKW.expr = "smile"; }
  // 12) Klassenzimmer: ich und Lena
  if (IN(T.ich - 0.1, T.heute, t)) { const m = sitAt(ICHM, 0, UG + 0.45, -0.25, Math.PI); m.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); m.expr = "neutral"; m.neck.rotation.x = 0.1; }
  if (t >= T.heute - 0.1) { const fr = t >= T.frage - 0.1; const m = at(ICHM, -0.7, UG, 3.2, fr ? 2.88 : Math.PI / 2); m.expr = t < T.satz2 ? "fear" : "smile"; m.talk = talkIn(t, T.satz2, T.satz2E); txtOn(m, T.satz2E - 0.02, t);
    if (t < T.satz2) { m.arms.forEach((a, i) => a.rotation.set(0.15, 0, i ? -0.1 : 0.1)); m.neck.rotation.x = 0.15; }
    const l = walkTo(LENA, V(3.8, UG, 3.7), V(0.7, UG, 3.2), T.heute - 0.2, T.heute + 1.2, t, 6); if (t > T.heute + 1.2) { at(LENA, 0.7, UG, 3.2, -Math.PI / 2); LENA.expr = "smile"; LENA.arms[0].rotation.set(-0.4, 0, -0.3); }
    if (t > T.satz2E) LENA.expr = "shock"; if (t > T.lacht) laughP(LENA, t);
    if (t > T.kuss && !fr) { const u = smooth(T.kuss + 0.1, T.kuss + 0.5, t) * (1 - smooth(T.kuss + 1.4, T.kuss + 1.7, t)); resetPose(LENA); LENA.root.rotation.y = -Math.PI / 2; LENA.root.position.x = 0.7 - 0.3 * u; LENA.root.rotation.x = 0.28 * u; LENA.neck.rotation.x = -0.25 * u; LENA.closed = u; LENA.expr = "smile";
      LENA.arms.forEach((a, i) => a.rotation.set(-1.3 * u, 0, i ? 0.3 : -0.3)); m.closed = u; m.expr = "laugh";
      HEARTS.forEach((hh, i) => { const ph = (t * 0.6 + i / 8) % 1; hh.visible = true; const h = headW(ICHM); hh.position.set(h.x + 0.5 + Math.sin(i * 2.1) * 0.35, h.y + 0.4 + ph * 1.3, h.z + Math.cos(i * 1.7) * 0.35); hh.material.opacity = 1 - ph; }); }
    if (fr) { at(LENA, 0.6, UG, 3.15, -2.97); LENA.expr = "smile"; LENA.neck.rotation.z = -0.2; LENA.arms[0].rotation.set(-1.4, 0, -0.9); m.expr = "smile"; m.arms[1].rotation.set(-0.3, 0, -0.1); } }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "smile";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, sunP = [0, -6, 26]) => S.push({ s, e, f, sunP });
const near = (c, off, fov0 = 44, fov1 = 40, e = ease.sine, look = V(0, -0.05, 0), k = 0.75) => (lt, t, d) => { const h = headW(c); const o2 = off.clone().multiplyScalar(1.9); camSpline(lt, d, [h.clone().add(o2), h.clone().add(o2.clone().multiplyScalar(k))], [h.clone().add(look)], e, fov0, fov1); };
// 1) Luftbild → Straße mit Passanten
shot(0, T.walk, (lt, t, d) => camSpline(lt, d, [V(-34, 24, 8), V(-16, 10, 8), V(-7, 2.6, 6.5)], [V(0, 0, 0), V(0, 1.5, 2.6), V(0, 1.6, 2.6)], ease.io, 56, 50), [0, 2, 30]);
shot(T.walk, T.wort, near(WALK[0], V(1.7, 0.05, -0.35), 46, 42, ease.out), [0, 2, 20]);
// 2) Bad: abschrubben klappt nicht
shot(T.wort, T.papa, (lt, t, d) => { /*UG*/ near(SCRUB, V(0.35, 0.05, 1.6), 46, 40)(lt, t, d); hand(t, 0.006); });
// 3) Küche
shot(T.papa, T.liebe, (lt, t, d) => camSpline(lt, d, [V(121.9, UG + 2.2, 2.6), V(121.5, UG + 2.0, 2.3)], [V(119.6, UG + 1.2, 0.6)], ease.sine, 54, 50));
shot(T.liebe, T.seit, (lt, t, d) => { /*UG*/ near(PAPA, V(1.4, 0.05, 0.9), 44, 40)(lt, t, d); });
shot(T.seit, T.mama2, (lt, t, d) => { /*UG*/ near(PAPA, V(0.95, 0.25, 0.35), 32, 28, ease.sine, V(0, 0.28, 0))(lt, t, d); });
shot(T.mama2, T.mayor, (lt, t, d) => camSpline(lt, d, [V(119.65, UG + 1.55, 2.85), V(119.65, UG + 1.5, 2.7)], [V(119.65, UG + 1.4, 0.6)], ease.sine, 50, 46));
// 4) Wahlkampf
shot(T.mayor, T.senke, (lt, t, d) => camSpline(lt, d, [V(2.0, 3.2, -0.5), V(1.2, 3.0, -1.8)], [V(0, 2.2, -8.4)], ease.sine, 50, 46), [0, -4, 20]);
shot(T.senke, T.gestieg, near(HORST, V(0.6, -0.7, 2.3), 48, 44, ease.out, V(0, 0.1, 0)), [0, -6, 14]);
shot(T.gestieg, T.satz, (lt, t, d) => camSpline(lt, d, [V(-10.4, 2.4, 6.4), V(-10.9, 2.5, 5.4)], [V(-12.2, 2.6, 1.6)], ease.out, 48, 44), [-12, 1, 12]);
shot(T.satz, T.mutze, near(HORST, V(-0.5, 0.05, 1.6), 42, 38), [0, -6, 14]);
shot(T.mutze, T.sommer, near(HORSTB, V(1.6, -1.1, 1.4), 50, 46, ease.sine, V(0, 0.15, 0)), [5, 3, 14]);
shot(T.sommer, T.uberleg, (lt, t, d) => { const h = headW(HORSTB); camSpline(lt, d, [h.clone().add(V(3.2, 0.6, 4.2)), h.clone().add(V(2.6, 0.5, 3.4))], [h.clone().add(V(0, -0.4, 0))], ease.sine, 50, 46); }, [7, 3, 14]);
// 5) Männer denken nach
shot(T.uberleg, T.fast, (lt, t, d) => camSpline(lt, d, [V(9.0, 1.6, 5.0), V(8.6, 1.55, 4.8)], [V(3, 1.4, 2.6), V(5, 1.4, 2.6)], ease.sine, 42, 40), [4, 3, 14]);
shot(T.fast, T.bus, (lt, t, d) => camSpline(lt, d, [V(-2, 2.2, 6.2), V(-2, 1.7, 9.8)], [V(-2, 1.3, 15)], ease.io, 52, 50), [-2, 14, 14]);
// 6) Bushaltestelle
shot(T.bus, T.schw, (lt, t, d) => camSpline(lt, d, [V(3.2, 4.6, 8.4), V(2.4, 4.0, 8.8)], [V(-2, 0.8, 14.8)], ease.sine, 50, 48), [-2, 14, 14]);
shot(T.schw, T.ruft, near(SIS, V(2.4, 0.05, -1.1), 48, 44, ease.sine, V(0, -0.2, 0)), [-6, 13, 14]);
shot(T.ruft, T.zack, near(TYP[0], V(0.9, 0.0, -1.9), 46, 42), [-2, 14, 12]);
shot(T.zack, T.riesig, (lt, t, d) => { near(TYP[0], V(0.2, 0.12, -1.25), 40, 36, ease.out, V(0, 0.15, 0))(lt, t, d); shakeCam(t, 0.02 * Math.exp(-(t - T.zack) * 5)); }, [-2, 14, 12]);
shot(T.riesig, T.kumpel, (lt, t, d) => { const h = headW(TYP[0]); camSpline(lt, d, [V(h.x - 0.4, 0.45, h.z - 2.1), V(h.x - 0.3, 0.55, h.z - 1.8)], [h.clone().add(V(0, 0.2, 0))], ease.sine, 50, 46); }, [-2, 14, 12]);
shot(T.kumpel, T.rufen, (lt, t, d) => camSpline(lt, d, [V(-1.5, 1.6, 10.6), V(-1.6, 1.6, 11.2)], [V(-1.6, 1.3, 14.9)], ease.sine, 52, 50), [-2, 14, 14]);
shot(T.rufen, T.dreien, (lt, t, d) => camSpline(lt, d, [V(1.2, 1.6, 12.2), V(0.9, 1.6, 12.5)], [V(-0.4, 1.3, 15.1)], ease.sine, 46, 44), [-2, 14, 14]);
shot(T.dreien, T.job, (lt, t, d) => camSpline(lt, d, [V(-3.4, 1.75, 11.6), V(0.2, 1.75, 11.8)], [V(-2.9, 1.5, 15), V(-0.2, 1.4, 15)], ease.sine, 40, 40), [-2, 14, 12]);
// 7) Vorstellungsgespräch
shot(T.job, T.chefin, (lt, t, d) => camSpline(lt, d, [V(162.6, UG + 2.2, 2.4), V(162.2, UG + 2.0, 2.1)], [V(160, UG + 1.0, -0.6)], ease.sine, 52, 48));
shot(T.chefin, T.tur, (lt, t, d) => { /*UG*/ near(CHEFIN, V(0.35, 0.0, 1.35), 42, 38)(lt, t, d); });
shot(T.tur, T.date, (lt, t, d) => camSpline(lt, d, [V(162.9, UG + 1.9, 2.5), V(162.6, UG + 1.85, 2.3)], [V(158.6, UG + 1.0, -0.1)], ease.sine, 56, 52));
// 8) Date
shot(T.date, T.taxi, (lt, t, d) => camSpline(lt, d, [V(OPAT.x + 0.4, 1.6, OPAT.z + 3.4), V(OPAT.x + 0.2, 1.5, OPAT.z + 2.8)], [V(OPAT.x, 1.05, OPAT.z)], ease.sine, 50, 46), [34, 2, 10]);
shot(T.taxi, T.dritte, (lt, t, d) => { const h = headW(TYP[1]); camSpline(lt, d, [V(OPAT.x + 0.9, 1.6, OPAT.z + 2.4), V(OPAT.x + 0.7, 1.55, OPAT.z + 2.1)], [h.clone().add(V(0, 0.1, 0))], ease.sine, 46, 42); }, [34, 2, 10]);
// 9) Der Dritte zu Hause
shot(T.dritte, T.mutter, (lt, t, d) => camSpline(lt, d, [V(16.6, 1.8, 10.2), V(16.2, 1.75, 10.8)], [V(13.5, 1.2, 13.6), V(13.5, 1.3, 14.6)], ease.sine, 50, 48), [13, 14, 12]);
shot(T.mutter, T.haube, (lt, t, d) => { const h = headW(MUTTER); camSpline(lt, d, [V(15.1, 1.75, 14.5), V(14.95, 1.7, 14.65)], [V(13.6, 1.35, 15.7)], ease.out, 48, 44); shakeCam(t, 0.004); }, [13, 14, 12]);
// 10) Sturmhauben
shot(T.haube, T.keiner, (lt, t, d) => camSpline(lt, d, [V(-2, 1.5, 11.6), V(-2, 1.55, 12.4)], [V(-2, 1.3, 14.9)], ease.sine, 50, 46), [-2, 14, 12]);
shot(T.keiner, T.ich, (lt, t, d) => camSpline(lt, d, [V(4.6, 1.3, 11.8), V(4.0, 1.4, 12.0)], [V(-2.2, 1.0, 14.6), V(-1.5, 1.0, 14.4)], ease.sine, 50, 48), [-2, 14, 14]);
// 11) Klassenzimmer
shot(T.ich, T.leer, (lt, t, d) => camSpline(lt, d, [V(2.6, UG + 2.6, -3.8), V(2.0, UG + 2.3, -3.4)], [V(0, UG + 0.9, -0.25)], ease.sine, 54, 50));
shot(T.leer, T.heute, (lt, t, d) => { /*UG*/ near(ICHM, V(0.25, 0.1, -1.3), 42, 38)(lt, t, d); });
shot(T.heute, T.sage, (lt, t, d) => camSpline(lt, d, [V(3.9, UG + 2.4, 0.4), V(3.5, UG + 2.2, 0.8)], [V(0.6, UG + 1.1, 3.3)], ease.sine, 50, 46));
shot(T.sage, T.satz2, (lt, t, d) => { /*UG*/ near(ICHM, V(1.3, 0.25, -0.35), 46, 42)(lt, t, d); hand(t, 0.006); });
shot(T.satz2, T.jetzt, (lt, t, d) => { /*UG*/ const h = headW(ICHM); camSpline(lt, d, [V(0.9, UG + 1.2, 2.0), V(0.8, UG + 1.22, 2.15)], [h.clone().add(V(0, 0.05, 0))], ease.sine, 42, 38); });
shot(T.jetzt, T.lacht, (lt, t, d) => { /*UG*/ near(ICHM, V(0.6, 0.2, -0.05), 46, 42, ease.out, V(0, 0.28, 0))(lt, t, d); });
shot(T.lacht, T.kuss, (lt, t, d) => { /*UG*/ near(LENA, V(-0.5, 0.0, -0.9), 44, 40)(lt, t, d); });
shot(T.kuss, T.frage, (lt, t, d) => { const a = lerp(0.2, 1.1, ease.sine(clamp(lt / d))); const c = V(0, UG + 1.45, 3.2); camera.position.set(c.x + Math.sin(a - 0.65) * 2.4, c.y + 0.1, c.z - Math.cos(a - 0.65) * 2.4); camera.lookAt(c); camera.fov = 46; camera.updateProjectionMatrix(); });
shot(T.frage, DURATION + 1, (lt, t, d) => { /*UG*/ camSpline(lt, d, [V(0.0, UG + 2.0, 0.0), V(-0.1, UG + 1.95, 0.4)], [V(-0.15, UG + 1.2, 3.2)], ease.out, 54, 50); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); const ug = s.f.toString().includes("UG"); sun.intensity = ug ? 0.35 : 2.1; hemi.intensity = ug ? 0.35 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.ruftE, 0.25, 0.4, "#ffffff"); fl(T.senkeE, 0.2, 0.25, "#ffffff"); fl(T.satz2E, 0.3, 0.3, "#ffe0f0");
  if (t > T.ruftE && t < T.ruftE + 0.3) g.rgb.value = 0.7 * (1 - (t - T.ruftE) / 0.3);
  if (IN(T.mutze, T.uberleg, t)) { g.warm.value = 0.35; g.heat.value = 0.5; }
  if (IN(T.kuss, T.frage, t)) g.warm.value = 0.15;
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
