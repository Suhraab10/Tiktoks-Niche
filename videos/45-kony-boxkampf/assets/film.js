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
const PRI_SIGN = signMesh("SPORTHALLE", 7.4, 1.15, "#1f2a44", "#ffffff", 86, { border: "#3d8bff" }); PRI_SIGN.position.set(PRI.gx, 6.9, 0.52); TOWN.add(PRI_SIGN);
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
{ const t = canvasTex(640, 400, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e2232b"; c.fillRect(0, 0, w, 70); c.fillStyle = "#ffffff"; c.font = "700 50px 'Lilita One'"; c.textAlign = "center"; c.fillText("SAMSTAG · 20 UHR", w / 2, 52);
    c.fillStyle = "#151a24"; c.font = "700 84px 'Lilita One'"; c.fillText("BOX-ABEND", w / 2, 160); c.fillStyle = "#e2232b"; c.fillText("KONY", w / 2 - 150, 255); c.fillStyle = "#151a24"; c.font = "700 60px 'Lilita One'"; c.fillText("VS", w / 2, 250); c.fillStyle = "#2a5ad8"; c.font = "700 64px 'Lilita One'"; c.fillText("TÄTOWIERER", w / 2 + 120, 335); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
  const g = new THREE.Group(); g.position.set(-7.2, 0, -5.5); g.rotation.y = 0.45; TOWN.add(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); p.position.set(0, 3.4, 0.08); g.add(p);
  plain(5.0, 3.2, 0.12, M("#2a2e36"), 0, 3.4, 0, g); for (const x of [-1.8, 1.8]) plain(0.18, 2.0, 0.18, M("#2a2e36"), x, 1.0, 0, g); }
// Bühne mit Banner
const STAGE = V(0, 0.7, -8.6);
{ plain(9, 0.7, 4.2, M("#c0262d", { roughness: 0.6 }), 0, 0.35, -8.6); plain(9.2, 0.08, 4.4, M("#f4f2ee"), 0, 0.72, -8.6, TOWN, false);
  const b = signMesh("TATTOO-FESTIVAL", 8.6, 1.3, "#7a2bd6", "#ffe14a", 78, { border: "#ffe14a" }); b.position.set(0, 4.1, -10.6); TOWN.add(b); for (const x of [-4.3, 4.3]) plain(0.16, 4.8, 0.16, M("#3a3a42"), x, 2.4, -10.7);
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
{ const p1 = signMesh("BOX-ABEND SAMSTAG", 2.6, 3.2, "#ff3d9a", "#ffffff", 120, { border: "#ffffff" }); const p2 = signMesh("KONY VS TÄTOWIERER", 2.6, 3.2, "#7a3cff", "#ffffff", 110, { border: "#ffffff" });
  for (const [p, x] of [[p1, -3.2], [p2, -0.2]]) { p.position.set(x, 2.1, 16.44); p.rotation.y = Math.PI; TOWN.add(p); }
  const vm = box(1.5, 2.6, 0.9, M("#ff5fa2", { roughness: 0.4 }), 0.12); vm.position.set(3.2, 1.3, 15.9); vm.castShadow = true; TOWN.add(vm); const gl = box(1.0, 1.3, 0.05, M("#cfefff", { emissive: "#bfe8ff", emissiveIntensity: 0.6 }), 0.03); gl.position.set(3.2, 1.6, 15.43); TOWN.add(gl);
  const s = signMesh("TICKETS", 1.3, 0.35, "#ffffff", "#ff3d9a", 140); s.position.set(3.2, 2.45, 15.43); s.rotation.y = Math.PI; TOWN.add(s); }
// ---------- Selbstverteidigung im Park ----------
ground(14, 9, 41, -6, "#6dbd50");
for (let i = 0; i < 4; i++) plain(2.4, 0.1, 2.4, M(i % 2 ? "#3d6bff" : "#2a52d6", { roughness: 0.8 }), 36 + i * 2.6, 0.06, -5, TOWN, false);
{ const s = signMesh("BOXCLUB – TRAINING", 7, 1.0, "#ffffff", "#e2232b", 72, { border: "#e2232b" }); s.position.set(40, 2.6, -9.2); TOWN.add(s); for (const x of [36.8, 43.2]) plain(0.14, 3.1, 0.14, M("#3a3a42"), x, 1.55, -9.25); }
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
// Video 45 „Kony vs. Tätowierer“: Stirn-Tattoo, Studio, Zimmer, Gym, Boxarena
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
const OLD = blocks.filter((c) => c !== LADY);
const mk = (o) => tagShadow(makeBlock(o, TOWN));
// ---------- Stirn-Tattoo: er selbst, liegend, mit Schattierung als Haaransatz ----------
const TATTEX = canvasTex(1024, 360, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(20,20,26,0.98)"); g.addColorStop(0.5, "rgba(26,26,32,0.9)"); g.addColorStop(0.78, "rgba(34,34,40,0.55)"); g.addColorStop(1, "rgba(40,40,48,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const r = mulberry32(9); for (let i = 0; i < 3000; i++) { const x = r() * w, y = h * (0.7 + r() * 0.3); c.fillStyle = `rgba(30,30,36,${0.5 * (1 - (y / h - 0.7) / 0.3)})`; c.fillRect(x, y, 3, 3); }
  c.save(); c.translate(w / 2, h * 0.45); c.scale(1.15, 1.15); c.lineJoin = "round"; c.lineWidth = 7; c.strokeStyle = "#d8d8dc"; const sk = "#e2c2a4";
  c.fillStyle = "#3a3a44"; c.beginPath(); c.ellipse(40, 8, 170, 36, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(190, -14, 170, 40, 18); c.fill(); c.stroke();
  c.fillStyle = "#f4f4f6"; c.beginPath(); c.ellipse(372, 6, 22, 26, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = sk; c.beginPath(); c.arc(-190, -2, 64, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = "#f2e0a0"; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-250 + i * 4, -32 + i * 12); c.lineTo(-296 - (i % 2) * 14, -42 + i * 15); c.lineTo(-244 + i * 3, -6 + i * 12); c.fill(); }
  c.fillStyle = "#101014"; c.beginPath(); c.arc(-172, -18, 8, 0, 7); c.arc(-172, 18, 8, 0, 7); c.fill(); c.strokeStyle = "#101014"; c.lineWidth = 6; c.beginPath(); c.arc(-150, 2, 15, -1.2, 1.2); c.stroke();
  c.fillStyle = sk; c.strokeStyle = "#d8d8dc"; c.lineWidth = 6; c.beginPath(); c.ellipse(-40, 46, 70, 16, 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = "#ffffff"; c.font = "700 34px 'Lilita One'"; c.fillText("z", -110, -70); c.font = "700 44px 'Lilita One'"; c.fillText("Z", -76, -102);
  c.restore();
  c.globalCompositeOperation = "destination-in"; const m = c.createLinearGradient(0, 0, w, 0); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(0.1, "rgba(0,0,0,1)"); m.addColorStop(0.9, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = m; c.fillRect(0, 0, w, h);
});
function foreheadTattoo(c) { const g = new THREE.SphereGeometry(HR * 1.012, 48, 16, Math.PI * 0.5 - 0.95, 1.9, Math.PI * 0.15, Math.PI * 0.23);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TATTEX, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = HC; c.neck.add(m); return m; }
// ---------- Kony: blonde Stachelhaare, Bärtchen, Ohrstecker, schwarzer Longsleeve ----------
const BLOND = M("#ecd88e", { roughness: 0.7 }), ROOT = M("#7a6848", { roughness: 0.9 });
function konyLook(c) {
  const n = c.neck; const hg = new THREE.Group(); hg.position.y = HC; n.add(hg);
  const capG = new THREE.SphereGeometry(HR * 1.03, 36, 14, 0, Math.PI * 2, 0, Math.PI * 0.3); const cp = new THREE.Mesh(capG, BLOND); cp.rotation.x = -0.6; hg.add(cp);
  const side = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.008, 36, 14, Math.PI * 0.9, Math.PI * 1.2, Math.PI * 0.2, Math.PI * 0.28), ROOT); hg.add(side);   // dunkel rasierte Seiten/hinten
  const r = mulberry32(77); for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, el = 0.95 + r() * 0.6; const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); d.applyAxisAngle(V(1, 0, 0), -0.6);
    if (d.z > 0.45) continue; const k = new THREE.Mesh(new THREE.ConeGeometry(0.09 + r() * 0.04, 0.3 + r() * 0.16, 7), BLOND); k.position.copy(d.clone().multiplyScalar(HR * 0.98)); k.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V(0, 0.6, 0)).normalize()); hg.add(k); }
  const face = c.mouth.parent; const bm = M("#b8925a", { roughness: 0.9 });
  const mu = mm(ell(0.085, 0.01, 0.012), bm, 0, -0.145, fz(0, -0.145, -0.004)); face.add(mu);          // dünner Schnurrbart
  const go = mm(ell(0.07, 0.06, 0.05), M("#6a5034", { roughness: 0.9 }), 0, -0.36, fz(0, -0.36, 0.03)); face.add(go);   // Kinnbart
  for (const s of [-1, 1]) n.add(mm(ell(0.035, 0.035, 0.035), M("#e8eaee", { metalness: 0.9, roughness: 0.15 }), s * HR * 0.99, HC - 0.13, 0.03));   // Ohrstecker
  n.add(mm(ell(0.2, 0.14, 0.05), M("#3a3a44", { roughness: 0.9, transparent: true, opacity: 0.55 }), 0.12, 0.02, 0.27));   // Halstattoo
  c.tat = foreheadTattoo(c);
}
function sleevePrint(c, col = "#efe2c0") { c.arms.forEach((a) => { for (let k = 0; k < 4; k++) { const b = mm(ell(0.158, 0.035, 0.158), M(col, { roughness: 0.6 }), 0, -0.22 - k * 0.15, 0); b.rotation.z = (k % 2 ? 0.3 : -0.25); a.add(b); } }); }
function goldChain(c, col = "#e0b840") { const m = M(col, { metalness: 0.95, roughness: 0.2 }); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const fr = Math.cos(a) > 0 ? Math.cos(a) : 0; c.root.add(mm(ell(0.04, 0.04, 0.04, 8), m, Math.sin(a) * 0.36, 2.06 - fr * 0.34, Math.cos(a) * 0.3 + fr * 0.08)); } }
function gloves(c, col) { const gm = M(col, { roughness: 0.3 }); c.gl = c.arms.map((a) => { const g = new THREE.Group(); g.position.set(0, -0.98, 0.04); g.add(mm(ell(0.27, 0.3, 0.3), gm, 0, -0.05, 0.03)); g.add(mm(ell(0.17, 0.06, 0.17), M("#f4f2ee"), 0, 0.2, 0)); a.add(g); return g; }); }
function belly(c, col) { c.root.add(mm(ell(0.5, 0.46, 0.42), M(col, { roughness: 0.75 }), 0, 1.45, 0.06)); }
const KONY_O = { seed: 700, skin: "#f0c8a8", top: "#141418", pants: "#1c1c22", shoe: "#e8e8ea", hair: "#ecd88e", brow: "#a88a5a", hairStyle: "none", scale: 0.62 };
const KONY = mk(KONY_O); konyLook(KONY); sleevePrint(KONY);
{ const t = canvasTex(256, 64, (c, w, h) => { c.fillStyle = "#efe2c0"; c.font = "700 40px 'Lilita One'"; c.textAlign = "center"; c.fillText("DON'T PANIC", w / 2, 46); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.125), new THREE.MeshStandardMaterial({ map: t, transparent: true })); p.position.set(0, 1.42, TZ + 0.02); KONY.root.add(p); }
const KONYR = mk({ ...KONY_O, top: "#f0c8a8", sleeve: false, pants: "#d01c2a", shoe: "#f4f2ee" }); konyLook(KONYR); gloves(KONYR, "#d81e2c");
// ---------- Der Tätowierer: Glatze, roter Vollbart, Goldkette, weißes Skull-Shirt, kräftig ----------
const TATT_O = { seed: 710, skin: "#eab394", top: "#ecebe6", pants: "#2a2e36", shoe: "#111", hair: "#9a4a22", brow: "#8a4a22", hairStyle: "none", beard: true, mustache: true, scale: 0.68 };
const TATT = mk(TATT_O); TATT.wide = 1.14; belly(TATT, "#ecebe6"); goldChain(TATT);
{ const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3a3a40"; c.beginPath(); c.arc(128, 110, 70, Math.PI, 0); c.lineTo(198, 150); c.lineTo(170, 170); c.lineTo(170, 200); c.lineTo(86, 200); c.lineTo(86, 170); c.lineTo(58, 150); c.closePath(); c.fill();
    c.fillStyle = "#ecebe6"; c.beginPath(); c.arc(100, 122, 18, 0, 7); c.arc(156, 122, 18, 0, 7); c.fill(); c.beginPath(); c.moveTo(128, 140); c.lineTo(118, 160); c.lineTo(138, 160); c.fill(); c.fillStyle = "#3a3a40"; c.font = "700 40px 'Lilita One'"; c.textAlign = "center"; c.fillText("INK", 128, 52); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: t, transparent: true })); p.position.set(0.12, 1.45, TZ + 0.12); TATT.root.add(p); }
const TATTR = mk({ ...TATT_O, top: "#eab394", sleeve: false, pants: "#1f4ad8", shoe: "#111" }); TATTR.wide = 1.14; belly(TATTR, "#eab394"); goldChain(TATTR); gloves(TATTR, "#2350e0");
for (const c of [TATT, TATTR]) for (const a of c.arms) for (let k = 0; k < 3; k++) { if (c === TATT && k < 1) continue; a.add(mm(ell(0.153, 0.05, 0.153), M("#4a5060", { roughness: 0.8, transparent: true, opacity: 0.6 }), 0, -0.3 - k * 0.17, 0)); }   // Arm-Tattoos
// Ringrichter + Fans
const REF = mk({ seed: 720, top: "#f4f2ee", pants: "#111114", bowtie: "#111114", skin: "#e8b896", hair: "#9a9a9a", hairStyle: "short", mustache: true, scale: 0.6 });
const FANS = Array.from({ length: 40 }, (_, i) => mk(randomLook(760 + i, { scale: 0.56 + (i % 3) * 0.02 })));
// ---------- Räume unter der Welt ----------
// Tattoo-Studio (x 80)
const STUDIO = room(80, 7, 6, 3.2, M("#3a3c42", { roughness: 0.8 }), M("#6a6d74", { roughness: 0.9, side: THREE.DoubleSide }));
{ const lm = M("#151518", { roughness: 0.35 }); plain(0.8, 0.12, 2.0, lm, 1.6, 0.75, -0.5, STUDIO); plain(0.1, 0.75, 0.1, M("#888"), 1.6, 0.37, -0.5, STUDIO); plain(0.8, 0.6, 0.12, lm, 1.6, 1.05, -1.45, STUDIO);   // Liege
  const sg = signMesh("TATTOO", 2.2, 0.6, "#111", "#ff3d9a", 120); sg.position.set(-1.2, 2.3, -2.97); STUDIO.add(sg); const gl2 = glow("#ff3d9a", 3.0, 0.35); gl2.position.set(-1.2, 2.3, -2.7); STUDIO.add(gl2);
  const mi = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), new THREE.MeshStandardMaterial({ color: "#c8d8e4", metalness: 0.9, roughness: 0.06 })); mi.position.set(-3.47, 1.55, 0.6); mi.rotation.y = Math.PI / 2; STUDIO.add(mi);
  plain(0.7, 0.8, 0.5, M("#f4f2ee", { roughness: 0.3 }), -3.1, 0.4, 2.0, STUDIO);
  for (const [x, txt] of [[0.6, "NO LUCK"], [2.3, "INK"]]) { const p = signMesh(txt, 0.9, 1.15, "#f4f2ee", "#151515", 110, { border: "#151515" }); p.position.set(x, 1.8, -2.97); STUDIO.add(p); } }
// Tattoomaschine (für die Hand des Tätowierers)
const TMACH = new THREE.Group(); { const mm2 = M("#2a2a30", { metalness: 0.8, roughness: 0.3 }); const a = box(0.08, 0.3, 0.08, mm2, 0.02); TMACH.add(a); const b = box(0.12, 0.1, 0.14, M("#c0392b", { metalness: 0.5, roughness: 0.3 }), 0.03); b.position.y = 0.1; TMACH.add(b); const n = cyl(0.008, 0.008, 0.12, M("#ddd", { metalness: 1 }), 6); n.position.y = -0.2; TMACH.add(n); TOWN.add(TMACH); }
// Konys Zimmer (x 120): LED, Ringlicht, Handy auf Stativ
const KROOM = room(120, 6, 6, 3.0, M("#4a3a5a", { roughness: 0.9 }), M("#2a2440", { roughness: 0.9, side: THREE.DoubleSide }));
{ const led = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.05, 0.05), NEON("#b04bff", 2.4)); led.position.set(0, 2.95, -2.95); KROOM.add(led); const led2 = led.clone(); led2.rotation.y = Math.PI / 2; led2.position.set(-2.95, 2.95, 0); KROOM.add(led2);
  plain(2.0, 0.5, 1.4, M("#e8e2f4"), -1.6, 0.25, -2.2, KROOM); const pst = signMesh("SHEESH", 1.6, 0.9, "#ff2bd6", "#ffffff", 120); pst.position.set(1.2, 1.9, -2.97); KROOM.add(pst);
  const rl = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 40), NEON("#fff6e8", 1.6)); rl.position.set(0, 1.55, 1.3); rl.rotation.y = Math.PI; KROOM.add(rl); plain(0.04, 1.5, 0.04, M("#222"), 0, 0.75, 1.3, KROOM);
  const ph = box(0.12, 0.22, 0.02, M("#111"), 0.02); ph.position.set(0, 1.55, 1.3); KROOM.add(ph); const kl = new THREE.PointLight("#ffe8d0", 0.6, 6, 1.5); kl.position.set(0, 1.6, 1.1); KROOM.add(kl); }
// Gym (x 160): Sandsack mit Konys Gesicht
const GYM = room(160, 8, 7, 3.6, M("#3a4a3a", { roughness: 0.9 }), M("#8a8f86", { roughness: 0.9, side: THREE.DoubleSide }));
const BAGFACE = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#8a1a22"; c.fillRect(0, 0, w, h); c.strokeStyle = "#151515"; c.lineWidth = 14; c.fillStyle = "#f0c8a8"; c.beginPath(); c.arc(256, 260, 150, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#ecd88e"; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(130 + i * 40, 150); c.lineTo(150 + i * 40, 60); c.lineTo(175 + i * 40, 150); c.fill(); c.stroke(); }
  c.fillStyle = "#222"; c.fillRect(150, 150, 212, 50); c.fillStyle = "#151515"; c.beginPath(); c.arc(205, 255, 16, 0, 7); c.arc(307, 255, 16, 0, 7); c.fill(); c.beginPath(); c.arc(256, 330, 50, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = "#ffffff"; c.font = "700 70px 'Lilita One'"; c.textAlign = "center"; c.fillText("KONY", 256, 480); });
const BAG = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.6, 28), [new THREE.MeshStandardMaterial({ map: BAGFACE, roughness: 0.6 }), M("#8a1a22"), M("#8a1a22")]); b.rotation.y = Math.PI; b.position.y = -0.95; BAG.add(b); BAG.add(cyl(0.015, 0.015, 0.9, M("#888", { metalness: 0.9 }), 6)); BAG.position.set(0, 2.6, -0.6); GYM.add(BAG); }
BAG.face = BAG.children[0].material[0]; BAG.facemap = BAGFACE;
{ const s = signMesh("NO PAIN NO GAIN", 3.4, 0.6, "#151515", "#ffe14a", 90); s.position.set(0, 2.6, -3.47); GYM.add(s); plain(4, 0.05, 3, M("#2a5ad8", { roughness: 0.9 }), 0, 0.03, 0.4, GYM, false); }
[STUDIO, KROOM, GYM].forEach((g) => g.children.forEach((o) => { if (o.isPointLight && o.intensity > 10) { o.intensity = 9; o.position.z = 0.6; } }));
// ---------- Boxarena (x 300, unter der Welt) ----------
const AX = 300, AY = -200, RH = 1.1;
const SROWS = 18, sD = (row) => 7.2 + row * 1.05, sH = (row) => row * 0.6;   // Tribünenreihe: Abstand, Sitzhöhe über 0.5   // Ringboden-Höhe
const ARENA = new THREE.Group(); ARENA.position.set(AX, AY, 0); TOWN.add(ARENA);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M("#121218", { roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; ARENA.add(fl);
  const wm = M("#0b0b12", { roughness: 1, side: THREE.DoubleSide }); for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 22), wm); w.position.set(Math.sin(k * Math.PI / 2) * 30, 11, Math.cos(k * Math.PI / 2) * 30); w.rotation.y = k * Math.PI / 2 + Math.PI; ARENA.add(w); }
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), wm); ce.rotation.x = Math.PI / 2; ce.position.y = 22; ARENA.add(ce);
  // Ring
  const canvasT = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = "#1d3fb8"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.arc(w / 2, h / 2, 300, 0, 7); c.fill(); c.textAlign = "center"; c.font = "700 120px 'Lilita One'";
    c.fillStyle = "#ff3a4a"; c.fillText("KONY", w / 2, h / 2 - 40); c.fillStyle = "#ffffff"; c.font = "700 80px 'Lilita One'"; c.fillText("VS", w / 2, h / 2 + 50); c.fillStyle = "#7fb0ff"; c.font = "700 110px 'Lilita One'"; c.fillText("TÄTOWIERER", w / 2, h / 2 + 160); });
  const top = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 6.4), [M("#111"), M("#111"), new THREE.MeshStandardMaterial({ map: canvasT, roughness: 0.8 }), M("#111"), M("#111"), M("#111")]); top.position.y = RH - 0.06; top.receiveShadow = true; ARENA.add(top);
  const apron = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.font = "700 84px 'Lilita One'"; c.textAlign = "center"; c.fillText("BOX-ABEND  ★  BOX-ABEND", w / 2, 95); });
  for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, RH - 0.12), new THREE.MeshStandardMaterial({ map: apron })); p.position.set(Math.sin(k * Math.PI / 2) * 3.2, (RH - 0.12) / 2, Math.cos(k * Math.PI / 2) * 3.2); p.rotation.y = k * Math.PI / 2; ARENA.add(p); }
  const postC = ["#d81e2c", "#f4f2ee", "#2350e0", "#f4f2ee"]; const P = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
  P.forEach(([x, z], i) => { const p = cyl(0.09, 0.09, 1.6, M("#c8ccd2", { metalness: 0.8, roughness: 0.3 }), 10); p.position.set(x, RH + 0.8, z); ARENA.add(p); const pad = box(0.26, 1.3, 0.26, M(postC[(i + 1) % 4], { roughness: 0.5 }), 0.05); pad.position.set(x, RH + 0.75, z); ARENA.add(pad); });
  const ropeC = ["#d81e2c", "#f4f2ee", "#2350e0"]; for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const a = P[k], b = P[(k + 1) % 4]; const r = cyl(0.035, 0.035, 6, M(ropeC[j], { roughness: 0.4 }), 8); r.position.set((a[0] + b[0]) / 2, RH + 0.42 + j * 0.42, (a[1] + b[1]) / 2); if (a[1] === b[1]) r.rotation.z = Math.PI / 2; else r.rotation.x = Math.PI / 2; ARENA.add(r); }
  // Tribünen
  // Riesentribüne: 18 Reihen pro Seite, stufenweise ansteigend
  for (let k = 0; k < 4; k++) for (let row = 0; row < SROWS; row++) { const d = sD(row); const s = box(2 * d + 1.2, sH(row) + 0.5, 1.1, M(row % 2 ? "#1c1c26" : "#22222e"), 0.02); s.position.set(Math.sin(k * Math.PI / 2) * d, (sH(row) + 0.5) / 2, Math.cos(k * Math.PI / 2) * d); s.rotation.y = k * Math.PI / 2; ARENA.add(s); }
  for (let k = 0; k < 4; k++) { const L = new THREE.PointLight("#ffd0a8", 40, 30, 1.2); L.position.set(Math.sin(k * Math.PI / 2) * 17, 13, Math.cos(k * Math.PI / 2) * 17); ARENA.add(L); }
  // Licht-Traverse + Scheinwerfer
  const tr = box(8, 0.3, 8, M("#2a2a30", { metalness: 0.7 })); tr.position.y = 7.5; ARENA.add(tr);
  for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [3.6, 3.6], [-3.6, 3.6]]) { const g = glow("#fff4dc", 2.2, 0.9); g.position.set(x, 7.2, z); ARENA.add(g); const sl = new THREE.SpotLight("#fff2dc", 14, 20, 0.55, 0.5, 1.2); sl.position.set(x, 7.2, z); sl.target.position.set(0, RH, 0); ARENA.add(sl); ARENA.add(sl.target); }
  const ringL = new THREE.PointLight("#fff2dc", 6, 12, 1.2); ringL.position.set(0, 5, 0); ARENA.add(ringL); for (let k = 0; k < 4; k++) { const L = new THREE.PointLight("#ffd8b0", 14, 18, 1.2); L.position.set(Math.sin(k * Math.PI / 2) * 9, 5, Math.cos(k * Math.PI / 2) * 8); ARENA.add(L); }
  // Leinwand
  const scr = signMesh("KONY  VS  TÄTOWIERER", 12, 2.2, "#0b0b18", "#ffe14a", 64, { border: "#ff2bd6" }); scr.position.set(0, 10, -29.8); ARENA.add(scr);
  const scr2 = scr.clone(); scr2.position.set(0, 10, 29.8); scr2.rotation.y = Math.PI; ARENA.add(scr2);
  // Handylichter im Publikum
  const r = mulberry32(5); for (let i = 0; i < 320; i++) { const k = Math.floor(r() * 4), row = Math.floor(r() * SROWS), d = sD(row) + 0.2, off = (r() - 0.5) * 2 * d * 0.9; const g = glow(r() > 0.5 ? "#ffffff" : "#bfe0ff", 0.18, 0.9); const a = k * Math.PI / 2;
    g.position.set(Math.sin(a) * d + Math.cos(a) * off, 1.9 + sH(row), Math.cos(a) * d - Math.sin(a) * off); ARENA.add(g); } }
const RINGC = V(AX, AY + RH, 0);
// Gong / Glocke
const BELL = new THREE.Group(); { const b = cyl(0.22, 0.22, 0.08, M("#d8b040", { metalness: 0.9, roughness: 0.2 }), 24); b.rotation.x = Math.PI / 2; BELL.add(b); BELL.position.set(AX + 4.2, AY + 1.6, 3.6); TOWN.add(BELL); }
// Treffer-Sterne
const STAR = []; { const t = canvasTex(256, 256, (c, w, h) => { c.translate(128, 128); c.fillStyle = "#fff6a0"; c.strokeStyle = "#ff8a00"; c.lineWidth = 10; c.beginPath(); for (let i = 0; i < 16; i++) { const r2 = i % 2 ? 50 : 120, a = (i / 16) * Math.PI * 2; c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } c.closePath(); c.fill(); c.stroke(); });
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.visible = false; TOWN.add(s); STAR.push(s); } }
// Schweiß-/Spucke-Tropfen
const SWEATD = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshStandardMaterial({ color: "#cfeaff", roughness: 0.05, transparent: true, opacity: 0.85 })); d.visible = false; TOWN.add(d); SWEATD.push(d); }
// POV-Handschuhe (vor der Kamera)
const POVG = [0, 1].map(() => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#d81e2c", roughness: 0.3 }); g.add(mesh(new THREE.SphereGeometry(0.13, 24, 18).scale(1, 1.05, 1.2), m)); const cf = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 16), M("#f4f2ee")); cf.rotation.x = Math.PI / 2; cf.position.z = 0.17; g.add(cf); g.mat = m; g.visible = false; TOWN.add(g); return g; });
// großes Handy (Insert) mit LIVE-Bildschirm
const LIVETEX = (views) => canvasTex(360, 640, (c, w, h) => { c.fillStyle = "#1b1530"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a2a5a"; c.beginPath(); c.arc(w / 2, 300, 110, 0, 7); c.fill(); c.fillStyle = "#ecd88e"; c.beginPath(); c.arc(w / 2, 240, 90, Math.PI, 0); c.fill();
  c.fillStyle = "#f0c8a8"; c.beginPath(); c.arc(w / 2, 300, 90, 0, 7); c.fill(); c.fillStyle = "#222"; c.fillRect(w / 2 - 70, 230, 140, 30); c.fillStyle = "#141418"; c.fillRect(w / 2 - 130, 400, 260, 240);
  c.fillStyle = "#e2232b"; c.beginPath(); c.roundRect(20, 20, 110, 48, 10); c.fill(); c.fillStyle = "#fff"; c.font = "700 36px 'Lilita One'"; c.fillText("LIVE", 38, 57); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(140, 20, 200, 48, 10); c.fill(); c.fillStyle = "#fff"; c.font = "700 32px 'Lilita One'"; c.fillText("👁 " + views, 152, 55);
  c.font = "700 26px 'Lilita One'"; ["W Kony 🔥", "bro ist cooked 💀", "wallah billah", "SCHIEF?? 😂"].forEach((m2, i) => { c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(16, 470 + i * 40, 300, 34); c.fillStyle = "#fff"; c.fillText(m2, 24, 496 + i * 40); }); });
const PHONEB = new THREE.Group(); { PHONEB.add(box(0.36, 0.66, 0.03, M("#111", { roughness: 0.3 }), 0.04)); PHONEB.scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.6), new THREE.MeshBasicMaterial({ map: LIVETEX("2.000.000") })); PHONEB.scr.position.z = 0.017; PHONEB.add(PHONEB.scr); TOWN.add(PHONEB); PHONEB.visible = false; }

// ---------- Ausverkauft: Publikum als Instanzen (Körper, Kopf, hochgerissener Arm) ----------
const CROWD = (() => { const r = mulberry32(77), P = [];
  for (let k = 0; k < 4; k++) for (let row = 0; row < SROWS; row++) { const d = sD(row), n = Math.floor((2 * d) / 0.62); for (let j = 0; j < n; j++) { const off = -d + (j + 0.5) * (2 * d / n) + (r() - 0.5) * 0.12;
    if (row < 3 && Math.abs(off) < 5.4) continue; if (r() < 0.04) continue; P.push({ k, row, off, d: d + 0.1, ph: r() * 6.28, arm: r() < 0.45, s: 0.85 + r() * 0.25 }); } }
  const N = P.length, cols = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#e67e22", "#f1c40f", "#e84393", "#f4f2ee", "#111114", "#ff6b81", "#00a8cc", "#d81e2c", "#2350e0"], skins = ["#f2c9a0", "#e0ac84", "#c68a62", "#8d5a3c", "#f5d5b8"];
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, 0.3, 4, 10), new THREE.MeshStandardMaterial({ roughness: 0.8 }), N);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.6 }), N);
  const arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 0.36, 3, 6), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N);
  const c = new THREE.Color(); P.forEach((p, i) => { body.setColorAt(i, c.set(cols[Math.floor(r() * cols.length)])); const sk = skins[Math.floor(r() * skins.length)]; head.setColorAt(i, c.set(sk)); arm.setColorAt(i, c.set(sk)); });
  [body, head, arm].forEach((m) => { m.frustumCulled = false; ARENA.add(m); });
  const o = new THREE.Object3D();
  function update(t, hype) { P.forEach((p, i) => { const a = p.k * Math.PI / 2, x = Math.sin(a) * p.d + Math.cos(a) * p.off, z = Math.cos(a) * p.d - Math.sin(a) * p.off, y0 = 0.5 + sH(p.row);
      const j = Math.abs(Math.sin(t * (hype ? 7 : 2.2) + p.ph)) * (hype ? 0.16 : 0.03);
      o.rotation.set(0, a + Math.PI, 0); o.scale.setScalar(p.s); o.position.set(x, y0 + 0.36 * p.s + j, z); o.updateMatrix(); body.setMatrixAt(i, o.matrix);
      o.position.set(x, y0 + 0.78 * p.s + j, z); o.updateMatrix(); head.setMatrixAt(i, o.matrix);
      const up = hype || p.arm; o.position.set(x + Math.cos(a) * 0.2 * p.s, y0 + (up ? 0.86 : 0.4) * p.s + j, z - Math.sin(a) * 0.2 * p.s); o.rotation.set(0, a + Math.PI, up ? Math.sin(t * 6 + p.ph) * 0.3 : 0.2); o.updateMatrix(); arm.setMatrixAt(i, o.matrix); });
    [body, head, arm].forEach((m) => (m.instanceMatrix.needsUpdate = true)); }
  return { update, N }; })();
// ---------- Ringgirl mit RUNDE-2-Schild ----------
const RGIRL = mk({ seed: 730, skin: "#eebc98", top: "#ff3d7f", pants: "#14141a", shoe: "#f4f2ee", hair: "#3a2216", brow: "#3a2216", hairStyle: "long", scale: 0.6 });
for (const s of [-1, 1]) { const e = mm(ell(0.05, 0.05, 0.05), M("#ffd760", { metalness: 0.9, roughness: 0.2 }), s * HR * 0.99, HC - 0.2, 0); RGIRL.neck.add(e); }
{ const lips = mm(ell(0.085, 0.03, 0.02), M("#d81e5a", { roughness: 0.4 }), 0, -0.2, fz(0, -0.2, 0.0)); RGIRL.mouth.parent.add(lips); RGIRL.lips = lips; }
const SIGN = new THREE.Group(); { const t = canvasTex(512, 300, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ff3d7f"; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = "#111"; c.font = "700 70px 'Lilita One'"; c.textAlign = "center"; c.fillText("RUNDE", w / 2, 120); c.fillStyle = "#e2232b"; c.font = "700 150px 'Lilita One'"; c.fillText("2", w / 2, 262); });
  SIGN.add(box(0.95, 0.56, 0.03, M("#f4f2ee"), 0.02)); for (const z of [0.017, -0.017]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.52), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.z = z; if (z < 0) p.rotation.y = Math.PI; SIGN.add(p); } SIGN.visible = false; TOWN.add(SIGN); }
// ---------- Konys Handy für den Gimble Walk (Bildschirm zeigt Aufnahme) ----------
const KPHONE = new THREE.Group(); { KPHONE.add(box(0.2, 0.38, 0.03, M("#111", { roughness: 0.3 }), 0.03)); const t = canvasTex(128, 240, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a4a6a"); g.addColorStop(1, "#1a1a2a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ff2b3a"; c.beginPath(); c.arc(24, 24, 11, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 22px 'Lilita One'"; c.fillText("REC", 42, 32); c.fillStyle = "#f0c8a8"; c.beginPath(); c.arc(64, 140, 40, 0, 7); c.fill(); c.fillStyle = "#ecd88e"; c.fillRect(30, 92, 68, 18); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.35), new THREE.MeshBasicMaterial({ map: t })); sc.position.z = 0.017; KPHONE.add(sc); const lens = mm(ell(0.025, 0.025, 0.01), M("#333", { metalness: 0.8 }), 0.05, 0.14, -0.018); KPHONE.add(lens); KPHONE.visible = false; TOWN.add(KPHONE); }
// =====================================================================
// Video 45 „Kony vs. Tätowierer“ – Figuren, Kampf, Kamera, Rendern (reine Funktion von t)
// =====================================================================
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
const ALL = [...OLD, KONY, KONYR, TATT, TATTR, REF, RGIRL, ...FANS];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; const w = c.wide || 1; c.root.scale.set(c.sc * w, c.sc, c.sc * w); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.05, 0.05)); };
const browW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC + 0.5, 0.42)); };
const IN = (a, b, t) => t >= a && t < b;
const UG = -200;
const RX = AX, RY = AY + RH;   // Ringmitte / Ringboden
// ---------- Box-Posen ----------
function guard(c, t, k = 0) { c.arms[0].rotation.set(-2.25 + Math.sin(t * 5 + k) * 0.06, 0, 0.55); c.arms[1].rotation.set(-2.2 + Math.sin(t * 5 + k + 1) * 0.06, 0, -0.55); c.neck.rotation.x = 0.18; c.expr = "angry"; c.root.position.y += Math.abs(Math.sin(t * 6 + k)) * 0.03; c.legs[0].rotation.x = 0.25; c.legs[1].rotation.x = -0.2; }
function punch(c, i, u) { const a = c.arms[i], s = i ? -1 : 1; a.rotation.x = lerp(a.rotation.x, -1.6, u); a.rotation.z = lerp(a.rotation.z, s * 0.12, u); c.root.rotation.y += s * 0.22 * u; }
const jabU = (t, t0, d = 0.22) => { const x = (t - t0) / d; return x < 0 || x > 1 ? 0 : Math.sin(x * Math.PI); };
function hitBack(c, u) { c.neck.rotation.x -= 0.5 * u; c.root.rotation.x -= 0.12 * u; c.expr = u > 0.2 ? "shock" : c.expr; }
function starAt(i, p, t, t0, size = 0.5) { const s = STAR[i]; if (t < t0 || t > t0 + 0.28) return; const u = (t - t0) / 0.28; s.visible = true; s.position.copy(p); s.scale.setScalar(size * (0.6 + u)); s.material.opacity = 1 - u; s.material.rotation = u * 1.2 + i; }
function drops(p, t, t0, dir) { if (t < t0 || t > t0 + 0.6) return; const u = t - t0; SWEATD.forEach((d, i) => { d.visible = true; const a = i * 2.39; d.position.set(p.x + dir.x * u * (1 + (i % 3) * 0.4) + Math.sin(a) * u * 0.6, p.y + u * 1.2 - u * u * 3 + Math.cos(a) * 0.1, p.z + dir.z * u + Math.cos(a) * u * 0.6); }); }
function lie(c, x, z, yaw, u) { c.root.position.set(x, RY + 0.22 * u, z); c.root.rotation.y = yaw; c.root.rotation.x = -1.5 * u; c.arms[0].rotation.set(-2.6 * u, 0, 0.6 * u); c.arms[1].rotation.set(-2.7 * u, 0, -0.5 * u); c.legs[0].rotation.x = -0.3 * u; c.legs[1].rotation.x = 0.2 * u; c.closed = u; c.expr = "neutral"; }
// ---------- Kampf: durchgehende Wege (keine Sprünge), weiche Pose-Übergänge, Handschuhe ohne Durchdringung ----------
function track(keys, t) { if (t <= keys[0][0]) return V(keys[0][1], 0, keys[0][2]); for (let i = 1; i < keys.length; i++) { const a = keys[i - 1], b = keys[i]; if (t < b[0]) { const u = smooth(a[0], b[0], t); return V(lerp(a[1], b[1], u), 0, lerp(a[2], b[2], u)); } } const l = keys[keys.length - 1]; return V(l[1], 0, l[2]); }
const JABS = [[33.85, 1, 1], [34.35, 0, 0], [34.8, 1, 0], [35.2, 0, 1]];   // [Zeit, 1 = Tätowierer schlägt, Arm]
const KF = [-0.78, 0.5], BF = [0.52, 0.5];   // Endstellung (relativ zur Ringmitte)
const KT = () => [[T.sams, -2.3, 2.3], [T.halle + 0.6, -2.3, 2.3], [T.frei + 0.3, -2.2, 0], [T.freiE + 0.3, -2.2, 0], [T.freiE + 1.3, -0.72, 0], [T.tack, -0.72, 0.1], [T.chill - 0.3, -2.25, 0.3], [T.runde + 0.2, -2.25, 0.3], [T.girl + 0.6, -2.3, 2.2], [T.bamm + 0.02, -2.3, 2.2], [T.bamm + 0.45, -2.5, 2.38], [T.move + 0.6, -2.4, 2.3], [T.gw + 0.3, -2.25, 2.1], [T.hocke + 0.2, -2.15, 2.0], [T.haken + 0.2, KF[0] - 0.2, KF[1]], [T.duck + 0.1, KF[0] - 0.5, KF[1]], [T.konter - 0.05, KF[0] - 0.5, KF[1]], [T.konter + 0.2, KF[0] + 0.12, KF[1]], [T.konter + 0.8, KF[0], KF[1]]];
const BT = () => [[T.sams, 2.3, -2.3], [T.halle + 0.6, 2.3, -2.3], [T.frei + 0.3, 2.2, 0], [T.freiE + 0.3, 2.2, 0], [T.freiE + 1.3, 0.72, 0], [T.tack, 0.8, 0.1], [T.chill - 0.3, -0.62, 0.3], [T.runde + 0.2, -0.62, 0.3], [T.girl + 0.6, 2.3, -2.2], [T.guckt, 2.3, -2.2], [T.bamm - 0.3, -1.12, 1.92], [T.erw + 0.2, -1.12, 1.92], [T.move + 1.2, BF[0], BF[1]], [T.konter + 0.15, BF[0] + 0.06, BF[1]], [T.konter + 0.6, BF[0], BF[1]]];
const GT = () => [[T.runde, -1.5, -1.6], [T.girl + 0.4, -1.5, -1.6], [T.guckt, 1.6, 1.0], [T.bamm + 0.8, 2.55, 2.45]];
let KTR, BTR, GTR;
const rP = (p) => V(RX + p.x, RY, p.z);
const lerpAng = (a, b, u) => { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * u; };
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const gloveW = (c, i) => { c.root.updateMatrixWorld(true); return c.gl[i].localToWorld(V(0, -0.05, 0.03)); };
const gR = (c) => 0.29 * c.sc * (c.wide || 1), hR = (c) => HR * c.sc * (c.wide || 1);
function aimRot(c, i, target) { c.root.updateMatrixWorld(true); const l = c.root.worldToLocal(target.clone()).sub(c.arms[i].position).normalize(); return [Math.atan2(-l.z, -l.y), Math.asin(clamp(l.x, -1, 1))]; }
function clearance(c, i, o) { const g = gloveW(c, i); let m = g.distanceTo(headW(o)) - gR(c) - hR(o); for (const j of [0, 1]) m = Math.min(m, g.distanceTo(gloveW(o, j)) - gR(c) - gR(o)); return m; }
// Schlag: Arm von der aktuellen Pose (Deckung) aufs Ziel, aber nie in Kopf/Handschuhe des Gegners hinein
function punchAt(c, i, target, u, o) { const a = c.arms[i].rotation, b0 = [a.x, a.z], b1 = aimRot(c, i, target); (c.pb || (c.pb = {}))[i] = { b0, o };
  const set = (v) => { a.x = lerp(b0[0], b1[0], v); a.z = lerp(b0[1], b1[1], v); };
  set(u); if (u <= 0 || clearance(c, i, o) >= 0.005) return 0; let lo = 0, hi = u; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; set(m); if (clearance(c, i, o) >= 0.005) lo = m; else hi = m; } set(lo); return 1; }
function crouch(c, amt, lean = 0) { const al = 0.95 * amt; c.legs.forEach((l, i) => (l.rotation.x = -al - lean + (i ? 1 : -1) * 0.0)); c.root.rotation.x += lean; c.root.position.y -= 0.95 * c.sc * (1 - Math.cos(al)) + 0.06 * c.sc * amt; }
function relaxed(c, t, k = 0) { c.arms[0].rotation.set(-0.35 + Math.sin(t * 2 + k) * 0.05, 0, 0.3); c.arms[1].rotation.set(-0.35 + Math.sin(t * 2 + k + 1) * 0.05, 0, -0.3); }
function stepLegs(c, tr, t) { const p0 = track(tr, t - 0.05), p1 = track(tr, t + 0.05); const sp = p0.distanceTo(p1) / 0.1; if (sp > 0.15) { const a = Math.sin(t * 9 + c.o.seed) * 0.5 * Math.min(1, sp); c.legs[0].rotation.x += a; c.legs[1].rotation.x -= a; c.root.position.y += Math.abs(Math.cos(t * 9 + c.o.seed)) * 0.02 * Math.min(1, sp); } }
function phoneOn(k) { KPHONE.visible = true; k.root.updateMatrixWorld(true); const g = gloveW(k, 1), s = k.arms[1].localToWorld(V(0, 0, 0)); const dir = g.clone().sub(s).normalize(); KPHONE.position.copy(g).addScaledVector(dir, gR(k) + 0.17); KPHONE.up.set(0, 1, 0); KPHONE.lookAt(headW(k)); }
// Phasen: Posen (nur Rotationen) – Positionen kommen aus den Wegen
const PH = [
  [-1, (k, b, t) => { guard(k, t, 0); guard(b, t, 2); k.expr = "laugh"; k.arms[1].rotation.set(-2.9, 0, -0.4 + Math.sin(t * 6) * 0.15); b.expr = "angry"; }],
  [() => T.freiE, (k, b, t) => { guard(k, t, 0); guard(b, t, 2);
    for (const [t0, w, i] of JABS) { const a = w ? b : k, o = w ? k : b; const u = jabU(t, t0, 0.3); if (u && punchAt(a, i, headW(o), u, o)) hitBack(o, 0.45 * u); } }],
  [() => T.tack, (k, b, t) => { guard(b, t, 2); POSE.shield(k, t, 1); k.expr = "fear"; b.expr = "angry"; const f = t * 8; const i = Math.floor(f) % 2; let u = Math.abs(Math.sin(f * Math.PI)) * 0.9;
    for (const [j, t0] of [[0, T.tack1], [1, T.tack1 + 0.25], [0, T.tack1 + 0.5]]) { const hh = jabU(t, t0, 0.3); if (hh) { u = 0; if (punchAt(b, j, headW(k), hh, k)) hitBack(k, hh * 0.8); } }
    if (u) { if (punchAt(b, i, headW(k), u, k)) hitBack(k, 0.25 * u); } }],
  [() => T.chill, (k, b, t) => { POSE.shield(k, t, 0.8); k.expr = "fear"; k.talk = talkAmt(t, "K"); k.neck.rotation.x = 0.1; k.root.rotation.x = -0.1; guard(b, t, 2); b.expr = "smile"; b.arms[0].rotation.x = -1.2; }],
  [() => T.runde, (k, b, t) => { relaxed(k, t, 0); relaxed(b, t, 2); k.expr = "smile"; b.expr = "neutral";
    const gp = rP(track(GTR, t)); const w = smooth(T.girl, T.girl + 0.6, t); if (w > 0) { const kh = headW(k); k.neck.rotation.y = clamp(nAng(yawTo(kh, gp) - k.root.rotation.y) * w, -1.2, 1.2); k.expr = t > T.amena ? "laugh" : "smile"; }
    if (t > T.amena - 0.2) { const u = smooth(T.amena - 0.2, T.amena + 0.3, t); k.arms[0].rotation.set(lerp(-0.35, -1.2, u), 0, lerp(0.3, 1.1, u)); k.arms[1].rotation.set(lerp(-0.35, -1.2, u), 0, lerp(-0.3, -1.1, u)); k.talk = talkAmt(t, "K"); k.root.position.y += Math.abs(Math.sin(t * 8)) * 0.03; } }],
  [() => T.guckt, (k, b, t) => { relaxed(k, t, 0); k.expr = "smile"; const gp = rP(track(GTR, t)); k.neck.rotation.y = clamp(nAng(yawTo(headW(k), gp) - k.root.rotation.y), -1.2, 1.2); k.neck.rotation.z = 0.15; guard(b, t, 2); b.expr = "angry"; }],
  [() => T.bamm - 0.3, (k, b, t) => { relaxed(k, t, 0); k.expr = "smile"; const gp = rP(track(GTR, t)); const hit = smooth(T.bamm - 0.02, T.bamm + 0.12, t); k.neck.rotation.y = clamp(nAng(yawTo(headW(k), gp) - k.root.rotation.y), -1.2, 1.2) * (1 - hit) - 0.5 * hit; k.neck.rotation.z = 0.15 * (1 - hit);
    guard(b, t, 2); b.expr = "angry"; const u = jabU(t, T.bamm - 0.2, 0.5); if (u) punchAt(b, 1, headW(k), u, k); const h = jabU(t, T.bamm, 0.7); if (h) { hitBack(k, h); k.root.rotation.z = -0.15 * h; k.closed = h; k.expr = "shock"; } }],
  [() => T.erw, (k, b, t) => { POSE.shield(k, t, 0.6); k.expr = "shock"; k.neck.rotation.z = Math.sin(t * 5) * 0.15; k.neck.rotation.x = 0.15 + Math.sin(t * 3.4) * 0.1; k.root.rotation.z = Math.sin(t * 2.6) * 0.06; guard(b, t, 2); b.expr = "smile"; }],
  [() => T.move, (k, b, t) => { guard(k, t, 0); k.expr = "smile"; const u = smooth(T.move + 0.4, T.move + 1.2, t); k.arms[1].rotation.set(lerp(-2.2, -3.0, u), 0, lerp(-0.55, -0.18, u)); k.neck.rotation.x = lerp(0.18, -0.1, u); guard(b, t, 2); b.expr = "squint"; }],
  [() => T.gw, (k, b, t) => { const u = smooth(T.gw, T.gw + 0.4, t); crouch(k, 0.75 * u, 0.12 * u); k.arms[1].rotation.set(-2.6, 0, -0.18); k.arms[0].rotation.set(-1.1, 0, 0.45); k.talk = talkAmt(t, "K"); k.expr = "laugh"; k.neck.rotation.x = -0.25; guard(b, t, 2); b.expr = "shock"; }],
  [() => T.hocke, (k, b, t) => { crouch(k, 0.75, 0.12); const ph = t * 7; k.legs[0].rotation.x += Math.sin(ph) * 0.28; k.legs[1].rotation.x -= Math.sin(ph) * 0.28; k.root.rotation.z = Math.sin(ph) * 0.09; k.root.position.y += Math.abs(Math.cos(ph)) * 0.025;
    k.arms[1].rotation.set(-2.6, 0, -0.18 + Math.sin(ph) * 0.04); k.arms[0].rotation.set(-1.1 + Math.sin(ph) * 0.2, 0, 0.45); k.expr = "laugh"; k.neck.rotation.x = -0.3; k.neck.rotation.y = 0.25; guard(b, t, 2); b.expr = "squint"; b.neck.rotation.z = 0.15; }],
  [() => T.haken, (k, b, t) => { const dd = smooth(T.duck - 0.45, T.duck - 0.1, t); crouch(k, lerp(0.75, 1.3, dd), lerp(0.12, 0.42, dd)); k.arms[1].rotation.set(-2.6, 0, -0.18); k.arms[0].rotation.set(-1.0, 0, 0.5); k.expr = dd > 0.5 ? "squint" : "laugh"; k.neck.rotation.x = lerp(-0.3, -0.45, dd);
    guard(b, t, 2); b.expr = "angry"; const w1 = smooth(T.schwing - 0.2, T.schwing + 0.25, t), w2 = smooth(T.duck - 0.3, T.duck + 0.12, t); const th = lerp(lerp(0.3, 1.35, w1), -1.05, w2);
    b.root.rotation.y += lerp(0.25 * w1, -0.55, w2); b.root.updateMatrixWorld(true); const sh = b.arms[0].localToWorld(V(0, 0, 0)); const f = V(Math.sin(b.root.rotation.y), 0, Math.cos(b.root.rotation.y)), s = V(-f.z, 0, f.x);
    const tg = sh.clone().addScaledVector(f, Math.cos(th)).addScaledVector(s, Math.sin(th)).add(V(0, 0.38, 0)); const fo = smooth(T.duck, T.duck + 0.4, t); b.arms[1].rotation.set(lerp(b.arms[1].rotation.x, -0.5, fo), 0, lerp(b.arms[1].rotation.z, -1.25, fo)); if (w1 > 0) punchAt(b, 0, tg, Math.min(1, w1 * 1.3), k); if (w2 > 0.6) b.expr = "shock"; }],
  [() => T.konter, (k, b, t) => { const up = smooth(T.konter - 0.05, T.konter + 0.25, t); crouch(k, lerp(1.3, 0.2, up), lerp(0.42, -0.05, up)); k.arms[1].rotation.set(-3.2, 0, -0.18); k.arms[0].rotation.set(-0.5, 0, 0.3); k.expr = "angry";
    const u = jabU(t, T.konter + 0.1, 0.5); if (u) punchAt(k, 0, headW(b).add(V(0, -0.3, 0)), u, b); guard(b, t, 2); const ob = 1 - smooth(T.konter + 0.6, T.schlag, t); b.arms[1].rotation.set(lerp(-2.2, -0.5, ob), 0, lerp(-0.55, -1.25, ob)); b.arms[0].rotation.set(lerp(-2.25, -0.5, ob), 0, lerp(0.55, 1.25, ob)); b.root.rotation.y -= 0.35 * (1 - smooth(T.konter, T.konter + 0.8, t)); const h = jabU(t, T.konter + 0.3, 0.7); if (h) { b.neck.rotation.x -= 0.7 * h; b.root.rotation.x -= 0.15 * h; b.expr = "shock"; b.closed = h; }
    if (t > T.konter + 0.6) { k.expr = "laugh"; k.neck.rotation.x = -0.15; } }],
  [() => T.schlag, (k, b, t) => { guard(k, t, 0); guard(b, t, 2); k.arms[1].rotation.set(-3.2, 0, -0.18); const u = smooth(T.schlag + 0.1, T.gleich + 0.15, t); if (t > T.gleich + 0.12) { hitBack(k, 1); hitBack(b, 1); k.closed = b.closed = 1; }
    const sk = V(Math.cos(k.root.rotation.y), 0, -Math.sin(k.root.rotation.y)).multiplyScalar(-0.22), sb = V(Math.cos(b.root.rotation.y), 0, -Math.sin(b.root.rotation.y)).multiplyScalar(-0.22);
    punchAt(k, 0, headW(b).add(sk).add(V(0, -0.08, 0)), u, b); punchAt(b, 0, headW(k).add(sb).add(V(0, 0.05, 0)), u, k); }],
  [() => T.boden, (k, b, t) => { const fall = smooth(T.boden, T.boden + 0.9, t); const kp = k.root.position.clone(), bp = b.root.position.clone();
    lie(k, kp.x - 0.3 * fall, kp.z, k.root.rotation.y, fall); lie(b, bp.x + 0.3 * fall, bp.z, b.root.rotation.y, fall);
    if (t > T.frage + 2.2) { const tw = Math.max(0, Math.sin((t - T.frage) * 5)) * smooth(T.frage + 2.2, T.frage + 2.6, t); k.neck.rotation.x = -0.25 * tw; b.arms[1].rotation.x -= 0.4 * tw; } }],
];
const phStart = (i) => (typeof PH[i][0] === "function" ? PH[i][0]() : PH[i][0]);
const nAng = (a) => lerpAng(0, a, 1);
// nach allen Reaktionen/Übergängen: Schlagarme nachjustieren, bis nichts mehr eindringt
function settle(c, o) { for (const i of [0, 1]) { if (clearance(c, i, o) >= 0.005) continue; const a = c.arms[i].rotation, p = c.pb && c.pb[i]; const b0 = p ? p.b0 : [-2.2, i ? -0.55 : 0.55], e0 = [a.x, a.z];
  const set = (v) => { a.x = lerp(b0[0], e0[0], v); a.z = lerp(b0[1], e0[1], v); }; let lo = 0, hi = 1; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; set(m); if (clearance(c, i, o) >= 0.005) lo = m; else hi = m; } set(lo); } }
function place(t) { const kp = track(KTR, t), bp = track(BTR, t); const k = at(KONYR, RX + kp.x, RY, kp.z, 0), b = at(TATTR, RX + bp.x, RY, bp.z, 0); k.pb = {}; b.pb = {}; TATTR.root.scale.multiplyScalar(0.94);
  // Blick: zum Gegner; in der Pause zur eigenen Ecke; Kony schaut dem Ringgirl hinterher
  const br = smooth(T.runde, T.runde + 0.5, t) * (1 - smooth(T.girl + 0.3, T.girl + 0.9, t));
  const gw = smooth(T.girl + 0.3, T.girl + 1.0, t) * (1 - smooth(T.guckt + 0.3, T.bamm - 0.3, t)) * 0.6;
  k.root.rotation.y = lerpAng(lerpAng(yawTo(kp, bp), yawTo(kp, V(-2.9, 0, 2.9)), br), yawTo(kp, track(GTR, t)), gw);
  b.root.rotation.y = lerpAng(yawTo(bp, kp), yawTo(bp, V(2.9, 0, -2.9)), br); return { k, b }; }
function fighters(t) { if (!KTR) { KTR = KT(); BTR = BT(); GTR = GT(); }
  let i = 0; while (i + 1 < PH.length && t >= phStart(i + 1)) i++;
  const s0 = phStart(i), BL = 0.22;
  let snapK = null, snapB = null;
  if (i > 0 && t - s0 < BL) { const { k, b } = place(s0 - 1e-3); PH[i - 1][1](k, b, s0 - 1e-3); snapK = snap(k); snapB = snap(b); }
  const { k, b } = place(t); PH[i][1](k, b, t);
  if (snapK) { const w = smooth(s0, s0 + BL, t); blendFrom(k, snapK, w); blendFrom(b, snapB, w); }
  stepLegs(k, KTR, t); stepLegs(b, BTR, t); settle(k, b); settle(b, k); if (t > T.move + 0.45) phoneOn(k);
  return { k, b }; }
const PARTS = (c) => [c.root.rotation, c.neck.rotation, c.arms[0].rotation, c.arms[1].rotation, c.legs[0].rotation, c.legs[1].rotation];
function snap(c) { return { r: PARTS(c).map((e) => [e.x, e.y, e.z]), y: c.root.position.y }; }
function blendFrom(c, s, w) { PARTS(c).forEach((e, i) => { e.x = lerpAng(s.r[i][0], e.x, w); e.y = lerpAng(s.r[i][1], e.y, w); e.z = lerpAng(s.r[i][2], e.z, w); }); c.root.position.y = lerp(s.y, c.root.position.y, w); }
let RTR;
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); TATT.arms[1].visible = true; KONYR.arms[1].visible = true; [TMACH, PHONEB, BELL].forEach((o) => (o.visible = false)); BELL.visible = true; STAR.forEach((s) => (s.visible = false)); SWEATD.forEach((d) => (d.visible = false)); POVG.forEach((g) => (g.visible = false)); KPHONE.visible = false; SIGN.visible = false;
  BAG.rotation.set(0, 0, 0);
  // 1) Hook: Kony läuft in der Stadt
  if (t < T.k1) { walkTo(KONY, V(-3.5, 0, 2.4), V(1.5, 0, 2.4), -0.5, 2.0, t, 6.5); KONY.expr = "smile"; if (t > T.stirn) { at(KONY, KONY.root.position.x, 0, 2.4, 0.15); KONY.expr = "smile"; KONY.neck.rotation.x = -0.12; } }
  // 2) Studio: Kony zeigt auf seine Stirn
  if (IN(T.k1 - 0.1, T.tatt, t)) { const c = at(KONY, 79.4, UG, 0.7, 0.1); c.talk = talkAmt(t, "K"); c.expr = "laugh";
    if (t < T.wallah1) { c.arms[0].rotation.set(-2.85, 0, 0.42); c.arms[1].rotation.set(-2.85, 0, -0.42); c.expr = "smile"; } else { c.arms[0].rotation.set(-2.6, 0, 1.0 + Math.sin(t * 9) * 0.2); c.arms[1].rotation.set(-2.6, 0, -1.0 - Math.sin(t * 9 + 1) * 0.2); c.root.position.y += Math.abs(Math.sin(t * 9)) * 0.05; } }
  // 3) Der Tätowierer
  if (IN(T.tatt - 0.1, T.live, t)) { const c = at(TATT, 80.7, UG, -0.4, -0.15); c.expr = "squint"; c.arms[0].rotation.set(-1.35, 0, 1.0); c.arms[1].rotation.set(-1.0, 0, -0.5); TMACH.visible = true; const p = handW(TATT, 1); TMACH.position.copy(p); TMACH.rotation.set(0.4, 0, Math.sin(t * 60) * 0.03);
    if (t > T.legende) { c.expr = "smile"; c.neck.rotation.x = Math.sin((t - T.legende) * 6) * 0.08; } }
  // 4) Kony live im Zimmer
  if (IN(T.live - 0.1, T.views, t)) { const c = at(KONY, 120, UG, -0.5, 0); c.talk = talkAmt(t, "K"); POSE.talk(c, t); c.talk = talkAmt(t, "K"); c.expr = "smile";
    if (t < T.chat) { POSE.wave(c, t); } else if (t > T.null) { c.expr = "laugh"; c.arms[1].rotation.set(-1.7, 0.3, -0.3); c.neck.rotation.y = -0.2; } }
  // 5) Tätowierer schaut aufs Handy
  if (IN(T.views - 0.1, T.ring, t)) { const c = at(TATT, 80.4, UG, 0.2, 0.2); POSE.phoneLook(c, t); c.phone.visible = false; c.expr = t < T.schaut + 0.3 ? "neutral" : "angry"; PHONEB.visible = true; c.root.updateMatrixWorld(true);
    const hp = handW(c, 1).lerp(handW(c, 0), 0.5); PHONEB.position.copy(hp).add(V(0, 0.18, 0.05)); PHONEB.rotation.set(-0.45, c.root.rotation.y, 0);
    if (t > T.tnull) { PHONEB.visible = false; resetPose(c); POSE.selfie(c, t); c.neck.rotation.z = 0; c.arms[0].rotation.set(-1.0, 0, 0.5 + Math.abs(Math.sin(t * 3)) * 0.2); c.talk = talkAmt(t, "T"); c.expr = "angry"; } }
  // 6) Kony lacht am Handy, trainiert
  if (IN(T.deal - 0.1, T.ttrain, t)) { const c = at(KONY, 120, UG, -0.5, 0);
    if (t < T.train) { POSE.selfie(c, t); c.expr = "laugh"; c.talk = talkAmt(t, "K"); }
    else { guard(c, t); const f = t * (t > T.sheesh ? 11 : 5); punch(c, Math.floor(f) % 2, Math.abs(Math.sin(f * Math.PI))); c.expr = t > T.sheesh ? "laugh" : "angry"; c.talk = talkAmt(t, "K"); c.root.position.x += Math.sin(t * 3) * 0.15; } }
  // 7) Tätowierer im Gym mit Sandsack
  if (IN(T.ttrain - 0.1, T.sams, t)) { const c = at(TATT, 160, UG, 0.35, Math.PI); guard(c, t);
    if (t < T.bag) { const f = t * 3.2; const u = Math.abs(Math.sin(f * Math.PI)); punch(c, Math.floor(f) % 2, u); BAG.rotation.x = -0.12 * Math.max(0, Math.sin(f * Math.PI - 0.6)); }
    else if (t < T.konysg) { c.arms[1].rotation.set(-1.55, 0, -0.05); c.arms[0].rotation.set(-1.3, 0, 0.3); c.expr = "squint"; c.neck.rotation.x = 0.1; TMACH.visible = true; TMACH.position.copy(handW(c, 1)); TMACH.rotation.set(-1.4, 0, Math.sin(t * 60) * 0.03); }
    else { at(TATT, 161.0, UG, 0.7, -2.4); guard(c, t); c.expr = "laugh"; POSE.laugh(c, t); const sw = Math.sin((t - T.konysg) * 4) * Math.exp(-(t - T.konysg) * 1.2); BAG.rotation.x = -0.35 * sw; if (t < T.konysg + 0.25) punch(c, 1, jabU(t, T.konysg, 0.25)); } }
  // 8) Arena: ausverkaufte Riesentribüne, Kampf, Ringgirl, Ringrichter
  if (t >= T.sams - 0.1) {
    const hype = t < T.frei || IN(T.gleich, T.zahl, t) || IN(T.konter, T.schlag, t) || IN(T.amena, T.guckt, t) || IN(T.bamm, T.erw, t) || IN(T.gw, T.hocke, t);
    CROWD.update(t, hype);
    FANS.forEach((c, i) => { const side = i % 4, n = Math.floor(i / 4), row = n % 3, col = Math.floor(n / 3); const a = side * Math.PI / 2; const off = -4.2 + col * 2.8 + (row % 2) * 0.9; const d = sD(row) + 0.1;
      const x = RX + Math.sin(a) * d + Math.cos(a) * off, z = Math.cos(a) * d - Math.sin(a) * off; const p = at(c, x, AY + 0.5 + sH(row), z, Math.atan2(RX - x, -z));
      p.expr = hype ? "laugh" : (IN(T.tack, T.chill, t) || IN(T.bamm, T.erw, t) ? "shock" : "smile");
      p.arms[i % 2].rotation.set(-2.6 - Math.sin(t * 7 + i) * 0.3, 0, (i % 2 ? -0.3 : 0.3)); if (hype) { p.arms[1 - (i % 2)].rotation.set(-2.7, 0, i % 2 ? 0.3 : -0.3); p.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.08; } });
    const { k, b } = fighters(t);
    // Ringrichter: läuft, nie teleportiert
    if (!RTR) RTR = [[T.sams, 0.1, -2.0], [T.halle + 0.5, 0.1, -2.0], [T.frei - 0.1, 0, -0.9], [T.freiE + 0.5, 0, -0.9], [T.freiE + 1.3, 0.1, -2.0], [T.boden + 0.3, 0.1, -2.0], [T.boden + 1.2, -0.06, -0.95]];
    const rp = track(RTR, t); const r = at(REF, RX + rp.x, RY, rp.z, 0); const mid = k.root.position.clone().lerp(b.root.position, 0.5); r.root.rotation.y = yawTo(r.root.position, mid); r.expr = "neutral"; relaxed(r, t, 4); stepLegs(r, RTR, t);
    if (IN(T.frei - 0.1, T.freiE + 0.4, t)) { r.arms[1].rotation.set(-2.9, 0, -0.2); r.arms[0].rotation.set(-2.9, 0, 0.2); r.talk = talkAmt(t, "R"); }
    if (t > T.boden + 1.1) { r.talk = talkAmt(t, "R"); const c2 = Math.sin((t - T.zahl) * Math.PI / 0.5); r.arms[1].rotation.set(-1.6 - Math.max(0, c2) * 0.9, 0, -0.2); r.expr = "shock"; }
    // Ringgirl mit RUNDE-2-Schild
    if (IN(T.runde, T.move + 0.5, t)) { const gp = track(GTR, t); const g = at(RGIRL, RX + gp.x, RY, gp.z, 0.4); stepLegs(g, GTR, t); g.root.rotation.z = Math.sin(t * 4.5) * 0.06; g.expr = "smile";
      g.arms[0].rotation.set(-2.95, 0, 0.28); g.arms[1].rotation.set(-2.95, 0, -0.28); g.neck.rotation.z = Math.sin(t * 2) * 0.05; SIGN.visible = true; g.root.updateMatrixWorld(true);
      const hp = g.arms[0].localToWorld(V(0, -1.05, 0)).lerp(g.arms[1].localToWorld(V(0, -1.05, 0)), 0.5); SIGN.position.copy(hp).add(V(0, 0.22, 0)); SIGN.rotation.set(0, g.root.rotation.y, g.root.rotation.z * 0.5); }
  }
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
// POV eines Boxers: Kamera im Kopf, eigene Handschuhe vorne im Bild
function pov(me, other, col, t, punches = [0, 0], tgtOff = V(0, 0, 0), fov = 62, back = 0.1) {
  const h = headW(me), o = headW(other).add(tgtOff); const dir = o.clone().sub(h).normalize(); me.root.visible = false;
  camera.position.copy(h).addScaledVector(dir, back); camera.up.set(0, 1, 0); camera.lookAt(o); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const R = V(1, 0, 0).applyQuaternion(camera.quaternion), U = V(0, 1, 0).applyQuaternion(camera.quaternion), F = V(0, 0, -1).applyQuaternion(camera.quaternion);
  POVG.forEach((g, i) => { g.visible = true; g.mat.color.set(col); const s = i ? 1 : -1, ex = punches[i]; g.position.copy(camera.position).addScaledVector(R, s * lerp(0.2, 0.06, ex)).addScaledVector(U, lerp(-0.19, -0.04, ex) + Math.sin(t * 5 + i) * 0.01).addScaledVector(F, 0.36 + ex * 0.45); g.quaternion.copy(camera.quaternion); });
}
// 1) Luftbild → Kony auf der Straße → Stirn-Tattoo
shot(0, T.stirn, (lt, t, d) => camSpline(lt, d, [V(26, 24, 26), V(10, 9, 12), V(1.0, 2.0, 5.6)], [V(0, 0, -4), V(0, 1.6, 2.4), V(KONY.root.position.x, 1.75, 2.4)], ease.io, 56, 46), [0, 2, 30]);
shot(T.stirn, T.k1, (lt, t, d) => { const h = headW(KONY); camSpline(lt, d, [h.clone().add(V(0.15, 0.55, 1.5)), h.clone().add(V(0.05, 0.42, 0.95))], [h.clone().add(V(0, 0.38, 0))], ease.out, 40, 34); }, [0, 3, 20]);
// 2) Studio: Kony zeigt aufs Tattoo
shot(T.k1, T.wallah1, (lt, t, d) => { /*UG*/ near(KONY, V(0.1, 0.05, 1.2), 46, 40, ease.sine, V(0, 0.1, 0))(lt, t, d); hand(t, 0.006); });
shot(T.wallah1, T.tatt, (lt, t, d) => camSpline(lt, d, [V(81.6, UG + 1.2, 2.7), V(81.2, UG + 1.15, 2.5)], [V(79.5, UG + 1.4, 0.6)], ease.sine, 50, 46));
// 3) Tätowierer: Froschperspektive, Details, Legende
shot(T.tatt, T.glatze, (lt, t, d) => camSpline(lt, d, [V(81.2, UG + 0.4, 1.6), V(81.0, UG + 0.45, 1.3)], [V(80.6, UG + 1.9, -0.4)], ease.sine, 54, 50));
shot(T.glatze, T.legende, (lt, t, d) => { /*UG*/ const h = headW(TATT); camSpline(lt, d, [h.clone().add(V(0.4, 0.5, 2.3)), h.clone().add(V(0.4, -0.3, 2.2)), h.clone().add(V(0.4, -0.75, 2.1))], [h.clone().add(V(0, 0.4, 0)), h.clone().add(V(0, -0.35, 0)), h.clone().add(V(0, -0.75, 0))], ease.io, 42, 42); });
shot(T.legende, T.live, (lt, t, d) => { /*UG*/ near(TATT, V(-0.6, -0.5, 1.3), 48, 44, ease.out, V(0, 0, 0))(lt, t, d); });
// 4) Kony geht live
shot(T.live, T.chat, (lt, t, d) => camSpline(lt, d, [V(122.2, UG + 2.3, 2.4), V(121.8, UG + 2.1, 2.2)], [V(120, UG + 1.2, -0.3)], ease.sine, 54, 50));
shot(T.chat, T.views, (lt, t, d) => { /*UG*/ const h = headW(KONY); camSpline(lt, d, [V(120, UG + 1.55, 1.22), V(120, UG + 1.55, 1.12)], [h.clone().add(V(0, -0.2, 0))], ease.sine, 50, 46); hand(t, 0.004); });
// 5) Tätowierer sieht das Video
shot(T.views, T.schaut, (lt, t, d) => { /*UG*/ PHONEB.updateMatrixWorld(true); const p = PHONEB.position.clone(); const n = V(0, 0, 1).applyQuaternion(PHONEB.quaternion); camSpline(lt, d, [p.clone().addScaledVector(n, 0.95), p.clone().addScaledVector(n, 0.75)], [p], ease.out, 46, 44); });
shot(T.schaut, T.tnull, (lt, t, d) => { /*UG*/ near(TATT, V(0.35, 0.05, 1.25), 44, 38, ease.sine, V(0, 0, 0))(lt, t, d); });
shot(T.tnull, (T.tnull + T.ring) / 2 + 0.3, (lt, t, d) => { /*UG*/ TATT.root.updateMatrixWorld(true); const p = TATT.phone.localToWorld(V(0, 0, 0)), h = headW(TATT); TATT.phone.visible = false; TATT.arms[1].visible = false; camera.position.copy(p).addScaledVector(p.clone().sub(h).normalize(), 0.6); camera.up.set(0, 1, 0); camera.lookAt(h.add(V(0, -0.1, 0))); camera.fov = 62; camera.updateProjectionMatrix(); hand(t, 0.005); });
shot((T.tnull + T.ring) / 2 + 0.3, T.ring, (lt, t, d) => { /*UG*/ near(TATT, V(-0.9, -0.1, 0.9), 46, 42, ease.sine, V(0, -0.15, 0))(lt, t, d); });
shot(T.ring, T.deal, (lt, t, d) => { const c = V(-7.2, 3.4, -5.5), n = V(Math.sin(0.45), 0, Math.cos(0.45)); camSpline(lt, d, [c.clone().addScaledVector(n, 6.5).add(V(0, -1.2, 0)), c.clone().addScaledVector(n, 4.6).add(V(0, -0.6, 0))], [c], ease.out, 50, 48); }, [-4, 3, 14]);
// 6) Kony: „Deal, Bro!“ + Training
shot(T.deal, T.train, (lt, t, d) => { /*UG*/ near(KONY, V(-0.7, 0.1, 1.1), 46, 42)(lt, t, d); });
shot(T.train, T.sheesh, (lt, t, d) => camSpline(lt, d, [V(118.0, UG + 1.4, 2.4), V(118.5, UG + 1.3, 2.2)], [V(120, UG + 1.2, -0.4)], ease.sine, 52, 50));
shot(T.sheesh, T.ttrain, (lt, t, d) => { /*UG*/ near(KONY, V(-0.5, -0.2, 1.1), 46, 40, ease.out)(lt, t, d); shakeCam(t, 0.006); });
// 7) Gym
shot(T.ttrain, T.bag, (lt, t, d) => camSpline(lt, d, [V(162.6, UG + 1.3, 1.6), V(162.3, UG + 1.3, 1.3)], [V(160, UG + 1.4, -0.2)], ease.sine, 52, 48));
shot(T.bag, T.konysg, (lt, t, d) => camSpline(lt, d, [V(158.0, UG + 1.6, -0.6), V(158.2, UG + 1.6, -0.5)], [V(160, UG + 1.5, -0.1)], ease.sine, 46, 42));
shot(T.konysg, T.sams, (lt, t, d) => { /*UG*/ const p = BAG.localToWorld(V(0, -0.95, 0)); camSpline(lt, d, [p.clone().add(V(-0.9, 0.1, 2.0)), p.clone().add(V(-0.7, 0.1, 1.7))], [p], ease.out, 46, 42); });
// 8) Arena
const faceDir = (c) => { const y = c.root.rotation.y + c.neck.rotation.y; return V(Math.sin(y), 0, Math.cos(y)); };
const rotY = (v, a) => V(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a));
const fightMid = () => headW(KONYR).lerp(headW(TATTR), 0.5);
shot(T.sams, T.halle, (lt, t, d) => camSpline(lt, d, [V(RX + 16, AY + 15, 19), V(RX + 11, AY + 11, 14)], [V(RX, RY, 0)], ease.sine, 62, 56));
shot(T.halle, T.frei, (lt, t, d) => camSpline(lt, d, [V(RX - 6.2, AY + 3.6, 6.2), V(RX - 4.6, AY + 3.0, 6.6)], [V(RX + 1, RY + 0.8, -1), V(RX + 1.5, RY + 0.8, -1.5)], ease.sine, 52, 50));
shot(T.frei, T.freiE + 0.6, (lt, t, d) => camSpline(lt, d, [V(RX, RY + 1.2, 4.6), V(RX, RY + 1.3, 3.8)], [V(RX, RY + 1.4, -1.0)], ease.sine, 52, 48));
shot(T.freiE + 0.6, 34.0, (lt, t, d) => { /*UG*/ const a = lerp(-0.4, 0.6, ease.sine(clamp(lt / d))); camera.position.set(RX + Math.sin(a) * 3.0, RY + 1.6, Math.cos(a) * 3.0); camera.lookAt(RX, RY + 1.3, 0); camera.fov = 50; camera.updateProjectionMatrix(); });
shot(34.0, T.tack, (lt, t, d) => { /*UG*/ pov(KONYR, TATTR, "#d81e2c", t, [jabU(t, 34.35, 0.3), jabU(t, 35.2, 0.3)], V(0, -0.1, 0), 62, -0.25); if (jabU(t, 34.8, 0.25)) shakeCam(t, 0.015); });
shot(T.tack, T.tack1, (lt, t, d) => { /*UG*/ const h = headW(TATTR); camSpline(lt, d, [h.clone().add(V(-1.3, -0.3, 1.2)), h.clone().add(V(-1.3, -0.25, 0.9))], [h.clone().add(V(-0.6, -0.2, 0))], ease.sine, 50, 46); shakeCam(t, 0.006); });
shot(T.tack1, T.chill, (lt, t, d) => { /*UG*/ pov(KONYR, TATTR, "#d81e2c", t, [0.15, 0.15], V(0, 0, 0), 64, -0.32); shakeCam(t, 0.01 + (IN(T.tack1, T.tack1 + 0.8, t) ? 0.015 : 0)); });
shot(T.chill, T.runde, (lt, t, d) => { /*UG*/ near(KONYR, V(0.9, 0.05, 1.0), 44, 40)(lt, t, d); });
// Rundenpause: Ringgirl (Kamera fährt mit ihr, durch die Seile)
shot(T.runde, T.amena, (lt, t, d) => { /*UG*/ const g = RGIRL.root.position; const u = clamp(lt / d); camera.position.set(g.x + lerp(-0.6, 0.4, u), RY + 1.7, Math.min(g.z + 3.1, 4.1)); camera.lookAt(g.x, RY + 1.25, g.z); camera.fov = 50; camera.updateProjectionMatrix(); });
shot(T.amena, T.guckt, (lt, t, d) => { /*UG*/ const h = headW(KONYR), f = faceDir(KONYR); camSpline(lt, d, [h.clone().addScaledVector(rotY(f, 0.35), 1.6).add(V(0, 0.05, 0)), h.clone().addScaledVector(rotY(f, 0.3), 1.25)], [h.clone().add(V(0, -0.05, 0))], ease.sine, 44, 40); });
shot(T.guckt, T.bamm, (lt, t, d) => { /*UG*/ const h = headW(KONYR), f = faceDir(KONYR); const p = h.clone().addScaledVector(f, -1.25).addScaledVector(rotY(f, Math.PI / 2), -0.75).add(V(0, 0.3, 0)); camera.position.copy(p); camera.lookAt(h.clone().addScaledVector(f, 3).add(V(0, -0.2, 0))); camera.fov = 52; camera.updateProjectionMatrix(); });
shot(T.bamm, T.erw, (lt, t, d) => { /*UG*/ const m = fightMid(); const n = headW(TATTR).sub(headW(KONYR)); n.y = 0; n.normalize(); const pp = V(n.z, 0, -n.x); if (pp.z > 0) pp.multiplyScalar(-1); camSpline(lt, d, [m.clone().addScaledVector(pp, 2.4).add(V(0, 0.1, 0)), m.clone().addScaledVector(pp, 2.0)], [m], ease.out, 46, 42); if (IN(T.bamm, T.bamm + 0.35, t)) shakeCam(t, 0.03); });
shot(T.erw, T.move, (lt, t, d) => { /*UG*/ near(KONYR, V(0.3, 0.05, -1.3), 46, 42)(lt, t, d); hand(t, 0.008); });
shot(T.move, T.gw, (lt, t, d) => { /*UG*/ const h = headW(KONYR), f = faceDir(KONYR); camSpline(lt, d, [h.clone().addScaledVector(rotY(f, 0.7), 2.0).add(V(0, 0.2, 0)), h.clone().addScaledVector(rotY(f, 0.6), 1.6).add(V(0, 0.3, 0))], [h.clone().add(V(0, 0.3, 0))], ease.sine, 50, 46); });
// Gimble Walk
shot(T.gw, T.hocke, (lt, t, d) => { /*UG*/ const k = KONYR.root.position, f = V(Math.sin(KONYR.root.rotation.y), 0, Math.cos(KONYR.root.rotation.y)); camSpline(lt, d, [k.clone().addScaledVector(rotY(f, 0.45), 1.9).add(V(0, 0.3, 0)), k.clone().addScaledVector(rotY(f, 0.35), 1.6).add(V(0, 0.25, 0))], [headW(KONYR).add(V(0, 0.25, 0))], ease.out, 58, 54); });
shot(T.hocke, T.filmt, (lt, t, d) => { /*UG*/ pov(TATTR, KONYR, "#2350e0", t, [0, 0], V(0, -0.15, 0), 60, -0.3); });
shot(T.filmt, T.haken, (lt, t, d) => { /*UG*/ KPHONE.updateMatrixWorld(true); const p = KPHONE.position.clone(), h = headW(KONYR); KPHONE.visible = false; KONYR.arms[1].visible = false; camera.position.copy(p).addScaledVector(p.clone().sub(h).normalize(), 0.45); camera.up.set(0, 1, 0); camera.lookAt(h.addScaledVector(faceDir(KONYR), 0.25).add(V(0, -0.1, 0))); camera.fov = 72; camera.updateProjectionMatrix(); hand(t, 0.006); });
shot(T.haken, T.konter, (lt, t, d) => { /*UG*/ const m = V(RX + (KF[0] + BF[0]) / 2, RY + 1.0, 0.5); camSpline(lt, d, [m.clone().add(V(-0.3, 0.15, 2.6)), m.clone().add(V(-0.2, 0.1, 2.5))], [m.clone().add(V(-0.2, -0.1, 0))], ease.sine, 66, 62); });
shot(T.konter, T.schlag, (lt, t, d) => { /*UG*/ const hb = headW(TATTR); const m = V(RX + (KF[0] + BF[0]) / 2, RY, 0.5); camSpline(lt, d, [m.clone().add(V(-0.35, 0.45, 1.5)), m.clone().add(V(-0.3, 0.5, 1.35))], [hb.clone().add(V(-0.15, -0.25, 0))], ease.out, 52, 48); if (IN(T.konter + 0.15, T.konter + 0.45, t)) shakeCam(t, 0.02); });
shot(T.schlag, T.boden, (lt, t, d) => { /*UG*/ const c = fightMid(); const a = lerp(-1.2, 0.2, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * 2.1, c.y + 0.1, c.z + Math.cos(a) * 2.1); camera.lookAt(c); camera.fov = 46; camera.updateProjectionMatrix(); if (IN(T.gleich + 0.1, T.gleich + 0.5, t)) shakeCam(t, 0.03); });
const LM = () => V(RX + (KF[0] + BF[0]) / 2, RY, 0.5);
shot(T.boden, T.zahl, (lt, t, d) => { const c = LM(); camSpline(lt, d, [c.clone().add(V(2.4, 2.4, 1.6)), c.clone().add(V(2.0, 2.8, 1.4))], [c.clone().add(V(0, 0.2, 0))], ease.sine, 54, 52); });
shot(T.zahl, T.frage, (lt, t, d) => { /*UG*/ const h = headW(KONYR); camSpline(lt, d, [h.clone().add(V(0, 0.1, 0)), h.clone().add(V(0, 0.12, 0))], [headW(REF).add(V(0, 0.3, 0))], ease.sine, 64, 60); KONYR.root.visible = false; KPHONE.visible = false; hand(t, 0.012); });
shot(T.frage, DURATION + 1, (lt, t, d) => { /*UG*/ const c = LM(); const u = ease.out(clamp(lt / 6)); camera.position.set(c.x + 0.01, c.y + lerp(3.6, 6.4, u), c.z + 0.01); camera.up.set(-1, 0, 0); camera.lookAt(c); camera.up.set(0, 1, 0); camera.fov = 50; camera.updateProjectionMatrix(); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const ug = camera.position.y < -100; sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); sun.intensity = ug ? 0.35 : 2.1; hemi.intensity = ug ? 0.35 : 0.8; TOWN.environmentIntensity = ug ? 0.15 : 0.3;
  const arena = ug && camera.position.x > 250; if (arena) { hemi.intensity = 0.2; TOWN.environmentIntensity = 0.12; g.vig.value = 0.45; }
  // Treffer-Effekte im Ring
  if (t > T.frei) { const kh = headW(KONYR), bh = headW(TATTR);
    for (const [t0, p, i] of [[JABS[0][0] + 0.12, kh, 0], [JABS[1][0] + 0.12, bh, 1], [JABS[2][0] + 0.12, kh, 2], [JABS[3][0] + 0.12, bh, 0], [T.tack1 + 0.12, kh, 0], [T.tack1 + 0.37, kh, 1], [T.tack1 + 0.62, kh, 2], [T.bamm + 0.05, kh, 0], [T.konter + 0.33, bh, 1], [T.gleich + 0.12, kh, 0], [T.gleich + 0.12, bh, 1]]) starAt(i, p.clone().add(V(0, 0.05, 0)), t, t0, 0.7);
    drops(kh, t, T.bamm + 0.05, V(-1, 0, 0.3)); if (t > T.konter) drops(bh, t, T.konter + 0.33, V(1, 0, -0.3)); if (t > T.gleich) drops(bh, t, T.gleich + 0.12, V(1, 0, -0.3)); }
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.freiE, 0.25, 0.3, "#ffffff"); for (const t0 of [T.tack1 + 0.12, T.tack1 + 0.37, T.tack1 + 0.62, T.bamm + 0.05, T.konter + 0.33]) fl(t0, 0.15, 0.35, "#ffffff"); fl(T.gleich + 0.12, 0.3, 0.45, "#ffffff"); fl(T.gw + 0.1, 0.2, 0.3, "#ffe0a0");
  if (t > T.gleich + 0.12 && t < T.gleich + 0.5) g.rgb.value = 0.8 * (1 - (t - T.gleich - 0.12) / 0.38);
  if (IN(T.move, T.gw, t)) { g.dark.value = 0.3 * smooth(T.move, T.move + 0.6, t); g.warm.value = 0.2; }
  if (IN(T.amena, T.guckt + 0.5, t)) { g.warm.value = 0.35; }
  if (IN(T.zahl, T.frage, t)) { g.vig.value = 0.7; g.rgb.value = 0.15; }
  if (t >= T.teil) { const u = smooth(T.teil, T.teil + 0.4, t); g.sat.value = lerp(1.12, 0.25, u); g.dark.value = 0.25 * u; }
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
// Kollisionsprüfung: kleinster Abstand Handschuh↔Kopf / Handschuh↔Handschuh / Körper↔Körper im Kampf
window.CLIP = (t0, t1, dt = 1 / 30) => { const out = []; for (let t = t0; t < t1; t += dt) { cast(t); const k = KONYR, b = TATTR; if (!k.root.visible || !b.root.visible) continue; let m = 9, what = "";
  for (const [c, o] of [[k, b], [b, k]]) for (const i of [0, 1]) { const g = gloveW(c, i); const dh = g.distanceTo(headW(o)) - gR(c) - hR(o); if (dh < m) { m = dh; what = (c === k ? "K" : "T") + i + ">head"; } for (const j of [0, 1]) { const dg = g.distanceTo(gloveW(o, j)) - gR(c) - gR(o); if (dg < m) { m = dg; what = (c === k ? "K" : "T") + i + ">gl" + j; } } }
  const dh2 = headW(k).distanceTo(headW(b)) - hR(k) - hR(b); if (dh2 < m) { m = dh2; what = "heads"; }
  const kp = k.root.position, bp = b.root.position; const db = Math.hypot(kp.x - bp.x, kp.z - bp.z) - 0.85; if (db < m) { m = db; what = "bodies"; }
  let h = 9; for (const [c, o] of [[k, b], [b, k]]) for (const i of [0, 1]) h = Math.min(h, gloveW(c, i).distanceTo(headW(o)) - gR(c) - hR(o)); out.push([+t.toFixed(2), +m.toFixed(3), what, +h.toFixed(3)]); } return out; };
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
