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
// ZONE (Video 125 „Autobahn-Mythos“): sechs Sets, je 200 m auseinander (Nebel trennt sie)
//   Garten x 0 · Karte x 200 · Straße 1933 x 400 · Auto-Ausstellung x 600 · Autobahn x 800 (entlang z) · Gedenken x 1000
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.5;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#dfe8f0"), 0.01); ZONE.background = new THREE.Color("#bcd8f0");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), blobM); b.position.y = 0.006; b.renderOrder = 1; ZONE.add(b); c.blob = b; return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const hemi = new THREE.HemisphereLight("#dfeaff", "#5a4a3a", 0.5); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe0b0", 3.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4;
const rim = new THREE.DirectionalLight("#9ac8ff", 1.4); ZONE.add(rim, rim.target);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 10) { sun.target.position.set(x, y, z); sun.position.set(x - 20, y + 16, z + 8); rim.target.position.set(x, y, z); rim.position.set(x + 10, y + 12, z - 14); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
const PI = Math.PI;
// ---------- Kontaktschatten ----------
const blobT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
var blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });
function blob(x, z, sx, sz, y = 0.004) { const b = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobM, x, y, z); b.scale.set(sx, 1, sz); b.renderOrder = 1; ZONE.add(b); return b; }
const grassTex = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(3); c.fillStyle = "#5aa040"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `hsl(${95 + r() * 20},${45 + r() * 15}%,${32 + r() * 16}%)`; c.fillRect(r() * w, r() * h, 2, 5); } }, [40, 40]);
const grassM = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 });
function ground(x, z, w, d, m = grassM) { const g = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, x, 0, z); g.receiveShadow = true; ZONE.add(g); return g; }
const inst = instancer(ZONE);
function tree(x, z, s = 1, seed = 1) { const r = mulberry32(seed); inst.add("trunk", new THREE.CylinderGeometry(0.12, 0.18, 1, 8), M("#6a4a2a"), V(x, 0.9 * s, z), null, V(s, 1.8 * s, s));
  for (let i = 0; i < 4; i++) inst.add("crown", new THREE.IcosahedronGeometry(1, 1), M("#3f8a36", { roughness: 0.9, flatShading: true }), V(x + (r() - 0.5) * 0.9 * s, (2.3 + r() * 0.9) * s, z + (r() - 0.5) * 0.9 * s), null, V(s * (0.8 + r() * 0.4), s * (0.8 + r() * 0.4), s * (0.8 + r() * 0.4)), ["#3f8a36", "#4a9a3e", "#357a30"][i % 3]); }
function poplar(x, z, s = 1) { inst.add("trunk", new THREE.CylinderGeometry(0.12, 0.18, 1, 8), M("#6a4a2a"), V(x, 0.8 * s, z), null, V(s, 1.6 * s, s)); inst.add("pop", new THREE.SphereGeometry(1, 12, 10), M("#4a8a3a", { roughness: 0.9 }), V(x, 3.6 * s, z), null, V(0.9 * s, 3 * s, 0.9 * s)); }
// ---------- Autos ----------
const wheelG = new THREE.CylinderGeometry(1, 1, 1, 20).rotateZ(Math.PI / 2), tyreM = M("#151515", { roughness: 0.8 }), hubM = M("#d8d8d8", { metalness: 0.9, roughness: 0.3 }), glassM = M("#22303e", { roughness: 0.1, metalness: 0.6 });
function wheels(g, xs, zs, r, w = 0.24) { const W = []; for (const x of xs) for (const z of zs) { const wh = new THREE.Group(); wh.add(mesh(wheelG, tyreM)); wh.children[0].scale.set(w, r, r); const h = mesh(wheelG, hubM); h.scale.set(w + 0.02, r * 0.5, r * 0.5); wh.add(h); wh.position.set(x, r, z); g.add(wh); W.push(wh); } g.userData.wheels = W; }
function makeCar(kind, col) { const g = new THREE.Group(); const m = M(col, { roughness: 0.3, metalness: 0.35 });
  if (kind === "volk") { const b = sph(1, m, 32); b.scale.set(0.8, 0.5, 1.75); b.position.y = 0.72; g.add(b); const c = sph(1, glassM, 28); c.scale.set(0.66, 0.5, 0.95); c.position.set(0, 1.08, -0.2); g.add(c); const rf = sph(1, m, 28); rf.scale.set(0.67, 0.46, 0.9); rf.position.set(0, 1.14, -0.26); g.add(rf);
    for (const s of [-1, 1]) { const f = sph(1, m, 20); f.scale.set(0.24, 0.3, 0.55); f.position.set(s * 0.72, 0.55, 1.0); g.add(f); const f2 = f.clone(); f2.position.z = -1.0; g.add(f2); const hl = sph(0.1, NEON("#fff6d0", 1.4), 12); hl.position.set(s * 0.72, 0.82, 1.42); g.add(hl); plain(0.12, 0.05, 1.4, M("#222"), s * 0.85, 0.36, 0, g); }
    wheels(g, [-0.72, 0.72], [-1.0, 1.0], 0.32); }
  if (kind === "jeep") { plain(1.6, 0.55, 3.0, m, 0, 0.85, 0, g); plain(1.5, 0.35, 1.0, m, 0, 1.25, 0.9, g); const ws = plain(1.5, 0.6, 0.06, glassM, 0, 1.5, 0.35, g); ws.rotation.x = -0.3; plain(1.5, 0.12, 0.9, M("#3a3a30"), 0, 1.15, -0.8, g); const sp = mesh(wheelG, tyreM, 0, 1.0, -1.6); sp.scale.set(0.2, 0.4, 0.4); sp.rotation.y = Math.PI / 2; g.add(sp); wheels(g, [-0.8, 0.8], [-1.0, 1.0], 0.42, 0.3); }
  if (kind === "race") { const b = cyl(0.45, 0.45, 3.2, m, 24); b.rotation.x = Math.PI / 2; b.position.y = 0.6; g.add(b); for (const z of [-1.6, 1.6]) { const e = sph(0.45, m, 20); e.scale.z = z > 0 ? 1.8 : 1.2; e.position.set(0, 0.6, z); g.add(e); } const ck = sph(0.32, M("#111"), 16); ck.scale.set(1, 0.5, 1.4); ck.position.set(0, 1.0, -0.4); g.add(ck);
    const n = cyl(0.3, 0.3, 0.02, M("#f4f2ee"), 20); n.rotation.z = Math.PI / 2; n.position.set(0.46, 0.65, 0.3); g.add(n); wheels(g, [-0.72, 0.72], [-1.1, 1.2], 0.38, 0.22); }
  if (kind === "sedan") { plain(1.7, 0.55, 3.8, m, 0, 0.75, 0, g).geometry = new RoundedBoxGeometry(1.7, 0.55, 3.8, 3, 0.18); plain(1.5, 0.6, 1.9, glassM, 0, 1.35, -0.3, g); plain(1.56, 0.1, 2.0, m, 0, 1.7, -0.3, g); for (const s of [-1, 1]) { const hl = sph(0.12, NEON("#fff6d0", 1.4), 12); hl.position.set(s * 0.6, 0.85, 1.9); g.add(hl); } wheels(g, [-0.82, 0.82], [-1.2, 1.25], 0.36); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ZONE.add(g); return g; }
// =====================================================================
// 1) GARTEN (x 0): Haus hinten (z −7), Tisch in der Mitte, Grill rechts vorne, Lichterkette
// =====================================================================
ground(0, 0, 80, 80);
{ const wall = M("#f0e2c8", { roughness: 0.9 }); plain(16, 6, 0.4, wall, 0, 3, -7.2); const roof = box(17, 0.4, 5, M("#a8442e", { roughness: 0.8 })); roof.position.set(0, 6.9, -8.4); roof.rotation.x = 0.55; ZONE.add(roof);
  const win = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#8ab8d8"; c.fillRect(10, 10, 50, 50); c.fillRect(68, 10, 50, 50); c.fillRect(10, 68, 50, 50); c.fillRect(68, 68, 50, 50); });
  for (const x of [-5.5, -2.2, 3.5, 6]) { const p = mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: win, roughness: 0.3 }), x, 3.4, -6.98); ZONE.add(p); }
  plain(1.4, 2.4, 0.1, M("#5a3a2a"), 0.8, 1.2, -6.98); plain(6, 0.12, 3, M("#b8a890"), 0.5, 0.06, -5.4);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) plain(1.4, 1.3, 1.0, M(["#3a7a30", "#357028"][i % 2], { roughness: 1 }), s * 8.5, 0.65, -6.5 + i * 1.5);
  for (const [x, z, s] of [[-10, -3, 1.3], [11, -1, 1.5], [-12, 5, 1.2], [12, 7, 1.4], [-6, 12, 1.1], [7, 13, 1.3], [-16, -9, 1.6], [17, -10, 1.6]]) tree(x, z, s, x * 7 + z); }
// Tisch + Bänke + Essen
const TABLE = V(-0.6, 0, 0.6);
{ const wood = M("#b07a4a", { roughness: 0.6 }); plain(3.4, 0.08, 1.1, wood, TABLE.x, 0.78, TABLE.z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) plain(0.08, 0.76, 0.08, wood, TABLE.x + sx * 1.55, 0.38, TABLE.z + sz * 0.45);
  const cloth = plain(3.5, 0.02, 1.2, M("#f4f4f4", { roughness: 0.9 }), TABLE.x, 0.83, TABLE.z); cloth.material = new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(128, 128, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#ffffff" : "#d84a4a"; c.fillRect(x * 16, y * 16, 16, 16); } }, [6, 2]) });
  for (const sz of [-1, 1]) plain(3.2, 0.06, 0.36, wood, TABLE.x, 0.46, TABLE.z + sz * 0.95);
  for (let i = 0; i < 6; i++) { const x = TABLE.x - 1.3 + (i % 3) * 1.3, z = TABLE.z + (i < 3 ? -0.3 : 0.3); const p = cyl(0.14, 0.12, 0.02, M("#ffffff", { roughness: 0.3 }), 20); p.position.set(x, 0.85, z); ZONE.add(p); }
  const bowl = sph(0.2, M("#e8e0c0"), 20); bowl.scale.y = 0.5; bowl.position.set(TABLE.x, 0.9, TABLE.z); ZONE.add(bowl); const sal = sph(0.17, M("#5aa040"), 12); sal.scale.y = 0.4; sal.position.set(TABLE.x, 0.95, TABLE.z); ZONE.add(sal);
  for (const [x, c] of [[0.5, "#3a7a3a"], [0.65, "#8a3a2a"], [-1.0, "#d8a020"]]) { const b = cyl(0.04, 0.045, 0.3, M(c, { roughness: 0.15, metalness: 0.2 }), 12); b.position.set(TABLE.x + x, 0.99, TABLE.z + 0.05); ZONE.add(b); } }
// Grill mit Würstchen + Rauch
const GRILL = V(2.4, 0, 2.2);
{ const g = M("#222", { roughness: 0.35, metalness: 0.6 }); const bw = sph(0.5, g, 24); bw.scale.y = 0.55; bw.position.set(GRILL.x, 0.85, GRILL.z); ZONE.add(bw); for (let i = 0; i < 3; i++) { const l = cyl(0.025, 0.025, 0.85, g, 6); const a = i * 2.1; l.position.set(GRILL.x + Math.cos(a) * 0.32, 0.42, GRILL.z + Math.sin(a) * 0.32); l.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); ZONE.add(l); }
  const rost = cyl(0.48, 0.48, 0.02, M("#888", { metalness: 0.8, roughness: 0.4 }), 24); rost.position.set(GRILL.x, 1.1, GRILL.z); ZONE.add(rost); const glw = cyl(0.42, 0.42, 0.02, NEON("#ff6a20", 1.3), 24); glw.position.set(GRILL.x, 1.04, GRILL.z); ZONE.add(glw); }
const WURST = Array.from({ length: 5 }, (_, i) => { const w = mesh(new THREE.CapsuleGeometry(0.04, 0.22, 6, 10).rotateZ(Math.PI / 2), M("#b8603a", { roughness: 0.4 })); w.position.set(GRILL.x - 0.15 + (i % 3) * 0.15, 1.14, GRILL.z - 0.2 + i * 0.1); w.castShadow = true; ZONE.add(w); return w; });
const SMOKE = Array.from({ length: 14 }, () => { const s = glow("#d8d8d8", 0.6, 0.35); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
const grillL = new THREE.PointLight("#ff8a3a", 2.5, 4, 1.5); grillL.position.set(GRILL.x, 1.3, GRILL.z); ZONE.add(grillL);
// Lichterkette
for (let i = 0; i <= 16; i++) { const u = i / 16; const x = lerp(-5, 5, u), y = 3.2 - Math.sin(u * PI) * 0.6; const b = glow("#ffd890", 0.35, 0.9); b.position.set(x, y, -1.2 + u * 0.4); ZONE.add(b); const bb = sph(0.05, NEON("#ffe0a0", 1.6), 8); bb.position.copy(b.position); ZONE.add(bb); }
blob(TABLE.x, TABLE.z, 4.2, 2.0); blob(GRILL.x, GRILL.z, 1.3, 1.3);
// =====================================================================
// 2) KARTE (x 200): riesige Deutschland-Karte (18 × 22 m) im Archiv-Look, Linien wachsen
// =====================================================================
const MAPC = V(200, 0, 0);
const GEO2 = (lon, lat) => V(MAPC.x + (lon - 10.5) * 1.6, 0.03, MAPC.z - (lat - 51.2) * 2.54);
const DE = [[8.66, 54.91], [9.4, 54.84], [10.0, 54.6], [10.9, 54.4], [11.1, 54.0], [12.0, 54.18], [12.5, 54.47], [13.4, 54.6], [14.2, 53.9], [14.4, 53.3], [14.1, 52.8], [14.6, 52.6], [14.7, 52.1], [14.9, 51.5], [15.0, 51.1], [14.3, 51.0], [13.6, 50.7], [12.5, 50.3], [12.1, 50.3], [12.5, 49.9], [12.6, 49.5], [13.4, 48.9], [13.8, 48.6], [13.0, 48.3], [12.8, 47.7], [13.0, 47.5], [12.2, 47.6], [11.3, 47.4], [10.5, 47.5], [10.2, 47.3], [9.6, 47.5], [8.6, 47.6], [7.6, 47.6], [7.5, 48.1], [8.0, 49.0], [6.4, 49.2], [6.4, 49.5], [6.1, 50.1], [6.0, 50.8], [5.9, 51.0], [6.2, 51.4], [5.95, 51.8], [6.7, 51.9], [7.0, 52.2], [7.0, 52.6], [7.1, 53.3], [7.3, 53.7], [8.0, 53.7], [8.6, 53.9], [8.9, 54.3]];
const CITY = { Hamburg: [10.0, 53.55], Berlin: [13.4, 52.52], Frankfurt: [8.68, 50.11], Köln: [6.96, 50.94], Bonn: [7.1, 50.73], Basel: [7.59, 47.56], München: [11.58, 48.14], Hannover: [9.73, 52.37], Kassel: [9.48, 51.31], Karlsruhe: [8.4, 49.0] };
const HAFRABA = ["Hamburg", "Hannover", "Kassel", "Frankfurt", "Karlsruhe", "Basel"];
const MW = 18, MD = 22, mapC = document.createElement("canvas"); mapC.width = 2048; mapC.height = 2504; const mapT = new THREE.CanvasTexture(mapC); mapT.colorSpace = THREE.SRGBColorSpace; mapT.anisotropy = 8;
const mpx = (lon, lat) => { const p = GEO2(lon, lat); return [(p.x - MAPC.x + MW / 2) / MW * 2048, (p.z - MAPC.z + MD / 2) / MD * 2504]; };
let mapKey = "";
function mapDraw(o) { const k = JSON.stringify(o); if (k === mapKey) return; mapKey = k; const c = mapC.getContext("2d"), w = 2048, h = 2504;
  const g = c.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, 1500); g.addColorStop(0, "#efe2c2"); g.addColorStop(1, "#cdb58a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(120,90,50,0.18)"; c.lineWidth = 2; for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.beginPath(); DE.forEach(([lo, la], i) => { const [x, y] = mpx(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = "#e4cf9a"; c.fill(); c.lineWidth = 12; c.strokeStyle = "#6a4a2a"; c.setLineDash([]); c.stroke();
  const route = (names, u, col, dash, lw) => { const P = names.map((n) => mpx(...CITY[n])); let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; } let rem = u * L; c.beginPath(); c.moveTo(...P[0]);
    for (let i = 1; i < P.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); c.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f); rem -= seg[i - 1]; } c.setLineDash(dash); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.stroke(); c.setLineDash([]); };
  if (o.hb > 0) route(HAFRABA, o.hb, "#c0392b", [40, 26], 22);
  if (o.kb > 0) route(["Köln", "Bonn"], o.kb, "#1f5fbf", [], 34);
  if (o.avus > 0) { const [x, y] = mpx(...CITY.Berlin); c.lineWidth = 18; c.strokeStyle = "#1f5fbf"; c.beginPath(); c.arc(x - 30, y + 10, 34 * o.avus, 0, 6.3); c.stroke(); }
  for (const n in CITY) { const [x, y] = mpx(...CITY[n]); c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); c.font = "64px 'Lilita One'"; c.fillStyle = "#3a2a1a"; c.textAlign = n === "Bonn" ? "left" : "center"; c.fillText(n, n === "Bonn" ? x + 26 : x, n === "Bonn" ? y + 40 : y - 30); }
  c.font = "120px 'Lilita One'"; c.textAlign = "left"; c.fillStyle = "rgba(90,60,30,0.55)"; c.fillText(o.year || "", 80, 180); mapT.needsUpdate = true; }
{ const m = mesh(new THREE.PlaneGeometry(MW, MD).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: mapT, roughness: 0.85 }), MAPC.x, 0.02, MAPC.z); m.receiveShadow = true; ZONE.add(m); mapDraw({ hb: 0, kb: 0, avus: 0 });
  ground(MAPC.x, MAPC.z, 90, 90, M("#3a2a20", { roughness: 0.9 })); plain(MW + 0.6, 0.15, MD + 0.6, M("#5a3a22", { roughness: 0.6 }), MAPC.x, -0.06, MAPC.z);
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) { const l = new THREE.PointLight("#ffd8a0", 18, 30, 1.6); l.position.set(MAPC.x + x * 0.6, 7, MAPC.z + z * 0.6); ZONE.add(l); } }
const PINS = {}; for (const n of ["Hamburg", "Frankfurt", "Basel", "Köln", "Bonn", "Berlin"]) { const g = new THREE.Group(); const s = sph(0.22, M(n === "Köln" || n === "Bonn" || n === "Berlin" ? "#1f5fbf" : "#c0392b", { roughness: 0.3 }), 16); s.position.y = 0.9; g.add(s); const st = cyl(0.03, 0.03, 0.9, M("#ccc", { metalness: 0.8, roughness: 0.3 }), 8); st.position.y = 0.45; g.add(st); g.position.copy(GEO2(...CITY[n])); g.traverse((o) => (o.castShadow = true)); ZONE.add(g); PINS[n] = g; }
// =====================================================================
// 3) STRASSE 1933 (x 400): Kopfstein, Häuser links/rechts, ARBEITSAMT links (Tür bei z −2), Schuldenberg hinten
// =====================================================================
const STC = V(400, 0, 0);
{ const cob = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#6a6058"; c.fillRect(0, 0, w, h); const r = mulberry32(12); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = `hsl(25,${8 + r() * 8}%,${34 + r() * 14}%)`; c.beginPath(); c.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6.5, 0, 0, 7); c.fill(); } }, [6, 30]);
  ground(STC.x, STC.z, 8, 70, new THREE.MeshStandardMaterial({ map: cob, roughness: 0.75 })); for (const s of [-1, 1]) plain(3, 0.16, 70, M("#8a8278", { roughness: 0.9 }), STC.x + s * 5.5, 0.08, STC.z);
  ground(STC.x, STC.z, 120, 120, M("#4a4038"));
  const fac = (seed, col) => canvasTex(256, 512, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); const r = mulberry32(seed); c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 10; x < w; x += 20) c.fillRect(x, y, 18, 6);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { c.fillStyle = "#f0e8d8"; c.fillRect(24 + x * 80, 40 + y * 110, 56, 80); c.fillStyle = r() > 0.6 ? "#e8c070" : "#3a4a5a"; c.fillRect(30 + x * 80, 46 + y * 110, 44, 68); c.fillStyle = "#f0e8d8"; c.fillRect(50 + x * 80, 46 + y * 110, 4, 68); } });
  const cols = ["#a8604a", "#c8a070", "#8a6a5a", "#b8b0a0", "#9a5040", "#c0a888"];
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const hgt = 9 + (i * 3 % 4); const m = new THREE.MeshStandardMaterial({ map: fac(i * 7 + (s > 0 ? 3 : 0), cols[(i + (s > 0 ? 2 : 0)) % 6]), roughness: 0.85 }); const b = plain(4, hgt, 8, m, STC.x + s * 9, hgt / 2, STC.z - 28 + i * 8); b.material = [M("#7a6a5a"), M("#7a6a5a"), M("#5a4a3a"), M("#5a4a3a"), m, m]; b.material = m; plain(4.4, 0.4, 8.2, M("#5a4a3a"), STC.x + s * 9, hgt, STC.z - 28 + i * 8); }
  const am = signMesh("ARBEITSAMT", 4.6, 0.9, "#2a2a2a", "#f0e0b0", 150, { border: "#c8a860" }); am.position.set(STC.x - 6.95, 3.6, STC.z - 2); am.rotation.y = PI / 2; ZONE.add(am); plain(0.1, 2.6, 1.6, M("#3a2a1a"), STC.x - 6.98, 1.3, STC.z - 2);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = STC.x + s * 6.6, z = STC.z - 24 + i * 9; plain(0.12, 4, 0.12, M("#2a2a2a", { metalness: 0.6 }), x, 2, z); const l = sph(0.2, NEON("#ffe0a0", 1.3), 12); l.position.set(x, 4.1, z); ZONE.add(l); } }
// Schuldenberg (Geldbündel), wächst mit „Pump“
const BILLS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.12, 0.24), new THREE.MeshStandardMaterial({ color: "#8aa070", roughness: 0.7 }), 360); BILLS.castShadow = true; BILLS.frustumCulled = false; ZONE.add(BILLS);
const BILLP = []; { const r = mulberry32(77); for (let i = 0; i < 360; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 2.6 * (1 - i / 460); BILLP.push([V(STC.x + 1.2 + Math.cos(a) * rr, 0.06 + i * 0.012, STC.z - 16 + Math.sin(a) * rr), r() * 3]); } }
const PUMP = signMesh("AUF PUMP", 3, 1, "#ffffff", "#c0392b", 220, { border: "#c0392b" }); PUMP.position.set(STC.x + 1.2, 5.6, STC.z - 16); ZONE.add(PUMP);
const TRUCKS = [0, 1, 2].map(() => { const g = makeCar("jeep", "#5a6250"); g.scale.setScalar(1.2); return g; });
// =====================================================================
// 4) AUTO-AUSSTELLUNG (x 600): Drehbühne, Plakat, Münzberg
// =====================================================================
const CARC = V(600, 0, 0);
{ ground(CARC.x, CARC.z, 60, 60, M("#2a2630", { roughness: 0.35, metalness: 0.2 })); plain(20, 9, 0.3, M("#3a3040", { roughness: 0.9 }), CARC.x, 4.5, CARC.z - 7);
  const pl = signMesh("DEIN EIGENES AUTO!\n5 Mark die Woche", 7, 3.2, "#f0e2c0", "#8a2020", 120, { border: "#8a2020" }); pl.position.set(CARC.x - 5.5, 2.4, CARC.z - 6.8); ZONE.add(pl);
  const pod = cyl(3, 3.1, 0.3, M("#d8d0c0", { roughness: 0.25, metalness: 0.3 }), 48); pod.position.set(CARC.x, 0.15, CARC.z); pod.receiveShadow = pod.castShadow = true; ZONE.add(pod);
  const sp = new THREE.SpotLight("#fff0d8", 120, 30, 0.45, 0.5, 1.4); sp.position.set(CARC.x + 2, 9, CARC.z + 5); sp.target.position.set(CARC.x, 0.5, CARC.z); ZONE.add(sp, sp.target);
  const sp2 = new THREE.SpotLight("#c8d8ff", 60, 30, 0.5, 0.6, 1.4); sp2.position.set(CARC.x - 5, 8, CARC.z - 2); sp2.target.position.set(CARC.x, 0.5, CARC.z); ZONE.add(sp2, sp2.target); }
const VCAR = makeCar("volk", "#3a4a6a"); VCAR.position.set(CARC.x, 0.3, CARC.z);
const JEEP = makeCar("jeep", "#5a6250"); JEEP.position.set(CARC.x, 0.3, CARC.z);
const COINS = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), new THREE.MeshStandardMaterial({ color: "#d8b040", metalness: 0.9, roughness: 0.3 }), 300); COINS.castShadow = true; COINS.frustumCulled = false; ZONE.add(COINS);
const COINP = []; { const r = mulberry32(88); for (let i = 0; i < 300; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 1.2 * (1 - i / 360); COINP.push([V(CARC.x + 4.2 + Math.cos(a) * rr, 0.02 + i * 0.006, CARC.z + 1.5 + Math.sin(a) * rr), r() * 0.6, r() * 6]); } }
const POOF = Array.from({ length: 18 }, () => { const s = glow("#ffffff", 1, 0.0); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
// =====================================================================
// 5) AUTOBAHN (x 800): Beton, Mittelstreifen, Felder. Band bei z 0 (Köln–Bonn), AVUS-Bogen bei z −120, Baustelle ab z 60
// =====================================================================
const RDC = V(800, 0, 0);
{ const fields = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(21); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = ["#7aa848", "#a8b850", "#c8b060", "#5a9a40", "#8ab048"][Math.floor(r() * 5)]; c.fillRect(x * 64, y * 64, 64, 64); c.fillStyle = "rgba(0,0,0,0.08)"; for (let k = 0; k < 64; k += 6) c.fillRect(x * 64, y * 64 + k, 64, 2); } }, [6, 6]);
  ground(RDC.x, RDC.z, 300, 500, new THREE.MeshStandardMaterial({ map: fields, roughness: 0.95 }));
  const con = canvasTex(256, 1024, (c, w, h) => { c.fillStyle = "#c8c4b8"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${r() > 0.5 ? 255 : 60},${r() > 0.5 ? 255 : 60},${r() > 0.5 ? 255 : 60},0.05)`; c.fillRect(r() * w, r() * h, 3, 3); } c.fillStyle = "rgba(60,50,40,0.35)"; for (let y = 0; y < h; y += 128) c.fillRect(0, y, w, 3); c.fillStyle = "#f4f2ee"; c.fillRect(w / 2 - 4, 0, 8, h / 2); }, [1, 30]);
  for (const s of [-1, 1]) { const r = mesh(new THREE.PlaneGeometry(7.5, 420).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: con, roughness: 0.8 }), RDC.x + s * 4.75, 0.02, RDC.z - 60); r.receiveShadow = true; ZONE.add(r); }
  const med = mesh(new THREE.PlaneGeometry(2, 420).rotateX(-Math.PI / 2), grassM, RDC.x, 0.03, RDC.z - 60); ZONE.add(med);
  for (let z = -260; z < 150; z += 9) { poplar(RDC.x - 12, z, 1 + hash(z, 2) * 0.3); poplar(RDC.x + 12, z + 4, 1 + hash(z, 3) * 0.3); }
  for (let i = 0; i < 30; i++) tree(RDC.x + (hash(i, 5) - 0.5) * 300 + (hash(i, 6) > 0.5 ? 60 : -60), RDC.z + (hash(i, 7) - 0.5) * 300, 1.4 + hash(i, 8), i);
  for (let i = 0; i < 12; i++) { const h = sph(1, M("#5a8a44", { roughness: 1 }), 20); h.scale.set(40 + hash(i, 1) * 30, 10 + hash(i, 2) * 12, 30); h.position.set(RDC.x + (i % 2 ? 1 : -1) * (120 + hash(i, 3) * 60), 0, RDC.z - 220 + i * 40); ZONE.add(h); } }
// Baustelle (z 60…120): Erde statt Beton, Erdhaufen, Schubkarren
{ for (const s of [-1, 1]) { const d = mesh(new THREE.PlaneGeometry(7.6, 70).rotateX(-Math.PI / 2), M("#8a6a48", { roughness: 1 }), RDC.x + s * 4.75, 0.035, RDC.z + 95); d.receiveShadow = true; ZONE.add(d); }
  for (let i = 0; i < 14; i++) { const h = sph(1, M("#7a5a3a", { roughness: 1 }), 14); h.scale.set(1.2 + hash(i, 1), 0.6 + hash(i, 2) * 0.5, 1.2); h.position.set(RDC.x + (i % 2 ? 9.5 : -9.5) + (hash(i, 3) - 0.5) * 1.5, 0, RDC.z + 64 + i * 4); h.castShadow = true; ZONE.add(h); }
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); plain(0.7, 0.3, 1.1, M("#5a6a7a", { metalness: 0.5 }), 0, 0.55, 0, g); const w = mesh(wheelG, tyreM, 0, 0.2, 0.6); w.scale.set(0.08, 0.2, 0.2); g.add(w); g.position.set(RDC.x + (i % 2 ? 2.5 : -6), 0, RDC.z + 70 + i * 6); g.rotation.y = i; ZONE.add(g); } }
// Band + Pfosten + schwarz-rot-goldene Wimpel (Weimarer Republik)
const RIB = [0, 1].map((i) => { const r = box(3.75, 0.12, 0.02, M("#d82020", { roughness: 0.5 })); r.geometry = new THREE.BoxGeometry(3.75, 0.12, 0.02).translate(i ? -1.875 : 1.875, 0, 0); r.position.set(RDC.x + (i ? 8.5 : 1.0), 1.1, RDC.z); r.castShadow = true; ZONE.add(r); return r; });
for (const x of [1.0, 8.5]) plain(0.1, 1.2, 0.1, M("#f4f2ee"), RDC.x + x, 0.6, RDC.z);
for (let i = 0; i < 12; i++) { const c = ["#151515", "#d82020", "#e8b820"][i % 3]; const f = mesh(new THREE.ConeGeometry(0.18, 0.4, 3).rotateX(Math.PI), M(c, { roughness: 0.7 })); f.position.set(RDC.x + 0.8 + i * 0.68, 2.6 - Math.sin(i / 11 * PI) * 0.4, RDC.z - 2.5); ZONE.add(f); }
plain(0.12, 3, 0.12, M("#8a6a4a"), RDC.x + 0.6, 1.5, RDC.z - 2.5); plain(0.12, 3, 0.12, M("#8a6a4a"), RDC.x + 8.9, 1.5, RDC.z - 2.5);
// Schild: AUTOBAHN (blau) → LANDSTRASSE (gelb)
const SIGNA = signMesh("AUTOBAHN\nKöln – Bonn", 4.4, 2.2, "#1f5fbf", "#ffffff", 150, { border: "#ffffff" }); SIGNA.position.set(RDC.x + 10.2, 3.6, RDC.z + 6); SIGNA.rotation.y = PI; ZONE.add(SIGNA);
const SIGNL = signMesh("LANDSTRASSE\nKöln – Bonn", 4.4, 2.2, "#f2c418", "#111111", 130, { border: "#111111" }); SIGNL.position.copy(SIGNA.position); SIGNL.rotation.y = PI; ZONE.add(SIGNL);
for (const dx of [-1.8, 1.8]) plain(0.14, 4.6, 0.14, M("#6a6a6a", { metalness: 0.6 }), RDC.x + 10.2 + dx, 2.3, RDC.z + 6.05);
// AVUS-Bogen
{ const a = signMesh("AVUS · BERLIN · 1921", 12, 1.6, "#f4f2ee", "#1a1a2a", 150, { border: "#1a1a2a" }); a.position.set(RDC.x + 4.75, 5.2, RDC.z - 120); ZONE.add(a); for (const dx of [-1.2, 10.7]) plain(0.4, 6, 0.4, M("#f4f2ee"), RDC.x + dx, 3, RDC.z - 120); }
const RACE = makeCar("race", "#c8ccd0");
const TRAFFIC = ["#2a2a30", "#5a2a2a", "#2a3a5a", "#3a4a3a", "#4a3a2a", "#1a1a1a"].map((c) => makeCar("sedan", c));
// =====================================================================
// 6) GEDENKEN (x 1000): Nacht, Kerzenmeer, Steinblock „NIE WIEDER“
// =====================================================================
const MEMC = V(1000, 0, 0);
ground(MEMC.x, MEMC.z, 120, 120, M("#1a1a20", { roughness: 0.6, metalness: 0.2 }));
const NCAND = 700, CAND = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 10), M("#efe8d8", { roughness: 0.5 }), NCAND), FLAME = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), NEON("#ffb040", 2.4), NCAND);
CAND.frustumCulled = FLAME.frustumCulled = false; ZONE.add(CAND, FLAME);
const CANDP = []; { const r = mulberry32(55), m4 = new THREE.Matrix4(); for (let i = 0; i < NCAND; i++) { const a = r() * 6.28, rr = 2.2 + Math.sqrt(r()) * 22; const h = 0.12 + r() * 0.2; const p = V(MEMC.x + Math.cos(a) * rr, h / 2, MEMC.z + Math.sin(a) * rr); CANDP.push([p, h, r() * 9]); m4.compose(p, new THREE.Quaternion(), V(1, h, 1)); CAND.setMatrixAt(i, m4); } }
{ const st = plain(3.2, 1.6, 1.0, M("#6a6a70", { roughness: 0.9 }), MEMC.x, 0.8, MEMC.z); const tx = signMesh("NIE WIEDER", 3.0, 0.9, "#6a6a70", "#e8e4dc", 170); tx.position.set(MEMC.x, 0.95, MEMC.z + 0.51); ZONE.add(tx); }
const memL = [0, 1, 2].map((i) => { const l = new THREE.PointLight("#ffa040", 0, 26, 1.6); l.position.set(MEMC.x + Math.cos(i * 2.1) * 8, 1.2, MEMC.z + Math.sin(i * 2.1) * 8); ZONE.add(l); return l; });
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
const card = (k, txt, bg, fg, w, h, font, border) => { const s = signMesh(txt, w, h, bg, fg, font, { border }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
mk("check", "FAKTENCHECK", "#ffe14a", 5, 150); mk("drei", "3 MYTHEN", "#ffffff", 4, 190); mk("q", "?", "#ffe14a", 2, 400, 2);
mk("m1", "MYTHOS 1: JOBS", "#ffe14a", 5, 130); mk("m2", "MYTHOS 2: AUTO", "#ffe14a", 5, 130); mk("m3", "MYTHOS 3: AUTOBAHN", "#ffe14a", 6.4, 100);
mk("sechs", "6 Mio. ohne Job", "#ff6a5a", 5, 150); mk("y38", "1938: fast 0", "#7aff9a", 5, 160); mk("punkt", "+1 Onkel?", "#7aff9a", 4, 180); mk("warte", "WARTE!", "#ff4a4a", 4, 220);
mk("welt", "Weltwirtschaft ↑", "#9ad8ff", 5, 150); mk("prog", "Programme schon vorher", "#ffffff", 6, 120);
mk("frauen", "Frauen raus", "#ff9ad8", 4.4, 170); mk("statistik", "aus der Statistik", "#ffffff", 5, 150); mk("wehr", "Wehrpflicht", "#c8d0a8", 4.4, 170);
mk("sparer", "300.000 Sparer", "#ffe14a", 5, 160); mk("null", "0 Autos", "#ff4a4a", 4, 230); mk("weg", "Geld weg", "#ff4a4a", 4, 210);
mk("y1926", "1926", "#ffffff", 3, 260); mk("dagegen", "DAGEGEN", "#ff4a4a", 4.4, 220); mk("y1932", "1932", "#ffffff", 3, 260);
mk("aden", "Konrad Adenauer", "#ffe14a", 5, 118); mk("vorher", "1 Jahr vor Hitler", "#ffffff", 5, 140); mk("dreist", "DREIST", "#ff4a4a", 4, 230); mk("geklaut", "GEKLAUT", "#ff4a4a", 4.4, 230);
mk("lohn", "wenig Lohn", "#ffffff", 4.4, 170); mk("zwang", "Zwangsarbeit", "#ff6a5a", 4.6, 160); mk("propa", "PROPAGANDA", "#ff4a4a", 5, 190); mk("mythos", "MYTHOS ✗", "#ff4a4a", 4.4, 200);
mk("sechzig", "über 60 Mio. Tote", "#f4f2ee", 5.4, 140); mk("juden", "6 Mio. Juden ermordet", "#f4f2ee", 6, 124);
card("karte", "SPARKARTE\n● ● ● ● ●\n● ● ● ●", "#f0e2c0", "#8a2020", 3.4, 2.2, 120, "#8a2020");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 301, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const ONKEL = tagShadow(makeBlock({ seed: 302, top: "#3a6a9a", pants: "#4a4a40", shoe: "#3a2a1a", skin: "#e8b090", hair: "#5a4a3a", hairStyle: "bald", beard: true, scale: 0.47 }, ZONE));
{ const ap = signMesh("GRILL\nKÖNIG", 0.8, 0.95, "#f4f2ee", "#c0392b", 230, { border: "#c0392b" }); ap.position.set(0, 1.5, 0.5); ONKEL.root.add(ap); ap.castShadow = true; }
const TANTE = tagShadow(makeBlock({ seed: 303, female: true, top: "#e8a03a", pants: "#3a3a54", shoe: "#8a3a2a", skin: "#f0c8a8", hair: "#8a4a2a", hairStyle: "bun", scale: 0.43 }, ZONE));
const OMA = tagShadow(makeBlock({ seed: 304, female: true, top: "#8a5a9a", pants: "#4a4a54", shoe: "#2a2a2a", skin: "#f0caa8", hair: "#dcdcdc", hairStyle: "bun", glasses: true, scale: 0.4 }, ZONE));
const COUSIN = tagShadow(makeBlock({ seed: 305, top: "#2e86c1", pants: "#1f2a44", shoe: "#f4f2ee", skin: "#c99772", hair: "#1a1410", hairStyle: "curls", scale: 0.32 }, ZONE));
const ADEN = tagShadow(makeBlock({ seed: 310, top: "#1e1e26", pants: "#1e1e26", shoe: "#111", skin: "#e8c0a0", hair: "#d8d8d8", hairStyle: "bald", suit: true, tie: "#5a5a64", coatLen: 0.7, stubble: false, scale: 0.5 }, ZONE));
{ const sc = new THREE.Group(); for (const s of [-1, 1]) { const b = box(0.06, 0.5, 0.02, M("#d8d8d8", { metalness: 0.9, roughness: 0.2 })); b.position.y = -0.25; b.rotation.z = s * 0.12; sc.add(b); } sc.position.set(0, -1.15, 0.1); ADEN.arms[1].add(sc); ADEN.sc2 = sc; }
const WOMAN = tagShadow(makeBlock({ seed: 311, female: true, top: "#7a5a4a", pants: "#3a3028", shoe: "#2a1a10", skin: "#f0c8a8", hair: "#5a3a1a", hairStyle: "bun", coatLen: 0.6, scale: 0.42 }, ZONE));
{ const bx = box(0.7, 0.5, 0.5, M("#b08a5a", { roughness: 0.9 })); bx.position.set(0, 1.45, 0.65); WOMAN.root.add(bx); }
const HCOL = ["#4a4a44", "#5a4a3a", "#3a3a44", "#6a5a4a", "#4a3a30", "#5a5a5a", "#3a4038", "#6a6050"];
const HIST = Array.from({ length: 16 }, (_, i) => tagShadow(makeBlock({ seed: 320 + i, top: HCOL[i % 8], pants: HCOL[(i + 3) % 8], shoe: "#2a1a10", skin: SKINS[i % 5], hair: HAIRS[i % 4], hairStyle: "short", flatCap: i % 3 !== 2 ? HCOL[(i + 5) % 8] : undefined, coatLen: i % 2 ? 0.5 : 0, scale: 0.42 + (i % 4) * 0.012 }, ZONE)));
HIST.forEach((c, i) => { const k = box(0.5, 0.34, 0.03, M("#f0e2c0")); k.position.set(0, -1.15, 0.2); k.rotation.x = -0.5; c.arms[1].add(k); c.cardM = k; const sh = new THREE.Group(); const st = cyl(0.03, 0.03, 1.3, M("#8a6a4a"), 6); st.position.y = -0.6; sh.add(st); const bl = box(0.26, 0.32, 0.03, M("#6a6a6a", { metalness: 0.6 })); bl.position.y = -1.35; sh.add(bl); sh.position.set(0, -1.0, 0.1); c.arms[1].add(sh); c.shovel = sh; });
const SOLD = Array.from({ length: 8 }, (_, i) => tagShadow(makeBlock({ seed: 340 + i, top: "#5a6250", pants: "#4a5040", shoe: "#1a1a1a", skin: SKINS[i % 4], hair: "#3a2a1a", armyHelmet: "#4e5646", belt: true, stubble: false, scale: 0.43 }, ZONE)));
// =====================================================================
// Video 125 „Autobahn-Mythos“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, ONKEL, TANTE, OMA, COUSIN, ADEN, WOMAN, ...HIST, ...SOLD];
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; c.phone.visible = false; if (c.cardM) { c.cardM.visible = false; c.shovel.visible = false; } }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const speaking = (who, t) => TALK.some((w) => w.who === who && t >= w.s && t <= w.e + 0.05);
function sit(c, x, z, yaw) { show(c); c.root.position.set(x, 0.49 - 0.8 * c.sc, z); c.root.rotation.y = yaw; c.legs.forEach((l, i) => (l.rotation.x = -1.42 + (i ? 0.06 : 0))); return c; }
function walkTo(c, t, t0, t1, pts, e = ease.io) { const u = clamp((t - t0) / (t1 - t0)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const p = P.getPoint(e(u)), tg = P.getTangent(Math.min(0.999, e(u) + 0.001));
  show(c); c.root.position.set(p.x, 0, p.z); c.root.rotation.y = Math.atan2(tg.x, tg.z); if (u > 0 && u < 1) walkPose(c, t * 10 + c.o.seed, 1); return u; }
const NSEG = TALK.length; const segAt = (t) => { let k = 0; for (let i = 0; i < NSEG; i++) if (t >= T[`s${i}`]) k = i; return k; };
const SET = (k) => [0, 1, 2, 3, 6, 22, 23, 24].includes(k) ? "garden" : [4, 13, 14, 18, 20].includes(k) ? "map" : [5, 7, 8, 9].includes(k) ? "street" : [10, 11].includes(k) ? "car" : k === 21 ? "mem" : "road";
const SC = { garden: V(0, 0, 0), map: MAPC, street: STC, car: CARC, road: RDC, mem: MEMC };
// ---------- Figuren ----------
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "garden") {
    const o = k === 23 ? at(ONKEL, TABLE.x + 2.2, 0, TABLE.z + 0.6, -PI / 2) : at(ONKEL, GRILL.x, 0, GRILL.z + 0.85, PI); o.expr = "smile"; o.arms[0].rotation.set(-0.9, 0, 0.2); o.arms[1].rotation.set(-1.0 + Math.sin(t * 3) * 0.15, 0, -0.2);
    if (speaking("B", t) || (k === 23 && t > T.wieder)) { o.talk = 0.2 + Math.abs(Math.sin(t * 12)) * 0.45; o.expr = "laugh"; o.arms[1].rotation.set(-2.0 + Math.sin(t * 6) * 0.2, 0, -0.4); o.neck.rotation.set(-0.1, 0.2, 0); }
    if (k === 6) { const w = t > T.warte; o.arms.forEach((a, i) => a.rotation.set(w ? -2.6 : -2.8 + Math.sin(t * 8 + i) * 0.2, 0, i ? -0.3 : 0.3)); o.expr = "laugh"; }
    const s1 = sit(OMA, TABLE.x - 1.3, TABLE.z - 0.95, 0), s2 = sit(TANTE, TABLE.x, TABLE.z - 0.95, 0), s3 = sit(COUSIN, TABLE.x + 1.2, TABLE.z - 0.95, 0);
    [s1, s2, s3].forEach((c, i) => { c.arms.forEach((a) => a.rotation.set(-1.1, 0, 0)); c.neck.rotation.set(0, 0.45 + Math.sin(t * 0.8 + i) * 0.08, 0); c.expr = i === 0 ? "squint" : "smile"; });
    if (speaking("B", t)) { s1.expr = "angry"; s2.expr = "squint"; s3.expr = "laugh"; }
    const d = sit(DU, TABLE.x + 0.2, TABLE.z + 0.95, PI); d.arms.forEach((a) => a.rotation.set(-1.0, 0, 0)); d.neck.rotation.set(0, -0.5, 0); d.expr = "neutral";
    if (k <= 2) { d.expr = k === 0 ? "shock" : "squint"; if (k === 2) { d.neck.rotation.set(-0.25, 0, 0); d.closed = 0.3; } }
    if (k === 6) { d.expr = t > T.warte ? "angry" : "squint"; if (t > T.warte) { d.arms[1].rotation.set(-1.8, 0, -0.3); d.neck.rotation.set(0, 0, 0); } }
    if (k === 22) { d.neck.rotation.set(0, 0, 0); d.expr = "smile"; d.arms[1].rotation.set(-2.2, 0, -0.3); }
    if (k >= 23) { const f = smooth(T.wieder, T.wieder + 0.4, t); d.arms[1].rotation.set(-1.0 - 1.9 * f, 0, -0.55 * f); d.neck.rotation.set(0.25 * f, -0.5 * (1 - f), 0); d.expr = f > 0.5 ? "squint" : "neutral"; d.closed = f * 0.7; }
  }
  if (set === "map") {
    const P0 = V(MAPC.x + 7.5, 0, MAPC.z + 5);
    if (k === 4) { const u = walkTo(DU, t, T.s4, T.faktencheck + 0.6, [V(MAPC.x + 10.5, 0, MAPC.z + 8), V(MAPC.x + 9, 0, MAPC.z + 6.5), P0]); if (u >= 1) { DU.root.rotation.y = -0.9; DU.expr = "smile"; DU.arms[1].rotation.set(-2.4, 0, -0.3); if (t > T.drei) DU.arms[0].rotation.set(-2.6, 0, 0.3); } else DU.expr = "smile"; }
    else { const d = at(DU, P0.x, 0, P0.z, -0.9); d.expr = k === 14 ? "shock" : k === 18 ? "angry" : k === 20 ? "squint" : "smile";
      if (k === 13) { const pr = smooth(T.verein, T.basel + 0.6, t); d.root.rotation.y = -0.9 - 0.6 * pr; d.arms[1].rotation.set(-1.6, 0, -0.5); }
      if (k === 14) d.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -1.0 : 1.0));
      if (k === 18) { d.arms[1].rotation.set(-1.6, 0, -0.5); d.neck.rotation.set(0, 0.3, 0); }
      if (k === 20) { d.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? 0.9 : -0.9)); d.root.rotation.y = -0.4; } }
  }
  if (set === "street") {
    const after = t > T.j1938 + 0.3;
    HIST.slice(0, 12).forEach((c, i) => { const qz = STC.z - 0.8 + i * 1.0, qx = STC.x - 5.4 + (i % 2) * 0.12;
      if (k === 5 && !after) { at(c, qx, 0, qz, PI); c.expr = i % 3 ? "neutral" : "squint"; c.neck.rotation.set(0.25, (i % 2 ? 0.2 : -0.2), 0); c.arms.forEach((a) => a.rotation.set(0.05, 0, 0)); c.closed = 0.25; }
      else { const t0 = k === 5 ? T.j1938 + 0.3 + i * 0.12 : T.s5; const u = walkTo(c, k === 5 ? t : t + 6, t0, t0 + 9, [V(qx, 0, qz), V(STC.x - 2 + (i % 3), 0, qz + 4), V(STC.x - 1.5 + (i % 3) * 1.5, 0, qz + 26)], ease.lin); c.shovel.visible = true; c.arms[1].rotation.x = -0.3; c.expr = "smile"; if (k >= 8) c.root.visible = false; } });
    if (k === 8) { const u = walkTo(WOMAN, t, T.frauen - 0.2, T.frauen + 4.5, [V(STC.x - 7.2, 0, STC.z - 2), V(STC.x - 5, 0, STC.z - 1.2), V(STC.x - 3.5, 0, STC.z + 6)], ease.lin); WOMAN.expr = "fear"; WOMAN.arms.forEach((a, i) => a.rotation.set(-1.3, 0, i ? 0.25 : -0.25)); }
    if (k >= 8) SOLD.forEach((c, i) => { const t0 = k === 8 ? T.wehr - 0.5 : T.wehr - 0.5; const z = STC.z - 26 + (t - t0) * 1.6 + Math.floor(i / 2) * 1.3; at(c, STC.x - 0.9 + (i % 2) * 1.8, 0, z, 0); walkPose(c, (t - t0) * 9, 1.1, 1.4); c.expr = "neutral"; c.root.visible = t > t0 - 1 && z < STC.z + 30; });
  }
  if (set === "car") {
    HIST.slice(0, 8).forEach((c, i) => { const a = -1.0 + i * 0.29, r = 5.2 + (i % 2) * 0.9; at(c, CARC.x + Math.sin(a) * r, 0, CARC.z + Math.cos(a) * r, a + PI); c.cardM.visible = true; c.arms[1].rotation.set(-1.4, 0, -0.1); c.neck.rotation.x = -0.1; c.expr = "smile";
      if (k === 11 && t > T.kein) { c.expr = i % 2 ? "shock" : "fear"; c.arms[0].rotation.set(-2.4 + Math.sin(t * 7 + i) * 0.1, 0, 0.3); }
      if (k === 11 && t > T.weg) { c.expr = "angry"; c.cardM.visible = false; c.arms[1].rotation.set(-0.3, 0, -0.1); } });
  }
  if (set === "road") {
    if (k === 15 || k === 16 || k === 17) {
      const a = at(ADEN, RDC.x + 4.75, 0, RDC.z - 0.75, 0); a.expr = "smile"; a.arms[1].rotation.set(-1.25, 0, -0.15); a.arms[0].rotation.set(-0.2, 0, 0.1); a.sc2.visible = true;
      if (t > T.konrad + 0.6) { const c2 = smooth(T.konrad + 0.6, T.konrad + 1.0, t); a.arms[1].rotation.set(-1.25 + 1.0 * c2, 0, -0.15); if (t > T.konrad + 1.4) { a.arms[0].rotation.set(-2.6, 0, 0.3); a.expr = "laugh"; } }
      HIST.slice(0, 12).forEach((c, i) => { const x = RDC.x + 1.6 + (i % 6) * 1.3, z = RDC.z - 2.6 - Math.floor(i / 6) * 1.2; at(c, x + (i % 2) * 0.3, 0, z, 0); c.expr = "smile"; c.neck.rotation.y = (RDC.x + 4.75 - x) * 0.12;
        if (t > T.konrad + 1.0) { c.arms.forEach((ar, j) => ar.rotation.set(-2.5 + Math.sin(t * 9 + i + j) * 0.25, 0, j ? -0.3 : 0.3)); c.expr = "laugh"; } });
      if (k === 17) { ADEN.root.visible = false; HIST.forEach((c) => (c.root.visible = false)); }
    }
    if (k === 19) HIST.slice(0, 14).forEach((c, i) => { const x = RDC.x + (i % 2 ? 1 : -1) * (2.0 + (i % 4) * 1.4), z = RDC.z + 66 + i * 3.1; at(c, x, 0, z, (i % 2 ? -1 : 1) * 1.2); c.shovel.visible = true; const dig = Math.sin(t * 3.2 + i); c.arms[1].rotation.set(-0.9 - 0.6 * dig, 0, 0); c.arms[0].rotation.set(-0.9 - 0.6 * dig, 0, 0.3); c.neck.rotation.x = 0.3; c.root.rotation.x = 0.25 + 0.12 * dig; c.expr = t > T.zwang ? "fear" : "squint"; c.closed = 0.3; });
  }
  if (set === "mem") { const d = at(DU, MEMC.x + 2.3, 0, MEMC.z + 1.4, -2.2); d.neck.rotation.x = 0.35; d.closed = 0.6; d.expr = "neutral"; d.arms.forEach((a, i) => a.rotation.set(-0.15, 0, i ? 0.15 : -0.15)); }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006 + (set === "map" ? 0.03 : 0), c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
// ---------- Effekte ----------
function fx(t) {
  const k = segAt(t), set = SET(k), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  // Grill-Rauch
  SMOKE.forEach((s, i) => { const u = ((t * 0.35 + i / SMOKE.length) % 1); s.position.set(GRILL.x + Math.sin(t + i) * 0.2 * u, 1.2 + u * 2.4, GRILL.z + Math.cos(t * 0.7 + i) * 0.2 * u); s.scale.setScalar(0.3 + u * 1.2); s.material.opacity = 0.35 * Math.sin(u * PI); });
  WURST.forEach((w, i) => (w.rotation.x = Math.floor(t * 0.5 + i) * 1.6));
  // Karte: Linien
  mapDraw({ hb: k >= 13 ? Math.round(smooth(T.hamburg, T.basel + 0.4, t) * 30) / 30 : 0, kb: k >= 18 ? 1 : 0, avus: k >= 13 ? 1 : 0, year: k === 4 ? "" : k === 13 ? "1926" : k === 14 ? "1932" : k === 18 ? "1933" : k === 20 ? "" : "" });
  PINS["Köln"].visible = PINS["Bonn"].visible = k >= 18 || (k === 4 && t > T.gleich); PINS.Hamburg.visible = PINS.Frankfurt.visible = PINS.Basel.visible = k >= 13; PINS.Berlin.visible = k >= 13;
  Object.values(PINS).forEach((p, i) => (p.children[0].position.y = 0.9 + Math.sin(t * 3 + i) * 0.06));
  // Schuldenberg
  { const n = k === 9 ? Math.floor(smooth(T.pump - 0.2, T.s10 - 0.3, t) * 360) : 0; BILLP.forEach(([p, r], i) => { const s = i < n ? 1 : 0; m4.compose(p, q.setFromAxisAngle(V(0, 1, 0), r), V(s, s, s)); BILLS.setMatrixAt(i, m4); }); BILLS.instanceMatrix.needsUpdate = true; PUMP.visible = k === 9 && t > T.pump; }
  TRUCKS.forEach((g, i) => { const z = STC.z + 30 - (t - T.aufr + 1) * 6 - i * 7; g.position.set(STC.x + 1.9, 0, z); g.rotation.y = PI; g.visible = k === 9 && z < STC.z + 32 && z > STC.z - 30; g.userData.wheels.forEach((w) => (w.rotation.x = -t * 10)); });
  // Auto: Drehbühne, Puff, Militärwagen, Münzen
  { const spin = t * 0.4; const gone = smooth(T.kein, T.kein + 0.35, t) * (k === 11 ? 1 : 0); VCAR.rotation.y = spin; VCAR.scale.setScalar(1 - gone + 1e-3); VCAR.visible = gone < 1;
    const jin = k === 11 ? ease.out(smooth(T.kein + 0.3, T.kein + 0.8, t)) : 0; JEEP.rotation.y = spin; JEEP.scale.setScalar(jin * 1.0 + 1e-3); JEEP.visible = jin > 0;
    POOF.forEach((p, i) => { const u = clamp((t - T.kein) / 0.9); const on = k === 11 && u > 0 && u < 1; const a = i / POOF.length * 6.28; p.position.set(CARC.x + Math.cos(a) * (0.5 + u * 2.5), 0.8 + Math.sin(i * 3.1) * 0.5 + u * 0.6, CARC.z + Math.sin(a) * (0.5 + u * 2.5)); p.scale.setScalar(1.2 + u * 1.5); p.material.opacity = on ? 0.8 * (1 - u) : 0; });
    COINP.forEach(([p, r, ph], i) => { const lost = k === 11 ? clamp((t - T.weg + 0.2) * 1.4 - (1 - i / 300)) : 0; const pp = p.clone(); pp.y += lost * 6; pp.x += Math.sin(ph) * lost * 2; const s = lost < 1 ? 1 : 0; m4.compose(pp, q.setFromEuler(new THREE.Euler(r + lost * 6, ph, 0)), V(s, s, s)); COINS.setMatrixAt(i, m4); }); COINS.instanceMatrix.needsUpdate = true; }
  // Autobahn: Rennwagen (AVUS), Band, Verkehr, Schilder
  { const u = (t - T.s12) / (T.s13 - T.s12); RACE.position.set(RDC.x + 4.75, 0, RDC.z - 175 + u * 120); RACE.visible = k === 12; RACE.userData.wheels.forEach((w) => (w.rotation.x = t * 30));
    const cut = t > T.konrad + 0.95 && (k === 16 || k === 17) ? smooth(T.konrad + 0.95, T.konrad + 1.5, t) : k === 17 ? 1 : 0; RIB[0].rotation.z = -1.3 * cut; RIB[1].rotation.z = 1.3 * cut;
    TRAFFIC.forEach((g, i) => { const go = k === 16 ? Math.max(0, t - T.konrad - 1.6) : k === 17 ? t - T.s17 + 4 : -1; const z = RDC.z - 12 - i * 9 + Math.max(0, go) * 9; g.position.set(RDC.x + (i % 2 ? 3.0 : 6.5), 0, z); g.visible = (k === 15 || k === 16 || k === 17) && z < RDC.z + 60; g.userData.wheels.forEach((w) => (w.rotation.x = go > 0 ? t * 12 : 0)); });
    const sw = k > 17 || (k === 17 && t > T.landstr); SIGNA.visible = !sw; SIGNL.visible = sw; }
  // Kerzen flackern
  if (set === "mem") { CANDP.forEach(([p, h, ph], i) => { const f = 0.035 + 0.01 * Math.sin(t * 13 + ph) + 0.006 * Math.sin(t * 31 + ph * 2); m4.compose(V(p.x, h + 0.05, p.z), q.identity(), V(f * 0.7, f * 1.6, f * 0.7)); FLAME.setMatrixAt(i, m4); }); FLAME.instanceMatrix.needsUpdate = true; }
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const LK = (x, y, z) => V(x, y, z);
function orbit(lt, d, c, az0, az1, D0, D1, el = 0.3, fov = 50) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(c.x + Math.sin(a) * D * Math.cos(el), c.y + Math.sin(el) * D, c.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
const sg = (k, t, t0, ny = 0.62, f = 0.6) => { if (t > t0) camSign(SIGNS[k], 0, ny, f, (t - t0) / 0.3); };
const ONC = () => LK(GRILL.x, 1.05, GRILL.z + 0.85), DUG = () => LK(TABLE.x + 0.2, 0.95, TABLE.z + 0.95), TBL = () => LK(TABLE.x, 0.9, TABLE.z);
const MDU = () => LK(MAPC.x + 7.5, 0.8, MAPC.z + 5);
// 0) Hook: Sturzflug von oben in den Garten auf den Onkel am Grill
shot(0, T.s1, (lt, t, d) => { camSpline(lt, d, [LK(-6, 9, -2), LK(-1.5, 4.5, 0.2), LK(1.2, 1.9, 0.6)], [TBL(), LK(1.8, 1.0, 2.2), ONC()], ease.io, 62, 50); hand(t, 0.006); });
// 1) Familienfeier: seitlicher Dolly an der Tafel vorbei
shot(T.s1, T.s2, (lt, t, d) => { if (t < T.grill) camSpline(t - T.s1, T.grill - T.s1, [LK(-4.2, 1.8, -1.2), LK(-3.2, 1.6, -1.4)], [TBL()], ease.sine, 50, 46); else orbit(t - T.grill, T.s2 - T.grill, ONC(), PI + 0.9, PI + 0.65, 4.4, 4.0, 0.2, 50); });
// 2) Du (vorne) rollst die Augen, der Onkel im Hintergrund
shot(T.s2, T.s3, (lt, t, d) => camSpline(lt, d, [LK(TABLE.x + 0.9, 2.5, TABLE.z - 1.5), LK(TABLE.x + 0.6, 2.35, TABLE.z - 1.2)], [LK(TABLE.x + 0.3, 1.0, TABLE.z + 1.3)], ease.sine, 50, 46));
// 3) Frage-Banner: Kamera steigt hoch über den Garten
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(3.5, 2.0, 5.5), LK(2.5, 6.5, 6.5)], [ONC(), TBL()], ease.io, 50, 60));
// 4) Faktencheck: über die Karte, du läufst drauf; „gleich“ → Push auf Köln
shot(T.s4, T.s5, (lt, t, d) => { if (t < T.gleich) camSpline(t - T.s4, T.gleich - T.s4, [LK(MAPC.x + 4, 9, MAPC.z + 15), LK(MAPC.x + 8.5, 3.0, MAPC.z + 10.5)], [LK(MAPC.x, 0, MAPC.z), MDU()], ease.io, 56, 50);
  else camSpline(t - T.gleich, T.s5 - T.gleich, [LK(MAPC.x - 3.5, 4.0, MAPC.z + 4.5), LK(MAPC.x - 4.6, 2.6, MAPC.z + 2.6)], [GEO2(...CITY.Köln)], ease.out, 50, 40);
  sg("check", t, T.faktencheck, 0.66, 0.66); if (t > T.drei && t < T.gleich) { SIGNS.check.visible = false; sg("drei", t, T.drei, 0.66, 0.55); } if (t > T.gleich) { SIGNS.check.visible = SIGNS.drei.visible = false; sg("q", t, T.gleich + 0.3, 0.5, 0.25); } });
// 5) Mythos 1: Schlange vor dem Arbeitsamt, dann laufen alle los
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(STC.x - 1.5, 3.0, STC.z + 16), LK(STC.x - 1.8, 2.0, STC.z + 9)], [LK(STC.x - 5.4, 1.0, STC.z + 4), LK(STC.x - 5, 1.0, STC.z + 3)], ease.sine, 50, 52);
  sg("m1", t, T.myth1, 0.66, 0.62); if (t > T.sechs) { SIGNS.m1.visible = false; sg("sechs", t, T.sechs, 0.66, 0.62); } if (t > T.j1938) { SIGNS.sechs.visible = false; sg("y38", t, T.j1938, 0.66, 0.6); } });
// 6) Punkt für den Onkel? – Jubel, dann „Warte“ (Ruck)
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, ONC(), PI - 0.95, PI - 0.7, 4.4, 4.0, 0.22, 50); sg("punkt", t, T.punkt, 0.66, 0.5); if (t > T.warte) { SIGNS.punkt.visible = false; sg("warte", t, T.warte, 0.62, 0.55); if (t < T.warte + 0.25) shakeCam(t, 0.03); } });
// 7) Weltwirtschaft: Straße hoch, Leute gehen zur Arbeit
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [LK(STC.x + 2.5, 1.6, STC.z + 4), LK(STC.x + 1.5, 2.6, STC.z + 12)], [LK(STC.x - 1, 1.2, STC.z + 14), LK(STC.x, 1.4, STC.z + 22)], ease.sine, 54, 50); sg("welt", t, T.welt, 0.66, 0.6); if (t > T.programme) { SIGNS.welt.visible = false; sg("prog", t, T.programme, 0.66, 0.66); } });
// 8) Frauen raus, Statistik, Wehrpflicht: Arbeitsamt-Tür, dann marschierende Soldaten
shot(T.s8, T.s9, (lt, t, d) => { if (t < T.wehr) camSpline(t - T.s8, T.wehr - T.s8, [LK(STC.x - 1.2, 1.6, STC.z + 3.5), LK(STC.x - 1.8, 1.5, STC.z + 5)], [LK(STC.x - 5.5, 1.1, STC.z - 0.5), LK(STC.x - 3.8, 1.0, STC.z + 3)], ease.sine, 50, 50);
  else camSpline(t - T.wehr, T.s9 - T.wehr, [LK(STC.x + 3.2, 0.5, STC.z - 4), LK(STC.x + 3.4, 0.6, STC.z - 1)], [LK(STC.x, 1.4, STC.z - 12)], ease.sine, 46, 50);
  sg("frauen", t, T.frauen, 0.66, 0.55); if (t > T.juden) { SIGNS.frauen.visible = false; sg("statistik", t, T.juden, 0.66, 0.6); } if (t > T.wehr) { SIGNS.statistik.visible = false; sg("wehr", t, T.wehr + 0.1, 0.66, 0.55); } });
// 9) Auf Pump: Schuldenberg wächst, Militär-Lkw rollen vorbei
shot(T.s9, T.s10, (lt, t, d) => orbit(lt, d, LK(STC.x + 1.2, 2.2, STC.z - 16), 0.6, 1.1, 11, 9.5, 0.2, 52));
// 10) Mythos 2: Auto auf der Drehbühne, Sparer drum herum
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(CARC.x + 7, 3.2, CARC.z + 9), LK(CARC.x + 2, 2.2, CARC.z + 8.5)], [LK(CARC.x, 0.9, CARC.z)], ease.io, 50, 48); sg("m2", t, T.myth2, 0.66, 0.62); if (t > T.marke - 0.6) { SIGNS.m2.visible = false; sg("sparer", t, T.marke - 0.6, 0.66, 0.6); if (t > T.marke + 0.4) { SIGNS.sparer.visible = false; sg("karte", t, T.marke + 0.4, 0.4, 0.42); } } });
// 11) Kein einziges: Puff → Militärwagen, Münzen fliegen weg
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, LK(CARC.x + 1, 1.0, CARC.z + 0.5), -0.5, 0.15, 8.5, 8.0, 0.22, 50); if (IN(T.kein, T.kein + 0.3, t)) shakeCam(t, 0.03); sg("null", t, T.kein + 0.2, 0.66, 0.5); if (t > T.weg) { SIGNS.null.visible = false; sg("weg", t, T.weg, 0.66, 0.5); } });
// 12) Mythos 3: AVUS 1921 – Rennwagen rast unter dem Bogen durch
shot(T.s12, T.s13, (lt, t, d) => { const z = RDC.z - 175 + ((t - T.s12) / (T.s13 - T.s12)) * 120; camSpline(lt, d, [LK(RDC.x + 11, 1.4, RDC.z - 112), LK(RDC.x + 10, 2.0, RDC.z - 104)], [LK(RDC.x + 4.75, 1.4, Math.min(z, RDC.z - 106))], ease.lin, 50, 52); sg("m3", t, T.myth3, 0.66, 0.68); if (t > T.avus) SIGNS.m3.visible = false; });
// 13) 1926: Linie Hamburg → Basel wächst, du zeigst darauf
shot(T.s13, T.s14, (lt, t, d) => { camSpline(lt, d, [LK(MAPC.x + 7, 6.5, MAPC.z - 12), LK(MAPC.x + 7, 8, MAPC.z + 9)], [GEO2(...CITY.Hamburg), GEO2(...CITY.Basel)], ease.io, 54, 56); sg("y1926", t, T.verein, 0.66, 0.4); });
// 14) Hitlers Partei: dagegen (Stempel)
shot(T.s14, T.s15, (lt, t, d) => { orbit(lt, d, MDU(), -0.7, -1.1, 4.4, 3.8, 0.35, 50); sg("dagegen", t, T.dagegen, 0.62, 0.62); if (IN(T.dagegen, T.dagegen + 0.25, t)) shakeCam(t, 0.02); });
// 15) 1932: Eröffnung – Totale über die Autobahn, Band + Menge von hinten
shot(T.s15, T.s16, (lt, t, d) => { camSpline(lt, d, [LK(RDC.x - 14, 11, RDC.z - 26), LK(RDC.x - 6, 5, RDC.z - 11)], [LK(RDC.x + 4.75, 1, RDC.z + 10), LK(RDC.x + 4.75, 1.2, RDC.z)], ease.io, 54, 50); sg("y1932", t, T.j1932, 0.66, 0.4); });
// 16) Enthüllung: Orbit nach vorne auf Konrad Adenauer, Band wird durchgeschnitten
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, LK(RDC.x + 4.75, 1.15, RDC.z - 0.75), 1.1, 0.12, 4.6, 3.6, 0.15, 48); if (t > T.konrad) sg("aden", t, T.konrad + 0.2, 0.68, 0.62); if (t > T.macht - 0.6) { SIGNS.aden.visible = false; sg("vorher", t, T.macht - 0.6, 0.68, 0.62); } });
// 17) Dreist: Schild AUTOBAHN → LANDSTRASSE
shot(T.s17, T.s18, (lt, t, d) => { camSpline(lt, d, [LK(RDC.x + 8.6, 2.0, RDC.z - 18), LK(RDC.x + 8.9, 2.4, RDC.z - 12)], [LK(RDC.x + 10.0, 3.0, RDC.z + 6)], ease.out, 50, 46); sg("dreist", t, T.dreist, 0.7, 0.5); if (t > T.landstr) { SIGNS.dreist.visible = false; if (t < T.landstr + 0.25) shakeCam(t, 0.025); } });
// 18) Alte Pläne als eigene Idee: Karte von oben, Stempel GEKLAUT
shot(T.s18, T.s19, (lt, t, d) => { orbit(lt, d, LK(MAPC.x - 1, 0, MAPC.z), 0.2, -0.3, 19, 17, 1.2, 50); sg("geklaut", t, T.plaene, 0.62, 0.62); if (IN(T.plaene, T.plaene + 0.25, t)) shakeCam(t, 0.03); });
// 19) Baustelle: Arbeiter schuften, es wird dunkler
shot(T.s19, T.s20, (lt, t, d) => { camSpline(lt, d, [LK(RDC.x - 4, 2.2, RDC.z + 66), LK(RDC.x - 3, 1.7, RDC.z + 74)], [LK(RDC.x + 1, 1.0, RDC.z + 74), LK(RDC.x + 1, 1.0, RDC.z + 84)], ease.sine, 52, 50); sg("lohn", t, T.lohn, 0.66, 0.55); if (t > T.zwang) { SIGNS.lohn.visible = false; sg("zwang", t, T.zwang, 0.66, 0.6); } });
// 20) Fazit: Karte, Stempel MYTHOS ✗ → PROPAGANDA
shot(T.s20, T.s21, (lt, t, d) => { orbit(lt, d, MDU(), -1.3, -0.6, 4.6, 4.0, 0.3, 50); sg("mythos", t, T.erfunden, 0.66, 0.6); if (t > T.propaganda) { SIGNS.mythos.visible = false; sg("propa", t, T.propaganda, 0.66, 0.66); if (t < T.propaganda + 0.25) shakeCam(t, 0.02); } });
// 21) Gedenken: Kerzenmeer, Kamera steigt langsam
shot(T.s21, T.s22, (lt, t, d) => { camSpline(lt, d, [LK(MEMC.x + 1.6, 1.5, MEMC.z + 8.5), LK(MEMC.x + 1.0, 4.5, MEMC.z + 11)], [LK(MEMC.x + 0.9, 0.9, MEMC.z + 1), LK(MEMC.x + 0.6, 0.3, MEMC.z - 2)], ease.sine, 48, 56); sg("sechzig", t, T.sechzig, 0.68, 0.62); if (t > T.juden21 - 0.3) { SIGNS.sechzig.visible = false; sg("juden", t, T.juden21 - 0.3, 0.68, 0.68); } });
// 22) Kommentarfrage: zurück am Tisch, du schaust in die Kamera
shot(T.s22, T.s23, (lt, t, d) => camSpline(lt, d, [LK(TABLE.x - 0.6, 2.9, TABLE.z - 1.6), LK(TABLE.x - 0.2, 2.8, TABLE.z - 1.4)], [LK(TABLE.x + 0.2, 0.95, TABLE.z + 1.2)], ease.sine, 50, 46));
// 23) Loop: der Onkel holt wieder Luft – du greifst dir an die Stirn
shot(T.s23, T.s24, (lt, t, d) => camSpline(lt, d, [LK(3.9, 1.9, -1.9), LK(3.4, 1.8, -1.5)], [LK(0.6, 1.0, 1.2)], ease.sine, 50, 46));
// 24) Outro: hoch über den Garten
shot(T.s24, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(-2, 2.2, -3.5), LK(-4, 7, -4.5)], [TBL(), LK(0.5, 0.5, 2)], ease.io, 52, 60));
// =====================================================================
// Rendern
// =====================================================================
const ENVS = { garden: { bg: "#8fc4ee", fog: "#efe0c8", fd: 0.012, sun: 3.4, sunC: "#ffd8a0", hemi: 0.5, sat: 1.1, warm: 0.12, vig: 0.38, exp: 1.0, r: 9 },
  map: { bg: "#1a1410", fog: "#1a1410", fd: 0.02, sun: 1.8, sunC: "#ffe0b0", hemi: 0.35, sat: 0.95, warm: 0.12, vig: 0.6, exp: 1.0, r: 14 },
  street: { bg: "#d8ccb4", fog: "#d0c4ac", fd: 0.02, sun: 2.8, sunC: "#ffe6c0", hemi: 0.55, sat: 0.5, warm: 0.32, vig: 0.55, exp: 1.0, r: 18 },
  car: { bg: "#141016", fog: "#141016", fd: 0.03, sun: 0.4, sunC: "#ffe6c0", hemi: 0.35, sat: 0.62, warm: 0.25, vig: 0.6, exp: 1.0, r: 9 },
  road: { bg: "#b8d0e8", fog: "#dde4ea", fd: 0.006, sun: 3.2, sunC: "#ffe6c0", hemi: 0.55, sat: 0.62, warm: 0.28, vig: 0.45, exp: 1.0, r: 16 },
  mem: { bg: "#04050a", fog: "#04050a", fd: 0.035, sun: 0, sunC: "#ffffff", hemi: 0.06, sat: 0.8, warm: 0.05, vig: 0.6, exp: 1.0, r: 10 } };
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s; const k = segAt(t), set = SET(k), E = ENVS[set];
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = E.sat; g.warm.value = E.warm; g.dark.value = 0; g.heat.value = 0; g.vig.value = E.vig; g.grain.value = set === "street" || set === "car" || set === "road" ? 0.028 : 0.012;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t); fx(t);
  ZONE.background.set(E.bg); ZONE.fog.color.set(E.fog); ZONE.fog.density = E.fd;
  const c = SC[set]; let sc = c; if (set === "road") sc = V(RDC.x + 4, 0, k === 12 ? RDC.z - 110 : k === 19 ? RDC.z + 78 : RDC.z); if (set === "street") sc = V(STC.x, 0, k === 9 ? STC.z - 12 : STC.z + 4); if (set === "map") sc = V(MAPC.x - 2, 0, MAPC.z);
  sunAt(sc.x, sc.y, sc.z, E.r); sun.intensity = E.sun; sun.color.set(E.sunC); hemi.intensity = E.hemi; rim.intensity = set === "mem" ? 0.2 : 1.4; grillL.intensity = set === "garden" ? 2.5 : 0; memL.forEach((l, i) => (l.intensity = set === "mem" ? 7 + Math.sin(t * 9 + i * 2) * 0.8 : 0));
  if (k === 19) { const z = smooth(T.zwang - 0.5, T.zwang + 0.8, t); sun.intensity = lerp(1.6, 0.7, z); g.sat.value = lerp(0.45, 0.25, z); g.dark.value = 0.2 * z; ZONE.background.set("#9aa0a8"); ZONE.fog.color.set("#a8acb0"); ZONE.fog.density = 0.014; }
  if (k === 6 && t > T.warte) { g.sat.value = 0.25; g.vig.value = 0.6; }
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.45)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.01 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camFill.intensity = set === "mem" ? 0.3 : set === "garden" ? 0.8 : 1.0; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  for (const m of [T.warte, T.dagegen, T.landstr, T.plaene, T.propaganda]) if (IN(m, m + 0.25, t)) { g.flash.value = 0.45 * (1 - (t - m) / 0.25); g.flashCol.value.set("#ff6060"); g.rgb.value = 0.5 * (1 - (t - m) / 0.25); }
  if (IN(T.kein, T.kein + 0.25, t)) { g.flash.value = 0.6 * (1 - (t - T.kein) / 0.25); g.flashCol.value.set("#ffffff"); }
  if (IN(T.konrad, T.konrad + 0.3, t)) { g.flash.value = 0.5 * (1 - (t - T.konrad) / 0.3); g.flashCol.value.set("#fff6d8"); }
  camera.near = 0.03; camera.far = 600; camera.updateProjectionMatrix();
  bloom.strength = set === "mem" ? 0.8 : 0.3; bloom.threshold = set === "mem" ? 0.6 : 0.9; renderer.toneMappingExposure = E.exp;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
