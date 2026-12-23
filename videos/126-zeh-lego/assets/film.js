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
// ===================== Gemeinsamer Welt-Kopf (Licht, Schilder, Helfer) – ab Video 126 =====================
{ const ff = new FontFace("Emoji", "url(assets/fonts/NotoColorEmoji.ttf)"); document.fonts.add(ff); await ff.load(); }
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.5;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#dfe8f0"), 0.01); ZONE.background = new THREE.Color("#bcd8f0");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), blobM); b.position.y = 0.006; b.renderOrder = 1; ZONE.add(b); c.blob = b; return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One', 'Emoji'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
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
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
const card = (k, txt, bg, fg, w, h, font, border) => { const s = signMesh(txt, w, h, bg, fg, font, { border }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
// ===================== Gemeinsame Modelle (Fuß, Gehirn, Lego, Löwe, Boxring, Stempel) – ab Video 126 =====================
const clay = (c, r = 0.5) => M(c, { roughness: r });
// Riesen-Fuß (Knete): Sohle, Ferse, 5 Zehen, Knöchel. Zehen zeigen nach +z. Rückgabe { g, toes, nails }
function makeFoot(skin = "#e8b896", ankH = 1.2) { const g = new THREE.Group(); const m = clay(skin, 0.45);
  const sole = sph(1, m, 40); sole.scale.set(0.46, 0.26, 0.95); sole.position.set(0, 0.26, 0); g.add(sole);
  const heel = sph(0.36, m, 32); heel.position.set(0, 0.32, -0.72); g.add(heel);
  const ank = cyl(0.3, 0.36, ankH, m, 32); ank.position.set(0, 0.35 + ankH / 2, -0.55); g.add(ank);
  const toes = [], nails = []; const TX = [-0.3, -0.12, 0.05, 0.2, 0.33], TR = [0.16, 0.12, 0.11, 0.1, 0.085];
  TX.forEach((x, i) => { const t = new THREE.Group(); t.position.set(x, 0.18, 0.92 - i * 0.07 - Math.abs(i - 1) * 0.02); const s = sph(TR[i], m, 24); s.scale.set(1, 0.9, 1.25); t.add(s);
    const n = sph(TR[i] * 0.62, M("#f6d8cc", { roughness: 0.2 }), 16); n.scale.set(1, 0.4, 0.9); n.position.set(0, TR[i] * 0.62, TR[i] * 0.45); t.add(n); g.add(t); toes.push(t); nails.push(n); });
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return { g, toes, nails, m }; }
// Gehirn: zwei gefaltete Hälften + Kleinhirn + Stamm. Rückgabe { g, mat }
function brainHalf(seed) { const geoB = new THREE.SphereGeometry(1, 150, 110); const p = geoB.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); const f = Math.sin(n.x * 9 + Math.sin(n.y * 7 + seed) * 2.4 + Math.sin(n.z * 5) * 1.5) * Math.cos(n.y * 8 + Math.sin(n.z * 6 + seed) * 2.0) + 0.5 * Math.sin(n.z * 14 + n.x * 4 + seed);
    v.copy(n).multiplyScalar(1 + 0.018 * f - 0.07 * Math.exp(-(f * f) / 0.012)); p.setXYZ(i, v.x, v.y, v.z); } geoB.computeVertexNormals(); return geoB; }
function makeBrain(col = "#f2a6b4") { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, emissive: "#000000" });
  for (const s of [-1, 1]) { const h = mesh(brainHalf(s * 3), mat); h.scale.set(0.5, 0.62, 0.86); h.position.set(s * 0.26, 0, 0); g.add(h); }
  const cb = mesh(brainHalf(7), M("#e08e9e", { roughness: 0.45 })); cb.scale.set(0.42, 0.22, 0.26); cb.position.set(0, -0.42, -0.5); g.add(cb);
  const st = cyl(0.12, 0.08, 0.6, M("#e898a6", { roughness: 0.5 })); st.position.set(0, -0.62, -0.25); st.rotation.x = 0.35; g.add(st);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return { g, mat }; }
// Legostein 2×4 (rot, glänzend), Einheit ≈ 1 = Länge
function makeLego(col = "#d8262b") { const g = new THREE.Group(); const m = M(col, { roughness: 0.22, metalness: 0.0 });
  const b = box(1, 0.36, 0.5, m, 0.02); b.position.y = 0.18; g.add(b);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const s = cyl(0.075, 0.075, 0.07, m, 20); s.position.set(-0.375 + i * 0.25, 0.395, -0.125 + j * 0.25); g.add(s); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }
// Löwe (Knete): Körper, Mähne, Kopf, Beine, Schwanz. Blick nach +z. Rückgabe { g, head, jaw, legs, tail }
function makeLion(mane = "#8a4a1a") { const g = new THREE.Group(); const fur = clay("#d8a050", 0.6), mm2 = clay(mane, 0.85);
  const body = sph(1, fur, 32); body.scale.set(0.55, 0.5, 1.1); body.position.set(0, 0.95, 0); g.add(body);
  const legs = [[-0.32, 0.6], [0.32, 0.6], [-0.32, -0.62], [0.32, -0.62]].map(([x, z]) => { const L = new THREE.Group(); L.position.set(x, 0.9, z); const c = mesh(new THREE.CapsuleGeometry(0.15, 0.62, 6, 14), fur); c.position.y = -0.45; L.add(c); const p = sph(0.17, fur, 14); p.scale.set(1, 0.6, 1.25); p.position.set(0, -0.86, 0.06); L.add(p); g.add(L); return L; });
  const head = new THREE.Group(); head.position.set(0, 1.4, 1.05); g.add(head);
  const r = mulberry32(9); for (let i = 0; i < 46; i++) { const a = r() * 6.28, e = (r() - 0.35) * 2.2; const q = sph(0.22 + r() * 0.08, mm2, 12); q.position.set(Math.cos(a) * Math.cos(e) * 0.5, Math.sin(e) * 0.45, -0.12 - Math.abs(Math.sin(a)) * 0.15 + Math.sin(a) * Math.cos(e) * 0.2); head.add(q); }
  const sk = sph(0.42, fur, 28); sk.scale.set(1, 0.95, 1.0); sk.position.set(0, 0, 0.2); head.add(sk);
  const mz = sph(0.24, clay("#ecc890"), 20); mz.scale.set(1.1, 0.75, 0.9); mz.position.set(0, -0.12, 0.52); head.add(mz);
  const nose = sph(0.08, clay("#3a2420", 0.3), 12); nose.scale.set(1.3, 0.8, 0.8); nose.position.set(0, -0.02, 0.72); head.add(nose);
  for (const s of [-1, 1]) { const e = sph(0.075, M("#f8e8a0", { roughness: 0.2 }), 14); e.position.set(s * 0.17, 0.12, 0.54); head.add(e); const p = sph(0.04, M("#111"), 10); p.position.set(s * 0.17, 0.12, 0.61); head.add(p);
    const ear = sph(0.11, fur, 12); ear.scale.set(1, 1, 0.5); ear.position.set(s * 0.3, 0.36, 0.1); head.add(ear); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.22, 0.42); head.add(jaw); const jm = sph(0.17, clay("#ecc890"), 16); jm.scale.set(1, 0.5, 0.9); jm.position.set(0, -0.04, 0.08); jaw.add(jm);
  const mouthIn = sph(0.15, M("#7a1a20"), 14); mouthIn.scale.set(1, 0.4, 0.6); mouthIn.position.set(0, 0.02, 0.1); jaw.add(mouthIn);
  for (const s of [-1, 1]) { const f = mesh(new THREE.ConeGeometry(0.03, 0.1, 8), M("#fffaf0")); f.rotation.x = PI; f.position.set(s * 0.08, -0.05, 0.62); head.add(f); }
  const tail = new THREE.Group(); tail.position.set(0, 1.1, -1.05); g.add(tail); const tc = mesh(new THREE.CapsuleGeometry(0.05, 0.9, 4, 8), fur); tc.position.set(0, -0.3, -0.3); tc.rotation.x = 0.8; tail.add(tc); const tuft = sph(0.12, mm2, 12); tuft.position.set(0, -0.62, -0.62); tail.add(tuft);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return { g, head, jaw, legs, tail }; }
function lionPose(L, t, mode = "walk", seed = 0) { const ph = t * 6 + seed;
  if (mode === "walk") L.legs.forEach((l, i) => (l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : PI)) * 0.45));
  else L.legs.forEach((l) => (l.rotation.x = 0));
  L.tail.rotation.set(0.2 + Math.sin(t * 2 + seed) * 0.15, Math.sin(t * 1.6 + seed) * 0.5, 0);
  L.jaw.rotation.x = mode === "roar" ? 0.55 + Math.sin(t * 20) * 0.05 : 0.05 + Math.max(0, Math.sin(t * 1.3 + seed)) * 0.08;
  L.head.rotation.set(mode === "roar" ? -0.25 : 0, Math.sin(t * 0.8 + seed) * 0.25, 0); }
// Großer Stempel (rot, schräg) als kamerafestes Schild
function stampSign(txt, col = "#e8262b") { const t = canvasTex(1024, 384, (c, W2, H2) => { c.translate(W2 / 2, H2 / 2); c.rotate(-0.12); c.strokeStyle = col; c.lineWidth = 26; c.strokeRect(-470, -150, 940, 300); c.fillStyle = col; c.font = "150px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 12); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 11; s.visible = false; ZONE.add(s); return s; }
// Sterne / Schmerzblitze um einen Punkt (Cartoon)
const STARS = Array.from({ length: 8 }, (_, i) => { const s = signMesh(i % 2 ? "✦" : "★", 0.5, 0.5, "#00000000", i % 3 ? "#ffe14a" : "#ffffff", 400, { transparent: true, stroke: "#3a2200" }); s.material.depthTest = false; s.renderOrder = 9; s.visible = false; ZONE.add(s); return s; });
function starsAt(P, t, t0, dur = 1.6, R = 0.45) { const u = (t - t0) / dur; STARS.forEach((s, i) => { s.visible = u > 0 && u < 1; if (!s.visible) return; const a = t * 3.2 + i * 0.785; s.position.set(P.x + Math.cos(a) * R, P.y + 0.1 * Math.sin(a * 2), P.z + Math.sin(a) * R); s.quaternion.copy(camera.quaternion); s.scale.setScalar(Math.min(1, u * 6) * (1 - u) * 1.4 + 0.2); }); }
// =====================================================================
// ZONE (Video 126 „Zeh vs. Lego“): Sets je 200 m auseinander
//   Wohnzimmer x 0 · Körper-Innen (Riesenfuß, Nerv, Gehirn) x 200 · Lego-Makro x 400 · Arena (Duell) x 600
// =====================================================================
// ---------- Wohnzimmer ----------
const ROOM = V(0, 0, 0);
{ const wood = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(4); for (let y = 0; y < 8; y++) { c.fillStyle = `hsl(${28 + r() * 6},${42 + r() * 10}%,${46 + r() * 8}%)`; c.fillRect(0, y * 64, w, 62); c.fillStyle = "rgba(60,30,10,0.18)"; for (let i = 0; i < 30; i++) c.fillRect(r() * w, y * 64 + r() * 60, 40 + r() * 80, 2); c.fillStyle = "#5a3a20"; c.fillRect(0, y * 64 + 62, w, 2); c.fillRect((r() * w) | 0, y * 64, 2, 64); } }, [4, 4]);
  ground(0, 0, 12, 12, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55 }));
  const wall = M("#e8dcc8", { roughness: 0.9 }); plain(12, 4, 0.2, wall, 0, 2, -4.5); plain(0.2, 4, 12, wall, -4.5, 2, 0); plain(0.2, 4, 12, wall, 4.6, 2, 0);
  plain(12, 0.12, 0.06, M("#f4f2ee"), 0, 0.06, -4.38); plain(0.06, 0.12, 12, M("#f4f2ee"), -4.38, 0.06, 0);
  const rug = mesh(new THREE.CircleGeometry(1.7, 48).rotateX(-PI / 2), M("#3a6a9a", { roughness: 1 }), -1.3, 0.008, 1.1); rug.receiveShadow = true; ZONE.add(rug);
  const rug2 = mesh(new THREE.RingGeometry(1.45, 1.6, 48).rotateX(-PI / 2), M("#f2d07a", { roughness: 1 }), -1.3, 0.01, 1.1); ZONE.add(rug2);
  // Sofa hinten
  const sof = M("#c0533a", { roughness: 0.8 }); plain(3.4, 0.45, 1.0, sof, 0.2, 0.42, -3.6); plain(3.4, 0.8, 0.3, sof, 0.2, 0.9, -4.05); for (const s of [-1, 1]) plain(0.3, 0.65, 1.0, sof, 0.2 + s * 1.75, 0.6, -3.6);
  for (const s of [-1, 1]) { const k = box(0.5, 0.5, 0.18, M(s > 0 ? "#f2d07a" : "#6ab0d0"), 0.08); k.position.set(0.2 + s * 1.0, 0.85, -3.75); k.rotation.z = s * 0.2; ZONE.add(k); }
  // Fenster mit Abendlicht, Pflanze, Stehlampe, Regal, TV
  const win = signMesh("", 2.2, 1.6, "#ffb870", "#000", 10, { glow: 0.9 }); win.position.set(-4.38, 2.2, -1.2); win.rotation.y = PI / 2; ZONE.add(win); plain(0.08, 1.7, 0.08, M("#f4f2ee"), -4.34, 2.2, -1.2); plain(0.08, 0.08, 2.3, M("#f4f2ee"), -4.34, 2.2, -1.2);
  const pot = cyl(0.25, 0.2, 0.45, M("#d8d0c0"), 20); pot.position.set(-3.8, 0.22, -3.8); ZONE.add(pot); for (let i = 0; i < 7; i++) { const l = sph(0.32, M("#3f8a36", { roughness: 0.8 }), 12); l.scale.set(0.5, 1.2, 0.3); l.position.set(-3.8 + Math.cos(i) * 0.2, 0.9 + (i % 3) * 0.15, -3.8 + Math.sin(i) * 0.2); l.rotation.set(Math.sin(i) * 0.5, i, Math.cos(i) * 0.5); ZONE.add(l); }
  plain(0.04, 1.7, 0.04, M("#222"), 3.8, 0.85, -3.8); const sh = cyl(0.12, 0.3, 0.35, M("#f8e8c8", { emissive: "#ffcf88", emissiveIntensity: 0.8 }), 20); sh.position.set(3.8, 1.8, -3.8); ZONE.add(sh);
  plain(1.6, 1.0, 0.08, M("#111"), 2.0, 1.7, 4.45); plain(1.8, 0.5, 0.4, M("#8a6a4a"), 2.0, 0.25, 4.25);
  for (let i = 0; i < 3; i++) { plain(1.4, 0.05, 0.3, M("#8a6a4a"), 4.35, 1.2 + i * 0.5, 1.5); for (let j = 0; j < 5; j++) plain(0.08, 0.34, 0.22, M(["#c0392b", "#2e86c1", "#f1c40f", "#27ae60", "#8e44ad"][(i + j) % 5]), 4.35, 1.4 + i * 0.5, 1.0 + j * 0.2 + i * 0.05); } }
const lampL = new THREE.PointLight("#ffc888", 6, 9, 1.5); lampL.position.set(3.6, 1.9, -3.4); ZONE.add(lampL);
// Couchtisch mit gemeiner Ecke (Bein vorne links bei TLEG)
const TABLE = V(0.9, 0, -0.6), TLEG = V(TABLE.x - 0.62, 0, TABLE.z + 0.32);
{ const wm = M("#7a4a2a", { roughness: 0.45 }); plain(1.4, 0.08, 0.8, wm, TABLE.x, 0.46, TABLE.z); for (const [dx, dz] of [[-0.62, 0.32], [0.62, 0.32], [-0.62, -0.32], [0.62, -0.32]]) plain(0.09, 0.44, 0.09, wm, TABLE.x + dx, 0.22, TABLE.z + dz);
  const mug = cyl(0.06, 0.06, 0.12, M("#f4f2ee"), 16); mug.position.set(TABLE.x + 0.3, 0.56, TABLE.z); ZONE.add(mug); plain(0.4, 0.03, 0.28, M("#2e86c1"), TABLE.x - 0.2, 0.515, TABLE.z + 0.1); }
// Legosteine auf dem Teppich
const LEGOS = [["#d8262b", -1.0, 1.55, 0.4], ["#f1c40f", -1.6, 0.8, 1.2], ["#2e86c1", -0.7, 0.5, 2.1], ["#27ae60", -2.0, 1.4, 0.9], ["#f4f2ee", -1.3, 1.9, 2.6]].map(([c, x, z, r]) => { const l = makeLego(c); l.scale.setScalar(0.065); l.position.set(x, 0.01, z); l.rotation.y = r; ZONE.add(l); return l; });
const LSTEP = V(-1.0, 0, 1.55);   // der Stein, auf den du trittst
const ICE = box(0.3, 0.12, 0.22, M("#9ad8ff", { roughness: 0.2, transparent: true, opacity: 0.85 }), 0.05); ICE.visible = false; ZONE.add(ICE);
// ---------- Körper-Innen (dunkelblau, Riesenfuß, Nervenbahn, Gehirn) ----------
const BODY = V(200, 0, 0);
{ const g = mesh(new THREE.CircleGeometry(40, 64).rotateX(-PI / 2), M("#141a3a", { roughness: 0.9 }), BODY.x, 0, BODY.z); g.receiveShadow = true; ZONE.add(g);
  const r = mulberry32(12); for (let i = 0; i < 60; i++) { const s = glow(["#6a8aff", "#ff6aa8", "#8affe0"][i % 3], 0.3 + r() * 0.8, 0.25 + r() * 0.3); s.position.set(BODY.x + (r() - 0.5) * 40, 1 + r() * 14, BODY.z - 4 - r() * 24); ZONE.add(s); } }
const BFOOT = makeFoot("#e8b896", 0.7); BFOOT.g.scale.setScalar(2.6); BFOOT.g.position.set(BODY.x, 0, BODY.z); ZONE.add(BFOOT.g);
const BLEG = plain(0.6, 3.2, 0.6, M("#7a4a2a", { roughness: 0.45 }), BODY.x + 0.95, 1.6, BODY.z + 3.2);   // Riesen-Tischbein
const littleToe = () => { BFOOT.g.updateMatrixWorld(true); return BFOOT.toes[4].localToWorld(V(0, 0, 0)); };
const GHOST = sph(0.085, new THREE.MeshBasicMaterial({ color: "#6ae0ff", transparent: true, opacity: 0.5, depthWrite: false }), 20); GHOST.scale.set(1, 0.9, 1.25); BFOOT.g.add(GHOST); GHOST.visible = false;
// Nervenbahn vom kleinen Zeh hoch zum Gehirn
const BRN = makeBrain(); BRN.g.scale.setScalar(2.2); BRN.g.position.set(BODY.x - 3, 10.5, BODY.z - 9); ZONE.add(BRN.g);
const NERVE = (() => { const a = littleToe(); return new THREE.CatmullRomCurve3([a.clone().add(V(0, 0.2, 0)), V(BODY.x + 0.6, 1.6, BODY.z - 1.2), V(BODY.x - 0.2, 3.5, BODY.z - 2.6), V(BODY.x - 1.6, 6.5, BODY.z - 5.5), V(BODY.x - 2.7, 9.2, BODY.z - 8.2)]); })();
ZONE.add(mesh(new THREE.TubeGeometry(NERVE, 120, 0.07, 10), new THREE.MeshStandardMaterial({ color: "#f2d070", emissive: "#a07a20", emissiveIntensity: 0.6, roughness: 0.4 })));
const SIG1 = glow("#fff2a0", 1.6, 0), SIG1c = sph(0.16, NEON("#fff6c0", 2.5), 16); const SIG2 = glow("#ff4a3a", 2.4, 0), SIG2c = sph(0.22, NEON("#ff5a4a", 2.0), 16); ZONE.add(SIG1, SIG1c, SIG2, SIG2c);
const bodyL = new THREE.PointLight("#9ab0ff", 30, 30, 1.4); bodyL.position.set(BODY.x + 3, 7, BODY.z + 6); ZONE.add(bodyL);
// Querschnitt-Zeh (Haut durchsichtig, Knochen innen)
const XT = V(BODY.x + 14, 0, BODY.z);
const XSKIN = sph(1.1, new THREE.MeshStandardMaterial({ color: "#f0b898", roughness: 0.35, transparent: true, opacity: 0.32, depthWrite: false }), 40); XSKIN.scale.set(1, 0.85, 1.5); XSKIN.position.set(XT.x, 1.1, XT.z); ZONE.add(XSKIN);
const XBONE = mesh(new THREE.CapsuleGeometry(0.42, 1.2, 8, 20), M("#f4efe2", { roughness: 0.35 })); XBONE.rotation.x = PI / 2; XBONE.position.set(XT.x, 1.1, XT.z - 0.1); ZONE.add(XBONE);
const XNAIL = sph(0.62, M("#f6d8cc", { roughness: 0.15 }), 24); XNAIL.scale.set(1, 0.3, 0.9); XNAIL.position.set(XT.x, 1.95, XT.z + 0.7); ZONE.add(XNAIL);
const XEDGE = plain(3.0, 1.2, 1.2, M("#7a4a2a", { roughness: 0.45 }), XT.x + 3.2, 1.2, XT.z + 1.8);
// ---------- Lego-Makro (Teppich, Riesenstein, Riesenfuß von oben) ----------
const LG = V(400, 0, 0);
{ const carpet = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(8); c.fillStyle = "#3a6a9a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `hsl(210,${35 + r() * 20}%,${30 + r() * 18}%)`; c.fillRect(r() * w, r() * h, 2, 2); } }, [12, 12]);
  ground(LG.x, LG.z, 60, 60, new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 })); }
const BLEGO = makeLego("#d8262b"); BLEGO.scale.setScalar(2.4); BLEGO.position.set(LG.x, 0, LG.z); BLEGO.rotation.y = 0.4; ZONE.add(BLEGO);
for (const [c, x, z, r] of [["#f1c40f", -5, -4, 0.3], ["#2e86c1", 4.5, -6, 1.2], ["#27ae60", -7, 3, 2]]) { const l = makeLego(c); l.scale.setScalar(2.4); l.position.set(LG.x + x, 0, LG.z + z); l.rotation.y = r; ZONE.add(l); }
const LFOOT = makeFoot("#e8b896"); LFOOT.g.scale.setScalar(3.2); ZONE.add(LFOOT.g);
const PLATES = Array.from({ length: 5 }, (_, i) => { const p = cyl(1.0 - i * 0.06, 1.0 - i * 0.06, 0.22, M("#1c1c20", { roughness: 0.35, metalness: 0.4 }), 32); ZONE.add(p); return p; });
const PLTXT = signMesh("430 kg", 2.2, 0.8, "#00000000", "#ffe14a", 220, { transparent: true, stroke: "#111" }); ZONE.add(PLTXT);
const NDOTS = Array.from({ length: 40 }, () => { const g = glow("#ff5a4a", 0.35, 0); ZONE.add(g); return g; });
const SPINE = new THREE.Group(); for (let i = 0; i < 12; i++) { const v = box(0.5, 0.3, 0.4, M("#f4efe2", { roughness: 0.4 }), 0.08); v.position.y = i * 0.42; SPINE.add(v); } SPINE.position.set(LG.x - 6, 1.0, LG.z - 3); ZONE.add(SPINE);
const RFX = new THREE.CatmullRomCurve3([V(LG.x, 1.2, LG.z), V(LG.x - 3, 1.4, LG.z - 1.5), V(LG.x - 5.6, 2.0, LG.z - 2.8)]);
const RFXT = mesh(new THREE.TubeGeometry(RFX, 40, 0.08, 8), NEON("#ffe14a", 2.4)); ZONE.add(RFXT);
const lgL = new THREE.PointLight("#fff0d8", 40, 30, 1.4); lgL.position.set(LG.x + 4, 9, LG.z + 6); ZONE.add(lgL);
// ---------- Arena (Duell) ----------
const AR = V(600, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(30, 64).rotateX(-PI / 2), M("#16121e", { roughness: 0.5, metalness: 0.2 }), AR.x, 0, AR.z); fl.receiveShadow = true; ZONE.add(fl);
  for (const s of [-1, 1]) { const p = cyl(1.4, 1.6, 0.8, M(s < 0 ? "#2e6ad8" : "#d8262b", { roughness: 0.4 }), 40); p.position.set(AR.x + s * 2.4, 0.4, AR.z); p.castShadow = p.receiveShadow = true; ZONE.add(p);
    const rr = mesh(new THREE.TorusGeometry(1.5, 0.05, 8, 48), NEON(s < 0 ? "#6ab0ff" : "#ff6a6a", 2.4)); rr.rotation.x = PI / 2; rr.position.set(AR.x + s * 2.4, 0.82, AR.z); ZONE.add(rr); }
  const vs = signMesh("VS", 2, 1.2, "#00000000", "#ffe14a", 400, { transparent: true, stroke: "#2a1a00" }); vs.position.set(AR.x, 2.6, AR.z - 1); ZONE.add(vs);
  const r = mulberry32(21); for (let i = 0; i < 70; i++) { const a = PI * 0.15 + r() * PI * 0.7, R = 11 + r() * 5; const h = mesh(new THREE.CapsuleGeometry(0.28, 0.5, 4, 8), M(["#2a2a3a", "#3a2a3a", "#2a3a4a"][i % 3])); h.position.set(AR.x + Math.cos(a + PI) * R, 0.6 + (R - 11) * 0.35, AR.z - Math.sin(a) * R); ZONE.add(h); } }
const ATOE = makeFoot("#e8b896", 0.3); ATOE.g.scale.setScalar(1.3); ATOE.g.position.set(AR.x - 2.4, 0.8, AR.z); ATOE.g.rotation.y = 0.5; ZONE.add(ATOE.g);
const BANDAGE = cyl(0.12, 0.12, 0.1, M("#f4f2ee", { roughness: 0.9 }), 16); BANDAGE.rotation.x = PI / 2; ATOE.toes[4].add(BANDAGE); BANDAGE.visible = false;
const ALEGO = makeLego("#d8262b"); ALEGO.scale.setScalar(1.5); ALEGO.position.set(AR.x + 2.4, 0.8, AR.z); ALEGO.rotation.y = -0.5; ZONE.add(ALEGO);
const BARS = [-1, 1].map((s) => { const bg = box(0.5, 3, 0.2, M("#222230"), 0.05); bg.position.set(AR.x + s * 4.4, 2.2, AR.z - 0.5); ZONE.add(bg); const f = box(0.38, 1, 0.24, NEON(s < 0 ? "#ff6a3a" : "#ff3a5a", 1.8), 0.04); f.geometry.translate(0, 0.5, 0); f.position.set(AR.x + s * 4.4, 0.8, AR.z - 0.42); ZONE.add(f); return f; });
const CROWN = (() => { const g = new THREE.Group(); const m = M("#f2c418", { metalness: 0.8, roughness: 0.25 }); const b = cyl(0.42, 0.42, 0.25, m, 32); g.add(b); for (let i = 0; i < 6; i++) { const c = mesh(new THREE.ConeGeometry(0.1, 0.32, 10), m); const a = i * PI / 3; c.position.set(Math.cos(a) * 0.38, 0.27, Math.sin(a) * 0.38); g.add(c); const j = sph(0.05, NEON("#ff3a5a", 1.5), 8); j.position.set(Math.cos(a) * 0.42, 0.02, Math.sin(a) * 0.42); g.add(j); } ZONE.add(g); return g; })();
const spots = [-1, 1].map((s) => { const l = new THREE.SpotLight("#ffffff", 60, 30, 0.45, 0.5, 1.2); l.position.set(AR.x + s * 3, 10, AR.z + 4); l.target.position.set(AR.x + s * 2.4, 0.8, AR.z); l.castShadow = false; ZONE.add(l, l.target); return l; });
// ---------- Schilder ----------
mk("q", "?", "#ffe14a", 2, 400, 2); mk("eins", "1. GEHIRN-KARTE", "#9ad8ff", 5.4, 140); mk("zwei", "2. ÜBERRASCHUNG", "#ffe14a", 5.4, 140); mk("drei", "3. KEIN POLSTER", "#ff9a6a", 5.4, 140);
mk("bumm", "BUMM!", "#ff4a4a", 4, 240); mk("stich", "STICH!", "#fff2a0", 4, 230); mk("poch", "POCH … POCH …", "#ff5a4a", 5, 160); mk("kilo", "430 kg", "#ffe14a", 4, 230);
mk("reflex", "REFLEX!", "#ffe14a", 4, 220); mk("bricht", "kann BRECHEN", "#ff4a4a", 5, 160); mk("kurz", "kurz, aber heftig", "#ffffff", 5, 140); mk("sieger", "SIEGER: ZEH", "#ffe14a", 5, 160);
mk("ok", "danach okay", "#7aff9a", 4.4, 160); mk("min", "Minuten Pochen", "#ff6a5a", 5, 150);
const SKNOCHEN = signMesh("Knochen", 2, 0.6, "#00000000", "#ffffff", 150, { transparent: true, stroke: "#111" }); ZONE.add(SKNOCHEN); SKNOCHEN.visible = false;
const SHAUT = signMesh("Haut", 1.6, 0.6, "#00000000", "#ffd0b0", 150, { transparent: true, stroke: "#111" }); ZONE.add(SHAUT); SHAUT.visible = false;
const SZEH = signMesh("ZEH", 2, 0.8, "#00000000", "#6ab0ff", 240, { transparent: true, stroke: "#0a1430" }); SZEH.position.set(AR.x - 2.4, 0.4, AR.z + 1.75); ZONE.add(SZEH);
const SLEGO = signMesh("LEGO", 2, 0.8, "#00000000", "#ff6a6a", 240, { transparent: true, stroke: "#300a0a" }); SLEGO.position.set(AR.x + 2.4, 0.4, AR.z + 1.75); ZONE.add(SLEGO);
const STAMP = stampSign("SIEGER!", "#f2c418");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 401, top: "#e74c3c", pants: "#2c3446", shoe: "#e0b090", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
// ===================== Gemeinsame Figuren-/Kamera-Helfer – ab Video 126 =====================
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
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const LK = (x, y, z) => V(x, y, z);
function orbit(lt, d, c, az0, az1, D0, D1, el = 0.3, fov = 50) { const u = ease.io(clamp(lt / d)), a = lerp(az0, az1, u), D = lerp(D0, D1, ease.out(clamp(lt / d)));
  camera.position.set(c.x + Math.sin(a) * D * Math.cos(el), c.y + Math.sin(el) * D, c.z + Math.cos(a) * D * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
const sg = (k, t, t0, ny = 0.62, f = 0.6) => { if (t > t0) camSign(SIGNS[k], 0, ny, f, (t - t0) / 0.3); };
const backOut = (u) => { const c1 = 1.70158, c3 = c1 + 1; u = clamp(u); return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const pop = (t, t0, d = 0.35) => backOut(clamp((t - t0) / d));            // 0 → 1 mit Überschwingen
const punch = (t, ts, k = 9) => { if (IN(ts - 0.05, ts + 0.5, t)) { camera.fov -= k * Math.sin(PI * clamp((t - ts + 0.05) / 0.55)); camera.updateProjectionMatrix(); } };
const look = (p, l, fov = 50) => { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(l); camera.fov = fov; camera.updateProjectionMatrix(); };
// =====================================================================
// Video 126 „Zeh vs. Lego“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU];
T.SZ = T.s18 + 0.35; T.PB = T.s21 - 0.3;   // Krone gleich bei „Sieger“, Loop-Stoß am Ende von Satz 20
const SET = (k) => [0, 2, 5, 19, 20, 21].includes(k) ? "room" : [3, 4, 6, 7, 8, 9].includes(k) ? "body" : [10, 11, 12, 13, 14].includes(k) ? "lego" : "arena";
const SC = { room: V(0, 0, 0), body: V(BODY.x, 0, BODY.z - 2), lego: LG, arena: AR };
const ENVS = { room: { bg: "#2a1e18", fog: "#3a2a20", fd: 0.02, sun: 2.4, sunC: "#ffb070", hemi: 0.55, sat: 1.12, warm: 0.14, vig: 0.42, r: 7 },
  body: { bg: "#0a0e24", fog: "#0a0e24", fd: 0.018, sun: 1.2, sunC: "#b0c0ff", hemi: 0.4, sat: 1.15, warm: -0.05, vig: 0.55, r: 16, bloom: 0.5, thr: 0.85 },
  lego: { bg: "#9ac0e0", fog: "#b8d0e8", fd: 0.012, sun: 3.2, sunC: "#fff0d8", hemi: 0.6, sat: 1.15, warm: 0.05, vig: 0.4, r: 14 },
  arena: { bg: "#08060e", fog: "#08060e", fd: 0.02, sun: 0.6, sunC: "#c0c8ff", hemi: 0.25, sat: 1.15, warm: 0.02, vig: 0.55, r: 9, bloom: 0.35, thr: 0.85, rim: 1.6 } };
const FLASH = [[T.bumm, "#ff6060", 0.5], [T.stich, "#fff6c0", 0.55], [T.ecke, "#ff6060", 0.5], [T.reisst, "#ffe14a", 0.4], [T.SZ, "#fff2b0", 0.6], [T.lego0 + 0.55, "#ff6060", 0.45], [T.tisch + 0.25, "#ff6060", 0.45]];
// Schmerz-Pose: ein Bein hoch, mit beiden Händen am Fuß, hüpfen
function hurt(c, t, t0, side = 0) { const u = t - t0; if (u < 0) return; const k = backOut(clamp(u / 0.25));
  c.legs[side].rotation.x = -1.3 * k; c.legs[1 - side].rotation.x = 0.1; c.arms.forEach((a, i) => a.rotation.set(-0.9 * k, 0, (i ? -0.5 : 0.5) * k)); c.root.rotation.x = 0.35 * k;
  c.root.position.y += Math.abs(Math.sin(u * 9)) * 0.1 * k; c.neck.rotation.x = 0.3 * k; c.expr = u < 0.6 ? "shock" : "fear"; c.closed = u > 0.6 ? 0.55 : 0; c.talk = u < 1.2 ? 0.35 + Math.sin(u * 30) * 0.1 : 0; }
const footW = (c, i = 0) => { c.root.updateMatrixWorld(true); return c.legs[i].localToWorld(V(0, -0.88, 0.2)); };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); ICE.visible = false; const k = segAt(t), set = SET(k); const d = DU;
  if (set !== "room") return;
  if (k === 0) { if (t < T.lego0) { const tb = T.tisch + 0.25; const u = walkTo(d, t, T.s0 - 0.3, tb, [V(-2.6, 0, TLEG.z - 0.05), V(-1.2, 0, TLEG.z), V(TLEG.x - 0.24, 0, TLEG.z)], ease.lin); d.expr = "smile"; if (t < tb) d.arms[1].rotation.set(-1.2, 0, -0.35); if (t >= tb) { d.root.position.set(TLEG.x - 0.24, 0, TLEG.z); d.root.rotation.y = PI / 2; hurt(d, t, tb, 1); } }
    else { const tl = T.lego0 + 0.55; walkTo(d, t, T.lego0 - 0.6, tl, [V(LSTEP.x - 1.4, 0, LSTEP.z + 0.3), V(LSTEP.x - 0.6, 0, LSTEP.z + 0.1), V(LSTEP.x - 0.12, 0, LSTEP.z)], ease.lin); d.expr = "smile"; if (t >= tl) { d.root.position.set(LSTEP.x - 0.12, 0, LSTEP.z); d.root.rotation.y = PI / 2; hurt(d, t, tl, 0); } } }
  if (k === 2) { at(d, TLEG.x - 0.5, 0, TLEG.z + 0.4, 0.4); hurt(d, t + 2, T.s2, 1); d.root.position.x += Math.sin((t - T.s2) * 2.2) * 0.35; d.root.rotation.y = 0.4 + Math.sin((t - T.s2) * 2.2) * 0.6; }
  if (k === 5) { const tb = T.ueberrascht; walkTo(d, t, T.s5 - 0.2, tb, [V(-2.4, 0, TLEG.z + 0.02), V(-1.3, 0, TLEG.z), V(TLEG.x - 0.24, 0, TLEG.z)], ease.lin); POSE.phoneLook(d, t); d.expr = "smile"; d.neck.rotation.x = 0.4;
    if (t >= tb) { d.root.position.set(TLEG.x - 0.24, 0, TLEG.z); d.root.rotation.y = PI / 2; d.phone.visible = t < tb + 0.4; d.phone.position.y += (t - tb) * 2; hurt(d, t, tb, 1); } }
  if (k === 19) { show(d); d.root.position.set(0.0, 0.66 - 0.8 * d.sc, -3.45); d.root.rotation.y = 0; d.legs[0].rotation.x = -1.42; d.legs[1].rotation.x = -0.9; d.arms[0].rotation.set(-0.5, 0, 0.3); d.arms[1].rotation.set(-1.9 + Math.sin(t * 2) * 0.1, 0, -0.3);
    d.expr = "squint"; d.neck.rotation.set(0.05, 0, 0.12); d.talk = 0; ICE.visible = true; ICE.position.copy(footW(d, 1)).add(V(0, 0.08, 0)); }
  if (k === 20) { const tb = T.PB; walkTo(d, t, T.s20 - 0.2, tb, [V(-2.6, 0, TLEG.z - 0.05), V(-1.2, 0, TLEG.z), V(TLEG.x - 0.24, 0, TLEG.z)], ease.lin); d.expr = "smile"; POSE.phoneLook(d, t); d.neck.rotation.x = 0.4; if (t >= tb) { d.root.position.set(TLEG.x - 0.24, 0, TLEG.z); d.root.rotation.y = PI / 2; d.phone.visible = false; hurt(d, t, tb, 1); } }
  if (k === 21) { at(d, -0.6, 0, 0.6, 0.3); POSE.wave(d, t); }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k);
  STARS.forEach((s) => (s.visible = false)); STAMP.visible = false; SKNOCHEN.visible = SHAUT.visible = false;
  lampL.intensity = set === "room" ? 6 : 0; bodyL.intensity = set === "body" ? 12 : 0; lgL.intensity = set === "lego" ? 40 : 0; spots.forEach((l) => (l.intensity = set === "arena" ? 60 : 0)); SPINE.visible = k === 14;
  if (set === "room") { if (k === 0) { if (t < T.lego0) starsAt(footW(DU, 1).add(V(0, 0.25, 0)), t, T.tisch + 0.25, 1.8, 0.25); else starsAt(footW(DU, 0).add(V(0, 0.25, 0)), t, T.lego0 + 0.55, 1.8, 0.25); }
    if (k === 2) starsAt(headW(DU).add(V(0, 0.45, 0)), t, T.s2, 9, 0.3); if (k === 5) starsAt(footW(DU, 1).add(V(0, 0.25, 0)), t, T.ueberrascht, 2, 0.25); if (k === 20) starsAt(footW(DU, 1).add(V(0, 0.25, 0)), t, T.PB, 2, 0.25); }
  // Körper: Gehirn-Karte (Geister-Zeh), Bumm gegen das Riesen-Tischbein
  BFOOT.g.position.set(BODY.x, 0, BODY.z); GHOST.visible = false;
  if (k === 3 || k === 4) { const gp = BFOOT.toes[4].position; const off = smooth(T.genau, T.genau + 0.6, t); GHOST.visible = t > T.genau - 0.1; GHOST.position.set(gp.x - 0.16 * off, gp.y, gp.z - 0.22 * off); GHOST.material.opacity = 0.35 + 0.2 * Math.sin(t * 6);
    if (k === 4) { const hit = T.bumm; const u = ease.in(clamp((t - (hit - 0.5)) / 0.5)); BFOOT.g.position.z += 0.75 * u; if (t > hit) { BFOOT.g.position.z += Math.sin((t - hit) * 40) * 0.03 * clamp(1 - (t - hit)); starsAt(littleToe().add(V(0, 0.8, 0)), t, hit, 2.2, 0.8); } } }
  BFOOT.toes[4].scale.setScalar(k === 4 && t > T.bumm ? 1 + 0.25 * Math.sin(clamp((t - T.bumm) / 0.4) * PI) : 1);
  // Querschnitt: Tischkante rammt die Haut bis zum Knochen
  XEDGE.position.x = XT.x + 3.2 - (k === 6 ? 1.3 * backOut(smooth(T.knochen - 0.5, T.knochen, t)) : 0);
  if (k === 6) { SHAUT.visible = t > T.polster; SHAUT.position.set(XT.x - 1.4, 2.4, XT.z + 0.6); SHAUT.quaternion.copy(camera.quaternion); SKNOCHEN.visible = t > T.knochen - 0.2; SKNOCHEN.position.set(XT.x - 0.3, 0.2, XT.z + 1.6); SKNOCHEN.quaternion.copy(camera.quaternion); if (t > T.knochen) starsAt(V(XT.x + 1.1, 1.3, XT.z + 0.4), t, T.knochen, 2, 0.6); }
  // Nervensignale
  SIG1.material.opacity = 0; SIG1c.visible = false; SIG2.material.opacity = 0; SIG2c.visible = false; BRN.mat.emissive.set("#000000");
  if (k === 8 || k === 9) { const u1 = ease.in(clamp((t - T.rast) / 0.8)); if (t > T.rast - 0.1) { const p = NERVE.getPoint(u1); SIG1.position.copy(p); SIG1c.position.copy(p); SIG1.material.opacity = u1 < 1 ? 1 : 0; SIG1c.visible = u1 < 1; }
    if (u1 >= 1) { const b = Math.exp(-(t - T.rast - 0.8) * 2.5); BRN.mat.emissive.set("#fff2a0").multiplyScalar(0.6 * b); } }
  if (k === 9) { const u2 = clamp((t - T.langsamer) / 2.6); const p = NERVE.getPoint(ease.sine(u2)); const pul = 0.8 + 0.35 * Math.sin(t * 9); SIG2.position.copy(p); SIG2c.position.copy(p); SIG2.material.opacity = u2 < 1 ? pul : 0; SIG2.scale.setScalar(2.4 * pul); SIG2c.visible = u2 < 1;
    if (u2 >= 1) BRN.mat.emissive.set("#ff3a2a").multiplyScalar(0.35 + 0.3 * Math.max(0, Math.sin(t * 5.5))); }
  // Lego
  const fu = k === 10 ? 0 : k === 11 ? ease.in(clamp((t - T.gewicht) / (T.ecke - T.gewicht))) : k === 13 ? 1 : k === 14 ? 1 - backOut(clamp((t - T.reisst) / 0.35)) : 0;
  LFOOT.g.visible = k === 10 || k === 11 || k === 13 || k === 14; LFOOT.g.position.set(LG.x - 0.9, lerp(9, 1.28, fu) + (k === 11 && t > T.ecke ? Math.sin((t - T.ecke) * 40) * 0.04 * clamp(1 - (t - T.ecke)) : 0), LG.z + 0.2); LFOOT.g.rotation.set(0.12 * (1 - fu), 0.6, 0.05);
  BLEGO.scale.setScalar(2.4); if (k === 11 && t > T.ecke) BLEGO.scale.y = 2.4 * (1 - 0.03 * Math.sin(clamp((t - T.ecke) / 0.2) * PI));
  PLATES.forEach((p, i) => { const t0 = T.nach + i * 0.28; const u = clamp((t - t0) / 0.3); p.visible = k === 12 && t > t0 - 0.3; p.position.set(LG.x, lerp(9, 1.08 + i * 0.23, ease.in(u)), LG.z); p.rotation.y = i; });
  PLTXT.visible = k === 12 && t > T.kilo - 0.2; PLTXT.position.set(LG.x, 2.9, LG.z + 0.4); PLTXT.quaternion.copy(camera.quaternion); PLTXT.scale.setScalar(pop(t, T.kilo - 0.2));
  NDOTS.forEach((g, i) => { const r = mulberry32(i + 5); const a = r() * 6.28, rr = Math.sqrt(r()) * 1.5; const on = (k === 11 && t > T.ecke) || k === 13; const t0 = (k === 13 ? T.nerven : T.ecke) + rr * 0.25; g.position.set(LG.x - 0.6 + Math.cos(a) * rr * 0.6, 1.15 + r() * 0.1, LG.z + 0.3 + Math.sin(a) * rr * 1.3); g.material.opacity = on && t > t0 ? 0.6 + 0.4 * Math.sin(t * 14 + i) : 0; g.scale.setScalar(k === 13 && t > T.schreien ? 0.6 : 0.35); });
  RFXT.visible = k === 14 && t > T.reisst - 0.1; RFXT.material.color.set("#ffe14a").multiplyScalar(2.4 * (0.6 + 0.4 * Math.sin(t * 20)));
  // Arena: Schmerz-Balken, Krone, Stempel
  const legoBar = k < 16 ? 0.05 : k === 16 ? 2.6 * backOut(clamp((t - T.legokurz) / 0.3)) * (t > T.okay ? lerp(1, 0.3, smooth(T.okay, T.okay + 0.6, t)) : 1) : 0.8;
  const zehBar = k < 17 ? 0.05 : 2.4 * backOut(clamp((t - T.s17) / 0.5)) + (t > T.minuten ? 0.08 * Math.sin(t * 6) : 0);
  BARS[0].scale.y = Math.max(0.05, zehBar); BARS[1].scale.y = Math.max(0.05, legoBar);
  BANDAGE.visible = k >= 17 && set === "arena" && t > T.brechen; ATOE.toes[4].scale.setScalar(k >= 17 ? 1 + 0.12 * Math.max(0, Math.sin(t * 6)) : 1);
  const cu = k === 18 ? ease.out(clamp((t - T.SZ + 0.4) / 0.5)) : k > 18 ? 1 : 0; CROWN.visible = cu > 0; CROWN.position.set(AR.x - 2.4, lerp(7, 2.15, cu), AR.z); CROWN.rotation.y = t * 1.2;
  ALEGO.rotation.y = -0.5 + t * 0.4; ATOE.g.rotation.y = 0.5 + Math.sin(t * 0.8) * 0.2;
}
// =====================================================================
// Shots
// =====================================================================
const DUC = () => { DU.root.updateMatrixWorld(true); const p = DU.root.position; return LK(p.x, 0.65, p.z); };
const FOOTC = () => LK(BODY.x + 0.4, 0.8, BODY.z + 1.2);
// 0) Hook: Tischkante (Bodenkamera), dann Lego
shot(0, T.s1, (lt, t, d) => { if (t < T.lego0) { const p = DUC(); camSpline(t, T.lego0, [LK(TLEG.x + 2.1, 0.95, TLEG.z + 3.3), LK(TLEG.x + 1.7, 0.8, TLEG.z + 3.0)], [LK(p.x, 0.7, p.z)], ease.out, 52, 50); punch(t, T.tisch + 0.25, 8); if (IN(T.tisch + 0.25, T.tisch + 0.5, t)) shakeCam(t, 0.02); }
  else { const p = DUC(); camSpline(t - T.lego0, T.s1 - T.lego0, [LK(LSTEP.x + 2.2, 0.95, LSTEP.z + 2.9), LK(LSTEP.x + 1.8, 0.8, LSTEP.z + 2.6)], [LK(p.x, 0.7, p.z)], ease.out, 52, 50); punch(t, T.lego0 + 0.55, 8); if (IN(T.lego0 + 0.55, T.lego0 + 0.8, t)) shakeCam(t, 0.02); } });
// 1) Was tut mehr weh? Arena-Orbit
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, LK(AR.x, 1.6, AR.z), -0.25, 0.25, 9.5, 8.5, 0.22, 50); sg("q", t, T.mehr, 0.42, 0.18); });
// 2) Du hüpfst herum
shot(T.s2, T.s3, (lt, t, d) => orbit(lt, d, DUC(), 0.9, 0.4, 3.8, 3.4, 0.22, 50));
// 3) Gehirn-Karte: Riesenfuß von schräg oben
shot(T.s3, T.s4, (lt, t, d) => { camSpline(lt, d, [LK(BODY.x + 6.5, 3.6, BODY.z + 4.5), LK(BODY.x + 5.2, 2.6, BODY.z + 3.6)], [LK(BODY.x + 0.3, 0.6, BODY.z + 1.4)], ease.io, 50, 46); sg("eins", t, T.s3 + 0.2, 0.66, 0.6); });
// 4) Bumm gegen das Riesen-Tischbein
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [LK(BODY.x + 6.4, 1.8, BODY.z + 2.6), LK(BODY.x + 5.4, 1.5, BODY.z + 2.4)], [LK(BODY.x + 0.6, 0.7, BODY.z + 2.4)], ease.io, 50, 46); punch(t, T.bumm, 10); if (IN(T.bumm, T.bumm + 0.3, t)) shakeCam(t, 0.05); sg("bumm", t, T.bumm, 0.62, 0.5); });
// 5) Überraschung: du schaust aufs Handy (Zeitlupe-Push)
shot(T.s5, T.s6, (lt, t, d) => { const p = DUC(); orbit(lt, d, p, PI - 0.5, PI - 0.25, 2.8, 2.2, 0.15, 50); punch(t, T.ueberrascht, 10); sg("zwei", t, T.s5 + 0.2, 0.66, 0.6); });
// 6) Querschnitt Zeh
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, LK(XT.x + 0.4, 1.2, XT.z), 0.7, 0.35, 6.2, 5.4, 0.18, 46); punch(t, T.knochen, 8); sg("drei", t, T.s6 + 0.2, 0.66, 0.6); });
// 7) Zwei Signale: Totale Fuß → Nerv → Gehirn
shot(T.s7, T.s8, (lt, t, d) => camSpline(lt, d, [LK(BODY.x + 8, 3, BODY.z + 7), LK(BODY.x + 9, 7, BODY.z + 4)], [LK(BODY.x, 2, BODY.z), LK(BODY.x - 2, 6, BODY.z - 5)], ease.io, 56, 60));
// 8) Signal 1 rast hoch (Kamera folgt)
shot(T.s8, T.s9, (lt, t, d) => { const u = ease.in(clamp((t - T.rast) / 0.8)); const p = NERVE.getPoint(Math.min(1, u)); const c = p.clone().add(V(4.5, 1.6, 4.5)); look(c, p, 52); if (t > T.rast + 0.8) look(LK(BODY.x + 2, 9.5, BODY.z - 4), BRN.g.position, 50); sg("stich", t, T.stich, 0.66, 0.5); });
// 9) Signal 2 kriecht hoch (pochend)
shot(T.s9, T.s10, (lt, t, d) => { const u = clamp((t - T.langsamer) / 2.6); const p = NERVE.getPoint(ease.sine(u)); const c = p.clone().add(V(-5.5, 2.4, 6.0)); look(c, p, 50); hand(t, 0.02); sg("poch", t, T.pochen, 0.66, 0.6); });
// 10) Jetzt der Legostein: Bodenkamera, Fuß schwebt oben
shot(T.s10, T.s11, (lt, t, d) => camSpline(lt, d, [LK(LG.x + 6, 0.8, LG.z + 6), LK(LG.x + 4.5, 0.7, LG.z + 4.5)], [LK(LG.x, 2.5, LG.z), LK(LG.x, 4.5, LG.z)], ease.io, 56, 52));
// 11) Fuß kommt runter
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(LG.x + 5.5, 1.2, LG.z + 5.5), LK(LG.x + 4.6, 1.0, LG.z + 4.4)], [LK(LG.x, 2.2, LG.z)], ease.io, 54, 50); punch(t, T.ecke, 10); if (IN(T.ecke, T.ecke + 0.3, t)) shakeCam(t, 0.05); });
// 12) 430 kg auf dem Stein
shot(T.s12, T.s13, (lt, t, d) => orbit(lt, d, LK(LG.x, 1.5, LG.z), 0.6, 1.1, 8.5, 7.5, 0.22, 50));
// 13) Nerven schreien: Fuß auf dem Stein, glühende Punkte
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(LG.x - 0.4, 1.3, LG.z + 0.4), -0.6, -0.2, 7.5, 6.5, 0.12, 50); if (t > T.schreien) shakeCam(t, 0.008); });
// 14) Reflex: Fuß zuckt hoch, Leuchtbahn zur Wirbelsäule
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(LG.x + 5, 3, LG.z + 9), LK(LG.x + 2, 3.5, LG.z + 9.5)], [LK(LG.x - 2.5, 2, LG.z - 1)], ease.io, 56, 54); sg("reflex", t, T.reisst, 0.66, 0.5); });
// 15–18) Arena
shot(T.s15, T.s16, (lt, t, d) => orbit(lt, d, LK(AR.x, 1.6, AR.z), 0.5, -0.1, 10, 9, 0.18, 50));
shot(T.s16, T.s17, (lt, t, d) => { orbit(lt, d, LK(AR.x + 2.8, 1.8, AR.z), 0.5, 0.25, 6.5, 6, 0.15, 48); sg("kurz", t, T.legokurz, 0.66, 0.6); if (t > T.okay) { SIGNS.kurz.visible = false; sg("ok", t, T.okay, 0.66, 0.5); } });
shot(T.s17, T.s18, (lt, t, d) => { orbit(lt, d, LK(AR.x - 2.8, 1.8, AR.z), -0.5, -0.25, 6.5, 6, 0.15, 48); sg("bricht", t, T.brechen, 0.66, 0.6); if (t > T.minuten) { SIGNS.bricht.visible = false; sg("min", t, T.minuten, 0.66, 0.6); } });
shot(T.s18, T.s19, (lt, t, d) => { orbit(lt, d, LK(AR.x - 2.4, 2.0, AR.z), -0.3, 0.1, 6.5, 5.5, 0.2, 50); punch(t, T.SZ + 0.1, 10); if (t > T.SZ + 0.1) { camSign(STAMP, 0, 0.62, 0.7, (t - T.SZ - 0.1) / 0.25); } });
// 19) Kommentarfrage: du auf dem Sofa mit Eis
shot(T.s19, T.s20, (lt, t, d) => camSpline(lt, d, [LK(0.5, 1.3, -0.6), LK(0.3, 1.2, -1.0)], [LK(0, 0.75, -3.45)], ease.sine, 50, 46));
// 20) Loop: du läufst wieder Richtung Tisch
shot(T.s20, T.s21, (lt, t, d) => { const p = DUC(); camSpline(lt, d, [LK(TLEG.x + 2.1, 0.95, TLEG.z + 3.3), LK(TLEG.x + 1.7, 0.8, TLEG.z + 3.0)], [LK(p.x, 0.7, p.z)], ease.io, 52, 50); });
// 21) Outro
shot(T.s21, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(1.2, 1.4, 2.8), LK(2.5, 2.6, 4.2)], [LK(-0.6, 0.8, 0.6)], ease.io, 50, 56));
// ===================== Gemeinsames Rendern – ab Video 126 =====================
// Erwartet vom Video: ENVS, SET(k), SC, cast(t), fx(t), S (Shots), optional POST(t, g, set, k) und FLASH = [[zeit, farbe, stärke], …]
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s; const k = segAt(t), set = SET(k), E = ENVS[set];
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = E.sat; g.warm.value = E.warm; g.dark.value = 0; g.heat.value = 0; g.vig.value = E.vig; g.grain.value = 0.012;
  Object.values(SIGNS).forEach((x) => (x.visible = false));
  cast(t);
  ZONE.background.set(E.bg); ZONE.fog.color.set(E.fog); ZONE.fog.density = E.fd;
  const c = SC[set]; sunAt(c.x, c.y, c.z, E.r); sun.intensity = E.sun; sun.color.set(E.sunC); hemi.intensity = E.hemi; rim.intensity = E.rim ?? 1.4;
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.45)); camera.fov += w * 10; camera.rotateZ(Math.sin(t * 0.7) * 0.01 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); }
  if (window.CAMOVR) { const o = window.CAMOVR; camera.position.set(...o.p); camera.up.set(0, 1, 0); camera.lookAt(...o.l); camera.fov = o.f || 50; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(true); fx(t);
  camFill.intensity = E.fill ?? 0.9; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  for (const [m, col, a] of FLASH) if (m != null && IN(m, m + 0.28, t)) { g.flash.value = a * (1 - (t - m) / 0.28); g.flashCol.value.set(col); g.rgb.value = 0.4 * (1 - (t - m) / 0.28); }
  bloom.strength = E.bloom ?? 0.3; bloom.threshold = E.thr ?? 0.9; renderer.toneMappingExposure = E.exp ?? 1.0;
  if (typeof POST === "function") POST(t, g, set, k);
  camera.near = 0.02; camera.far = 600; camera.updateProjectionMatrix();
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
