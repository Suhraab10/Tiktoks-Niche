// „Was wäre, wenn …“ – Video 47 „Spiegel“ (Three.js), reine Funktion der Timeline-Zeit t.
// Einheiten: Meter. Fernsehturm steht im Ursprung. x = Osten, z = Süden.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T, TALK, ENVV } from "./timing.js";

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
  if (hs === "short" || hs === "pigtails" || hs === "bun" || hs === "long" || hs === "curls") { if (!o.topHat && !o.officerCap && !o.beanie && !o.balaclava) { hairCap(); if (!o.strands) lumps(hs === "curls" ? 16 : 8, o.seed + 3); } else hairCap(1.03, 0.5, -0.9); }
  if (hs === "bun") hp(ell(0.36, 0.32, 0.36), hairM, 0, 0.78, -0.62);
  if (hs === "pigtails") for (const s of [-1, 1]) hp(ell(0.26, 0.42, 0.26), hairM, s * 0.98, -0.15, -0.25);
  if (hs === "long") hp(ell(0.95, 1.0, 0.5), hairM, 0, -0.35, -0.55);
  if (hs === "bald") hp(geo("bald", () => new THREE.SphereGeometry(1.03, 32, 8, Math.PI * 0.6, Math.PI * 0.8, Math.PI * 0.48, Math.PI * 0.2)), hairM, 0, 0, 0);
  if (o.beard) hp(ell(0.82, 0.5, 0.6), hairM, 0, -0.52, 0.32);
  if (o.mustache) for (const s of [-1, 1]) { const q = hp(ell(0.17, 0.07, 0.08), hairM, s * 0.13, -0.26, 0.95); q.rotation.z = -s * 0.25; }
  addHeadGear(o, hp);
  const phone = RB(0.24, 0.42, 0.05, M("#111"), 0.03); phone.position.set(0, -1.12, 0.18); phone.rotation.x = -1.2; arms[1].add(phone); phone.visible = false;
  const cup = RB(0.18, 0.28, 0.18, M("#f4f2ee"), 0.03); cup.position.set(0, -1.15, 0.12); arms[0].add(cup); cup.visible = !!o.cup;
  const c = { o, HG, root, legs, arms, neck, head, eyes, brows, mouth, teeth, corners, phone, cup, expr: "neutral", talk: 0, sc, props: [] };
  blocks.push(c); return c;
}
function resetPose(c) { c.legs.forEach((l) => l.rotation.set(0, 0, 0)); c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.06 : 0.06)); c.neck.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.expr = "neutral"; c.talk = 0; c.phone.visible = false; }
function walkPose(c, ph, amt = 1, armAmt = 1) { const a = Math.sin(ph) * 0.65 * amt; c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * 0.8 * armAmt; c.arms[1].rotation.x = a * 0.8 * armAmt; c.root.position.y += Math.abs(Math.cos(ph)) * 0.05 * amt * c.sc; }
function faceUpdate(c, t) {
  const blink = c.noBlink ? 1 : Math.min(((t * 0.9 + c.o.seed * 0.37) % 4) < 0.12 ? 0.15 : 1, 1 - 0.93 * (c.closed || 0)); const wide = c.expr === "shock" || c.expr === "fear" ? 1.25 : 1;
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
const PRI_SIGN = signMesh("RATHAUS", 7.4, 1.15, "#1f2a44", "#ffffff", 86, { border: "#3d8bff" }); PRI_SIGN.position.set(PRI.gx, 6.9, 0.52); TOWN.add(PRI_SIGN);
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
  const s = signMesh("STADTPARK", 2.4, 0.7, "#e2232b", "#ffffff", 120); s.position.set(-20.5, HLINE + 0.05, 0.36); TOWN.add(s); }
// ---------- Platz mit Frauenstatue ----------
ground(22, 24, 0, -13, null, paveTex);
const STONE = { skin: "#d7d2c6", top: "#d7d2c6", pants: "#d7d2c6", hair: "#c9c3b5", shoe: "#c9c3b5", brow: "#bdb6a6" };
plain(4.2, 2.4, 4.2, M("#e8e2d4", { roughness: 0.6 }), 0, 1.2, -17); plain(4.8, 0.4, 4.8, M("#d8d0c0"), 0, 0.2, -17);
{ const s = signMesh("UNSERE STADT", 3.8, 0.8, "#c9a24a", "#ffffff", 110); s.position.set(0, 1.6, -14.88); TOWN.add(s); }
const LADY = makeBlock({ seed: 900, ...STONE, hairStyle: "long", coatLen: 1.5, scale: 2.1, lines: false }, TOWN); LADY.root.position.set(0, 2.4, -17);
{ const torch = new THREE.Group(); const h = cyl(0.12, 0.08, 1.0, M("#c9a24a", { metalness: 0.8, roughness: 0.3 }), 12); torch.add(h); const f = sph(0.22, NEON("#ffb43a", 1.6), 14); f.position.y = 0.6; f.scale.y = 1.5; torch.add(f); torch.position.set(0, -1.25, 0.1); LADY.arms[1].add(torch); }
// Gesetzes-Plakat §2
{ const t = canvasTex(640, 400, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e2232b"; c.fillRect(0, 0, w, 70); c.fillStyle = "#ffffff"; c.font = "700 50px 'Lilita One'"; c.textAlign = "center"; c.fillText("§ 1  STADTGESETZ", w / 2, 52);
    c.fillStyle = "#151a24"; c.font = "700 84px 'Lilita One'"; c.font = "700 66px 'Lilita One'"; c.fillText("AB 22 UHR", w / 2, 150); c.fillText("ALLE SPIEGEL", w / 2, 235); c.fillStyle = "#e2232b"; c.fillText("ZUDECKEN!", w / 2, 325); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
  const g = new THREE.Group(); g.position.set(-7.2, 0, -5.5); g.rotation.y = 0.45; TOWN.add(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); p.position.set(0, 3.4, 0.08); g.add(p);
  plain(5.0, 3.2, 0.12, M("#2a2e36"), 0, 3.4, 0, g); for (const x of [-1.8, 1.8]) plain(0.18, 2.0, 0.18, M("#2a2e36"), x, 1.0, 0, g); }
// Bühne mit Banner
const STAGE = V(0, 0.7, -8.6);
{ plain(9, 0.7, 4.2, M("#c0262d", { roughness: 0.6 }), 0, 0.35, -8.6); plain(9.2, 0.08, 4.4, M("#f4f2ee"), 0, 0.72, -8.6, TOWN, false);
  const b = signMesh("STADTFEST", 8.6, 1.3, "#7a2bd6", "#ffe14a", 78, { border: "#ffe14a" }); b.position.set(0, 4.1, -10.6); TOWN.add(b); for (const x of [-4.3, 4.3]) plain(0.16, 4.8, 0.16, M("#3a3a42"), x, 2.4, -10.7);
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
{ const p1 = signMesh("BÄCKEREI", 2.6, 3.2, "#ff3d9a", "#ffffff", 120, { border: "#ffffff" }); const p2 = signMesh("FRISCHES BROT", 2.6, 3.2, "#7a3cff", "#ffffff", 110, { border: "#ffffff" });
  for (const [p, x] of [[p1, -3.2], [p2, -0.2]]) { p.position.set(x, 2.1, 16.44); p.rotation.y = Math.PI; TOWN.add(p); }
  const vm = box(1.5, 2.6, 0.9, M("#ff5fa2", { roughness: 0.4 }), 0.12); vm.position.set(3.2, 1.3, 15.9); vm.castShadow = true; TOWN.add(vm); const gl = box(1.0, 1.3, 0.05, M("#cfefff", { emissive: "#bfe8ff", emissiveIntensity: 0.6 }), 0.03); gl.position.set(3.2, 1.6, 15.43); TOWN.add(gl);
  const s = signMesh("BROT", 1.3, 0.35, "#ffffff", "#ff3d9a", 140); s.position.set(3.2, 2.45, 15.43); s.rotation.y = Math.PI; TOWN.add(s); }
// ---------- Selbstverteidigung im Park ----------
ground(14, 9, 41, -6, "#6dbd50");
for (let i = 0; i < 4; i++) plain(2.4, 0.1, 2.4, M(i % 2 ? "#3d6bff" : "#2a52d6", { roughness: 0.8 }), 36 + i * 2.6, 0.06, -5, TOWN, false);
{ const s = signMesh("STADTPARK", 7, 1.0, "#ffffff", "#e2232b", 72, { border: "#e2232b" }); s.position.set(40, 2.6, -9.2); TOWN.add(s); for (const x of [36.8, 43.2]) plain(0.14, 3.1, 0.14, M("#3a3a42"), x, 1.55, -9.25); }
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
  const s = signMesh("CAFÉ", 2.0, 0.45, "#3d6bff", "#ffffff", 90); s.position.set(SINK.x, 0.6, SINK.z + 0.46); TOWN.add(s); }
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
// Video 47 „Spiegel“: Nach 22 Uhr darf niemand in den Spiegel schauen.
// Nachtstadt, Kinderzimmer mit echtem Spiegel-Raum (gespiegelte Kopie hinter dem Glas), Küche, Figuren mit Strähnen-Haar.
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO, SCOREM].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
const UGY = -200;
// ---------- Haar: Strähnen-Büschel (InstancedMesh im Kopfraum, Radius 1) ----------
// Eine Strähne: flaches, spitz zulaufendes Band, das sich an die Kopfkugel anschmiegt; Ansatz dunkler, Spitze heller.
const LOCKG = (() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 7, 12); g.translate(0, 0.5, 0); const P = g.attributes.position, col = [];
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 - y * 0.85; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k * 0.07 - 0.2 * y * y); const c = 0.55 + 0.6 * y; col.push(c, c, c); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; })();
function addStrands(c, { n = 420, len = 0.45, part = 0.3, fringe = 1, back = 1, ymin = 0.2, seed = 1, col } = {}) {
  const base = new THREE.Color(col || c.o.hair), rnd = mulberry32(seed), m4 = new THREE.Matrix4();
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.48, metalness: 0.05, side: THREE.DoubleSide });
  const layers = [[Math.round(n * 0.5), 0.15, 0.27, 1.25], [Math.round(n * 1.6), 0.03, 0.05, 1.05]];   // [Anzahl, Breite min, max, Länge] – erst breite Büschel, dann feine Strähnen
  const im = new THREE.InstancedMesh(LOCKG, mat, layers[0][0] + layers[1][0]); let k = 0;
  for (const [cnt, w0, w1, lk] of layers) for (let j = 0, guard = 0; j < cnt && guard < 40000; guard++) {
    const a = rnd() * Math.PI * 2, y = ymin + rnd() * (1 - ymin), rr = Math.sqrt(1 - y * y); const p = V(Math.sin(a) * rr, y, Math.cos(a) * rr);
    if (p.z > 0.35 && p.y < 0.7) continue;   // Gesicht frei lassen
    const side = Math.sign(p.x - part) || 1; let d = V(side * 0.9, -0.65, -0.35 * back); let L = len * lk * (0.75 + rnd() * 0.5);
    if (fringe && p.z > 0.25 && p.y > 0.62) { d = V(side * fringe, -0.3, 0.45); L *= 0.6; }
    d.add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.25)); d.addScaledVector(p, -d.dot(p)).normalize();
    const X = new THREE.Vector3().crossVectors(d, p).normalize(), W = w0 + rnd() * (w1 - w0);
    m4.makeBasis(X.multiplyScalar(W), d.clone().multiplyScalar(L), p.clone().multiplyScalar(2.5 * L * L * (0.2 + rnd() * 0.35) + 0.14)); m4.setPosition(p.clone().multiplyScalar(1.03 + rnd() * 0.05));
    im.setMatrixAt(k, m4); im.setColorAt(k, base.clone().offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * 0.12)); k++; j++;
  }
  im.count = k; im.castShadow = true; c.HG.add(im); return im;
}
const hairPart = (c, g, m, x, y, z) => { const o = mm(g, m, x, y, z); c.HG.add(o); return o; };
function braids(c, col, tie) { const hm = M(col, { roughness: 0.6 }), tm = M(tie, { roughness: 0.4 });
  for (const s of [-1, 1]) { const t = hairPart(c, geo("tie", () => new THREE.TorusGeometry(0.17, 0.06, 8, 16)), tm, s * 1.02, -0.08, -0.32); t.rotation.set(0.4, 0, s * 0.9);
    for (let i = 0; i < 5; i++) { const b = hairPart(c, ell(0.17 - i * 0.012, 0.15, 0.17 - i * 0.012, 14), hm, s * (1.1 + i * 0.06), -0.28 - i * 0.24, -0.36 - i * 0.03); b.rotation.z = s * (i % 2 ? 0.35 : -0.35); } } }
function bow(c, side, col) { const bm = M(col, { roughness: 0.35 }); const g = new THREE.Group(); g.position.set(side * 0.66, 0.7, 0.5); g.rotation.set(-0.5, side * 0.6, side * -0.5); c.HG.add(g);
  for (const s of [-1, 1]) { const w = mm(ell(0.2, 0.13, 0.07, 14), bm, s * 0.17, 0, 0); w.rotation.z = s * 0.35; g.add(w); } g.add(mm(ell(0.07, 0.07, 0.07, 10), M("#ffe14a"), 0, 0, 0.03)); return g; }
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const ICH_O = { seed: 610, top: "#2f8f6a", pants: "#2c3446", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#4a2c18", hairStyle: "short", strands: 1, print: 0, scale: 0.56 };
const ICH = mk(ICH_O); addStrands(ICH, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
const DOUBLE = mk({ ...ICH_O }); addStrands(DOUBLE, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
const LEA_O = { seed: 620, top: "#ff9cc8", pants: "#b98cff", shoe: "#f6d2b0", skin: "#f6d2b0", hair: "#e0b45a", hairStyle: "short", strands: 1, print: "star", printCol: "#ffffff", scale: 0.4 };
function makeLea(fake) { const c = mk(fake ? { ...LEA_O, skin: "#eadcd6", shoe: "#eadcd6" } : LEA_O); addStrands(c, { n: 460, len: 0.42, part: 0.0, fringe: 0.6, back: 1.4, seed: 21 }); braids(c, "#d4a64e", "#ff3d7f"); bow(c, -1, "#e2232b");
  if (fake) { c.mir = true; c.noBlink = true; const em = M("#4a0005", { emissive: "#ff1428", emissiveIntensity: 1.1, roughness: 0.25 }), hm = M("#ffd6d6", { emissive: "#ff7070", emissiveIntensity: 1.2 });   // rote Augen
    c.eyes.forEach(({ e, p }) => { e.material = em; p.material = hm; }); }
  return c; }
const LEA = makeLea(true);   // die falsche Lea: seitenverkehrt, blass, rote Augen, blinzelt nie
const LEAM = makeLea(true);  // ihr Spiegelbild (in der Spiegelwelt)
const LEAR = makeLea();                  // die echte Lea (im Spiegel gefangen)
const MAMA = mk({ seed: 630, top: "#7a4ac0", pants: "#3a3048", coatLen: 1.2, skin: "#efc2a0", hair: "#7a3e1e", hairStyle: "bun", strands: 1, scale: 0.6 });
addStrands(MAMA, { n: 420, len: 0.36, part: 0.0, fringe: 0, back: 1.6, seed: 31 });
const WORKER = mk({ seed: 640, top: "#ff7a1a", pants: "#2c3446", skin: "#c99772", hair: "#1a1410", hairStyle: "short", beanie: true, hatCol: "#ff7a1a", scale: 0.6, stripes: "#f4f2ee" });
const EXTRA = Array.from({ length: 22 }, (_, i) => mk(randomLook(700 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// Stift (linke Hand der falschen Lea), Zeichenblatt
const PENCIL = new THREE.Group(); { const p = cyl(0.02, 0.02, 0.3, M("#ffd23a"), 8); PENCIL.add(p); const tip = cyl(0.0, 0.02, 0.05, M("#2a2a2a"), 8); tip.position.y = -0.17; PENCIL.add(tip); TOWN.add(PENCIL); }
// ---------- Nachtfenster in der Stadt ----------
BLD.forEach((b, i) => { const cols = Math.max(1, Math.round(b.w / 3.2)), rows = Math.max(1, Math.round(b.h / 3.1)); const r = mulberry32(500 + i);
  const t = canvasTex(256, Math.round(256 * b.h / b.w), (c, W2, H2) => { c.fillStyle = "#000"; c.fillRect(0, 0, W2, H2); const cw = W2 / cols, rh = H2 / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (r() > 0.42) continue; c.fillStyle = r() > 0.25 ? "#ffcf7a" : "#9fd0ff"; c.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.18, cw * 0.6, rh * 0.56); } });
  const fm = b.body.material[b.front > 0 ? 4 : 5]; fm.emissiveMap = t; fm.emissive = new THREE.Color("#ffffff"); fm.emissiveIntensity = 0; fm.needsUpdate = true; b.nightM = fm; });
const LAMPS = [[-40, 3.75], [-12, 3.75], [9, 3.75], [32, 3.75], [46, 3.75], [-36, 12.3], [-16, 12.3], [12, 12.3], [30, 12.3]].map(([x, z]) => {
  const g = glow("#ffd89a", 2.2, 0.85); g.position.set(x, 4.15, z); TOWN.add(g); const l = new THREE.PointLight("#ffcf8a", 0, 16, 1.3); l.position.set(x, 4.0, z); TOWN.add(l); return { g, l }; });
// ---------- Uhrturm (Rathaus) ----------
const TOWER = new THREE.Group(); TOWER.position.set(PRI.gx, 0, -5); TOWN.add(TOWER);
plain(3.2, 15, 3.2, M("#b9a98e", { roughness: 0.8 }), 0, 7.5, 0, TOWER); { const r = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.4, 4), M("#5a3a2e")); r.position.y = 16.7; r.rotation.y = Math.PI / 4; TOWER.add(r); }
const BCLK = { c: document.createElement("canvas"), k: "" }; BCLK.c.width = BCLK.c.height = 256; BCLK.tex = new THREE.CanvasTexture(BCLK.c); BCLK.tex.colorSpace = THREE.SRGBColorSpace;
function drawClock(C, min, dark) { const k = Math.floor(min); if (k === C.k) return; C.k = k; const c = C.c.getContext("2d"); c.clearRect(0, 0, 256, 256); c.fillStyle = dark ? "#fff3c8" : "#ffffff"; c.strokeStyle = "#2a2e36"; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#2a2e36"; for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; c.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); }
  const hand = (a, l, w) => { c.save(); c.translate(128, 128); c.rotate(a); c.fillRect(-w / 2, -l, w, l + 12); c.restore(); }; const h = (k / 60) % 12, m = k % 60; hand(h / 6 * Math.PI, 62, 12); c.fillStyle = "#e2232b"; hand(m / 30 * Math.PI, 92, 7); C.tex.needsUpdate = true; }
{ const f = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.MeshStandardMaterial({ map: BCLK.tex, emissive: "#ffe9b0", emissiveMap: BCLK.tex, emissiveIntensity: 0.9 })); f.position.set(0, 12.6, 1.62); TOWER.add(f); }
const BELL = new THREE.Group(); BELL.position.set(0, 14.6, 1.0); TOWER.add(BELL); { const b = cyl(0.25, 0.6, 0.8, M("#c9a24a", { metalness: 0.8, roughness: 0.3 }), 20); b.position.y = -0.4; BELL.add(b); }
plain(2.4, 1.6, 0.1, M("#1a1410"), 0, 14.5, 1.58, TOWER);
// ---------- Verkehrsspiegel an der Ecke (wird zugedeckt) ----------
const SMIR = new THREE.Group(); SMIR.position.set(3.0, 0, 3.6); SMIR.rotation.y = -0.6; TOWN.add(SMIR);
{ const p = cyl(0.06, 0.06, 2.9, M("#d8d4cc", { metalness: 0.6 }), 10); p.position.y = 1.45; SMIR.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32), M("#e2232b")); rim.position.set(0, 2.9, 0.08); SMIR.add(rim);
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 16, 0, Math.PI * 2, 0, 0.66), new THREE.MeshStandardMaterial({ color: "#cfd8e6", metalness: 1, roughness: 0.04 })); d.rotation.x = Math.PI / 2; d.position.set(0, 2.9, -0.62); SMIR.add(d); }
const SBAG = new THREE.Mesh(ell(0.66, 0.7, 0.34, 20), M("#3a3a42", { roughness: 1 })); SBAG.position.set(0, 2.85, 0.05); SMIR.add(SBAG);
// ---------- Kinderzimmer mit Spiegel-Raum (x = 300, unter der Welt) ----------
const BR = 300, ZW = -2.5, MX = 0.6, MWD = 1.0, MHT = 1.95, MB = 0.08, RH = 2.9, BTOP = 0.55;
const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c7d2e8"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8c4de"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h); }, [3, 2]);
const roomWallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
const CLOCK = { c: document.createElement("canvas"), k: "" }; CLOCK.c.width = CLOCK.c.height = 256; CLOCK.tex = new THREE.CanvasTexture(CLOCK.c); CLOCK.tex.colorSpace = THREE.SRGBColorSpace;
const setClock = (min) => drawClock(CLOCK, min, false);
function buildBoyRoom(g) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = (w, h, x, y, z, ry, m = roomWallM) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); return p; };
  const x0 = MX - MWD / 2, x1 = MX + MWD / 2, y1 = MB + MHT;
  wall(x0 + 2.5, RH, (-2.5 + x0) / 2, RH / 2, ZW, 0); wall(2.5 - x1, RH, (x1 + 2.5) / 2, RH / 2, ZW, 0); wall(MWD, RH - y1, MX, (y1 + RH) / 2, ZW, 0); wall(MWD, MB, MX, MB / 2, ZW, 0);
  wall(5, RH, -2.5, RH / 2, 0, Math.PI / 2); wall(5, RH, 0, RH / 2, 2.5, Math.PI);
  wall(3.1, RH, 2.5, RH / 2, -0.95, -Math.PI / 2); wall(0.9, RH, 2.5, RH / 2, 2.05, -Math.PI / 2); wall(1.0, RH - 2.1, 2.5, (RH + 2.1) / 2, 1.1, -Math.PI / 2);
  const ce = wall(5, 5, 0, RH, 0, 0, M("#eef0f4")); ce.rotation.x = Math.PI / 2;
  // Flur hinter der Tür (dunkel)
  const dm = M("#2a2630", { roughness: 0.95 }); plain(2.2, 0.02, 2.6, dm, 3.6, 0.0, 1.1, g, false); plain(2.2, RH, 0.05, dm, 3.6, RH / 2, -0.2, g, false); plain(2.2, RH, 0.05, dm, 3.6, RH / 2, 2.4, g, false); plain(0.05, RH, 2.6, dm, 4.7, RH / 2, 1.1, g, false); plain(2.2, 0.05, 2.6, dm, 3.6, RH, 1.1, g, false);
  const fr = M("#f4f2ee"); plain(0.12, 2.1, 0.1, fr, 2.48, 1.05, 0.6, g); plain(0.12, 2.1, 0.1, fr, 2.48, 1.05, 1.6, g); plain(0.12, 0.1, 1.1, fr, 2.48, 2.12, 1.1, g);
  // Bett (Kopfende vorne, z = 2)
  plain(1.15, 0.35, 2.3, M("#5a3a24"), -1.9, 0.18, 0.85, g); plain(1.05, 0.2, 2.15, M("#f4f2ee", { roughness: 0.9 }), -1.9, 0.45, 0.85, g); plain(1.15, 1.0, 0.1, M("#5a3a24"), -1.9, 0.6, 2.02, g);
  const pil = box(0.8, 0.14, 0.42, M("#ffffff", { roughness: 0.9 }), 0.06); pil.position.set(-1.9, 0.62, 1.7); g.add(pil);
  const bl = box(1.1, 0.09, 1.45, M("#2d4a9a", { roughness: 0.95 }), 0.04); bl.position.set(-1.9, 0.6, 0.35); g.add(bl);
  // Nachttisch + Lampe
  plain(0.5, 0.55, 0.45, M("#8a6a4a"), -1.0, 0.28, 2.2, g); const lp = cyl(0.12, 0.17, 0.3, M("#ffe7a8", { emissive: "#ffcf6a", emissiveIntensity: 0.9 }), 14); lp.position.set(-1.0, 0.72, 2.2); g.add(lp);
  // Schreibtisch + Stuhl rechts hinten
  plain(0.6, 0.06, 1.2, M("#f4f2ee"), 2.15, 0.76, -1.5, g); for (const z of [-2.0, -1.0]) plain(0.55, 0.73, 0.05, M("#444"), 2.15, 0.37, z, g);
  const lap = box(0.36, 0.02, 0.26, M("#2a2e36"), 0.01); lap.position.set(2.15, 0.8, -1.5); g.add(lap); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ color: "#3d6bff" })); scr.position.set(2.31, 0.92, -1.5); scr.rotation.y = -Math.PI / 2 + 0.3; g.add(scr);
  plain(0.45, 0.06, 0.45, M("#e2232b"), 1.55, 0.46, -1.5, g); plain(0.06, 0.5, 0.45, M("#e2232b"), 1.32, 0.7, -1.5, g);
  // Teppich, Poster, Uhr, Fenster
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), M("#e8a23a", { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.012, 0.2); g.add(rug);
  const ps = canvasTex(256, 360, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0d1340"); gr.addColorStop(1, "#3a8cff"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.font = "700 60px 'Lilita One'"; c.textAlign = "center"; c.fillText("SPACE", w / 2, 300); c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(w / 2, 140, 66, 0, 7); c.fill(); });
  const po = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.12), new THREE.MeshStandardMaterial({ map: ps })); po.position.set(2.49, 1.7, -0.2); po.rotation.y = -Math.PI / 2; g.add(po);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), new THREE.MeshStandardMaterial({ map: CLOCK.tex, roughness: 0.5 })); clk.position.set(2.49, 2.3, -1.5); clk.rotation.y = -Math.PI / 2; g.add(clk);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ color: "#16224e", toneMapped: false })); win.position.set(-2.49, 1.9, -1.2); win.rotation.y = Math.PI / 2; g.add(win);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: "#fff6d0", toneMapped: false })); moon.position.set(-2.485, 2.15, -1.45); moon.rotation.y = Math.PI / 2; g.add(moon);
  const wf = M("#ffffff"); plain(0.06, 1.1, 0.08, wf, -2.47, 1.9, -1.72, g); plain(0.06, 1.1, 0.08, wf, -2.47, 1.9, -0.68, g); plain(0.06, 0.08, 1.12, wf, -2.47, 2.42, -1.2, g); plain(0.06, 0.08, 1.12, wf, -2.47, 1.38, -1.2, g); plain(0.06, 1.0, 0.05, wf, -2.47, 1.9, -1.2, g);
  // Spiegelrahmen
  const fm = M("#3a2a1e", { roughness: 0.5 }); plain(0.09, MHT + 0.18, 0.07, fm, x0 - 0.045, MB + MHT / 2, ZW + 0.035, g); plain(0.09, MHT + 0.18, 0.07, fm, x1 + 0.045, MB + MHT / 2, ZW + 0.035, g);
  plain(MWD + 0.18, 0.09, 0.07, fm, MX, y1 + 0.045, ZW + 0.035, g); plain(MWD + 0.18, 0.09, 0.07, fm, MX, MB - 0.04, ZW + 0.035, g);
  // Lichter
  const ceil = new THREE.PointLight("#fff2dc", 6, 12, 1.2); ceil.position.set(0, RH - 0.35, 0.6); g.add(ceil);
  const lampL = new THREE.PointLight("#ffc070", 0, 6, 1.4); lampL.position.set(-1.0, 1.05, 2.0); g.add(lampL);
  const moonL = new THREE.PointLight("#7f9cff", 0, 9, 1.1); moonL.position.set(-2.0, 1.9, -1.2); g.add(moonL);
  const sunL = new THREE.PointLight("#ffd9a0", 0, 10, 1.0); sunL.position.set(-1.6, 2.0, -1.2); g.add(sunL);
  return { ceil, lampL, moonL, sunL, win, moon, bl };
}
const BRG = new THREE.Group(); BRG.position.set(BR, UGY, 0); TOWN.add(BRG);
const MW = new THREE.Group(); MW.position.z = 2 * ZW; MW.scale.z = -1; BRG.add(MW);   // Spiegelwelt: alles hinter dem Glas, an z = ZW gespiegelt
const ROOMA = buildBoyRoom(BRG), ROOMB = buildBoyRoom(MW);
[DOUBLE, LEAR, LEAM].forEach((c) => MW.add(c.root));
// Glas (leicht bläulich, Glanzstreifen)
const glassTex = canvasTex(256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(255,255,255,0.0)"); g.addColorStop(0.42, "rgba(255,255,255,0.0)"); g.addColorStop(0.5, "rgba(255,255,255,0.5)"); g.addColorStop(0.56, "rgba(255,255,255,0.0)"); g.addColorStop(0.68, "rgba(255,255,255,0.25)"); g.addColorStop(0.72, "rgba(255,255,255,0.0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const GLASS = new THREE.Mesh(new THREE.PlaneGeometry(MWD, MHT), new THREE.MeshBasicMaterial({ map: glassTex, color: "#cfe0f0", transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false })); GLASS.position.set(MX, MB + MHT / 2, ZW + 0.004); BRG.add(GLASS);
// Risse im Glas (wachsen beim Hämmern)
const CRACK = { c: document.createElement("canvas"), k: -1 }; CRACK.c.width = 256; CRACK.c.height = 512; CRACK.tex = new THREE.CanvasTexture(CRACK.c);
function setCracks(n) { if (n === CRACK.k) return; CRACK.k = n; const c = CRACK.c.getContext("2d"); c.clearRect(0, 0, 256, 512); c.strokeStyle = "rgba(235,245,255,0.2)"; c.lineWidth = 1.0; const r = mulberry32(5);
  for (let h = 0; h < n; h++) { const cx = 100 + r() * 60, cy = 180 + r() * 80; for (let i = 0; i < 6; i++) { let x = cx, y = cy, a = r() * 7; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * (14 + r() * 18); y += Math.sin(a) * (14 + r() * 18); c.lineTo(x, y); } c.stroke(); } }
  CRACK.tex.needsUpdate = true; }
const CRK = new THREE.Mesh(new THREE.PlaneGeometry(MWD, MHT), new THREE.MeshBasicMaterial({ map: CRACK.tex, transparent: true, depthWrite: false, toneMapped: false })); CRK.position.set(MX, MB + MHT / 2, ZW + 0.006); BRG.add(CRK); setCracks(0);
// Tuch über dem Spiegel (Pivot an der Oberkante)
const clothM = new THREE.MeshStandardMaterial({ color: "#ece6d8", roughness: 1, side: THREE.DoubleSide });
const CLOTH = new THREE.Group(); BRG.add(CLOTH);
{ const gg = new THREE.PlaneGeometry(MWD + 0.3, MHT + 0.25, 14, 24); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const v = (MHT + 0.25) / 2 - y; p.setZ(i, 0.035 * Math.sin(x * 15 + y * 2) * Math.min(1, v * 1.5) + 0.02 * Math.sin(x * 31) + (v < 0.12 ? -(0.12 - v) * 1.2 : 0)); } gg.translate(0, -(MHT + 0.25) / 2, 0); gg.computeVertexNormals();
  const cl = new THREE.Mesh(gg, clothM); cl.castShadow = true; CLOTH.add(cl); }
const CLOTH_HANG = V(MX, MB + MHT + 0.13, ZW + 0.1);
const CRUMPLE = new THREE.Group(); BRG.add(CRUMPLE); { const r = mulberry32(3); for (let i = 0; i < 7; i++) { const b = mm(ell(0.25 + r() * 0.15, 0.07 + r() * 0.05, 0.2 + r() * 0.1, 16), clothM, (r() - 0.5) * 0.6, 0.06, (r() - 0.5) * 0.35); b.rotation.y = r() * 3; CRUMPLE.add(b); } }
// ---------- Küche (x = 400) ----------
const KIT = room(400, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#7ab8a0", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.1, KIT); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.1, KIT); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.3, KIT);
  plain(0.8, 2.0, 0.7, M("#e8ecf0", { roughness: 0.3 }), 2.4, 1.0, -2.0, KIT);
  const t = cyl(0.75, 0.75, 0.06, M("#d8b07a"), 28); t.position.set(0.2, 0.76, 0.6); KIT.add(t); const p = cyl(0.06, 0.06, 0.74, M("#5a3a24"), 8); p.position.set(0.2, 0.38, 0.6); KIT.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#fff4d6", { emissive: "#fff0c8", emissiveIntensity: 1.2 })); w.position.set(-2.98, 1.8, 0.4); w.rotation.y = Math.PI / 2; KIT.add(w);
  const pap = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshStandardMaterial({ map: canvasTex(256, 196, (c, w2, h2) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w2, h2); c.strokeStyle = "#222"; c.lineWidth = 5; c.beginPath(); c.arc(80, 90, 28, 0, 7); c.stroke(); c.beginPath(); c.moveTo(80, 118); c.lineTo(80, 170); c.stroke(); c.beginPath(); c.arc(176, 90, 28, 0, 7); c.stroke(); c.beginPath(); c.moveTo(176, 118); c.lineTo(176, 170); c.stroke(); c.strokeStyle = "#e2232b"; c.beginPath(); c.moveTo(128, 30); c.lineTo(128, 180); c.stroke(); c.fillStyle = "#e2232b"; c.font = "700 30px 'Lilita One'"; c.fillText("ICH", 58, 40); }) }));
  pap.rotation.x = -Math.PI / 2; pap.position.set(0.05, 0.795, 0.95); KIT.add(pap);
  const mug = cyl(0.07, 0.07, 0.14, M("#ffffff"), 14); mug.position.set(0.55, 0.86, 0.35); KIT.add(mug); }
const KSUN = new THREE.PointLight("#ffe2b0", 4, 12, 1.0); KIT.children.forEach((o) => { if (o.isPointLight) o.intensity = 9; }); KSUN.position.set(-2.4, 2.0, 0.4); KIT.add(KSUN);
// =====================================================================
// Video 47 „Spiegel“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
const lip = (t) => ENVV[Math.min(ENVV.length - 1, Math.max(0, Math.floor(t * 30)))] || 0;
const talkWho = (t, who) => (TALK.some((q) => q.who === who && t >= q.s && t < q.e + 0.05) ? 0.05 + lip(t) * 0.75 : 0);
const LEA0 = makeLea();   // die echte Lea am ersten Abend (normal, nicht gespiegelt)
const ALL = [...blocks.filter((c) => c !== LADY)];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); if (c.mir) c.root.scale.x = -c.sc; c.closed = 0; return c; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
const seatY = (c, seat) => seat - 0.84 * c.sc;
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const face = (c, x, z) => (c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z));
const UG = UGY;
const W3 = (x, y, z) => V(BR + x, UG + y, z), K3 = (x, y, z) => V(400 + x, UG + y, z);
// Spiegelbild: kopiert die Pose des Jungen in die Spiegelwelt (gleiche Raumkoordinaten, MW spiegelt)
function mirrorPose(src, dst) { show(dst); dst.root.position.set(src.root.position.x - BR, src.root.position.y - UG, src.root.position.z); dst.root.rotation.copy(src.root.rotation);
  dst.legs.forEach((l, i) => l.rotation.copy(src.legs[i].rotation)); dst.arms.forEach((a, i) => a.rotation.copy(src.arms[i].rotation)); dst.neck.rotation.copy(src.neck.rotation); dst.expr = src.expr; dst.closed = src.closed; }
const MIRP = [MX, ZW + 1.0];   // Platz vor dem Spiegel
const atMirror = (c, dz = 1.0) => at(c, BR + MIRP[0], UG, ZW + dz, Math.PI);
const inBed = (c) => sitAt(c, BR - 1.9, UG + seatY(c, BTOP + 0.04), 1.25, Math.PI);
function lieBed(c) { at(c, BR - 1.9, UG + BTOP + 0.13, 0.14, Math.PI); c.root.rotation.x = -Math.PI / 2; c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.08 : 0.08)); c.closed = 1; return c; }
const fearIdle = (c, t) => { c.expr = "fear"; c.root.position.y += Math.sin(t * 11) * 0.004; };
// ---------- Tuch: Zustand über die Zeit ----------
function clothAt(t) {
  CLOTH.visible = true; CRUMPLE.visible = false; CLOTH.rotation.set(0, 0, 0); CLOTH.scale.setScalar(1); CLOTH.position.copy(CLOTH_HANG);
  const throwOn = (t0) => { const u = ease.out(smooth(t0, t0 + 0.8, t)); const h = handW(ICH, 1).sub(BRG.position); CLOTH.position.lerpVectors(h, CLOTH_HANG, u); CLOTH.rotation.x = lerp(-1.3, 0, u); CLOTH.scale.setScalar(lerp(0.45, 1, u)); };
  if (t < T.ich + 0.2) { CLOTH.visible = false; return; }
  if (t < T.ich + 1.0) return throwOn(T.ich + 0.2);
  const s0 = T.rutsch + 0.3;
  if (t >= s0 && t < T.sE7 + 0.3) { const u = ease.in(clamp((t - s0) / Math.max(1.7, T.rE - 0.5 - s0)));  // "ganz langsam" if (u >= 1) { CLOTH.visible = false; CRUMPLE.visible = true; CRUMPLE.position.set(MX, 0, ZW + 0.45); return; }
    CLOTH.position.y -= u * 1.9; CLOTH.position.z += u * 0.35; CLOTH.rotation.x = u * 1.1; CLOTH.scale.y = 1 - u * 0.5; return; }
  if (t >= T.sE7 + 0.3 && t < T.sE7 + 1.1) return throwOn(T.sE7 + 0.3);
  const r0 = T.reisse + 0.25;
  if (t >= r0) { const u = ease.out(clamp((t - r0) / 0.7)); if (u >= 1) { CLOTH.visible = false; CRUMPLE.visible = true; CRUMPLE.position.set(MX + 1.15, 0, ZW + 0.9); return; }
    CLOTH.position.x += u * 1.3; CLOTH.position.y -= u * u * 1.9; CLOTH.position.z += u * 0.8; CLOTH.rotation.set(u * 1.3, -u * 1.2, u * 0.8); }
}
// ---------- Stadt: Passanten ----------
const LANES = [[0.6, 1], [3.2, -1], [12.7, 1], [14.6, -1]];
function walkers(t, keep = () => true, sp = 1.15) {
  EXTRA.forEach((c, i) => { const [z, dir] = LANES[i % 4]; const x0 = -27 + Math.floor(i / 4) * 9.2 + (i % 4) * 2.6; const x = ((x0 + dir * sp * t + 30) % 74 + 74) % 74 - 30;
    if (!keep(x, z, i)) return; at(c, x, 0, z, dir > 0 ? Math.PI / 2 : -Math.PI / 2); walkPose(c, t * 5.5 * sp + i, 0.85, 0.85); c.expr = sp > 1.5 ? "fear" : "neutral"; });
}
const bx = (t) => -10 + 1.1 * t;
// ---------- Besetzung ----------
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; });
  PENCIL.visible = false; SBAG.visible = t > T.zu; GLASS.visible = true; setCracks(0); ROOMA.bl.position.set(-1.9, 0.6, 0.35); ROOMB.bl.position.copy(ROOMA.bl.position);
  // 1) Stadt bei Nacht
  if (t < T.ich) { const x = Math.min(bx(t), 1.8); const m = at(ICH, x, 0, 2.0, Math.PI / 2); if (bx(t) < 1.8) walkPose(m, t * 6, 0.85, 0.85); m.expr = "neutral";
    if (t > T.zu) { const u = smooth(T.zu, T.zu + 0.9, t); SBAG.position.y = lerp(3.8, 2.85, u); SBAG.scale.setScalar(lerp(0.75, 1, u)); }
    if (t > T.keiner) walkers(t, (xx, z) => !(z < 4 && Math.abs(xx - x) < 2), 2.1); else walkers(t, (xx, z) => !(z < 4 && Math.abs(xx - x) < 2));
    if (IN(T.zu - 0.4, T.keiner + 0.5, t)) { const w = at(WORKER, 2.5, 0, 4.35, 0); face(w, 3.0, 3.6); w.arms.forEach((a, i) => a.rotation.set(-2.7 + smooth(T.zu + 0.8, T.zu + 1.4, t) * 1.6, 0, i ? -0.25 : 0.25)); w.neck.rotation.x = -0.4; w.expr = "neutral"; }
    if (t > T.aber) { m.neck.rotation.y = -0.7 * smooth(T.aber, T.aber + 0.4, t); m.expr = "squint"; } }
  // 2) Kinderzimmer, Abend: Tuch drüber, Lea sagt gute Nacht
  if (IN(T.ich - 0.1, T.rutsch, t)) { const m = atMirror(ICH); m.expr = "neutral";
    const u = smooth(T.ich + 0.2, T.ich + 0.9, t); m.arms.forEach((a, i) => a.rotation.set(lerp(-2.5, -0.3, u), 0, i ? -0.2 : 0.2));
    if (t > T.gn - 0.3) { const k = smooth(T.gn - 0.3, T.gn + 0.3, t); m.neck.rotation.y = 1.2 * k; m.expr = "smile"; }
    const l = at(LEA0, BR + 2.15, UG, 1.1, -Math.PI / 2); l.expr = "smile"; l.talk = talkWho(t, "L"); if (t > T.gn) POSE.wave(l, t); }
  // 3) Nacht: Tuch rutscht, Junge wacht auf
  if (IN(T.rutsch - 0.1, T.bild, t)) { if (t < T.rE + 0.6) { lieBed(ICH); ROOMA.bl.position.set(-1.9, 0.82, 0.55); } else { const m = inBed(ICH); m.expr = "shock"; m.arms.forEach((a) => a.rotation.set(-0.8, 0, 0)); ROOMA.bl.position.set(-1.9, 0.66, 0.4); } }
  // 4) Spiegelbild bewegt sich nicht mit … und lächelt
  if (IN(T.bild - 0.1, T.morgen, t)) { const m = atMirror(ICH, 1.5); fearIdle(m, t);
    if (t > T.hebe && t < T.steht) { m.arms[1].rotation.set(-1.75 * smooth(T.hebe, T.hebe + 0.3, t), 0, -0.45 + Math.sin(t * 9) * 0.3); }
    if (t > T.sE7 + 0.1) { const u = smooth(T.sE7 + 0.1, T.sE7 + 0.5, t); m.arms.forEach((a, i) => a.rotation.set(lerp(-0.2, -2.4, u) + smooth(T.sE7 + 0.6, T.sE7 + 1.0, t) * 2.0, 0, i ? -0.2 : 0.2)); m.expr = "shock"; } }
  // Spiegelbild (Doppelgänger)
  if (IN(T.ich - 0.1, T.morgen, t) && ICH.root.visible && ICH.root.position.x > BR - 10) { mirrorPose(ICH, DOUBLE);
    if (t > T.bild + 0.5 && t < T.morgen) { resetPose(DOUBLE); DOUBLE.expr = "neutral"; DOUBLE.closed = 0; DOUBLE.root.rotation.set(0, Math.PI, 0); DOUBLE.root.position.set(MIRP[0], 0, ZW + 1.5);
      if (t > T.lae) { const k = smooth(T.lae, T.lae + 0.8, t); DOUBLE.expr = "smile"; DOUBLE.closed = 0.3 * k; DOUBLE.neck.rotation.z = 0.18 * k; DOUBLE.neck.rotation.x = 0.12 * k; } } }
  // 5) Küche am Morgen
  if (IN(T.morgen - 0.1, T.nacht2, t)) {
    const l = sitAt(LEA, 400 + 0.05, UG + seatY(LEA, 0.48), 1.45, Math.PI); l.expr = "neutral"; l.neck.rotation.x = 0.35; l.arms[1].rotation.set(-0.7, 0, 0.1);
    const wr = l.arms[0]; wr.rotation.set(-1.05 + Math.sin(t * 9) * 0.06, Math.sin(t * 5) * 0.1, -0.15); const h = handW(l, 0); PENCIL.visible = true; PENCIL.position.copy(h).add(V(0, 0.05, 0)); PENCIL.rotation.set(0.5, 0, -0.4);
    if (t > T.immer - 0.4) { const u = smooth(T.immer - 0.4, T.immer + 0.6, t); l.neck.rotation.set(lerp(0.35, -0.05, u), 0, 0.28 * u); l.expr = "smile"; l.closed = 0.25 * u; l.talk = talkWho(t, "L"); }
    if (t > T.mE + 0.2) { l.neck.rotation.set(-0.05, 0.25, 0.3); l.expr = "smile"; l.closed = 0.2; }
    const b = sitAt(ICH, 400 + 0.3, UG + seatY(ICH, 0.48), -0.25, 0); b.expr = t > T.links ? "fear" : "neutral"; b.arms.forEach((a) => a.rotation.set(-1.1, 0, 0));
    const a = at(MAMA, 400 - 1.2, UG, -1.5, Math.PI); a.arms.forEach((q, i) => q.rotation.set(-1.0, 0, i ? 0.2 : -0.2)); a.expr = "smile";
    if (IN(T.mama - 0.4, T.merkt + 0.6, t)) { const u = smooth(T.mama - 0.4, T.mama, t); face(a, 400.05, 1.45); a.root.rotation.y = lerp(Math.PI, a.root.rotation.y, u); a.talk = talkWho(t, "M"); a.arms[1].rotation.set(-1.4, 0, -0.3); }
    if (t > T.merkt + 0.6) { a.neck.rotation.z = Math.sin(t * 2) * 0.08; } }
  // 6) Nacht 2: Lea vor dem Spiegel
  if (IN(T.nacht2 - 0.1, T.wissen, t)) { const m = inBed(ICH); m.expr = "fear"; m.arms.forEach((a) => a.rotation.set(-0.7, 0, 0)); ROOMA.bl.position.set(-1.9, 0.66, 0.4);
    if (t < T.baldE + 0.3) { const l = at(LEA, BR + MX, UG, ZW + 0.42, Math.PI); l.expr = "neutral"; l.closed = 0.15; l.arms.forEach((a, i) => a.rotation.set(0.05, 0, i ? -0.06 : 0.06));
      if (IN(T.fl, T.bald, t)) { l.neck.rotation.x = -0.1; l.talk = 0.1 + Math.abs(Math.sin(t * 13)) * 0.12; }
      if (t > T.bald - 0.2) { const u = smooth(T.bald - 0.2, T.baldE, t); l.neck.rotation.y = -2.3 * u; l.expr = "smile"; l.closed = 0.35; l.talk = talkWho(t, "L"); } }
    else { const l = LEA; walkTo(l, W3(MX, 0, ZW + 0.42), W3(2.6, 0, 1.1), T.baldE + 0.3, T.wissen - 0.2, t, 5); l.expr = "smile"; l.neck.rotation.y = 0.0; } }
  // 7) Er reißt das Tuch weg – die echte Lea im Spiegel
  if (t >= T.wissen - 0.1) { const m = ICH;
    if (t < T.reisse) { const u = walkTo(m, W3(-1.3, 0, 1.2), W3(MIRP[0], 0, MIRP[1]), T.wissen, T.reisse - 0.1, t, 7); m.expr = "fear"; if (u >= 1) m.root.rotation.y = Math.PI; }
    else { atMirror(m, lerp(1.0, 1.5, ease.out(smooth(T.da - 0.05, T.da + 0.5, t)))); fearIdle(m, t); const r = smooth(T.reisse, T.reisse + 0.25, t) - smooth(T.reisse + 0.35, T.reisse + 0.8, t); m.arms[1].rotation.set(-2.2 * r - 0.3, 0, -0.9 * r); if (t > T.da) { m.expr = "shock"; m.arms.forEach((a) => a.rotation.set(-0.35, 0, 0)); } }
    if (t > T.da - 0.05) { const l = at(LEAR, MX, 0, ZW + 0.42, Math.PI); l.expr = "fear"; tears(l, t); l.arms.forEach((a, i) => a.rotation.set(-2.3, 0, i ? -0.45 : 0.45));
      if (t > T.haemmert) { const ph = ((t - T.haemmert) * 2.3) % 1; const hit = ph < 0.25 ? 1 - ph / 0.25 : smooth(0.4, 1, ph); l.arms.forEach((a, i) => a.rotation.set(-2.0 - 0.7 * hit, 0, i ? -0.4 : 0.4)); l.root.position.z += 0.05 * (1 - hit); l.expr = "shock"; l.talk = 0.6 + Math.abs(Math.sin(t * 7)) * 0.4;
        setCracks(Math.min(5, Math.floor((t - T.haemmert) * 2.3) + 1)); }
      if (t > T.hE) setCracks(5);
      if (t > T.knarrt) { const u = smooth(T.knarrt, T.knarrt + 0.6, t); l.root.position.x = MX - 0.45 * u; l.arms[1].rotation.set(-1.7, 0, -0.5 * u); l.arms[0].rotation.set(-0.3, 0, 0.3); l.expr = "shock"; } }
    if (t > T.knarrt + 0.2) { const u = walkTo(LEA, W3(2.6, 0, 1.1), W3(MIRP[0] + 0.45, 0, ZW + 1.92), T.knarrt + 0.2, T.jetzt - 0.1, t, 4.5); LEA.expr = "smile"; LEA.closed = 0.3;
      if (u >= 1) { LEA.root.rotation.y = Math.PI + 0.5; LEA.neck.rotation.set(-0.35, -0.3, 0.2); LEA.talk = talkWho(t, "L"); LEA.arms[0].rotation.set(-1.9, 0, 0.3); } } }
  if (t > T.reisse) mirrorPose(ICH, DOUBLE);
  if (t > T.knarrt + 0.2 && LEA.root.visible) { mirrorPose(LEA, LEAM); LEAM.talk = LEA.talk; }
  LADY.root.visible = true; resetPose(LADY); LADY.arms[1].rotation.set(-2.9, 0, -0.15); LADY.arms[0].rotation.set(-0.2, 0, 0.25); LADY.expr = "neutral";
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
const TEARM2 = new THREE.MeshStandardMaterial({ color: "#7fd0ff", roughness: 0.05, emissive: "#2a7fbf", emissiveIntensity: 0.5 });
const TEARS = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), TEARM2); d.scale.set(0.7, 1.2, 0.6); d.visible = false; return d; });
function tears(c, t) { TEARS.forEach((d, i) => { c.mouth.parent.add(d); d.visible = true; const ph = (t * 0.8 + i * 0.27) % 1; d.position.set(i % 2 ? 0.17 : -0.17, -0.02 - ph * 0.3, 0.42 - ph * 0.04); }); }
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => { if (e > s) S.push({ s, e, f, ...o }); };
const faceCam = (c, dist, ang, dy, fov0 = 44, fov1 = 40, lookDy = 0, push = 0.85) => (lt, t, d) => { const h = headW(c); const yaw = c.root.rotation.y + c.neck.rotation.y * (c.mir ? -1 : 1); const dir = V(Math.sin(yaw + ang), 0, Math.cos(yaw + ang)); camSpline(lt, d, [h.clone().addScaledVector(dir, dist).add(V(0, dy, 0)), h.clone().addScaledVector(dir, dist * push).add(V(0, dy * 0.9, 0))], [h.clone().add(V(0, lookDy, 0))], ease.sine, fov0, fov1); };
const lookHead = (c, from0, from1, fov0, fov1, dy = 0, e = ease.sine) => (lt, t, d) => camSpline(lt, d, [from0, from1], [headW(c).add(V(0, dy, 0))], e, fov0, fov1);
const pov = (c, tgt, amp = 1, off = 1.15, fov = 56) => (lt, t, d) => { const h = headW(c), f = tgt.clone().sub(h).normalize(); camera.position.copy(h).addScaledVector(f, HR * c.sc * off); camera.position.y += Math.sin(t * 4.4) * 0.012 * amp;
  camera.up.set(0, 1, 0); camera.lookAt(tgt); hand(t, 0.008 * amp, 3); shakeCam(t, 0.0022 * amp); camera.fov = fov; camera.updateProjectionMatrix(); };
const TW = { town: 1 }, EVE = { room: "eve" }, NIGHT = { room: "night" }, KM = { kitchen: 1 };
// 1) Luftbild über die nächtliche Stadt → Sturzflug zum Jungen
shot(0, 2.7, (lt, t, d) => { const x = bx(t); camSpline(lt, d, [V(-48, 38, 9), V(-24, 13, 8), V(x - 2.5, 2.6, 8.0)], [V(-10, 4, 0), V(-8, 1.5, 2), V(x + 0.5, 1.3, 2.0)], ease.io, 60, 48); }, TW);
shot(2.7, T.glocke, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [h.clone().add(V(2.6, 0.1, 1.4)), h.clone().add(V(2.0, 0.15, 1.1))], [h.clone().add(V(0, 0.05, 0))], ease.sine, 46, 42); }, TW);
// 2) Glocke, Uhr springt auf 22:00
shot(T.glocke, T.zu, (lt, t, d) => camSpline(lt, d, [V(PRI.gx + 5, 3.5, 10), V(PRI.gx + 3.6, 4.5, 8)], [V(PRI.gx, 12.6, -3.4), V(PRI.gx, 13.2, -3.4)], ease.out, 40, 32), { ...TW, clock: 1 });
// 3) Arbeiter deckt den Verkehrsspiegel zu
shot(T.zu, T.keiner, (lt, t, d) => camSpline(lt, d, [V(6.2, 1.4, 7.6), V(5.6, 1.6, 7.0)], [V(3.0, 2.6, 3.8)], ease.sine, 48, 44), TW);
// 4) Alle eilen nach Hause (Froschperspektive), dann der Junge schaut hin
shot(T.keiner, T.aber, (lt, t, d) => camSpline(lt, d, [V(4.6, 0.35, 5.8), V(4.2, 0.4, 5.4)], [V(0.5, 2.6, 2.0)], ease.sine, 58, 54), TW);
shot(T.aber, T.jemand, faceCam(ICH, 2.0, 0.6, 0.12, 42, 38, 0.05), TW);
shot(T.jemand, T.danach, (lt, t, d) => camSpline(lt, d, [V(-2, 15, 14), V(1, 11, 10)], [V(0, 0, 2), V(1.5, 0, 2.5)], ease.sine, 50, 46), TW);
shot(T.danach, T.ich, (lt, t, d) => camSpline(lt, d, [V(4.4, 0.6, 7.4), V(3.6, 1.2, 5.6)], [V(3.0, 2.4, 3.7)], ease.in, 44, 30), TW);
// 5) Kinderzimmer: Tuch drüber (Spiegelbild macht noch mit)
shot(T.ich, T.gn - 0.3, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.35, 1.9, ZW + 2.4), W3(MX + 1.15, 1.85, ZW + 2.2)], [W3(MX - 0.1, 1.1, ZW - 0.4)], ease.sine, 52, 48), EVE);
shot(T.gn - 0.3, T.rutsch, faceCam(LEA0, 1.9, 0.0, 0.05, 44, 40, 0.0), EVE);
// 6) Nacht: Tuch rutscht, Uhr, Aufwachen
shot(T.ganz, T.rE + 0.1, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.0, 0.75, ZW + 2.4), W3(MX + 0.8, 0.8, ZW + 2.1)], [W3(MX, 1.3, ZW), W3(MX, 1.05, ZW)], ease.sine, 46, 40), NIGHT);
shot(T.rutsch, T.ganz, (lt, t, d) => camSpline(lt, d, [W3(MX - 1.0, 1.15, ZW + 2.4), W3(MX - 0.7, 1.1, ZW + 2.1)], [W3(MX, 1.0, ZW)], ease.sine, 48, 44), NIGHT);
shot(T.rE + 0.1, T.rE + 0.75, (lt, t, d) => { camera.position.copy(W3(1.3, 2.2, -1.5)); camera.lookAt(W3(2.49, 2.3, -1.5)); camera.fov = 30 - lt * 3; camera.updateProjectionMatrix(); }, { ...NIGHT, roomClock: 23 * 60 + 47 });
shot(T.rE + 0.75, T.bild, lookHead(ICH, W3(-1.75, 1.45, -0.3), W3(-1.8, 1.4, -0.05), 46, 40), NIGHT);
// 7) Er winkt – das Spiegelbild nicht
shot(T.bild, T.hebe, (lt, t, d) => camSpline(lt, d, [W3(MX + 0.95, 1.8, ZW + 2.9), W3(MX + 0.8, 1.75, ZW + 2.7)], [W3(MX - 0.3, 1.15, ZW + 0.2)], ease.sine, 52, 48), NIGHT);
shot(T.hebe, T.steht, pov(ICH, W3(MX - 0.1, 1.0, ZW), 1, 1.15, 66), NIGHT);   // Ego: er hebt die Hand – das Spiegelbild nicht
shot(T.steht, T.sE7 + 0.3, (lt, t, d) => { const h = headW(DOUBLE); camSpline(lt, d, [W3(MX + 0.08, 1.52, ZW + 0.55), W3(MX + 0.05, 1.5, ZW + 0.25)], [h], ease.sine, 44, 36); }, NIGHT);
shot(T.sE7 + 0.3, T.morgen, (lt, t, d) => camSpline(lt, d, [W3(-1.6, 1.6, ZW + 2.7), W3(-1.4, 1.55, ZW + 2.5)], [W3(MX, 1.1, ZW + 0.6)], ease.sine, 52, 48), NIGHT);
// 8) Küche
shot(T.morgen, T.links, (lt, t, d) => camSpline(lt, d, [K3(-2.3, 2.2, 2.2), K3(-2.0, 2.0, 2.0)], [K3(0.1, 0.9, 0.5)], ease.sine, 50, 46), KM);
shot(T.links, T.spange, (lt, t, d) => { const h = handW(LEA, 0); camSpline(lt, d, [h.clone().add(V(0.35, 0.55, -0.6)), h.clone().add(V(0.28, 0.48, -0.5))], [h.clone().add(V(0, -0.02, 0))], ease.sine, 42, 38); }, KM);
shot(T.spange, T.mama, faceCam(LEA, 2.0, 0.85, 0.15, 40, 36, 0.12), KM);
shot(T.mama, T.immer, faceCam(MAMA, 2.0, -0.8, 0.05, 44, 40, 0.05), KM);
shot(T.immer, T.merkt, faceCam(LEA, 1.9, -0.15, -0.1, 42, 36, 0.02, 0.8), KM);
shot(T.aber12, T.mE + 0.3, faceCam(LEA, 1.7, 0.15, 0.0, 40, 32, 0.02, 0.8), KM);
shot(T.merkt, T.aber12, (lt, t, d) => camSpline(lt, d, [K3(1.85, 2.1, -1.95), K3(1.7, 2.05, -1.8)], [K3(0.05, 0.95, 1.45)], ease.sine, 50, 46), KM);
shot(T.mE + 0.3, T.nacht2, faceCam(LEA, 2.3, 0.6, 0.05, 44, 36, 0.02, 0.7), KM);
// 9) Nacht 2: Lea vor dem verhängten Spiegel
shot(T.nacht2, T.barfuss, (lt, t, d) => { camSpline(lt, d, [W3(-1.75, 1.32, 0.95), W3(-1.65, 1.3, 0.8)], [W3(MX, 0.85, ZW + 0.4)], ease.sine, 48, 42); hand(t, 0.006); }, { ...NIGHT, hideIch: 1 });
shot(T.barfuss, T.drei, (lt, t, d) => camSpline(lt, d, [W3(MX - 0.55, 0.22, ZW + 1.25), W3(MX - 0.45, 0.2, ZW + 1.05)], [W3(MX, 0.1, ZW + 0.42)], ease.sine, 44, 40), NIGHT);
shot(T.drei, T.fl, (lt, t, d) => { camera.position.copy(W3(1.3, 2.2, -1.5)); camera.lookAt(W3(2.49, 2.3, -1.5)); camera.fov = 30 - lt * 3; camera.updateProjectionMatrix(); }, { ...NIGHT, roomClock: 3 * 60 });
shot(T.fl, T.bald, lookHead(LEA, W3(MX - 1.35, 1.12, ZW + 0.1), W3(MX - 1.25, 1.12, ZW + 0.12), 52, 48, 0), NIGHT);
shot(T.bald, T.baldE + 0.3, lookHead(LEA, W3(MX - 1.0, 1.2, ZW + 1.75), W3(MX - 0.7, 1.15, ZW + 1.35), 46, 38, 0), NIGHT);
shot(T.baldE + 0.3, T.wissen, (lt, t, d) => camSpline(lt, d, [W3(-0.6, 1.9, 2.3), W3(-0.4, 1.85, 2.2)], [W3(1.4, 0.9, 0.4)], ease.sine, 54, 50), NIGHT);
// 10) Tuch weg – die echte Lea
shot(T.wissen, T.reisse - 0.3, pov(ICH, W3(MX, 1.2, ZW), 1.3, 0.75, 60), NIGHT);   // Ego: zitternd zum verhängten Spiegel
shot(T.reisse - 0.3, T.da, (lt, t, d) => { camSpline(lt, d, [W3(MX - 1.5, 1.35, ZW + 2.0), W3(MX - 1.35, 1.35, ZW + 1.85)], [W3(MX + 0.45, 1.1, ZW + 0.35)], ease.out, 52, 48); shakeCam(t, 0.004 * Math.exp(-(t - T.reisse - 0.25) * 3)); }, NIGHT);
shot(T.da, T.haemmert, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.3, 1.8, ZW + 2.3), W3(MX + 1.05, 1.65, ZW + 2.0)], [W3(MX, 1.0, ZW - 0.4)], ease.out, 50, 44), NIGHT);
shot(T.haemmert, T.knarrt, (lt, t, d) => { camSpline(lt, d, [W3(MX + 0.05, 1.05, ZW + 0.55), W3(MX + 0.03, 1.08, ZW + 0.42)], [headW(LEAR).add(V(0, 0.05, 0))], ease.sine, 46, 40); const ph = ((t - T.haemmert) * 2.3) % 1; shakeCam(t, ph < 0.15 ? 0.004 : 0); }, NIGHT);
// 11) Hinter mir knarrt der Boden …
shot(T.knarrt, T.jetzt, pov(ICH, W3(MX + 0.15, 1.0, ZW), 1.7), NIGHT);   // Ego: im Spiegel taucht sie hinter ihm auf
shot(T.jetzt, T.jE + 0.6, (lt, t, d) => { const h = headW(ICH), l = headW(LEA); camera.fov = 58; camSpline(lt, d, [W3(MX + 0.95, 1.3, ZW + 0.22), W3(MX + 0.85, 1.3, ZW + 0.3)], [h.clone().lerp(l, 0.5)], ease.sine, 58, 52); }, NIGHT);
shot(T.jE + 0.6, DURATION + 1, (lt, t, d) => camSpline(lt, d, [W3(MX + 1.3, 1.9, ZW + 3.2), W3(MX, 2.3, ZW + 3.4), W3(MX - 1.3, 2.5, ZW + 3.2)], [W3(MX, 1.1, ZW - 0.2)], ease.io, 52, 56), { ...NIGHT, fadeEnd: 1 });
// =====================================================================
// Rendern
// =====================================================================
const SKYMOON = glow("#e8f0ff", 70, 0.9); SKYMOON.position.set(-260, 210, -520); TOWN.add(SKYMOON);
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.05; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.45;
  cast(t); clothAt(t);
  const ug = !s.town; const town = !!s.town;
  // Nachtstadt
  sunAt(0, 2, 30); sun.intensity = town ? 0.35 : 0.2; sun.color.set("#9fb4ff"); hemi.intensity = town ? 0.18 : 0.25; hemi.color.set("#8aa0e0"); TOWN.environmentIntensity = town ? 0.12 : 0.1;
  TOWN.userData.sky.material.color.set("#1a2552"); TOWN.fog.color.set("#0c1330"); SKYMOON.visible = town;
  BLD.forEach((b) => (b.nightM.emissiveIntensity = 1.25)); LAMPS.forEach((L) => (L.l.intensity = town ? 9 : 0));
  // Uhrturm: 21:59 → 22:00
  drawClock(BCLK, t < T.glocke + 0.3 ? 21 * 60 + 59 : 22 * 60, true); BELL.rotation.z = t > T.glocke + 0.3 && t < T.keiner + 1 ? Math.sin((t - T.glocke) * 6) * 0.35 * Math.exp(-(t - T.glocke) * 0.4) : 0;
  // Zimmerlicht
  const night = s.room === "night", eve = s.room === "eve";
  for (const R of [ROOMA, ROOMB]) { R.ceil.intensity = eve ? 5 : 0; R.lampL.intensity = eve ? 2.5 : night ? 0.35 : 0; R.moonL.intensity = night ? 3.2 : eve ? 0.8 : 0; R.win.material.color.set(night || eve ? "#16224e" : "#ffe6b0"); R.moon.visible = true; ROOMB.bl.position.copy(ROOMA.bl.position); }
  setClock(s.roomClock || 23 * 60 + 47);
  if (night) { g.vig.value = 0.62; g.sat.value = 0.85; g.dark.value = 0.12; }
  if (s.kitchen) { g.warm.value = 0.12; g.vig.value = 0.35; }
  if (town) { g.vig.value = 0.5; g.dark.value = 0.1; g.sat.value = 0.9; }
  if (s.fadeEnd) g.dark.value = lerp(0.12, 0.55, smooth(T.jE + 1.5, DURATION, t));
  // Doppelgänger nur zwischen Tuch-Szene und Morgen sichtbar
  if (!IN(T.ich - 0.1, T.morgen, t) && t <= T.reisse) DOUBLE.root.visible = false;
  if (s.hideIch) ICH.root.visible = false;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.da, 0.25, 0.35, "#ffffff"); fl(T.jetzt, 0.2, 0.25, "#ff2040");
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = town ? 0.55 : 0.3; bloom.threshold = 0.85;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
