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
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.setSize(W, H);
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
      float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,sat); c=mix(c, c*vec3(1.25,0.95,0.7), warm); vec3 cc=clamp(c,0.,1.); c+= (cc*cc*(3.-2.*cc)-cc)*0.35; c=mix(vec3(dot(c,vec3(0.299,0.587,0.114))), c, 1.08);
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
    e.add(mm(ell(0.155, 0.17, 0.09), eyeW)); e.add(mm(ell(0.118, 0.135, 0.075), M(o.eye || "#6a4228", { roughness: 0.25 }), s * -0.006, -0.004, 0.03)); e.add(mm(ell(0.066, 0.076, 0.07), pupM, s * -0.006, -0.004, 0.05));
    const p = new THREE.Group(); e.add(p); p.add(mm(ell(0.038, 0.042, 0.02, 12), hiM, s * -0.04 + 0.03, 0.05, 0.1)); p.add(mm(ell(0.016, 0.016, 0.01, 10), hiM, -0.02, -0.04, 0.1)); return { e, p, s }; });
  const browG = geo("brow", () => new THREE.CapsuleGeometry(0.034, 0.15, 4, 10).rotateZ(Math.PI / 2));
  const brows = [-1, 1].map((s) => { const b = mm(browG, M(o.brow || o.hair || "#3a2a1a"), s * 0.17, 0.3, fz(s * 0.17, 0.26, -0.03)); face.add(b); return b; });
  const mouth = mm(ell(0.07, 0.022, 0.02), mouthM, 0, -0.2, fz(0, -0.2, 0.004)); face.add(mouth);
  const teeth = mm(ell(0.055, 0.012, 0.012), toothM, 0, -0.18, fz(0, -0.18, -0.008)); face.add(teeth); const tongue = mm(ell(0.05, 0.02, 0.012), M("#d8606a", { roughness: 0.5 }), 0, -0.22, fz(0, -0.22, 0.0)); face.add(tongue);
  const corners = [-1, 1].map((s) => { const c = mm(ell(0.016, 0.03, 0.012), mouthM, s * 0.17, -0.17, fz(s * 0.07, -0.17, 0.002)); face.add(c); return c; });
  face.add(mm(ell(0.075, 0.07, 0.07), skin, 0, -0.1, fz(0, -0.1, 0.02)));   // Knubbelnase
  if (o.stubble === true && !o.female) { const sm = M("#6b4a30", { roughness: 0.9 }), r = mulberry32(o.seed + 77); for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 0.46, y = -0.2 - r() * 0.2; if (Math.abs(x) < 0.09 && y > -0.27) continue; face.add(mm(ell(0.0065, 0.0065, 0.0015, 6), sm, x, y, fz(x, y, -0.004))); } }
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
  if (hs === "bald") { const r = mulberry32(o.seed + 9); for (let a = 1.75; a <= 4.55; a += 0.2) for (const el of [-0.05, 0.16]) { const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); const q = hp(ell(0.2 + r() * 0.05, 0.17 + r() * 0.04, 0.15), hairM, d.x * 0.97, d.y * 0.97, d.z * 0.97); q.rotation.set(r(), r(), r()); } }
  if (o.beard) { const r = mulberry32(o.seed + 5); for (let a = -1.3; a <= 1.31; a += 0.16) for (let el = -0.62 - Math.abs(a) * 0.12; el >= -1.15; el -= 0.13) { if (Math.abs(a) < 0.3 && el > -0.7) continue; const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); const q = hp(ell(0.12 + r() * 0.04, 0.11 + r() * 0.03, 0.1), hairM, d.x * 0.97, d.y * 0.97, d.z * 0.97); q.rotation.set(r(), r(), r()); } }
  if (o.mustache) for (const sd of [-1, 1]) { const q = hp(geo("mst", () => new THREE.CapsuleGeometry(0.075, 0.2, 6, 12).rotateZ(Math.PI / 2)), hairM, sd * 0.15, -0.3, 0.94); q.rotation.set(0, sd * 0.35, -sd * 0.28); }
  addHeadGear(o, hp);
  const phone = RB(0.24, 0.42, 0.05, M("#111"), 0.03); phone.position.set(0, -1.12, 0.18); phone.rotation.x = -1.2; arms[1].add(phone); phone.visible = false;
  const cup = RB(0.18, 0.28, 0.18, M("#f4f2ee"), 0.03); cup.position.set(0, -1.15, 0.12); arms[0].add(cup); cup.visible = !!o.cup;
  neck.scale.setScalar(o.headScale || 1.32);   // Knete-Cartoon: großer Kopf
  const c = { o, root, legs, arms, neck, head, eyes, brows, mouth, teeth, tongue, corners, phone, cup, sweat, expr: "neutral", talk: 0, sc, props: [] };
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
  c.teeth.visible = (sm && ex === "laugh") || ta > 0.25; c.teeth.position.y = -0.185; const op = (sm ? 1.6 : open * 1.4) + ta * 2.0; c.tongue.visible = op > 2.4 && ex !== "smile"; c.tongue.position.y = c.mouth.position.y - 0.012 * op; c.tongue.scale.set(1, Math.min(1.6, op * 0.35), 1);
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
// ZONE (Video 124 „Zeit stoppen“): Klassenzimmer (x/z −5…5, Tafel bei z = −4.9, Tür rechts bei x = 5, z 2.2…3.6)
// + Flur (x 5…22, z 1…5.4) mit Pausenverkauf am Ende (Theke bei x = 19.6).
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.5;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#dfe8f0"), 0.006); ZONE.background = new THREE.Color("#bcd8f0");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const q3 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), blobM); b.position.y = 0.006; b.renderOrder = 1; ZONE.add(b); c.blob = b; return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const hemi = new THREE.HemisphereLight("#dfeaff", "#5a4a3a", 0.45); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6c0", 3.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4;
const rim = new THREE.DirectionalLight("#9ac8ff", 1.4); ZONE.add(rim, rim.target);   // Kantenlicht von hinten/oben
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 10) { sun.target.position.set(x, y, z); sun.position.set(x - 20, y + 14, z + 4); rim.target.position.set(x, y, z); rim.position.set(x + 10, y + 12, z - 14); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Klassenzimmer ----------
const woodTex = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(5); for (let y = 0; y < h; y += 32) { c.fillStyle = `hsl(30,${42 + r() * 10}%,${46 + r() * 8}%)`; c.fillRect(0, y, w, 30); c.fillStyle = "rgba(60,30,10,0.35)"; c.fillRect(0, y + 30, w, 2); } }, [5, 5]);
const wallM = M("#efe6d2", { roughness: 0.9 }), trimM = M("#5a7a8a", { roughness: 0.7 });
{ const fl = mesh(new THREE.PlaneGeometry(10.4, 10.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 })); fl.receiveShadow = true; ZONE.add(fl);
  plain(10.4, 3.6, 0.2, wallM, 0, 1.8, -5.1); plain(10.4, 3.6, 0.2, wallM, 0, 1.8, 5.1);
  // Fensterwand links (x = −5.1): Brüstung + Pfeiler + Sturz, Fenster mit Himmel
  plain(0.2, 1.0, 10.4, wallM, -5.1, 0.5, 0); plain(0.2, 0.7, 10.4, wallM, -5.1, 3.25, 0);
  for (const z of [-4.6, -1.6, 1.4, 4.6]) plain(0.2, 1.9, 0.8, wallM, -5.1, 1.95, z);
  const sky = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#7ab8ee"); g.addColorStop(1, "#cfe6f8"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#4a9a4a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 32, h - 10, 30, 0, 7); c.fill(); } });
  for (const z of [-3.1, -0.1, 2.9]) { const p = mesh(new THREE.PlaneGeometry(2.2, 1.9), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }), -5.25, 1.95, z); p.rotation.y = Math.PI / 2; ZONE.add(p); plain(0.06, 1.9, 0.06, trimM, -5.0, 1.95, z); }
  // rechte Wand mit Tür (z 2.2…3.6)
  plain(0.2, 3.6, 7.3, wallM, 5.1, 1.8, -1.45); plain(0.2, 3.6, 1.5, wallM, 5.1, 1.8, 4.35); plain(0.2, 1.2, 1.4, wallM, 5.1, 3.0, 2.9);
  plain(10.4, 0.2, 10.4, M("#f6f2ea"), 0, 3.7, 0);
  for (const z of [-2.5, 1.5]) for (const x of [-2.5, 2.5]) { const l = box(1.6, 0.06, 0.3, NEON("#fffaf0", 1.2)); l.position.set(x, 3.58, z); ZONE.add(l); }
  plain(10.4, 0.12, 0.06, trimM, 0, 0.06, -5.0); }
// Tafel mit Aufgaben + Uhr
const boardTex = canvasTex(1024, 400, (c, w, h) => { c.fillStyle = "#1f3a2e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a6a3a"; c.lineWidth = 22; c.strokeRect(0, 0, w, h);
  c.fillStyle = "#f4f2ee"; c.font = "64px 'Lilita One'"; c.fillText("MATHE-TEST", 60, 90); c.font = "44px 'Lilita One'"; ["1) 3x + 7 = 22", "2) √144 = ?", "3) 15 % von 80", "4) x² − 9 = 0"].forEach((s, i) => c.fillText(s, 80 + (i % 2) * 470, 190 + Math.floor(i / 2) * 110));
  c.strokeStyle = "#f4f2ee"; c.lineWidth = 4; c.beginPath(); c.moveTo(60, 110); c.lineTo(420, 110); c.stroke(); });
{ const b = mesh(new THREE.PlaneGeometry(5.6, 2.2), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.9 }), 0.4, 1.95, -4.98); ZONE.add(b); plain(5.6, 0.08, 0.2, M("#8a6a3a"), 0.4, 0.82, -4.92); }
const CLOCK = new THREE.Group(); { const f = cyl(0.36, 0.36, 0.06, M("#f4f2ee"), 32); f.rotation.x = Math.PI / 2; CLOCK.add(f); const rim = mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 32), M("#222")); CLOCK.add(rim);
  for (let i = 0; i < 12; i++) { const d = box(0.03, 0.07, 0.01, M("#222")); const a = i / 12 * Math.PI * 2; d.position.set(Math.sin(a) * 0.29, Math.cos(a) * 0.29, 0.035); d.rotation.z = -a; CLOCK.add(d); }
  const hand = (l, w, c) => { const g = new THREE.Group(); const b = box(w, l, 0.01, M(c)); b.position.y = l / 2 - 0.03; g.add(b); g.position.z = 0.045; CLOCK.add(g); return g; };
  CLOCK.userData = { h: hand(0.17, 0.03, "#222"), m: hand(0.25, 0.022, "#222"), s: hand(0.28, 0.01, "#c0392b") }; CLOCK.position.set(3.9, 3.0, -4.95); ZONE.add(CLOCK); }
// Pulte (je 2 Plätze) + Stühle
const ROWS = [-2.2, -0.6, 1.0, 2.6], TX = [-2.0, 2.0], SEATX = [-2.55, -1.45, 1.45, 2.55];
const deskM = M("#d8b888", { roughness: 0.5 }), legM = M("#4a5a6a", { roughness: 0.4, metalness: 0.5 }), chairM = M("#2e86c1", { roughness: 0.45 });
for (const z of ROWS) for (const x of TX) { plain(2.2, 0.06, 0.7, deskM, x, 0.76, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.025, 0.025, 0.74, legM, 8); l.position.set(x + sx * 1.0, 0.37, z + sz * 0.28); ZONE.add(l); } }
for (const z of ROWS) for (const x of SEATX) { plain(0.46, 0.05, 0.42, chairM, x, 0.47, z + 0.62); plain(0.46, 0.42, 0.05, chairM, x, 0.78, z + 0.85); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.02, 0.02, 0.46, legM, 6); l.position.set(x + sx * 0.2, 0.23, z + 0.62 + sz * 0.18); ZONE.add(l); } }
plain(1.8, 0.08, 0.8, M("#8a5a3a"), -2.6, 0.8, -4.0); plain(1.7, 0.75, 0.7, M("#7a4a2a"), -2.6, 0.38, -4.0);
// Poster + Pflanze + Mülleimer
{ const p = (txt, col, x, y, z, ry) => { const s = signMesh(txt, 1.0, 1.3, col, "#ffffff", 120, { border: "#ffffff" }); s.position.set(x, y, z); s.rotation.y = ry; ZONE.add(s); };
  p("π", "#c0392b", 5.0, 1.9, -3.4, -Math.PI / 2); p("E=mc²", "#2e86c1", 5.0, 1.9, -1.6, -Math.PI / 2); p("1+1", "#27ae60", -1.5, 2.1, 5.0, Math.PI);
  const pot = cyl(0.22, 0.18, 0.4, M("#c87a4a"), 16); pot.position.set(-4.5, 0.2, -4.5); ZONE.add(pot); const r = mulberry32(9); for (let i = 0; i < 8; i++) { const l = sph(0.2, M(["#2f8a3a", "#3aa04a"][i % 2]), 10); l.scale.set(0.6, 1.5, 0.3); l.position.set(-4.5 + (r() - 0.5) * 0.4, 0.75 + r() * 0.4, -4.5 + (r() - 0.5) * 0.4); l.rotation.set(r() - 0.5, r() * 6, r() - 0.5); ZONE.add(l); } }
// Test-Blatt (Aufgaben füllen sich), Stift, Mäppchen + Zettel
const paperC = document.createElement("canvas"); paperC.width = 360; paperC.height = 500; const paperT = new THREE.CanvasTexture(paperC); paperT.colorSpace = THREE.SRGBColorSpace; let paperLast = -1;
function paperDraw(u) { const q = Math.round(u * 40) / 40; if (q === paperLast) return; paperLast = q; const c = paperC.getContext("2d"); c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, 360, 500);
  c.strokeStyle = "#b8d0ee"; c.lineWidth = 2; for (let y = 60; y < 500; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(360, y); c.stroke(); }
  c.fillStyle = "#222"; c.font = "34px 'Lilita One'"; c.fillText("MATHE-TEST", 20, 44); c.font = "26px 'Lilita One'"; const tasks = ["1) 3x + 7 = 22", "2) √144 = ?", "3) 15 % von 80", "4) x² − 9 = 0"], ans = ["x = 5", "12", "12", "x = ±3"];
  tasks.forEach((s, i) => { const y = 110 + i * 96; c.fillStyle = "#222"; c.fillText(s, 20, y); const k = clamp(q * 4 - i); if (k > 0) { c.save(); c.beginPath(); c.rect(30, y + 8, 300 * k, 44); c.clip(); c.fillStyle = "#1f4ac0"; c.font = "34px 'Lilita One'"; c.fillText(ans[i], 40, y + 44); c.restore(); } });
  if (q < 0.01) { c.strokeStyle = "#555"; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(40 + i * 9, 150 + (i % 2) * 8); c.lineTo(52 + i * 9, 140); } c.stroke(); } paperT.needsUpdate = true; }
const PAPER = mesh(new THREE.PlaneGeometry(0.36, 0.5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: paperT, roughness: 0.8 }), 1.45, 0.795, 2.62); ZONE.add(PAPER); paperDraw(0);
const PAPER2 = mesh(new THREE.PlaneGeometry(0.36, 0.5).rotateX(-Math.PI / 2), M("#fbfaf4"), 2.55, 0.795, 2.62); ZONE.add(PAPER2);
const PEN = new THREE.Group(); { const b = cyl(0.012, 0.012, 0.18, M("#f1c40f"), 8); PEN.add(b); const tip = mesh(new THREE.ConeGeometry(0.012, 0.03, 8).rotateX(Math.PI), M("#222")); tip.position.y = -0.1; PEN.add(tip); ZONE.add(PEN); }
const CASE = new THREE.Group(); { const b = box(0.36, 0.08, 0.13, M("#ff7aa8"), 0.03); CASE.add(b); const z = box(0.34, 0.015, 0.02, M("#c0d0e0")); z.position.y = 0.04; CASE.add(z); CASE.position.set(1.15, 0.82, -0.75); CASE.rotation.y = 0.2; ZONE.add(CASE); }
const NOTE = new THREE.Group(); { const n = mesh(new THREE.PlaneGeometry(0.16, 0.11), new THREE.MeshStandardMaterial({ color: "#fff6a8", roughness: 0.8, side: THREE.DoubleSide })); n.rotation.x = -Math.PI / 2; NOTE.add(n); NOTE.visible = false; ZONE.add(NOTE); }
// Eingefrorene Dinge: Kreide, Fliege, Papierflieger, Nies-Tröpfchen, Staub
const CHALK = box(0.1, 0.03, 0.03, M("#f4f2ee")); ZONE.add(CHALK);
const FLY = new THREE.Group(); { const b = sph(0.035, M("#111"), 10); FLY.add(b); for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(0.06, 0.035), new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.6, side: THREE.DoubleSide })); w.position.set(s * 0.035, 0.02, 0); w.rotation.z = s * 0.4; FLY.add(w); } ZONE.add(FLY); }
const PLANE = new THREE.Group(); { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.25, -0.16, 0, -0.15, 0, 0.03, -0.12, 0, 0, 0.25, 0, 0.03, -0.12, 0.16, 0, -0.15], 3)); g.computeVertexNormals(); PLANE.add(mesh(g, new THREE.MeshStandardMaterial({ color: "#f8f8f8", side: THREE.DoubleSide, roughness: 0.8 }))); ZONE.add(PLANE); }
const DROPS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#cfeaff", roughness: 0.1, transparent: true, opacity: 0.8 }), 40); DROPS.frustumCulled = false; ZONE.add(DROPS);
const DUSTP = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.6 }), 160); DUSTP.frustumCulled = false; ZONE.add(DUSTP);
{ const r = mulberry32(31), m4 = new THREE.Matrix4(); for (let i = 0; i < 160; i++) { m4.compose(V(-4.5 + r() * 9, 0.4 + r() * 2.8, -4.5 + r() * 9), new THREE.Quaternion(), V(0.008, 0.008, 0.008)); DUSTP.setMatrixAt(i, m4); } }
// ---------- Flur + Pausenverkauf ----------
{ const tile = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? "#c8ccd0" : "#e4e6e8"; c.fillRect(x * 64, y * 64, 64, 64); } }, [8, 2]);
  const f = mesh(new THREE.PlaneGeometry(17, 4.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35 }), 13.6, 0.001, 3.2); f.receiveShadow = true; ZONE.add(f);
  const hw = M("#f2ead8", { roughness: 0.9 }); plain(17, 3.6, 0.2, hw, 13.6, 1.8, 5.5); plain(17, 3.6, 0.2, hw, 13.6, 1.8, 0.9); plain(17, 0.2, 4.6, M("#f6f2ea"), 13.6, 3.7, 3.2); plain(0.2, 3.6, 4.6, hw, 22.2, 1.8, 3.2);
  for (let i = 0; i < 12; i++) { const x = 6.2 + i * 0.7; plain(0.66, 1.9, 0.4, M(["#2e86c1", "#2a74a8"][i % 2], { roughness: 0.4, metalness: 0.3 }), x, 0.95, 5.2); plain(0.1, 0.25, 0.02, M("#ccc"), x + 0.2, 1.1, 4.99); }
  for (let i = 0; i < 4; i++) { const l = box(1.4, 0.06, 0.3, NEON("#fffaf0", 1.2)); l.position.set(7.5 + i * 4, 3.58, 3.2); ZONE.add(l); }
  // Theke + Auslage
  plain(0.7, 1.0, 3.6, M("#c0392b", { roughness: 0.5 }), 19.6, 0.5, 3.2); plain(0.9, 0.06, 3.8, M("#f4f2ee"), 19.6, 1.03, 3.2); plain(1.8, 3.4, 4.4, M("#f6e8d0"), 21.5, 1.7, 3.2);
  const sg = signMesh("PAUSENVERKAUF", 3.6, 0.7, "#c0392b", "#ffffff", 150, { border: "#ffffff" }); sg.position.set(20.55, 2.7, 3.2); sg.rotation.y = -Math.PI / 2; ZONE.add(sg); }
const pkL = new THREE.PointLight("#fff0d8", 4, 10, 1.3); pkL.position.set(18.5, 2.8, 3.2); ZONE.add(pkL);
const DON = []; { const kinds = [["#5a3020", 0], ["#ff8ab8", 1], ["#f4e8c8", 0]]; const r = mulberry32(44);
  for (let i = 0; i < 15; i++) { const g = new THREE.Group(); const k = kinds[i % 3]; const d = mesh(new THREE.TorusGeometry(0.09, 0.05, 12, 24).rotateX(Math.PI / 2), M("#d89a50", { roughness: 0.6 })); g.add(d);
    const ic = mesh(new THREE.TorusGeometry(0.09, 0.045, 10, 24, Math.PI * 2).rotateX(Math.PI / 2), M(k[0], { roughness: 0.3 })); ic.position.y = 0.022; ic.scale.y = 0.6; g.add(ic);
    if (k[1]) for (let s = 0; s < 10; s++) { const sp = box(0.025, 0.008, 0.008, M(["#f1c40f", "#2e86c1", "#27ae60", "#fff"][s % 4])); const a = r() * 6.28; sp.position.set(Math.cos(a) * 0.09, 0.05, Math.sin(a) * 0.09); sp.rotation.y = r() * 3; g.add(sp); }
    g.position.set(19.45 + (i % 3) * 0.22 - 0.22, 1.11, 1.9 + Math.floor(i / 3) * 0.6); g.userData.home = g.position.clone(); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); DON.push(g); } }
const COINS = Array.from({ length: 6 }, (_, i) => { const c = cyl(0.04, 0.04, 0.012, M("#e8c040", { metalness: 0.9, roughness: 0.3 }), 16); c.position.set(19.35 + (i % 3) * 0.05, 1.07 + Math.floor(i / 3) * 0.013, 4.6 + (i % 2) * 0.03); c.visible = false; ZONE.add(c); return c; });
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
mk("stop", "ZEIT GESTOPPT", "#9ad8ff", 5, 150); mk("crush", "CRUSH ♥", "#ff8ad8", 4, 200); mk("note1", "1+", "#7aff9a", 3, 260); mk("sek", "10 Sek.", "#ffe14a", 3.6, 200);
mk("crash", "KRISE!", "#ff4a4a", 4, 210); mk("nie", "NIE EINGEFROREN", "#ff4a4a", 5, 112); mk("nein", "NEIN!", "#ff4a4a", 3.4, 240); mk("jungs", "Jungs …", "#ffffff", 4, 200); mk("later", "Lösungen? Später.", "#ffe14a", 5, 130);
{ const s = signMesh("Pause?\n– Reihe 4", 3.2, 2.0, "#fff6a8", "#2a2a44", 140, { border: "#e8d870" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS.zettel = s; }
// Schnipp-Effekt: Lichtring an der Hand + Zeitwelle durch den Raum
const SNAPRING = mesh(new THREE.TorusGeometry(1, 0.06, 10, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe8ff").multiplyScalar(2.2), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); ZONE.add(SNAPRING);
const WAVE = mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: "#9ad0ff", transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })); ZONE.add(WAVE);
const SPARK = Array.from({ length: 10 }, () => { const g = glow("#dff4ff", 0.12, 0); ZONE.add(g); return g; });
// ---------- Kontaktschatten ----------
const blobT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });
function blob(x, z, sx, sz, y = 0.004) { const b = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobM, x, y, z); b.scale.set(sx, 1, sz); b.renderOrder = 1; ZONE.add(b); return b; }
for (const z of ROWS) for (const x of TX) blob(x, z, 2.6, 1.1);
for (const z of ROWS) for (const x of SEATX) blob(x, z + 0.65, 0.7, 0.7);
blob(19.6, 3.2, 1.3, 4.0); blob(-2.6, -4.0, 2.2, 1.1);
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 201, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const NB = tagShadow(makeBlock({ seed: 202, top: "#27ae60", pants: "#1f2a44", shoe: "#1c1c20", skin: "#c99772", hair: "#1a1410", hairStyle: "curls", glasses: true, scale: 0.39 }, ZONE));
const LEHRER = tagShadow(makeBlock({ seed: 203, top: "#8a6a4a", pants: "#3a3228", shoe: "#3a2a1a", skin: "#e8b898", hair: "#9a9a9a", hairStyle: "bald", mustache: true, glasses: true, scale: 0.47 }, ZONE));
const MARIE = tagShadow(makeBlock({ seed: 204, female: true, top: "#ff7aa8", pants: "#2e4a7a", shoe: "#f4f2ee", skin: "#f0c8a8", hair: "#6a3a1a", hairStyle: "long", scale: 0.38 }, ZONE));
const VERK = tagShadow(makeBlock({ seed: 205, female: true, top: "#f4f2ee", pants: "#3a3a44", shoe: "#111", skin: "#d9a582", hair: "#c8a060", hairStyle: "bun", scale: 0.45 }, ZONE));
const EXTRA = [206, 207, 208, 209, 210, 211, 212, 213, 214].map((s) => tagShadow(makeBlock({ ...randomLook(s), scale: 0.37 + (s % 3) * 0.015 }, ZONE)));
// =====================================================================
// Video 124 „Zeit stoppen“ – Figuren, Effekte, Kamera (reine Funktion von t)
// Klasse: Tafel bei z −5, du sitzt Reihe 4 (x 1.45, z 3.2), Marie Reihe 2 (x 1.45, z 0), Pausenverkauf im Flur bei x ≈ 19.
// =====================================================================
const ALL = [DU, NB, LEHRER, MARIE, VERK, ...EXTRA];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; c.phone.visible = false; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function aimArm(c, i, P) { c.root.updateMatrixWorld(true); const S = c.arms[i].getWorldPosition(V(0, 0, 0)); const d = P.clone().sub(S); const q = c.root.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(q).normalize(); c.arms[i].quaternion.setFromUnitVectors(V(0, -1, 0), d); }
const speaking = (who, t) => TALK.some((w) => w.who === who && t >= w.s && t <= w.e + 0.05);
// Zeit: eingefroren zwischen Schnipp (s4) und Schnipp zurück; im Loop (s25 „und er auch“) friert es wieder ein
const FR = (t) => IN(T.schnipp, T.schnipp2, t) || t >= T.erauch;
const TF = (t) => (IN(T.schnipp, T.schnipp2, t) ? T.schnipp : t >= T.erauch ? T.erauch : t - (t >= T.schnipp2 ? T.schnipp2 - T.schnipp : 0));   // Welt-Uhr der Eingefrorenen
const PI = Math.PI;
// Sitzen: Hüfte auf dem Stuhl (Sitzfläche 0.5), Beine nach vorne unter den Tisch
function sit(c, x, z, yaw = PI) { show(c); c.root.position.set(x, 0.5 - 0.8 * c.sc, z); c.root.rotation.y = yaw; c.legs.forEach((l, i) => (l.rotation.x = -1.42 + (i ? 0.06 : 0))); return c; }
const seatZ = (r) => ROWS[r] + 0.58;
const tipOn = (x, z) => V(x, 0.81, z);
function write(c, t, x, z, k = 1) { const P = tipOn(x + Math.sin(t * 9) * 0.05 * k, z + Math.sin(t * 5.3) * 0.03 * k); aimArm(c, 1, P); c.arms[0].rotation.set(-1.05, 0, 0.35); c.neck.rotation.x = 0.45; return P; }
const CLASS = [[0, -2.55, 0], [1, -1.45, 1], [2, 2.55, 1], [3, -2.55, 2], [4, 1.45, 0], [5, -1.45, 3]];   // [Extra, x, Reihe]
function walkTo(c, t, t0, t1, pts, base = 0) { const u = clamp((t - t0) / (t1 - t0)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const p = P.getPoint(ease.io(u)), tg = P.getTangent(Math.min(0.999, ease.io(u) + 0.001));
  show(c); c.root.position.set(p.x, base, p.z); c.root.rotation.y = Math.atan2(tg.x, tg.z); if (u > 0 && u < 1) walkPose(c, t * 11, 1); return u; }
// ---------- Cartoon-Animationshelfer: Ausholen, Überschwingen, weiche Übergänge ----------
const backOut = (u) => { const c1 = 1.70158, c3 = c1 + 1; u = clamp(u); return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const sm2 = (a, b, t) => smooth(a, b, t);
function setArm(c, i, x, y, z) { c.arms[i].rotation.set(x, y, z); }
function mixArm(c, i, A, B, u) { c.arms[i].rotation.set(lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)); }
// Schnipsen: Arm hoch (Ausholen), kurz zurück, Flick nach vorn mit Überschwingen, dann sinkt er weich
function snapPose(c, t, ts, rest = [-1.0, 0, -0.1]) { const u = t - ts; if (u < -0.6 || u > 1.3) return false;
  const UP = [-2.05, 0, -0.55], BACK = [-2.35, 0, -0.75], FLICK = [-1.75, 0, -0.35];
  if (u < -0.15) mixArm(c, 1, rest, UP, ease.io(clamp((u + 0.6) / 0.45)));
  else if (u < 0) mixArm(c, 1, UP, BACK, ease.out(clamp((u + 0.15) / 0.15)));
  else if (u < 0.5) mixArm(c, 1, BACK, FLICK, backOut(clamp(u / 0.18)));
  else mixArm(c, 1, FLICK, rest, ease.io(clamp((u - 0.5) / 0.8)));
  const sq = u > 0 && u < 0.35 ? Math.sin(u / 0.35 * PI) : 0; c.root.scale.y *= 1 - 0.05 * sq; c.neck.rotation.x += -0.12 * sq + (u < 0 && u > -0.15 ? 0.08 : 0);
  c.expr = u < 0 ? "squint" : "smile"; return true; }
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); NOTE.visible = false; PEN.visible = false;
  const tf = TF(t), fr = FR(t);
  CLASS.forEach(([i, x, r]) => { const c = sit(EXTRA[i], x, seatZ(r)); write(c, tf + i, x - 0.05, ROWS[r] + 0.1, 0.6); if (i === 2 && tf < T.schnipp) c.neck.rotation.y = 0.3; });
  EXTRA[3].arms[1].rotation.set(-2.6, 0, -0.2); EXTRA[3].neck.rotation.set(0, 0.2, 0); EXTRA[3].expr = "smile";
  // Lehrer: holt Luft zum Niesen (eingefroren), niest nach dem Zurückschnippen
  { const L = at(LEHRER, -0.6, 0, -3.9, 0.15); const pre = smooth(T.s0 + 1.0, T.schnipp, tf); L.arms[1].rotation.set(-2.2 + pre * 0.5, 0, -0.3); L.arms[0].rotation.set(-0.4 - pre * 1.0, 0, 0.4);
    L.neck.rotation.x = -0.35 * pre; L.expr = pre > 0.3 ? "squint" : "angry"; L.closed = pre * 0.8;
    const sneeze = T.schnipp2 + 0.7; if (t >= sneeze && !fr) { const k = clamp((t - sneeze) / 0.4); L.neck.rotation.x = -0.35 + 0.9 * Math.sin(PI * k); L.root.rotation.x = 0.15 * Math.sin(PI * k); L.expr = k < 1 ? "shock" : "neutral"; L.closed = k < 1 ? 1 : 0; } }
  // Marie: eingefroren mitten im Lachen; findet den Zettel, dreht sich weich um, lächelt
  { const m = sit(MARIE, 1.45, seatZ(1)); m.expr = "laugh"; m.neck.rotation.set(0.05, 0.55, 0); m.arms[0].rotation.set(-1.0, 0, 0.3); m.arms[1].rotation.set(-1.3, 0, -0.2);
    if (IN(T.nein, T.s8, t)) m.expr = "laugh";
    if (t >= T.s11 && !fr) { const f = smooth(T.findet - 0.2, T.findet + 0.5, t), d = smooth(T.dreht - 0.1, T.dreht + 0.7, t);
      m.arms[1].rotation.set(-1.3 - 0.45 * f * (1 - d), 0, -0.2); m.neck.rotation.set(0.35 * f * (1 - d), lerp(0.55, 2.2, ease.io(d)), 0); m.root.rotation.y = PI + 0.9 * backOut(d) * (d > 0 ? 1 : 0);
      m.expr = t > T.laechelt ? "smile" : f > 0.5 ? "shock" : "neutral"; m.closed = t > T.laechelt ? 0.35 : 0; }
    if (t >= T.s12 && !fr) { m.root.rotation.y = PI + 0.9; m.neck.rotation.set(0, 2.2, 0); m.expr = "smile"; m.closed = 0.3; } }
  // Sitznachbar: tut eingefroren, aber seine Augen folgen dir (für Zweitgucker), am Ende beugt er sich rüber
  { const n = sit(NB, 2.55, seatZ(3)); write(n, tf + 0.7, 2.5, 2.62, 1); n.expr = "smile";
    if (fr && t < T.s10) { const dp = DU.root.position; n.neck.rotation.y = clamp(Math.atan2(dp.x - 2.55, dp.z - seatZ(3)) - PI, -0.9, 0.9) * smooth(T.s4, T.s5, t); }
    if (t >= T.s12 && t < T.erauch) { const l = backOut(smooth(T.s12 + 0.4, T.fluestert + 0.3, t)); n.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.2 : 0.2)); n.root.rotation.z = 0.35 * l; n.root.position.x -= 0.18 * l; n.neck.rotation.set(0, -0.9 * l, 0.2 * l); n.expr = t > T.nie ? "smile" : "squint"; n.closed = t > T.nie ? 0.3 : 0; }
    if (t >= T.s16) { n.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.2 : 0.2)); n.neck.rotation.set(0, -0.6, 0); snapPose(n, t, T.erauch, [-0.6, 0, -0.2]); n.expr = "smile"; } }
  // Du
  const d = DU, home = [1.45, seatZ(3)];
  const walking = IN(T.crush, T.s9 + 0.9, t);
  if (!walking) {
    sit(d, ...home); const P = write(d, t, 1.4, 2.62, t < T.s1 ? 0.3 : 1); d.expr = "fear";
    if (t < T.s1) { const dr = smooth(T.nichts - 0.2, T.nichts + 0.3, t); d.neck.rotation.x = 0.45 + 0.25 * dr; d.closed = 0.3 * dr; }
    if (IN(T.s1, T.crush, t)) { d.arms[0].rotation.set(-1.05, 0, 0.35); d.neck.rotation.set(0.1, 0, 0); const lr = smooth(T.steht, T.steht + 0.6, t); d.expr = "smile";
      if (!snapPose(d, t, T.schnipp)) d.arms[1].rotation.set(-1.0, 0, -0.1); d.neck.rotation.y = lr * Math.sin((t - T.steht) * 1.4) * 0.6;
      if (IN(T.loesungen - 0.1, T.crush, t)) { const w = smooth(T.loesungen, T.loesungen + 0.3, t); d.neck.rotation.set(0.4 * w, 0, 0); d.arms[1].rotation.set(-1.0 - 0.8 * Math.sin(PI * clamp((t - T.loesungen - 0.4) / 0.5)), 0, -0.1 - 0.6 * Math.sin(PI * clamp((t - T.loesungen - 0.4) / 0.5))); } }
    if (t >= T.s9 + 0.9 && t < T.s10) { // Turbo-Abschreiben
      const fz = (t - T.s9) * 3; d.arms[1].rotation.x += Math.sin(t * 40) * 0.12; d.neck.rotation.set(0.45 + Math.sin(t * 20) * 0.04, Math.sin(t * 9) * 0.15, 0); d.expr = "squint"; PEN.visible = true; PEN.position.copy(P).add(V(0, 0.08, 0)); PEN.rotation.set(0.4, 0, 0.3 + Math.sin(t * 40) * 0.3);
      if (t > T.fertig) { const up = backOut(smooth(T.fertig, T.fertig + 0.35, t)); d.arms.forEach((a, i) => a.rotation.set(-2.7 * up - 0.5 * (1 - up), 0, i ? -0.4 : 0.4)); d.neck.rotation.set(-0.15, 0, 0); d.expr = "laugh"; PEN.visible = false; } }
    if (IN(T.s10, T.s12, t)) { d.arms[0].rotation.set(-1.05, 0, 0.35); d.expr = "smile"; if (!snapPose(d, t, T.schnipp2)) d.arms[1].rotation.set(-1.0, 0, -0.1);
      if (t >= T.s11) { d.neck.rotation.set(0, 0, 0); d.expr = t > T.laechelt ? "laugh" : "smile"; d.closed = t > T.laechelt ? 0.4 : 0; } }
    if (IN(T.s12, T.s15, t)) { const sh = smooth(T.gesehen - 0.3, T.gesehen + 0.1, t); d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, i ? -0.1 : 0.1)); d.neck.rotation.set(0, 0.2 + 0.7 * backOut(sh), 0); d.expr = sh > 0.5 ? (t > T.nie ? "fear" : "shock") : "smile"; d.root.position.y += 0.03 * Math.sin(PI * clamp((t - T.gesehen) / 0.3)); }
    if (IN(T.s15, T.s16, t)) { d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, i ? -0.1 : 0.1)); d.neck.rotation.set(0, 0.6, 0); d.expr = "squint"; }
    if (t >= T.s16) { d.arms[0].rotation.set(-1.05, 0, 0.35); d.expr = "smile"; if (!snapPose(d, t, T.woche + 1.6)) d.arms[1].rotation.set(-1.0, 0, -0.1); if (t > T.erauch) { d.expr = "shock"; d.neck.rotation.y = 0.8 * backOut(smooth(T.erauch, T.erauch + 0.4, t)); } }
  } else {
    const side = V(0.5, 0, -0.05);   // neben Marie (Gang)
    if (t < T.s9) { const u = walkTo(d, t, T.crush, T.s5 - 0.15, [V(1.45, 0, 3.5), V(0.45, 0, 3.0), V(0.45, 0, 0.8), side]);
      if (u >= 1) { d.root.position.copy(side); d.root.rotation.y = PI / 2; d.expr = "smile";
        if (IN(T.s5, T.s6, t)) { const tc = backOut(smooth(T.s5, T.s5 + 0.5, t)); d.root.rotation.y = lerp(PI / 2, -0.25, tc); d.expr = "squint"; d.brows.forEach((b) => (b.position.y += 0.02)); const pt = smooth(T.jungs, T.jungs + 0.3, t); d.arms[1].rotation.set(-1.6 * pt, 0, -0.1); if (t > T.machen) { d.expr = "smile"; d.closed = 0.5; } }
        if (IN(T.s6, T.s7, t)) { const lean = ease.io(smooth(T.naeher - 0.2, T.nah + 0.8, t)); d.root.rotation.x = 0.38 * lean; d.root.position.x += 0.12 * lean; d.expr = "neutral"; d.closed = 0.75 * lean; d.mouth.scale.x = 0.5; d.arms.forEach((a, i) => a.rotation.set(-0.4 - 0.3 * lean, 0, i ? -0.2 : 0.2)); }
        if (IN(T.s7, T.s8, t)) { const b = smooth(T.nein - 0.05, T.nein + 0.35, t); d.root.rotation.x = 0.38 * (1 - backOut(b)); d.root.position.x -= 0.25 * backOut(b); d.expr = "angry"; d.neck.rotation.y = Math.sin((t - T.nein) * 18) * 0.4 * clamp(1 - (t - T.nein) / 1.0); d.arms.forEach((a, i) => a.rotation.set(-2.3 * b, 0, i ? -0.9 : 0.9)); }
        if (IN(T.s8, T.s9, t)) { d.root.rotation.y = PI / 2 + 0.6; d.expr = "smile"; const ins = smooth(T.zettel, T.zettel + 0.9, t); const Pc = CASE.position.clone().add(V(0, 0.12 + 0.2 * (1 - ease.io(ins)), 0)); aimArm(d, 1, Pc); NOTE.visible = t > T.zettel - 0.6; NOTE.position.copy(Pc); NOTE.rotation.set(0, 0.2, 0.3 * (1 - ins)); } } }
    else { walkTo(d, t, T.s9, T.s9 + 0.9, [side, V(0.45, 0, 1.2), V(0.45, 0, 3.0), V(1.45, 0, 3.5)], ease.out); d.expr = "laugh"; }
  }
  if (speaking("B", t)) NB.talk = 0.15 + Math.abs(Math.sin(t * 12)) * 0.35;
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, c === DU || c === NB ? t : tf); });
}
function handW(c) { c.root.updateMatrixWorld(true); return c.arms[1].localToWorld(V(0, -1.0, 0)); }
function fx(t) {
  const tf = TF(t), fr = FR(t), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  { const s = 15 * 60 + 8 * 3600 + tf * 6; const U = CLOCK.userData; U.s.rotation.z = -(s % 60) / 60 * Math.PI * 2; U.m.rotation.z = -(s / 60 % 60) / 60 * Math.PI * 2; U.h.rotation.z = -(s / 3600 % 12) / 12 * Math.PI * 2; }
  paperDraw(smooth(T.s9 + 1.0, T.fertig, t));
  { const t0 = T.schnipp - 0.28, u = Math.max(0, tf - t0); const y = Math.max(0.02, 1.55 - 4.9 * u * u); CHALK.position.set(-0.2 + u * 0.3, y, -3.55 + u * 0.4); CHALK.rotation.set(u * 9, u * 5, 0); CHALK.visible = true; if (t < t0) CHALK.position.set(-0.32, 1.55, -3.55); }
  { const a = tf * 7; FLY.position.set(1.45 + Math.cos(a) * 0.45, 1.55 + Math.sin(tf * 3) * 0.12, seatZ(1) - 0.1 + Math.sin(a) * 0.45); FLY.rotation.y = -a; FLY.children.slice(1).forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.4 + (fr ? 0 : Math.sin(t * 90) * 0.5)))); }
  { const u = ((tf + 1.5) * 0.22) % 1.4; PLANE.visible = u > 0 && u < 1; PLANE.position.set(lerp(-2.6, 3.8, u), 2.0 + Math.sin(u * 3.1) * 0.5, lerp(2.0, -2.2, u)); PLANE.rotation.set(0, Math.atan2(6.4, -4.2), Math.sin(u * 6) * 0.3); }
  { const u = t - T.schnipp2 - 0.75; for (let i = 0; i < 40; i++) { const r = mulberry32(i + 3), a = (r() - 0.5) * 1.2, b = (r() - 0.3) * 0.6, sp = 2 + r() * 3; const on = u > 0 && u < 1.2 && !fr;
      m4.compose(V(-0.55 + Math.sin(a) * sp * u, 2.05 + b * sp * u - 2 * u * u, -3.6 + Math.cos(a) * sp * u), q, V(on ? 0.012 : 0, on ? 0.012 : 0, on ? 0.012 : 0)); DROPS.setMatrixAt(i, m4); } DROPS.instanceMatrix.needsUpdate = true; }
  { const r = mulberry32(31); for (let i = 0; i < 160; i++) { const p = V(-4.5 + r() * 9, 0.4 + r() * 2.8, -4.5 + r() * 9); p.x += Math.sin(tf * 0.4 + i) * 0.15; p.y += Math.sin(tf * 0.3 + i * 2) * 0.1; const s = (fr ? 0.012 : 0.008); m4.compose(p, q, V(s, s, s)); DUSTP.setMatrixAt(i, m4); } DUSTP.instanceMatrix.needsUpdate = true; DUSTP.material.opacity = fr ? 0.9 : 0.5; }
  DON.forEach((g) => (g.visible = false)); COINS.forEach((c) => (c.visible = false));
  // Schnipp-Ring + Zeitwelle (Freeze: Welle wächst; Zurückschnippen: Welle zieht sich zusammen)
  SNAPRING.material.opacity = 0; WAVE.material.opacity = 0; SPARK.forEach((s) => (s.material.opacity = 0));
  for (const [ts, who, dir] of [[T.schnipp, DU, 1], [T.schnipp2, DU, -1], [T.woche + 1.6, DU, 0], [T.erauch, NB, 1]]) { const u = t - ts; if (u < 0 || u > 1.6) continue; const H = handW(who);
    if (u < 0.5) { const k = ease.out(u / 0.5); SNAPRING.position.copy(H); SNAPRING.quaternion.copy(camera.quaternion); SNAPRING.scale.setScalar(0.04 + 0.5 * k); SNAPRING.material.opacity = 1 - k; SPARK.forEach((s, i) => { const a = i / SPARK.length * 6.28; s.position.copy(H).add(V(Math.cos(a), Math.sin(a), 0).applyQuaternion(camera.quaternion).multiplyScalar(0.05 + 0.35 * k)); s.material.opacity = 1 - k; s.scale.setScalar(0.12 * (1 - k)); }); }
    if (dir !== 0) { const k = clamp(u / 1.4); const R = dir > 0 ? 0.2 + 14 * ease.out(k) : 14 * (1 - ease.in(k)) + 0.2; WAVE.position.copy(H); WAVE.scale.setScalar(R); WAVE.material.opacity = 0.28 * Math.sin(PI * k); } }
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0.8, r: o.r || 8 });
const CL = { sun: [0, 0, 0], fill: 0.9, r: 7 };
const LK = (x, y, z) => V(x, y, z);
function orbit(lt, d, c, az0, az1, D0, D1, el = 0.3, fov = 50) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(c.x + Math.sin(a) * D * Math.cos(el), c.y + Math.sin(el) * D, c.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
const DUC = () => LK(1.45, 1.05, 3.1), MAC = () => LK(1.1, 1.0, 0.0), NBC = () => LK(2.0, 1.05, 3.1);
const sg = (k, t, t0, ny = 0.62, f = 0.6) => { if (t > t0) camSign(SIGNS[k], 0, ny, f, (t - t0) / 0.3); };
const punch = (t, ts, k = 9) => { if (IN(ts - 0.05, ts + 0.5, t)) { camera.fov -= k * Math.sin(PI * clamp((t - ts + 0.05) / 0.55)); camera.updateProjectionMatrix(); } };
// 0) Hook: Flug über die Klasse auf dich
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(-3.5, 3.2, -3.5), LK(-0.6, 2.6, -0.2), LK(0.4, 2.1, 1.0)], [LK(0, 1.2, 0), LK(1.45, 1.0, 2.8), DUC()], ease.io, 62, 52); hand(t, 0.006); sg("crash", t, T.nichts, 0.66, 0.5); }, CL);
// 1) Schnipp: Halbtotale von vorn, Punch-in beim Schnipsen
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, DUC(), PI + 0.45, PI + 0.25, 2.9, 2.6, 0.28, 50); punch(t, T.schnipp); if (IN(T.schnipp, T.schnipp + 0.25, t)) shakeCam(t, 0.015); sg("stop", t, T.steht, 0.66, 0.66); }, CL);
// 2) Frage-Banner: Kamera steigt über die eingefrorene Klasse
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(1.0, 2.6, 4.6), LK(0.5, 3.4, 3.5)], [DUC(), LK(0.3, 0.8, 0)], ease.io, 52, 60), CL);
// 3) Eingefroren: Kreide in der Luft, Lehrer im Niesen; „gleich“ → kurzer Blick auf den Nachbarn
shot(T.s3, T.s4, (lt, t, d) => { if (t < T.gleich) camSpline(t - T.s3, T.gleich - T.s3, [LK(1.9, 1.4, -0.9), LK(1.0, 1.5, -1.3)], [LK(-0.4, 1.3, -3.7)], ease.out, 44, 48); else camSpline(t - T.gleich, T.s4 - T.gleich, [LK(3.6, 1.6, 1.0), LK(3.4, 1.5, 2.2)], [NBC(), NBC()], ease.out, 46, 40); }, CL);
// 4) Lösungen? Später → du stehst auf und gehst zu Marie (Kamera fährt mit)
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.crush) orbit(t - T.s4, T.crush - T.s4, DUC(), PI + 0.6, PI + 0.4, 2.8, 2.6, 0.3, 50); else camSpline(t - T.crush, T.s5 - T.crush, [LK(-0.8, 2.3, 3.6), LK(-1.0, 2.0, 1.4)], [LK(0.6, 1.0, 2.6), LK(1.0, 1.0, 0.1)], ease.io, 54, 50);
  sg("later", t, T.loesungen, 0.66, 0.6); if (t > T.crush) { SIGNS.later.visible = false; sg("crush", t, T.crush + 0.2, 0.66, 0.5); } }, CL);
// 5) „Jungs …“: Kamera direkt vor dir, du schaust rein
shot(T.s5, T.s6, (lt, t, d) => { orbit(lt, d, LK(0.6, 1.0, 0.0), -0.3, -0.15, 2.9, 2.6, 0.22, 48); sg("jungs", t, T.jungs, 0.66, 0.45); }, CL);
// 6) Näher … : Seitenprofil, langsamer Push
shot(T.s6, T.s7, (lt, t, d) => orbit(lt, d, LK(1.0, 1.0, 0.0), PI - 0.75, PI - 0.45, 3.0, 2.5, 0.35, 50), CL);
// 7) Nein!: schneller Rückzug der Kamera mit Ruck
shot(T.s7, T.s8, (lt, t, d) => { orbit(lt, d, LK(0.9, 1.0, 0.0), -2.6, -2.8, 2.6, 3.3, 0.2, 50); if (IN(T.nein, T.nein + 0.3, t)) shakeCam(t, 0.02); sg("nein", t, T.nein, 0.66, 0.42); }, CL);
// 8) Zettel ins Mäppchen: Detail von oben
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(0.4, 1.8, -2.0), LK(0.6, 1.7, -1.8)], [LK(0.9, 0.95, -0.4)], ease.sine, 50, 46); sg("zettel", t, T.reihe - 0.3, 0.62, 0.62); }, CL);
// 9) Turbo-Abschreiben: Draufsicht aufs Blatt, „10 Sek.“
shot(T.s9, T.s10, (lt, t, d) => { if (t < T.s9 + 0.9) camSpline(t - T.s9, 0.9, [LK(-0.6, 2.2, 1.2), LK(-0.4, 2.1, 2.0)], [LK(0.5, 1.0, 1.8), LK(1.45, 0.9, 2.9)], ease.io, 54, 50);
  else { const c = LK(1.42, 0.8, 2.75); const a = lerp(-0.3, 0.5, ease.io(clamp((t - T.s9 - 0.9) / (T.s10 - T.s9 - 0.9)))); camera.position.set(c.x + Math.sin(a) * 0.8, 2.05, c.z - 1.85 + Math.cos(a) * 0.1); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = 48; camera.updateProjectionMatrix(); hand(t, 0.01); }
  sg("sek", t, T.fertig, 0.62, 0.45); }, CL);
// 10) Zurück + Schnipp: Totale, Zeit läuft
shot(T.s10, T.s11, (lt, t, d) => { orbit(lt, d, DUC(), PI - 0.9, PI - 0.5, 3.4, 3.0, 0.3, 52); punch(t, T.schnipp2); if (IN(T.schnipp2, T.schnipp2 + 0.25, t)) shakeCam(t, 0.015); }, CL);
// 11) Marie findet den Zettel, dreht sich, lächelt
shot(T.s11, T.s12, (lt, t, d) => camSpline(lt, d, [LK(0.3, 1.7, -2.9), LK(0.5, 1.8, -3.1)], [MAC(), LK(1.3, 1.0, 1.4)], ease.io, 52, 56), CL);
// 12) Alles perfekt … Nachbar beugt sich rüber
shot(T.s12, T.s13, (lt, t, d) => orbit(lt, d, LK(2.0, 1.05, 3.1), -2.45, -2.6, 3.4, 3.0, 0.4, 50), CL);
// 13) „Ich hab alles gesehen.“: Gegenschuss auf den Nachbarn
shot(T.s13, T.s14, (lt, t, d) => orbit(lt, d, NBC(), -2.3, -2.45, 3.6, 3.3, 0.15, 48), CL);
// 14) Er war nie eingefroren: Froschperspektive, rotes Schild
shot(T.s14, T.s15, (lt, t, d) => { orbit(lt, d, NBC(), -2.75, -2.6, 3.4, 3.1, 0.12, 56); shakeCam(t, 0.006); sg("nie", t, T.nie, 0.62, 0.68); }, CL);
// 15) Kommentarfrage: hohe Totale
shot(T.s15, T.s16, (lt, t, d) => camSpline(lt, d, [LK(4.0, 3.1, 4.6), LK(3.2, 3.2, 3.2)], [LK(0.3, 0.8, 0.5)], ease.sine, 60, 58), CL);
// 16) Loop: beide schnippen – Freeze
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, NBC(), -2.5, -2.8, 3.4, 3.0, 0.2, 50); punch(t, T.erauch); if (IN(T.erauch, T.erauch + 0.25, t)) shakeCam(t, 0.02); }, CL);
// 17) Outro: raus durch die Tür
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(4.6, 2.4, 4.4), LK(6.4, 2.4, 4.0), LK(9.5, 2.6, 3.6)], [LK(1.9, 1.0, 2.9), LK(1.6, 1.1, 2.6), LK(2.0, 1.4, 2.8)], ease.io, 50, 56), CL);
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.1; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.38;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t);
  const fr = FR(t);
  ZONE.background.set("#bcd8f0"); ZONE.fog.color.set(fr ? "#c8d8f0" : "#efe6d8"); ZONE.fog.density = 0.006;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r); sun.intensity = 3.4; hemi.intensity = 0.45; rim.intensity = 1.4;
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.45)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.01 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(true); fx(t);
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (fr) { g.sat.value = 0.5; g.warm.value = -0.45; g.vig.value = 0.55; }
  if (IN(T.s6, T.s7, t)) { g.vig.value = 0.6; g.warm.value = 0.25; g.sat.value = 0.75; }   // „Näher …“: rosa-warm, Vignette
  for (const k of [T.schnipp, T.schnipp2, T.erauch]) if (IN(k, k + 0.3, t)) { g.flash.value = 0.75 * (1 - (t - k) / 0.3); g.flashCol.value.set("#d8ecff"); g.rgb.value = 0.6 * (1 - (t - k) / 0.3); }
  if (IN(T.nein, T.nein + 0.25, t)) { g.flash.value = 0.4 * (1 - (t - T.nein) / 0.25); g.flashCol.value.set("#ffffff"); }
  if (IN(T.nie, T.nie + 0.25, t)) { g.flash.value = 0.5 * (1 - (t - T.nie) / 0.25); g.flashCol.value.set("#ff6060"); }
  camera.near = 0.02; camera.far = 400; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.9; renderer.toneMappingExposure = 1.0;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
