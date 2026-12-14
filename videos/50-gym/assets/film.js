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
    c.fillStyle = "#151a24"; c.font = "700 84px 'Lilita One'"; c.font = "700 66px 'Lilita One'"; c.fillText("JEDER SIEHT", w / 2, 150); c.fillText("DEINE ZAHL", w / 2, 235); c.fillStyle = "#e2232b"; c.fillText("(LÄCHELN!)", w / 2, 325); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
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
// Video 48 „Männer ohne Rechte“: Rollentausch-Satire. Taghelle Stadt, Rathaus = Wahllokal, Männerschule, Küche, Wahlraum/Büro, Auto.
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, DINO, SCOREM].forEach((o) => { if (o) o.visible = false; });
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
// ---------- Schilder am Rathaus (Wahllokal) ----------
const textTex = (w, h, draw) => canvasTex(w, h, (c, W2, H2) => { c.textAlign = "center"; c.textBaseline = "middle"; draw(c, W2, H2); });
const plane = (w, h, tex, parent, x, y, z, ry = 0, basic = false) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); p.position.set(x, y, z); p.rotation.y = ry; parent.add(p); return p; };
{ const s = signMesh("BÜRGERAMT", 5.6, 1.1, "#ffffff", "#c0262d", 110, { border: "#c0262d" }); s.position.set(-20.2, 3.4, 0.33); TOWN.add(s); }
// „Nur Frauen“: Mann-Symbol durchgestrichen
const NOMEN = plane(1.5, 2.0, textTex(300, 400, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  c.fillStyle = "#151a24"; c.beginPath(); c.arc(150, 95, 32, 0, 7); c.fill(); c.fillRect(118, 135, 64, 95); c.fillRect(124, 225, 22, 70); c.fillRect(154, 225, 22, 70);
  c.strokeStyle = "#e2232b"; c.lineWidth = 18; c.beginPath(); c.arc(150, 170, 118, 0, 7); c.stroke(); c.beginPath(); c.moveTo(66, 86); c.lineTo(234, 254); c.stroke();
  c.fillStyle = "#e2232b"; c.font = "700 50px 'Lilita One'"; c.fillText("NUR FRAUEN", w / 2, 345); }), TOWN, -23.6, 2.0, 0.33);
// Ergebnis-Tafel (live beschrieben)
const BOARD = { c: document.createElement("canvas"), k: "" }; BOARD.c.width = 768; BOARD.c.height = 300; BOARD.tex = new THREE.CanvasTexture(BOARD.c); BOARD.tex.colorSpace = THREE.SRGBColorSpace;
function setBoard(title, big, sub, col = "#ffcf3a") { const k = title + big + sub; if (k === BOARD.k) return; BOARD.k = k; const c = BOARD.c.getContext("2d"); c.fillStyle = "#101522"; c.fillRect(0, 0, 768, 300); c.strokeStyle = col; c.lineWidth = 12; c.strokeRect(6, 6, 756, 288);
  c.textAlign = "center"; c.fillStyle = "#ffffff"; c.font = "700 58px 'Lilita One'"; c.fillText(title, 384, 78); c.fillStyle = col; c.font = "700 120px 'Lilita One'"; c.fillText(big, 384, 196); c.fillStyle = "#ffffff"; c.font = "700 36px 'Lilita One'"; c.fillText(sub, 384, 262); BOARD.tex.needsUpdate = true; }
setBoard("WAHLBETEILIGUNG", "0 %", "MÄNNER");
const BOARDM = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.5), new THREE.MeshBasicMaterial({ map: BOARD.tex, toneMapped: false })); BOARDM.position.set(-36.5, 3.0, 0.36); TOWN.add(BOARDM); plain(6.7, 2.8, 0.1, M("#2a2e36"), -36.5, 3.0, 0.31);
// Banner „Volksabstimmung“ (fällt vom Rathaus herunter)
const VBAN = new THREE.Group(); VBAN.position.set(-28, 9.6, 0.5); TOWN.add(VBAN);
{ const b = signMesh("VOLKSABSTIMMUNG", 9.0, 1.6, "#ffe14a", "#c0262d", 80, { border: "#c0262d" }); b.position.y = -0.8; VBAN.add(b); }
// Bank
{ const s = signMesh("BANK", 4.0, 1.1, "#1a5a3a", "#ffe14a", 120, { border: "#ffe14a" }); s.position.set(57, 4.0, 0.06); TOWN.add(s); }
// ---------- Figuren ----------
const mk = (o) => tagShadow(makeBlock(o, TOWN));
const ICH_O = { seed: 610, top: "#2f8f6a", pants: "#2c3446", shoe: "#f4f2ee", skin: "#f2c9a0", hair: "#4a2c18", hairStyle: "short", strands: 1, print: 0, scale: 0.5 };
const ICH = mk(ICH_O); addStrands(ICH, { n: 520, len: 0.5, part: 0.35, fringe: 0.9, seed: 11 });
// Schürze (Blümchen) – für Papa und die Hausmänner
const apronTex = (bg) => printTex("floral", bg, "#ffffff");
function apron(c, bg = "#ff8ac0") { const m = new THREE.MeshStandardMaterial({ map: apronTex(bg), roughness: 0.8 }); const a = new THREE.Mesh(cap(0.42, 0.5, 1.0, 0.2), m); a.position.set(0, 1.42, 0.3); a.scale.set(1.05, 1, 1); c.root.add(a);
  const b = mm(ell(0.5, 0.05, 0.42), M("#ffffff"), 0, 1.5, 0); c.root.add(b); return a; }
const PAPA = mk({ seed: 650, top: "#8fd0ff", pants: "#3a4a6a", shoe: "#8a5a3a", skin: "#efc2a0", hair: "#3a2214", hairStyle: "short", strands: 1, mustache: true, scale: 0.62 });
addStrands(PAPA, { n: 380, len: 0.3, part: 0.55, fringe: 0, back: 1.2, seed: 41 }); const PAPRON = apron(PAPA);
const PTIE = mm(cap(0.045, 0.32), M("#c0262d", { roughness: 0.4 }), 0, 1.78, TZ + 0.02); PAPA.root.add(PTIE);   // bestes Hemd: Krawatte
const MAMA = mk({ seed: 630, top: "#2c3446", pants: "#2c3446", suit: true, tie: "#7a4ac0", shoe: "#111", coatLen: 1.0, skin: "#efc2a0", hair: "#7a3e1e", hairStyle: "bun", strands: 1, pearls: true, scale: 0.62 });
addStrands(MAMA, { n: 420, len: 0.36, part: 0.0, fringe: 0, back: 1.6, seed: 31 });
const LEHRERIN = mk({ seed: 660, top: "#c0392b", pants: "#2c3446", skin: "#e8b896", hair: "#6a3e1e", hairStyle: "bun", strands: 1, glasses: true, coatLen: 1.4, scale: 0.62 });
addStrands(LEHRERIN, { n: 400, len: 0.34, part: 0.0, fringe: 0, back: 1.5, seed: 51 });
const PUPILS = [["#ffd23a", "#2a1a12"], ["#39c06a", "#a8642e"], ["#e2232b", "#1a1410"], ["#7a3cff", "#e8c26a"], ["#3db8ff", "#5a3a1e"]].map(([top, hair], i) => {
  const c = mk({ seed: 670 + i, top, pants: "#2c3446", skin: SKINS[i * 2 + 1], hair, hairStyle: "short", strands: 1, scale: 0.44 }); addStrands(c, { n: 360, len: 0.42, part: 0.2 + i * 0.1, fringe: 0.8, seed: 60 + i }); apron(c, ["#8fd0ff", "#ffd23a", "#c9f2b0", "#ffb38a", "#e0c8ff"][i]); return c; });
const GUARDW = tagShadow(makeBlock(GUARDO(61, "#e8c26a", "#f2c9a0"), TOWN));
const CLERK = mk({ seed: 680, top: "#1a5a3a", pants: "#1a5a3a", suit: true, coatLen: 1.1, skin: "#c99772", hair: "#1a1410", hairStyle: "bun", strands: 1, glasses: "#d8c070", scale: 0.62 }); addStrands(CLERK, { n: 380, len: 0.34, part: 0, fringe: 0, back: 1.5, seed: 71 });
const DRIVER = mk({ seed: 690, top: "#c0262d", pants: "#2c3446", skin: "#f2c9a0", hair: "#d8b060", hairStyle: "long", strands: 1, glasses: "#111", scale: 0.6 }); addStrands(DRIVER, { n: 420, len: 0.7, part: 0.3, fringe: 0.5, back: 1.3, seed: 81 });
const KID1 = mk({ seed: 691, top: "#ffd23a", pants: "#2e86c1", skin: "#f6d2b0", hair: "#a8642e", hairStyle: "pigtails", scale: 0.36 });
const KID2 = mk({ seed: 692, top: "#39c06a", pants: "#2c3446", skin: "#d9a07a", hair: "#1a1410", hairStyle: "curls", scale: 0.34 });
// Hausmänner (Statisten mit Schürze) und Frauen (Statisten im Kostüm)
const HMEN = Array.from({ length: 14 }, (_, i) => { const c = mk(randomLook(800 + i, { hairStyle: ["short", "bald", "short", "curls"][i % 4], coatLen: undefined, scale: 0.6 + (i % 3) * 0.02, backpack: undefined, bag: undefined, beard: i % 3 === 0, headphones: undefined })); c.apr = apron(c, ["#ff8ac0", "#8fd0ff", "#ffd23a", "#c9f2b0", "#ffb38a", "#e0c8ff"][i % 6]); return c; });
const HWOM = Array.from({ length: 10 }, (_, i) => { const c = mk(randomLook(900 + i, { hairStyle: ["bun", "long", "bun", "long"][i % 4], top: ["#2c3446", "#1a5a3a", "#5a1a2a", "#30336b"][i % 4], suit: true, coatLen: 1.0, beard: false, mustache: false, scale: 0.6 + (i % 3) * 0.02 })); return c; });
// Fußball-Fan (weint)
const FAN = mk({ seed: 700, top: "#e2232b", pants: "#f4f2ee", skin: "#efc2a0", hair: "#6a3e1e", hairStyle: "short", strands: 1, scarf: "#e2232b", scale: 0.62 }); addStrands(FAN, { n: 380, len: 0.4, part: 0.3, fringe: 0.6, seed: 91 });
const BALL = new THREE.Group(); { const b = sph(0.22, M("#f4f2ee", { roughness: 0.5 }), 20); BALL.add(b); for (let i = 0; i < 6; i++) { const p = sph(0.07, M("#111"), 8); const a = i * 1.05; p.position.set(Math.cos(a) * 0.2, Math.sin(i * 2.1) * 0.1, Math.sin(a) * 0.2); BALL.add(p); } BALL.position.set(0, -1.15, 0.2); FAN.arms[0].add(BALL); }
// ---------- Requisiten ----------
const handProp = (c, i, obj, x = 0, y = -1.12, z = 0.15) => { obj.position.set(x, y, z); c.arms[i].add(obj); return obj; };
const FORM = new THREE.Group(); { const t = textTex(400, 520, (c, w, h) => { c.fillStyle = "#fbf8f0"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a5a3a"; c.fillRect(0, 0, w, 70); c.fillStyle = "#fff"; c.font = "700 44px 'Lilita One'"; c.fillText("KONTOANTRAG", w / 2, 38);
  c.fillStyle = "#333"; c.font = "700 30px 'Lilita One'"; c.textAlign = "left"; ["Name: Herr Klotz", "Geschlecht: Mann ✗", "Einkommen: 0 €"].forEach((s, i) => c.fillText(s, 30, 120 + i * 48));
  c.fillStyle = "#c0262d"; c.font = "700 36px 'Lilita One'"; c.fillText("Unterschrift", 30, 330); c.fillText("der EHEFRAU:", 30, 372); c.strokeStyle = "#333"; c.lineWidth = 4; c.beginPath(); c.moveTo(30, 450); c.lineTo(370, 450); c.stroke();
  c.save(); c.translate(270, 230); c.rotate(-0.3); c.strokeStyle = "#c0262d"; c.lineWidth = 8; c.strokeRect(-110, -36, 220, 72); c.textAlign = "center"; c.font = "700 44px 'Lilita One'"; c.fillText("ABGELEHNT", 0, 4); c.restore(); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide })); FORM.add(p); TOWN.add(FORM); }
const NEWS = new THREE.Group(); { const t = textTex(512, 360, (c, w, h) => { c.fillStyle = "#f4f0e4"; c.fillRect(0, 0, w, h); c.fillStyle = "#151a24"; c.font = "700 54px 'Lilita One'"; c.fillText("TAGESZEITUNG", w / 2, 50); c.fillRect(20, 84, w - 40, 6); c.font = "700 40px 'Lilita One'"; c.fillText("FRAUEN-QUOTE IM", w / 2, 140); c.fillText("RATHAUS: 100 %", w / 2, 190); c.fillStyle = "#888"; for (let i = 0; i < 6; i++) c.fillRect(30, 230 + i * 20, w - 60, 8); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.63), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); NEWS.add(p); TOWN.add(NEWS); }
const BRIEF = box(0.5, 0.36, 0.12, M("#5a3220", { roughness: 0.5 }), 0.03);
const CLIP = new THREE.Group(); { const b = box(0.32, 0.44, 0.02, M("#8a5a2a"), 0.01); CLIP.add(b); const p = box(0.28, 0.36, 0.01, M("#ffffff"), 0.003); p.position.set(0, -0.02, 0.015); CLIP.add(p); for (let i = 0; i < 6; i++) { const l = box(0.22, 0.012, 0.005, M("#555")); l.position.set(0, 0.1 - i * 0.05, 0.022); CLIP.add(l); } }
const PROTEST = new THREE.Group(); { const st = cyl(0.03, 0.03, 1.6, M("#a07a4a"), 8); st.position.y = 0.3; PROTEST.add(st); const t = textTex(512, 340, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c0262d"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#c0262d"; c.font = "700 74px 'Lilita One'"; c.fillText("WAHLRECHT", w / 2, 110); c.fillText("FÜR MÄNNER!", w / 2, 200); c.fillStyle = "#151a24"; c.font = "700 50px 'Lilita One'"; c.fillText("JETZT!", w / 2, 280); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.73), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide })); s.position.y = 1.35; PROTEST.add(s); TOWN.add(PROTEST); }
// Unterschriften-Stapel mit Zähler
const PILE = new THREE.Group(); TOWN.add(PILE); const PILES = []; { const pm = M("#fbf8f0", { roughness: 0.8 }); for (let i = 0; i < 4; i++) { const p = box(0.5, 1, 0.36, pm, 0.01); p.position.set(-0.75 + i * 0.5, 0, 0); PILE.add(p); PILES.push(p); } }
const CNT = { c: document.createElement("canvas"), k: -1 }; CNT.c.width = 512; CNT.c.height = 200; CNT.tex = new THREE.CanvasTexture(CNT.c); CNT.tex.colorSpace = THREE.SRGBColorSpace;
function setCount(n) { if (n === CNT.k) return; CNT.k = n; const c = CNT.c.getContext("2d"); c.fillStyle = "#ffe14a"; c.fillRect(0, 0, 512, 200); c.strokeStyle = "#151a24"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 190); c.fillStyle = "#151a24"; c.textAlign = "center"; c.font = "700 110px 'Lilita One'"; c.fillText(n.toLocaleString("de-DE"), 256, 135); CNT.tex.needsUpdate = true; }
setCount(0); const CNTM = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ map: CNT.tex, toneMapped: false })); TOWN.add(CNTM);
// Wolke über dem Kopf (Regen) – RAIN/DROPS aus der Welt
// ---------- Auto ----------
const CAR = new THREE.Group(); TOWN.add(CAR); const WHEELS = [];
{ const bm = M("#3d8bff", { roughness: 0.35, metalness: 0.3 }); const b = box(4.0, 0.7, 1.9, bm, 0.2); b.position.y = 0.75; CAR.add(b);
  const gm = new THREE.MeshStandardMaterial({ color: "#bfe6ff", roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  const cab = box(2.4, 0.72, 1.8, gm, 0.15); cab.position.set(-0.25, 1.46, 0); CAR.add(cab); const roof = box(2.3, 0.08, 1.8, bm, 0.04); roof.position.set(-0.25, 1.84, 0); CAR.add(roof);
  for (const x of [-1.38, 0.88]) for (const z of [-0.86, 0.86]) { const p = box(0.08, 0.72, 0.08, bm); p.position.set(x, 1.46, z); CAR.add(p); }
  for (const x of [-1.3, 1.3]) for (const z of [-0.92, 0.92]) { const w = cyl(0.36, 0.36, 0.26, M("#151515", { roughness: 0.8 }), 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); CAR.add(w); WHEELS.push(w); }
  for (const z of [-0.6, 0.6]) { const l = sph(0.12, NEON("#fff2c0", 1.4), 10); l.position.set(2.0, 0.85, z); CAR.add(l); }
  for (const x of [0.35, -0.85]) { const s = box(0.6, 0.12, 1.6, M("#2a2e36"), 0.04); s.position.set(x, 0.62, 0); CAR.add(s); }
  CAR.traverse((o) => { if (o.isMesh && o.material !== gm) o.castShadow = true; }); }
// ---------- Männerschule (Klassenzimmer) ----------
plane(4.4, 1.6, textTex(512, 186, (c, w, h) => { c.fillStyle = "#2d5a3a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a5a2a"; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.fillStyle = "#f4f2ee"; c.font = "700 46px 'Lilita One'"; c.fillText("MÄNNERSCHULE", w / 2, 44);
  c.font = "700 34px 'Lilita One'"; c.fillText("1. Hemden bügeln", w / 2, 90); c.fillText("2. Kuchen backen", w / 2, 128); c.fillStyle = "#ffb3d0"; c.fillText("3. Hübsch lächeln :)", w / 2, 166); }), CLASS, 0, 1.9, -4.46);
const IRONS = DESKS.map((g) => { const ir = new THREE.Group(); const b = box(0.32, 0.12, 0.18, M("#f4f2ee", { roughness: 0.3 }), 0.05); b.position.y = 0.06; ir.add(b); const h = box(0.2, 0.06, 0.05, M("#3d8bff"), 0.02); h.position.y = 0.17; ir.add(h); const s = box(0.9, 0.02, 0.5, M("#ffffff", { roughness: 0.9 }), 0.01); s.position.set(-0.1, -0.005, 0); ir.add(s); ir.position.set(0.1, 0.76, 0.05); g.add(ir); return ir; });
// ---------- Küche (x = 400) ----------
const KIT = room(400, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#fff1c8", { roughness: 0.9, side: THREE.DoubleSide }));
{ const km = M("#ff9cc8", { roughness: 0.5 }); plain(4.5, 0.95, 0.7, km, -0.5, 0.475, -2.1, KIT); plain(4.5, 0.06, 0.74, M("#e8e2d4"), -0.5, 0.97, -2.1, KIT); plain(4.5, 0.8, 0.4, km, -0.5, 2.1, -2.3, KIT);
  plain(0.8, 2.0, 0.7, M("#e8ecf0", { roughness: 0.3 }), 2.4, 1.0, -2.0, KIT);
  const t = cyl(0.8, 0.8, 0.06, M("#d8b07a"), 28); t.position.set(0.2, 0.76, 0.6); KIT.add(t); const p = cyl(0.06, 0.06, 0.74, M("#5a3a24"), 8); p.position.set(0.2, 0.38, 0.6); KIT.add(p);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M("#fff4d6", { emissive: "#fff0c8", emissiveIntensity: 1.2 })); w.position.set(-2.98, 1.8, 0.4); w.rotation.y = Math.PI / 2; KIT.add(w);
  const door = box(0.06, 2.1, 1.0, M("#8a5a3a"), 0.02); door.position.set(2.97, 1.05, 1.3); KIT.add(door); }
const KCLK = { c: document.createElement("canvas"), k: "" }; KCLK.c.width = KCLK.c.height = 256; KCLK.tex = new THREE.CanvasTexture(KCLK.c); KCLK.tex.colorSpace = THREE.SRGBColorSpace; drawClock(KCLK, 18 * 60, false);
{ const f = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), new THREE.MeshStandardMaterial({ map: KCLK.tex, roughness: 0.5 })); f.position.set(2.4, 2.45, -2.47); KIT.add(f); }
// Essen auf dem Tisch, drei Kuchen, Pantoffeln, Tee, Gurkenmaske
const FOOD = new THREE.Group(); KIT.add(FOOD); FOOD.position.set(0.2, 0.8, 0.6);
{ for (const [x, z] of [[-0.4, 0.3], [0.45, 0.25], [0, -0.45]]) { const p = cyl(0.2, 0.17, 0.03, M("#ffffff", { roughness: 0.3 }), 20); p.position.set(x, 0, z); FOOD.add(p); const f = sph(0.11, M(["#e2a23a", "#c0392b", "#6ab04c"][Math.abs(Math.round(x * 3)) % 3]), 12); f.scale.y = 0.5; f.position.set(x, 0.05, z); FOOD.add(f); }
  const pot = cyl(0.16, 0.14, 0.2, M("#c0262d", { roughness: 0.3 }), 18); pot.position.set(0, 0.1, 0.05); FOOD.add(pot); }
const CAKES = new THREE.Group(); KIT.add(CAKES); CAKES.position.set(-1.6, 1.0, -2.05);
[["#f4d2a0", "#ff8ac0"], ["#5a3220", "#f4f2ee"], ["#ffe6b0", "#e2232b"]].forEach(([b, top], i) => { const g = new THREE.Group(); g.position.x = i * 0.7; CAKES.add(g); const c = cyl(0.26, 0.26, 0.22, M(b, { roughness: 0.6 }), 24); c.position.y = 0.11; g.add(c); const ic = cyl(0.27, 0.27, 0.05, M(top, { roughness: 0.4 }), 24); ic.position.y = 0.23; g.add(ic);
  for (let k = 0; k < 6; k++) { const s = sph(0.035, M("#e2232b"), 8); s.position.set(Math.cos(k) * 0.17, 0.28, Math.sin(k) * 0.17); g.add(s); } const pl = cyl(0.32, 0.3, 0.02, M("#ffffff"), 24); g.add(pl); });
const SLIPPERS = new THREE.Group(); KIT.add(SLIPPERS); SLIPPERS.position.set(2.45, 0.05, 1.3); for (const z of [-0.14, 0.14]) { const s = box(0.34, 0.1, 0.14, M("#c96a9a", { roughness: 1 }), 0.05); s.position.z = z; SLIPPERS.add(s); const f = sph(0.06, M("#ffffff", { roughness: 1 }), 8); f.position.set(-0.12, 0.06, z); SLIPPERS.add(f); }
const MASK = [-1, 1].map((s) => { const d = cyl(0.07, 0.07, 0.015, M("#8fd05a", { roughness: 0.5 }), 16); d.rotation.x = Math.PI / 2; d.position.set(s * 0.17, 0.04, 0.48); PAPA.mouth.parent.add(d); return d; });
const FACEM = mm(ell(0.5, 0.5, 0.3), M("#c9f2b0", { roughness: 0.9, transparent: true, opacity: 0.45 }), 0, -0.02, 0.32); PAPA.mouth.parent.add(FACEM);
const TEA = cyl(0.07, 0.07, 0.14, M("#ffffff"), 14); TEA.position.set(0.6, 0.87, 0.3); KIT.add(TEA);
const KSUN = new THREE.PointLight("#ffe2b0", 9, 12, 1.0); KSUN.position.set(-2.4, 2.0, 0.4); KIT.add(KSUN);
// ---------- Wahlraum / Büro (x = 500) ----------
const OFF = room(500, 6, 5, 3.0, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.7 }), M("#e6eef8", { roughness: 0.9, side: THREE.DoubleSide }));
const URN = new THREE.Group(); OFF.add(URN); URN.position.set(0.6, 0, -0.9);
{ const t = plain(0.9, 0.8, 0.7, M("#8a6a4a"), 0, 0.4, 0, URN); const b = box(0.62, 0.62, 0.5, new THREE.MeshStandardMaterial({ color: "#dff1ff", transparent: true, opacity: 0.5, roughness: 0.05 }), 0.03); b.position.y = 1.11; URN.add(b);
  const s = signMesh("WAHLURNE", 0.6, 0.16, "#1f2a44", "#ffffff", 90); s.position.set(0, 0.9, 0.36); URN.add(s); const sl = box(0.3, 0.02, 0.04, M("#222")); sl.position.y = 1.43; URN.add(sl);
  for (let i = 0; i < 10; i++) { const p = box(0.14, 0.01, 0.1, M("#ffffff")); p.position.set(Math.sin(i * 2.3) * 0.18, 0.84 + i * 0.012, Math.cos(i * 1.7) * 0.14); p.rotation.y = i; URN.add(p); } }
const BOOTH = new THREE.Group(); OFF.add(BOOTH); BOOTH.position.set(-1.8, 0, -1.6);
{ for (const x of [-0.6, 0.6]) plain(0.06, 2.0, 1.2, M("#f4f2ee"), x, 1.0, 0, BOOTH); plain(1.26, 0.06, 1.2, M("#f4f2ee"), 0, 2.0, 0, BOOTH); const cu = plain(1.2, 1.4, 0.03, M("#3d8bff", { roughness: 1 }), 0, 1.25, 0.6, BOOTH);
  const s = signMesh("WAHLKABINE", 1.1, 0.25, "#3d8bff", "#ffffff", 80); s.position.set(0, 2.2, 0.62); BOOTH.add(s); }
{ const s = signMesh("ABSTIMMUNG", 3.0, 0.6, "#ffe14a", "#c0262d", 100); s.position.set(0, 2.4, -2.48); OFF.add(s); }
const BALLOT = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.28), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: textTex(200, 280, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#151a24"; c.font = "700 30px 'Lilita One'"; c.fillText("STIMMZETTEL", w / 2, 34); c.strokeStyle = "#151a24"; c.lineWidth = 4; c.strokeRect(30, 90, 40, 40); c.strokeRect(30, 180, 40, 40); c.font = "700 32px 'Lilita One'"; c.textAlign = "left"; c.fillText("JA", 90, 112); c.fillText("NEIN", 90, 202); c.strokeStyle = "#c0262d"; c.lineWidth = 7; c.beginPath(); c.moveTo(32, 92); c.lineTo(68, 128); c.moveTo(68, 92); c.lineTo(32, 128); c.stroke(); }) }));
// Schreibtisch mit Aktenbergen (Schluss)
const DESK = new THREE.Group(); OFF.add(DESK); DESK.position.set(0.3, 0, 0.6);
{ const t = box(1.8, 0.07, 0.9, M("#7a4a2a"), 0.02); t.position.y = 0.76; DESK.add(t); for (const [x, z] of [[-0.82, -0.38], [0.82, -0.38], [-0.82, 0.38], [0.82, 0.38]]) { const l = box(0.06, 0.76, 0.06, M("#5a3220")); l.position.set(x, 0.38, z); DESK.add(l); }
  const pm = M("#fbf8f0", { roughness: 0.8 }); [[-0.68, 1.6], [0.68, 1.2]].forEach(([x, h]) => { for (let k = 0; k < 3; k++) { const p = box(0.42, h / 3, 0.32, pm, 0.01); p.position.set(x + Math.sin(k * 3 + x) * 0.03, 0.8 + h / 6 + k * h / 3, -0.15); p.rotation.y = Math.sin(k + x) * 0.06; DESK.add(p); } });
  const nm = signMesh("MONTAG 6:00", 1.4, 0.4, "#c0262d", "#ffffff", 90, { border: "#7a1218" }); nm.position.set(0, 2.2, -1.1); DESK.add(nm); }
const ITIE = mm(cap(0.045, 0.32), M("#1f2a44", { roughness: 0.4 }), 0, 1.78, TZ + 0.02); ICH.root.add(ITIE);
// =====================================================================
// Video 50 „In dieser Stadt geht keiner ins Gym“ – Sofa-Stadt (alle dick), volles Gym, ich wachse bis ich wegfliege
// =====================================================================
NOMEN.visible = false; BOARDM.visible = false; VBAN.visible = false; ITIE.visible = false;
const BAECKER = mk({ seed: 910, top: "#f4f2ee", pants: "#3a3a42", skin: "#e8b890", hair: "#3a2416", hairStyle: "short", beard: true, scale: 0.64 }); apron(BAECKER, "#ffffff");
const NACHBAR = mk({ seed: 920, top: "#8a5a2b", pants: "#4a4a52", skin: "#d9a57c", hair: "#9a9a9a", hairStyle: "short", scale: 0.63 });
const LAZY = Array.from({ length: 16 }, (_, i) => mk(randomLook(950 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// ---------- Requisiten ----------
function sofa(col, x, z, ry) { const g = new THREE.Group(); const m = M(col, { roughness: 0.9 }); g.position.set(x, 0, z); g.rotation.y = ry;
  const s = box(2.0, 0.45, 0.9, m, 0.12); s.position.y = 0.35; g.add(s); const b = box(2.0, 0.85, 0.28, m, 0.1); b.position.set(0, 0.78, -0.4); g.add(b);
  for (const k of [-1, 1]) { const a = box(0.28, 0.62, 0.9, m, 0.1); a.position.set(k * 1.0, 0.52, 0); g.add(a); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); return g; }
const SEAT = 0.58;
function doener() { const g = new THREE.Group(); const w = cyl(0.1, 0.045, 0.32, M("#efd8a0", { roughness: 0.8 }), 14); g.add(w);
  const f = sph(0.085, M("#8a4a26", { roughness: 0.8 }), 12); f.position.y = 0.15; f.scale.set(1, 0.6, 1); g.add(f); const s = sph(0.06, M("#4caf50"), 10); s.position.set(0.03, 0.18, 0.02); g.add(s); g.rotation.x = -0.4; return g; }
const croissant = () => { const c = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.06, 10, 18, Math.PI * 1.25), M("#d8903a", { roughness: 0.6 })); c.rotation.z = 0.6; return c; };
// Sofas entlang der Straße, auf jedem einer mit Döner
const SOFAS = []; const SOFC = ["#c0392b", "#2e86c1", "#8e44ad", "#16a085", "#e67e22", "#7a6a4a", "#30336b", "#e84393"];
for (let i = 0; i < 8; i++) SOFAS.push({ g: sofa(SOFC[i], -38 + i * 6.5, 13.9, Math.PI), c: LAZY[i] });
for (let i = 0; i < 8; i++) SOFAS.push({ g: sofa(SOFC[(i + 3) % 8], -41 + i * 6.5 + (i > 5 ? 4 : 0), 1.0, 0), c: LAZY[8 + i] });
SOFAS.forEach((s) => handProp(s.c, 1, doener(), 0, -1.08, 0.14));
const BAEP = V(-6.5, 0, 13.9), NACP = V(9.5, 0, 13.9);
sofa("#f4d6a0", BAEP.x, BAEP.z, Math.PI); const NSOFA = sofa("#6a7a4a", NACP.x, NACP.z, Math.PI);
const CROI = handProp(BAECKER, 1, croissant(), 0, -1.1, 0.16);
// Wurzeln: Nachbar ist mit dem Sofa verwachsen
{ const r = mulberry32(5); for (let i = 0; i < 9; i++) { const l = 0.7 + r() * 0.8; const c = cyl(0.05, 0.09, l, M("#6a4a26", { roughness: 0.95 }), 8); const a = r() * Math.PI * 2;
  c.position.set(Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.45); c.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); NSOFA.add(c); } }
// Sporttasche
const BAG = new THREE.Group(); { const b = box(0.75, 0.36, 0.36, M("#1d1f26", { roughness: 0.6 }), 0.12); BAG.add(b); const s = box(0.77, 0.08, 0.38, M("#39ff88", { roughness: 0.5 }), 0.03); BAG.add(s); const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16, Math.PI), M("#111")); h.position.y = 0.17; BAG.add(h); }
handProp(ICH, 0, BAG, 0, -1.3, 0);
// Gym-Eingang (vor der Bibliothek): Schild, Digitaluhr 05:00, Sonnenaufgang dahinter
{ const s = signMesh("GYM 24/7", 7.2, 1.3, "#111318", "#39ff88", 120, { neon: true, glow: "#39ff88", border: "#39ff88" }); s.position.set(22, 4.6, 0.12); TOWN.add(s);
  const c = signMesh("05:00", 2.0, 0.62, "#0a0a0c", "#ff3030", 150, { neon: true, glow: "#ff2020" }); c.position.set(22, 3.62, 0.14); TOWN.add(c); }
const SUNRISE = glow("#ffb347", 34, 1); SUNRISE.position.set(22, 30, -6); SUNRISE.scale.setScalar(16); TOWN.add(SUNRISE); SUNRISE.visible = false;
// ---------- Gym-Halle (unter der Erde, x = 600) ----------
const GX = 600, G3 = (x, y, z) => V(GX + x, UGY + y, z);
const rubTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#2b2e35"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.06})`; c.fillRect(r() * w, r() * h, 2, 2); } c.strokeStyle = "#1c1e24"; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, [12, 18]);
const HALL = room(GX, 26, 40, 9, new THREE.MeshStandardMaterial({ map: rubTex, roughness: 0.85 }), M("#dfe3ea", { roughness: 0.9, side: THREE.DoubleSide }));
for (let i = 0; i < 6; i++) for (const x of [-6, 6]) { const p = box(3.2, 0.12, 1.0, NEON("#ffffff", 1.4)); p.position.set(x, 8.9, -16 + i * 6.5); HALL.add(p); }
for (const [x, z] of [[-6, -12], [6, -12], [-6, 4], [6, 4]]) { const L = new THREE.PointLight("#f2f6ff", 26, 22, 1.2); L.position.set(x, 8.2, z); HALL.add(L); }
{ const s = signMesh("NO PAIN NO GAIN", 12, 1.6, "#111318", "#ffe14a", 110); s.position.set(0, 6.2, -19.9); HALL.add(s);
  for (let i = 0; i < 5; i++) { const st = box(26, 0.04, 0.12, M("#ffe14a"), 0); st.position.set(0, 0.02, -18 + i * 9); HALL.add(st); } }
// ---------- Dick machen (alle außer mir) ----------
function fatten(c, k) { c.root.children.forEach((o) => { if (!o.isMesh) return; if (Math.abs(o.position.y - 1.58) < 0.01) o.scale.set(k, 1.04, k * 1.05); if (Math.abs(o.position.y - 1.08) < 0.01) o.scale.set(k * 0.95, 1.1, k); });
  c.arms.forEach((a) => (a.position.x *= 0.62 + 0.4 * k)); c.legs.forEach((l) => { l.position.x *= 0.7 + 0.35 * k; l.scale.set(1.35, 1, 1.35); });
  const b = sph(0.5, M(c.o.top, { roughness: 0.8 })); b.position.set(0, 1.35, 0.28); b.scale.set(k * 0.85, 0.9, 0.85); c.root.add(b);
  const ch = sph(0.3, M(c.o.skin, { roughness: 0.6 })); ch.position.set(0, -0.5, 0.18); ch.scale.set(1.5, 0.55, 1); c.HG.add(ch); }
[BAECKER, NACHBAR, ...LAZY].forEach((c, i) => fatten(c, 1.55 + (i % 3) * 0.15));
// ---------- Muskeln (ich) ----------
const MUS = (() => { const c = ICH, o = {}; o.torso = c.root.children.find((q) => q.isMesh && Math.abs(q.position.y - 1.58) < 0.01); o.hip = c.root.children.find((q) => q.isMesh && Math.abs(q.position.y - 1.08) < 0.01);
  o.ax = c.arms.map((a) => a.position.x); o.lx = c.legs.map((l) => l.position.x); o.ny = c.neck.position.y;
  o.shirt = o.torso.material.clone(); o.torso.material = o.shirt; o.skin = new THREE.MeshStandardMaterial({ color: c.o.skin, roughness: 0.5 });
  o.sleeves = c.arms.map((a) => a.children.slice(0, 2)); o.sleeves.flat().forEach((m) => (m.material = o.shirt));
  // Muskelberge: Bizeps, Schultern, Brust, Bauch (Haut) – wachsen mit m
  o.bi = c.arms.map((a) => { const b = sph(0.2, o.skin); b.position.set(0, -0.42, 0.12); a.add(b); return b; });
  o.delt = c.arms.map((a) => { const b = sph(0.24, o.skin); b.position.set(0, 0.02, 0); a.add(b); return b; });
  o.pec = [-1, 1].map((s) => { const b = sph(0.26, o.skin); b.position.set(s * 0.22, 1.78, 0.3); c.root.add(b); return b; });
  o.abs = []; for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { const b = box(0.17, 0.13, 0.08, o.skin, 0.05); b.position.set(s * 0.1, 1.5 - r * 0.16, 0.42); c.root.add(b); o.abs.push(b); }
  return o; })();
function muscle(m, bare) { const c = ICH, o = MUS; const w = 1 + 0.55 * m;
  o.torso.scale.set(w, 1 + 0.1 * m, 1 + 0.45 * m); o.hip.scale.set(1 + 0.25 * m, 1, 1 + 0.25 * m);
  c.arms.forEach((a, i) => { a.position.x = o.ax[i] * (1 + 0.62 * m); a.position.y = 2.0 + 0.12 * m; a.children[1].scale.set(1 + 0.8 * m, 1, 1 + 0.8 * m); a.children[2].scale.setScalar(1 + 0.35 * m); });
  o.bi.forEach((b) => { b.visible = m > 0.15; b.scale.set(0.6 + 1.0 * m, 0.6 + 0.8 * m, 0.6 + 1.0 * m); b.material = bare ? o.skin : o.shirt; });
  o.delt.forEach((b) => { b.visible = m > 0.15; b.scale.setScalar(0.6 + 0.95 * m); b.material = bare ? o.skin : o.shirt; });
  o.pec.forEach((b, i) => { b.visible = m > 0.15; b.position.set((i ? 1 : -1) * 0.22 * w, 1.8 + 0.08 * m, 0.3 + 0.2 * m); b.scale.set(1 + 0.5 * m, 0.7 + 0.25 * m, 0.5 + 0.35 * m); b.material = bare ? o.skin : o.shirt; });
  o.abs.forEach((b, k) => { b.visible = bare; b.position.z = 0.42 + 0.21 * m; b.scale.set(1 + 0.3 * m, 1, 1); });
  c.legs.forEach((l, i) => { l.position.x = o.lx[i] * (1 + 0.45 * m); l.scale.set(1 + 0.55 * m, 1, 1 + 0.55 * m); });
  c.neck.position.y = o.ny + 0.12 * m; o.shirt.color.set(bare ? c.o.skin : c.o.top); o.sleeves.flat().forEach((q) => (q.material = bare ? o.skin : o.shirt)); }
// T-Shirt-Fetzen
const RAGS = Array.from({ length: 14 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshStandardMaterial({ color: ICH.o.top, side: THREE.DoubleSide, roughness: 0.8 })); p.visible = false; TOWN.add(p); return p; });
// ---------- Volles Gym ----------
const IRON = M("#2a2d33", { roughness: 0.5, metalness: 0.4 }), STEEL = M("#c8ccd4", { metalness: 0.8, roughness: 0.3 }), RED = M("#c0262d", { roughness: 0.5 }), PLT = M("#16171b", { roughness: 0.55 });
function dumb(s = 0.12, len = 0.42) { const g = new THREE.Group(); const h = cyl(0.03, 0.03, len, STEEL, 8); h.rotation.z = Math.PI / 2; g.add(h);
  for (const k of [-1, 1]) { const p = cyl(s, s, s * 0.9, PLT, 16); p.rotation.z = Math.PI / 2; p.position.x = k * len * 0.45; g.add(p); } return g; }
function benchPress(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); plain(0.55, 0.14, 1.7, RED, 0, 0.5, 0, g); for (const zz of [-0.6, 0.6]) plain(0.3, 0.45, 0.3, IRON, 0, 0.22, zz, g);
  for (const xx of [-0.75, 0.75]) plain(0.1, 1.6, 0.1, IRON, xx, 0.8, -0.65, g); const b = cyl(0.035, 0.035, 2.2, STEEL, 8); b.rotation.z = Math.PI / 2; b.position.set(0, 1.35, -0.65); g.add(b);
  for (const k of [-1, 1]) { const p = cyl(0.3, 0.3, 0.08, PLT, 20); p.rotation.z = Math.PI / 2; p.position.set(k * 0.9, 1.35, -0.65); g.add(p); } return g; }
function rack(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); for (const xx of [-0.8, 0.8]) for (const zz of [-0.6, 0.6]) plain(0.1, 2.6, 0.1, IRON, xx, 1.3, zz, g);
  plain(1.7, 0.1, 0.1, IRON, 0, 2.6, -0.6, g); plain(1.7, 0.1, 0.1, IRON, 0, 2.6, 0.6, g); const b = cyl(0.035, 0.035, 2.3, STEEL, 8); b.rotation.z = Math.PI / 2; b.position.set(0, 1.55, 0); g.add(b);
  for (const k of [-1, 1]) for (const [d, r] of [[0.95, 0.34], [1.05, 0.28]]) { const p = cyl(r, r, 0.08, PLT, 20); p.rotation.z = Math.PI / 2; p.position.set(k * d, 1.55, 0); g.add(p); } return g; }
function cable(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); plain(0.5, 2.6, 0.5, IRON, 0, 1.3, 0, g); for (let i = 0; i < 10; i++) plain(0.36, 0.1, 0.3, PLT, 0, 0.2 + i * 0.12, 0.3, g);
  plain(0.08, 0.08, 1.4, STEEL, 0, 2.5, 0.7, g); const s = signMesh("POWER", 0.46, 0.18, "#111318", "#39ff88", 90); s.position.set(0, 2.2, 0.26); g.add(s); return g; }
function tread(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); plain(0.9, 0.25, 2.2, IRON, 0, 0.13, 0, g); plain(0.76, 0.04, 2.1, M("#111214"), 0, 0.27, 0, g);
  for (const xx of [-0.42, 0.42]) plain(0.06, 1.3, 0.06, IRON, xx, 0.9, -0.95, g); plain(0.9, 0.4, 0.12, IRON, 0, 1.55, -1.0, g); const s = signMesh("RUN 12 km/h", 0.8, 0.25, "#0b2a14", "#39ff88", 70, { neon: true }); s.position.set(0, 1.56, -0.93); g.add(s); return g; }
function dbRack(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); for (const y of [0.55, 1.0]) plain(4.2, 0.08, 0.7, IRON, 0, y, 0, g); for (const xx of [-2.05, 2.05]) plain(0.08, 1.1, 0.7, IRON, xx, 0.55, 0, g);
  for (let i = 0; i < 9; i++) for (const y of [0.7, 1.15]) { const d = dumb(0.09 + (i % 4) * 0.02, 0.36); d.rotation.y = Math.PI / 2; d.position.set(-1.8 + i * 0.45, y, 0); g.add(d); } return g; }
function plateTree(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); HALL.add(g); plain(0.08, 1.6, 0.08, IRON, 0, 0.8, 0, g); for (let i = 0; i < 6; i++) { const p = cyl(0.36 - i * 0.03, 0.36 - i * 0.03, 0.07, i % 2 ? RED : PLT, 20); p.rotation.x = Math.PI / 2; p.position.set(0, 0.5 + (i >> 1) * 0.45, (i % 2 ? 0.09 : -0.09)); g.add(p); } }
function bag(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); HALL.add(g); const b = cyl(0.3, 0.3, 1.3, M("#b0262d", { roughness: 0.6 }), 16); b.position.y = 2.6; g.add(b); plain(0.04, 5.2, 0.04, STEEL, 0, 6.3, 0, g); }
// Linke Wand: Hantelregale + Spiegel; rechts: Laufbänder; Mitte: Bänke, Racks, Kabelzüge
for (const z of [-15, -9, -3, 3, 9]) dbRack(-11.8, z, Math.PI / 2);
{ const mir = box(0.05, 2.6, 30, M("#bfe3ff", { roughness: 0.05, metalness: 0.9 })); mir.position.set(-12.9, 2.6, -3); HALL.add(mir); }
for (let i = 0; i < 6; i++) tread(10.8, -16 + i * 3.0, -Math.PI / 2);
for (const [x, z] of [[-7.5, -14], [-4, -14], [-0.5, -14], [3, -14], [-7.5, -9.5], [3, -9.5]]) rack(x, z);
for (const [x, z] of [[-6, -4.5], [-3, -4.5], [3, -4.5], [6, -4.5], [-6, 5], [5.5, 5]]) benchPress(x, z);
for (const [x, z] of [[-8.5, 9], [-6.5, 9], [-4.5, 9], [7.5, -9.5], [7.5, -12.5],]) cable(x, z, x > 0 ? -Math.PI / 2 : 0);
for (const [x, z] of [[-9, -1.5], [8.5, 0.5], [-9.2, 3.5], [8.5, 3], [0, -18.6]]) plateTree(x, z);
for (const x of [-1.5, 1.5]) bag(x, -9.5);
{ for (const [t, x, c] of [["BEAST MODE", -6, "#ff3b4a"], ["NO EXCUSES", 6, "#39ff88"]]) { const s = signMesh(t, 6, 1.1, "#111318", c, 110, { neon: true, glow: c, border: c }); s.position.set(x, 7.3, -19.9); HALL.add(s); } }
// Hauptbank (meine), Hantel für Curls
const BENCHG = new THREE.Group(); HALL.add(BENCHG); { plain(0.55, 0.14, 1.7, RED, 0, 0.5, 0, BENCHG); for (const z of [-0.6, 0.6]) plain(0.3, 0.45, 0.3, IRON, 0, 0.22, z, BENCHG);
  for (const x of [-0.75, 0.75]) plain(0.1, 1.6, 0.1, IRON, x, 0.8, -0.65, BENCHG); }
const BAR = new THREE.Group(); { const b = cyl(0.035, 0.035, 2.2, STEEL, 10); b.rotation.z = Math.PI / 2; BAR.add(b);
  for (const k of [-1, 1]) for (const [x, r] of [[0.85, 0.34], [0.95, 0.26]]) { const p = cyl(r, r, 0.07, PLT, 24); p.rotation.z = Math.PI / 2; p.position.x = k * x; BAR.add(p); } }
ICH.root.add(BAR); BAR.visible = false;
const DB = [0, 1].map((i) => { const d = dumb(0.13, 0.4); d.rotation.y = Math.PI / 2; handProp(ICH, i, d, 0, -1.02, 0.05); d.visible = false; return d; });
// Umkleide-Wand mit Tür (Kniebeugen-Gag), rechts vorne
const DOORX = 8.5, DOORZ = 14;
{ const wm = M("#dfe3ea", { roughness: 0.9 }); plain(DOORX - 0.75 - 3.5, 4, 0.3, wm, (3.5 + DOORX - 0.75) / 2, 2, DOORZ, HALL); plain(13 - DOORX - 0.75, 4, 0.3, wm, (DOORX + 0.75 + 13) / 2, 2, DOORZ, HALL);
  plain(1.5, 1.4, 0.3, wm, DOORX, 3.3, DOORZ, HALL); for (const k of [-1, 1]) plain(0.12, 2.6, 0.36, M("#8a5a2b"), DOORX + k * 0.75, 1.3, DOORZ, HALL);
  const s = signMesh("UMKLEIDE", 2.2, 0.5, "#1d5fbf", "#ffffff", 100); s.position.set(DOORX, 3.1, DOORZ - 0.16); s.rotation.y = Math.PI; HALL.add(s); }
// Bus in der Stadt
const BUS = new THREE.Group(); TOWN.add(BUS); { const y = M("#ffcf1f", { roughness: 0.45 }); plain(11, 2.9, 2.6, y, 0, 1.85, 0, BUS); plain(10.6, 0.9, 2.64, M("#203040", { roughness: 0.1, metalness: 0.3 }), 0, 2.45, 0, BUS);
  for (const x of [-3.6, 3.6]) for (const z of [-1.2, 1.2]) { const w = cyl(0.5, 0.5, 0.3, PLT, 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); BUS.add(w); }
  const s = signMesh("LINIE 5", 2.4, 0.5, "#111", "#ffb020", 100, { neon: true }); s.position.set(5.52, 3.0, 0); s.rotation.y = Math.PI / 2; BUS.add(s); }
BUS.visible = false;
// =====================================================================
// Video 50 v2 „Keiner geht ins Gym“ – Figuren, Kamera, Rendern (reine Funktion von t)
// =====================================================================
const lip = (t) => ENVV[Math.min(ENVV.length - 1, Math.max(0, Math.floor(t * 30)))] || 0;
const talkWho = (t, who) => (TALK.some((q) => q.who === who && t >= q.s && t < q.e + 0.05) ? 0.05 + lip(t) * 0.75 : 0);
const ALL = [...blocks.filter((c) => c !== LADY)];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; return c; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function sitAt(c, x, y, z, yaw) { at(c, x, y, z, yaw); c.legs.forEach((l) => (l.rotation.x = -1.45)); return c; }
const seatY = (c, seat) => seat - 0.84 * c.sc;
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
const face = (c, x, z) => (c.root.rotation.y = Math.atan2(x - c.root.position.x, z - c.root.position.z));
const UG = UGY;
const C3 = (x, y, z) => V(x, UG + y, z), K3 = (x, y, z) => V(400 + x, UG + y, z), O3 = (x, y, z) => V(500 + x, UG + y, z);
const TEARM2 = new THREE.MeshStandardMaterial({ color: "#7fd0ff", roughness: 0.05, emissive: "#2a7fbf", emissiveIntensity: 0.5 });
const TEARS = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), TEARM2); d.scale.set(0.7, 1.2, 0.6); d.visible = false; return d; });
function tears(c, t) { TEARS.forEach((d, i) => { c.mouth.parent.add(d); d.visible = true; const ph = (t * 0.8 + i * 0.27) % 1; d.position.set(i % 2 ? 0.17 : -0.17, -0.02 - ph * 0.3, 0.42 - ph * 0.04); }); }
// ---------- Besetzung ----------
const ICHP = V(0, 0, 3.4);
const HALLT = (t) => (t >= T.halle && t < T.abo) || (t >= T.hart && t < T.bus) || (t >= T.pump && t < T.letzt) || (t >= T.abo && t < T.warb);
// Muskel-Kurve: wächst in Schüben (pro Wiederholung ein „Plopp“ mit Überschwingen)
function grow(t, t0, t1, m0, m1, per) { if (t < t0) return m0; const n = Math.max(1, Math.round((t1 - t0) / per)), k = Math.min((t - t0) / per, n), f = Math.floor(k), fr = k - f;
  const pop = f >= n ? 0 : 1 - Math.pow(1 - clamp(fr * 4), 3); const wob = f >= n ? 0 : Math.sin(clamp(fr * 4) * Math.PI) * 0.25;
  return m0 + (m1 - m0) * (Math.min(n, f + pop) + wob / n) / n; }
function mOf(t) { if (t < T.huss) return 0; if (t < T.komisch) return grow(t, T.huss, T.hussE, 0, 0.8, 0.42);
  if (t < T.bank) return grow(t, T.komisch, T.bank, 0.8, 1.6, 0.5); if (t < T.knie) return grow(t, T.bank, T.knie, 1.6, 2.3, 0.45); if (t < T.abo) return grow(t, T.knie, T.abo, 2.3, 2.7, 0.6);
  if (t < T.hart) return 2.7; if (t < T.bus) return t < T.brust ? 2.7 : t < T.ruecken ? grow(t, T.brust, T.ruecken, 2.7, 3.05, T.ruecken - T.brust) : t < T.schult ? grow(t, T.ruecken, T.schult, 3.05, 3.4, T.schult - T.ruecken) : grow(t, T.schult, T.bus, 3.4, 3.8, T.bus - T.schult);
  if (t < T.pump) return 3.8; if (t < T.letzt) return grow(t, T.pump, T.letzt, 3.8, 4.4, 0.7); if (t < T.ab) return grow(t, T.letzt, T.ab, 4.4, 5.0, 0.45); return 5.0 + 0.08 * Math.sin(t * 2); }
const press = (t, per = 0.42) => 0.5 + 0.5 * Math.cos(t * Math.PI * 2 / per);
function lieOnBench(b, t, per) { const p = G3(0, 0.75, 0.75); b.root.position.copy(p); b.root.rotation.set(-Math.PI / 2, 0, 0);
  b.legs.forEach((l) => l.rotation.set(1.45, 0, 0)); const k = press(t, per); b.arms.forEach((a, i) => { a.rotation.set(-Math.PI / 2, 0, i ? -0.12 : 0.12); a.scale.set(1, 0.55 + 0.45 * k, 1); });
  BAR.visible = true; BAR.position.set(0, 2.0 + 0.12 * mOf(t), (1.02 * (0.55 + 0.45 * k) + 0.06) * 1); b.expr = "angry"; }
function curl(b, t, per = 0.5) { DB.forEach((d) => (d.visible = true)); b.arms.forEach((a, i) => { const k = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / per + i * Math.PI); a.rotation.set(-0.2 - 2.2 * k, 0, i ? -0.25 : 0.25); }); b.expr = "angry"; }
const spread = (b, m) => b.arms.forEach((a, i) => (a.rotation.z += (i ? -1 : 1) * Math.min(0.9, 0.12 * m)));
function cast(t) {
  ALL.forEach((c) => { c.root.visible = false; c.arms.forEach((a) => a.scale.set(1, 1, 1)); }); TEARS.forEach((d) => (d.visible = false));
  [FORM, NEWS, CLIP, PROTEST, PILE, CNTM, RAIN, CAR, BALLOT].forEach((o) => (o.visible = false));
  BAR.visible = false; BAG.visible = false; DB.forEach((d) => (d.visible = false)); RAGS.forEach((r) => (r.visible = false)); BUS.visible = false;
  const m = mOf(t), bare = t > T.bank + 0.7; muscle(m, bare);
  const b = ICH; const big = (c) => c.root.scale.setScalar(c.sc * (1 + 0.12 * m));
  // Sofa-Stadt immer bevölkert (auch aus der Luft zu sehen)
  const lookAtMe = t >= T.warb && t < T.hart || t >= T.schweb;
  SOFAS.forEach((s, i) => { const ry = s.g.rotation.y; const c = sitAt(s.c, s.g.position.x, seatY(s.c, SEAT), s.g.position.z + Math.cos(ry) * 0.12, ry);
    c.neck.rotation.x = 0.22; c.arms[1].rotation.set(-1.35 - 0.35 * Math.max(0, Math.sin(t * 2.1 + i)), 0, -0.1); c.closed = 0.45; c.expr = "neutral";
    if (lookAtMe) { c.closed = 0; c.expr = "shock"; c.neck.rotation.x = t >= T.schweb ? -0.7 : 0; if (t < T.schweb) c.neck.rotation.y = clamp((b.root.position.x - s.g.position.x) * 0.12 * Math.cos(ry), -0.9, 0.9); } });
  const bk = sitAt(BAECKER, BAEP.x, seatY(BAECKER, SEAT), BAEP.z - 0.12, Math.PI); bk.expr = "smile"; bk.arms[1].rotation.set(-1.9 - 0.4 * Math.max(0, Math.sin(t * 3)), 0, -0.25); bk.closed = 0.3;
  CROI.position.y = -1.1; if (t >= T.croi && t < T.hart) { bk.expr = "shock"; bk.closed = 0; bk.arms[1].rotation.set(-1.9, 0, -0.25); const u = Math.max(0, t - T.croi - 0.6); CROI.position.y = -1.1 - Math.min(1.3, 4.9 * u * u); }
  const na = sitAt(NACHBAR, NACP.x, seatY(NACHBAR, SEAT) - 0.05, NACP.z - 0.05, Math.PI); na.expr = "neutral"; na.closed = 0.6; na.neck.rotation.set(0.35, 0.2, 0.1); na.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.4 : 0.4)); if (t >= T.kopf && t < T.hart) { const u = smooth(T.kopf + 0.4, T.kopf + 1.6, t); na.neck.rotation.set(0.35 * (1 - u), lerp(0.2, -1.0, u), 0.1 * (1 - u)); na.closed = 0.6 * (1 - u); if (u > 0.5) na.expr = "shock"; }
  if (t < T.halle) {
    BAG.visible = true;
    if (t < T.rund) { walkTo(b, V(-9, 0, ICHP.z), V(2, 0, ICHP.z), 0, T.baeck + 1.0, t, 7); b.expr = "smile"; }
    else { at(b, 22, 0.5, 1.6, 0); b.expr = t > T.fuenf ? "laugh" : "smile"; b.arms[1].rotation.set(-2.9, 0, -0.35); b.neck.rotation.x = -0.12; }
  } else if (t < T.huss) { walkTo(b, G3(0, 0, 9), G3(0, 0, 3), T.halle, T.keine, t, 7); if (t > T.keine) { b.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? 2.4 : -2.4)); b.expr = "laugh"; b.root.rotation.y = (t - T.keine) * 2.2; } else b.expr = "smile"; }
  else if (t < T.komisch) { show(b); lieOnBench(b, t, 0.42); }
  else if (t < T.bank) { at(b, GX, UGY, 2.5, 0); curl(b, t); if (t < T.wachs) { b.expr = "shock"; b.neck.rotation.x = 0.35; b.neck.rotation.y = -0.5; } }
  else if (t < T.knie) { show(b); lieOnBench(b, t, 0.45); const tb = T.bank + 0.7; if (t > tb - 0.05) { b.expr = t < tb + 1 ? "shock" : "laugh"; }
    RAGS.forEach((r, i) => { const u = t - tb; if (u < 0 || u > 1.4) return; r.visible = true; const a = i * 2.4, sp = 1.6 + (i % 4) * 0.5; r.position.copy(G3(Math.cos(a) * sp * u, 1.4 + 3 * u - 4.5 * u * u, 0.75 + Math.sin(a) * sp * u)); r.rotation.set(u * 9 + i, u * 7, i); }); }
  else if (t < T.abo) { const sq = T.knie + (T.abo - T.knie) * 0.42;
    if (t < sq) { at(b, GX + 4, UGY, 9, 0); const k = 0.5 + 0.5 * Math.cos((t - T.knie) * Math.PI * 2 / 0.6); b.root.position.y -= 0.55 * (1 - k) * b.sc; b.legs.forEach((l) => (l.rotation.x = -1.2 * (1 - k))); b.root.rotation.x = 0.25 * (1 - k);
      b.arms.forEach((a, i) => a.rotation.set(-2.6, 0, i ? -0.7 : 0.7)); BAR.visible = true; BAR.position.set(0, 2.45 + 0.12 * m, -0.35); b.expr = "angry"; }
    else { at(b, GX + DOORX, UGY, DOORZ + 0.55, Math.PI); b.root.position.z -= Math.max(0, Math.sin(t * 9)) * 0.08; walkPose(b, t * 9, 0.5, 0); b.expr = t > sq + 0.8 ? "fear" : "angry"; b.neck.rotation.x = 0.1; } }
  else if (t < T.warb) { at(b, GX, UGY, 3, 0); const u = smooth(T.abo, T.abo + 0.5, t); b.expr = "smile"; b.arms[1].rotation.set(-1.55 * u, 0, -0.15); b.neck.rotation.set(-0.05, 0, 0.08 * Math.sin(t * 3)); }
  else if (t < T.hart) { walkTo(b, V(-30, 0, 4.4), V(-6, 0, 4.4), T.warb, T.hart + 0.5, t, 4.5); b.expr = "smile"; }
  else if (t < T.bus) {
    if (t < T.ruecken) { show(b); lieOnBench(b, t, 0.38); if (t < T.brust) b.expr = "angry"; }
    else if (t < T.schult) { at(b, GX + 7.5 - 1.6, UGY, -12.5, -Math.PI / 2); b.arms.forEach((a, i) => { const k = 0.5 + 0.5 * Math.sin(t * 9); a.rotation.set(-2.4 + 1.4 * k, 0, i ? -0.5 - 0.6 * k : 0.5 + 0.6 * k); }); b.expr = "angry"; }
    else { at(b, GX, UGY, 2.5, 0); DB.forEach((d) => (d.visible = true)); const k = 0.5 + 0.5 * Math.sin(t * 9); b.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? -1 : 1) * (1.6 + 1.3 * k))); b.expr = "angry"; }
  }
  else if (t < T.pump) { BUS.visible = true; BUS.position.set(24, 0, 6.5); BUS.rotation.y = -Math.PI / 2; at(b, 28.6, 0, 11.6, 0); b.expr = "laugh"; spread(b, m); }
  else if (t < T.letzt) { at(b, GX, UGY, 3, 0); b.root.position.y += 0.08 + 0.14 * (0.5 + 0.5 * Math.sin(t * 3.2)); b.legs.forEach((l, i) => (l.rotation.x = 0.15 * Math.sin(t * 3.2 + i * 3))); spread(b, m); b.arms.forEach((a, i) => (a.rotation.z = (i ? -1 : 1) * 0.95)); b.expr = "shock"; }
  else if (t < T.schweb) { at(b, 22, 0, 3.6, 0); if (t < T.ab) { curl(b, t, 0.45); DB[0].visible = false; b.arms[0].rotation.set(0, 0, 0.9); } else { const u = t - T.ab; b.root.position.y = 0.6 * u * u + 0.4 * u; b.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 1.1)); b.legs.forEach((l, i) => (l.rotation.x = 0.25 * Math.sin(t * 4 + i * 3))); b.expr = "shock"; } }
  else { const u = t - T.schweb; at(b, 22 - u * 1.6, 26 + Math.sin(t * 0.9) * 0.4, 3.6 + u * 0.4, -0.3); b.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 1.15)); b.legs.forEach((l, i) => (l.rotation.x = 0.3 * Math.sin(t * 2 + i * 3))); b.root.rotation.z = Math.sin(t * 0.8) * 0.08; b.expr = t > T.ehrlich ? "laugh" : "smile"; if (t >= T.frage) b.expr = "smile"; }
  if (b.root.visible) big(b);
  b.talk = 0;
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const S = []; const shot = (s, e, f, o = {}) => { if (e > s) S.push({ s, e, f, ...o }); };
const faceCam = (c, dist, ang, dy, fov0 = 44, fov1 = 40, lookDy = 0, push = 0.85) => (lt, t, d) => { const h = headW(c); const yaw = c.root.rotation.y + c.neck.rotation.y; const dir = V(Math.sin(yaw + ang), 0, Math.cos(yaw + ang)); camSpline(lt, d, [h.clone().addScaledVector(dir, dist).add(V(0, dy, 0)), h.clone().addScaledVector(dir, dist * push).add(V(0, dy * 0.9, 0))], [h.clone().add(V(0, lookDy, 0))], ease.sine, fov0, fov1); };
const fixed = (p0, p1, tg, fov0 = 50, fov1 = fov0, e = ease.sine) => (lt, t, d) => camSpline(lt, d, [p0, p1], [tg], e, fov0, fov1);
const whip = (p0, p1, from, to, fov0 = 46, fov1 = 42) => (lt, t, d) => { const u = ease.sine(clamp(lt / d)), w = ease.out(clamp(lt / 0.25)); camera.position.copy(p0.clone().lerp(p1, u)); camera.up.set(0, 1, 0); camera.lookAt(from().clone().lerp(to(), w)); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); };
// Kamera folgt mir (Zielpunkt = Brust), Abstand wächst mit der Größe
const follow = (off0, off1, dy = 0, fov0 = 50, fov1 = fov0) => (lt, t, d) => { const s = 1 + 0.3 * mOf(t); const c = ICH.root.position.clone().add(V(0, (1.6 + dy) * ICH.sc * (1 + 0.12 * mOf(t)), 0)); camSpline(lt, d, [c.clone().addScaledVector(off0, s), c.clone().addScaledVector(off1, s)], [c], ease.sine, fov0, fov1); };
const TW = { town: 1 }, DAWN = { town: 1, dawn: 1 }, HL = { hall: 1 };
const DRONE = (lt, t, d) => camSpline(lt, d, [V(-46, 24, 8), V(-26, 14, 8.5), V(-10, 6.5, 9.0)], [V(-20, 0, 7), V(-8, 0, 6), V(ICH.root.position.x, 1.0, ICHP.z)], ease.io, 60, 50);
const top = (c) => () => headW(c).add(V(0, 0.1, 0));
// 1) Drohne über die Sofa-Stadt → ich mit Sporttasche
shot(0, T.ausser, DRONE, TW);
shot(T.ausser, T.baeck, (lt, t, d) => { const h = headW(ICH); camSpline(lt, d, [V(-10, 6.5, 9.0), h.clone().add(V(0.6, 0.9, 4.2)), h.clone().add(V(0.9, 0.1, 2.1))], [h.clone().add(V(0, -0.15, 0))], ease.io, 50, 44); }, TW);
shot(T.baeck, T.nach, whip(V(-5.4, 1.5, 11.0), V(-5.9, 1.4, 11.7), () => headW(ICH), top(BAECKER), 44, 40), TW);
shot(T.nach, T.hat, whip(V(8.4, 1.5, 11.0), V(8.9, 1.4, 11.7), top(BAECKER), top(NACHBAR), 44, 40), TW);
shot(T.hat, T.rund, fixed(V(11.2, 0.45, 11.6), V(10.7, 0.55, 12.1), V(9.5, 0.75, 13.7), 50, 44), TW);
// 2) Die ganze Stadt wird runder – Kran über die Sofareihe
shot(T.rund, T.ich, fixed(V(-34, 9, 7.5), V(-14, 6, 7.5), V(-20, 0.5, 13), 54, 50), TW);
shot(T.ich, T.fuenf, fixed(V(22.5, 0.25, 4.6), V(22.3, 0.2, 4.1), V(22, 5.0, 0.6), 66, 62), DAWN);
shot(T.fuenf, T.halle, fixed(V(22.0, 2.4, 7.0), V(22.0, 3.5, 3.4), V(22, 3.62, 0.14), 46, 30, ease.out), DAWN);
// 3) Volles Gym, keiner da
shot(T.halle, T.keine, fixed(G3(-9, 7.5, 18), G3(-3, 5, 13), G3(0, 1, -6), 62, 54), HL);
shot(T.keine, T.huss, (lt, t, d) => { const a = -0.6 + ease.sine(clamp(lt / d)) * 1.2; camera.position.copy(G3(Math.sin(a) * 4.5, 0.5, 3 + Math.cos(a) * 4.5)); camera.up.set(0, 1, 0); camera.lookAt(G3(0, 1.6, 3)); camera.fov = 60; camera.updateProjectionMatrix(); }, HL);
// 4) HUSS – von oben aufs Gesicht, dann seitlich: Brust und Arme ploppen
{ const h = (T.huss + T.hussE) / 2;
  shot(T.huss, h, (lt, t, d) => { const hw = headW(ICH); camera.position.copy(hw.clone().add(V(0.05, 1.35, 0.2))); camera.up.set(0, 0, -1); camera.lookAt(hw.clone().add(V(0, 0, 0.25))); camera.fov = 52; camera.updateProjectionMatrix(); shakeCam(t, 0.006); }, HL);
  shot(h, T.komisch, fixed(G3(2.8, 1.6, 1.4), G3(2.5, 1.5, 1.0), G3(0, 0.9, 0.3), 54, 50), HL); }
// 5) „Was Komisches“ – Gesicht, dann Orbit bei Curls, Crash-Zoom auf den Bizeps
shot(T.komisch, T.wachs, faceCam(ICH, 2.0, 0.3, 0.1, 46, 42), HL);
shot(T.wachs, T.sek, (lt, t, d) => { const a = 0.2 + ease.sine(clamp(lt / d)) * 1.4; const r = 4 + 0.8 * mOf(t); camera.position.copy(G3(Math.sin(a) * r, 2.2, 2.5 + Math.cos(a) * r)); camera.up.set(0, 1, 0); camera.lookAt(G3(0, 1.6, 2.5)); camera.fov = 52; camera.updateProjectionMatrix(); }, HL);
shot(T.sek, T.bank, (lt, t, d) => { const u = ease.out(clamp(lt / 0.35)); const tg = handW(ICH, 1).add(V(0, 0.5, 0)); camera.position.copy(tg.clone().add(V(-1.2 + 0.6 * u, 0.4, 3.4 - 1.6 * u))); camera.up.set(0, 1, 0); camera.lookAt(tg); camera.fov = lerp(50, 40, u); camera.updateProjectionMatrix(); shakeCam(t, 0.01 * (1 - u)); }, HL);
// 6) T-Shirt platzt, dann Kniebeugen + Tür
shot(T.bank, T.knie, (lt, t, d) => { fixed(G3(3.2, 2.0, 2.6), G3(2.8, 1.9, 2.2), G3(0, 0.9, 0.2), 52, 48)(lt, t, d); shakeCam(t, IN(T.bank + 0.65, T.bank + 1.0, t) ? 0.04 : 0); }, HL);
{ const sq = T.knie + (T.abo - T.knie) * 0.42;
  shot(T.knie, sq, fixed(G3(4 + 4.5, 1.2, 9 + 4.2), G3(4 + 4.0, 1.0, 9 + 3.6), G3(4, 1.6, 9), 56, 52), HL);
  shot(sq, T.abo, (lt, t, d) => { fixed(G3(DOORX - 1.2, 1.9, DOORZ - 5.5), G3(DOORX - 0.9, 1.8, DOORZ - 4.6), G3(DOORX, 1.7, DOORZ), 50, 46)(lt, t, d); shakeCam(t, 0.008); }, HL); }
// 4. Wand: Bild friert ein, ich dreh mich zur Kamera – Abo + Like
shot(T.abo, T.warb, (lt, t, d) => faceCam(ICH, 3.4, 0, 0.3, 50, 46, -0.2)(lt, t, d), { hall: 1, freeze: 1 });
// 7) Stadt starrt mich an
shot(T.warb, T.mund, follow(V(-2.5, 0.6, 4.5), V(-1.5, 0.4, 4.0), 0, 54, 50), TW);
shot(T.mund, T.keiner, faceCam(LAZY[12], 1.6, 0.25, 0.1, 44, 40), TW);
shot(T.keiner, T.croi, fixed(V(-6, 3.5, -2.2), V(-9, 3.2, -2.0), V(-16, 1.2, 3.4), 58, 54), TW);
shot(T.croi, T.kopf, (lt, t, d) => fixed(V(-5.5, 1.55, 11.0), V(-5.8, 1.5, 11.6), headW(BAECKER).add(V(0, -0.35, 0)), 46, 42)(lt, t, d), TW);
shot(T.kopf, T.hart, (lt, t, d) => fixed(V(8.4, 1.55, 11.0), V(8.8, 1.5, 11.6), headW(NACHBAR).add(V(0, -0.15, 0)), 46, 42)(lt, t, d), TW);
// 8) Noch härter: Brust – Rücken – Schultern – Bus
shot(T.hart, T.brust, fixed(G3(0.6, 3.6, 3.6), G3(0.5, 3.0, 3.0), G3(0, 0.9, 0.4), 54, 50), HL);
shot(T.brust, T.ruecken, (lt, t, d) => { fixed(G3(-2.8, 1.4, 1.8), G3(-2.4, 1.3, 1.4), G3(0, 1.0, 0.2), 52, 48)(lt, t, d); shakeCam(t, 0.01); }, HL);
shot(T.ruecken, T.schult, fixed(G3(7.5 - 6.5, 2.6, -12.5 + 1.2), G3(7.5 - 5.6, 2.4, -12.5 + 0.9), G3(7.5 - 1.6, 2.2, -12.5), 54, 50), HL);
shot(T.schult, T.bus, follow(V(0.6, -0.6, 3.0), V(0.4, -0.7, 2.6), 0.2, 56, 52), HL);
shot(T.bus, T.pump, fixed(V(31.5, 2.2, 19.5), V(31, 2.3, 18.5), V(26.5, 2.4, 10), 56, 52), TW);
// 9) Füße heben ab – Bodenkamera
shot(T.pump, T.letzt, fixed(G3(2.2, 0.25, 8.6), G3(1.8, 0.25, 8.0), G3(0, 1.3, 3), 60, 56), HL);
// 10) Letzte Wiederholung draußen → Abheben (Untersicht)
shot(T.letzt, T.ab, follow(V(1.2, -0.5, 3.2), V(0.9, -0.55, 2.7), 0, 56, 52), TW);
shot(T.ab, T.schweb, (lt, t, d) => { const c = ICH.root.position.clone().add(V(0, 3, 0)); camera.position.set(22 + 2.5, 0.6, 3.6 + 9); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = 62; camera.updateProjectionMatrix(); }, TW);
// 11) Über der Stadt
shot(T.schweb, T.unter, (lt, t, d) => { const p = ICH.root.position; camSpline(lt, d, [V(p.x + 9, p.y + 3, p.z + 12), V(p.x + 6, p.y + 2, p.z + 9)], [V(p.x, p.y + 2, p.z)], ease.sine, 58, 54); }, TW);
shot(T.unter, T.ehrlich, (lt, t, d) => { const p = ICH.root.position; camSpline(lt, d, [V(p.x + 1.5, p.y + 9, p.z - 3), V(p.x + 1, p.y + 7, p.z - 2.2)], [V(p.x - 4, 0, 10)], ease.sine, 62, 58); }, TW);
shot(T.ehrlich, T.frage, faceCam(ICH, 3.8, 0.4, 0.6, 46, 42, -0.3), TW);
shot(T.frage, T.cut, faceCam(ICH, 3.4, 0, 0.3, 46, 40, -0.2), TW);
shot(T.cut, DURATION + 1, DRONE, TW);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.04; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  cast(t);
  const hall = !!s.hall;
  sunAt(s.dawn ? 22 : 0, 2, 45); sun.intensity = hall ? 0 : s.dawn ? 1.7 : 2.1; sun.color.set(s.dawn ? "#ffb070" : "#fff3dc"); hemi.intensity = hall ? 0.45 : 0.8; hemi.color.set(s.dawn ? "#ffd2b0" : "#e4f2ff"); TOWN.environmentIntensity = hall ? 0.25 : 0.3;
  TOWN.userData.sky.material.color.set("#ffffff"); TOWN.fog.color.set(s.dawn ? "#ffc9a0" : "#cfe8ff"); SUNRISE.visible = !!s.dawn;
  drawClock(BCLK, 5 * 60, false); BELL.rotation.z = 0;
  if (s.dawn) { g.warm.value = 0.32; g.vig.value = 0.4; }
  if (hall) { g.warm.value = 0.02; g.sat.value = 1.08; }
  if (s.freeze) { g.sat.value = 0.25; g.vig.value = 0.5; }
  g.grain.value = 0.012;
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  const fl = (t0, dur, k, col) => { if (t > t0 - 0.02 && t < t0 + dur) { g.flash.value = Math.max(g.flash.value, k * (1 - (t - t0) / dur)); g.flashCol.value.set(col); } };
  fl(T.bank + 0.7, 0.2, 0.55, "#ffffff"); for (const k of [T.brust, T.ruecken, T.schult, T.bus, T.ab]) fl(k, 0.12, 0.4, "#ffffff"); fl(T.abo, 0.2, 0.5, "#ffffff"); fl(T.warb, 0.2, 0.5, "#ffffff"); fl(T.cut, 0.12, 0.6, "#ffffff");
  camera.near = 0.03; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.25; bloom.threshold = 0.9;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
