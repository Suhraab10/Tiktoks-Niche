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
// ZONE (Video 134 „Fortnite-Rang“): Stadt x 0 (Rang-Viertel entlang der Straße) · Schule x -40 · Spielinsel x 400
// =====================================================================
// ---------- Rang-Abzeichen (aus der Rang-Übersicht des Creators ausgeschnitten) ----------
const RANKS = ["bronze", "silber", "gold", "platin", "diamant", "elite", "champion", "unreal"];
const RIMG = await Promise.all(RANKS.map((n) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL(`./ranks/${n}.png`, import.meta.url).href; })));
const rTex = (img, grey) => canvasTex(256, 256, (c, w, h) => { if (!img) return; if (grey) c.filter = "grayscale(1) brightness(0.8)"; const s = Math.min(w / img.width, h / img.height); c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); });
const RTEX = RIMG.map((i) => rTex(i, false)), RGREY = RIMG.map((i) => rTex(i, true));
const badge = (r, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: RTEX[r], transparent: true, depthWrite: false })); s.scale.setScalar(size); s.userData.r = r; ZONE.add(s); return s; };
const BADGES = [];   // alle Abzeichen der Stadt (werden beim Rang-Reset grau)
// großes Abzeichen für Rang-Aufstiege (Kamera-Schild)
const BIGB = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: RTEX[0], transparent: true, depthTest: false, toneMapped: false })); BIGB.renderOrder = 11; BIGB.visible = false; ZONE.add(BIGB);

// ---------- Stadt ----------
const CITY = V(0, 0, 0);
const LOTX = (i) => -4 + i * 10;            // Grundstück i (0 = Bronze … 7 = Unreal)
{ const g = mesh(new THREE.PlaneGeometry(260, 120).rotateX(-PI / 2), M("#6aa84f", { roughness: 0.95 }), 20, -0.01, -10); g.receiveShadow = true; ZONE.add(g);
  const road = mesh(new THREE.PlaneGeometry(260, 6).rotateX(-PI / 2), M("#3a3d44", { roughness: 0.85 }), 20, 0.01, 4.2); road.receiveShadow = true; ZONE.add(road);
  for (let i = 0; i < 40; i++) plain(2.2, 0.02, 0.25, M("#f4f2ee"), -60 + i * 6.5, 0.02, 4.2);
  const walk = mesh(new THREE.PlaneGeometry(260, 2.4).rotateX(-PI / 2), M("#c8c0b0", { roughness: 0.9 }), 20, 0.015, 0.4); walk.receiveShadow = true; ZONE.add(walk);
  // Hügel + Skyline hinten
  for (let i = 0; i < 9; i++) { const h = sph(18 + (i % 3) * 6, M("#5a9a48", { roughness: 1 }), 16); h.scale.y = 0.35; h.position.set(-60 + i * 22, -2, -60 - (i % 2) * 12); ZONE.add(h); } }
// Wellblech-Textur
const tinTex = canvasTex(256, 256, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#7a6a5a"); g.addColorStop(0.5, "#b8a890"); g.addColorStop(1, "#6a5a4a"); c.fillStyle = g; c.fillRect(x, 0, 16, h); }
  const r = mulberry32(4); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${140 + r() * 60},${70 + r() * 30},30,${0.25 + r() * 0.3})`; c.beginPath(); c.arc(r() * w, r() * h, 4 + r() * 18, 0, 7); c.fill(); } });
const TIN = new THREE.MeshStandardMaterial({ map: tinTex, roughness: 0.6, metalness: 0.4 });
const winM = new THREE.MeshStandardMaterial({ color: "#9ad0ff", roughness: 0.1, metalness: 0.5, emissive: "#2a5a8a", emissiveIntensity: 0.3 });
function windowRow(g, w, y, z, n, s = 0.9) { for (let i = 0; i < n; i++) plain(s, s * 1.1, 0.06, winM, -w / 2 + (i + 0.5) * w / n, y, z, g); }
// Gebäude je Rang (Ursprung = Mitte der Vorderkante, Front zeigt nach +z)
const BUILD = {
  0: (g) => { plain(3.2, 2.2, 2.8, TIN, 0, 1.1, -1.4, g); const rf = plain(3.6, 0.08, 3.3, TIN, 0, 2.35, -1.4, g); rf.rotation.x = 0.12; plain(0.9, 1.6, 0.06, M("#4a3a2a"), -0.6, 0.8, 0.02, g); plain(0.7, 0.5, 0.06, M("#2a2a30"), 0.8, 1.4, 0.02, g); return 2.5; },
  1: (g) => { plain(3.4, 2.6, 3.2, M("#a8adb8"), 0, 1.3, -1.6, g); plain(3.7, 0.25, 3.5, M("#6a6e78"), 0, 2.7, -1.6, g); plain(0.9, 1.8, 0.06, M("#5a4030"), -0.8, 0.9, 0.02, g); windowRow(g, 1.4, 1.5, 0.03, 1, 1.0); return 3; },
  2: (g) => { plain(5, 6, 4, M("#f2c94c"), 0, 3, -2, g); for (const y of [2.2, 4.4]) { plain(4.2, 0.12, 0.9, M("#ffffff"), 0, y - 0.7, 0.45, g); windowRow(g, 4, y, 0.03, 3); } plain(1, 1.8, 0.06, M("#6a4a2a"), 0, 0.9, 0.02, g); return 6.3; },
  3: (g) => { plain(5, 4.6, 4, M("#7fd8c8"), 0, 2.3, -2, g); const rf = box(5.4, 1.6, 4.4, M("#3a6a8a")); rf.position.set(0, 5.4, -2); rf.scale.set(1, 1, 1); g.add(rf); windowRow(g, 4, 1.6, 0.03, 3); windowRow(g, 4, 3.5, 0.03, 3);
    const sc = new THREE.Group(); plain(0.12, 1.1, 0.12, M("#222"), 0, 0.6, 0, sc); plain(0.9, 0.08, 0.2, M("#222"), 0.3, 0.1, 0, sc); for (const x of [-0.1, 0.7]) { const w = cyl(0.12, 0.12, 0.06, M("#111"), 12); w.rotation.x = PI / 2; w.position.set(x, 0.12, 0); sc.add(w); } sc.position.set(2.6, 0, 1.2); g.add(sc); g.userData.scooter = sc; return 6.4; },
  4: (g) => { ["#e8a0a0", "#a0c8e8", "#e8e0a0"].forEach((c, i) => { plain(2.6, 5, 4, M(c), -2.7 + i * 2.7, 2.5, -2, g); const r = box(2.7, 0.2, 4.3, M("#8a3a2a")); r.position.set(-2.7 + i * 2.7, 5.1, -2); g.add(r); windowRow(g, 2, 1.6, 0.03, 2, 0.8); plain(0.8, 1.6, 0.06, M("#5a3a2a"), -2.7 + i * 2.7, 0.8, 0.03, g); });
    for (let i = 0; i < 9; i++) { const h = sph(0.4, M("#3a8a3a"), 10); h.position.set(-3.8 + i * 0.95, 0.35, 1.0); g.add(h); } return 5.4; },
  5: (g) => { plain(8, 3.6, 5, M("#f6f4ef"), 0, 1.8, -2.5, g); plain(5, 3, 4, M("#f6f4ef"), 1.2, 5.1, -2.8, g); plain(8.4, 0.2, 5.4, M("#3a3a40"), 0, 3.7, -2.5, g); windowRow(g, 7, 1.8, 0.03, 4, 1.3); windowRow(g, 4.4, 5.1, -0.77, 3, 1.1);
    const pool = mesh(new THREE.PlaneGeometry(5, 2.2).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: "#3ab8f0", roughness: 0.05, metalness: 0.2, emissive: "#0a4a7a", emissiveIntensity: 0.4 }), 0, 0.06, 1.6); g.add(pool); plain(5.4, 0.1, 2.6, M("#e8e0d0"), 0, 0.03, 1.6, g); return 6.8; },
  6: (g) => { plain(9, 4, 5.5, M("#2a2a32"), 0, 2, -2.7, g); plain(6, 3.4, 4.5, M("#f4f2ee"), -1, 5.7, -3, g); windowRow(g, 8, 2, 0.03, 4, 1.5); windowRow(g, 5, 5.7, -0.72, 3, 1.3);
    const pool = mesh(new THREE.PlaneGeometry(4.2, 2).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: "#3ab8f0", roughness: 0.05, emissive: "#0a4a7a", emissiveIntensity: 0.4 }), -2.2, 0.06, 1.6); g.add(pool);
    const car = new THREE.Group(); const red = M("#e3262b", { metalness: 0.5, roughness: 0.25 }); const b = box(2.6, 0.5, 1.2, red, 0.15); b.position.y = 0.45; car.add(b); const cab = box(1.3, 0.4, 1.0, M("#222", { metalness: 0.4 }), 0.12); cab.position.set(-0.1, 0.85, 0); car.add(cab);
    for (const [x, z] of [[-0.85, 0.6], [0.85, 0.6], [-0.85, -0.6], [0.85, -0.6]]) { const w = cyl(0.26, 0.26, 0.2, M("#111"), 14); w.rotation.x = PI / 2; w.position.set(x, 0.26, z); car.add(w); } car.position.set(2.6, 0, 1.6); g.add(car); return 7.6; },
  7: (g) => { const tw = box(7, 24, 7, new THREE.MeshStandardMaterial({ color: "#7ab0e0", roughness: 0.08, metalness: 0.7, emissive: "#1a3a6a", emissiveIntensity: 0.3 })); tw.position.set(0, 12, -3.5); tw.castShadow = true; g.add(tw);
    for (let y = 2; y < 24; y += 2) plain(7.1, 0.12, 7.1, M("#e8e8ec", { metalness: 0.6 }), 0, y, -3.5, g);
    const ph = box(5.2, 3, 5.2, new THREE.MeshStandardMaterial({ color: "#ffd86a", roughness: 0.1, metalness: 0.6, emissive: "#a87a10", emissiveIntensity: 0.6 })); ph.position.set(0, 25.5, -3.5); g.add(ph);
    plain(2.2, 2.6, 0.06, M("#1a1a20", { metalness: 0.6 }), 0, 1.3, 0.03, g); plain(2.6, 0.3, 0.3, M("#f2c418", { metalness: 0.8, roughness: 0.25 }), 0, 2.75, 0.1, g);
    const carpet = mesh(new THREE.PlaneGeometry(1.6, 4.2).rotateX(-PI / 2), M("#c8102e", { roughness: 0.8 }), 0, 0.03, 2.1); carpet.receiveShadow = true; g.add(carpet);
    for (const x of [-1.1, 1.1]) for (const z of [0.6, 3.6]) { const p = cyl(0.05, 0.05, 0.9, M("#f2c418", { metalness: 0.8 }), 8); p.position.set(x, 0.45, z); g.add(p); }
    return 27.5; } };
// Privatjet neben dem Turm
const JET = new THREE.Group(); { const wh = M("#f4f4f8", { roughness: 0.3, metalness: 0.3 }); const f = cyl(0.9, 0.7, 9, wh, 18); f.rotation.z = PI / 2; f.position.y = 1.6; JET.add(f); const n = sph(0.9, wh, 16); n.scale.set(1.6, 1, 1); n.position.set(4.5, 1.6, 0); JET.add(n);
  const wg = box(2.6, 0.12, 9, wh); wg.position.set(-0.4, 1.3, 0); JET.add(wg); const tl = box(1.8, 2, 0.12, M("#f2c418", { metalness: 0.7 })); tl.position.set(-4.0, 2.8, 0); JET.add(tl); for (let i = 0; i < 5; i++) plain(0.35, 0.3, 0.05, winM, 2.6 - i * 0.9, 1.9, 0.86, JET);
  JET.position.set(LOTX(7) + 9, 0, -6); JET.rotation.y = -0.4; JET.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(JET); }
// Grundstücke 1–7 (0 = deine Hütte, eigene Varianten)
const LOTH = []; for (let i = 1; i < 8; i++) { const g = new THREE.Group(); g.position.set(LOTX(i), 0, -2); ZONE.add(g); LOTH[i] = BUILD[i](g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); if (i === 3) var SCOOTER = g.userData.scooter;
  const pole = cyl(0.06, 0.06, 1.8, M("#d0d4da", { metalness: 0.6 }), 8); pole.position.set(LOTX(i) + (i === 7 ? 4.6 : 3.4), 0.9, -0.2); ZONE.add(pole); const b = badge(i, 1.7); b.position.set(LOTX(i) + (i === 7 ? 4.6 : 3.4), 2.6, -0.2); BADGES.push(b); }
// Bronze-Nachbarhütten (Slum)
for (const [x, z, ry] of [[-13, -3.5, 0.2], [-20, -2.2, -0.15], [-27, -3.2, 0.1]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; BUILD[0](g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ZONE.add(g); }
const BUCKET = new THREE.Group(); { const b = cyl(0.25, 0.2, 0.35, M("#8a8a90", { metalness: 0.6 }), 14); BUCKET.add(b); const r = cyl(0.008, 0.008, 1.0, M("#444"), 4); r.position.y = 0.6; BUCKET.add(r); BUCKET.position.set(-13 + 2.0, 2.4, -1.2); ZONE.add(BUCKET); }
const DROPS = Array.from({ length: 16 }, () => { const d = sph(0.035, new THREE.MeshStandardMaterial({ color: "#9ad8ff", roughness: 0.05, transparent: true, opacity: 0.8 }), 6); d.visible = false; ZONE.add(d); return d; });
const bp = cyl(0.06, 0.06, 1.8, M("#d0d4da", { metalness: 0.6 }), 8); bp.position.set(-13 + 3.2, 0.9, -0.6); ZONE.add(bp); { const b = badge(0, 1.7); b.position.set(-13 + 3.2, 2.6, -0.6); BADGES.push(b); }
// Deine Hütte: Varianten Bronze → Dach → Reihenhaus → Villa → Penthouse
const HOMEX = LOTX(0); const HOMES = [0, 1, 4, 6, 7].map((r, i) => { const g = new THREE.Group(); g.position.set(HOMEX, 0, -2); BUILD[r](g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.visible = i === 0; ZONE.add(g); return g; });
HOMES[1].children.forEach((o) => { if (o.material === TIN) o.material = M("#b88a5a", { roughness: 0.7 }); }); { const rf = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.4, 4), M("#a83a2a")); rf.rotation.y = PI / 4; rf.position.set(0, 3.5, -1.6); HOMES[1].add(rf); }
// Schule mit Plakat
const SCHOOL = V(-40, 0, 0);
{ const g = new THREE.Group(); g.position.set(SCHOOL.x, 0, -3); ZONE.add(g); plain(16, 7, 6, M("#e8d8b8"), 0, 3.5, -3, g); plain(16.6, 0.4, 6.6, M("#8a4a3a"), 0, 7.2, -3, g); windowRow(g, 14, 2, 0.03, 6, 1.2); windowRow(g, 14, 5, 0.03, 6, 1.2);
  const s = signMesh("SCHULE", 4, 0.9, "#2e6ad8", "#ffffff", 150); s.position.set(0, 6.4, 0.06); g.add(s); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
const POSTER = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(440, 600, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a1a8a"); g.addColorStop(1, "#8a3ad8"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.textAlign = "center"; c.fillStyle = "#ffe14a"; c.font = "62px 'Lilita One'"; c.fillText("FORTNITE", w / 2, 92); c.fillText("SCHULTURNIER", w / 2, 160); c.font = "110px 'Emoji'"; c.fillText("🏆", w / 2, 290);
  if (RIMG[7]) c.drawImage(RIMG[7], w / 2 - 80, 320, 160, 160); c.fillStyle = "#ffffff"; c.font = "44px 'Lilita One'"; c.fillText("Gewinner: 1 Tag", w / 2, 530); c.fillStyle = "#c8a8ff"; c.fillText("UNREAL", w / 2, 580); }) }));
POSTER.position.set(SCHOOL.x - 3, 1.9, -2.86); ZONE.add(POSTER);

// ---------- Spielinsel (Turnier) ----------
const GAME = V(400, 0, 0);
{ const g = mesh(new THREE.PlaneGeometry(200, 200, 60, 60).rotateX(-PI / 2), M("#7ac84a", { roughness: 0.9 }), GAME.x, 0, GAME.z); const p = g.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, d > 22 ? Math.sin(x * 0.08) * Math.cos(z * 0.07) * 3 * clamp((d - 22) / 20) : 0); } g.geometry.computeVertexNormals(); g.receiveShadow = true; ZONE.add(g);
  const r = mulberry32(12); for (let i = 0; i < 26; i++) { const a = r() * 2 * PI, d = 16 + r() * 30, x = GAME.x + Math.cos(a) * d, z = GAME.z + Math.sin(a) * d - 6; const t = cyl(0.25, 0.35, 2, M("#6a4a2a"), 8); t.position.set(x, 1, z); ZONE.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.6, 10), M("#2f8a3a")); c.position.set(x, 3.6, z); c.castShadow = true; ZONE.add(c); }
  for (let i = 0; i < 10; i++) { const s = sph(0.6 + r() * 0.8, M("#9a9aa2", { flatShading: true }), 6); s.position.set(GAME.x - 14 + r() * 28, 0.2, GAME.z - 18 + r() * 8); ZONE.add(s); } }
// Sturm: lila Wand, die sich zusammenzieht
const STORM = mesh(new THREE.CylinderGeometry(1, 1, 80, 64, 1, true), new THREE.MeshBasicMaterial({ color: "#9a3aff", transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, fog: false }), GAME.x, 20, GAME.z); ZONE.add(STORM);
// Bauteile (Holz)
const plankTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c8924a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 42) { c.fillStyle = "#8a5a2a"; c.fillRect(0, y, w, 5); } c.strokeStyle = "#6a4020"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
const WOOD = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.75 });
const piece = (w, h, d) => { const m = box(w, h, d, WOOD); m.castShadow = m.receiveShadow = true; m.visible = false; ZONE.add(m); return m; };
// DU-Bauten: [0] Wand, [1–2] Fensterwand (Rahmen links/rechts), [3..6] Treppen-Rampen, [7..8] Doppelrampe
const DUW = [piece(2.4, 2.4, 0.15), piece(0.7, 2.4, 0.15), piece(0.7, 2.4, 0.15), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4)];
const DUW2 = [piece(1.0, 0.5, 0.15), piece(1.0, 0.5, 0.15)];   // Fenster: oben/unten
const ENW = Array.from({ length: 8 }, () => piece(2.4, 2.4, 0.15));   // Gegner baut einen Turm
const TRACER = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: "#fff2a0", toneMapped: false }), 0, 0, 0); TRACER.visible = false; ZONE.add(TRACER);
const MUZZ = glow("#ffd060", 1.4, 1); MUZZ.visible = false; ZONE.add(MUZZ);
const gun = () => { const g = new THREE.Group(); plain(0.16, 0.2, 1.0, M("#3a3a42", { metalness: 0.6 }), 0, 0, 0.3, g); plain(0.14, 0.32, 0.22, M("#8a5a2a"), 0, -0.18, -0.12, g); return g; };
const GUN = gun(), EGUN = gun();
// Konfetti beim Sieg
const CONF = Array.from({ length: 60 }, (_, i) => { const m = plain(0.12, 0.02, 0.18, M(["#ffe14a", "#ff4a8a", "#4ad8ff", "#7aff6a", "#c88aff"][i % 5], { emissive: "#222" }), 0, 0, 0); m.castShadow = false; m.visible = false; return m; });
// ---------- Schilder ----------
mk("eimer", "Dusche = Eimer 🪣", "#ffffff", 5, 130); mk("zimmer", "1 Zimmer", "#d8dce4", 4, 150); mk("balkon", "Wohnung mit Balkon", "#ffe14a", 5, 120); mk("scooter", "E-Scooter 🛴", "#7fffe0", 4.4, 140);
mk("reihe", "Reihenhaus + Garten", "#a8d8ff", 5.2, 120); mk("pool", "Pool + Sportwagen 🏎️", "#ffffff", 5.4, 115); mk("unreal", "UNREAL 👑", "#d8b8ff", 4.4, 170); mk("rez", "RezonAy 👑", "#ffe14a", 4.6, 160);
mk("r1", "RUNDE 1", "#ffffff", 4, 180); mk("r2", "RUNDE 2", "#ffffff", 4, 180); mk("halb", "HALBFINALE", "#ffe14a", 4.6, 160); mk("fin", "FINALE", "#ff6a6a", 4, 190); mk("sieg", "SIEG! 🏆", "#ffe14a", 4.4, 190);
mk("sturm", "Sturm! 🌀", "#d8a8ff", 4, 160); mk("grau", "Rang-Reset", "#c8c8c8", 4.4, 160);
card("phone", "📱 Neue Saison!\nRang-Reset", "#16162a", "#ffffff", 4, 2.2, 120, "#7a5cff");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 731, top: "#ff8a1a", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#2a1a10", hairStyle: "short", scale: 0.4 }, ZONE));
const DUB = badge(0, 0.8); BADGES.push(DUB);
const REZ = tagShadow(makeBlock({ seed: 732, top: "#16161c", pants: "#16161c", shoe: "#f4f2ee", skin: "#e8b890", hair: "#3a2414", hairStyle: "short", headphones: true, chain: "#f2c418", glasses: true, scale: 0.42 }, ZONE));
const ENEMY = tagShadow(makeBlock({ seed: 733, top: "#7a3ad8", pants: "#2a1a4a", shoe: "#111", skin: "#c89070", hair: "#111", hairStyle: "mohawk", scale: 0.4 }, ZONE));
const ENB = badge(7, 0.8); BADGES.push(ENB);
DU.arms[1].add(GUN); GUN.position.set(0, -1.0, 0.2); ENEMY.arms[1].add(EGUN); EGUN.position.set(0, -1.0, 0.2);
// Bewohner der Viertel (je eins mit Abzeichen über dem Kopf)
const RES = [1, 2, 3, 4, 5, 6].map((i) => { const c = tagShadow(makeBlock({ ...randomLook(740 + i), scale: 0.4 }, ZONE)); const b = badge(i, 0.6); BADGES.push(b); return { c, b, i }; });
const SLUM = [0, 1].map((i) => { const c = tagShadow(makeBlock({ ...randomLook(760 + i), scale: 0.4 }, ZONE)); const b = badge(0, 0.6); BADGES.push(b); return { c, b }; });
const FANS = Array.from({ length: 7 }, (_, i) => tagShadow(makeBlock({ ...randomLook(770 + i), scale: 0.38 + (i % 3) * 0.01 }, ZONE)));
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
// Video 134 „Fortnite-Rang“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [DU, REZ, ENEMY, ...RES.map((r) => r.c), ...SLUM.map((r) => r.c), ...FANS];
const GSEG = [10, 11, 13, 15, 16, 17];
const SET = (k) => k === 9 ? "school" : GSEG.includes(k) ? "game" : "city";
const SC = { city: V(HOMEX + 20, 0, 0), school: SCHOOL, game: GAME };
const ENVS = { city: { bg: "#8ec8f0", fog: "#bcdcf4", fd: 0.006, sun: 3.0, sunC: "#fff0d8", hemi: 0.8, sat: 1.12, warm: 0.06, vig: 0.35, r: 45, bloom: 0.25, thr: 0.9 },
  school: { bg: "#8ec8f0", fog: "#bcdcf4", fd: 0.006, sun: 3.0, sunC: "#fff0d8", hemi: 0.8, sat: 1.1, warm: 0.06, vig: 0.4, r: 14, bloom: 0.2, thr: 0.9 },
  game: { bg: "#9ad4ff", fog: "#c8e8ff", fd: 0.007, sun: 3.2, sunC: "#ffffff", hemi: 0.85, sat: 1.18, warm: 0.0, vig: 0.35, r: 22, bloom: 0.3, thr: 0.88 } };
const FLASH = [[T.schuss, "#fff2a0", 0.3], [T.sieg, "#ffffff", 0.4], [T.unreal17, "#c88aff", 0.45], [T.grau, "#888888", 0.3], [T.silber, "#ffffff", 0.2], [T.gold11, "#ffe14a", 0.25], [T.diamant13, "#8ad8ff", 0.25]];
// Rang von DU über die Zeit (Index in RANKS)
const RUP = [[T.silber, 1], [T.gold11, 2], [T.diamant13, 4], [T.champion, 6], [T.unreal17, 7]];
const rk = (t) => { let r = 0; for (const [a, v] of RUP) if (t >= a) r = v; return t >= T.grau ? 0 : r; };
// Hausvariante: 0 Hütte · 1 Dach · 2 Reihenhaus · 3 Villa · 4 Penthouse
const HUP = [[T.s12 + 0.5, 1], [T.s14 + 0.3, 2], [T.villa, 3], [T.penthouse, 4], [T.huette20 - 0.6, 0]];
const hv = (t) => { let v = 0, t0 = -9; for (const [a, x] of HUP) if (t >= a) { v = x; t0 = a; } return [v, t0]; };
const DUH = V(HOMEX + 0.5, 0, 0.7);   // DU vor dem Haus
const ENP = V(GAME.x, 0, -6);
// Spielablauf: Rampen-Positionen (DU läuft nach oben)
const RAMP = (i, x = 0) => V(GAME.x + x, 0.85 + i * 1.7, 2.2 - i * 2.4);
const climb = (t, t0, t1, n) => clamp((t - t0) / (t1 - t0)) * n;   // 0..n Rampen
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); BIGB.visible = false; const k = segAt(t), set = SET(k);
  if (set === "city") {
    const d = at(DU, DUH.x, 0, DUH.z, 0); d.expr = k === 1 ? "squint" : k >= 18 && k <= 19 ? "laugh" : k === 20 ? "fear" : "smile";
    if (k === 1) d.neck.rotation.set(-0.1, 0, 0);
    if (k === 12 || k === 14 || k === 18) { d.root.rotation.y = PI * 0.85; d.expr = "laugh"; d.arms.forEach((a, i) => a.rotation.set(-2.6, 0, (i ? -1 : 1) * 0.4)); }
    if (k === 19) { d.expr = t > T.reset ? "shock" : "squint"; d.arms[1].rotation.set(-1.5, 0, -0.5); d.neck.rotation.set(0.35, 0, 0); }
    if (k === 20) { d.arms.forEach((a, i) => a.rotation.set(-0.2, 0, (i ? -1 : 1) * 0.15)); d.neck.rotation.set(0.2, 0, 0); }
    if (k === 21) { d.expr = "smile"; d.arms.forEach((a, i) => a.rotation.set(-0.7, 0, (i ? -1 : 1) * 0.9)); }
    if (k === 22) { const u = smooth(T.s22 + 0.9, T.s22 + 1.3, t); d.root.rotation.y = lerp(0, PI, u); if (u < 0.5) POSE.wave(d, t); }
    if (k === 0 || k >= 3 && k <= 8) d.root.visible = k === 0;
    // Bewohner + Slum
    RES.forEach(({ c, i }, j) => { const p = at(c, LOTX(i) + 1.6, 0, 0.9, -0.25); p.expr = "smile"; if (i === 3 && k === 5) { const u = smooth(T.s5, T.diamant5, t); p.root.position.set(LOTX(3) + 2.6 + u * 7, 0.18, -0.8); p.root.rotation.y = PI / 2; } });
    SLUM.forEach(({ c }, j) => { const p = at(c, j ? -20 + 1.2 : -11, 0, j ? 0.4 : -1.2, j ? -0.4 : 0.3); p.expr = j === 0 && t > T.eimer && k === 3 ? "squint" : "neutral"; if (j === 0) p.arms.forEach((a, i) => a.rotation.set(-0.3, 0, (i ? -1 : 1) * 0.3)); });
    // RezonAy auf dem roten Teppich, Fans verbeugen sich
    if (k === 8 || k === 7) { const u = clamp((t - T.s8) / (T.s9 - T.s8)); const r = at(REZ, LOTX(7), 0, lerp(-0.4, 3.0, u), 0); if (k === 8) walkPose(r, t * 5, 0.5); r.expr = "smile";
      FANS.forEach((f, i) => { const s = i % 2 ? 1 : -1, z = 0.8 + Math.floor(i / 2) * 1.0; const p = at(f, LOTX(7) + s * 1.7, 0, z, s > 0 ? -PI / 2 : PI / 2); const b = k === 8 ? smooth(T.verbeugen, T.verbeugen + 0.4, t + i * 0.05) : 0; p.root.rotation.x = 0.7 * b; p.expr = "smile"; }); }
    if (k === 18) { const r = at(REZ, HOMEX + 3.0, 0, 1.6, -PI * 0.7); r.expr = "laugh"; const c = t > T.klatscht ? Math.abs(Math.sin((t - T.klatscht) * 9)) : 0; r.arms.forEach((a, i) => a.rotation.set(-1.4, 0, (i ? 1 : -1) * (0.2 + 0.5 * c))); }
  }
  if (set === "school") { const d = at(DU, SCHOOL.x - 3, 0, -0.9, PI); d.expr = t > T.gewinner ? "laugh" : "shock"; d.neck.rotation.set(-0.15, 0, 0); }
  if (set === "game") {
    const d = at(DU, GAME.x, 0, 4, PI); d.expr = "angry"; d.arms[1].rotation.set(-1.45, 0, -0.1); d.arms[0].rotation.set(-1.2, 0, 0.5);
    if (k === 11) { const n = climb(t, T.oben - 0.3, T.gold11, 4); const i = Math.min(3, Math.floor(n)), f = n - i; const a = RAMP(i), b = RAMP(i + 1); const p = V(lerp(a.x, b.x, f), lerp(a.y - 0.85, b.y - 0.85, f) + 0.1, lerp(a.z + 1.2, b.z + 1.2, f));
      if (t < T.oben - 0.3) p.set(GAME.x, 0, 4); d.root.position.copy(p); walkPose(d, t * 7, 0.6); }
    if (k === 13) { const n = climb(t, T.s13 + 0.2, T.diamant13, 2); const p = RAMP(n, -1.2); d.root.position.set(p.x, p.y - 0.75, p.z + 1.2); walkPose(d, t * 8, 0.6); }
    if (k >= 15) { d.root.position.set(GAME.x - 1.2, 0, 3); d.expr = k === 15 ? "fear" : k === 16 ? "squint" : "laugh"; }
    if (k === 17) { d.arms.forEach((a, i) => a.rotation.set(-2.9, 0, (i ? -1 : 1) * 0.4)); d.root.position.y = Math.max(0, Math.sin((t - T.s17) * 6)) * 0.2 * (t < T.s17 + 2 ? 1 : 0); }
    // Gegner: Runde 1/2 Statisten, Finale Unreal-Gegner
    if (k === 10) { const f = at(FANS[5], GAME.x + 0.3, 0, -3.5, 0); f.expr = t > T.shotgun ? "shock" : "angry"; const u = smooth(T.shotgun + 0.1, T.shotgun + 0.5, t); f.root.rotation.x = -1.4 * u; }
    if (k >= 15 && k <= 17) { const n = Math.min(8, Math.floor(clamp((t - T.s15 - 0.3) / (T.schneller - T.s15 + 0.4)) * 8)); const e = at(ENEMY, ENP.x, Math.floor(n / 2) * 2.4 + 0.08, ENP.z, 0); e.expr = k === 15 ? "laugh" : "angry"; e.arms[1].rotation.set(-1.4, 0, -0.1);
      if (t > T.schuss + 0.08) { const u = smooth(T.schuss + 0.08, T.schuss + 0.6, t); e.root.rotation.x = -1.5 * u; e.root.position.z += 0.6 * u; if (t > T.schuss + 1.2) e.root.visible = false; } }
  }
  ALL.forEach((c) => { c.blob.visible = c.root.visible && c.root.position.y < 0.3; c.blob.position.set(c.root.position.x, 0.03, c.root.position.z); c.blob.scale.setScalar(c.sc * 1.3); if (c.root.visible) faceUpdate(c, t); });
}
const BIGT = [[T.silber, 1], [T.gold11, 2], [T.diamant13, 4], [T.champion, 6], [T.unreal17, 7]];
function fx(t) {
  const k = segAt(t), set = SET(k), grey = t >= T.grau;
  // Abzeichen
  BADGES.forEach((b) => { b.visible = false; b.material.map = (grey ? RGREY : RTEX)[b.userData.r]; });
  BADGES.forEach((b) => (b.visible = set === "city"));
  RES.forEach(({ c, b }) => { b.visible = c.root.visible; b.position.copy(c.root.position).add(V(0, 1.6, 0)); });
  SLUM.forEach(({ c, b }) => { b.visible = c.root.visible; b.position.copy(c.root.position).add(V(0, 1.6, 0)); });
  DUB.userData.r = rk(t); DUB.material.map = (grey ? RGREY : RTEX)[DUB.userData.r]; DUB.visible = DU.root.visible && set !== "school"; DUB.position.copy(DU.root.position).add(V(0, 1.65, 0)); DUB.scale.setScalar(0.8 * (k === 1 ? pop(t, T.bronze1, 0.4) : 1));
  ENB.visible = ENEMY.root.visible; ENB.position.copy(ENEMY.root.position).add(V(0, 1.65, 0));
  // Haus von DU
  const [v, t0] = hv(t); HOMES.forEach((h, i) => { h.visible = i === v; h.scale.set(1, i === v ? Math.max(0.05, pop(t, t0, 0.45)) : 1, 1); });
  // Eimer-Dusche
  DROPS.forEach((d, i) => { d.visible = k === 3 && t > T.eimer - 0.3; const u = ((t * 1.6 + i / 16) % 1); d.position.set(-11 + Math.sin(i * 2.3) * 0.15, 2.2 - u * 2.0, -1.2 + Math.cos(i * 1.7) * 0.15); });
  // Spiel: Sturm, Bauteile, Schuss
  STORM.visible = set === "game"; const R = k <= 10 ? 40 : k === 11 ? lerp(40, 16, smooth(T.sturm - 0.3, T.s12, t)) : k === 13 ? 14 : 11; STORM.scale.set(R, 1, R); STORM.material.opacity = 0.28 + 0.06 * Math.sin(t * 3);
  [...DUW, ...DUW2, ...ENW].forEach((p) => (p.visible = false)); TRACER.visible = false; MUZZ.visible = false;
  if (k === 10) { const wallOn = t > T.wand, win = t > T.fenster; const sc = (a) => Math.min(1, pop(t, a, 0.25));
    if (wallOn && !win) { DUW[0].visible = true; DUW[0].position.set(GAME.x, 1.2, 2.6); DUW[0].rotation.set(0, 0, 0); DUW[0].scale.set(1, sc(T.wand), 1); }
    if (win) { [[DUW[1], -0.85, 1.2], [DUW[2], 0.85, 1.2], [DUW2[0], 0, 2.15], [DUW2[1], 0, 0.25]].forEach(([m, x, y]) => { m.visible = true; m.position.set(GAME.x + x, y, 2.6); m.rotation.set(0, 0, 0); }); } }
  if (k === 11) { const n = climb(t, T.oben - 0.3, T.gold11, 4); for (let i = 0; i < 4; i++) if (n > i - 0.4) { const m = DUW[3 + i], p = RAMP(i); m.visible = true; m.position.copy(p); m.rotation.set(0.616, 0, 0); m.scale.set(1, 1, Math.min(1, pop(t, T.oben - 0.3 + i * (T.gold11 - T.oben + 0.3) / 4 - 0.1, 0.2))); } }
  if (k === 13) { const n = climb(t, T.s13 + 0.2, T.diamant13, 2); for (let i = 0; i < 3; i++) for (const [j, x] of [[0, -1.2], [1, 1.2]]) { if (n <= i - 0.4) continue; const m = [DUW[3], DUW[4], DUW[5], DUW[6], DUW[7], DUW[8]][i * 2 + j]; m.visible = true; m.position.copy(RAMP(i, x)); m.rotation.set(0.616, 0, 0); m.scale.set(1, 1, 1); } }
  if (k >= 15 && k <= 17) { const n = Math.min(8, Math.floor(clamp((t - T.s15 - 0.3) / (T.schneller - T.s15 + 0.4)) * 8)); for (let i = 0; i < n; i++) { const m = ENW[i], l = Math.floor(i / 2); m.visible = true; if (i % 2 === 0) { m.position.set(ENP.x, l * 2.4 + 1.2, ENP.z + 1.2); m.rotation.set(0, 0, 0); } else { m.position.set(ENP.x, (l + 1) * 2.4, ENP.z); m.rotation.set(PI / 2, 0, 0); } m.scale.setScalar(Math.min(1, pop(t, T.s15 + 0.3 + i * (T.schneller - T.s15 + 0.4) / 8, 0.2))); } }
  const shots = k === 10 ? [T.shotgun] : k === 16 ? [T.schuss] : [];
  for (const s of shots) if (IN(s, s + 0.12, t)) { DU.root.updateMatrixWorld(true); const a = GUN.localToWorld(V(0, 0, 0.85)); const tg = k === 10 ? V(GAME.x + 0.3, 1.0, -3.5) : ENEMY.root.position.clone().add(V(0, 0.9, 0)); TRACER.visible = true; TRACER.position.copy(a).lerp(tg, 0.5); TRACER.lookAt(tg); TRACER.scale.set(1, 1, a.distanceTo(tg)); MUZZ.visible = true; MUZZ.position.copy(a); }
  CONF.forEach((c, i) => { c.visible = false; if (k === 17 || (k === 16 && t > T.sieg)) { const t0 = T.sieg, u = ((t - t0) * 0.3 + (i * 0.618) % 1) % 1; c.visible = true; c.position.set(GAME.x - 1.2 + Math.sin(i * 3.7) * 3, 5 - u * 5, 3 + Math.cos(i * 2.1) * 2.4); c.rotation.set(t * 4 + i, t * 3 + i * 0.5, 0); } });
  // großes Abzeichen beim Aufstieg
  for (const [a, r] of BIGT) if (IN(a, a + 1.3, t)) { BIGB.material.map = RTEX[r]; camSign(BIGB, 0, 0.3, 0.34, (t - a) / 0.3); }
  if (SCOOTER) SCOOTER.position.x = 2.6 + (k === 5 ? smooth(T.s5, T.diamant5, t) * 7 : 0);
}
const POST = (t, g, set, k) => { if (t >= T.grau && t < T.s21) g.sat.value = lerp(g.sat.value, 0.25, smooth(T.grau, T.grau + 0.6, t)); };
// =====================================================================
// Shots
// =====================================================================
const L7 = LOTX(7), DUF = () => LK(DUH.x, 0.85, DUH.z);
shot(0, T.s1, (lt, t, d) => camSpline(lt, d, [LK(L7 + 22, 34, 30), LK(36, 16, 22), LK(HOMEX + 6, 3.2, 10)], [LK(L7, 20, -4), LK(20, 4, -2), DUF()], ease.io, 54, 50));
shot(T.s1, T.s2, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 4.2, 1.8, 6.4), LK(HOMEX + 3.0, 1.5, 5.0)], [DUF()], ease.out, 50, 48));
shot(T.s2, T.s3, (lt, t, d) => orbit(lt, d, LK(DUH.x, 1.0, DUH.z), 0.7, -0.2, 4.8, 4.4, 0.04, 52));
shot(T.s3, T.s4, (lt, t, d) => { camSpline(lt, d, [LK(-24, 2.4, 6.5), LK(-14.5, 2.0, 4.6)], [LK(-20, 1.2, -2), LK(-11, 1.3, -1.2)], ease.io, 52, 50); sg("eimer", t, T.eimer - 0.2, 0.7, 0.6); });
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [LK(LOTX(1) + 2, 2.4, 9), LK(LOTX(2) + 2.5, 3.4, 12)], [LK(LOTX(1), 1.6, -2), LK(LOTX(2), 3, -2)], ease.io, 52, 52); sg("zimmer", t, T.s4 + 0.2, 0.7, 0.4); if (t > T.gold4) { SIGNS.zimmer.visible = false; sg("balkon", t, T.gold4, 0.7, 0.6); } });
shot(T.s5, T.s6, (lt, t, d) => { camSpline(lt, d, [LK(LOTX(3) + 3, 2.0, 8.5), LK(LOTX(4) + 2, 3.0, 11)], [LK(LOTX(3) + 2, 1.0, 0), LK(LOTX(4), 2.5, -2)], ease.io, 52, 52); sg("scooter", t, T.s5 + 0.2, 0.7, 0.5); if (t > T.diamant5) { SIGNS.scooter.visible = false; sg("reihe", t, T.diamant5, 0.7, 0.62); } });
shot(T.s6, T.s7, (lt, t, d) => { camSpline(lt, d, [LK(LOTX(5) - 3, 8, 13), LK(LOTX(6) + 3, 6.5, 12)], [LK(LOTX(5), 1.5, -1), LK(LOTX(6) + 1, 1.5, -1)], ease.io, 52, 52); sg("pool", t, T.pool - 0.2, 0.7, 0.66); });
shot(T.s7, T.s8, (lt, t, d) => { camSpline(lt, d, [LK(L7 + 3, 0.8, 9.5), LK(L7 + 5, 1.6, 13)], [LK(L7, 3, 0), LK(L7, 22, -3.5)], ease.io, 58, 60); sg("unreal", t, T.unreal7, 0.7, 0.5); });
shot(T.s8, T.s9, (lt, t, d) => { camSpline(lt, d, [LK(L7 + 1.2, 1.5, 8.2), LK(L7 + 0.6, 1.3, 7.0)], [LK(L7, 0.9, 1.6), LK(L7, 0.9, 2.6)], ease.io, 52, 50); sg("rez", t, T.rez - 0.1, 0.7, 0.5); });
shot(T.s9, T.s10, (lt, t, d) => camSpline(lt, d, [LK(SCHOOL.x - 0.4, 1.8, 4.2), LK(SCHOOL.x - 1.2, 1.6, 3.2)], [LK(SCHOOL.x - 3, 1.3, -2.2)], ease.io, 52, 50));
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x + 5.5, 1.9, 8), LK(GAME.x + 4.2, 1.7, 6.6)], [LK(GAME.x, 1.1, 2.2)], ease.io, 52, 50); sg("r1", t, T.s10, 0.7, 0.4); if (IN(T.shotgun, T.shotgun + 0.3, t)) shakeCam(t, 0.02); });
shot(T.s11, T.s12, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x + 8, 4.5, 9.5), LK(GAME.x + 6, 6.5, 7.5)], [LK(GAME.x, 2, 1), LK(GAME.x, 4.5, -2)], ease.io, 54, 52); sg("r2", t, T.s11, 0.7, 0.4); if (t > T.sturm) { SIGNS.r2.visible = false; sg("sturm", t, T.sturm, 0.7, 0.45); } });
shot(T.s12, T.s13, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 6, 2.6, 8.5), LK(HOMEX + 4.6, 2.4, 7.2)], [LK(HOMEX, 1.8, -1.5)], ease.io, 52, 50));
shot(T.s13, T.s14, (lt, t, d) => { orbit(lt, d, LK(GAME.x, 2.6, 1.0), 1.0, 0.3, 10, 9, 0.22, 52); sg("halb", t, T.s13, 0.7, 0.5); });
shot(T.s14, T.s15, (lt, t, d) => camSpline(lt, d, [LK(HOMEX - 6, 3.2, 10), LK(HOMEX - 4, 2.8, 8.4)], [LK(HOMEX, 2.4, -2)], ease.io, 52, 50));
shot(T.s15, T.s16, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x + 4.2, 0.9, 7.4), LK(GAME.x + 3.2, 1.1, 6.4)], [LK(GAME.x - 0.6, 3.0, -2), LK(GAME.x - 0.4, 6, -4)], ease.io, 56, 58); sg("fin", t, T.s15, 0.7, 0.4); });
shot(T.s16, T.s17, (lt, t, d) => { camSpline(lt, d, [LK(GAME.x - 4.6, 1.7, 7.2), LK(GAME.x - 3.8, 1.6, 6.2)], [LK(GAME.x - 0.8, 1.6, 1.2), LK(GAME.x - 0.4, 2.4, -1)], ease.io, 52, 50); punch(t, T.schuss, 8); if (IN(T.schuss, T.schuss + 0.3, t)) shakeCam(t, 0.025); if (t > T.sieg) sg("sieg", t, T.sieg, 0.7, 0.55); });
shot(T.s17, T.s18, (lt, t, d) => orbit(lt, d, LK(GAME.x - 1.2, 0.9, 3), 0.5, -0.5, 4.8, 4.4, 0.12, 52));
shot(T.s18, T.s19, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 8, 2.2, 13), LK(HOMEX + 9, 7, 19)], [LK(HOMEX + 1, 2, 0), LK(HOMEX, 14, -3)], ease.io, 54, 58));
shot(T.s19, T.s20, (lt, t, d) => { camSpline(lt, d, [LK(HOMEX + 3.0, 1.6, 5.6), LK(HOMEX + 2.3, 1.45, 4.6)], [DUF()], ease.io, 50, 48); if (t > T.handy) camSign(SIGNS.phone, 0, 0.6, 0.7, (t - T.handy) / 0.3); });
shot(T.s20, T.s21, (lt, t, d) => { camSpline(lt, d, [LK(HOMEX + 14, 9, 17), LK(HOMEX + 7, 5, 12)], [LK(HOMEX + 8, 1, -2), LK(HOMEX + 2, 1, -1)], ease.io, 52, 50); sg("grau", t, T.grau, 0.7, 0.45); });
shot(T.s21, T.s22, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 2.2, 1.4, 5.2), LK(HOMEX + 1.7, 1.3, 4.4)], [DUF()], ease.sine, 50, 48));
shot(T.s22, T.ende + 1, (lt, t, d) => camSpline(lt, d, [LK(HOMEX + 1.7, 1.3, 4.4), LK(36, 16, 22), LK(L7 + 22, 34, 30)], [DUF(), LK(L7, 20, -4)], ease.io, 48, 54));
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
