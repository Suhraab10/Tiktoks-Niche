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
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } const lines = text.split("\n"); c.font = `${font}px 'Lilita One', 'Emoji'`;
    // Schrift automatisch verkleinern, damit kein Text am Schildrand abgeschnitten wird
    const mw = Math.max(...lines.map(l => c.measureText(l).width)) * (1 + (o.stroke ? 0.16 : 0)); font = Math.min(font, font * (W2 * 0.9) / Math.max(mw, 1), (H2 * 0.88) / (lines.length * 1.05 + (o.stroke ? 0.16 : 0)));
    c.font = `${font}px 'Lilita One', 'Emoji'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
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
// ZONE (Video 129 „Zwei Türen“): Türen-Halle x 0 · Steine/Nägel x 200 · Boxring x 400 · Löwengehege x 600
// =====================================================================
// ---------- Türen-Halle ----------
const HALL = V(0, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(16, 64).rotateX(-PI / 2), M("#1a1626", { roughness: 0.25, metalness: 0.4 }), 0, 0, 0); fl.receiveShadow = true; ZONE.add(fl);
  const wall = M("#2a2440", { roughness: 0.8 }); plain(14, 3.3, 0.3, wall, 0, 1.65, -3.6); plain(16, 10, 0.3, M("#120e20", { roughness: 0.9 }), 0, 5, -6.6);
  const tier = M("#3a2a5a", { roughness: 0.7 }), led = new THREE.MeshBasicMaterial({ color: "#ff2bd6", toneMapped: false });
  for (let i = 0; i < 3; i++) { plain(14, 0.55, 0.75, tier, 0, 3.3 + i * 0.55 - 0.275, -4.1 - i * 0.75); const l = box(14, 0.05, 0.05, led); l.position.set(0, 3.3 + i * 0.55 - 0.03, -3.72 - i * 0.75); ZONE.add(l); }
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) plain(0.8, 0.5 + j * 0.6, 4.6, tier, s * (3.5 + j * 0.8), (0.5 + j * 0.6) / 2, -1.0); }
// Fans (instanziert, jubeln im Takt)
const FANS = []; { const r = mulberry32(41); const shirt = ["#ff3355", "#ffe14a", "#39ff88", "#3d8bff", "#ff8a00", "#ff2bd6", "#ffffff", "#00e5ff"];
  for (let i = 0; i < 3; i++) for (let x = -6.4; x <= 6.4; x += 0.62) FANS.push({ p: V(x + (r() - 0.5) * 0.15, 3.3 + i * 0.55, -4.1 - i * 0.75), ry: 0, c: shirt[Math.floor(r() * 8)], ph: r() * 6.28, sp: 4 + r() * 3 });
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) for (let z = -3.0; z <= 1.0; z += 0.62) FANS.push({ p: V(s * (3.5 + j * 0.8), 0.5 + j * 0.6, z + (r() - 0.5) * 0.1), ry: -s * PI / 2, c: shirt[Math.floor(r() * 8)], ph: r() * 6.28, sp: 4 + r() * 3 }); }
const FANM = { body: new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.19, 0.42, 2, 6), clay("#ffffff", 0.6), FANS.length), head: new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 8, 6), clay("#ffffff", 0.5), FANS.length), arm: new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.055, 0.42, 1, 4), clay("#ffffff", 0.6), FANS.length * 2) };
{ const skins = ["#f0c8a0", "#c89060", "#8a5a3a", "#e8b088"]; FANS.forEach((f, i) => { const c = new THREE.Color(f.c); FANM.body.setColorAt(i, c); FANM.arm.setColorAt(i * 2, c); FANM.arm.setColorAt(i * 2 + 1, c); FANM.head.setColorAt(i, new THREE.Color(skins[i % 4])); }); Object.values(FANM).forEach((m) => { m.instanceColor.needsUpdate = true; ZONE.add(m); }); }
function fansUpdate(t, on) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1);
  Object.values(FANM).forEach((m) => (m.visible = on)); if (!on) return;
  FANS.forEach((f, i) => { const b = Math.max(0, Math.sin(t * f.sp + f.ph)), y = f.p.y + b * 0.06; q.setFromEuler(e.set(0, f.ry, 0));
    m4.compose(V(f.p.x, y + 0.42, f.p.z), q, one); FANM.body.setMatrixAt(i, m4); m4.compose(V(f.p.x, y + 0.98, f.p.z), q, one); FANM.head.setMatrixAt(i, m4);
    [-1, 1].forEach((s, j) => { const off = V(s * 0.25, 0, 0).applyQuaternion(q); q2.setFromEuler(e.set(0, f.ry, -s * (0.45 + 0.4 * Math.sin(t * f.sp * 1.3 + f.ph + j)))); const tip = V(0, 0.24, 0).applyQuaternion(q2); m4.compose(V(f.p.x + off.x + tip.x, y + 0.72 + tip.y, f.p.z + off.z + tip.z), q2, one); FANM.arm.setMatrixAt(i * 2 + j, m4); }); });
  Object.values(FANM).forEach((m) => (m.instanceMatrix.needsUpdate = true)); }
const q2 = new THREE.Quaternion();
// Show-Deko: Leuchtschrift mit Lauflichtern + Scheinwerferkegel
const MARQ = signMesh("★ DIE GROSSE TÜREN-SHOW ★", 5.2, 0.5, "#14081e", "#ffe14a", 80, { glow: 1.2 }); MARQ.position.set(0, 3.08, -3.43); ZONE.add(MARQ);
const BULBS = Array.from({ length: 30 }, (_, i) => { const b = sph(0.035, new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false }), 8); b.position.set(-2.55 + (i % 15) * 0.364, i < 15 ? 3.36 : 2.8, -3.4); ZONE.add(b); return b; });
const BEAMS = ["#ff2bd6", "#00e5ff", "#ffe14a", "#7a5cff"].map((c, i) => { const g = new THREE.Mesh(new THREE.ConeGeometry(0.9, 8, 24, 1, true).translate(0, -4, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); g.position.set(-4.5 + i * 3, 8.5, -5); ZONE.add(g); return g; });
{
  const r = mulberry32(5); for (let i = 0; i < 50; i++) { const g = glow(["#7a5cff", "#ff2bd6", "#00e5ff"][i % 3], 0.2 + r() * 0.4, 0.35); g.position.set((r() - 0.5) * 14, 0.3 + r() * 6, -3.3 + r() * 6); ZONE.add(g); } }
function doorTex(icon, line, bg) { return canvasTex(512, 900, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 14; c.strokeRect(40, 40, w - 80, h / 2 - 60); c.strokeRect(40, h / 2 + 20, w - 80, h / 2 - 60);
  c.font = "230px 'Emoji', 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(icon, w / 2, h * 0.3); c.font = "92px 'Lilita One'"; c.fillStyle = "#ffffff"; c.strokeStyle = "#111"; c.lineWidth = 14; line.split("\n").forEach((ln, i) => { c.strokeText(ln, w / 2, h * 0.66 + i * 100); c.fillText(ln, w / 2, h * 0.66 + i * 100); });
  c.fillStyle = "#f2c418"; c.beginPath(); c.arc(w - 70, h / 2, 22, 0, 7); c.fill(); }); }
const DTEX = { q: [doorTex("❓", "Tür 1", ["#4a4a6a", "#2a2a40"]), doorTex("❓", "Tür 2", ["#4a4a6a", "#2a2a40"])], r1: [doorTex("🔥", "heiße\nSteine", ["#ff7a2a", "#a0200a"]), doorTex("📌", "Nagel-\nbett", ["#8a94a8", "#3a4054"])], r2: [doorTex("🥊", "Ali\nim Ring", ["#2e6ad8", "#0a1a5a"]), doorTex("🦁", "2 Löwen", ["#e8b020", "#8a4a0a"])] };
const DOORS = [-1, 1].map((s) => { const G = new THREE.Group(); ZONE.add(G); const piv = new THREE.Group(); piv.position.set(s * 0.95 - 0.75, 0, -3.42); G.add(piv);
  const d = mesh(new THREE.PlaneGeometry(1.5, 2.7), new THREE.MeshStandardMaterial({ map: DTEX.q[0], roughness: 0.6, side: THREE.DoubleSide })); d.position.set(0.75, 1.35, 0); piv.add(d);
  const fr = M("#d8c070", { metalness: 0.7, roughness: 0.3 }); plain(1.75, 0.14, 0.24, fr, s * 0.95, 2.78, -3.42, G); for (const x of [-0.82, 0.82]) plain(0.12, 2.85, 0.24, fr, s * 0.95 + x, 1.42, -3.42, G);
  const glowIn = signMesh("", 1.5, 2.7, "#fff6d8", "#000", 10, { glow: 1.5 }); glowIn.position.set(s * 0.95, 1.35, -3.5); G.add(glowIn);
  const lamp = new THREE.PointLight(s < 0 ? "#ff9a5a" : "#9ac8ff", 0, 6, 1.6); lamp.position.set(s * 0.95, 2.0, -2.6); ZONE.add(lamp);
  return { G, piv, d, lamp, s }; });
const DOOR3 = (() => { const g = new THREE.Group(); g.position.set(0, 0, -3.3); ZONE.add(g);
  const d = mesh(new THREE.PlaneGeometry(1.7, 3.0), new THREE.MeshStandardMaterial({ map: doorTex("❓", "Tür 3", ["#ff2b4a", "#4a0614"]), roughness: 0.5, emissive: "#ff2b4a", emissiveIntensity: 0.35 })); d.position.y = 1.5; g.add(d);
  const gold = M("#f2c418", { metalness: 0.85, roughness: 0.25 }); plain(0.2, 3.1, 0.3, gold, -0.95, 1.55, 0, g); plain(0.2, 3.1, 0.3, gold, 0.95, 1.55, 0, g);
  const arch = mesh(new THREE.TorusGeometry(0.95, 0.11, 14, 40, PI), gold); arch.position.set(0, 3.05, 0); g.add(arch); const gem = sph(0.16, new THREE.MeshStandardMaterial({ color: "#ff2b4a", emissive: "#ff2b4a", emissiveIntensity: 2 }), 16); gem.position.set(0, 3.55, 0.12); g.add(gem);
  const bulbs = []; for (let i = 0; i < 26; i++) { const u = i / 25; let x, y; if (u < 0.3) { x = -0.95; y = 0.2 + u / 0.3 * 2.85; } else if (u < 0.7) { const a = PI - (u - 0.3) / 0.4 * PI; x = Math.cos(a) * 0.95; y = 3.05 + Math.sin(a) * 0.95; } else { x = 0.95; y = 3.05 - (u - 0.7) / 0.3 * 2.85; } const b = sph(0.045, new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false }), 8); b.position.set(x, y, 0.17); g.add(b); bulbs.push(b); }
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (c, w, h) => { c.translate(w / 2, h / 2); for (let i = 0; i < 18; i++) { c.rotate(PI / 9); const gr = c.createLinearGradient(0, 0, 0, -w / 2); gr.addColorStop(0, "rgba(255,80,60,0.9)"); gr.addColorStop(1, "rgba(255,200,60,0)"); c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -w / 2); c.lineTo(22, -w / 2); c.fill(); } }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  rays.position.set(0, 1.7, -0.08); g.add(rays);
  const halo = glow("#ff3a4a", 5, 0.6); halo.position.set(0, 1.6, -0.05); g.add(halo); const floorG = glow("#ff6a3a", 3.5, 0.7); floorG.position.set(0, 0.15, 0.6); g.add(floorG);
  const flames = [-1.5, 1.5].map((x) => { const f = mesh(new THREE.ConeGeometry(0.25, 1.1, 16), new THREE.MeshBasicMaterial({ color: "#ff8a20", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, toneMapped: false, depthWrite: false })); f.position.set(x, 0.95, 0.4); g.add(f); const p = cyl(0.18, 0.24, 0.4, M("#2a2030", { metalness: 0.6 }), 12); p.position.set(x, 0.2, 0.4); g.add(p); return f; });
  const sparks = Array.from({ length: 34 }, () => { const s = glow(["#ffd04a", "#ff5a3a", "#ffffff"][Math.floor(Math.random() * 3)], 0.12, 0.9); g.add(s); return s; });
  const lamp = new THREE.PointLight("#ff4a4a", 0, 8, 1.4); lamp.position.set(0, 2.2, 1.5); g.add(lamp);
  g.userData = { bulbs, rays, halo, flames, sparks, lamp, floorG }; return g; })();
const hallL = new THREE.PointLight("#c8b8ff", 14, 14, 1.4); hallL.position.set(0, 4.5, 1.5); ZONE.add(hallL);
// Abstimmungs-Karte (Canvas, pro Frame neu)
const voteC = document.createElement("canvas"); voteC.width = 1024; voteC.height = 560; const voteT = new THREE.CanvasTexture(voteC); voteT.colorSpace = THREE.SRGBColorSpace;
const VOTE = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.19), new THREE.MeshBasicMaterial({ map: voteT, transparent: true, depthTest: false, toneMapped: false })); VOTE.renderOrder = 12; VOTE.visible = false; ZONE.add(VOTE);
let voteKey = "";
function voteDraw(a, b, la, lb, ca, cb, win) { const key = [a.toFixed(3), b.toFixed(3), la, win].join(); if (key === voteKey) return; voteKey = key; const c = voteC.getContext("2d"), w = 1024, h = 560; c.clearRect(0, 0, w, h);
  c.fillStyle = "rgba(14,10,26,0.97)"; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 50); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 8; c.stroke();
  c.textAlign = "center"; c.font = "62px 'Lilita One'"; c.fillStyle = "#ffe14a"; c.fillText("SO HABEN DIE MEISTEN GEWÄHLT", w / 2, 95);
  [[a, la, ca, 0], [b, lb, cb, 1]].forEach(([p, lab, col, i]) => { const y = 170 + i * 175; c.fillStyle = "#ffffff"; c.font = "60px 'Emoji', 'Lilita One'"; c.textAlign = "left"; c.fillText(lab, 60, y + 45);
    const x0 = 360, bw = 470; c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.roundRect(x0, y, bw, 80, 40); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x0, y, Math.max(80, bw * p), 80, 40); c.fill();
    c.fillStyle = "#ffffff"; c.font = "70px 'Lilita One'"; c.textAlign = "right"; c.fillText(Math.round(p * 100) + " %", w - 50, y + 65); if (win === i) { c.font = "60px 'Emoji'"; c.textAlign = "left"; c.fillText("👑", x0 + Math.max(80, bw * p) - 70, y - 10); } });
  voteT.needsUpdate = true; }
// ---------- Steine (links) & Nagelbett (rechts) ----------
const PATH = V(200, 0, 0);
{ ground(PATH.x, PATH.z, 60, 60, M("#2a2218", { roughness: 0.95 })); for (const s of [-1, 1]) plain(2.2, 0.18, 12, M("#4a3a2a", { roughness: 0.9 }), PATH.x + s * 1.6, 0.09, PATH.z - 4); }
{ const lava = canvasTex(256, 1024, (c, w, h) => { const r = mulberry32(19); c.fillStyle = "#2a0e06"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ff6a10"; c.lineWidth = 6; for (let i = 0; i < 160; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } });
  const lp = mesh(new THREE.PlaneGeometry(2.1, 11.8).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: lava, emissive: "#ffffff", emissiveMap: lava, emissiveIntensity: 1.4, roughness: 0.9 }), PATH.x - 1.6, 0.185, PATH.z - 4.2); ZONE.add(lp);
  const r = mulberry32(17), geo = new THREE.SphereGeometry(1, 7, 5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); const P = [];
  for (let x = 0; x < 11; x++) for (let z = 0; z < 62; z++) P.push([PATH.x - 1.6 - 0.95 + x * 0.19 + (r() - 0.5) * 0.06, PATH.z + 1.65 - z * 0.19 + (r() - 0.5) * 0.06]);
  const mk2 = (col, em, n) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: "#ff3a08", emissiveIntensity: em, roughness: 0.85 }), n); im.receiveShadow = true; ZONE.add(im); return im; };
  const hot = P.filter(() => r() < 0.3), cold = P.filter((p) => !hot.includes(p)); [[mk2("#3a2620", 0.35, cold.length), cold], [mk2("#5a2a18", 1.6, hot.length), hot]].forEach(([im, L]) => L.forEach(([x, z], i) => { const s0 = 0.09 + r() * 0.05; q.setFromEuler(e.set(r(), r() * 6, r())); m4.compose(V(x, 0.2, z), q, V(s0 * (1 + r() * 0.4), s0 * 0.55, s0 * (1 + r() * 0.4))); im.setMatrixAt(i, m4); })); }
const NAILS = new THREE.InstancedMesh(new THREE.ConeGeometry(0.018, 0.16, 6), M("#c8ccd4", { metalness: 0.9, roughness: 0.25 }), 2400); { const m4 = new THREE.Matrix4(); let i = 0; for (let x = 0; x < 20; x++) for (let z = 0; z < 120; z++) { m4.makeTranslation(PATH.x + 1.6 - 0.95 + x * 0.1, 0.26, PATH.z + 1.6 - z * 0.096); NAILS.setMatrixAt(i++, m4); } } NAILS.castShadow = true; ZONE.add(NAILS);
const SMOKE = Array.from({ length: 16 }, () => { const s = glow("#c8c0b8", 0.8, 0); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
const pathL = [new THREE.PointLight("#ff6a20", 18, 8, 1.6), new THREE.PointLight("#cfe0ff", 10, 8, 1.6)]; pathL[0].position.set(PATH.x - 1.6, 1.2, PATH.z - 2); pathL[1].position.set(PATH.x + 1.6, 2.4, PATH.z - 2); ZONE.add(...pathL);
// ---------- Boxring ----------
const RING = V(400, 0, 0), RH = 1.0, RS = 3.2;
{ const fl = mesh(new THREE.CircleGeometry(30, 64).rotateX(-PI / 2), M("#120e18", { roughness: 0.6 }), RING.x, 0, RING.z); fl.receiveShadow = true; ZONE.add(fl);
  const base = box(RS * 2 + 0.6, RH, RS * 2 + 0.6, M("#1a1a24", { roughness: 0.6 })); base.position.set(RING.x, RH / 2, RING.z); base.receiveShadow = true; ZONE.add(base);
  const mat = box(RS * 2 + 0.4, 0.06, RS * 2 + 0.4, M("#5a6a8a", { roughness: 0.85 })); mat.position.set(RING.x, RH + 0.03, RING.z); mat.receiveShadow = true; ZONE.add(mat);
  const logo = signMesh("CHAMP", 3, 1, "#00000000", "#c0392b", 220, { transparent: true }); logo.rotation.x = -PI / 2; logo.position.set(RING.x, RH + 0.065, RING.z); ZONE.add(logo);
  const post = M("#c0392b", { roughness: 0.4, metalness: 0.3 }); const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  C.forEach(([a, b], i) => { const p = cyl(0.1, 0.1, 1.5, i % 2 ? M("#2e6ad8", { roughness: 0.4, metalness: 0.3 }) : post, 16); p.position.set(RING.x + a * RS, RH + 0.75, RING.z + b * RS); p.castShadow = true; ZONE.add(p); });
  for (const [h, col] of [[0.45, "#c0392b"], [0.85, "#f4f2ee"], [1.25, "#2e6ad8"]]) for (let i = 0; i < 4; i++) { const [a1, b1] = C[i], [a2, b2] = C[(i + 1) % 4]; const L = RS * 2; const r = cyl(0.035, 0.035, L, M(col, { roughness: 0.5 }), 8); r.position.set(RING.x + (a1 + a2) / 2 * RS, RH + h, RING.z + (b1 + b2) / 2 * RS); if (a1 === a2) r.rotation.x = PI / 2; else r.rotation.z = PI / 2; ZONE.add(r); }
  const r = mulberry32(23); for (let i = 0; i < 120; i++) { const a = r() * 6.28, R = 7 + r() * 6; const h = mesh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 8), M(["#2a2a3a", "#3a2a3a", "#2a3a4a", "#4a3a2a"][i % 4])); h.position.set(RING.x + Math.cos(a) * R, 0.6 + (R - 7) * 0.4, RING.z + Math.sin(a) * R); ZONE.add(h); }
  for (let i = 0; i < 4; i++) { const g = glow("#ffffff", 1.2, 0.5); g.position.set(RING.x + (i % 2 ? 3 : -3), 8, RING.z + (i < 2 ? 3 : -3)); ZONE.add(g); } }
const ringL = new THREE.SpotLight("#fff6e8", 70, 30, 0.6, 0.5, 1.2); ringL.position.set(RING.x, 12, RING.z + 2); ringL.target.position.set(RING.x, RH, RING.z); ringL.castShadow = true; ringL.shadow.mapSize.set(2048, 2048); ZONE.add(ringL, ringL.target);
const RBOARD = signMesh("RUNDE 1 · 5:00", 4, 0.8, "#111", "#ffe14a", 140, { glow: 0.8 }); RBOARD.position.set(RING.x, 5.5, RING.z - 6); ZONE.add(RBOARD);
// ---------- Löwengehege ----------
const ZOO = V(600, 0, 0);
{ const gr = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(3); c.fillStyle = "#6a9a40"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `hsl(${85 + r() * 20},${40 + r() * 15}%,${32 + r() * 14}%)`; c.fillRect(r() * w, r() * h, 2, 5); } }, [30, 30]);
  ground(ZOO.x, ZOO.z, 80, 80, new THREE.MeshStandardMaterial({ map: gr, roughness: 0.95 }));
  const FR = 5.2, FC = V(ZOO.x, 0, ZOO.z - 0.3); const sand = mesh(new THREE.CircleGeometry(FR, 64).rotateX(-PI / 2), M("#d8b878", { roughness: 0.95 }), FC.x, 0.01, FC.z); sand.receiveShadow = true; ZONE.add(sand);
  const r = mulberry32(61); for (let i = 0; i < 5; i++) { const a = PI * 1.15 + i * 0.32, R = 4.0; const s = sph(0.55 + r() * 0.5, M("#9a8a70", { roughness: 0.95, flatShading: true }), 7); s.scale.y = 0.6; s.position.set(FC.x + Math.cos(a) * R, 0.2, FC.z + Math.sin(a) * R); ZONE.add(s); }
  const bar = M("#2a2a2e", { metalness: 0.6, roughness: 0.4 }); const N = 96; const bars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6), bar, N); const m4 = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const a = i / N * 2 * PI; m4.makeTranslation(FC.x + Math.cos(a) * FR, 1.3, FC.z + Math.sin(a) * FR); bars.setMatrixAt(i, m4); } bars.castShadow = true; ZONE.add(bars);
  for (const h of [0.15, 1.3, 2.55]) { const t = mesh(new THREE.TorusGeometry(FR, 0.05, 6, 96).rotateX(PI / 2), bar); t.position.set(FC.x, h, FC.z); ZONE.add(t); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; const p = cyl(0.08, 0.08, 2.8, M("#3a3a40", { metalness: 0.6 }), 10); p.position.set(FC.x + Math.cos(a) * FR, 1.4, FC.z + Math.sin(a) * FR); ZONE.add(p); }
  const zs = signMesh("⚠ LÖWENGEHEGE", 1.8, 0.5, "#f2c418", "#111", 120, { border: "#111" }); zs.position.set(FC.x, 1.9, FC.z - FR + 0.1); ZONE.add(zs);
  for (let i = 0; i < 6; i++) tree(ZOO.x - 9 + i * 3.6 + Math.sin(i) * 0.8, ZOO.z - 10 - (i % 2) * 2, 1.6, i + 4); }
const LIONS = [makeLion("#8a4a1a"), makeLion("#6a3a14")]; LIONS.forEach((L) => { L.g.scale.setScalar(0.95); ZONE.add(L.g); });
const TIMER = signMesh("5:00", 2.4, 1, "#111", "#ff4a4a", 300, { glow: 0.9 }); TIMER.renderOrder = 11; TIMER.material.depthTest = false; TIMER.visible = false; ZONE.add(TIMER);
// ---------- Schilder ----------
mk("q", "?", "#ffe14a", 2, 400, 2); mk("n3", "3", "#ffffff", 2, 500, 2); mk("n2", "2", "#ffe14a", 2, 500, 2); mk("n1", "1", "#ff4a4a", 2, 500, 2); mk("go", "ENTSCHEIDE DICH!", "#ffe14a", 6, 130);
mk("r1", "RUNDE 1", "#ffffff", 4, 200); mk("r2", "RUNDE 2", "#ff6aa8", 4, 200); mk("heikel", "HEIKEL!", "#ff4a4a", 4, 210); mk("richtig", "RICHTIG ✓", "#7aff9a", 4.4, 190);
mk("verteilt", "Gewicht verteilt", "#ffffff", 5, 125); mk("brand", "BRANDBLASEN", "#ff6a2a", 5, 160); mk("ali", "Muhammad Ali", "#ffe14a", 5, 150); mk("prime", "in seiner besten Zeit", "#ffffff", 5.4, 105);
mk("loewen", "2 hungrige Löwen", "#ffb02a", 5, 120); mk("ko", "K.O. – aber Schluss", "#ffffff", 5.4, 110); mk("kein", "KEIN Ringrichter", "#ff4a4a", 5, 120); mk("kg", "bis 250 kg", "#ffe14a", 4.4, 180);
mk("schnell", "viel schneller als du", "#ffffff", 5.4, 105); mk("t3", "Runde 3 …", "#ff4a4a", 4.4, 190);
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 701, top: "#e74c3c", pants: "#2c3446", shoe: "#e0b090", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const DU2 = tagShadow(makeBlock({ seed: 701, top: "#e74c3c", pants: "#2c3446", shoe: "#e0b090", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const ALI = tagShadow(makeBlock({ seed: 702, top: "#7a4a30", sleeve: false, pants: "#f4f2ee", shoe: "#f4f2ee", skin: "#7a4a30", hair: "#141010", hairStyle: "short", eye: "#3a2214", belt: true, scale: 0.5 }, ZONE));
const REF = tagShadow(makeBlock({ seed: 703, top: "#f4f2ee", pants: "#111114", shoe: "#111", skin: "#e8c0a0", hair: "#5a5a5a", hairStyle: "short", bowtie: "#111", scale: 0.44 }, ZONE));
function addGloves(c, col) { c.gloves = c.arms.map((a) => { const g = sph(0.3, M(col, { roughness: 0.35 }), 20); g.scale.set(1, 1.05, 1.2); g.position.set(0, -0.98, 0.05); g.castShadow = true; a.add(g); g.visible = false; return g; }); }
addGloves(ALI, "#c0262b"); addGloves(DU, "#2e6ad8");
// Ali: weißer Hosenbund mit schwarzem Streifen
{ const st = mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.06, 28, 1, true), M("#111", { roughness: 0.5 })); st.scale.z = 0.8; st.position.y = 1.2; ALI.root.add(st); }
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
// Video 129 „Zwei Türen“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, DU2, ALI, REF];
const SET = (k) => [2, 3, 7, 8].includes(k) ? "path" : [10, 14].includes(k) ? "ring" : [11, 15, 16, 17].includes(k) ? "zoo" : "hall";
const SC = { hall: HALL, path: V(PATH.x, 0, PATH.z - 3), ring: RING, zoo: ZOO };
const ENVS = { hall: { bg: "#0a0814", fog: "#0a0814", fd: 0.03, sun: 1.0, sunC: "#c8b8ff", hemi: 0.4, sat: 1.15, warm: 0.0, vig: 0.5, r: 7, bloom: 0.45, thr: 0.85 },
  path: { bg: "#140c08", fog: "#1a100a", fd: 0.035, sun: 1.2, sunC: "#ffb080", hemi: 0.35, sat: 1.15, warm: 0.1, vig: 0.5, r: 9, bloom: 0.6, thr: 0.75 },
  ring: { bg: "#06050a", fog: "#06050a", fd: 0.025, sun: 0.9, sunC: "#ffffff", hemi: 0.45, sat: 1.12, warm: 0.04, vig: 0.5, r: 8, bloom: 0.2, thr: 0.95 },
  zoo: { bg: "#f0d8a0", fog: "#f0d8a0", fd: 0.012, sun: 3.4, sunC: "#ffe0a0", hemi: 0.6, sat: 1.12, warm: 0.15, vig: 0.4, r: 12 } };
const FLASH = [[T.richtig, "#7aff9a", 0.18], [T.haut + 0.2, "#ffffff", 0.6], [T.keinen, "#ff6060", 0.4], [T.wiegt, "#ff8040", 0.3], [T.eins4, "#ffffff", 0.3], [T.eins12, "#ffffff", 0.3]];
const doorOpen = (k, t) => [k === 13 ? smooth(T.ali13, T.ali13 + 0.6, t) : 0, k === 6 ? smooth(T.richtig - 0.2, T.richtig + 0.5, t) : 0];   // links = Ali (Runde 2), rechts = Nägel (Runde 1)
// Löwen laufen gegenüber auf einer Ellipse (nie ineinander); in Satz 16 bleiben beide stehen
function lionAt(i, t) { const frozen = t >= T.s16 && t < T.schneller; const pt = t < T.s16 ? t : frozen ? T.s16 : t - (T.schneller - T.s16); const a = pt * 0.45 + i * PI;
  const R = t < T.s15 ? 3.4 : lerp(3.4, 2.6, clamp((t - T.s15) / (T.s16 - T.s15))); const P = V(ZOO.x + Math.cos(a) * R, 0, ZOO.z + Math.sin(a) * R * 0.8 - 0.3); return { P, ry: Math.atan2(-Math.sin(a), Math.cos(a) * 0.8), frozen }; }
const lerpAng = (a, b, u) => { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * u; };
const jab = (c, t, rate = 5, amp = 1) => { const a = Math.max(0, Math.sin(t * rate)), b = Math.max(0, Math.sin(t * rate + PI)); c.arms[0].rotation.set(-1.3 - 0.4 * a * amp, 0, 0.35 - 0.2 * a); c.arms[1].rotation.set(-1.3 - 0.4 * b * amp, 0, -0.35 + 0.2 * b); c.root.position.y += Math.abs(Math.sin(t * rate * 0.5)) * 0.03; };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); ALI.gloves.forEach((g) => (g.visible = true)); DU.gloves.forEach((g) => (g.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "hall") { const d = at(DU, 0, 0, 0.4, PI); d.expr = "neutral";
    if (k === 0) { const u = walkTo(d, t, 0, T.welche, [V(0, 0, 3.2), V(0, 0, 1.6), V(0, 0, 0.4)], ease.out); if (u >= 1) { d.root.position.set(0, 0, 0.4); d.root.rotation.y = PI; } d.expr = "smile"; d.neck.rotation.y = Math.sin(t * 1.4) * 0.5 * smooth(T.welche, T.welche + 0.3, t); }
    if (k === 4 || k === 12) { d.neck.rotation.y = Math.sin(t * 5) * 0.6; d.expr = "fear"; d.arms.forEach((a, i) => a.rotation.set(-0.5, 0, i ? -0.3 : 0.3)); }
    if (k === 5 || k === 6) { const u = smooth(T.richtig - 0.3, T.richtig + 0.3, t); d.neck.rotation.set(0, 0.0, 0); d.expr = t > T.richtig ? "laugh" : "squint"; if (t > T.richtig) d.arms.forEach((a, i) => a.rotation.set(-2.7 * backOut(clamp((t - T.richtig) / 0.3)), 0, i ? -0.4 : 0.4)); }
    if (k === 9) { d.expr = "fear"; d.neck.rotation.set(0.1, 0, 0); d.closed = 0.2; }
    if (k === 13) { d.expr = "squint"; d.arms[0].rotation.set(-1.6, 0, 0.6); }
    if (k === 18) { d.root.rotation.y = 0; d.expr = "smile"; d.arms[1].rotation.set(-1.6, 0, -0.3); }
    if (k === 19) { d.root.rotation.y = PI; d.expr = "shock"; d.neck.rotation.set(-0.2, 0, 0); d.arms.forEach((a, i) => a.rotation.set(-0.6, 0, i ? -0.7 : 0.7)); }
    if (k === 20) { d.root.rotation.y = 0; POSE.wave(d, t); } }
  if (set === "path") {
    if (k === 7) { const u = clamp((t - T.s7) / (T.s8 - T.s7)); const d = at(DU, PATH.x + 1.6, 0.18, PATH.z + 1.2 - u * 6.5, PI); walkPose(d, t * 5, 0.6); d.root.position.y = 0.34; d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.9 : 0.9)); }
    if (k === 8) { const u = clamp((t - T.s8) / (T.s9 - T.s8)); const d = at(DU2, PATH.x - 1.6, 0.25, PATH.z + 1.0 - u * 5, PI); d.root.position.y = 0.25 + Math.abs(Math.sin(t * 9)) * 0.35; d.legs[0].rotation.x = Math.sin(t * 9) * 0.9; d.legs[1].rotation.x = -Math.sin(t * 9) * 0.9; d.arms.forEach((a, i) => a.rotation.set(-2.6 + Math.sin(t * 12 + i) * 0.4, 0, i ? -0.5 : 0.5)); d.expr = "fear"; d.talk = 0.4 + Math.sin(t * 20) * 0.2; } }
  if (set === "ring") { const y = RH + 0.06;
    const a = at(ALI, RING.x + 0.4, y, RING.z - 0.6, 0.1); a.expr = "smile"; jab(a, t, 6); a.neck.rotation.set(0.1, 0, 0);
    const d = at(DU, RING.x - 1.6, y, RING.z + 1.6, PI * 0.85); d.gloves.forEach((g) => (g.visible = true)); d.expr = "fear"; d.arms.forEach((q, i) => q.rotation.set(-2.2, 0, i ? -0.5 : 0.5)); d.root.position.x += Math.sin(t * 30) * 0.01;
    if (k === 14) { const tp = T.haut + 0.2; d.root.position.set(RING.x - 1.25, y, RING.z + 1.15); a.root.position.set(RING.x - 0.45, y, RING.z + 0.35); a.root.rotation.y = -0.785; if (t > tp - 0.3 && t < tp + 0.3) a.arms[1].rotation.set(-1.6 - 0.6 * Math.sin(clamp((t - tp + 0.3) / 0.6) * PI), 0, -0.1);
      if (t > tp) { const f = ease.out(clamp((t - tp) / 0.5)); d.root.rotation.x = -1.5 * f; d.root.position.y = y + 0.1 * f; d.root.position.z += 0.4 * f; d.expr = "shock"; d.closed = f; d.arms.forEach((q, i) => q.rotation.set(-2.8 * f, 0, (i ? -1 : 1) * 0.9 * f)); }
      if (t > T.schluss - 0.2) { const r = at(REF, RING.x - 2.0, y, RING.z + 0.1, 0.9); const u = pop(t, T.schluss - 0.2); r.root.position.x -= 0.6 * (1 - u); r.arms.forEach((q, i) => q.rotation.set(-1.6, 0, (i ? -1 : 1) * (0.4 + 0.9 * Math.abs(Math.sin(t * 6))))); r.expr = "angry"; r.talk = 0.3 + Math.sin(t * 14) * 0.15; } } }
  if (set === "zoo") { const d = at(DU, ZOO.x, 0, ZOO.z, 0); d.expr = "fear"; d.arms.forEach((q, i) => q.rotation.set(-0.4, 0, i ? -0.8 : 0.8)); d.root.position.x += Math.sin(t * 34) * 0.012; d.neck.rotation.y = Math.sin(t * 2.2) * 0.6;
    if (k === 17) { d.arms.forEach((q, i) => q.rotation.set(-2.9, 0, i ? -0.3 : 0.3)); d.expr = "shock"; } }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, c.root.position.y > 0.5 ? RH + 0.07 : 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  const k = segAt(t), set = SET(k);
  hallL.intensity = set === "hall" ? 14 : 0; pathL.forEach((l) => (l.intensity = set === "path" ? (l === pathL[0] ? 18 + Math.sin(t * 9) * 3 : 10) : 0)); ringL.intensity = set === "ring" ? 70 : 0;
  // Türen: Beschriftung je Runde, Öffnen, Licht
  const tex = k < 2 ? DTEX.q : k < 9 ? DTEX.r1 : DTEX.r2; const op = doorOpen(k, t);
  DOORS.forEach((D, i) => { if (D.d.material.map !== tex[i]) { D.d.material.map = tex[i]; D.d.material.needsUpdate = true; } D.piv.rotation.y = -1.7 * ease.out(op[i]); D.lamp.intensity = set === "hall" ? (op[i] * 10 + ((k === 4 || k === 12) ? 2 + 2 * Math.max(0, Math.sin(t * 8 + i * PI)) : 1)) : 0; });
  const sink = k >= 19 ? ease.io(clamp((t - T.s19) / 0.45)) : 0; DOORS.forEach((D) => { D.G.position.y = -3.2 * sink; D.G.visible = sink < 1; if (sink > 0) D.lamp.intensity = 0; });
  const rise = k >= 19 ? ease.out(clamp((t - T.drei19) / 0.8)) : 0; DOOR3.visible = set === "hall" && k >= 19; DOOR3.position.y = lerp(-3.3, 0, rise);
  { const U = DOOR3.userData; U.bulbs.forEach((b, i) => b.material.color.set(Math.floor(t * 10 - i) % 3 === 0 ? "#ffffff" : "#ff6a3a")); U.rays.rotation.z = t * 0.4; U.rays.material.opacity = rise; U.halo.material.opacity = 0.45 * rise + 0.1 * Math.sin(t * 5) * rise; U.floorG.material.opacity = 0.35 * rise;
    U.flames.forEach((f, i) => { f.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(t * 13 + i * 2)), 1); f.visible = rise > 0.6; }); U.lamp.intensity = 14 * rise;
    U.sparks.forEach((s, i) => { const u = (t * 0.6 + i / U.sparks.length) % 1; s.position.set(Math.sin(i * 7.3) * (1.0 + u * 0.8), 0.2 + u * 3.6, 0.3 + Math.cos(i * 3.1) * 0.4); s.material.opacity = rise * Math.sin(u * PI); }); }
  fansUpdate(t, set === "hall"); MARQ.visible = set === "hall" && k < 19; MARQ.position.y = 3.08 - 3.2 * sink; BULBS.forEach((b) => (b.visible = MARQ.visible)); BULBS.forEach((b, i) => b.material.color.set((Math.floor(t * 8) + i) % 2 ? "#fff2b0" : "#ff4ad6")); BEAMS.forEach((b, i) => { b.visible = set === "hall"; b.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.45; b.rotation.x = 0.35 + Math.sin(t * 0.7 + i) * 0.15; });
  // Abstimmung
  VOTE.visible = false;
  if (k === 5 || k === 13) { const t0 = k === 5 ? T.meisten5 : T.meisten13; const u = ease.out(clamp((t - t0 - 0.2) / 0.9)); if (k === 5) voteDraw(0.35 * u, 0.65 * u, "🔥 Steine", "📌 Nägel", "#ff7a2a", "#8ab0ff", u >= 1 ? 1 : -1); else voteDraw(0.8 * u, 0.2 * u, "🥊 Ali", "🦁 Löwen", "#3a8aff", "#f2b020", u >= 1 ? 0 : -1);
    if (t > t0 - 0.1) camSign(VOTE, 0, -0.12, 0.88, (t - t0 + 0.1) / 0.3); }
  // Steine: Rauch
  SMOKE.forEach((s, i) => { const u = ((t * 0.5 + i / SMOKE.length) % 1); s.material.opacity = set === "path" ? 0.35 * Math.sin(u * PI) : 0; s.position.set(PATH.x - 1.6 + Math.sin(i * 2.3) * 0.8, 0.3 + u * 2.2, PATH.z + 1 - (i % 8) * 1.4); s.scale.setScalar(0.6 + u * 1.2); });
  if (k === 8) { STARS.forEach((s) => (s.visible = false)); }
  // Löwen
  LIONS.forEach((L, i) => { const S = lionAt(i, t); L.g.position.copy(S.P); L.g.rotation.y = S.ry; let mode = S.frozen ? "stand" : "walk";
    if (S.frozen && i === 0) { const u = S.P.clone().sub(V(ZOO.x, 0, ZOO.z)).normalize(); L.g.rotation.y = lerpAng(S.ry, Math.atan2(u.x, u.z), smooth(T.s16, T.s16 + 0.6, t)); if (t > T.wiegt - 0.2) mode = "roar"; } lionPose(L, t, mode, i); L.g.visible = set === "zoo"; });
  TIMER.visible = false;
  if (k === 14) { const tp = T.haut + 0.2; DU.root.updateMatrixWorld(true); starsAt(headW(DU).add(V(0, 0.3, 0)), t, tp + 0.3, 3.5, 0.35); } else if (k !== 8) STARS.forEach((s) => (s.visible = false));
}
// =====================================================================
// Shots
// =====================================================================
const DOORC = () => LK(0, 1.4, -2.8);
// 0) Hook: du läufst auf zwei Türen zu
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(0, 1.9, 9.5), LK(0.3, 1.7, 7.0)], [LK(0, 1.2, -1.8)], ease.out, 56, 52));
shot(T.s1, T.s2, (lt, t, d) => { orbit(lt, d, LK(0, 1.3, -1.6), 0.2, -0.2, 7.6, 7, 0.08, 52); sg("q", t, T.eher, 0.4, 0.2); });
// 2–3) Steine / Nägel
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [LK(PATH.x - 0.6, 1.4, PATH.z + 3.2), LK(PATH.x - 1.0, 1.1, PATH.z + 0.6)], [LK(PATH.x - 1.6, 0.2, PATH.z - 3)], ease.io, 54, 50); sg("r1", t, T.s2, 0.7, 0.45); });
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(PATH.x + 2.4, 1.2, PATH.z + 2.6), LK(PATH.x + 2.0, 0.8, PATH.z + 0.4)], [LK(PATH.x + 1.6, 0.25, PATH.z - 3)], ease.io, 54, 50));
// 4) Countdown
const countdown = (t, a, b, c, go) => { if (t > a) sg("n3", t, a, 0.45, 0.25); if (t > b) { SIGNS.n3.visible = false; sg("n2", t, b, 0.45, 0.25); } if (t > c) { SIGNS.n2.visible = false; sg("n1", t, c, 0.45, 0.25); } if (go != null && t > go) { SIGNS.n1.visible = false; sg("go", t, go, 0.45, 0.7); } };
shot(T.s4, T.s5, (lt, t, d) => { orbit(lt, d, LK(0, 1.2, -1.2), 0.35, -0.35, 6.6, 6.0, 0.12, 50); countdown(t, T.drei4, T.zwei4, T.eins4, T.entscheide); });
// 5–6) Abstimmung + richtig
shot(T.s5, T.s6, (lt, t, d) => camSpline(lt, d, [LK(0, 2.4, 5.6), LK(0, 2.2, 5.0)], [DOORC()], ease.sine, 54, 52));
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(2.6, 1.7, 2.8), LK(2.0, 1.6, 2.2)], [LK(0.6, 1.2, -2.6)], ease.io, 52, 50); sg("richtig", t, T.richtig, 0.66, 0.5); });
// 7–8) Nägel laufen / Steine hüpfen
shot(T.s7, T.s8, (lt, t, d) => { const z = DU.root.position.z; look(LK(PATH.x + 4.4, 1.7, z + 3.4), LK(PATH.x + 1.6, 0.8, z), 50); sg("verteilt", t, T.verteilt, 0.66, 0.6); });
shot(T.s8, T.s9, (lt, t, d) => { const z = DU2.root.position.z; look(LK(PATH.x - 4.6, 1.7, z + 3.4), LK(PATH.x - 1.6, 0.8, z), 50); hand(t, 0.01); sg("brand", t, T.brand, 0.66, 0.6); });
// 9) Runde 2
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(0, 1.5, 7.0), LK(0, 1.6, 5.4)], [DOORC()], ease.io, 54, 50); sg("r2", t, T.s9, 0.7, 0.45); if (t > T.heikel) { SIGNS.r2.visible = false; sg("heikel", t, T.heikel, 0.7, 0.45); } });
// 10) Ring mit Ali
shot(T.s10, T.s11, (lt, t, d) => { orbit(lt, d, LK(RING.x, RH + 1.0, RING.z), 0.9, 0.3, 7.5, 6.5, 0.2, 50); sg("ali", t, T.ali10, 0.7, 0.55); if (t > T.zeit10) { SIGNS.ali.visible = false; sg("prime", t, T.zeit10, 0.7, 0.6); } });
// 11) Löwengehege
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(ZOO.x + 2, 2.4, ZOO.z + 9.5), LK(ZOO.x + 0.6, 2.2, ZOO.z + 8.4)], [LK(ZOO.x, 0.9, ZOO.z)], ease.io, 52, 50); sg("loewen", t, T.loewen, 0.7, 0.6); });
shot(T.s12, T.s13, (lt, t, d) => { orbit(lt, d, LK(0, 1.2, -1.2), -0.35, 0.35, 6.6, 6.0, 0.12, 50); countdown(t, T.drei12, T.zwei12, T.eins12, null); });
shot(T.s13, T.s14, (lt, t, d) => camSpline(lt, d, [LK(0, 2.4, 5.6), LK(0, 2.2, 5.0)], [DOORC()], ease.sine, 54, 52));
// 14) K.o. + Ringrichter
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(RING.x + 2.2, RH + 2.8, RING.z + 7.6), LK(RING.x + 1.4, RH + 2.8, RING.z + 7.6)], [LK(RING.x - 1.4, RH + 0.5, RING.z + 1.1)], ease.io, 56, 54); punch(t, T.haut + 0.2, 5); if (IN(T.haut + 0.2, T.haut + 0.5, t)) shakeCam(t, 0.03); sg("ko", t, T.schluss, 0.7, 0.65); });
// 15–17) Löwen
shot(T.s15, T.s16, (lt, t, d) => { orbit(lt, d, LK(ZOO.x, 0.9, ZOO.z), -0.6, -0.2, 9.6, 8.8, 0.25, 48); sg("kein", t, T.keinen, 0.7, 0.6); });
shot(T.s16, T.s17, (lt, t, d) => { if (t < T.schneller) { const P0 = lionAt(0, T.s16).P, u = P0.clone().sub(V(ZOO.x, 0, ZOO.z)).normalize(), sd = V(-u.z, 0, u.x); const c0 = P0.clone().addScaledVector(u, 6.4).addScaledVector(sd, 1.2), c1 = P0.clone().addScaledVector(u, 5.6).addScaledVector(sd, 0.6); camSpline(t - T.s16, T.schneller - T.s16, [LK(c0.x, 1.7, c0.z), LK(c1.x, 1.6, c1.z)], [LK(P0.x, 0.9, P0.z)], ease.out, 52, 48); } else orbit(t - T.schneller, T.s17 - T.schneller, LK(ZOO.x, 0.9, ZOO.z), 0.3, 0.8, 9.2, 8.6, 0.2, 50);
  if (IN(T.wiegt - 0.2, T.wiegt + 0.6, t)) shakeCam(t, 0.012); sg("kg", t, T.wiegt + 0.4, 0.7, 0.5); if (t > T.schneller) { SIGNS.kg.visible = false; sg("schnell", t, T.schneller, 0.7, 0.65); } });
shot(T.s17, T.s18, (lt, t, d) => { orbit(lt, d, LK(ZOO.x, 1.0, ZOO.z), 1.2, 1.7, 9.6, 9.0, 0.35, 50); TIMER.visible = true; camSign(TIMER, 0, 0.6, 0.6, (t - T.s17) / 0.3); });
// 18–20) Halle
shot(T.s18, T.s19, (lt, t, d) => camSpline(lt, d, [LK(0.4, 1.3, 4.0), LK(0.2, 1.2, 3.4)], [LK(0, 0.9, 0.4)], ease.sine, 50, 48));
shot(T.s19, T.s20, (lt, t, d) => { camSpline(lt, d, [LK(0, 1.5, 6.4), LK(0, 1.4, 4.8)], [LK(0, 1.2, -3.0)], ease.io, 54, 50); sg("t3", t, T.heftiger, 0.7, 0.5); });
shot(T.s20, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(0.6, 1.4, 4.2), LK(1.6, 2.6, 5.6)], [LK(0, 0.9, 0.4)], ease.io, 52, 58));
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
