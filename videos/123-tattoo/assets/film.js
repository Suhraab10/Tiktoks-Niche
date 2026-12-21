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
// ZONE (Video 123): Tattoostudio (Ursprung, Raum x/z −4…4, Tür vorn bei z = 4) + Haut-Querschnitt (Knete-Makrowelt) bei x = SKX.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.35;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#1a1420"), 0.012); ZONE.background = new THREE.Color("#120e18");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const SKX = 300;
const q3 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const hemi = new THREE.HemisphereLight("#ffe8f0", "#2a1a24", 0.7); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#fff0e0", 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 10) { sun.target.position.set(x, y, z); sun.position.set(x + 6, y + 30, z + 18); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Studio ----------
const tileTex = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? "#1c1c22" : "#e8e4dc"; c.fillRect(x * 64, y * 64, 64, 64); } }, [4, 4]);
const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#24363e"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { c.fillStyle = `hsl(195,${20 + r() * 8}%,${16 + r() * 5}%)`; c.fillRect(x + 2, y + 2, 60, 28); } }, [3, 2]);
{ const fl = mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.35, metalness: 0.05 })); fl.receiveShadow = true; ZONE.add(fl);
  const wm = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });
  plain(8, 3.4, 0.2, wm, 0, 1.7, -4.1); plain(0.2, 3.4, 8, wm, -4.1, 1.7, 0); plain(0.2, 3.4, 8, wm, 4.1, 1.7, 0);
  plain(3.3, 3.4, 0.2, wm, -2.35, 1.7, 4.1); plain(3.3, 3.4, 0.2, wm, 2.35, 1.7, 4.1); plain(1.4, 1.1, 0.2, wm, 0, 2.85, 4.1);   // Vorderwand mit Tür (x −0.7…0.7, Höhe 2.3)
  plain(8.4, 0.2, 8.4, M("#1a1a20"), 0, 3.5, 0);
  // Außenfassade + Straße
  const fac = M("#3a2a36", { roughness: 0.9 }); plain(9, 4.2, 0.1, fac, -5.2, 2.1, 4.26); plain(9, 4.2, 0.1, fac, 5.2, 2.1, 4.26); plain(1.4, 1.9, 0.1, fac, 0, 3.25, 4.26);
  const st = mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), M("#2a2a30", { roughness: 0.4, metalness: 0.2 }), 0, -0.01, 19); st.receiveShadow = true; ZONE.add(st);
  const sg = signMesh("INK STUDIO", 3.2, 0.8, "#00000000", "#ff2bd6", 300, { transparent: true, glow: 2.4 }); sg.position.set(0, 3.0, 4.34); ZONE.add(sg); }
const neonIn = signMesh("TATTOO", 2.6, 0.7, "#00000000", "#00e5ff", 250, { transparent: true, glow: 2.6 }); neonIn.position.set(0, 2.55, -3.98); ZONE.add(neonIn);
const pinkL = new THREE.PointLight("#ff4fd8", 6, 9, 1.4); pinkL.position.set(-2.8, 2.6, -2.5); ZONE.add(pinkL);
const cyanL = new THREE.PointLight("#3ae0ff", 6, 9, 1.4); cyanL.position.set(2.6, 2.6, -3.0); ZONE.add(cyanL);
const ringL = new THREE.PointLight("#fff4e6", 10, 6, 1.2); ringL.position.set(0.8, 2.7, -1.2); ZONE.add(ringL);
const streetL = new THREE.PointLight("#ff6ad8", 12, 14, 1.2); streetL.position.set(0, 3.2, 6.5); ZONE.add(streetL);
// Flash-Bilder an den Wänden
{ const kinds = ["heart", "star", "bolt", "flame", "smile", "ghost"]; kinds.forEach((k, i) => { const t = printTex(k, "#f4ecd8", ["#c0392b", "#111", "#2e86c1", "#e67e22", "#16a085", "#8e44ad"][i]); const f = new THREE.Group(); f.add(box(0.62, 0.72, 0.04, M("#111"))); const p = mesh(new THREE.PlaneGeometry(0.52, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0, 0.025); f.add(p);
    if (i < 3) { f.position.set(-4.0, 1.9 + (i % 2) * 0.35, -2.2 + i * 1.1); f.rotation.y = Math.PI / 2; } else { f.position.set(4.0, 1.9 + (i % 2) * 0.35, -2.2 + (i - 3) * 1.1); f.rotation.y = -Math.PI / 2; } ZONE.add(f); }); }
// Regal mit Farbflaschen (rechts hinten)
const BOTTLES = []; { plain(1.8, 0.06, 0.4, M("#3a2a20"), 2.6, 1.25, -3.75); plain(1.8, 0.06, 0.4, M("#3a2a20"), 2.6, 1.75, -3.75);
  const cols = ["#c0392b", "#111114", "#2e86c1", "#27ae60", "#f1c40f", "#8e44ad", "#e67e22", "#ff6fa8", "#111114", "#c0392b"];
  cols.forEach((c, i) => { const b = new THREE.Group(); b.add(cyl(0.07, 0.07, 0.24, M(c, { roughness: 0.25 }), 16)); const cp = cyl(0.035, 0.035, 0.06, M("#222"), 10); cp.position.y = 0.15; b.add(cp); const lab = cyl(0.072, 0.072, 0.09, M("#f4f2ee"), 16); b.add(lab);
    b.position.set(1.85 + (i % 5) * 0.36, (i < 5 ? 1.28 : 1.78) + 0.12, -3.72); ZONE.add(b); BOTTLES.push(b); }); }
// Tattoo-Stuhl
const CH = new THREE.Group(); { const lm = M("#121216", { roughness: 0.35 }), cr = M("#c8ccd2", { roughness: 0.2, metalness: 0.9 });
  const seat = box(0.9, 0.18, 0.95, lm, 0.06); seat.position.set(0, 0.2, 0.25); CH.add(seat); const back = box(0.9, 1.9, 0.2, lm, 0.08); back.position.set(0, 0.46, -0.8); back.rotation.x = -1.0; CH.add(back);
  const foot = box(0.8, 0.14, 0.8, lm, 0.04); foot.position.set(0, 0.26, 1.05); foot.rotation.x = 0.35; CH.add(foot);
  const base = cyl(0.12, 0.12, 0.4, cr, 16); base.position.y = 0.06; base.scale.y = 0.3; CH.add(base); const disk = cyl(0.45, 0.45, 0.04, cr, 28); disk.position.y = 0.02; CH.add(disk);
  for (const s of [-1, 1]) { const ar = box(0.12, 0.08, 0.7, lm, 0.03); ar.position.set(s * 0.52, 0.78, 0.02); CH.add(ar); }
  CH.position.set(0, 0, -1.2); CH.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); ZONE.add(CH); }
// Ringlampe + Beistelltisch mit Farbnäpfchen
{ const arm = cyl(0.025, 0.025, 2.6, M("#222"), 8); arm.position.set(1.9, 1.45, -3.0); ZONE.add(arm); const ring = mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 36), NEON("#fff4e0", 1.8)); ring.position.set(1.6, 2.9, -2.6); ring.rotation.set(-0.9, 0.5, 0); ZONE.add(ring);
  plain(0.7, 0.05, 0.5, M("#c8ccd2", { metalness: 0.8, roughness: 0.25 }), 1.15, 0.95, -0.55); const leg = cyl(0.03, 0.03, 0.95, M("#c8ccd2", { metalness: 0.8 }), 8); leg.position.set(1.15, 0.47, -0.55); ZONE.add(leg);
  ["#111114", "#c0392b", "#2e86c1", "#111114"].forEach((c, i) => { const cp = cyl(0.05, 0.04, 0.06, M("#f4f2ee"), 12); cp.position.set(0.95 + i * 0.13, 1.0, -0.5); ZONE.add(cp); const ink = cyl(0.042, 0.042, 0.01, M(c, { roughness: 0.15 }), 12); ink.position.set(0.95 + i * 0.13, 1.03, -0.5); ZONE.add(ink); }); }
// Pflanze + Hocker
{ const pot = cyl(0.25, 0.2, 0.4, M("#d8d4cc"), 16); pot.position.set(-3.3, 0.2, -3.3); ZONE.add(pot); const r = mulberry32(7); for (let i = 0; i < 9; i++) { const l = sph(0.22, M(["#2f8a3a", "#3aa04a", "#267a30"][i % 3]), 10); l.scale.set(0.6, 1.6, 0.3); l.position.set(-3.3 + (r() - 0.5) * 0.4, 0.75 + r() * 0.5, -3.3 + (r() - 0.5) * 0.4); l.rotation.set(r() - 0.5, r() * 6, r() - 0.5); ZONE.add(l); } }
// Tätowiermaschine (wird an die Hand gesetzt)
const MACH = new THREE.Group(); { const body = cyl(0.05, 0.042, 0.36, M("#2a2a30", { metalness: 0.6, roughness: 0.3 }), 16); body.rotation.x = Math.PI / 2; body.position.z = 0.18; MACH.add(body); const grip = cyl(0.054, 0.054, 0.1, M("#c0392b", { roughness: 0.5 }), 16); grip.rotation.x = Math.PI / 2; grip.position.z = 0.3; MACH.add(grip);
  const nd = cyl(0.006, 0.002, 0.16, M("#e8eaee", { metalness: 1, roughness: 0.15 }), 6); nd.rotation.x = Math.PI / 2; nd.position.z = 0.44; MACH.add(nd); MACH.userData.needle = nd;
  const cable = cyl(0.012, 0.012, 0.6, M("#111"), 6); cable.rotation.x = Math.PI / 2; cable.position.set(0, 0, -0.3); MACH.add(cable); MACH.userData.cable = cable;
  const lg = glow("#7aff9a", 0.0, 0); lg.position.z = 0.54; MACH.add(lg); MACH.userData.laser = lg; ZONE.add(MACH); }
const LASERB = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color("#5aff7a").multiplyScalar(2.5), toneMapped: false, transparent: true, opacity: 0.9 })); LASERB.visible = false; ZONE.add(LASERB);
// ---------- Haut-Querschnitt (x um SKX, Schnittfläche z = 0, Oberfläche y = 0) ----------
const SK = new THREE.Group(); SK.position.set(SKX, 0, 0); ZONE.add(SK);
const DERM = M("#e98a8c", { roughness: 0.55 }); const FAT = M("#f2cf72", { roughness: 0.45 });
{ const I = instancer(SK); const r = mulberry32(123); const RBG = new RoundedBoxGeometry(1, 1, 1, 2, 0.18); const SPH = new THREE.SphereGeometry(1, 16, 12); const CAPG = new THREE.CapsuleGeometry(1, 1, 4, 10);
  const mCell = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 }), mNuc = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 });
  // Hornschicht-Schuppen
  for (let x = -6; x <= 6; x += 0.42) for (let z = -3; z <= 0; z += 0.42) I.add("flake", RBG, mCell, V(x + (r() - 0.5) * 0.08, -0.04, z + (r() - 0.5) * 0.08), q3(0, r() * 0.4, 0), V(0.4, 0.08, 0.4), ["#f0cba8", "#e8c09c", "#f4d4b4"][Math.floor(r() * 3)]);
  // Oberhaut-Zellen (4 Lagen, nach unten runder/dunkler) mit Zellkern
  for (let k = 0; k < 4; k++) { const y = -0.22 - k * 0.2; for (let x = -6; x <= 6; x += 0.3) for (let z = -3; z <= 0.01; z += 0.3) { const s = 0.27 - k * 0.012; I.add("cell", RBG, mCell, V(x + (k % 2) * 0.15 + (r() - 0.5) * 0.04, y, z), q3(0, r() * 0.3, 0), V(s, 0.18 + k * 0.012, s), ["#f5c0a6", "#f0b49a", "#eaa890", "#e29a86"][k]);
      if (z > -0.35) I.add("nuc", SPH, mNuc, V(x + (k % 2) * 0.15, y, z + 0.06), null, V(0.05, 0.05, 0.05), "#b05a6a"); } }
  // Lederhaut: Kollagenfasern (wellige Kapseln) an der Schnittfläche
  for (let i = 0; i < 420; i++) { const x = -6 + r() * 12, y = -1.05 - r() * 3.3, z = -0.15 + r() * 0.22; I.add("fib", CAPG, mCell, V(x, y, z), q3((r() - 0.5) * 0.5, (r() - 0.5) * 0.6, Math.PI / 2 + (r() - 0.5) * 0.9), V(0.045, 0.35 + r() * 0.3, 0.045), ["#f8d0c8", "#f4c0b8", "#fbe0d8"][i % 3]); }
  // Fettgewebe
  for (let x = -6; x <= 6; x += 0.5) for (let k = 0; k < 3; k++) I.add("fat", SPH, mCell, V(x + (k % 2) * 0.25 + (r() - 0.5) * 0.1, -4.75 - k * 0.42, -0.1 + (r() - 0.5) * 0.1), null, V(0.26, 0.22, 0.22), ["#f6d67e", "#f2c866", "#f8de92"][k]);
  Object.values(I.flush()).forEach((m) => { m.castShadow = m.receiveShadow = true; });
  const slab = (h, y, m) => { const b = box(12.2, h, 3, m); b.position.set(0, y, -1.52); b.receiveShadow = true; SK.add(b); };
  slab(0.85, -0.5, M("#eab09a", { roughness: 0.6 })); slab(3.6, -2.75, DERM); slab(1.5, -5.3, FAT);
  const basal = box(12.2, 0.05, 0.02, M("#b86a6a")); basal.position.set(0, -0.93, 0.02); SK.add(basal);
  // Haare
  for (let i = 0; i < 5; i++) { const hcyl = cyl(0.025, 0.02, 1.4, M("#3a2a20"), 6); hcyl.position.set(-5 + i * 2.6, 0.35, -0.6 - (i % 2) * 0.8); hcyl.rotation.z = 0.35; SK.add(hcyl); }
  // Hintergrund-Wand (rosa) + Glanz
  const bg = mesh(new THREE.PlaneGeometry(80, 40), M("#4a1622", { roughness: 1 }), 0, -2, -12); SK.add(bg); }
// Blutgefäß + Blutkörperchen, Lymphgefäß + Lymphknoten
const VESS = cyl(0.26, 0.26, 12, M("#c22a3a", { roughness: 0.3, transparent: true, opacity: 0.75 }), 20); VESS.rotation.z = Math.PI / 2; VESS.position.set(0, -2.5, 0.02); SK.add(VESS);
const RBC = Array.from({ length: 16 }, () => { const d = cyl(0.12, 0.12, 0.05, M("#e0303e", { roughness: 0.35 }), 14); d.rotation.set(0.3, 0, Math.PI / 2); SK.add(d); return d; });
const LYMV = cyl(0.17, 0.17, 7, M("#d8ec90", { roughness: 0.25, transparent: true, opacity: 0.7 }), 18); LYMV.rotation.z = Math.PI / 2; LYMV.position.set(1.2, -3.55, 0.02); SK.add(LYMV);
const NODE = sph(0.75, M("#b8dc6a", { roughness: 0.35 }), 28); NODE.scale.set(1.35, 0.85, 0.8); NODE.position.set(5.1, -3.55, 0.0); SK.add(NODE);
const LYMINK = Array.from({ length: 10 }, () => { const s = sph(0.05, M("#1a1c34", { roughness: 0.3 }), 10); SK.add(s); return s; });
// Farbkörner (in der Lederhaut, erscheinen mit den Stichen) + rote Körner + Laser-Staub
const INKN = 170; const INK = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25 }), INKN); INK.frustumCulled = false; SK.add(INK);
const INKP = []; { const r = mulberry32(55); for (let i = 0; i < INKN; i++) { const a = r() * 6.28, rr = Math.sqrt(r()); INKP.push({ p: V(Math.cos(a) * 1.5 * rr, -1.1 - r() * 0.9, 0.05 + r() * 0.22), s: 0.045 + r() * 0.045, red: i % 3 === 0, ph: r() * 6 }); INK.setColorAt(i, new THREE.Color("#15172c")); } }
const DUST = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ color: "#2a2c44", roughness: 0.4 }), 400); DUST.frustumCulled = false; SK.add(DUST);
// Riesen-Nadel
const NEEDLE = new THREE.Group(); { const nm = M("#e4e8ee", { metalness: 1, roughness: 0.12 }); const shaft = cyl(0.09, 0.09, 4, nm, 20); shaft.position.y = 2.2; NEEDLE.add(shaft); const tip = mesh(new THREE.ConeGeometry(0.09, 0.4, 20).rotateX(Math.PI), nm); tip.position.y = 0; NEEDLE.add(tip);
  const tube = cyl(0.28, 0.24, 2.2, M("#2a2a30", { metalness: 0.5, roughness: 0.35 }), 24); tube.position.y = 4.4; NEEDLE.add(tube); const drop = sph(0.08, M("#15172c", { roughness: 0.1 }), 12); drop.position.y = 0.1; NEEDLE.add(drop); NEEDLE.position.set(0, 0, 0.1); SK.add(NEEDLE); }
const SKGLOW = [-1.5, 0, 1.5].map((x) => { const g = glow("#ff2030", 2.4, 0); g.position.set(x, -1.4, 0.4); SK.add(g); return g; });
// Fresszellen (Knete-Blobs mit Augen)
const eyeWM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25 }), eyePM = new THREE.MeshStandardMaterial({ color: "#0b0b0e", roughness: 0.15 }), eyeHM = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const MACS = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); const body = sph(0.42, new THREE.MeshStandardMaterial({ color: ["#eef0ff", "#f2eaff", "#e8f4ff", "#f4f0f8"][i], roughness: 0.25, transparent: true, opacity: 0.88 }), 28); g.add(body);
  const r = mulberry32(80 + i); for (let k = 0; k < 6; k++) { const b = sph(0.16, body.material, 14); const a = r() * 6.28, e = (r() - 0.5) * 1.2; b.position.set(Math.cos(a) * 0.38, Math.sin(e) * 0.3, Math.sin(a) * 0.3); g.add(b); }
  const nuc = sph(0.16, M("#9a7ad8", { roughness: 0.4 }), 14); nuc.position.set(0.08, -0.12, -0.05); g.add(nuc);
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.13, 0.1, 0.36); const w = sph(0.1, eyeWM, 16); w.scale.set(1, 1.15, 0.6); e.add(w); const p = sph(0.075, eyePM, 14); p.scale.set(1, 1.15, 0.5); p.position.z = 0.03; e.add(p); const h = sph(0.025, eyeHM, 8); h.position.set(-0.03, 0.04, 0.08); e.add(h); g.add(e); return e; });
  const mouth = sph(0.05, M("#4a1a2a"), 10); mouth.scale.set(1.2, 0.5, 0.4); mouth.position.set(0, -0.1, 0.4); g.add(mouth);
  const eaten = Array.from({ length: 7 }, (_, k) => { const s = sph(0.07, M("#15172c", { roughness: 0.3 }), 10); s.position.set((r() - 0.5) * 0.4, (r() - 0.5) * 0.35, (r() - 0.5) * 0.3); g.add(s); s.visible = false; return s; });
  g.userData = { eyes, mouth, eaten, nuc }; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); SK.add(g); return g; });
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
mk("name", "Konygebony", "#ffe14a", 5, 170); mk("k3000", "3000×\npro Minute", "#ffffff", 5, 150, 1.8); mk("ober", "Oberhaut", "#ffe14a", 4, 170); mk("leder", "Lederhaut\n1–2 mm", "#ffe14a", 5, 150, 1.8);
mk("fress", "Fresszellen", "#9ad8ff", 4.4, 160); mk("lymph", "Lymphknoten", "#c8f070", 4.6, 160); mk("rot", "Rot = häufigste\nAllergie", "#ff5a5a", 5, 130, 1.6); mk("eu", "EU 2022:\nviele Stoffe verboten", "#ffe14a", 5, 96, 1.2); mk("laser", "Weglasern:\nviele Sitzungen", "#7aff9a", 5, 120, 1.5);
mk("lost", "💀 lost", "#ffffff", 3.4, 180);
// Stirn-Tattoo (Schrift wächst mit dem Stechen)
const tatC = document.createElement("canvas"); tatC.width = 512; tatC.height = 160; const tatT = new THREE.CanvasTexture(tatC); tatT.colorSpace = THREE.SRGBColorSpace; let tatLast = -1;
// Stirn-Tattoo: Kony selbst, liegend im Stuhl, Tinte mit Schraffur-Schattierung
const tatFull = document.createElement("canvas"); tatFull.width = 512; tatFull.height = 160;
{ const c = tatFull.getContext("2d"), ink = "#16182e"; c.strokeStyle = ink; c.fillStyle = ink; c.lineCap = c.lineJoin = "round";
  const hatch = (clip, step, ang) => { c.save(); clip(); c.clip(); c.lineWidth = 2.2; c.beginPath(); for (let k = -300; k < 800; k += step) { c.moveTo(k, 0); c.lineTo(k + Math.tan(ang) * 160, 160); } c.stroke(); c.restore(); };
  // Liegestuhl
  c.lineWidth = 7; c.beginPath(); c.moveTo(70, 70); c.lineTo(150, 112); c.lineTo(330, 112); c.lineTo(440, 96); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(200, 112); c.lineTo(185, 150); c.moveTo(310, 112); c.lineTo(325, 150); c.moveTo(160, 150); c.lineTo(350, 150); c.stroke();
  // Beine
  const legs = () => { c.beginPath(); c.moveTo(300, 84); c.lineTo(430, 72); c.lineTo(432, 94); c.lineTo(300, 106); c.closePath(); };
  legs(); c.lineWidth = 5; c.stroke(); hatch(() => { c.beginPath(); c.rect(300, 90, 140, 20); }, 7, 0.5);
  c.beginPath(); c.ellipse(445, 78, 12, 16, 0.2, 0, 7); c.fill();
  // Oberkörper
  const body = () => { c.beginPath(); c.moveTo(150, 60); c.quadraticCurveTo(230, 52, 305, 80); c.lineTo(305, 108); c.quadraticCurveTo(220, 106, 140, 100); c.closePath(); };
  body(); c.lineWidth = 5; c.stroke(); hatch(() => { c.beginPath(); c.rect(140, 88, 170, 22); }, 6, 0.6);
  // Arm + Kette
  c.lineWidth = 9; c.beginPath(); c.moveTo(185, 74); c.quadraticCurveTo(225, 96, 262, 86); c.stroke();
  c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.arc(150, 72, 26, 0.4, 1.6); c.stroke(); c.setLineDash([]);
  // Kopf (Glatze) mit Schattenseite
  const head = () => { c.beginPath(); c.arc(112, 52, 40, 0, Math.PI * 2); };
  head(); c.lineWidth = 5; c.stroke(); hatch(() => { c.beginPath(); c.arc(112, 52, 40, Math.PI * 0.15, Math.PI * 1.05); c.closePath(); }, 6, -0.5);
  c.lineWidth = 2; c.beginPath(); c.arc(98, 36, 9, 3.6, 5.2); c.stroke(); // Glanz
  // Gesicht: zu, entspannt, leichtes Grinsen
  c.lineWidth = 4; c.beginPath(); c.arc(95, 46, 6, 0.2, Math.PI - 0.2); c.moveTo(121, 40); c.arc(115, 40, 6, 0.2, Math.PI - 0.2); c.stroke();
  c.beginPath(); c.arc(100, 64, 12, 0.1, 1.4); c.stroke();
  c.lineWidth = 3; c.setLineDash([2, 5]); c.beginPath(); c.arc(105, 68, 18, 0.2, 2.2); c.stroke(); c.setLineDash([]); // Stoppeln
  // Zzz
  c.font = "bold 30px 'Lilita One'"; c.fillText("z", 158, 30); c.font = "bold 22px 'Lilita One'"; c.fillText("z", 180, 14); }
const lupC = document.createElement("canvas"); lupC.width = 600; lupC.height = 240; const lupT = new THREE.CanvasTexture(lupC); lupT.colorSpace = THREE.SRGBColorSpace;
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), new THREE.MeshBasicMaterial({ map: lupT, transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 11; s.visible = false; ZONE.add(s); SIGNS.tat = s; }
function lupDraw() { const c = lupC.getContext("2d"); c.clearRect(0, 0, 600, 240); c.fillStyle = "#14080c"; c.beginPath(); c.roundRect(4, 4, 592, 232, 40); c.fill(); c.fillStyle = "#c99772"; c.beginPath(); c.roundRect(14, 14, 572, 212, 32); c.fill(); c.drawImage(tatC, 44, 40, 512, 160); lupT.needsUpdate = true; }
function tatDraw(u) { const q = Math.round(u * 60) / 60; if (q === tatLast) return; tatLast = q; const c = tatC.getContext("2d"); c.clearRect(0, 0, 512, 160); c.save(); c.beginPath(); c.rect(0, 0, 512 * q, 160); c.clip(); c.drawImage(tatFull, 0, 0); c.restore(); tatT.needsUpdate = true; lupDraw(); }
// ---------- Figuren ----------
const KONY = tagShadow(makeBlock({ seed: 123, top: "#f1c40f", pants: "#2c3446", shoe: "#f4f2ee", skin: "#c99772", hair: "#1a1410", hairStyle: "bald", chain: "#d8c070", scale: 0.6 }, ZONE));
const AMINA = tagShadow(makeBlock({ seed: 124, top: "#111114", sleeve: false, pants: "#1c1c22", shoe: "#111", skin: "#d9a582", hair: "#1a1410", hairStyle: "short", beard: true, brow: "#1a1410", scale: 0.62 }, ZONE));
{ const HRF = 0.7 / 1.35, y0 = 0.33, th0 = Math.acos(Math.min(1, (y0 + 0.12) / HRF)); const g = new THREE.SphereGeometry(HRF + 0.004, 32, 12, Math.PI / 2 - 0.62, 1.24, th0 - 0.12, 0.34);
  const TAT = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tatT, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); KONY.neck.children.find((o) => o.isGroup && o.scale.x > 1.2 && o.position.y > 0.5)?.add(TAT); KONY.tat = TAT; }
// =====================================================================
// Video 123 „Was passiert bei einem Tattoo?“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [KONY, AMINA];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const SV = (x, y, z) => V(SKX + x, y, z);   // Haut-Welt-Koordinaten
const kFace = KONY.neck.children.find((o) => o.isGroup && o.scale.x > 1.2 && o.position.y > 0.5);
const FORE = () => { KONY.root.updateMatrixWorld(true); return kFace.localToWorld(V(0, 0.4, 0.33)); };
const FOREN = () => { KONY.root.updateMatrixWorld(true); const a = kFace.localToWorld(V(0, 0.4, 0.33)), b = kFace.localToWorld(V(0, 0.2, 0)); return a.sub(b).normalize(); };
const speaking = (who, t) => TALK.some((w) => w.who === who && t >= w.s && t <= w.e + 0.05);
const SKIN = (t) => IN(T.s4, T.s12, t) || IN(T.s13, T.s14, t);
// Kony im Stuhl (zurückgelehnt), Amina steht daneben
function seatKony(t, lean = 1.1) { const c = at(KONY, 0, 0, 0, 0); c.root.rotation.x = -lean; c.root.position.set(0, 0.36 - 0.6 * Math.cos(lean), -1.05 + 0.6 * Math.sin(lean));
  c.legs.forEach((l, i) => (l.rotation.x = -1.5 + lean * 0.75 + (i ? 0.08 : 0))); c.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.35 : 0.35)); c.neck.rotation.x = 0.55; return c; }
function aimArm(c, i, P) { c.root.updateMatrixWorld(true); const S = c.arms[i].getWorldPosition(V(0, 0, 0)); const d = P.clone().sub(S); const q = c.root.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(q).normalize(); c.arms[i].quaternion.setFromUnitVectors(V(0, -1, 0), d); }
function tattooing(t, buzz = 1, laser = false) { const a = at(AMINA, 1.05, 0, -1.3, -2.2); a.root.rotation.x = 0.1; a.expr = "squint"; a.neck.rotation.set(0.45, -0.25, 0);
  const F = FORE(), n = FOREN(); const tip = F.clone().addScaledVector(n, 0.02 + (buzz ? 0.012 * (Math.sin(t * 90) + 1) : 0.08)); aimArm(a, 0, tip); a.root.updateMatrixWorld(true); const grip = a.arms[0].localToWorld(V(0, -0.98, 0.05));
  MACH.visible = true; MACH.position.copy(grip); MACH.lookAt(tip); a.arms[1].rotation.set(-1.4, 0, -0.5); MACH.userData.needle.visible = !laser; MACH.userData.laser.material.opacity = 0;
  if (laser) { LASERB.visible = true; LASERB.position.copy(tip.clone().addScaledVector(n, 0.25)); LASERB.quaternion.setFromUnitVectors(V(0, 1, 0), n.clone().negate()); LASERB.scale.set(1, 0.25, 1); MACH.userData.laser.material.opacity = 0.9; MACH.userData.laser.scale.setScalar(0.25 + Math.sin(t * 30) * 0.05); }
  return a; }
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); MACH.visible = false; LASERB.visible = false;
  const studio = !SKIN(t);
  if (studio) { const K = seatKony(t); K.expr = "smile";
    if (t < T.s3) { tattooing(t, t > T.pic - 0.3); K.expr = t < T.s1 ? "smile" : "neutral"; }
    if (IN(T.s1, T.s2, t)) { K.expr = "squint"; K.neck.rotation.y = 0.35; K.arms[0].rotation.set(-1.4 + Math.sin(t * 5) * 0.2, 0, 0.5); }
    if (IN(T.s2, T.s3, t)) { AMINA.expr = "angry"; AMINA.neck.rotation.set(0.05, -0.5, 0); }
    if (IN(T.s3, T.s4, t)) tattooing(t, true);
    if (IN(T.s12, T.s13, t)) { tattooing(t, false); AMINA.arms[1].rotation.set(-0.3, 0, -0.2); MACH.visible = false; }
    if (t >= T.s14) { const done = t < T.s18; const a = at(AMINA, 0.95, 0, -0.55, -Math.PI / 2 - 0.25); a.expr = "smile";
      if (IN(T.s14, T.s15, t)) { K.expr = "squint"; K.arms[1].rotation.set(-2.6, 0, -0.4); K.neck.rotation.y = 0.3; }
      if (IN(T.s15, T.s16, t)) { a.expr = "laugh"; a.neck.rotation.set(0, -0.4, 0); a.arms[1].rotation.set(-1.9, 0, -0.3); K.expr = "neutral"; }
      if (IN(T.s16, T.s17, t)) { K.expr = "shock"; K.arms.forEach((ar, i) => ar.rotation.set(-2.6 + Math.sin(t * 12 + i) * 0.25, 0, i ? -0.6 : 0.6)); K.root.position.y += Math.abs(Math.sin(t * 10)) * 0.03; a.expr = "laugh"; }
      if (IN(T.s17, T.s18, t)) { K.expr = "angry"; K.neck.rotation.x = 0.15; }
      if (t >= T.s18) { tattooing(t, false, true); K.expr = "fear"; } }
    if (speaking("K", t)) KONY.talk = 0.15 + Math.abs(Math.sin(t * 12)) * 0.35; if (speaking("A", t)) AMINA.talk = 0.15 + Math.abs(Math.sin(t * 11 + 1)) * 0.35; }
  // Stirn-Tattoo: wächst während des Stechens (Hook + Studio-Szenen), weg beim Weglasern
  const u = t < T.s14 ? smooth(T.pic, T.s13, t) * 0.75 : t < T.weglasern2 ? 1 : 1 - smooth(T.weglasern2, T.weglasern2 + 2.5, t) * 0.6; tatDraw(u); KONY.tat.material.opacity = t >= T.s18 ? 1 - smooth(T.weglasern2, T.weglasern2 + 2.5, t) * 0.55 : 1;
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  // Haut-Welt
  const nU = (Math.sin(t * 22) + 1) / 2; const stab = IN(T.s4, T.s7, t) || IN(T.s3, T.s4, t);
  NEEDLE.visible = stab; const depth = t < T.oberste ? -1.35 : t < T.leder ? -0.55 : -1.75; NEEDLE.position.y = lerp(1.6, depth + 0.2, Math.pow(nU, 0.6)); NEEDLE.position.x = Math.sin(t * 0.7) * 0.6;
  const reveal = clamp((t - T.zoom) / Math.max(0.1, (T.s7 - T.zoom))) * (t < T.oberste ? 0.25 : 1); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const red = IN(T.rot, T.s12, t);
  const lasered = IN(T.laser, T.s14, t) ? smooth(T.laser + 0.2, T.laser + 1.6, t) : 0;
  INKP.forEach((k, i) => { const on = i / INKN < reveal || t >= T.s7; let p = k.p.clone(); p.y += Math.sin(t * 1.3 + k.ph) * 0.01; let s = on ? k.s * (1 - lasered * 0.85) : 0;
    if (t > T.schlucken && i % 5 === 0 && IN(T.s8, T.s10, t)) s = 0; m4.compose(p, q, V(s, s, s)); INK.setMatrixAt(i, m4); INK.setColorAt(i, new THREE.Color(red && k.red ? "#d8202c" : red && i % 3 === 1 ? "#2050c0" : "#15172c")); });
  INK.instanceMatrix.needsUpdate = true; INK.instanceColor.needsUpdate = true;
  { const r = mulberry32(9); for (let i = 0; i < 400; i++) { const k = INKP[i % INKN]; const p = k.p.clone().add(V((r() - 0.5) * 0.4 * lasered, (r() - 0.5) * 0.4 * lasered, (r() - 0.5) * 0.2 * lasered)); const s = lasered > 0.05 ? 0.014 + r() * 0.012 : 0; m4.compose(p, q, V(s, s, s)); DUST.setMatrixAt(i, m4); } DUST.instanceMatrix.needsUpdate = true; }
  // Oberhaut erneuert sich: Hornschicht wandert nach oben, Schuppen lösen sich (nur Effekt in Szene 5)
  // Blut fließt
  RBC.forEach((d, i) => { const x = ((t * 0.9 + i * 0.75) % 12) - 6; d.position.set(x, -2.5 + Math.sin(i * 2.1) * 0.12, 0.02 + Math.cos(i * 1.7) * 0.08); d.rotation.x = t * 1.5 + i; });
  // Alarm (rotes Glühen) bei Wunde, Entzündung
  const alarm = IN(T.wunde, T.s8, t) ? 0.35 + Math.sin(t * 8) * 0.15 : IN(T.entz, T.laser, t) ? 0.6 + Math.sin(t * 6) * 0.2 : red && IN(T.allergie, T.s12, t) ? 0.5 + Math.sin(t * 7) * 0.2 : 0; SKGLOW.forEach((g) => (g.material.opacity = alarm));
  // Fresszellen
  const macOn = IN(T.fress - 0.5, T.s11, t); MACS.forEach((g, i) => { g.visible = macOn; if (!macOn) return; const side = i % 2 ? 1 : -1; const k = smooth(T.fress - 0.4, T.fress + 1.6, t); const tgt = V((i - 1.5) * 0.8, -1.45 - (i % 2) * 0.35, 0.35);
    const st = V(side * 5.2, -1.5 - (i % 2) * 0.6, 0.35); g.position.copy(st.lerp(tgt, ease.out(k))); g.position.y += Math.sin(t * 2.4 + i) * 0.04; const wob = 1 + Math.sin(t * 5 + i * 2) * 0.05; g.scale.set(wob, 2 - wob, wob);
    const eat = smooth(T.schlucken, T.stecken, t); g.userData.eaten.forEach((s, j) => (s.visible = eat > j / 7)); const stuck = t > T.stecken;
    g.userData.eyes.forEach((e) => { e.scale.y = stuck ? 0.55 : 1; e.rotation.z = stuck ? (e.position.x > 0 ? -0.25 : 0.25) : 0; }); g.userData.mouth.scale.set(t > T.schlucken && t < T.stecken ? 1.6 : 1.2, t > T.schlucken && t < T.stecken ? 1.6 + Math.abs(Math.sin(t * 10)) : 0.5, 0.4);
    if (IN(T.aufgegeben, T.s11, t)) { g.rotation.z = Math.sin(t * 1.5 + i) * 0.08; g.position.y -= 0.05; } else g.rotation.z = 0; });
  // Lymphe → Knoten färbt sich
  const ly = IN(T.s10, T.s11, t); LYMINK.forEach((s, i) => { s.visible = ly; const u = ((t - T.s10) * 0.35 + i / LYMINK.length) % 1; s.position.set(lerp(-2.0, 4.6, u), -3.55 + Math.sin(u * 20 + i) * 0.06, 0.04 + Math.cos(i) * 0.06); });
  NODE.material.color.set("#b8dc6a").lerp(new THREE.Color("#3a3d5a"), t >= T.s10 ? smooth(T.faerben - 0.8, T.faerben + 0.6, t) : 0);
  BOTTLES.forEach((b, i) => { b.rotation.z = IN(T.s12, T.s13, t) && t > T.verboten && [0, 3, 6, 9].includes(i) ? 0.0 : 0; b.visible = !(IN(T.s12, T.s13, t) && t > T.verboten + 0.4 && [0, 6, 9].includes(i)); });
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 10 });
const STU = { sun: [0, 0, -1], fill: 1.2, r: 6 }, SKO = { sun: [SKX, -1.5, 0], fill: 0.8, r: 8 };
// Totale auf Stuhl-Gruppe: Kony + Tätowierer immer komplett im Bild
const GC = V(0.4, 1.25, -1.15);
function wide(lt, d, az0, az1, D0, D1, el = 0.35, fov = 58) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = 1.15 * lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(GC.x + Math.sin(a) * D * Math.cos(el), Math.min(3.0, GC.y + Math.sin(el) * D), GC.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(GC); camera.fov = fov; camera.updateProjectionMatrix(); }
const lupe = (t, t0) => camSign(SIGNS.tat, 0, 0.58, 0.62, (t - t0) / 0.3);
// 0) Hook: Flug durch die Studiotür, dann Totale auf Kony im Stuhl
shot(0, T.s1, (lt, t, d) => { if (t < T.pic) camSpline(t, T.pic, [V(0.3, 1.9, 9.5), V(0, 1.9, 5.6), V(-1.6, 2.4, 2.6)], [V(0, 1.4, -1), GC.clone()], ease.io, 56, 46);
  else if (t < T.name + 0.6) wide(t - T.pic, T.name + 0.6 - T.pic, -0.55, -0.3, 4.6, 4.2, 0.32);
  else wide(t - T.name - 0.6, T.s1 - T.name - 0.6, -0.15, 0.05, 4.4, 4.1, 0.3);
  if (IN(T.name - 0.1, T.stirn0, t)) camSign(SIGNS.name, 0, 0.62, 0.62, (t - T.name + 0.1) / 0.3); if (t > T.pic) hand(t, 0.006); }, STU);
// 1) Kony: „Amena Sucuk!“ (Untersicht, Totale)
shot(T.s1, T.s2, (lt, t, d) => { wide(lt, d, -0.95, -0.7, 4.5, 4.1, 0.12); hand(t, 0.008); }, STU);
// 2) Tätowierer antwortet (Gegenseite)
shot(T.s2, T.s3, (lt, t, d) => wide(lt, d, -1.3, -1.1, 4.4, 4.1, 0.3), STU);
// 3) Frage: Push auf die Gruppe, Flash in die Haut
shot(T.s3, T.s4, (lt, t, d) => wide(lt, d, -0.45, -0.25, 4.6, 3.9, 0.45), STU);
// 4) Haut: Kamera taucht von oben auf die Schnittfläche, Nadel hämmert
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.nah) camSpline(t - T.s4, T.nah - T.s4, [SV(0.2, 5, 2.5), SV(0.4, 1.6, 4.8)], [SV(0, 0, 0), SV(0, -0.8, 0)], ease.out, 60, 52); else camSpline(t - T.nah, T.s5 - T.nah, [SV(1.9, 0.4, 4.4), SV(1.1, -0.3, 3.6)], [SV(0, -0.6, 0), SV(0, -0.9, 0)], ease.sine, 52, 46);
  if (t > T.k3000) camSign(SIGNS.k3000, 0, 0.3, 0.7, (t - T.k3000) / 0.3); hand(t, 0.01); }, SKO);
// 5) Oberhaut: seitlich über die Zellschichten
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [SV(-3.2, 0.5, 2.6), SV(-1.6, 0.0, 2.2)], [SV(-1.6, -0.45, 0), SV(0, -0.5, 0)], ease.sine, 50, 46); if (t > T.oberste) camSign(SIGNS.ober, 0, 0.3, 0.5, (t - T.oberste) / 0.3); }, SKO);
// 6) Lederhaut: runterfahren, Nadel tief
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [SV(1.8, -0.2, 3.6), SV(0.8, -1.6, 3.4)], [SV(0, -0.8, 0), SV(0, -1.6, 0)], ease.io, 50, 50); if (t > T.leder && t < T.gleich) camSign(SIGNS.leder, 0, 0.3, 0.8, (t - T.leder) / 0.3); if (t > T.gleich) shakeCam(t, 0.008); }, SKO);
// 7) Wunde: rotes Pulsieren, Fresszellen rollen an (Totale)
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [SV(0, -0.6, 7.2), SV(0.4, -1.0, 5.6)], [SV(0, -1.4, 0)], ease.sine, 52, 48); if (t > T.fress) camSign(SIGNS.fress, 0, 0.3, 0.6, (t - T.fress) / 0.3); }, SKO);
// 8) Schlucken: Nah an einer Fresszelle
shot(T.s8, T.s9, (lt, t, d) => { const m = MACS[1].position.clone().add(SK.position); camSpline(lt, d, [m.clone().add(V(1.6, 0.8, 5.4)), m.clone().add(V(0.9, 0.6, 4.8))], [m.clone().add(V(0.6, 0, 0))], ease.out, 54, 52); }, SKO);
// 9) Aufgegeben: Orbit um die vollgefressenen Zellen
shot(T.s9, T.s10, (lt, t, d) => { const c = SV(0, -1.6, 0.35); const a = -0.6 + ease.io(clamp(lt / d)) * 1.0; camera.position.set(c.x + Math.sin(a) * 5.2, c.y + 0.9, c.z + Math.cos(a) * 5.2); camera.lookAt(c); camera.fov = 48; camera.updateProjectionMatrix(); if (t > T.lost) camSign(SIGNS.lost, 0, 0.3, 0.42, (t - T.lost) / 0.3); }, SKO);
// 10) Lymphe: Fahrt das Gefäß entlang zum Knoten
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [SV(-1.5, -2.6, 2.6), SV(2.2, -3.0, 2.8), SV(4.2, -3.2, 3.0)], [SV(-0.5, -3.5, 0), SV(3, -3.5, 0), SV(5.1, -3.55, 0)], ease.io, 52, 46); if (t > T.lymph) camSign(SIGNS.lymph, 0, 0.3, 0.62, (t - T.lymph) / 0.3); }, SKO);
// 11) Was ist drin: Farbkörner in Farbe, Rot glüht
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [SV(-1.2, -0.9, 2.6), SV(0.6, -1.2, 1.9)], [SV(0, -1.5, 0.1)], ease.sine, 46, 40); if (t > T.allergie) camSign(SIGNS.rot, 0, 0.3, 0.86, (t - T.allergie) / 0.3); }, SKO);
// 12) EU: Regal mit Farben, Flaschen verschwinden
shot(T.s12, T.s13, (lt, t, d) => { camSpline(lt, d, [V(1.6, 1.7, -1.6), V(2.2, 1.6, -2.4)], [V(2.6, 1.5, -3.7)], ease.out, 50, 44); if (t > T.eu) camSign(SIGNS.eu, 0, 0.3, 0.9, (t - T.eu) / 0.3); }, STU);
// 13) Nachteile: Entzündung, dann Laser zerschießt Farbe
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [SV(-1.4, 0.4, 3.6), SV(0.9, -0.6, 3.0)], [SV(0, -1.4, 0)], ease.sine, 50, 46); if (t > T.laser) { LASERB.visible = true; LASERB.position.copy(SV(0, -1.5, 0.2)); LASERB.quaternion.identity(); LASERB.scale.set(14, 5, 14); camSign(SIGNS.laser, 0, 0.3, 0.86, (t - T.laser) / 0.3); shakeCam(t, 0.006); } }, SKO);
// 14) Kony: „Was ist auf meiner Stirn?“
shot(T.s14, T.s15, (lt, t, d) => wide(lt, d, -0.6, -0.4, 4.5, 4.1, 0.25), STU);
// 15) „Du selbst“: Tattoo-Insert
shot(T.s15, T.s16, (lt, t, d) => { wide(lt, d, -0.35, -0.15, 4.3, 4.0, 0.4); if (t > T.sucuk) lupe(t, T.sucuk); }, STU);
// 16) Kony flippt aus: Froschperspektive
shot(T.s16, T.s17, (lt, t, d) => { wide(lt, d, -0.85, -0.65, 4.2, 3.9, 0.04, 60); shakeCam(t, 0.008); }, STU);
// 17) Kommentarfrage: Totale, Tattoo-Insert
shot(T.s17, T.s18, (lt, t, d) => { wide(lt, d, 0.0, -0.25, 4.4, 4.1, 0.4); lupe(t, T.s17); }, STU);
// 18) Loop: Weglasern
shot(T.s18, T.s19, (lt, t, d) => wide(lt, d, -0.5, -0.75, 4.4, 4.1, 0.45), STU);
// 19) Outro: raus durch die Tür
shot(T.s19, T.ende + 1, (lt, t, d) => camSpline(lt, d, [V(0.3, 1.8, 1.4), V(0, 1.9, 4.4), V(0, 2.6, 10)], [V(0, 1.4, -1.2), V(0, 1.6, -1), V(0, 2.4, 0)], ease.io, 48, 54), STU);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0.05; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t); fx(t);
  const sk = SKIN(t);
  ZONE.background.set(sk ? "#3a1220" : "#120e18"); ZONE.fog.color.set(sk ? "#5a1a2a" : "#1a1420"); ZONE.fog.density = sk ? 0.03 : 0.012;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r); sun.intensity = sk ? 2.4 : 1.2; sun.color.set(sk ? "#fff0f0" : "#fff0e0"); hemi.intensity = sk ? 1.1 : 0.7; hemi.color.set(sk ? "#ffd8e0" : "#ffe8f0");
  [pinkL, cyanL, ringL, streetL].forEach((l) => (l.visible = !sk));
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s3, T.s4, t)) { const u = smooth(T.s4 - 0.35, T.s4, t); g.flash.value = u; g.flashCol.value.set("#ffd0d8"); }
  if (IN(T.s4, T.s4 + 0.3, t)) { g.flash.value = 1 - (t - T.s4) / 0.3; g.flashCol.value.set("#ffd0d8"); }
  if (IN(T.laser, T.laser + 0.25, t)) { g.flash.value = 0.5 * (1 - (t - T.laser) / 0.25); g.flashCol.value.set("#c8ffd0"); }
  if (IN(T.sucuk, T.sucuk + 0.2, t)) { g.flash.value = 0.4 * (1 - (t - T.sucuk) / 0.2); g.flashCol.value.set("#ffffff"); }
  camera.near = 0.02; camera.far = 600; camera.updateProjectionMatrix();
  bloom.strength = sk ? 0.25 : 0.4; bloom.threshold = 0.85;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
window.DBGPOS = () => { const r = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(2)); return { kh: r(headW(KONY)), ah: r(headW(AMINA)), fore: r(FORE()), n: r(FOREN()), mach: r(MACH.position), hand: r(AMINA.arms[0].localToWorld(V(0, -1.0, 0.05))), feet: r(KONY.legs[0].localToWorld(V(0, -1.0, 0))), ahead: r(headW(AMINA)), afeet: r(AMINA.legs[0].localToWorld(V(0, -1.0, 0))) }; };
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
