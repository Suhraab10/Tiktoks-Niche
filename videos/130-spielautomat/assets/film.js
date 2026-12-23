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
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(Math.min(frac * k, 0.9) * visW / w * Math.min(1, pop * 1.4)); s.visible = pop > 0; }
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
// ZONE (Video 130 „Spielautomat“): Casino x 0 · Gehirn x 200 · Tauben-Labor x 400
// =====================================================================
// ---------- Spielautomat (Walzen aus Symbol-Kacheln, Hebel, Display) ----------
const SYMS = ["7", "🍒", "🔔", "🍋", "💎", "BAR", "🍉", "⭐"], NS = SYMS.length, RR = 0.17;
const symTex = SYMS.map((s) => canvasTex(256, 216, (c, w, h) => { c.fillStyle = "#fbf6ea"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d8cfb8"; c.lineWidth = 6; c.strokeRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle";
  if (s === "7") { c.font = "190px 'Lilita One'"; c.fillStyle = "#e3262b"; c.strokeStyle = "#5a0a0a"; c.lineWidth = 10; c.strokeText("7", w / 2, h / 2 + 10); c.fillText("7", w / 2, h / 2 + 10); }
  else if (s === "BAR") { c.fillStyle = "#1a1a1a"; c.fillRect(30, 60, w - 60, h - 120); c.font = "86px 'Lilita One'"; c.fillStyle = "#ffe14a"; c.fillText("BAR", w / 2, h / 2 + 4); }
  else { c.font = "150px 'Emoji'"; c.fillText(s, w / 2, h / 2 + 8); } }));
function makeSlot(sc = 1) { const g = new THREE.Group(); g.scale.setScalar(sc); ZONE.add(g);
  const red = M("#c8202a", { roughness: 0.35, metalness: 0.2 }), gold = M("#f2c418", { metalness: 0.85, roughness: 0.25 }), dark = M("#15121c", { roughness: 0.5 });
  const b = box(1.1, 1.9, 0.8, red, 0.06); b.position.set(0, 0.95, 0); b.castShadow = b.receiveShadow = true; g.add(b);
  const top = box(1.1, 0.36, 0.8, red, 0.06); top.position.set(0, 2.06, 0); top.castShadow = true; g.add(top);
  const sign = signMesh("777", 0.9, 0.3, "#14081e", "#ffe14a", 220, { glow: 1.4 }); sign.position.set(0, 2.02, 0.41); g.add(sign);
  // Walzenfenster
  plain(0.92, 0.5, 0.08, dark, 0, 1.3, 0.38, g); const reels = [-0.25, 0, 0.25].map((x) => { const R = new THREE.Group(); R.position.set(x, 1.3, 0.3); g.add(R);
    const dr = cyl(RR * 0.97, RR * 0.97, 0.22, M("#b8b2a6"), 24); dr.rotation.z = PI / 2; R.add(dr);
    SYMS.forEach((_, j) => { const th = j * 2 * PI / NS; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2 * RR * Math.tan(PI / NS) * 1.02), new THREE.MeshBasicMaterial({ map: symTex[j], color: "#c9c3b6" })); p.position.set(0, RR * Math.sin(th), RR * Math.cos(th)); p.rotation.x = -th; R.add(p); }); return R; });
  for (const [w, h, x, y] of [[1.0, 0.09, 0, 1.53], [1.0, 0.09, 0, 1.07], [0.06, 0.5, -0.47, 1.3], [0.06, 0.5, 0.47, 1.3], [0.03, 0.42, -0.125, 1.3], [0.03, 0.42, 0.125, 1.3]]) plain(w, h, 0.06, gold, x, y, 0.45, g);
  const line = box(0.86, 0.012, 0.01, new THREE.MeshBasicMaterial({ color: "#ff2b4a", toneMapped: false })); line.position.set(0, 1.3, 0.495); g.add(line);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.38), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.3 })); glass.position.set(0, 1.3, 0.49); g.add(glass);
  // Display
  const scC = document.createElement("canvas"); scC.width = 512; scC.height = 160; const scT = new THREE.CanvasTexture(scC); scT.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false })); scr.position.set(0, 0.86, 0.41); g.add(scr);
  plain(1.0, 0.08, 0.3, gold, 0, 0.66, 0.5, g); const btn = sph(0.06, new THREE.MeshStandardMaterial({ color: "#39ff88", emissive: "#39ff88", emissiveIntensity: 0.8 }), 14); btn.position.set(0.3, 0.72, 0.6); g.add(btn);
  // Hebel rechts
  const lev = new THREE.Group(); lev.position.set(0.62, 1.05, 0.05); g.add(lev); const base = cyl(0.08, 0.08, 0.12, gold, 16); base.rotation.z = PI / 2; lev.add(base); const arm = cyl(0.025, 0.025, 0.6, M("#c8ccd4", { metalness: 0.9, roughness: 0.2 }), 10); arm.position.set(0.05, 0.3, 0); lev.add(arm); const ball = sph(0.08, M("#e3262b", { roughness: 0.3 }), 16); ball.position.set(0.05, 0.62, 0); lev.add(ball);
  // Lichterkette
  const bulbs = []; for (let i = 0; i < 22; i++) { const u = i / 21; const bb = sph(0.025, new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false }), 8); bb.position.set(i < 11 ? -0.56 : 0.56, 0.25 + (i % 11) / 10 * 1.6, 0.42); g.add(bb); bulbs.push(bb); }
  const lamp = new THREE.PointLight("#ffcf6a", 1.2, 4, 1.6); lamp.position.set(0, 1.4, 1.0); g.add(lamp);
  return { g, reels, lev, bulbs, scC, scT, scr, lamp, key: "" }; }
function screenDraw(S, a, b, col = "#39ff88") { const key = a + b + col; if (S.key === key) return; S.key = key; const c = S.scC.getContext("2d"); c.fillStyle = "#06120a"; c.fillRect(0, 0, 512, 160); c.textAlign = "center";
  c.fillStyle = "#9ab0a0"; c.font = "46px 'Lilita One'"; c.fillText(a, 256, 60); c.fillStyle = col; c.font = "72px 'Lilita One'"; c.fillText(b, 256, 135); S.scT.needsUpdate = true; }
// Walzenwinkel: Symbol j vorne bei Winkel j·2π/N
const symA = (j) => j * 2 * PI / NS;
function reelAt(R, t, t0, ts, j, spins = 4) { const end = symA(j) + 2 * PI * 50; if (t < t0) { R.rotation.x = end - 2 * PI * spins; return; } // Startpos: gleiche Position wie Ende (−spins Umdrehungen)
  const u = clamp((t - t0) / (ts - t0)); const k = 1 - Math.pow(1 - u, 2.2); let a = end - 2 * PI * spins * (1 - k); if (u >= 1) a = end + 0.12 * Math.sin((t - ts) * 22) * Math.exp(-(t - ts) * 7); R.rotation.x = a; }
// ---------- Casino ----------
const CAS = V(0, 0, 0);
{ const carpet = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#5a0e1e"; c.fillRect(0, 0, w, h); const r = mulberry32(8); for (let i = 0; i < 90; i++) { c.strokeStyle = ["#f2c418", "#1a4a8a", "#ff6a3a"][i % 3]; c.lineWidth = 6; c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 30, 0, 2 * PI); c.stroke(); } }, [8, 8]);
  const fl = mesh(new THREE.PlaneGeometry(40, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.9 }), 0, 0, 0); fl.receiveShadow = true; ZONE.add(fl);
  plain(40, 8, 0.3, M("#1a0e24", { roughness: 0.8 }), 0, 4, -6); const ceil = mesh(new THREE.PlaneGeometry(40, 40).rotateX(PI / 2), M("#0e0a14"), 0, 5.5, 0); ZONE.add(ceil);
  for (let i = 0; i < 6; i++) { const s = box(10, 0.05, 0.08, new THREE.MeshBasicMaterial({ color: ["#ff2bd6", "#00e5ff", "#ffe14a"][i % 3], toneMapped: false })); s.position.set(0, 5.4, -5 + i * 2); ZONE.add(s); }
  const r = mulberry32(5); for (let i = 0; i < 60; i++) { const g = glow(["#ff2bd6", "#ffe14a", "#00e5ff", "#ff6a3a"][i % 4], 0.2 + r() * 0.5, 0.35); g.position.set((r() - 0.5) * 16, 0.5 + r() * 4.5, -5.6 + r() * 3); ZONE.add(g); } }
const SLOT = makeSlot(1); SLOT.g.position.set(0, 0, 0);
// Reihe weiterer Automaten (Hintergrund)
const BGSLOTS = []; for (const [x, z, ry] of [[-1.35, -0.2, 0.15], [1.45, -0.2, -0.15], [-2.7, -0.6, 0.3], [2.8, -0.6, -0.3], [-4.0, -1.2, 0.45], [4.1, -1.2, -0.45], [-1.4, -3.6, 0], [0, -3.6, 0], [1.4, -3.6, 0]]) { const s = makeSlot(0.95); s.g.position.set(x, 0, z); s.g.rotation.y = ry; s.reels.forEach((R, i) => (R.rotation.x = symA((i * 3 + Math.round(x * 7)) % NS))); screenDraw(s, "GUTHABEN", "0,00 €", "#ff6a6a"); BGSLOTS.push(s); }
const casL = new THREE.PointLight("#ffd0a0", 16, 14, 1.4); casL.position.set(0, 4.2, 2.5); ZONE.add(casL);
// Münzen + Konfetti
const COINM = M("#f2c418", { metalness: 0.85, roughness: 0.25 }); const COINS = Array.from({ length: 40 }, () => { const c = cyl(0.06, 0.06, 0.015, COINM, 16); c.rotation.x = PI / 2; c.visible = false; ZONE.add(c); return c; });
const CONF = Array.from({ length: 80 }, (_, i) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.03), new THREE.MeshBasicMaterial({ color: NEONC[i % 8], side: THREE.DoubleSide, toneMapped: false })); c.visible = false; ZONE.add(c); return c; });
// ---------- Gehirn ----------
const BRN = V(200, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(20, 48).rotateX(-PI / 2), M("#141030", { roughness: 0.4, metalness: 0.3 }), BRN.x, 0, BRN.z); fl.receiveShadow = true; ZONE.add(fl);
  const r = mulberry32(12); for (let i = 0; i < 70; i++) { const g = glow(["#7a5cff", "#00e5ff", "#ff2bd6"][i % 3], 0.2 + r() * 0.4, 0.3); g.position.set(BRN.x + (r() - 0.5) * 14, r() * 7, BRN.z - 6 + r() * 5); ZONE.add(g); } }
const BR = makeBrain(); BR.g.scale.setScalar(1.6); BR.g.position.set(BRN.x, 2.3, BRN.z); ZONE.add(BR.g);
const DOPA = Array.from({ length: 60 }, (_, i) => { const s = glow(i % 3 ? "#ffd84a" : "#ffffff", 0.18, 0); ZONE.add(s); return s; });
const SLOT2 = makeSlot(0.8); SLOT2.g.position.set(BRN.x + 1.9, 0, BRN.z + 0.6); SLOT2.g.rotation.y = -0.5; screenDraw(SLOT2, "EINSATZ", "1,00 €");
const brL = new THREE.PointLight("#c8b8ff", 12, 12, 1.4); brL.position.set(BRN.x + 1, 4.5, BRN.z + 3); ZONE.add(brL);
// Dopamin-Anzeige (Canvas)
const gC = document.createElement("canvas"); gC.width = 420; gC.height = 760; const gT = new THREE.CanvasTexture(gC); gT.colorSpace = THREE.SRGBColorSpace;
const GAUGE = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), new THREE.MeshBasicMaterial({ map: gT, transparent: true, depthTest: false, toneMapped: false })); GAUGE.renderOrder = 12; GAUGE.visible = false; ZONE.add(GAUGE); let gKey = "";
function gaugeDraw(v, lab) { const key = v.toFixed(2) + lab; if (key === gKey) return; gKey = key; const c = gC.getContext("2d"), w = 420, h = 760; c.clearRect(0, 0, w, h);
  c.fillStyle = "rgba(14,10,26,0.92)"; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 40); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 7; c.stroke();
  c.textAlign = "center"; c.font = "62px 'Lilita One'"; c.fillStyle = "#ffe14a"; c.fillText("DOPAMIN", w / 2, 85);
  const x0 = 140, y0 = 130, bh = 480, bw = 140; c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.roundRect(x0, y0, bw, bh, 40); c.fill();
  const fh = Math.max(40, bh * v); const gr = c.createLinearGradient(0, y0 + bh, 0, y0); gr.addColorStop(0, "#ff8a00"); gr.addColorStop(1, "#ffe14a"); c.fillStyle = gr; c.beginPath(); c.roundRect(x0, y0 + bh - fh, bw, fh, 40); c.fill();
  c.font = "54px 'Lilita One', 'Emoji'"; c.fillStyle = "#fff"; c.fillText(lab, w / 2, h - 70); gT.needsUpdate = true; }
// ---------- Tauben-Labor ----------
const LAB = V(400, 0, 0);
{ const fl = mesh(new THREE.PlaneGeometry(30, 30).rotateX(-PI / 2), M("#5a6478", { roughness: 0.6 }), LAB.x, 0, LAB.z); fl.receiveShadow = true; ZONE.add(fl); plain(30, 6, 0.3, M("#3c4a5e", { roughness: 0.8 }), LAB.x, 3, LAB.z - 4);
  const wall = M("#9fd0c8", { roughness: 0.5 }); plain(2.4, 0.1, 1.6, wall, LAB.x, 0.05, LAB.z); plain(2.4, 1.5, 0.08, wall, LAB.x, 0.8, LAB.z - 0.8); plain(0.08, 1.5, 1.6, wall, LAB.x - 1.2, 0.8, LAB.z); plain(0.08, 1.5, 1.6, wall, LAB.x + 1.2, 0.8, LAB.z);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.12, roughness: 0.05 })); gl.position.set(LAB.x, 0.8, LAB.z + 0.8); ZONE.add(gl);
  plain(2.5, 0.08, 1.7, M("#8a94a8", { metalness: 0.5 }), LAB.x, 1.58, LAB.z);
  const desk = M("#6a7a8a"); plain(3.5, 0.9, 1.0, desk, LAB.x - 3.2, 0.45, LAB.z - 2.5); plain(0.9, 0.6, 0.06, M("#1a2030"), LAB.x - 3.2, 1.3, LAB.z - 2.7); }
const KEY = cyl(0.12, 0.12, 0.04, new THREE.MeshStandardMaterial({ color: "#ff3a3a", emissive: "#ff3a3a", emissiveIntensity: 0.6 }), 20); KEY.rotation.z = PI / 2; KEY.position.set(LAB.x + 1.14, 0.62, LAB.z - 0.05); ZONE.add(KEY);
const HOPPER = box(0.3, 0.14, 0.2, M("#4a5060", { metalness: 0.5 })); HOPPER.position.set(LAB.x + 1.04, 0.17, LAB.z + 0.4); HOPPER.rotation.y = PI / 2; ZONE.add(HOPPER);
const GRAINS = Array.from({ length: 24 }, () => { const s = sph(0.022, M("#e8b84a"), 8); s.visible = false; ZONE.add(s); return s; });
function makePigeon() { const g = new THREE.Group(); const grey = clay("#8a92a8", 0.6), dk = clay("#5a6278", 0.6);
  const body = sph(0.22, grey, 20); body.scale.set(0.85, 0.85, 1.25); body.position.y = 0.3; g.add(body); const neck = new THREE.Group(); neck.position.set(0, 0.42, 0.18); g.add(neck);
  const nk = sph(0.1, clay("#6a8a8a", 0.4), 14); nk.scale.set(1, 1.2, 1); nk.position.set(0, 0.04, 0.02); neck.add(nk); const head = sph(0.095, grey, 16); head.position.set(0, 0.14, 0.07); neck.add(head);
  const beak = mesh(new THREE.ConeGeometry(0.025, 0.08, 8), clay("#e8c070", 0.5)); beak.rotation.x = PI / 2; beak.position.set(0, 0.13, 0.18); neck.add(beak);
  for (const s of [-1, 1]) { const e = sph(0.022, M("#ff8a20"), 8); e.position.set(s * 0.06, 0.17, 0.12); neck.add(e); const p = sph(0.011, M("#111"), 6); p.position.set(s * 0.068, 0.17, 0.135); neck.add(p);
    const w = sph(0.16, dk, 14); w.scale.set(0.35, 0.6, 1.1); w.position.set(s * 0.17, 0.32, -0.03); g.add(w); const l = cyl(0.012, 0.012, 0.16, clay("#d86a6a"), 6); l.position.set(s * 0.06, 0.08, 0.02); g.add(l); }
  const tail = sph(0.12, dk, 10); tail.scale.set(0.8, 0.3, 1.4); tail.position.set(0, 0.28, -0.3); g.add(tail); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return { g, neck }; }
const PIG = makePigeon(); PIG.g.position.set(LAB.x + 0.55, 0.1, LAB.z - 0.05); PIG.g.scale.setScalar(1.4); ZONE.add(PIG.g);
const labL = new THREE.PointLight("#fff2dc", 6, 10, 1.4); labL.position.set(LAB.x + 1, 3.2, LAB.z + 2.5); ZONE.add(labL);
// ---------- Schilder ----------
mk("dopa", "DOPAMIN", "#ffe14a", 4.4, 190); mk("kein", "❌ kein Glücksstoff", "#ff6a6a", 5.4, 105); mk("vor", "✅ Vorfreude-Stoff", "#7aff9a", 5.4, 105);
mk("t1", "TRICK 1", "#ffffff", 4, 190); mk("t2", "TRICK 2", "#ff6aa8", 4, 190); mk("t3", "TRICK 3", "#6ad8ff", 4, 190); mk("nie", "Wann kommt der Gewinn?", "#ffffff", 5.4, 100);
mk("taube", "Tauben-Test", "#ffe14a", 4.4, 150); mk("manch", "nur manchmal Futter", "#ffffff", 5.4, 110); mk("beinahe", "BEINAHE-GEWINN", "#ffb02a", 5.4, 125);
mk("nochmal", "NOCHMAL!", "#ffe14a", 4.4, 170); mk("einsatz", "Einsatz: 1 €", "#ffffff", 4.6, 140); mk("gew", "Gewinn: 0,50 €", "#7aff9a", 4.6, 130); mk("minus", "= 50 Cent MINUS", "#ff4a4a", 5, 125);
mk("haus", "Der Automat gewinnt immer", "#ffe14a", 5.6, 100); mk("weg", "Geld weg 💸", "#ff6a6a", 4.6, 140); mk("knapp", "SO KNAPP!", "#ff4a4a", 4.4, 170);
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 711, top: "#2e6ad8", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#2a1a10", hairStyle: "short", scale: 0.4 }, ZONE));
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
// Video 130 „Spielautomat“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU];
const SET = (k) => [5, 6, 7, 11].includes(k) ? "brain" : k === 9 ? "lab" : "cas";
const SC = { cas: CAS, brain: BRN, lab: LAB };
const ENVS = { cas: { bg: "#0a0610", fog: "#0a0610", fd: 0.03, sun: 0.9, sunC: "#ffd0a0", hemi: 0.45, sat: 1.15, warm: 0.08, vig: 0.5, r: 7, bloom: 0.45, thr: 0.85 },
  brain: { bg: "#0a0818", fog: "#0a0818", fd: 0.03, sun: 0.9, sunC: "#c8b8ff", hemi: 0.45, sat: 1.15, warm: 0.0, vig: 0.5, r: 7, bloom: 0.5, thr: 0.8 },
  lab: { bg: "#26303e", fog: "#26303e", fd: 0.03, sun: 1.3, sunC: "#fff2dc", hemi: 0.5, sat: 1.08, warm: 0.0, vig: 0.35, r: 6, bloom: 0.2, thr: 0.95 } };
const FLASH = [[T.stopp3, "#ff4a4a", 0.3], [T.kirsche10, "#ff4a4a", 0.3], [T.fuenfzig, "#ffe14a", 0.4], [T.feiert, "#ffffff", 0.4], [T.dopamin, "#ffe14a", 0.3]];
const DUP = V(0.5, 0, 1.15);          // Spieler vor dem Hebel
// Walzen-Plan: Start, Stoppzeiten, Ergebnis (Symbolindex: 0=7, 1=🍒, 2=🔔, 3=🍋, 4=💎, 5=BAR, 6=🍉, 7=⭐)
const SPINS = [{ t0: 0.55, ts: [T.stopp1 + 0.05, T.stopp2 + 0.05, T.stopp3 + 0.05], r: [0, 0, 1] },
  { t0: T.s8 + 0.45, ts: [T.s9 - 1.3, T.s9 - 1.0, T.s9 - 0.7], r: [3, 5, 6] },
  { t0: T.s10 + 0.2, ts: [T.sieben1 + 0.05, T.sieben2 + 0.05, T.kirsche10 + 0.05], r: [0, 0, 1] },
  { t0: T.s12 + 0.3, ts: [T.fuenfzig - 0.9, T.fuenfzig - 0.6, T.fuenfzig - 0.3], r: [1, 1, 3] },
  { t0: T.s14 + 0.2, ts: [T.s15 - 1.0, T.s15 - 0.8, T.s15 - 0.6], r: [2, 7, 4] },
  { t0: T.s17 + 1.6, ts: [T.ende + 5, T.ende + 5.2, T.ende + 5.4], r: [0, 0, 0] }];
const PULLS = SPINS.map((q) => q.t0 - 0.35);
function reels(Sl, t, plan, rest = [6, 3, 2]) { let q = null; for (const p of plan) if (t >= p.t0) q = p;
  Sl.reels.forEach((R, i) => { if (!q) { R.rotation.x = symA(rest[i]); return; } const end = symA(q.r[i]) + 2 * PI * 40, sp = 5 + i * 1.5, ts = q.ts[i];
    const u = clamp((t - q.t0) / (ts - q.t0)), k = 1 - Math.pow(1 - u, 2.4); R.rotation.x = u < 1 ? end - 2 * PI * sp * (1 - k) : end + 0.1 * Math.sin((t - ts) * 24) * Math.exp(-(t - ts) * 8); }); }
const leverU = (t) => { let v = 0; for (const p of PULLS) { const u = (t - p) / 0.5; if (u > 0 && u < 1) v = Math.max(v, Math.sin(u * PI)); } return v; };
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); const k = segAt(t), set = SET(k);
  if (set === "cas" && ![1, 10].includes(k)) { const d = at(DU, DUP.x, 0, DUP.z, PI); d.expr = "neutral"; const lv = leverU(t); d.arms[0].rotation.set(-2.0 + 1.0 * lv, 0, 0.15); d.arms[1].rotation.set(-0.2, 0, -0.15);
    if (k === 0) { d.expr = t > T.drei0 ? "laugh" : "squint"; if (t > 0.9) d.arms[1].rotation.set(-1.4, 0, -0.5); d.neck.rotation.set(-0.05, 0, 0); }
    if (k === 2) { const u = smooth(T.s2, T.s2 + 0.4, t); d.expr = "shock"; d.arms.forEach((a, i) => a.rotation.set(-2.9 * u, 0, (i ? -1 : 1) * 0.55 * u)); d.neck.rotation.set(0.25 * u, 0, 0); d.root.rotation.y = PI - 0.6 * u; }
    if (k === 3 || k === 4) { d.expr = k === 4 ? "squint" : "fear"; d.root.rotation.y = PI - 0.3; }
    if (k === 8) { d.expr = "squint"; d.arms[1].rotation.set(-1.4, 0, -0.5); }
    if (k === 12) { d.expr = t > T.fuenfzig ? "laugh" : "squint"; }
    if (k === 13) { d.expr = "laugh"; d.root.rotation.y = 0.5; const j = Math.max(0, Math.sin((t - T.s13) * 7)); if (t < T.feiert + 1.2) { d.root.position.y = j * 0.18; d.arms.forEach((a, i) => a.rotation.set(-2.8, 0, (i ? -1 : 1) * (0.3 + 0.2 * j))); } }
    if (k === 14) { d.expr = "squint"; const u = ((t - T.s14) * 1.6) % 1; d.arms[1].rotation.set(-1.2 - 0.4 * Math.sin(u * PI), 0, -0.3); }
    if (k === 15) { const u = smooth(T.s15, T.s15 + 0.5, t); d.root.rotation.y = lerp(PI, 0.4, u); d.expr = t > T.weg ? "fear" : "shock"; d.arms.forEach((a, i) => a.rotation.set(-0.9 * u, 0, (i ? -1 : 1) * 0.7 * u)); d.neck.rotation.set(0.15 * u, 0, 0); }
    if (k === 16) { d.root.rotation.y = 0.35; d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.9)); d.neck.rotation.set(0, 0, Math.sin(t * 2) * 0.1); }
    if (k === 17) { const turn = smooth(T.s17 + 0.9, T.s17 + 1.2, t); d.root.rotation.y = lerp(0.3, PI, turn); d.expr = "smile"; if (turn < 0.5) POSE.wave(d, t); } }
  ALL.forEach((c) => { c.blob.visible = c.root.visible; c.blob.position.set(c.root.position.x, 0.006, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
// Dopamin-Pegel 0…1
const dopa = (t, k) => k === 5 ? 0.3 + 0.5 * smooth(T.dopamin, T.dopamin + 0.6, t) : k === 6 ? 0.55 + 0.2 * smooth(T.vorfreude, T.vorfreude + 0.5, t) : k === 7 ? (t < T.davor ? 0.45 : 1.0) : k === 11 ? 0.4 + 0.55 * smooth(T.gewinn11 - 0.2, T.gewinn11 + 0.3, t) : 0;
function fx(t) {
  const k = segAt(t), set = SET(k);
  casL.intensity = set === "cas" ? 16 : 0; brL.intensity = set === "brain" ? 12 : 0; labL.intensity = set === "lab" ? 6 : 0; SLOT.lamp.intensity = set === "cas" ? 1.2 + (k === 13 ? 4 * Math.abs(Math.sin(t * 10)) : 0) : 0; SLOT2.lamp.intensity = set === "brain" ? 2 : 0;
  BGSLOTS.forEach((s) => (s.lamp.intensity = 0));
  // Walzen + Hebel
  reels(SLOT, t, SPINS); SLOT.lev.rotation.x = 1.1 * leverU(t);
  if (k === 7) reels(SLOT2, t, [{ t0: T.s7 + 0.2, ts: [T.davor - 0.8, T.davor - 0.6, T.davor - 0.4], r: [0, 3, 0] }, { t0: T.davor, ts: [T.s8 + 3, T.s8 + 3.2, T.s8 + 3.4], r: [0, 0, 0] }]);
  // Lichter: Lauflicht, im Jubel wild
  const party = (k === 12 && t > T.fuenfzig) || k === 13; SLOT.bulbs.forEach((b, i) => b.material.color.set(party ? NEONC[(Math.floor(t * 14) + i) % 8] : (Math.floor(t * 6) + i) % 3 ? "#fff2b0" : "#ff6a3a"));
  // Display
  const cr = k < 8 ? "20,00 €" : k < 10 ? "19,00 €" : k < 12 ? "18,00 €" : "17,00 €";
  if (k === 12 && t > T.fuenfzig - 0.2) screenDraw(SLOT, "GEWINN", "0,50 €", "#ffe14a"); else if (k === 12 && t > T.euro - 0.1) screenDraw(SLOT, "EINSATZ", "1,00 €", "#ffffff");
  else if (k === 13) screenDraw(SLOT, "GEWINN!", "0,50 €", Math.floor(t * 6) % 2 ? "#ffe14a" : "#ff6aa8");
  else if (k === 14) { const v = lerp(17.5, 0, smooth(T.s14 + 0.3, T.s15 - 0.2, t)); screenDraw(SLOT, "GUTHABEN", v.toFixed(2).replace(".", ",") + " €", v < 3 ? "#ff6a6a" : "#39ff88"); }
  else if (k >= 15) screenDraw(SLOT, "GUTHABEN", "0,00 €", "#ff6a6a"); else screenDraw(SLOT, "GUTHABEN", cr);
  // Münzen: Jubel (aus dem Automaten) bzw. Einwurf (vom Spieler in den Automaten)
  COINS.forEach((c, i) => { c.visible = false; if (set !== "cas") return;
    if (k === 13 && t > T.feiert - 0.3) { const u = (t - T.feiert + 0.3 - i * 0.04); if (u > 0 && u < 1.4) { c.visible = true; const a = i * 2.4; c.position.set(Math.sin(a) * 0.4 * u, 0.75 + 2.6 * u - 4 * u * u, 0.6 + Math.abs(Math.cos(a)) * 0.6 * u); c.rotation.set(t * 9 + i, t * 5, 0); } }
    if (k === 14 && i < 12) { const u = ((t - T.s14) * 1.6 + i / 12) % 1; if (t - T.s14 > i / 19) { c.visible = true; const A = V(DUP.x - 0.15, 1.05, DUP.z - 0.3), B = V(0.3, 0.74, 0.5); c.position.lerpVectors(A, B, u); c.position.y += Math.sin(u * PI) * 0.25; c.rotation.set(t * 8, i, 0); c.scale.setScalar(1 - 0.5 * u); } } });
  CONF.forEach((c, i) => { c.visible = false; if (set === "cas" && ((k === 12 && t > T.fuenfzig) || k === 13)) { const t0 = k === 12 ? T.fuenfzig : T.s13; const u = ((t - t0) * 0.35 + (i * 0.618) % 1) % 1; c.visible = true; c.position.set(Math.sin(i * 3.7) * 1.6, 2.8 - u * 2.8, 0.6 + Math.cos(i * 2.1) * 1.0); c.rotation.set(t * 4 + i, t * 3 + i * 0.5, 0); } });
  // Gehirn: Dopamin-Teilchen + Leuchten
  const L = dopa(t, k); BR.mat.emissive.set("#ffb020"); BR.mat.emissiveIntensity = set === "brain" ? 0.35 * L : 0;
  DOPA.forEach((s, i) => { const u = (t * (0.25 + 0.5 * L) + i / DOPA.length) % 1, a = i * 2.39 + t * 0.3, e = Math.sin(i * 1.7) * 1.2; s.position.set(BRN.x + Math.cos(a) * Math.cos(e) * (0.6 + u * 2.4), 2.3 + Math.sin(e) * (0.5 + u * 1.6), BRN.z + Math.sin(a) * Math.cos(e) * (0.6 + u * 2.4)); s.material.opacity = set === "brain" && i < DOPA.length * L ? 0.9 * Math.sin(u * PI) : 0; s.scale.setScalar(0.1 + 0.15 * L); });
  GAUGE.visible = false; if (k === 7) { const v = t < T.gewinnen7 - 0.1 ? 0.25 : t < T.davor ? 0.45 : 0.95; gaugeDraw(lerp(0.25, v, smooth(Math.max(T.gewinnen7 - 0.1, t - 0.4), t, t)), t < T.davor ? (t > T.gewinnen7 - 0.1 ? "🏆 Gewinn" : "") : "🎰 kurz davor"); camSign(GAUGE, 0.52, 0.22, 0.34, (t - T.s7) / 0.3); }
  // Taube pickt: erst ruhig, ab „manchmal“ wie verrückt; Futter nur manchmal
  if (set === "lab") { const Tm = T.manchmal, phm = (Tm - T.s9) * 1.4, ph = (Math.min(t, Tm) - T.s9) * 1.4 + Math.max(0, t - Tm) * 4.2; const u = ((ph % 1) + 1) % 1;
    PIG.neck.rotation.x = 0.9 * Math.max(0, Math.sin(u * PI * 2)) ** 2; PIG.g.rotation.y = PI / 2 + Math.sin(t * 1.3) * 0.08; KEY.material.emissiveIntensity = u > 0.15 && u < 0.35 ? 1.6 : 0.5;
    const tn = (n) => n < phm ? T.s9 + n / 1.4 : Tm + (n - phm) / 4.2; const won = [2, 9, 15, 23].map(tn);
    GRAINS.forEach((g, i) => { const w = won[Math.floor(i / 6)]; g.visible = t > w; if (!g.visible) return; const u2 = clamp((t - w) / 0.5); g.position.set(LAB.x + 0.92 - 0.12 * u2 + Math.cos(i * 1.3) * 0.1 * u2, 0.2 + 0.15 * Math.sin(u2 * PI) - 0.07 * u2, LAB.z + 0.4 + Math.sin(i * 2.1) * 0.2 * u2); }); }
  else GRAINS.forEach((g) => (g.visible = false));
  PIG.g.visible = set === "lab";
}
// =====================================================================
// Shots
// =====================================================================
const REEL = () => LK(0, 1.3, 0.45);
// 0) Hook: Spieler zieht am Hebel
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(3.0, 1.5, 2.5), LK(2.6, 1.4, 2.0)], [LK(0.4, 1.0, 0.9)], ease.out, 54, 50));
// 1) POV Walzen: Stopp, Stopp, Stopp
shot(T.s1, T.s2, (lt, t, d) => { camSpline(lt, d, [LK(0, 1.36, 2.1), LK(0, 1.33, 1.8)], [REEL()], ease.sine, 46, 44); for (const s of [T.stopp1, T.stopp2, T.stopp3]) if (IN(s + 0.05, s + 0.3, t)) shakeCam(t, 0.006); });
// 2) Reaktion
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [LK(2.4, 1.5, 3.3), LK(2.0, 1.4, 2.9)], [LK(0.4, 1.0, 0.9)], ease.io, 52, 50); sg("knapp", t, T.knapp, 0.66, 0.5); });
// 3) Rauszoomen: Frage
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [LK(1.4, 1.5, 3.0), LK(0.8, 3.2, 6.5), LK(0, 4.4, 9.0)], [LK(0.3, 1.1, 0.6), LK(0, 1.0, -0.5)], ease.io, 50, 56));
// 4) Teaser: Orbit von unten
shot(T.s4, T.s5, (lt, t, d) => orbit(lt, d, LK(0.25, 1.1, 0.5), 0.9, -0.5, 4.4, 4.0, 0.06, 52));
// 5–7) Gehirn
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(BRN.x + 0.6, 2.8, 7.0), LK(BRN.x + 0.2, 2.5, 5.0)], [LK(BRN.x, 2.2, 0)], ease.out, 52, 50); sg("dopa", t, T.dopamin, 0.66, 0.55); });
shot(T.s6, T.s7, (lt, t, d) => { orbit(lt, d, LK(BRN.x, 2.2, 0), -0.5, 0.4, 5.4, 5.0, 0.1, 50); sg("kein", t, T.kein6, 0.66, 0.7); if (t > T.vorfreude) { SIGNS.kein.visible = false; sg("vor", t, T.vorfreude, 0.66, 0.7); } });
shot(T.s7, T.s8, (lt, t, d) => camSpline(lt, d, [LK(BRN.x + 0.2, 2.4, 7.2), LK(BRN.x + 0.6, 2.1, 6.2)], [LK(BRN.x + 0.7, 1.6, 0.2)], ease.io, 54, 52));
// 8) Trick 1
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(-1.9, 1.4, 2.0), LK(-1.5, 1.3, 1.7)], [LK(0.4, 0.95, 0.9)], ease.io, 52, 50); sg("t1", t, T.trick1, 0.68, 0.45); if (t > T.nie) { SIGNS.t1.visible = false; sg("nie", t, T.nie, 0.66, 0.75); } });
// 9) Tauben
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [LK(LAB.x + 0.2, 1.05, LAB.z + 2.4), LK(LAB.x + 0.5, 0.9, LAB.z + 2.0)], [LK(LAB.x + 0.7, 0.5, LAB.z)], ease.io, 50, 48); sg("taube", t, T.tauben, 0.66, 0.5); if (t > T.manchmal) { SIGNS.taube.visible = false; sg("manch", t, T.manchmal, 0.66, 0.72); } });
// 10) POV Beinahe-Gewinn
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(-0.1, 1.38, 2.2), LK(0, 1.33, 1.8)], [REEL()], ease.sine, 46, 44); sg("t2", t, T.trick2, 0.68, 0.45); if (t > T.beinahe) { SIGNS.t2.visible = false; sg("beinahe", t, T.beinahe, 0.68, 0.7); } for (const s of [T.sieben1, T.sieben2, T.kirsche10]) if (IN(s + 0.05, s + 0.3, t)) shakeCam(t, 0.006); });
// 11) Gehirn reagiert
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, LK(BRN.x, 2.2, 0), 0.5, -0.3, 5.0, 4.6, 0.25, 50); sg("nochmal", t, T.nochmal, 0.66, 0.5); });
// 12–13) Lichter + Jubel
shot(T.s12, T.s13, (lt, t, d) => { camSpline(lt, d, [LK(2.9, 1.5, 2.1), LK(2.5, 1.4, 1.8)], [LK(0.4, 1.0, 0.8)], ease.io, 52, 50); sg("t3", t, T.trick3, 0.68, 0.45); if (t > T.euro) { SIGNS.t3.visible = false; sg("einsatz", t, T.euro, 0.68, 0.55); } if (t > T.fuenfzig) { SIGNS.einsatz.visible = false; sg("gew", t, T.fuenfzig, 0.68, 0.6); } });
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(0.25, 1.1, 0.6), -0.6, 0.5, 4.6, 4.2, 0.15, 54); sg("minus", t, T.verloren, 0.68, 0.65); if (t > T.feiert) SIGNS.minus.visible = false; });
// 14) Auf Dauer gewinnt der Automat
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [LK(2.6, 3.2, 3.8), LK(1.9, 2.8, 3.2)], [LK(0.25, 0.9, 0.6)], ease.io, 52, 50); sg("haus", t, T.gewinnt14, 0.68, 0.75); });
// 15) Geld weg
shot(T.s15, T.s16, (lt, t, d) => { camSpline(lt, d, [LK(-1.4, 1.4, 3.4), LK(-1.0, 1.3, 3.0)], [LK(0.3, 1.0, 0.9)], ease.io, 52, 50); sg("weg", t, T.weg, 0.68, 0.5); });
// 16–17) Kommentare + Outro (endet wie der Anfang)
shot(T.s16, T.s17, (lt, t, d) => camSpline(lt, d, [LK(0.9, 1.4, 3.8), LK(0.7, 1.3, 3.2)], [LK(0.4, 1.0, 1.0)], ease.sine, 50, 48));
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(0.8, 1.35, 3.1), LK(2.0, 1.45, 2.8), LK(3.0, 1.5, 2.5)], [LK(0.4, 1.0, 1.0), LK(0.4, 1.0, 0.9)], ease.io, 48, 54));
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
