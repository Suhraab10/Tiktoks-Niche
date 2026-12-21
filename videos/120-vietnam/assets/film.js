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
  if (o.backpack) { const bm = M(o.backpack, { roughness: 0.95 }); root.add(mm(ell(0.36, 0.44, 0.22), bm, 0, 1.66, -0.48)); const roll = mm(geo("bpR", () => new THREE.CylinderGeometry(0.13, 0.13, 0.7, 12)), M("#5a6a3a", { roughness: 1 }), 0, 2.14, -0.46); roll.rotation.z = Math.PI / 2; root.add(roll); }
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
  if (o.armyHelmet) { const hm = M(o.armyHelmet, { roughness: 0.85 }); hp(geo("ahD", () => new THREE.SphereGeometry(1.14, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5)), hm, 0, 0.18, -0.02, -0.12);
    hp(geo("ahR", () => new THREE.CylinderGeometry(1.22, 1.26, 0.08, 40)), hm, 0, 0.2, -0.04, -0.12); const bd = hp(geo("ahB", () => new THREE.TorusGeometry(1.1, 0.07, 8, 40)), M("#2a2a20", { roughness: 1 }), 0, 0.5, -0.06, Math.PI / 2 - 0.12);
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; hp(ell(0.05, 0.22, 0.05, 6), M("#3a4a22"), Math.sin(a) * 1.1, 0.72, -0.06 + Math.cos(a) * 1.1); } }
  if (o.coneHat) { const cm = M(o.coneHat, { roughness: 0.9 }); hp(geo("chC", () => new THREE.ConeGeometry(1.75, 0.95, 40, 1, true)), new THREE.MeshStandardMaterial({ color: o.coneHat, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.95, 0, -0.05); hp(geo("chR", () => new THREE.TorusGeometry(1.72, 0.03, 6, 40)), cm, 0, 0.48, 0, Math.PI / 2 - 0.05); }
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
  const skin = M(o.skin || "#f2c9a0", { roughness: 0.42 }), top = M(o.top || "#3a6ea5", { roughness: 0.55 }), pants = M(o.pants || "#2c3446", { roughness: 0.6 }), shoeM = M(o.shoe || "#1c1c20", { roughness: 0.5 });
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
  const eyes = [-1, 1].map((s) => { const x = s * 0.165, y = 0.06; const e = new THREE.Group(); e.position.set(x, y, fz(x, y, 0.07)); face.add(e);
    e.add(mm(ell(0.155, 0.17, 0.09), eyeW)); e.add(mm(ell(0.132, 0.15, 0.075), pupM, s * -0.006, -0.004, 0.03));
    const p = new THREE.Group(); e.add(p); p.add(mm(ell(0.038, 0.042, 0.02, 12), hiM, s * -0.04 + 0.03, 0.05, 0.1)); p.add(mm(ell(0.016, 0.016, 0.01, 10), hiM, -0.02, -0.04, 0.1)); return { e, p, s }; });
  const browG = geo("brow", () => new THREE.CapsuleGeometry(0.034, 0.15, 4, 10).rotateZ(Math.PI / 2));
  const brows = [-1, 1].map((s) => { const b = mm(browG, M(o.brow || o.hair || "#3a2a1a"), s * 0.17, 0.3, fz(s * 0.17, 0.26, -0.03)); face.add(b); return b; });
  const mouth = mm(ell(0.07, 0.022, 0.02), mouthM, 0, -0.2, fz(0, -0.2, 0.004)); face.add(mouth);
  const teeth = mm(ell(0.055, 0.012, 0.012), toothM, 0, -0.18, fz(0, -0.18, -0.008)); face.add(teeth);
  const corners = [-1, 1].map((s) => { const c = mm(ell(0.016, 0.03, 0.012), mouthM, s * 0.17, -0.17, fz(s * 0.07, -0.17, 0.002)); face.add(c); return c; });
  face.add(mm(ell(0.075, 0.07, 0.07), skin, 0, -0.1, fz(0, -0.1, 0.02)));   // Knubbelnase
  if (o.stubble !== false && !o.female) { const sm = M("#6b4a30", { roughness: 0.9 }), r = mulberry32(o.seed + 77); for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 0.46, y = -0.2 - r() * 0.2; if (Math.abs(x) < 0.09 && y > -0.27) continue; face.add(mm(ell(0.0065, 0.0065, 0.0015, 6), sm, x, y, fz(x, y, -0.004))); } }
  const sweat = [-1, 1].map((s) => { const d = mm(geo("drop", () => new THREE.SphereGeometry(0.05, 14, 10).translate(0, 0.05, 0).scale(1, 1.5, 0.7)), new THREE.MeshStandardMaterial({ color: "#58c8ff", roughness: 0.05, transparent: true, opacity: 0.85 }), s * 0.36, 0.12, fz(s * 0.33, 0.1, -0.02)); d.rotation.y = s * 0.7; face.add(d); d.visible = false; return d; });
  for (const s of [-1, 1]) { const b = mm(ell(0.07, 0.045, 0.02), blushM, s * 0.29, -0.09, fz(s * 0.29, -0.09, 0.004)); b.rotation.y = s * 0.55; face.add(b); }
  const hairM = M(o.hair || "#3a2a1a", { roughness: 0.85 });
  const HG = new THREE.Group(); HG.position.y = HC; HG.scale.setScalar(HR); neck.add(HG);   // Einheits-Kopfraum
  const hp = (g, m, x, y, z, rx = 0) => { const q = mm(g, m, x, y, z); q.rotation.x = rx; HG.add(q); return q; };
  const hairCap = (r = 1.05, th = 0.4, tilt = -0.42) => hp(geo(`hc${r},${th}`, () => new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI * th)), hairM, 0, 0, 0, tilt);
  const lumps = (n, seed) => { const r = mulberry32(seed); for (let i = 0; i < n; i++) { const a = -0.4 + r() * 3.9, el = 0.55 + r() * 0.75; const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el) * 0.9 - 0.1).normalize(); if (d.z > 0.45 && d.y < 0.75) continue; hp(ell(0.34, 0.26, 0.34, 18), hairM, d.x * 0.9, d.y * 0.92, d.z * 0.92); } };
  const hs = o.hairStyle || "short";
  if (hs === "short" || hs === "pigtails" || hs === "bun" || hs === "long" || hs === "curls") { if (!o.topHat && !o.officerCap && !o.beanie && !o.fireHelmet && !o.armyHelmet && !o.coneHat) { hairCap(); lumps(hs === "curls" ? 16 : 8, o.seed + 3); } else hairCap(1.03, 0.5, -0.9); }
  if (hs === "bun") hp(ell(0.36, 0.32, 0.36), hairM, 0, 0.78, -0.62);
  if (hs === "pigtails") for (const s of [-1, 1]) hp(ell(0.26, 0.42, 0.26), hairM, s * 0.98, -0.15, -0.25);
  if (hs === "long") hp(ell(0.95, 1.0, 0.5), hairM, 0, -0.35, -0.55);
  if (hs === "bald") hp(geo("bald", () => new THREE.SphereGeometry(1.03, 32, 8, Math.PI * 0.6, Math.PI * 0.8, Math.PI * 0.48, Math.PI * 0.2)), hairM, 0, 0, 0);
  if (o.beard) hp(ell(0.82, 0.5, 0.6), hairM, 0, -0.52, 0.32);
  if (o.mustache) for (const s of [-1, 1]) { const q = hp(ell(0.17, 0.07, 0.08), hairM, s * 0.13, -0.26, 0.95); q.rotation.z = -s * 0.25; }
  addHeadGear(o, hp);
  const phone = RB(0.24, 0.42, 0.05, M("#111"), 0.03); phone.position.set(0, -1.12, 0.18); phone.rotation.x = -1.2; arms[1].add(phone); phone.visible = false;
  const cup = RB(0.18, 0.28, 0.18, M("#f4f2ee"), 0.03); cup.position.set(0, -1.15, 0.12); arms[0].add(cup); cup.visible = !!o.cup;
  neck.scale.setScalar(o.headScale || 1.32);   // Knete-Cartoon: großer Kopf
  const c = { o, root, legs, arms, neck, head, eyes, brows, mouth, teeth, corners, phone, cup, sweat, expr: "neutral", talk: 0, sc, props: [] };
  blocks.push(c); return c;
}
function resetPose(c) { c.legs.forEach((l) => l.rotation.set(0, 0, 0)); c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.06 : 0.06)); c.neck.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.expr = "neutral"; c.talk = 0; c.phone.visible = false; }
function walkPose(c, ph, amt = 1, armAmt = 1) { const a = Math.sin(ph) * 0.65 * amt; c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * 0.8 * armAmt; c.arms[1].rotation.x = a * 0.8 * armAmt; c.root.position.y += Math.abs(Math.cos(ph)) * 0.05 * amt * c.sc; }
function faceUpdate(c, t) {
  const blink = Math.min(((t * 0.9 + c.o.seed * 0.37) % 4) < 0.12 ? 0.15 : 1, 1 - 0.93 * (c.closed || 0)); const wide = c.expr === "shock" || c.expr === "fear" ? 1.25 : 1;
  c.eyes.forEach(({ e, p }) => { e.scale.set(wide > 1 ? 1.08 : 1, wide * blink, 1); p.visible = blink > 0.5; });
  const scared = c.expr === "shock" || c.expr === "fear"; c.sweat.forEach((d, i) => { d.visible = scared; d.position.y = 0.12 - (((t * 0.8 + i * 0.5) % 1) * 0.18); });
  { const sd = c.o.seed || 0, k = 0.022 * Math.sin(t * 3.2 + sd) + (c.talk || 0) * 0.05 * Math.sin(t * 22) + (scared ? 0.03 * Math.sin(t * 30) : 0); c.root.scale.set(c.sc * (1 - k * 0.5), c.sc * (1 + k), c.sc * (1 - k * 0.5)); c.neck.rotation.z += (c.talk || 0) * 0.12 * Math.sin(t * 9 + sd); }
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
// ZONE (Video 120): Dschungel in Vietnam 1967. Pfad entlang z (x = pathX(z)), Fallen am Pfad.
// Lichtung (Helme) bei x 40, z 10. Tunnel-Diorama (Erdschnitt, 3 Ebenen) bei y = UGY, Front bei z = 0.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.3;
const FOG_J = new THREE.Color("#9fb59a");
ZONE.fog = new THREE.FogExp2(FOG_J.clone(), 0.009);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const UGY = -200;
const pathX = (z) => 1.2 * Math.sin(z * 0.06);
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.strokeText(text, W2 / 2, H2 / 2 + 4); } c.fillText(text, W2 / 2, H2 / 2 + 4); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const inside = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 1, side: THREE.BackSide, ...o });
// ---------- Himmel ----------
const skyU = { haze: { value: new THREE.Color("#cfe0c8") }, warm: { value: 0 } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform vec3 haze; uniform float warm; varying vec3 p; void main(){ float y=clamp(p.y,0.,1.); vec3 top=mix(vec3(0.33,0.58,0.86), vec3(0.42,0.36,0.62), warm); vec3 hz=mix(haze, vec3(1.0,0.62,0.36), warm);
      gl_FragColor=vec4(mix(hz, top, smoothstep(0.,0.5,y)),1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#dff0d0", "#3a4a22", 0.9); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#fff0d0", 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 260 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x + 30, y + 80, z + 25); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Texturen ----------
const leafTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#5a5026"; c.fillRect(0, 0, w, h); const r = mulberry32(4);
  for (let i = 0; i < 260; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.3); c.fillStyle = ["#6e5a2a", "#7a6a30", "#4a5a22", "#5a6a2a", "#8a6a34", "#3e4a1c"][Math.floor(r() * 6)]; c.beginPath(); c.ellipse(0, 0, 9 + r() * 8, 4 + r() * 3, 0, 0, 7); c.fill(); c.restore(); }
  for (let i = 0; i < 500; i++) { c.fillStyle = r() > 0.5 ? "rgba(30,24,10,.35)" : "rgba(140,120,60,.25)"; c.fillRect(r() * w, r() * h, 2, 2); } }, [1, 1]);
const dirtTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#8a5a36"; c.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 1600; i++) { c.fillStyle = ["#7a4e2e", "#966844", "#6e4428", "#a27650"][Math.floor(r() * 4)]; c.fillRect(r() * w, r() * h, 3, 3); }
  for (let i = 0; i < 30; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.3); c.fillStyle = "#6a6026"; c.beginPath(); c.ellipse(0, 0, 8, 3.5, 0, 0, 7); c.fill(); c.restore(); } }, [1, 1]);
const earthTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#9a5a34"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let i = 0; i < 1800; i++) { c.fillStyle = ["#8a4e2c", "#a8683e", "#7a4426", "#b07446"][Math.floor(r() * 4)]; c.fillRect(r() * w, r() * h, 3, 3); } for (let i = 0; i < 40; i++) { c.strokeStyle = "rgba(60,30,16,.4)"; c.lineWidth = 2; c.beginPath(); const x = r() * w; c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 40, h); c.stroke(); } }, [2, 2]);
const bambooTex = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#5a7a22"); g.addColorStop(0.5, "#8aac3a"); g.addColorStop(1, "#4a6a1a"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { c.fillStyle = "#3a4a14"; c.fillRect(0, y, w, 5); c.fillStyle = "#b8c870"; c.fillRect(0, y + 5, w, 2); } }, [1, 4]);
const barkTex = canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#6e6452"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 60; i++) { c.strokeStyle = r() > 0.5 ? "#5a5040" : "#857a64"; c.lineWidth = 2 + r() * 3; c.beginPath(); const x = r() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 10, h * 0.3, x - 10, h * 0.6, x + 4, h); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(90,120,50,.5)"; c.beginPath(); c.arc(r() * w, r() * h, 3 + r() * 6, 0, 7); c.fill(); } }, [1, 3]);
// ---------- Boden: 2-m-Kacheln (Löcher für Grube + Falltür) ----------
const HOLES = new Set(["-1,-11", "5,-19"]);
const PIT = V(-1, 0, -11), DOOR = V(5, 0, -19);
{ const I = instancer(ZONE), g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mL = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }), mD = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 1 });
  for (let x = -79; x <= 79; x += 2) for (let z = -99; z <= 59; z += 2) { if (HOLES.has(`${x},${z}`)) continue; const onPath = Math.abs(x - pathX(z)) < 1.4 && z < 34 && z > -70; I.add(onPath ? "d" : "l", g, onPath ? mD : mL, V(x, 0, z), QY(((x * 7 + z * 3) % 4) * Math.PI / 2), V(1, 1, 1)); }
  Object.values(I.flush()).forEach((m) => (m.receiveShadow = true));
  const far = new THREE.MeshStandardMaterial({ color: "#4a5a2a", roughness: 1 }); for (const [w, d, x, z] of [[3000, 1400, 0, -800], [3000, 1400, 0, 760], [1400, 160, -780, -20], [1400, 160, 780, -20]]) { const p = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), far, x, -0.01, z); p.receiveShadow = true; ZONE.add(p); } }
// ---------- Vegetation (instanziert) ----------
const JI = instancer(ZONE);
const G_TRUNK = new THREE.CylinderGeometry(0.62, 1, 1, 10).translate(0, 0.5, 0), G_BLOB = new THREE.IcosahedronGeometry(1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0);
const G_FROND = new THREE.SphereGeometry(1, 8, 4), G_BLADE = new THREE.ConeGeometry(0.06, 1, 4).translate(0, 0.5, 0), G_LEAF = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
const mTrunk = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 }), mLeaf = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }), mBamboo = new THREE.MeshStandardMaterial({ map: bambooTex, roughness: 0.6 });
const mBig = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, side: THREE.DoubleSide }), mVine = M("#4a5a22", { roughness: 1 });
const GREENS = ["#2f6a22", "#3a7a2a", "#24561c", "#4a8a30", "#2a6a3a", "#5a8a2a", "#1e4a18"];
const free = (x, z) => Math.abs(x - pathX(z)) > 3.2 && Math.hypot(x - 40, z - 10) > 9 && !(x > 2 && x < 10.5 && z > -22 && z < -13);
const q3 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
{ const r = mulberry32(120);
  // Urwaldriesen
  for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * 220, z = -100 + r() * 170; if (!free(x, z) || Math.abs(x - pathX(z)) < 7.5) continue; const h = 14 + r() * 16, rr = 0.35 + r() * 0.5;
    JI.add("trunk", G_TRUNK, mTrunk, V(x, 0, z), q3((r() - 0.5) * 0.08, r() * 6, (r() - 0.5) * 0.08), V(rr, h, rr));
    for (let k = 0; k < 5; k++) { const s = 2.5 + r() * 3, bx = x + (r() - 0.5) * 5, by = h - 1 + r() * 3, bz = z + (r() - 0.5) * 5; if (Math.abs(bx - pathX(bz)) - s < 3) continue; JI.add("blob", G_BLOB, mLeaf, V(bx, by, bz), q3(r(), r(), r()), V(s, s * 0.55, s), GREENS[Math.floor(r() * GREENS.length)]); }
    if (r() > 0.5) for (let k = 0; k < 3; k++) JI.add("vine", G_CYL, mVine, V(x + (r() - 0.5) * 4, 2 + r() * 4, z + (r() - 0.5) * 4), null, V(0.04, h - 4, 0.04)); }
  // Palmen
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 120, z = -80 + r() * 120; if (!free(x, z)) continue; const h = 6 + r() * 6, lean = (r() - 0.5) * 0.4, ry = r() * 6;
    const top = V(x + Math.sin(ry) * lean * h, h, z + Math.cos(ry) * lean * h); JI.add("palm", G_CYL, mTrunk, V(x, 0, z), q3(Math.cos(ry) * lean, 0, -Math.sin(ry) * lean), V(0.18, h, 0.18));
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + r(); JI.add("frond", G_FROND, mLeaf, top.clone().add(V(Math.sin(a) * 1.6, -0.4, Math.cos(a) * 1.6)), q3(0.5, a, 0), V(0.35, 0.05, 1.9), GREENS[(k + i) % 4]); } }
  // Bambus-Horste
  for (let i = 0; i < 110; i++) { let x = (r() - 0.5) * 90, z = -75 + r() * 105; if (i < 40) { z = -70 + r() * 100; x = pathX(z) + (r() > 0.5 ? 1 : -1) * (3.6 + r() * 4); } if (!free(x, z)) continue;
    for (let k = 0; k < 9; k++) { const h = 5 + r() * 5, lx = (r() - 0.5) * 0.3, lz = (r() - 0.5) * 0.3; JI.add("bamboo", G_CYL, mBamboo, V(x + (r() - 0.5) * 1.2, 0, z + (r() - 0.5) * 1.2), q3(lx, 0, lz), V(0.06, h, 0.06));
      JI.add("bleaf", G_BLOB, mLeaf, V(x + lz * h + (r() - 0.5), h * 0.95, z - lx * h + (r() - 0.5)), q3(r(), r(), r()), V(1.1, 0.35, 1.1), GREENS[(k + 3) % 7]); } }
  // Farne, Bananenblätter, Gras
  for (let i = 0; i < 1300; i++) { const z = -95 + r() * 150, near = i < 500, x = near ? pathX(z) + (r() > 0.5 ? 1 : -1) * (1.5 + r() * 4) : (r() - 0.5) * 160; if (Math.abs(x - pathX(z)) < 1.4 && z < 34) continue; if (Math.hypot(x - PIT.x, z - PIT.z) < 1.6 || Math.hypot(x - DOOR.x, z - DOOR.z) < 1.6) continue;
    const s = 0.6 + r() * 0.9; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + r() * 0.4; JI.add("fern", G_FROND, mLeaf, V(x + Math.sin(a) * 0.55 * s, 0.32 * s, z + Math.cos(a) * 0.55 * s), q3(-0.55, a, 0), V(0.16 * s, 0.03, 0.75 * s), GREENS[(i + k) % 7]); } }
  for (let i = 0; i < 260; i++) { const z = -90 + r() * 140, x = (r() - 0.5) * 120; if (Math.abs(x - pathX(z)) < 2.2 || !free(x, z) && Math.abs(x - pathX(z)) < 3.2) continue; for (let k = 0; k < 4; k++) JI.add("banana", G_LEAF, mBig, V(x, 0.2, z), q3(-0.5 - r() * 0.5, k * 1.6 + r(), 0), V(0.7, 2.2 + r(), 1), GREENS[(i + k) % 5]); }
  for (let i = 0; i < 2600; i++) { const z = -90 + r() * 140, x = pathX(z) + (r() - 0.5) * 16; if (Math.abs(x - pathX(z)) < 1.0 && z < 34) continue; if (Math.hypot(x - PIT.x, z - PIT.z) < 1.5) continue; JI.add("blade", G_BLADE, mLeaf, V(x, 0, z), q3((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6), V(1, 0.3 + r() * 0.5, 1), GREENS[i % 7]); }
  // Baumstämme am Boden
  for (let i = 0; i < 14; i++) { const z = -60 + r() * 90, x = pathX(z) + (r() > 0.5 ? 1 : -1) * (4 + r() * 8); JI.add("log", G_CYL, mTrunk, V(x, 0.35, z), q3(0, r() * 6, Math.PI / 2), V(0.35, 4 + r() * 4, 0.35)); } }
const JIM = JI.flush(); Object.entries(JIM).forEach(([k, m]) => { m.castShadow = !["blade", "fern"].includes(k); m.receiveShadow = true; });
// Lichtstrahlen + Bodennebel + Schmetterlinge
const RAYS = []; { const r = mulberry32(31); const rm = new THREE.MeshBasicMaterial({ color: "#fff4c8", transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i < 26; i++) { const z = -60 + r() * 90, x = pathX(z) + (r() - 0.5) * 20; const c = mesh(new THREE.CylinderGeometry(0.4 + r() * 0.8, 1.4 + r() * 1.5, 26, 10, 1, true), rm, x, 12, z); c.rotation.set(0.32, 0, -0.38); ZONE.add(c); RAYS.push(c); } }
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const MIST = []; { const r = mulberry32(32); for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#eef4e8", transparent: true, opacity: 0.09, depthWrite: false })); const z = -70 + r() * 100; s.userData = { x: pathX(z) + (r() - 0.5) * 30, z, y: 0.6 + r() * 2.2, s: 6 + r() * 8, ph: r() * 6 }; ZONE.add(s); MIST.push(s); } }
const BUGS = []; { const r = mulberry32(33); for (let i = 0; i < 30; i++) { const g = glow(["#ffd84a", "#7ad8ff", "#ff9ad8", "#ffffff"][i % 4], 0.16, 0.9); const z = -50 + r() * 70; g.userData = { x: pathX(z) + (r() - 0.5) * 8, z, y: 0.6 + r() * 2, ph: r() * 6 }; ZONE.add(g); BUGS.push(g); } }
// ---------- Figuren ----------
const OLIVE = "#4f5a30";
const GI = { top: OLIVE, pants: "#48522c", shoe: "#221a12", sole: "#141010", armyHelmet: "#4a5a2c", hairStyle: "short", backpack: "#3e4824", belt: true };
const PL = tagShadow(makeBlock({ seed: 120, ...GI, skin: "#efc4a1", hair: "#6a4a2a", scale: 0.6 }, ZONE));
const SARGE = tagShadow(makeBlock({ seed: 121, ...GI, skin: "#e8b896", hair: "#2a1a12", mustache: true, scale: 0.66 }, ZONE));
const G2 = tagShadow(makeBlock({ seed: 122, ...GI, skin: "#8d5a3c", hair: "#1a1410", scale: 0.62 }, ZONE));
const G3 = tagShadow(makeBlock({ seed: 123, ...GI, skin: "#d9a07a", hair: "#3a2214", scale: 0.6 }, ZONE));
const BIG = tagShadow(makeBlock({ seed: 124, ...GI, skin: "#f2c9a0", hair: "#a8642e", scale: 0.74 }, ZONE));
const RAT = tagShadow(makeBlock({ seed: 125, top: OLIVE, pants: "#48522c", shoe: "#221a12", skin: "#d9a07a", hair: "#1a1410", hairStyle: "short", scale: 0.5 }, ZONE));
const VCO = { top: "#1c1c22", pants: "#1c1c22", shoe: "#3a2a1a", skin: "#c99772", hair: "#141010", hairStyle: "short", coneHat: "#d8c48a" };
const VC = [130, 131, 132].map((s, i) => tagShadow(makeBlock({ seed: s, ...VCO, coneHat: i === 0 ? "#d8c48a" : undefined, scale: 0.56 }, ZONE)));
const TOUR = tagShadow(makeBlock({ seed: 140, top: "#ff6fa8", pants: "#e8d8b0", shoe: "#f4f2ee", skin: "#f6d2b0", hair: "#d8b060", hairStyle: "bun", backpack: "#2e86c1", scale: 0.58 }, ZONE));
// Requisiten
const FLASH = new THREE.Group(); { FLASH.add(cyl(0.05, 0.06, 0.28, M("#2a3a2a", { metalness: 0.4 }), 12)); FLASH.children[0].rotation.x = Math.PI / 2; const g = glow("#fff6d0", 0.5, 1); g.position.z = 0.16; FLASH.add(g); ZONE.add(FLASH); }
const spot = new THREE.SpotLight("#fff4d8", 0, 14, 0.42, 0.5, 1.2); spot.castShadow = false; ZONE.add(spot, spot.target); const flashP = new THREE.PointLight("#fff0d0", 0, 5, 1.5); ZONE.add(flashP);
const PISTOL = box(0.06, 0.1, 0.24, M("#1a1a1c", { metalness: 0.6, roughness: 0.4 })); ZONE.add(PISTOL);
// ---------- Falle 1: Punji-Grube ----------
const pitM = inside("#6a4a2e"); { const b = mesh(new THREE.BoxGeometry(2, 2.2, 2), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, side: THREE.BackSide }), PIT.x, -1.1, PIT.z); b.receiveShadow = true; ZONE.add(b); }
const STAKES = new THREE.Group(); { const r = mulberry32(41); const sm = M("#c8b070", { roughness: 0.7 }), tm = M("#4a3a22", { roughness: 1 });
  for (let i = 0; i < 30; i++) { const x = PIT.x - 0.8 + (i % 6) * 0.32 + (r() - 0.5) * 0.08, z = PIT.z - 0.8 + Math.floor(i / 6) * 0.38 + (r() - 0.5) * 0.08, h = 0.9 + r() * 0.5; const s = cyl(0.0, 0.045, h, sm, 6); s.position.set(x, -2.2 + h / 2, z); s.rotation.set((r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2); STAKES.add(s);
    const tip = cyl(0.0, 0.016, 0.14, tm, 5); tip.position.set(0, h / 2 - 0.07, 0); s.add(tip); } ZONE.add(STAKES); }
const COVER = new THREE.Group(); { const cm = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }); const p = mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), cm, 0, 0, 0); p.receiveShadow = true; COVER.add(p); const r = mulberry32(42); for (let i = 0; i < 6; i++) { const s = cyl(0.025, 0.025, 2.1, M("#6a5030"), 6); s.rotation.z = Math.PI / 2; s.rotation.y = (r() - 0.5) * 0.6; s.position.set(0, -0.03, -0.9 + i * 0.36); COVER.add(s); } COVER.position.copy(PIT); COVER.position.y = 0.01; ZONE.add(COVER); }
const FLIES = []; for (let i = 0; i < 8; i++) { const f = sph(0.018, M("#111111"), 6); ZONE.add(f); FLIES.push(f); }
// ---------- Falle 2: Stolperdraht + Granate ----------
const WZ = -22, WX = pathX(WZ);
{ const bm = mBamboo; for (const s of [-1, 1]) plain(0.07, 0.5, 0.07, bm, WX + s * 1.6, 0.25, WZ); }
const WIRE = mesh(new THREE.CylinderGeometry(0.004, 0.004, 3.2, 4), new THREE.MeshStandardMaterial({ color: "#d8d8d0", metalness: 1, roughness: 0.2, emissive: "#555550" }), WX, 0.16, WZ); WIRE.rotation.z = Math.PI / 2; ZONE.add(WIRE);
const GREN = new THREE.Group(); { GREN.add(mesh(new THREE.SphereGeometry(0.06, 14, 10), M("#3e4a2a", { roughness: 0.6 }))); GREN.children[0].scale.set(1, 1.3, 1); const l = box(0.016, 0.1, 0.02, M("#8a8a80", { metalness: 0.7 })); l.position.set(0.045, 0.06, 0); GREN.add(l);
  const ring = mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 14), M("#c8c8c0", { metalness: 1, roughness: 0.3 }), 0.06, 0.1, 0.02); GREN.add(ring); GREN.userData.ring = ring; GREN.position.set(WX + 1.65, 0.22, WZ + 0.06); ZONE.add(GREN); }
// ---------- Falle 3: Stachelkugel ----------
const MZ = -30, MX = pathX(MZ), MPIV = V(MX + 0.2, 9, MZ);
const MACE = new THREE.Group(); { const bm = M("#5a4428", { roughness: 0.9 }); const b = sph(0.55, bm, 16); MACE.add(b); const sm = M("#c8b070", { roughness: 0.6 }); const r = mulberry32(43);
  for (let i = 0; i < 40; i++) { const d = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const s = cyl(0, 0.04, 0.5, sm, 5); s.position.copy(d.clone().multiplyScalar(0.7)); s.quaternion.setFromUnitVectors(V(0, 1, 0), d); MACE.add(s); }
  MACE.traverse((o) => (o.castShadow = true)); ZONE.add(MACE); }
const ROPE = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5).translate(0, -0.5, 0), M("#8a7a50")); ZONE.add(ROPE);
plain(0.35, 0.35, 8, mTrunk, MX + 0.2, 9.1, MZ, ZONE).rotation.set(0, 0.2, 0);
// ---------- Falle 4: Patrone im Bambusrohr ----------
const CZ = -36, CX = pathX(CZ) + 0.2;
{ const t = cyl(0.03, 0.03, 0.12, mBamboo, 10); t.position.set(CX, 0.0, CZ); ZONE.add(t); const b = cyl(0.008, 0.013, 0.05, M("#d8a040", { metalness: 0.9, roughness: 0.25 }), 10); b.position.set(CX, 0.07, CZ); ZONE.add(b); }
const SPARK = glow("#ffd890", 0.8, 1); ZONE.add(SPARK);
// ---------- Falltür ----------
{ const gm = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }); for (const [w, d, dx, dz] of [[2, 0.6, 0, -0.7], [2, 0.6, 0, 0.7], [0.6, 0.8, -0.7, 0], [0.6, 0.8, 0.7, 0]]) { const p = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), gm, DOOR.x + dx, 0, DOOR.z + dz); p.receiveShadow = true; ZONE.add(p); }
  ZONE.add(mesh(new THREE.BoxGeometry(0.8, 3, 0.8), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, side: THREE.BackSide }), DOOR.x, -1.5, DOOR.z)); }
const LID = new THREE.Group(); { const l = box(0.82, 0.06, 0.82, M("#6a5030", { roughness: 0.9 })); l.position.set(0, 0, 0.41); LID.add(l); const top = mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }), 0, 0.035, 0.41); LID.add(top);
  const r = mulberry32(44); for (let i = 0; i < 6; i++) { const f = mesh(G_FROND, M(GREENS[i]), (r() - 0.5) * 0.6, 0.06, 0.41 + (r() - 0.5) * 0.6); f.scale.set(0.08, 0.02, 0.3); f.rotation.y = r() * 6; LID.add(f); } LID.position.set(DOOR.x, 0.01, DOOR.z - 0.41); ZONE.add(LID); }
const CCSIGN = new THREE.Group(); { const pm = M("#6a4a2a"); for (const s of [-1, 1]) { const p = cyl(0.06, 0.06, 2.2, pm, 8); p.position.set(s * 0.8, 1.1, 0); CCSIGN.add(p); } const sg = signMesh("CU CHI TUNNELS", 2.0, 0.6, "#7a5030", "#ffe8b0", 72, { border: "#4a2a14" }); sg.position.set(0, 1.9, 0.07); CCSIGN.add(sg); CCSIGN.position.set(DOOR.x + 1.8, 0, DOOR.z + 1.2); CCSIGN.rotation.y = -0.5; ZONE.add(CCSIGN); }
// ---------- Lichtung: 10 Helme ----------
const CLR = V(40, 0, 10);
{ const lg = cyl(0.3, 0.3, 7, mTrunk, 12); lg.rotation.z = Math.PI / 2; lg.position.set(CLR.x, 0.3, CLR.z); lg.castShadow = true; ZONE.add(lg); }
const HELMS = Array.from({ length: 10 }, (_, i) => { const h = mesh(new THREE.SphereGeometry(0.26, 20, 10, 0, 6.29, 0, Math.PI / 2), M(i === 6 ? "#5a2a1a" : "#4a5a2c", { roughness: 0.8, emissive: i === 6 ? "#ff2a10" : "#000000", emissiveIntensity: 0 }), CLR.x - 3.1 + i * 0.68, 0.6, CLR.z); h.castShadow = true; ZONE.add(h); return h; });
const RED = glow("#ff3a1a", 1.6, 0); RED.position.set(CLR.x - 3.1 + 6 * 0.68, 0.8, CLR.z); ZONE.add(RED);
const ONE10 = signMesh("1 von 10", 2.0, 0.7, "rgba(0,0,0,0)", "#ffffff", 150, { transparent: true, stroke: "#1a0f10" }); ONE10.position.set(CLR.x, 2.3, CLR.z); ONE10.rotation.y = -0.2; ZONE.add(ONE10);
// =====================================================================
// Tunnel-Diorama (Erdschnitt) bei y = UGY, Front z = 0, x -22…22, Oberfläche y = UGY
// =====================================================================
const DX0 = -22, DX1 = 22, DY0 = -13;
const ROOMS = [
  ["shaftA", -15.4, -14.6, -3.0, 0.02, 0.8], ["l1a", -15.4, -2, -3.0, -2.0, 1.0], ["sleep", -11, -6.8, -3.7, -1.9, 3], ["l1b", -2, 8, -3.0, -2.0, 1.0], ["kitchen", 1, 5.2, -3.9, -1.9, 3],
  ["shaftB", -2.4, -1.6, -6.6, -2.5, 0.8], ["l2", -8, 10, -6.6, -5.6, 1.0], ["hosp", 3, 7.6, -7.3, -5.4, 3], ["shaftC", 8.6, 9.4, -10.6, -5.7, 0.8], ["l3", -18, 12, -10.6, -9.2, 1.0], ["well", -16.4, -12, -11.5, -9.6, 3],
  ...Array.from({ length: 8 }, (_, i) => [`smoke${i}`, 5 + i * 1.8, 5 + i * 1.8 + 2.0, -2.7 + i * 0.32, -2.35 + i * 0.32, 0.6])];
const ROOM = {};
{ const S = 40; // px pro Meter
  const tex = canvasTex((DX1 - DX0) * S, -DY0 * S + 20, (c, w, h) => { const y2p = (y) => -y * S + 20, x2p = (x) => (x - DX0) * S;
    const L = [["#5a3a1e", 0, 0.6], ["#8a4a24", 0.6, 3], ["#a45a30", 3, 6], ["#8e4e2c", 6, 9.5], ["#6e3e24", 9.5, 14]]; for (const [col, a, b] of L) { c.fillStyle = col; c.fillRect(0, y2p(-a), w, (b - a) * S); }
    const r = mulberry32(51); for (let i = 0; i < 9000; i++) { c.fillStyle = ["rgba(0,0,0,.12)", "rgba(255,220,180,.10)", "rgba(60,30,10,.18)"][i % 3]; c.fillRect(r() * w, r() * h, 3, 3); }
    for (let i = 0; i < 90; i++) { c.fillStyle = r() > 0.5 ? "#7a7268" : "#9a8e80"; c.beginPath(); c.ellipse(r() * w, 60 + r() * (h - 60), 5 + r() * 9, 4 + r() * 6, r() * 3, 0, 7); c.fill(); }
    c.strokeStyle = "#3a2a14"; for (let i = 0; i < 40; i++) { c.lineWidth = 1 + r() * 3; c.beginPath(); let x = r() * w, y = 20; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 30; y += 8 + r() * 14; c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = "#3e6a22"; c.fillRect(0, 0, w, 22);
    c.globalCompositeOperation = "destination-out"; for (const [, x0, x1, y0, y1] of ROOMS) { c.beginPath(); c.roundRect(x2p(x0), y2p(y1), (x1 - x0) * S, (y1 - y0) * S, 14); c.fill(); } c.globalCompositeOperation = "source-over"; });
  const front = mesh(new THREE.PlaneGeometry(DX1 - DX0, -DY0 + 0.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide }), 0, UGY + (DY0 + 0.5) / 2, 0); ZONE.add(front); ZONE.add(mesh(new THREE.PlaneGeometry(DX1 - DX0, 30), new THREE.MeshStandardMaterial({ color: "#4a2414", roughness: 1 }), 0, UGY + DY0 - 15, 0)); // Erde unter dem Schnitt, sonst grauer Nebel unten
  const em = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1 }); plain(0.6, -DY0, 6, em, DX0 - 0.3, UGY + DY0 / 2, -3); plain(0.6, -DY0, 6, em, DX1 + 0.3, UGY + DY0 / 2, -3); plain(DX1 - DX0 + 1.2, 0.6, 6, em, 0, UGY + DY0 - 0.3, -3);
  for (const [n, x0, x1, y0, y1, d] of ROOMS) { const b = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, d), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, side: THREE.BackSide, color: n.startsWith("smoke") ? "#6a6060" : "#ffffff" }), (x0 + x1) / 2, UGY + (y0 + y1) / 2, -d / 2 - 0.01); b.receiveShadow = true; ZONE.add(b); ROOM[n] = { x0, x1, y0, y1, d, cx: (x0 + x1) / 2, cy: UGY + (y0 + y1) / 2 }; }
  const top = mesh(new THREE.PlaneGeometry(DX1 - DX0, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }), 0, UGY + 0.02, -4); top.receiveShadow = true; ZONE.add(top); }
// Einrichtung
const UGI = instancer(ZONE);
{ const r = mulberry32(52); for (let i = 0; i < 90; i++) { const x = DX0 + 1 + r() * (DX1 - DX0 - 2), z = -1 - r() * 6.5; if (Math.abs(x + 15) < 0.8 && z > -1.2) continue; const s = 0.6 + r() * 0.7; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r(); UGI.add("fern", G_FROND, mLeaf, V(x + Math.sin(a) * 0.5 * s, UGY + 0.3 * s, z + Math.cos(a) * 0.5 * s), q3(-0.55, a, 0), V(0.15 * s, 0.03, 0.7 * s), GREENS[(i + k) % 7]); } }
  for (let i = 0; i < 26; i++) { const x = DX0 + 1 + r() * (DX1 - DX0 - 2), z = -3 - r() * 4.5; if (Math.abs(x - 19) < 2) continue; UGI.add("trunk", G_TRUNK, mTrunk, V(x, UGY, z), q3(0, r() * 6, 0), V(0.3, 8 + r() * 6, 0.3)); for (let k = 0; k < 3; k++) { const s = 2 + r() * 2; UGI.add("blob", G_BLOB, mLeaf, V(x + (r() - 0.5) * 3, UGY + 8 + r() * 5, z + (r() - 0.5) * 3), q3(r(), r(), r()), V(s, s * 0.6, s), GREENS[(i + k) % 7]); } } }
Object.values(UGI.flush()).forEach((m) => (m.castShadow = true));
const wood = M("#7a5434", { roughness: 0.85 }), cloth = M("#3e4a2a", { roughness: 1 });
{ const R = ROOM.sleep; for (let k = 0; k < 2; k++) { const h = mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.2, 12, 1, true, 0, Math.PI), M("#5a6a3a", { roughness: 1, side: THREE.DoubleSide }), R.cx, R.cy - 0.1 + k * 0.7 - 0.3, -1.2 - k * 1.0); h.rotation.set(0, 0, Math.PI / 2); h.rotation.x = Math.PI; ZONE.add(h); }
  const R2 = ROOM.kitchen; plain(1.4, 0.6, 1.0, M("#6a4a3a", { roughness: 1 }), R2.cx, R2.cy - 0.7, -1.6); const pot = cyl(0.3, 0.24, 0.3, M("#2a2a2a", { metalness: 0.5 }), 16); pot.position.set(R2.cx, R2.cy - 0.25, -1.6); ZONE.add(pot);
  const R3 = ROOM.hosp; plain(1.9, 0.12, 0.8, cloth, R3.cx - 0.6, R3.cy - 0.5, -1.4); for (const [dx, dz] of [[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]]) plain(0.06, 0.4, 0.06, wood, R3.cx - 0.6 + dx, R3.cy - 0.75, -1.4 + dz);
  for (let k = 0; k < 3; k++) plain(0.5, 0.4, 0.4, wood, R3.cx + 1.4, R3.cy - 0.75 + k * 0.42, -2.2); plain(0.3, 0.3, 0.02, M("#f4f2ee"), R3.cx + 1.4, R3.cy + 0.5, -2.44);
  const R4 = ROOM.well; const w = cyl(0.6, 0.6, 0.5, M("#6a6460", { roughness: 1 }), 18); w.position.set(R4.cx, R4.cy - 0.7, -1.5); ZONE.add(w); const wa = cyl(0.52, 0.52, 0.02, new THREE.MeshStandardMaterial({ color: "#2a4a5a", roughness: 0.1, metalness: 0.3 }), 18); wa.position.set(R4.cx, R4.cy - 0.48, -1.5); ZONE.add(wa); }
const FIRE = glow("#ff8a30", 1.4, 1); FIRE.position.set(ROOM.kitchen.cx, ROOM.kitchen.cy - 0.35, -1.6); ZONE.add(FIRE);
const LAMPS = [[ROOM.sleep, 0.7], [ROOM.kitchen, 0.7], [ROOM.hosp, 0.7], [ROOM.well, 0.6], [ROOM.l2, 0.3], [ROOM.l1a, 0.3]].map(([R, dy], i) => { const g = glow("#ffb050", 0.5, 0.9); g.position.set(R.cx + (i > 3 ? -3 : 0), R.cy + dy - 0.2, -0.6); ZONE.add(g); return g; });
const ugL = [ROOM.sleep, ROOM.kitchen, ROOM.hosp, ROOM.l3].map((R) => { const l = new THREE.PointLight("#ffb060", 0, 9, 1.4); l.position.set(R.cx, R.cy + 0.3, -0.8); ZONE.add(l); return l; });
const USMOKE = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#cfcac0", transparent: true, opacity: 0.4, depthWrite: false })); ZONE.add(s); USMOKE.push(s); }
const SIGN200 = signMesh("über 200 km", 5, 1.3, "rgba(0,0,0,0)", "#ffe14a", 84, { transparent: true, stroke: "#1a0f10", glow: 0.6 }); SIGN200.position.set(-4, UGY + 1.2, 0.3); ZONE.add(SIGN200);
const LVL = [1, 2, 3].map((n, i) => { const s = signMesh(`Ebene ${n}`, 3.2, 0.9, "rgba(0,0,0,0)", "#ffffff", 120, { transparent: true, stroke: "#1a0f10", glow: 0.5 }); s.position.set(DX0 + 2.6, UGY + [-2.5, -6.1, -10.15][i] + 0.1, 0.25); ZONE.add(s); return s; });
const LID2 = box(0.9, 0.08, 0.9, M("#6a5030")); LID2.position.set(-15, UGY + 0.05, -0.45); ZONE.add(LID2);
// Tiere im Tunnel L3
const SNAKE = new THREE.Group(); { const sm = M("#5a6a2a", { roughness: 0.5 }); for (let i = 0; i < 26; i++) { const s = sph(0.07 - i * 0.0015, sm, 10); SNAKE.add(s); } const hd = sph(0.08, M("#4a5a22"), 12); hd.scale.set(1.2, 0.7, 1); SNAKE.add(hd); ZONE.add(SNAKE); }
const SCORP = Array.from({ length: 3 }, () => { const g = new THREE.Group(); const m = M("#1a1410", { roughness: 0.4 }); const b = sph(0.05, m, 10); b.scale.set(1, 0.5, 1.6); g.add(b); for (let k = 0; k < 5; k++) { const s = sph(0.022, m, 8); s.position.set(0, 0.02 + Math.sin(k / 4 * 2.4) * 0.09, -0.07 - Math.cos(k / 4 * 2.4) * 0.07 + 0.0); g.add(s); }
  for (const s of [-1, 1]) { const c = sph(0.025, m, 8); c.scale.set(1.4, 0.6, 1); c.position.set(s * 0.06, 0, 0.1); g.add(c); for (let k = 0; k < 3; k++) { const l = box(0.08, 0.008, 0.01, m); l.position.set(s * 0.06, -0.01, -0.02 + k * 0.035); l.rotation.z = s * 0.4; g.add(l); } } ZONE.add(g); return g; });
// =====================================================================
// Video 120 „Die Fallen im Vietnamkrieg“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [PL, SARGE, G2, G3, BIG, RAT, ...VC, TOUR];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
function walkTo(c, a, b, t0, t1, t, sp = 7) { const u = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, u); const d = b.clone().sub(a); at(c, p.x, p.y, p.z, Math.atan2(d.x, d.z)); if (u > 0 && u < 1) walkPose(c, t * sp + c.o.seed, 0.9, 0.9); return u; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const P3 = (z, dx = 0, y = 0) => V(pathX(z) + dx, y, z);
const UG = (t) => IN(T.s2 + 0.001, T.s3, t) && t >= T.unter || IN(T.s10, T.s12, t) || IN(T.s13, T.s15, t);
const rifle = (c) => { c.arms[0].rotation.set(-1.1, 0, 0.45); c.arms[1].rotation.set(-0.9, 0, -0.25); };
const crawl = (c, t) => { c.root.rotation.x = 1.42; c.arms.forEach((a, i) => a.rotation.set(-2.9 + Math.sin(t * 6 + i * 3.1) * 0.35, 0, i ? -0.15 : 0.15)); c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 6 + i * 3.1) * 0.3)); c.neck.rotation.x = -0.9; };
// Trupp: läuft den Pfad entlang (−z), Abstand 2,6 m
function squad(t, z0, sp = 0.9, list = [SARGE, PL, G2, G3]) { list.forEach((c, i) => { const z = z0 - sp * t + i * 2.6, a = P3(z + 0.4, (i % 2 ? 0.25 : -0.25)), b = P3(z, (i % 2 ? 0.25 : -0.25)); at(c, b.x, 0, b.z, Math.atan2(b.x - a.x, b.z - a.z)); walkPose(c, t * 5.5 + i, 0.7, 0.5); rifle(c); c.expr = "squint"; c.neck.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.5; }); }
const EXPL = new THREE.Group(); { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffb040", transparent: true, toneMapped: false })); EXPL.add(f); EXPL.userData.fire = f;
  EXPL.userData.smoke = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshStandardMaterial({ color: "#5a5248", roughness: 1, transparent: true })); EXPL.add(m); return m; });
  EXPL.userData.dirt = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 1 })); EXPL.add(m); return m; }); EXPL.visible = false; ZONE.add(EXPL); }
const BAND = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 14), new THREE.MeshStandardMaterial({ color: "#f2efe6", roughness: 0.9 })); BAND.position.set(0, -0.62, 0); G3.legs[0].add(BAND);
const thrown = (c, k, dir = 1) => { c.root.rotation.x = -1.45 * k * dir; c.root.position.y += 0.22 * k; c.arms.forEach((a, i) => a.rotation.set(-2.4 * k, 0, (i ? -0.9 : 0.9) * k)); c.legs.forEach((l, i) => (l.rotation.x = (i ? 0.3 : -0.4) * k)); c.expr = "fear"; c.closed = 0.5 * k; };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); EXPL.visible = false; BAND.visible = IN(T.s6, T.s7, t); FLASH.visible = PISTOL.visible = false; spot.intensity = 0; flashP.intensity = 0;
  // 0–3) Trupp im Dschungel
  if (t < T.s4) { squad(t, 9.5); if (t < T.s1) { const p = SARGE; p.arms[1].rotation.set(-1.55 + (t > T.pic ? Math.sin(t * 8) * 0.12 : 0), 0, -0.1); p.expr = t > T.pic ? "angry" : "squint"; p.neck.rotation.y = 0; if (t > T.sergeant) { p.talk = 0.2 + Math.abs(Math.sin(t * 13)) * 0.3; p.root.rotation.y += Math.PI * smooth(T.sergeant, T.sergeant + 0.4, t); } } }
  if (IN(T.s2, T.s3, t) && t >= T.unter) { const R = ROOM.l1a; const v = at(VC[1], R.cx + 2, UGY + R.y0, -0.5, 0.6); v.legs.forEach((l) => (l.rotation.x = -1.4)); v.root.position.y += 0.0; v.neck.rotation.x = -0.6; v.expr = "squint"; v.arms[1].rotation.set(-2.8, 0, -0.2);
    walkTo(G3, V(R.cx - 3, UGY, -0.8), V(R.cx + 6, UGY, -0.8), T.unter, T.s3 + 2, t, 5.5); rifle(G3); }
  // 4) Punji-Grube
  if (IN(T.s4, T.s5, t)) { const u = walkTo(PL, P3(PIT.z + 4.5, 0.6), P3(PIT.z + 1.15, 0.6), T.s4, T.boden, t, 6); rifle(PL); PL.expr = "squint"; if (t > T.boden) { const k = smooth(T.boden, T.boden + 0.3, t); PL.expr = "shock"; PL.root.rotation.x = -0.25 * k; PL.legs[1].rotation.x = -1.1 * k; PL.arms.forEach((a, i) => a.rotation.set(-2.2 * k, 0, (i ? -0.6 : 0.6) * k)); PL.root.position.z += 0.25 * k; }
    if (t > T.stuerzt) { const kf = smooth(T.stuerzt, T.stuerzt + 0.35, t); PL.root.position.lerp(V(PIT.x, PL.root.position.y, PIT.z), kf); PL.root.position.y = -0.8 * kf * kf; PL.root.rotation.x = 0; PL.legs.forEach((l) => (l.rotation.x = 0)); PL.arms.forEach((a, i) => a.rotation.set(-2.9 + Math.sin(t * 9 + i) * 0.15, 0, (i ? -0.4 : 0.4))); PL.expr = t > T.stiefel ? "fear" : "shock"; PL.neck.rotation.x = -0.35; if (t > T.stiefel) PL.root.position.y += Math.sin(t * 30) * 0.008; }
    const g = at(G2, P3(PIT.z + 6.2).x + 1.1, 0, PIT.z + 6.2, Math.PI); rifle(g); g.expr = t > T.boden ? "shock" : "squint"; }
  // 6) Verletzter wird getragen
  if (IN(T.s6, T.s7, t)) { const z0 = -2 - (t - T.s6) * 0.7; const c0 = P3(z0); [[SARGE, -0.95], [G2, 0.95]].forEach(([c, dx], i) => { at(c, c0.x + dx, 0, z0, Math.PI); walkPose(c, t * 5 + i * 3, 0.5, 0.2); c.arms[i ? 0 : 1].rotation.set(-2.5, 0, i ? 0.35 : -0.35); c.arms[i ? 1 : 0].rotation.set(-0.8, 0, 0); c.expr = "fear"; });
    const w = at(G3, c0.x, 0.2, z0 + 0.45, Math.PI); w.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? 1.4 : -1.4)); w.legs[0].rotation.x = 0.5; w.legs[1].rotation.x = -0.2; w.neck.rotation.x = 0.4; w.expr = "fear"; w.closed = 0.6; }
  // 7) Stolperdraht
  if (IN(T.s7, T.s8, t)) { walkTo(G2, P3(WZ + 4.5, 0.2), P3(WZ + 0.35, 0.2), T.s7, T.beruehrt + 0.15, t, 6); rifle(G2); G2.expr = t > T.beruehrt + 0.2 ? "shock" : "squint";
    walkTo(PL, P3(WZ + 7.2, -0.2), P3(WZ + 3.1, -0.2), T.s7, T.beruehrt + 0.15, t, 6); rifle(PL); PL.expr = t > T.beruehrt + 0.2 ? "fear" : "squint"; if (t > T.beruehrt + 0.3 && t < T.boom) { PL.arms.forEach((a, i) => a.rotation.set(-2.2, 0, i ? -0.5 : 0.5)); }
    if (t > T.boom) { const k = smooth(T.boom, T.boom + 0.35, t); G2.root.position.add(V(-0.6, 0, 1.6).multiplyScalar(k)); thrown(G2, k); PL.root.position.z += 0.7 * k; thrown(PL, k * 0.8); PL.closed = 0;
      const e = t - T.boom, g = GREN.position; EXPL.visible = true; EXPL.position.copy(g); const F = EXPL.userData.fire; F.scale.setScalar(0.2 + 2.6 * ease.out(clamp(e / 0.35))); F.material.opacity = 1 - clamp(e / 0.5);
      EXPL.userData.smoke.forEach((m, i) => { const a = i * 0.7; m.position.set(Math.cos(a) * e * 1.1, 0.3 + e * (0.9 + (i % 3) * 0.3), Math.sin(a) * e * 1.1); m.scale.setScalar(0.4 + e * 1.4); m.material.opacity = 0.85 * (1 - clamp(e / 3.5)); });
      EXPL.userData.dirt.forEach((m, i) => { const a = i * 2.39, v = 2.5 + (i % 4); m.position.set(Math.cos(a) * v * 0.35 * e, Math.max(-0.2, v * e - 4.9 * e * e), Math.sin(a) * v * 0.35 * e); m.rotation.set(e * 9 + i, e * 7, 0); }); } }
  // 8) Stachelkugel
  if (IN(T.s8, T.s9, t)) { const p = walkTo(PL, P3(MZ + 4.5), P3(MZ + 0.1), T.s8, T.kugel, t, 6); rifle(PL); const hit = T.kugel + 0.71; if (t > hit) { const k = smooth(hit, hit + 0.3, t); PL.root.position.x += 1.6 * k; thrown(PL, k); PL.root.rotation.z = -0.4 * k; } else if (t > T.kugel) { const k = smooth(T.kugel, T.kugel + 0.4, t); PL.expr = "shock"; PL.root.position.y -= 0.55 * k; PL.legs.forEach((l) => (l.rotation.x = -1.2 * k)); PL.arms.forEach((a, i) => a.rotation.set(-2.6 * k, 0, (i ? -0.5 : 0.5) * k)); PL.neck.rotation.x = -0.5 * k; } }
  // 9) Patronenfalle – nur der Stiefel
  if (IN(T.s9, T.s10, t)) { const k = smooth(T.drauftritt - 0.5, T.drauftritt, t); const p = at(PL, CX + 0.05, 0, CZ + lerp(1.4, 0.18, k), Math.PI); walkPose(p, t * 5, 0.8 * (1 - k), 0.3); p.legs[0].rotation.x = lerp(-0.6, 0, k); rifle(p); if (t > T.feuert) { const k2 = smooth(T.feuert, T.feuert + 0.2, t); p.legs[0].rotation.x = -1.4 * k2; p.arms[0].rotation.set(-0.6 * k2, 0, 0.2); p.arms[1].rotation.set(-0.5, 0, -0.2); p.root.rotation.x = 0.35 * k2; p.root.position.y += Math.abs(Math.sin(t * 9)) * 0.14 * k2; p.expr = "fear"; p.talk = 0.6 * k2; } }
  // 11) Diorama bewohnt
  if (IN(T.s10, T.s12, t)) { const Rs = ROOM.sleep, Rk = ROOM.kitchen, Rh = ROOM.hosp;
    const a = at(VC[1], Rs.cx + 1.2, Rs.cy - 0.55, -1.2, 0); a.neck.scale.setScalar(1); a.root.rotation.z = Math.PI / 2; a.root.rotation.x = 0; a.closed = 1; a.root.position.y += Math.sin(t * 1.2) * 0.03;
    const b = at(VC[0], Rk.cx - 1.2, UGY + Rk.y0, -1.3, 0.9); b.arms[1].rotation.set(-1.2 + Math.sin(t * 5) * 0.3, 0, -0.3); b.neck.rotation.x = 0.4;
    const c = at(VC[2], Rh.cx + 1.3, Rh.cy - 0.1, -1.4, 0); c.root.rotation.z = Math.PI / 2; c.closed = 0.7; c.neck.scale.setScalar(1); c.expr = "fear";
    const r = walkTo(RAT, V(ROOM.l2.x0 + 1, UGY + ROOM.l2.y0, -0.5), V(ROOM.l2.x0 + 5, UGY + ROOM.l2.y0, -0.5), T.s10, T.s12, t, 4); if (t > T.s10) { RAT.root.position.y += 0.12; RAT.root.rotation.y = Math.PI / 2; crawl(RAT, t); } }
  // 12) Falltür
  if (IN(T.s12, T.s13, t)) { const k = smooth(T.s12 + 0.2, T.falltueren + 0.3, t); const v = at(VC[0], DOOR.x, -2.0 * k, DOOR.z, 0.4); v.arms[1].rotation.set(-2.9, 0, -0.1); v.expr = "squint";
    if (t > T.eng - 0.6) { const b = walkTo(BIG, V(DOOR.x - 3.5, 0, DOOR.z - 2.5), V(DOOR.x - 1.0, 0, DOOR.z - 0.9), T.eng - 0.6, T.amerikaner, t, 6); rifle(BIG); BIG.expr = t > T.amerikaner ? "shock" : "squint"; if (t > T.amerikaner) { BIG.neck.rotation.x = 0.6; BIG.arms.forEach((a, i) => a.rotation.set(-0.4, 0, i ? -0.9 : 0.9)); } } }
  // 13–14) Tunnelratte in Ebene 3
  if (IN(T.s13, T.s15, t)) { const R = ROOM.l3, x = lerp(-9.5, -5.6, smooth(T.s13, T.skorpione, t)); const r = at(RAT, x, UGY + R.y0 + 0.12, -0.5, Math.PI / 2); crawl(RAT, t < T.schlangen ? t : T.schlangen); r.expr = t > T.schlangen ? "fear" : "squint";
    if (t > T.schlangen) { r.arms[1].rotation.set(-2.2, 0, -0.1); r.neck.rotation.x = -1.0; }
    FLASH.visible = true; const h = handW(r, 1); FLASH.position.copy(h); FLASH.rotation.set(0, Math.PI / 2, 0); spot.intensity = 30; flashP.intensity = 0.7; flashP.position.set(h.x + 0.35, UGY + R.y0 + 0.5, -0.5); spot.position.set(h.x, UGY + R.y0 + 0.45, -0.5); spot.target.position.set(h.x + 4, h.y - 0.1, h.z); PISTOL.visible = true; PISTOL.position.copy(handW(r, 0)); PISTOL.rotation.set(0, Math.PI / 2, 0); }
  // 16) Kommentarfrage: du am offenen Eingang
  if (IN(T.s16, T.s17, t)) { const p = at(PL, DOOR.x + 0.2, 0, DOOR.z + 1.4, 0.15); rifle(p); p.expr = "squint"; p.neck.rotation.x = -0.1; }
  // 17) Heute: Touristin kriecht hinein
  if (IN(T.s17, T.ende + 1, t) && t < T.s18) { const k = smooth(T.tourist, T.tourist + 2.4, t); const v = at(TOUR, DOOR.x, -1.6 * k, DOOR.z + 0.1, Math.PI); v.arms.forEach((a, i) => a.rotation.set(-2.7, 0, i ? -0.2 : 0.2)); v.expr = "laugh"; }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  MIST.forEach((s, i) => { const u = s.userData; s.position.set(u.x + Math.sin(t * 0.12 + u.ph) * 3, u.y + Math.sin(t * 0.3 + u.ph) * 0.3, u.z + Math.cos(t * 0.1 + u.ph) * 2); s.scale.setScalar(u.s); });
  BUGS.forEach((g) => { const u = g.userData; g.position.set(u.x + Math.sin(t * 1.3 + u.ph) * 1.2, u.y + Math.sin(t * 2.1 + u.ph) * 0.4, u.z + Math.cos(t * 1.1 + u.ph) * 1.2); });
  RAYS.forEach((r, i) => (r.material.opacity = 0.06 + Math.sin(t * 0.5 + i) * 0.015));
  // Grube: Laubdecke fällt
  const kc = t < T.s1 ? smooth(0.15, 0.7, t) : smooth(T.boden, T.boden + 0.55, t); COVER.visible = t < 1.2 || IN(T.s1, T.boden + 0.9, t) || t > T.s15; if (t <= T.s15) { COVER.position.y = 0.01 - 1.9 * kc * kc; COVER.rotation.set(0.5 * kc, 0, 0.35 * kc); } else { COVER.position.y = 0.01; COVER.rotation.set(0, 0, 0); }
  FLIES.forEach((f, i) => f.position.set(PIT.x + Math.sin(t * (3 + i) + i) * 0.5, -1.0 + Math.sin(t * (4 + i * 0.7)) * 0.35, PIT.z + Math.cos(t * (2.5 + i) + i * 2) * 0.5));
  // Granate: Stift raus
  const kr = smooth(T.beruehrt + 0.1, T.beruehrt + 0.4, t); GREN.userData.ring.position.set(0.06 - 0.25 * kr, 0.1 - 0.06 * kr, 0.02 + 0.1 * kr); WIRE.position.z = WZ - 0.12 * smooth(T.beruehrt, T.beruehrt + 0.2, t);
  // Stachelkugel: hängt oben, schwingt ab T.kugel
  const ks = t - T.kugel, th = ks < 0 ? -1.05 : -1.05 * Math.cos(Math.min(ks, 6) * 2.2) * Math.exp(-ks * 0.25); const L = 7.6;
  MACE.position.set(MPIV.x + Math.sin(th) * L, MPIV.y - Math.cos(th) * L, MPIV.z); MACE.rotation.set(0, t * 0.6, th); ROPE.position.copy(MPIV); ROPE.scale.set(1, L - 0.55, 1); ROPE.rotation.set(0, 0, th);
  SPARK.visible = IN(T.feuert, T.feuert + 0.35, t); SPARK.position.set(CX, 0.12, CZ); SPARK.scale.setScalar(0.4 + 2.4 * (1 - (t - T.feuert) / 0.35));
  // Falltür: offen bis VC unten
  const kl = smooth(T.falltueren - 0.1, T.falltueren + 0.5, t); LID.rotation.x = (t < T.s12 ? 0 : -1.9 * (1 - kl)) + (IN(T.s16, T.s18, t) ? -1.9 : 0);
  // Diorama
  const fl = 0.85 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.05; FIRE.material.opacity = fl; LAMPS.forEach((g, i) => (g.material.opacity = 0.75 + Math.sin(t * 7 + i * 2) * 0.12));
  USMOKE.forEach((s, i) => { const u = ((t * 0.18 + i / USMOKE.length) % 1); const n = 8, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; const R = ROOM[`smoke${k}`], R2 = ROOM[`smoke${Math.min(n - 1, k + 1)}`];
    const x = lerp(R.cx, R2.cx, f), y = lerp(R.cy, R2.cy, f); if (u > 0.94) { s.position.set(ROOM.smoke7.x1 + (u - 0.94) * 12, UGY + 0.4 + (u - 0.94) * 14, -0.3); s.material.opacity = 0.35 * (1 - (u - 0.94) / 0.06); s.scale.setScalar(0.6 + (u - 0.94) * 20); } else { s.position.set(x, y, -0.3); s.material.opacity = 0.32; s.scale.setScalar(0.45); } });
  SIGN200.visible = t > T.km && t < T.s12; LVL.forEach((s, i) => (s.visible = t > T.ebenen + i * 0.2 && t < T.s12)); LID2.rotation.z = 0;
  // Schlange + Skorpione
  SNAKE.children.forEach((s, i) => { const x = -3.2 + i * 0.07, w = Math.sin(t * 4 - i * 0.5) * 0.08; s.position.set(x + (t > T.schlangen ? 0.15 * Math.sin(t * 2) : 0), UGY + ROOM.l3.y0 + 0.07, -0.5 + w); }); SNAKE.children[SNAKE.children.length - 1].position.x = -3.28 + (t > T.schlangen ? 0.15 * Math.sin(t * 2) : 0);
  SCORP.forEach((g, i) => { g.position.set(-3.6 + i * 0.3, UGY + ROOM.l3.y0 + 0.25 + i * 0.2, -0.98); g.rotation.set(Math.PI / 2, 0, 1.2 + i + Math.sin(t * 3 + i) * 0.2); });
  // Lichtung
  const k10 = smooth(T.zehnte, T.zehnte + 0.6, t); HELMS[6].material.emissiveIntensity = 1.6 * k10; RED.material.opacity = k10 * (0.8 + Math.sin(t * 5) * 0.15); ONE10.visible = t > T.zehnte;
  CCSIGN.visible = t > T.s17;
}
// =====================================================================
// Shots
const TUL = new THREE.PointLight("#ffc890", 0, 7, 1.4); ZONE.add(TUL);
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const SQ = (t, i = 1) => [SARGE, PL, G2, G3][i].root.position.clone();
// 0) Drohne übers Blätterdach → Sturz auf den Trupp
shot(0, T.s1, (lt, t, d) => { if (t < T.jahr) { camSpline(t, T.jahr, [V(PIT.x + 0.2, 1.9, PIT.z + 0.4), V(PIT.x + 0.1, 0.9, PIT.z + 0.15), V(PIT.x, 0.25, PIT.z)], [V(PIT.x, -1.9, PIT.z - 0.05)], ease.in, 72, 44); shakeCam(t, 0.012 + 0.03 * smooth(T.jahr - 0.8, T.jahr, t)); camera.rotateZ(Math.sin(t * 2.4) * 0.12); return; }
  const p = SQ(t, 1); camSpline(t - T.jahr, T.s1 - T.jahr, [P3(p.z + 26, 0.8, 4.2), P3(p.z + 11, 1.2, 4.2), V(p.x + 3.8, 3.4, p.z + 5.0)], [P3(p.z + 14, 0, 1.6), P3(p.z, 0, 1.6), V(p.x - 0.2, 1.2, p.z - 2)], ease.out, 58, 48); }, { sun: [0, 0, 2], r: 24 });
// 1) Bodenkamera zwischen Farnen
shot(T.s1, T.s2, (lt, t, d) => { const h = headW(PL); if (t < T.tausende) { camSpline(lt, T.tausende - T.s1, [h.clone().add(V(-4.2, -0.2, -2.2)), h.clone().add(V(-3.5, -0.2, -1.8))], [h.clone().add(V(0, -0.5, 0))], ease.out, 48, 46); hand(t, 0.01); return; }
  const u = smooth(T.tausende, T.s2, t), a = -2.0 + u * 1.0; camera.position.set(h.x + Math.sin(a) * 4.3, h.y + 0.4, h.z - Math.cos(a) * 4.3); camera.lookAt(h.x, h.y - 0.5, h.z); camera.fov = 52; camera.updateProjectionMatrix(); }, { sun: [0, 0, 2], fill: 1.5, r: 14 });
// 2) „Weil sie unter dir sind“ – Stiefel, dann Erdschnitt
shot(T.s2, T.s3, (lt, t, d) => { if (t < T.unter) { const p = PL.root.position; camSpline(t - T.s2, T.unter - T.s2, [V(p.x + 2.8, 2.8, p.z + 3.8), V(p.x + 2.1, 2.2, p.z + 2.9)], [V(p.x, 0.8, p.z - 0.3)], ease.out, 50, 44); }
  else { const R = ROOM.l1a; camSpline(t - T.unter, T.s3 - T.unter, [V(R.cx + 3.5, UGY - 0.6, 9.0), V(R.cx + 2.6, UGY - 1.2, 6.8)], [V(R.cx + 2.0, UGY - 1.4, -0.5), V(R.cx + 2.0, UGY - 1.8, -0.5)], ease.sine, 50, 46); } }, { sun: [0, 0, 0], fill: 2, r: 14 });
// 3) Frage: hohe Schräge über den Pfad
shot(T.s3, T.s4, (lt, t, d) => { const p = SQ(t, 0); camSpline(lt, d, [P3(p.z - 10, 0, 6.5), P3(p.z - 8.5, 0, 5.5)], [V(p.x, 1, p.z + 2)], ease.sine, 46, 44); }, { sun: [0, 0, -2], r: 20 });
// 4) Grube: hinter den Stiefeln, dann aus der Grube nach oben
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.boden) camSpline(t - T.s4, T.boden - T.s4, [P3(PIT.z + 7.5, -1.0, 1.1), P3(PIT.z + 4.8, -0.8, 0.8)], [PL.root.position.clone().add(V(0, 0.7, -1.2))], ease.out, 58, 46);
  else if (t < T.punji) { camSpline(t - T.boden, T.punji - T.boden, [V(PIT.x + 1.2, 2.6, PIT.z - 4.4), V(PIT.x + 0.8, 2.2, PIT.z - 3.8)], [V(PIT.x, 0.0, PIT.z)], ease.out, 52, 50); shakeCam(t, 0.01 * Math.exp(-(t - T.boden) * 3)); }
  else camSpline(t - T.punji, T.s5 - T.punji, [V(PIT.x + 2.8, 3.0, PIT.z - 2.8), V(PIT.x + 2.4, 2.8, PIT.z - 2.4)], [V(PIT.x, -0.1, PIT.z)], ease.sine, 50, 48); }, { sun: [PIT.x, 0, PIT.z], fill: 1.5, r: 8 });
// 5) Makro auf die Spitzen
shot(T.s5, T.s6, (lt, t, d) => { const a = 0.4 + ease.io(clamp(lt / d)) * 2.4, r = lerp(0.6, 0.4, lt / d); camera.position.set(PIT.x + Math.sin(a) * r, lerp(1.3, 0.45, ease.io(clamp(lt / d))), PIT.z + Math.cos(a) * r); camera.lookAt(PIT.x, -1.5, PIT.z); camera.fov = lerp(52, 40, lt / d); camera.updateProjectionMatrix(); }, { sun: [PIT.x, 0, PIT.z], fill: 2.2, r: 6 });
// 6) Getragen – Kamera fährt rückwärts vor ihnen
shot(T.s6, T.s7, (lt, t, d) => { const h = headW(G3); camSpline(lt, d, [h.clone().add(V(2.4, 1.0, -6.2)), h.clone().add(V(-1.2, 0.6, -4.9))], [h.clone().add(V(0, -0.5, 0))], ease.io, 50, 44); hand(t, 0.012); }, { sun: [0, 0, -4], fill: 1.4, r: 10 });
// 7) Draht entlang zur Granate
shot(T.s7, T.s8, (lt, t, d) => { if (t < T.kumpel) camSpline(lt, T.kumpel - T.s7, [V(WX - 0.9, 0.26, WZ - 1.3), V(WX + 0.1, 0.24, WZ - 1.15), V(WX + 0.85, 0.3, WZ - 1.0)], [V(WX - 0.6, 0.16, WZ), V(WX + 1.0, 0.17, WZ), V(WX + 1.65, 0.22, WZ + 0.06)], ease.sine, 44, 36); else camSpline(t - T.kumpel, T.s8 - T.kumpel, [V(WX - 5.2, 2.4, WZ + 5.2), V(WX - 6.2, 3.0, WZ + 6.4)], [V(WX + 0.4, 0.8, WZ + 1.6)], ease.out, 50, 54); }, { sun: [WX, 0, WZ], fill: 1.2, r: 6 });
// 8) Froschperspektive: Kugel schwingt herab
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [P3(MZ - 3.5, 1.8, 0.45), P3(MZ - 3.0, 1.6, 0.5)], [V(MX, 6.5, MZ + 0.5), V(MX, 2.4, MZ + 1)], ease.sine, 62, 58); camera.lookAt(MACE.position.clone().lerp(V(MX, 2.2, MZ), 0.35)); }, { sun: [MX, 0, MZ], fill: 1.2, r: 14 });
// 9) Makro Patrone
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [V(CX + 2.8, 2.2, CZ - 4.0), V(CX + 2.4, 1.9, CZ - 3.5)], [V(CX, 1.0, CZ)], ease.out, 50, 42); if (t > T.feuert) shakeCam(t, 0.02 * Math.exp(-(t - T.feuert) * 5)); }, { sun: [CX, 0, CZ], fill: 1.5, r: 5 });
// 10) Erdschnitt: Rückfahrt über das ganze Diorama
shot(T.s10, T.s11, (lt, t, d) => camSpline(lt, d, [V(-14, UGY + 1.0, 4), V(-6, UGY - 2, 18), V(0, UGY - 4.5, 30)], [V(-15, UGY - 2, 0), V(-6, UGY - 4, 0), V(0, UGY - 5.5, 0)], ease.io, 44, 46), { sun: [0, UGY, 0], r: 30 });
// 11) Fahrt durch die Räume → Rauch tritt weit weg aus
shot(T.s11, T.s12, (lt, t, d) => { const k = (t < T.lazarett ? 0 : t < T.kuechen ? 1 : t < T.rauch ? 2 : 3); const X = [ROOM.sleep.cx, ROOM.hosp.cx, ROOM.kitchen.cx, 14][k], Y = [ROOM.sleep.cy, ROOM.hosp.cy, ROOM.kitchen.cy, UGY - 1.2][k];
  const s0 = [T.s11, T.lazarett, T.kuechen, T.rauch][k], s1 = [T.lazarett, T.kuechen, T.rauch, T.s12][k]; camSpline(t - s0, s1 - s0, [V(X - 1.2, Y + 0.8, k === 3 ? 12 : 5.2), V(X + 0.6, Y + 0.5, k === 3 ? 10 : 4.2)], [V(X, Y - 0.2, -1.2), V(X + 1, Y - 0.1, -1.2)], ease.sine, 44, 40); }, { sun: [4, UGY, 0], fill: 1.5, r: 16 });
// 12) Falltür
shot(T.s12, T.s13, (lt, t, d) => camSpline(lt, d, [V(DOOR.x + 4.6, 3.4, DOOR.z + 4.4), V(DOOR.x + 4.0, 3.6, DOOR.z + 5.0)], [V(DOOR.x, 0.2, DOOR.z), V(DOOR.x - 0.4, 1.2, DOOR.z + 0.3)], ease.sine, 56, 54), { sun: [DOOR.x, 0, DOOR.z], fill: 1.2, r: 8 });
// 13) Tunnelratte kriecht auf uns zu
shot(T.s13, T.s14, (lt, t, d) => { const R = ROOM.l3, p = RAT.root.position; camSpline(lt, d, [V(p.x + 1.9, UGY + R.y0 + 0.6, 6.6), V(p.x + 1.2, UGY + R.y0 + 0.55, 5.9)], [V(p.x + 0.8, UGY + R.y0 + 0.4, -0.5)], ease.out, 42, 40); hand(t, 0.006); TUL.position.set(p.x, UGY + R.y0 + 0.7, 0.6); TUL.intensity = 5; }, { sun: [0, UGY, 0], fill: 2.2, r: 10 });
// 14) Über die Schulter: Lichtkegel erfasst Schlange + Skorpione
shot(T.s14, T.s15, (lt, t, d) => { const R = ROOM.l3, p = RAT.root.position; camSpline(lt, d, [V(-4.2, UGY + R.y0 + 0.6, 6.6), V(-4.9, UGY + R.y0 + 0.55, 5.9)], [V(-4.9, UGY + R.y0 + 0.4, -0.5)], ease.sine, 42, 40); hand(t, 0.008); TUL.position.set(-4.4, UGY + R.y0 + 0.7, 0.6); TUL.intensity = 5; }, { sun: [0, UGY, 0], fill: 1.6, r: 10 });
// 15) Lichtung im Abendlicht: 10 Helme
shot(T.s15, T.s16, (lt, t, d) => camSpline(lt, d, [V(CLR.x - 2.6, 1.6, CLR.z + 7.8), V(CLR.x - 1.2, 1.7, CLR.z + 6.8)], [V(CLR.x, 1.3, CLR.z), V(CLR.x + 0.6, 1.5, CLR.z)], ease.sine, 46, 42), { sun: [CLR.x, 0, CLR.z], fill: 1, r: 10 });
// 16) Kommentarfrage: Push-in auf dich am Eingang
shot(T.s16, T.s17, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.0, 0.0, 5.2)), h.clone().add(V(0.6, -0.05, 4.2))], [h.clone().add(V(0, -0.5, 0))], ease.out, 46, 44); }, { sun: [DOOR.x, 0, DOOR.z], fill: 2, r: 8 });
// 17) Heute: Touristin, Schild, dann runter auf den Pfad (Loop)
shot(T.s17, T.s18, (lt, t, d) => { if (t < T.pass) camSpline(t - T.s17, T.pass - T.s17, [V(DOOR.x + 1.5, 3.4, DOOR.z + 3.8), V(DOOR.x + 1.0, 2.5, DOOR.z + 2.7)], [V(DOOR.x - 0.1, 0.8, DOOR.z + 0.2)], ease.sine, 52, 50);
  else camSpline(t - T.pass, T.s18 - T.pass, [P3(PIT.z + 4, 0.4, 1.4), P3(PIT.z + 2.4, 0.3, 0.9)], [P3(PIT.z, 0, 0)], ease.out, 48, 44); }, { sun: [DOOR.x, 0, DOOR.z], fill: 0.6, r: 12 });
// 18) Outro: Steigflug übers Blätterdach
shot(T.s18, T.ende + 1, (lt, t, d) => camSpline(lt, d, [P3(10, 0, 4), V(pathX(24) + 2, 72, 40)], [P3(-10, 0, 2), V(pathX(-40), 6, -40)], ease.sine, 50, 52), { sun: [0, 0, 0], r: 40 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) { TUL.intensity = 0;
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  cast(t); fx(t);
  const ug = UG(t), dusk = IN(T.s15, T.s16, t), today = IN(T.s17, T.s18, t);
  skyU.warm.value = dusk ? 1 : 0; ZONE.fog.color.set(dusk ? "#c89a78" : ug ? "#2a2018" : "#9fb59a"); ZONE.fog.density = ug ? 0.004 : dusk ? 0.014 : 0.009;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  const tun = IN(T.s13, T.s15, t);
  sun.intensity = tun ? 0 : dusk ? 1.4 : today ? 2.6 : 2.2; sun.color.set(dusk ? "#ff9a5a" : "#fff0d0"); hemi.intensity = tun ? 0.18 : ug ? 0.7 : 0.9; ZONE.environmentIntensity = tun ? 0.02 : 0.3;
  ugL.forEach((l, i) => (l.intensity = ug ? (i === 3 ? (tun ? 0 : 4) : 7) * (0.9 + Math.sin(t * 8 + i) * 0.1) : 0));
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 12; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s5, T.s6, t) && t > T.gleich) g.dark.value = 0.35 * smooth(T.gleich, T.gleich + 0.5, t);
  if (IN(T.feuert, T.feuert + 0.3, t)) { g.flash.value = 0.55 * (1 - (t - T.feuert) / 0.3); g.flashCol.value.set("#ff3a2a"); }
  const hitF = (t0, a, col, dur = 0.35) => { if (IN(t0, t0 + dur, t)) { g.flash.value = a * (1 - (t - t0) / dur); g.flashCol.value.set(col); } };
  hitF(T.stuerzt + 0.3, 0.5, "#ff3a2a"); hitF(T.stiefel, 0.35, "#ff3a2a"); hitF(T.boom, 0.95, "#ffb050", 0.5); hitF(T.kugel + 0.71, 0.6, "#ff3a2a");
  if (IN(T.boom, T.boom + 1.2, t)) shakeCam(t, 0.05 * Math.exp(-(t - T.boom) * 3)); if (IN(T.kugel + 0.71, T.kugel + 1.3, t)) shakeCam(t, 0.03 * Math.exp(-(t - T.kugel - 0.71) * 4));
  if (dusk) { g.warm.value = 0.45; g.vig.value = 0.55; }
  if (tun) g.vig.value = 0.7;
  if (today) { g.sat.value = 1.2; g.warm.value = 0; }
  camera.near = 0.02; camera.far = 6000; camera.updateProjectionMatrix();
  bloom.strength = tun ? 0.28 : ug ? 0.5 : 0.22; bloom.threshold = 0.9;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
window.DBGPOS = () => { const r = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2)); return { pl: r(headW(PL)), all: ALL.filter(c=>c.root.visible).map(c=>r(headW(c))) }; };
