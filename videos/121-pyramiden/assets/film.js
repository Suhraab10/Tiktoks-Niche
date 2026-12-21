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
  if (o.collar) { const c = mm(ell(0.56, 0.1, 0.42), M(o.collar, { metalness: 0.55, roughness: 0.35 }), 0, 2.02, 0.02); root.add(c); root.add(mm(ell(0.5, 0.06, 0.4), M("#2a7ab8", { roughness: 0.4 }), 0, 1.95, 0.03)); }
  if (o.belt) root.add(mm(ell(0.5, 0.05, 0.4), M("#1c1410"), 0, 1.1, 0));
}
function addHeadGear(o, hp) {
  if (o.headcloth) { const hm = M(o.headcloth, { roughness: 0.9 }); hp(geo("hcD", () => new THREE.SphereGeometry(1.1, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)), hm, 0, 0.08, -0.02, -0.15);
    for (const s of [-1, 1]) { const f = hp(ell(0.32, 0.75, 0.14), hm, s * 1.0, -0.55, 0.12); f.rotation.z = s * 0.12; } hp(ell(0.7, 0.5, 0.3), hm, 0, -0.5, -0.85);
    if (o.headband) hp(geo("hbD", () => new THREE.TorusGeometry(1.08, 0.07, 8, 40).rotateX(Math.PI / 2)), M(o.headband, { metalness: 0.6, roughness: 0.35 }), 0, 0.12, -0.02, -0.15); }
  if (o.wig) { const hm = M(o.wig, { roughness: 0.9 }); hp(ell(1.12, 1.0, 1.08), hm, 0, 0.12, -0.12); hp(ell(1.15, 0.8, 0.7), hm, 0, -0.55, -0.45); }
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
  if (hs === "short" || hs === "pigtails" || hs === "bun" || hs === "long" || hs === "curls") { if (!o.topHat && !o.officerCap && !o.beanie && !o.fireHelmet && !o.armyHelmet && !o.coneHat && !o.headcloth && !o.wig) { hairCap(); lumps(hs === "curls" ? 16 : 8, o.seed + 3); } else hairCap(1.03, 0.5, -0.9); }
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
// ZONE (Video 121): Gizeh, um 2560 v. Chr. Pyramide im Bau bei (0,0,0), Rampe nach Süden (+z),
// Arbeitsweg bei x = LANE (Schlitten ziehen Richtung −z), Steinbruch Osten, Arbeiterdorf Südwesten, Nil im Westen.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.35;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#ead6ae"), 0.0028);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(text, W2 / 2, H2 / 2 + font * 0.05); } c.fillText(text, W2 / 2, H2 / 2 + font * 0.05); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
// ---------- Himmel ----------
const skyU = { haze: { value: new THREE.Color("#f1dfb8") }, warm: { value: 0 } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform vec3 haze; uniform float warm; varying vec3 p; void main(){ float y=clamp(p.y,0.,1.); vec3 top=mix(vec3(0.27,0.55,0.9), vec3(0.36,0.3,0.6), warm); vec3 hz=mix(haze, vec3(1.0,0.6,0.32), warm);
      gl_FragColor=vec4(mix(hz, top, smoothstep(0.,0.45,y)),1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#fff1d6", "#c99a62", 0.95); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6bc", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 400 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; ZONE.add(sun, sun.target);
let SUNDIR = V(-40, 70, 45);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x + SUNDIR.x, y + SUNDIR.y, z + SUNDIR.z); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.far = 300 + r * 2; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Texturen ----------
const sandTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e2bf86"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#d6b077", "#ecca92", "#cfa66c", "#f2d6a4", "#c89c62"][Math.floor(r() * 5)]; c.fillRect(r() * w, r() * h, 2, 2); }
  for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(170,120,70,.18)"; c.lineWidth = 3; c.beginPath(); const y = r() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y); c.stroke(); } }, [60, 60]);
const wetTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#a67c4a"; c.fillRect(0, 0, w, h); const r = mulberry32(6); for (let i = 0; i < 500; i++) { c.fillStyle = r() > 0.5 ? "#946a3c" : "#b48a56"; c.fillRect(r() * w, r() * h, 2, 2); } }, [1, 6]);
function blockCanvas(seed, base = "#d8c39a", joints = "rgba(90,70,40,.55)") { return (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = mulberry32(seed);
  for (let i = 0; i < 900; i++) { c.fillStyle = ["rgba(255,245,220,.25)", "rgba(150,120,80,.22)", "rgba(120,95,60,.18)"][Math.floor(r() * 3)]; c.fillRect(r() * w, r() * h, 3, 3); }
  c.strokeStyle = joints; c.lineWidth = 4; for (let row = 0; row < 2; row++) { const y = row * h / 2; c.beginPath(); c.moveTo(0, y + 2); c.lineTo(w, y + 2); c.stroke(); const off = row ? w / 4 : 0; for (let x = off; x < w + 1; x += w / 2) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h / 2); c.stroke(); } } }; }
const lsCanvas = blockCanvas(11);
const mudTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#a77a4c"; c.fillRect(0, 0, w, h); const r = mulberry32(12); for (let i = 0; i < 900; i++) { c.fillStyle = ["#956a3e", "#b48756", "#8a6036"][Math.floor(r() * 3)]; c.fillRect(r() * w, r() * h, 3, 3); }
  c.strokeStyle = "rgba(70,45,25,.5)"; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < w; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } }, [1, 1]);
const waterTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3f8c96"; c.fillRect(0, 0, w, h); const r = mulberry32(13); for (let i = 0; i < 160; i++) { c.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.22)" : "rgba(20,60,70,.3)"; c.lineWidth = 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 3, x + 18, y); c.stroke(); } }, [6, 60]);
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const mSand = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 });
const mLime = (w, h) => { const t = canvasTex(256, 256, lsCanvas, [w / 2.6, h / 2.6]); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
const mMud = new THREE.MeshStandardMaterial({ map: mudTex, roughness: 1 });
// ---------- Boden, Dünen, Nil ----------
{ const g = mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), mSand, 0, 0, 0); g.receiveShadow = true; ZONE.add(g);
  const I = instancer(ZONE), r = mulberry32(21), G = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), m = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 });
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 220 + r() * 700, x = Math.cos(a) * d + 120, z = Math.sin(a) * d; if (x < -90 && x > -330) continue; const s = 30 + r() * 70; I.add("dune", G, m, V(x, -2, z), QY(r() * 6), V(s, 6 + r() * 14, s * (0.5 + r() * 0.6))); }
  const sm = new THREE.MeshStandardMaterial({ color: "#c9a26a", roughness: 1 }); for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 240 + 20, z = (r() - 0.5) * 300; if (Math.abs(x) < 46 && Math.abs(z) < 46) continue; const s = 0.1 + r() * 0.35; I.add("rock", new THREE.DodecahedronGeometry(1, 0), sm, V(x, s * 0.3, z), QY(r() * 6), V(s, s * 0.6, s)); }
  Object.values(I.flush()).forEach((q) => (q.receiveShadow = q.castShadow = true)); }
const NILE_X = -170;
const water = mesh(new THREE.PlaneGeometry(70, 3000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.15, metalness: 0.2, color: "#9adbe0" }), NILE_X, 0.06, 0); water.receiveShadow = true; ZONE.add(water);
{ const fm = new THREE.MeshStandardMaterial({ color: "#6f9a3a", roughness: 1 }); for (const x of [NILE_X - 60, NILE_X + 52]) { const p = mesh(new THREE.PlaneGeometry(x < NILE_X ? 50 : 34, 3000).rotateX(-Math.PI / 2), fm, x, 0.04, 0); p.receiveShadow = true; ZONE.add(p); } }
// Palmen am Nil + im Dorf
const PI_ = instancer(ZONE), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, 0.5, 0), G_FROND = new THREE.SphereGeometry(1, 8, 4);
const mTrunk = new THREE.MeshStandardMaterial({ color: "#8a6a44", roughness: 1 }), mLeaf = new THREE.MeshStandardMaterial({ color: "#4e8a32", roughness: 0.8 });
const GREENS = ["#3f7a2a", "#4e8a32", "#2f6a24", "#5a9a3a"];
function palm(x, z, h, r) { const lean = (r() - 0.5) * 0.35, ry = r() * 6; const top = V(x + Math.sin(ry) * lean * h, h, z + Math.cos(ry) * lean * h);
  PI_.add("palm", G_CYL, mTrunk, V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.cos(ry) * lean, 0, -Math.sin(ry) * lean)), V(0.22, h, 0.22));
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28 + r(); PI_.add("frond", G_FROND, mLeaf, top.clone().add(V(Math.sin(a) * 1.9, -0.5, Math.cos(a) * 1.9)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, a, 0, "YXZ")), V(0.4, 0.06, 2.2)); } }
{ const r = mulberry32(22); for (let i = 0; i < 160; i++) { const side = r() > 0.5 ? 1 : -1, x = NILE_X + side * (38 + r() * (side > 0 ? 24 : 40)), z = -500 + r() * 900; palm(x, z, 8 + r() * 6, r); }
  for (let i = 0; i < 14; i++) palm(-75 + r() * 60, 128 + r() * 40, 7 + r() * 4, r); }
PI_.flush();
// ---------- Pyramide (Bauzustand) ----------
const PB = 40, LH = 1.6, NL = 32, PH = NL * LH; // Grundseite 80, Höhe 51,2
const half = (i) => PB * (1 - i / NL);
const LAYERS = []; for (let i = 0; i < NL; i++) { const w = half(i) * 2; const L = mesh(new THREE.BoxGeometry(w, LH, w), mLime(w, LH * 2), 0, i * LH + LH / 2, 0); L.castShadow = L.receiveShadow = true; ZONE.add(L); LAYERS.push(L); }
function buildTo(n) { LAYERS.forEach((L, i) => (L.visible = i < n)); }
const CASING = new THREE.Group(); { const c = mesh(new THREE.ConeGeometry(PB * Math.SQRT2, PH, 4, 1), new THREE.MeshStandardMaterial({ color: "#f3ead6", roughness: 0.35, metalness: 0.05 }), 0, PH / 2, 0); c.rotation.y = Math.PI / 4; c.castShadow = c.receiveShadow = true; CASING.add(c);
  const cap = mesh(new THREE.ConeGeometry(PB * Math.SQRT2 * 0.06, PH * 0.06, 4, 1), new THREE.MeshStandardMaterial({ color: "#ffcf4a", metalness: 0.9, roughness: 0.25, emissive: "#6a4a00", emissiveIntensity: 0.4 }), 0, PH * 0.97 + 0.05, 0); cap.rotation.y = Math.PI / 4; CASING.add(cap); } ZONE.add(CASING); CASING.visible = false;
// ---------- Rampe (gerade, Lehmziegel) auf Höhe der Lage NB ----------
const NB = 14, TOPY = NB * LH, TOPH = half(NB), RZ0 = 84, RW = 8;
const RAMP = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(RZ0, 0); sh.lineTo(TOPH - 0.5, 0); sh.lineTo(TOPH - 0.5, TOPY); sh.lineTo(RZ0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: RW, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(RW / 2, 0, 0); const m = mesh(g, mMud); m.castShadow = m.receiveShadow = true; RAMP.add(m);
  // Pfosten am Rand
  const pm = M("#7a5a36"); for (let k = 0; k < 14; k++) { const u = k / 13, z = lerp(RZ0 - 2, TOPH + 1, u), y = lerp(0, TOPY, (RZ0 - z) / (RZ0 - TOPH + 0.5)); for (const s of [-1, 1]) { const p = cyl(0.12, 0.14, 1.4, pm, 6); p.position.set(s * (RW / 2 - 0.25), y + 0.7, z); p.castShadow = true; RAMP.add(p); } } } ZONE.add(RAMP);
const rampY = (z) => clamp((RZ0 - z) / (RZ0 - TOPH + 0.5)) * TOPY;
const RANG = Math.atan2(TOPY, RZ0 - TOPH);
// Geister-Rampen (Theorien): Zickzack + Spirale
const ghostM = (c) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.55, roughness: 0.8, depthWrite: false, emissive: c, emissiveIntensity: 0.25 });
const ZIG = new THREE.Group(), SPIRAL = new THREE.Group();
{ const m = ghostM("#ffb347"); for (let k = 0; k < 4; k++) { const len = 26, y0 = k * 5.4; const b = box(len, 0.8, 4, m); const dir = k % 2 ? -1 : 1; b.position.set(dir * 2, y0 + 2.7, PB - y0 * (PB / PH) + 3.2); b.rotation.z = dir * Math.atan2(5.4, len); ZIG.add(b); } ZONE.add(ZIG); ZIG.visible = false;
  const m2 = ghostM("#6fd3ff"); const n = 64; for (let k = 0; k < n; k++) { const u = k / n, y = u * TOPY * 1.5, h2 = PB - y * (PB / PH) + 2.5, side = Math.floor(u * 6) % 4, f = (u * 6) % 1; let x, z, ry;
    if (side === 0) { x = lerp(-h2, h2, f); z = h2; ry = 0; } else if (side === 1) { x = h2; z = lerp(h2, -h2, f); ry = Math.PI / 2; } else if (side === 2) { x = lerp(h2, -h2, f); z = -h2; ry = 0; } else { x = -h2; z = lerp(-h2, h2, f); ry = Math.PI / 2; }
    const b = box(4.2, 0.7, 3.6, m2); b.position.set(x, y + 0.35, z); b.rotation.y = ry; SPIRAL.add(b); } ZONE.add(SPIRAL); SPIRAL.visible = false; }
// ---------- Baustelle: liegende Blöcke, Hütten, Krüge ----------
const LANE = 14; // Arbeitsweg x
const mLs = mLime(2.6, 2.6);
{ const I = instancer(ZONE), r = mulberry32(31), G = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 90; i++) { let x = (r() - 0.5) * 80, z = 50 + r() * 70; if (Math.abs(x) < RW / 2 + 2 || Math.abs(x - LANE) < 4) continue; const s = 1.1 + r() * 0.5; I.add("blk", G, mLs, V(x, s * 0.42, z), QY((r() - 0.5) * 0.3), V(s * 1.3, s * 0.85, s), ["#ffffff", "#f2e6cc", "#e8dcc0"][i % 3]); }
  for (let i = 0; i < 40; i++) { const x = -PB - 4 - r() * 10, z = (r() - 0.5) * 70; const s = 1.1 + r() * 0.4; I.add("blk", G, mLs, V(x, s * 0.42, z), QY(r() * 0.4), V(s * 1.3, s * 0.85, s)); }
  // Blöcke oben auf der Lage NB
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * TOPH * 1.6, z = (r() - 0.5) * TOPH * 1.6; const s = 1.2; I.add("blk", G, mLs, V(x, TOPY + s * 0.42, z), QY(0), V(s * 1.3, s * 0.85, s)); }
  Object.values(I.flush()).forEach((q) => (q.castShadow = q.receiveShadow = true)); }
// Sonnensegel/Zelte am Weg
{ const cm = new THREE.MeshStandardMaterial({ color: "#f1e4c4", roughness: 0.9, side: THREE.DoubleSide }), pm = M("#6a4a2a");
  for (const [x, z] of [[28, 96], [32, 110], [-22, 104], [-30, 90]]) { for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = cyl(0.08, 0.08, 2.6, pm, 6); p.position.set(x + dx, 1.3, z + dz); p.castShadow = true; ZONE.add(p); } const c = mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2), cm, x, 2.6, z); c.rotation.z = 0.06; c.castShadow = true; ZONE.add(c); } }
// Krüge
const JAR_G = new THREE.LatheGeometry([[0, 0], [0.18, 0.02], [0.28, 0.25], [0.26, 0.5], [0.14, 0.62], [0.12, 0.72], [0.15, 0.75]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
const mJar = M("#b0653a", { roughness: 0.9 });
{ const I = instancer(ZONE), r = mulberry32(33); for (let i = 0; i < 40; i++) { const x = LANE + 6 + r() * 4, z = 60 + r() * 40; I.add("jar", JAR_G, mJar, V(x, 0, z), QY(r() * 6), V(1, 1, 1)); } Object.values(I.flush()).forEach((q) => (q.castShadow = true)); }
// ---------- Schlitten mit Block, Seile, Wasser ----------
function makeSled(granite) { const g = new THREE.Group(); const wm = M("#8a5e34", { roughness: 0.9 });
  for (const s of [-1, 1]) { const r = box(0.22, 0.24, 3.2, wm, 0.06); r.position.set(s * 0.6, 0.12, 0); g.add(r); const tip = box(0.22, 0.24, 0.5, wm, 0.06); tip.position.set(s * 0.6, 0.28, -1.72); tip.rotation.x = 0.6; g.add(tip); }
  for (let k = 0; k < 4; k++) { const c = box(1.5, 0.12, 0.18, wm); c.position.set(0, 0.3, -1.1 + k * 0.75); g.add(c); }
  const b = box(1.35, 1.1, 1.9, granite ? M("#b85a4a", { roughness: 0.6 }) : mLime(1.9, 1.1), 0.03); b.position.y = 0.92; g.add(b); g.userData.block = b;
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ZONE.add(g); return g; }
const SLED = makeSled(false), SLED2 = makeSled(false), SLED3 = makeSled(false);
const ROPES = [0, 1].map(() => { const r = cyl(0.035, 0.035, 1, M("#c8a868", { roughness: 1 }), 6); r.geometry.translate(0, 0.5, 0); r.geometry.rotateX(Math.PI / 2); r.castShadow = true; ZONE.add(r); return r; });
function ropeBetween(r, a, b) { r.position.copy(a); r.lookAt(b); r.scale.set(1, 1, a.distanceTo(b)); r.visible = true; }
const WET = mesh(new THREE.PlaneGeometry(1.8, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wetTex, roughness: 0.35, color: "#c29a68" }), 0, 0.02, 0); WET.geometry.translate(0, 0, -0.5); WET.receiveShadow = true; ZONE.add(WET);
const DROPS = []; { const dm = new THREE.MeshStandardMaterial({ color: "#bfe8ff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85, emissive: "#3a7a9a", emissiveIntensity: 0.3 }); for (let i = 0; i < 40; i++) { const d = sph(0.045, dm, 6); ZONE.add(d); DROPS.push(d); } }
const POURJAR = mesh(JAR_G, mJar); POURJAR.scale.setScalar(0.9); POURJAR.castShadow = true; ZONE.add(POURJAR);
const DUST = []; for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#e8cf9e", transparent: true, opacity: 0.35, depthWrite: false })); ZONE.add(s); DUST.push(s); }
// ---------- Steinbruch (Osten) ----------
const QX = 92, QZ = 20;
{ const mq = mLime(12, 4); const r = mulberry32(41);
  // Terrassenwände (U-Form)
  plain(40, 6, 3, mq, QX, 3, QZ - 16); plain(3, 6, 32, mq, QX + 19, 3, QZ); plain(40, 3.5, 6, mq, QX, 1.75, QZ - 12); plain(6, 3.5, 26, mq, QX + 15, 1.75, QZ + 2);
  const mb = mLime(2.6, 2.6); for (let i = 0; i < 12; i++) { const b = plain(2.2, 1.6, 1.6, mb, QX - 14 + i * 2.5, 0.8, QZ - 7.8 + (i % 2) * 0.3); b.userData.k = i; }
  const gl = M("#8a6a44"); for (let i = 0; i < 18; i++) { const x = QX - 16 + r() * 30, z = QZ - 4 + r() * 18; const s = 0.25 + r() * 0.4; const p = mesh(new THREE.DodecahedronGeometry(s, 0), M("#cdb68a"), x, s * 0.4, z); p.castShadow = true; ZONE.add(p); } }
const CHIPS = []; for (let i = 0; i < 30; i++) { const c = box(0.06, 0.06, 0.06, M("#efe2c4")); ZONE.add(c); CHIPS.push(c); }
// ---------- Arbeiterdorf (Südwesten) ----------
const VX = -55, VZ = 150;
const OVENS = [], OSMOKE = [];
{ const roof = M("#8a6a44"); const r = mulberry32(51);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { const x = VX - 24 + i * 7.5, z = VZ - 14 + row * 9; if (row === 1 && i > 1 && i < 5) continue; const h = 3 + r() * 1.2; plain(6, h, 6, mMud, x, h / 2, z); plain(6.3, 0.25, 6.3, roof, x, h + 0.12, z); plain(1.2, 2, 0.1, M("#2a1a10"), x, 1, z + 3.02); plain(0.9, 0.7, 0.1, M("#2a1a10"), x + 1.8, 2.2, z + 3.02); }
  // Bäckerei-Hof (row 1 Mitte): Kuppelöfen
  const om = M("#9a6236", { roughness: 1 }); for (let i = 0; i < 4; i++) { const x = VX - 9 + i * 5, z = VZ - 5; const o = mesh(new THREE.SphereGeometry(1.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), om, x, 0, z); o.castShadow = o.receiveShadow = true; ZONE.add(o);
    const f = glow("#ff8a2a", 1.4, 0.8); f.position.set(x, 0.5, z + 1.15); ZONE.add(f); OVENS.push(f); const l = new THREE.PointLight("#ff9a4a", 0, 6, 1.6); l.position.set(x, 0.8, z + 1.6); ZONE.add(l); f.userData.l = l; }
  for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#d8d2c6", transparent: true, opacity: 0.4, depthWrite: false })); ZONE.add(s); OSMOKE.push(s); }
  // Tisch mit Brot + Bier
  plain(5, 0.12, 1.4, M("#8a5e34"), VX - 1.5, 0.85, VZ - 0.5); for (const dx of [-2, 2]) plain(0.15, 0.85, 1.2, M("#6a4a2a"), VX - 1.5 + dx, 0.42, VZ - 0.5);
  const bm = M("#c88a44", { roughness: 0.8 }); for (let i = 0; i < 6; i++) { const b = cyl(0.05, 0.16, 0.34, bm, 10); b.position.set(VX - 3.5 + i * 0.8, 1.08, VZ - 0.7); b.castShadow = true; ZONE.add(b); }
  for (let i = 0; i < 3; i++) { const j = mesh(JAR_G, mJar, VX - 3 + i * 1.6, 0.91, VZ - 0.2); j.scale.setScalar(0.55); ZONE.add(j); }
  const meat = mesh(new THREE.SphereGeometry(0.22, 12, 8), M("#8a3a2a"), VX + 0.4, 1.05, VZ - 0.4); meat.scale.set(1.4, 0.7, 1); ZONE.add(meat); }
const DOGTABLE = V(VX - 1.5, 0, VZ - 0.5);
// ---------- Boote auf dem Nil ----------
function makeBoat(cargoCol, sail = true) { const g = new THREE.Group(); const hm = M("#7a5230", { roughness: 0.85 });
  const hull = mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hm); hull.scale.set(2.4, 1.1, 9); g.add(hull);
  const deck = box(4.2, 0.2, 14, M("#9a7046")); deck.position.y = -0.05; g.add(deck);
  for (const s of [-1, 1]) { const e = cyl(0.25, 0.08, 3.2, hm, 10); e.position.set(0, 1.0, s * 8.6); e.rotation.x = s * 0.7; g.add(e); }
  if (cargoCol) { const b = box(1.6, 1.4, 3.6, M(cargoCol, { roughness: 0.6 }), 0.05); b.position.set(0, 0.75, 1); g.add(b); g.userData.cargo = b; }
  if (sail) { const m = cyl(0.1, 0.12, 9, M("#6a4a2a"), 8); m.position.set(0, 4.5, -2.5); g.add(m); const s = mesh(new THREE.PlaneGeometry(4.4, 6), new THREE.MeshStandardMaterial({ color: "#f2ead8", roughness: 0.9, side: THREE.DoubleSide }), 0, 5.5, -2.4); s.rotation.y = Math.PI / 2; g.add(s); g.userData.sail = s; }
  const ox = M("#5a3a20"); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const o = cyl(0.04, 0.04, 3.2, ox, 5); o.position.set(s * 2.6, 0.2, -3 + k * 2); o.rotation.z = s * 1.1; g.add(o); g.userData.oars = g.userData.oars || []; g.userData.oars.push(o); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const BOAT = makeBoat("#b85a4a"), BOAT2 = makeBoat("#e9dcc0"), BOAT3 = makeBoat(null);
// ---------- Ufo (Mythos) ----------
const UFO = new THREE.Group(); { const m = M("#c9d2dc", { metalness: 0.9, roughness: 0.25 }); const d = mesh(new THREE.SphereGeometry(1, 40, 16), m); d.scale.set(7, 1.4, 7); UFO.add(d);
  const dome = mesh(new THREE.SphereGeometry(2.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#7ef0ff", emissive: "#2ad0ff", emissiveIntensity: 0.8, transparent: true, opacity: 0.8, roughness: 0.1 })); dome.position.y = 0.9; UFO.add(dome);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; const l = sph(0.32, NEON(k % 2 ? "#39ff88" : "#ffe14a", 2.5), 10); l.position.set(Math.cos(a) * 6.3, -0.2, Math.sin(a) * 6.3); UFO.add(l); }
  const beam = mesh(new THREE.CylinderGeometry(2, 9, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#9fffd8", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.position.y = -20; UFO.add(beam); UFO.userData.beam = beam; }
ZONE.add(UFO); UFO.visible = false;
const CHAIN = new THREE.Group(); { const cm = M("#5a5a60", { metalness: 0.8, roughness: 0.4 }); for (let k = 0; k < 14; k++) { const l = mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), cm, 0, 0, k * 0.26); l.rotation.y = k % 2 ? Math.PI / 2 : 0; l.rotation.x = Math.PI / 2 * (k % 2); CHAIN.add(l); } ZONE.add(CHAIN); CHAIN.visible = false; }
// ---------- Schilder / Einblendungen ----------
const SIGNS = {};
function addSign(k, text, w, h, col = "#ffffff", font = 150, glowK = 0.5) { const s = signMesh(text, w, h, "rgba(0,0,0,0)", col, font, { transparent: true, stroke: "#1a1008", glow: glowK }); s.visible = false; s.renderOrder = 5; ZONE.add(s); SIGNS[k] = s; return s; }
addSign("mio", "2.300.000 Blöcke", 6, 1.1, "#ffe14a", 120);
addSign("skl", "Sklaven?", 3.2, 1, "#ffffff", 170); addSign("ali", "Aliens?", 3.2, 1, "#7ef0ff", 170);
addSign("km", "Assuan → Gizeh: 800 km", 9, 1.2, "#ffe14a", 84);
addSign("kraft", "−50 % Kraft", 3.4, 0.9, "#7ef0ff", 150);
addSign("h146", "146 m", 14, 4.4, "#ffe14a", 330);
addSign("ger", "gerade", 9, 2.4, "#ffffff", 220); addSign("zig", "Zickzack", 11, 2.4, "#ffb347", 220); addSign("spi", "Spirale", 10, 2.4, "#6fd3ff", 220);
const XS = (() => { const t = canvasTex(512, 512, (c, w, h) => { c.lineCap = "round"; c.strokeStyle = "#1a0808"; c.lineWidth = 90; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(80, 80 + k * 352); c.lineTo(432, 432 - k * 352); c.stroke(); } c.strokeStyle = "#ff3344"; c.lineWidth = 62; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(80, 80 + k * 352); c.lineTo(432, 432 - k * 352); c.stroke(); } });
  const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 6; ZONE.add(m); m.visible = false; return m; })();
// Graffiti-Block (Trupp-Name in roter Farbe)
const GRAF = new THREE.Group(); { const t = canvasTex(512, 384, (c, w, h) => { blockCanvas(77, "#dccaa2", "rgba(0,0,0,0)")(c, w, h); c.fillStyle = "rgba(170,40,25,.88)"; c.strokeStyle = "rgba(170,40,25,.88)"; c.lineWidth = 9; c.lineCap = "round";
    // Kartusche + Zeichen
    c.beginPath(); c.roundRect(150, 40, 212, 120, 50); c.stroke(); const r = mulberry32(78); for (let i = 0; i < 4; i++) { const x = 185 + i * 45; c.beginPath(); c.arc(x, 95, 12, 0, 6.3); if (i % 2) c.fill(); else c.stroke(); }
    for (let i = 0; i < 8; i++) { const x = 60 + i * 52, y = 230 + (r() - 0.5) * 20; c.beginPath(); if (i % 3 === 0) { c.moveTo(x, y - 30); c.lineTo(x, y + 30); c.moveTo(x - 14, y - 10); c.lineTo(x + 14, y - 10); } else if (i % 3 === 1) { c.moveTo(x - 18, y + 20); c.quadraticCurveTo(x, y - 40, x + 18, y + 20); } else { c.arc(x, y, 16, 0.3, 5.9); } c.stroke(); }
    c.font = "40px 'Lilita One'"; c.textAlign = "center"; c.fillText("Betrunkene des Mykerinos", w / 2, 330); });
  const b = box(2.6, 1.9, 2.0, [mLime(2, 1.9), mLime(2, 1.9), mLime(2.6, 2), mLime(2.6, 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), mLime(2.6, 1.9)]); b.castShadow = b.receiveShadow = true; GRAF.add(b); }
GRAF.position.set(-PB - 22, 0.95, 46); ZONE.add(GRAF);
// Papyrus (Tagebuch des Merer)
const PAPY = new THREE.Group(); { const t = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#e6d29c"; c.fillRect(0, 0, w, h); const r = mulberry32(81); for (let i = 0; i < 1200; i++) { c.fillStyle = r() > 0.5 ? "rgba(150,120,60,.18)" : "rgba(255,245,210,.25)"; c.fillRect(r() * w, r() * h, 6, 1); }
    c.strokeStyle = "#2a1a10"; c.fillStyle = "#2a1a10"; c.lineWidth = 3.5; for (let col = 0; col < 14; col++) { const x = 30 + col * 34; for (let k = 0; k < 6; k++) { const y = 30 + k * 36; c.beginPath(); const s = Math.floor(r() * 5); if (s === 0) c.arc(x, y, 9, 0, 6.3); else if (s === 1) { c.moveTo(x - 10, y + 8); c.lineTo(x, y - 10); c.lineTo(x + 10, y + 8); } else if (s === 2) { c.moveTo(x - 11, y); c.quadraticCurveTo(x, y - 14, x + 11, y); } else if (s === 3) { c.moveTo(x, y - 11); c.lineTo(x, y + 11); c.moveTo(x - 7, y - 4); c.lineTo(x + 7, y - 4); } else c.fillRect(x - 9, y - 4, 18, 8); c.stroke(); } }
    c.strokeStyle = "#b03020"; c.lineWidth = 4; c.beginPath(); c.moveTo(14, 18); c.lineTo(14, 238); c.stroke(); });
  const p = mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); PAPY.add(p);
  for (const s of [-1, 1]) { const r = cyl(0.05, 0.05, 0.62, M("#d8c08a"), 12); r.position.set(s * 0.62, 0, 0.03); PAPY.add(r); } ZONE.add(PAPY); }
// Vögel (Ibisse)
const BIRDS = []; { const bm = M("#2a2420"); for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const b = box(0.18, 0.12, 0.6, bm); g.add(b); const w = [-1, 1].map((s) => { const q = box(0.9, 0.03, 0.3, bm); q.geometry.translate(s * 0.45, 0, 0); g.add(q); return q; }); g.userData.w = w; ZONE.add(g); BIRDS.push(g); } }
// ---------- Figuren ----------
const SK = ["#b57a50", "#a86a42", "#c58a5c", "#9a5e3a", "#b0784c", "#8e5634", "#c4906a"];
const WORK = (seed, i, o = {}) => tagShadow(makeBlock({ seed, top: SK[i % 7], sleeve: false, pants: "#f4efe2", shoe: SK[i % 7], skin: SK[i % 7], hair: "#1a1410", hairStyle: "short", headcloth: i % 3 === 0 ? "#e6dcc4" : undefined, belt: true, scale: 0.6, ...o }, ZONE));
const PL = WORK(121, 0, { headcloth: "#d63a2a", scale: 0.62 });
const BOSS = tagShadow(makeBlock({ seed: 150, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#c48a5e", hair: "#141010", wig: "#141010", collar: "#e0b030", coatLen: 0.8, scale: 0.7 }, ZONE));
const WK = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => WORK(160 + i, i));
const DOC = tagShadow(makeBlock({ seed: 180, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#b07a52", hair: "#141010", hairStyle: "bald", coatLen: 1.0, scale: 0.62 }, ZONE));
const MERER = tagShadow(makeBlock({ seed: 181, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#c08a60", hair: "#141010", wig: "#141010", collar: "#e0b030", coatLen: 1.0, scale: 0.62 }, ZONE));
const BAK = tagShadow(makeBlock({ seed: 182, top: "#f4efe2", pants: "#f4efe2", shoe: "#8a6a44", skin: "#c99a70", hair: "#141010", wig: "#141010", coatLen: 1.1, scale: 0.58 }, ZONE));
const STICK = cyl(0.04, 0.05, 1.6, M("#6a4a2a"), 6); ZONE.add(STICK);
const HAMMERS = [0, 1, 2, 3].map(() => { const h = sph(0.17, M("#3a3a3a", { roughness: 0.6 }), 10); h.scale.set(1, 0.8, 1.1); h.castShadow = true; ZONE.add(h); return h; });
const SPLINT = box(0.3, 0.55, 0.3, M("#f4f0e6")); ZONE.add(SPLINT);
const BREAD = cyl(0.05, 0.14, 0.3, M("#c88a44"), 10); ZONE.add(BREAD);
const MUG = mesh(JAR_G, mJar); MUG.scale.setScalar(0.35); ZONE.add(MUG);
// =====================================================================
// Video 121 „Wie wurden die Pyramiden gebaut?“ – Figuren, Effekte, Kamera (reine Funktion von t)
// =====================================================================
const ALL = [PL, BOSS, ...WK, DOC, MERER, BAK];
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function orbit(lt, d, c, R, y, a0, a1, fov = 50) { const a = lerp(a0, a1, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * R, y, c.z + Math.cos(a) * R); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
// Schild vor der Kamera: ndc-Position, Anteil der Bildbreite; nie über dem Titel (ndcY ≤ 0.3) oder auf den Untertiteln (ndcY ≥ 0.02)
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
// ---------- Schlitten-Mannschaft ----------
const TEAM = [PL, WK[0], WK[1], WK[2], WK[3], WK[4], WK[5], WK[6]];
const SP_ = 0.55;
function sledTeam(t, sled, z0, t0, o = {}) { const z = z0 - SP_ * (t - t0); sled.position.set(LANE, 0, z); sled.rotation.set(0, 0, 0); sled.visible = true;
  const front = V(LANE, 0.55, z - 1.8);
  TEAM.forEach((c, i) => { const row = i % 2, rank = Math.floor(i / 2), x = LANE + (row ? 0.75 : -0.75), zz = z - 3.4 - rank * 1.35; at(c, x, 0, zz, Math.PI); walkPose(c, t * 4.2 + i * 1.3, 0.55, 0); c.root.rotation.x = 0.32; c.arms.forEach((a, k) => a.rotation.set(-1.25 + Math.sin(t * 4.2 + i) * 0.08, 0, k ? -0.12 : 0.12)); c.neck.rotation.x = -0.25; c.expr = "squint"; });
  ROPES.forEach((r, k) => { const x = LANE + (k ? 0.75 : -0.75); ropeBetween(r, V(LANE + (k ? 0.4 : -0.4), 0.55, z - 1.85), V(x, 1.15, z - 3.4 - 3 * 1.35 - 0.3)); });
  // Wassergießer steht vorne auf dem Schlitten
  const w = at(WK[8], LANE, 0.36, z - 1.25, Math.PI); w.legs[0].rotation.x = -0.15; const pour = o.pour ? smooth(o.pour, o.pour + 0.5, t) : 0; w.root.rotation.x = 0.25 * pour; w.arms.forEach((a, k) => a.rotation.set(-1.0 - 0.5 * pour, 0, k ? -0.3 : 0.3)); w.neck.rotation.x = 0.4 * pour; w.expr = "neutral";
  const hp = handW(w, 0).add(handW(w, 1)).multiplyScalar(0.5); POURJAR.visible = true; POURJAR.position.copy(hp).add(V(0, -0.05, -0.15)); POURJAR.rotation.set(-2.0 * pour, 0, 0);
  const mouth = POURJAR.position.clone().add(V(0, 0.5 * Math.cos(2.0 * pour), -0.6 * Math.sin(2.0 * pour)));
  DROPS.forEach((d, i) => { const u = (t * 1.6 + i / DROPS.length) % 1; d.visible = pour > 0.6; d.position.set(mouth.x + Math.sin(i * 7.1) * 0.08, lerp(mouth.y, 0.02, u * u), mouth.z - 0.25 - u * 0.5 + Math.cos(i * 3.3) * 0.05); });
  WET.visible = pour > 0; WET.position.set(LANE, 0.02, z - 1.9); WET.scale.set(1, 1, 0.2 + 2.6 * pour);
  // Staub hinter den Füßen
  DUST.forEach((s, i) => { const u = (t * 0.35 + i / DUST.length) % 1, ri = i % 8; s.visible = true; s.position.set(LANE + (ri % 2 ? 0.75 : -0.75) + Math.sin(i * 5.3) * 0.6, 0.15 + u * 0.9, z - 3.2 - Math.floor(ri / 2) * 1.35 + u * 1.2); s.scale.setScalar(0.6 + u * 1.6); s.material.opacity = 0.32 * (1 - u); });
  return z; }
function bossYell(t, z, t0, t1) { const b = at(BOSS, LANE - 2.5, 0, z - 4.4, 2.5); const yell = IN(t0, t1, t); b.expr = yell ? "angry" : "squint"; b.talk = yell ? 0.25 + Math.abs(Math.sin(t * 13)) * 0.35 : 0;
  b.arms[1].rotation.set(-2.2 + (yell ? Math.sin(t * 9) * 0.35 : 0), 0, -0.25); b.arms[0].rotation.set(-0.3, 0, 0.5); STICK.visible = true; const h = handW(b, 1); STICK.position.copy(h).add(V(0, 0.55, 0)); STICK.rotation.set(0, 0, 0.25 + (yell ? Math.sin(t * 9) * 0.3 : 0));
  if (yell) { PL.neck.rotation.y = 0.7; PL.expr = "fear"; } return b; }
// ---------- Menge (instanziert, fern) ----------
const CROWD_N = 140;
const CR = (() => { const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 0.55, 4, 8), M("#a86a42"), CROWD_N), kilt = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.3, 0.42, 8), M("#f4efe2"), CROWD_N), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 10, 8), M("#9a5e3a"), CROWD_N);
  [body, kilt, head].forEach((m) => { m.castShadow = true; m.frustumCulled = false; ZONE.add(m); }); return { body, kilt, head }; })();
const CRD = (() => { const r = mulberry32(91); return Array.from({ length: CROWD_N }, (_, i) => ({ kind: i < 60 ? "ramp" : i < 95 ? "top" : "ground", ph: r(), sp: 0.01 + r() * 0.012, x: (r() - 0.5), z: r(), dir: r() > 0.3 ? 1 : -1 })); })();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(1, 1, 1);
function crowd(t, vis, top = TOPY) { const { body, kilt, head } = CR; body.visible = kilt.visible = head.visible = vis; if (!vis) return;
  CRD.forEach((c, i) => { let x, y, z, yaw = 0;
    if (c.kind === "ramp" && !RAMP.visible) { x = 0; y = -60; z = 0; } else if (c.kind === "ramp") { const u = c.dir > 0 ? (c.ph + t * c.sp) % 1 : 1 - (c.ph + t * c.sp) % 1; z = lerp(RZ0 - 1, TOPH + 1, u); y = rampY(z); x = c.x * (RW - 1.5); yaw = c.dir > 0 ? Math.PI : 0; }
    else if (c.kind === "top") { const hh = half(top / LH) - 1.5; x = Math.sin(c.ph * 40 + t * c.sp * 6) * hh * 0.9; z = Math.cos(c.ph * 23 + t * c.sp * 5) * hh * 0.9; y = top; yaw = c.ph * 6 + t * 0.3; }
    else { x = (c.ph - 0.5) * 90; z = 50 + c.z * 70 + Math.sin(t * c.sp * 8 + i) * 2; if (Math.abs(x - LANE) < 3) x += 6; y = 0; yaw = c.ph * 6; }
    const bob = Math.abs(Math.sin(t * 6 + i)) * 0.05; _q.setFromAxisAngle(V(0, 1, 0), yaw);
    _m.compose(V(x, y + 0.85 + bob, z), _q, _s); body.setMatrixAt(i, _m); _m.compose(V(x, y + 0.55 + bob, z), _q, _s); kilt.setMatrixAt(i, _m); _m.compose(V(x, y + 1.42 + bob, z), _q, _s); head.setMatrixAt(i, _m); });
  body.instanceMatrix.needsUpdate = kilt.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; }
// ---------- Figuren pro Szene ----------
let SZ = 0; // aktuelle Schlitten-z (für Kamera)
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); [SLED, SLED2, SLED3].forEach((s) => (s.visible = false)); ROPES.forEach((r) => (r.visible = false));
  STICK.visible = POURJAR.visible = WET.visible = SPLINT.visible = BREAD.visible = MUG.visible = PAPY.visible = false; DROPS.forEach((d) => (d.visible = false)); DUST.forEach((d) => (d.visible = false)); HAMMERS.forEach((h) => (h.visible = false)); CHIPS.forEach((c) => (c.visible = false));
  // 0–1) Schlitten-Team, Aufseher brüllt
  if (t < T.s2) { SZ = sledTeam(t, SLED, 112, 0); bossYell(t, SZ, T.aufseher, T.s1 + 0.4); }
  // 2–3) Mythos + Totale: Team weiter hinten
  if (IN(T.s2, T.s4, t)) { SZ = sledTeam(t, SLED, 112, 0); }
  // 4–5) Dorf: Bäckerin, Esser, Arzt
  if (IN(T.s4, T.s6, t)) { const b = at(BAK, VX - 4, 0, VZ - 3.2, Math.PI); b.arms.forEach((a, k) => a.rotation.set(-1.3 + Math.sin(t * 3 + k) * 0.2, 0, k ? -0.3 : 0.3)); b.neck.rotation.x = 0.35;
    const eat = [[PL, -2.8, 0.9], [WK[0], -0.6, 0.9], [WK[1], 0.9, 0.8], [WK[2], -4.4, 0.7]]; eat.forEach(([c, dx, dz], i) => { const e = at(c, VX + dx, 0, VZ + dz, Math.PI); e.expr = i % 2 ? "laugh" : "smile"; e.arms[1].rotation.set(-1.6 + Math.sin(t * 2.4 + i) * 0.45, 0, -0.15); e.talk = Math.abs(Math.sin(t * 7 + i)) * 0.25; e.neck.rotation.y = Math.sin(t * 0.8 + i) * 0.3; });
    BREAD.visible = true; BREAD.position.copy(handW(PL, 1)).add(V(0, 0.1, 0.05)); MUG.visible = true; MUG.position.copy(handW(WK[1], 1)).add(V(0, -0.05, 0.05));
    const d = at(DOC, VX + 4.2, 0, VZ + 1.2, -Math.PI / 2); d.arms.forEach((a, k) => a.rotation.set(-1.4 + Math.sin(t * 2.5 + k) * 0.1, 0, k ? 0.3 : -0.3)); d.neck.rotation.x = 0.3; d.expr = "squint";
    const p = at(WK[4], VX + 2.9, 0, VZ + 1.2, Math.PI / 2); p.arms[0].rotation.set(-1.45, 0, 0.1); p.expr = t > T.knochen ? "smile" : "fear"; SPLINT.visible = t > T.knochen - 0.3; SPLINT.position.copy(p.arms[0].localToWorld(V(0, -0.55, 0))); SPLINT.quaternion.copy(p.arms[0].getWorldQuaternion(new THREE.Quaternion())); SPLINT.scale.setScalar(0.62); }
  // 6) Steinbruch
  if (IN(T.s6, T.s7, t)) { [WK[0], WK[1], WK[2], WK[3]].forEach((c, i) => { const x = QX - 14 + i * 5 + 0.2, z = QZ - 6.4; const w = at(c, x, 0, z, Math.PI); const hit = Math.sin(t * 7 + i * 1.7); w.arms[1].rotation.set(-1.6 - hit * 1.1, 0, -0.1); w.arms[0].rotation.set(-0.9, 0, 0.2); w.root.rotation.x = 0.2; w.neck.rotation.x = 0.35; w.expr = "squint";
      const h = HAMMERS[i]; h.visible = true; h.position.copy(handW(w, 1)); if (hit < -0.85) CHIPS.slice(i * 7, i * 7 + 7).forEach((ch, k) => { ch.visible = true; const u = (t * 7 + i * 1.7) % 1; ch.position.set(x - 0.3 + Math.sin(k * 2.1) * 0.5 * (1 + u), 0.95 + Math.sin(u * 3) * 0.4 + k * 0.03, z - 0.9 + Math.cos(k * 1.7) * 0.4); }); });
    const o = at(PL, QX - 4, 0, QZ - 3.5, Math.PI + 0.6); o.arms.forEach((a, k) => a.rotation.set(-0.9, 0, k ? -0.2 : 0.2)); o.root.rotation.x = 0.2; o.expr = "squint"; }
  // 7) Granit-Boot: Ruderer
  if (IN(T.s7, T.s8, t)) { const bz = BOAT.position.z; [WK[5], WK[6], WK[7], WK[8]].forEach((c, i) => { const r = at(c, NILE_X + (i % 2 ? 1.2 : -1.2), 0.1, bz - 3 + Math.floor(i / 2) * 3.2, Math.PI); r.arms.forEach((a) => a.rotation.set(-1.2 + Math.sin(t * 3 + i) * 0.5, 0, 0)); r.root.rotation.x = 0.2 + Math.sin(t * 3 + i) * 0.15; r.expr = "squint"; }); }
  // 8) Merer mit Papyrus auf Boot 2
  if (IN(T.s8, T.s9, t)) { const b = BOAT2.position; const m = at(MERER, b.x, 0.1, b.z + 5.2, Math.PI); m.arms.forEach((a, k) => a.rotation.set(-1.25, 0, k ? 0.3 : -0.3)); m.neck.rotation.x = 0.35; m.expr = "squint"; m.talk = Math.abs(Math.sin(t * 5)) * 0.12;
    PAPY.visible = true; PAPY.position.copy(headW(MERER)).add(V(0, -0.85, -0.55)); PAPY.rotation.set(-0.35, Math.PI, 0);
    [WK[5], WK[6]].forEach((c, i) => { const r = at(c, b.x + (i ? 1.2 : -1.2), 0.1, b.z - 2, Math.PI); r.arms.forEach((a) => a.rotation.set(-1.2 + Math.sin(t * 3 + i) * 0.5, 0, 0)); }); }
  // 9–10) Schlitten + Wasser
  if (IN(T.s9, T.s11, t)) { SZ = sledTeam(t, SLED, 104, T.s9, { pour: T.wasser }); TEAM.forEach((c) => (c.expr = t > T.halb ? "smile" : "squint")); }
  // 11) Rampe: zwei Schlitten fahren hinauf
  if (IN(T.s11, T.s12, t)) { [[SLED2, 0.32, [WK[0], WK[1], WK[2], WK[3]]], [SLED3, 0.12, [WK[4], WK[5], WK[6], WK[7]]]].forEach(([s, u0, crew]) => { const u = u0 + (t - T.s11) * 0.012, z = lerp(RZ0 - 3, TOPH + 4, u), y = rampY(z); s.visible = true; s.position.set(0, y, z); s.rotation.set(RANG, 0, 0);
      crew.forEach((c, i) => { const zz = z - 3.2 - Math.floor(i / 2) * 1.3; const w = at(c, i % 2 ? 0.7 : -0.7, rampY(zz), zz, Math.PI); walkPose(w, t * 4 + i, 0.6, 0); w.root.rotation.x = 0.4; w.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); }); }); }
  // 12) Graffiti: zwei lachende Arbeiter mit Bier
  if (IN(T.s12, T.s13, t)) { const g = GRAF.position; [[WK[0], -1.9, 0.6], [WK[1], 1.9, -0.5]].forEach(([c, dx, yaw], i) => { const w = at(c, g.x + dx, 0, g.z + 1.4, yaw); w.expr = "laugh"; w.arms[1].rotation.set(-2.1 + Math.sin(t * 3 + i) * 0.2, 0, -0.2); w.root.rotation.z = Math.sin(t * 1.8 + i) * 0.08; w.closed = 0.35; });
    MUG.visible = true; MUG.position.copy(handW(WK[0], 1)); }
  // 15) Kommentarfrage
  if (IN(T.s15, T.s16, t)) { const p = at(PL, LANE - 0.6, 0, 70, 0.25); p.expr = "smile"; p.arms[1].rotation.set(-0.5, 0, -0.3); p.neck.rotation.x = -0.06; }
  // 16) Loop: wieder am Schlitten, Aufseher brüllt
  if (IN(T.s16, T.s17, t)) { SZ = sledTeam(t, SLED, 112 - SP_ * T.aufseher + SP_ * (T.aufseher2 - T.s16), T.s16); bossYell(t, SZ, T.aufseher2, T.ende + 1); }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
function fx(t) {
  Object.values(SIGNS).forEach((s) => (s.visible = false)); XS.visible = false; UFO.visible = false; CHAIN.visible = false; ZIG.visible = SPIRAL.visible = false;
  // Nil, Boote
  waterTex.offset.y = -t * 0.01;
  BOAT.position.set(NILE_X, 0.35, 80 - (t - T.s7) * 2.2); BOAT2.position.set(NILE_X + 12, 0.35, 40 - (t - T.s8) * 1.6); BOAT3.position.set(NILE_X - 14, 0.35, 220 - t * 1.2);
  [BOAT, BOAT2, BOAT3].forEach((b, i) => { b.rotation.z = Math.sin(t * 0.9 + i) * 0.025; b.position.y = 0.35 + Math.sin(t * 1.1 + i * 2) * 0.06; (b.userData.oars || []).forEach((o, k) => (o.rotation.x = Math.sin(t * 3 + i) * 0.45)); });
  // Ofen-Feuer und Rauch
  OVENS.forEach((o, i) => { const f = 0.85 + Math.sin(t * 9 + i * 2) * 0.1 + Math.sin(t * 23 + i) * 0.05; o.scale.setScalar(1.4 * f); o.userData.l.intensity = IN(T.s4, T.s6, t) ? 6 * f : 0; });
  OSMOKE.forEach((s, i) => { const u = (t * 0.12 + i / OSMOKE.length) % 1, o = Math.floor(i % 4); s.position.set(VX - 9 + o * 5 + Math.sin(t * 0.4 + i) * 0.4 * u * 4, 1.3 + u * 9, VZ - 5 + u * 3); s.scale.setScalar(1 + u * 4); s.material.opacity = 0.42 * (1 - u); });
  // Vögel (Ibisse)
  BIRDS.forEach((b, i) => { const a = t * 0.06 + i * 0.12; b.position.set(-90 + Math.cos(a) * 120 + (i % 3) * 3, 38 + Math.sin(t * 0.5 + i) * 2 + (i % 4), 100 + Math.sin(a) * 120 + Math.floor(i / 3) * 3); b.rotation.y = -a; b.userData.w.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * Math.sin(t * 9 + i) * 0.5)); });
  // Pyramide: Bauzustand
  let n = NB; if (IN(T.s13, T.s14, t)) n = Math.round(lerp(NB, NL, smooth(T.s13 + 0.3, T.s14 - 0.4, t)));
  const done = IN(T.s14, T.s15, t) || t >= T.s17; buildTo(done ? 0 : n); CASING.visible = done; RAMP.visible = !done && !IN(T.s13, T.s14, t);
  crowd(t, !done && !IN(T.s5, T.s9, t), IN(T.s13, T.s14, t) ? n * LH : TOPY);
  // 2) Mythos: Ketten, Ufo, rotes X
  if (IN(T.s2, T.s3, t)) { if (t > T.sklaven) { CHAIN.visible = true; } if (t > T.aliens) { UFO.visible = true; const k = smooth(T.aliens, T.aliens + 1.2, t); UFO.position.set(0, lerp(110, 66, k) + Math.sin(t * 2) * 0.6, 10); UFO.rotation.y = t * 1.4; UFO.userData.beam.material.opacity = 0.16 * k; if (t > T.mythos + 1.6) UFO.position.y += Math.pow(t - T.mythos - 1.6, 2) * 40; } }
}
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const tz = (z) => V(LANE, 1.5, z);
// 0) Drohne über Nil + Wüste → Sturz auf das Schlitten-Team, Aufseher brüllt
// Kamera vom Gruppen-Mittelpunkt weiter weg schieben (Figuren komplett im Bild)
const far = (c, b, h) => { const tg = b.clone().lerp(h, 0.5); return c.clone().sub(tg).multiplyScalar(2.0).add(tg); };
shot(0, T.s1, (lt, t, d) => { const z = SZ; if (t < T.aufseher - 0.3) camSpline(t, T.aufseher - 0.3, [V(-230, 95, 260), V(-120, 70, 200), V(-30, 34, 150), V(LANE + 6, 6, z - 12), V(LANE - 0.6, 2.8, z - 9.6)], [V(-40, 15, 40), V(0, 18, 40), V(LANE, 4, z), V(LANE, 1.4, z - 4), V(LANE - 1.6, 1.8, z - 4)], ease.io, 52, 44);
  else { const b = headW(BOSS), h = headW(PL); camSpline(t - T.aufseher + 0.3, T.s1 - T.aufseher + 0.3, [far(V(LANE - 0.6, 2.8, z - 9.6), b, h), far(V(LANE - 1.3, 2.4, z - 8.2), b, h)], [b.clone().lerp(h, 0.5).add(V(0, -0.5, 0))], ease.out, 54, 50); hand(t, 0.015); } }, { sun: [LANE, 0, 100], fill: 0.8, r: 22 });
// 1) Bodenkamera am Block, 2,3 Mio. Blöcke
shot(T.s1, T.s2, (lt, t, d) => { const z = SZ; camSpline(lt, d, [V(LANE - 5.5, 0.8, z + 6.5), V(LANE - 4.2, 1.0, z + 3.5)], [V(LANE, 1.4, z), V(LANE, 1.4, z - 1)], ease.sine, 50, 44); if (t > T.millionen) camSign(SIGNS.mio, 0, 0.2, 0.86, (t - T.millionen) / 0.35); }, { sun: [LANE, 0, 100], fill: 1.0, r: 14 });
// 2) Mythos: Froschperspektive auf die Pyramide, Ketten, Ufo
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [V(LANE - 14, 2.4, 76), V(LANE - 18, 3.2, 70)], [V(0, 24, 10), V(0, 30, 10)], ease.sine, 56, 54);
  CHAIN.position.copy(camera.position).add(V(0, 0, 0)); { const f = V(0, 0, -1).applyQuaternion(camera.quaternion); CHAIN.position.addScaledVector(f, 2.6).add(V(0, -0.9 + Math.sin(t * 2) * 0.05, 0)); CHAIN.rotation.set(0.2, camera.rotation.y + 0.9, Math.sin(t * 1.5) * 0.1); CHAIN.visible = t > T.sklaven && t < T.aliens + 0.6; }
  if (t > T.sklaven && t < T.aliens) camSign(SIGNS.skl, -0.3, 0.2, 0.5, (t - T.sklaven) / 0.35); if (t > T.aliens) camSign(SIGNS.ali, 0.25, 0.25, 0.5, (t - T.aliens) / 0.35);
  if (t > T.mythos + 0.9) camSign(XS, 0.25, 0.25, 0.42, (t - T.mythos - 0.9) / 0.3); }, { sun: [0, 0, 40], fill: 0, r: 60 });
// 3) Totale der Baustelle (Frage-Banner)
shot(T.s3, T.s4, (lt, t, d) => orbit(lt, d, V(0, 10, 40), 105, 38, -0.1, 0.75, 50), { sun: [0, 0, 30], r: 90 });
// 4) Flug über das Arbeiterdorf
shot(T.s4, T.s5, (lt, t, d) => camSpline(lt, d, [V(VX + 34, 30, VZ + 42), V(VX + 14, 13, VZ + 20), V(VX + 3, 5.5, VZ + 9)], [V(VX - 6, 0, VZ - 6), V(VX - 4, 1, VZ - 4), V(VX - 3, 1.2, VZ - 2)], ease.io, 50, 46), { sun: [VX, 0, VZ], fill: 0.6, r: 30 });
// 5) Brot, Bier, Arzt
shot(T.s5, T.s6, (lt, t, d) => { if (t < T.knochen - 0.2) camSpline(t - T.s5, T.knochen - 0.2 - T.s5, [V(VX - 5.5, 2.2, VZ + 6.5), V(VX - 1.4, 1.9, VZ + 5.0)], [V(VX - 2.2, 1.5, VZ + 0.6), V(VX - 0.6, 1.5, VZ + 0.6)], ease.sine, 44, 40);
  else camSpline(t - T.knochen + 0.2, T.s6 - T.knochen + 0.2, [V(VX + 4.2, 2.2, VZ + 7.6), V(VX + 3.9, 2.1, VZ + 6.6)], [V(VX + 3.4, 1.2, VZ + 1.2)], ease.sine, 44, 42); }, { sun: [VX, 0, VZ], fill: 1.2, r: 10 });
// 6) Steinbruch
shot(T.s6, T.s7, (lt, t, d) => camSpline(lt, d, [V(QX - 4, 6, QZ + 8), V(QX - 8, 3.2, QZ + 2.5)], [V(QX - 7, 0.6, QZ - 8), V(QX - 7, 1.1, QZ - 7)], ease.io, 48, 44), { sun: [QX, 0, QZ], fill: 0.6, r: 22 });
// 7) Boot mit rotem Granit auf dem Nil
shot(T.s7, T.s8, (lt, t, d) => { const b = BOAT.position; camSpline(lt, d, [V(b.x + 16, 4, b.z - 14), V(b.x + 9, 2.2, b.z - 4)], [V(b.x, 1.5, b.z), V(b.x, 1.3, b.z + 1)], ease.sine, 46, 44); if (t > T.assuan) camSign(SIGNS.km, 0, 0.22, 0.9, (t - T.assuan) / 0.35); }, { sun: [NILE_X, 0, 60], fill: 0, r: 24 });
// 8) Merer und sein Papyrus
shot(T.s8, T.s9, (lt, t, d) => { const p = PAPY.position; camSpline(lt, d, [p.clone().add(V(0.6, 0.6, -3.2)), p.clone().add(V(2.6, 1.4, -6.2))], [p.clone(), p.clone().add(V(0, 0.5, 0.3))], ease.io, 40, 46); }, { sun: [NILE_X, 0, 40], fill: 1.2, r: 14 });
// 9) Schlitten + Wasser (Seite)
shot(T.s9, T.s10, (lt, t, d) => { const z = SZ; camSpline(lt, d, [V(LANE - 8.5, 3.2, z + 4.5), V(LANE - 6.5, 2.6, z - 5.5)], [V(LANE, 1.0, z - 2.5), V(LANE, 0.8, z - 2.2)], ease.sine, 46, 42); }, { sun: [LANE, 0, 100], fill: 0.8, r: 14 });
// 10) Bodenkamera an den Kufen: nasser Sand
shot(T.s10, T.s11, (lt, t, d) => { const z = SZ; camSpline(lt, d, [V(LANE - 3.2, 0.9, z - 4.2), V(LANE - 2.6, 0.8, z - 3.4)], [V(LANE - 0.6, 0.3, z - 1.2), V(LANE - 0.6, 0.3, z - 1.0)], ease.sine, 50, 46); if (t > T.halb) camSign(SIGNS.kraft, 0, 0.22, 0.62, (t - T.halb) / 0.35); }, { sun: [LANE, 0, 100], fill: 1.0, r: 8 });
// 11) Orbit um Pyramide + Rampe, Theorien
shot(T.s11, T.s12, (lt, t, d) => { orbit(lt, d, V(0, 14, 16), 112, 44, 0.2, 1.5, 48);
  if (t > T.gerade && t < T.zickzack) camSign(SIGNS.ger, 0, 0.22, 0.4, (t - T.gerade) / 0.3);
  if (t > T.zickzack && t < T.spirale) { ZIG.visible = true; camSign(SIGNS.zig, 0, 0.22, 0.48, (t - T.zickzack) / 0.3); } if (t > T.spirale) { SPIRAL.visible = true; camSign(SIGNS.spi, 0, 0.22, 0.44, (t - T.spirale) / 0.3); } }, { sun: [0, 0, 20], r: 80 });
// 12) Graffiti „Betrunkene des Mykerinos“
shot(T.s12, T.s13, (lt, t, d) => { const g = GRAF.position; camSpline(lt, d, [V(g.x + 0.9, 1.7, g.z + 8.2), V(g.x + 0.2, 1.3, g.z + 6.6)], [V(g.x, 1.0, g.z + 1), V(g.x, 0.95, g.z + 1)], ease.sine, 46, 40); }, { sun: [g0().x, 0, 20], fill: 1.0, r: 10 });
function g0() { return GRAF.position; }
// 13) Zeitraffer: Pyramide wächst
shot(T.s13, T.s14, (lt, t, d) => camSpline(lt, d, [V(120, 22, 80), V(95, 34, 105), V(45, 44, 120)], [V(0, 18, 0), V(0, 24, 0), V(0, 26, 0)], ease.sine, 46, 46), { sun: [0, 0, 0], r: 70 });
// 14) Fertig: Froschperspektive, 146 m
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [V(34, 1.5, PB + 46), V(22, 1.2, PB + 34)], [V(0, 30, 0), V(0, 40, 0)], ease.sine, 60, 62); if (t > T.meter) camSign(SIGNS.h146, 0, 0.24, 0.5, (t - T.meter) / 0.35); }, { sun: [0, 0, PB], r: 60 });
// 15) Kommentarfrage: Arbeiter schaut in die Kamera
shot(T.s15, T.s16, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.0, 0.1, 5.2)), h.clone().add(V(0.7, 0.05, 4.4))], [h.clone().add(V(0, -0.6, 0))], ease.sine, 46, 44); hand(t, 0.01); }, { sun: [LANE, 0, 70], fill: 1.2, r: 10 });
// 16) Loop: Kran-Fahrt runter zum Aufseher
shot(T.s16, T.s17, (lt, t, d) => { const z = SZ; if (t < T.aufseher2 - 0.3) camSpline(t - T.s16, T.aufseher2 - 0.3 - T.s16, [V(LANE - 40, 40, z + 40), V(LANE + 10, 10, z - 14), V(LANE - 0.6, 2.8, z - 9.6)], [V(0, 12, 20), V(LANE, 2, z - 3), V(LANE - 1.6, 1.8, z - 4)], ease.io, 52, 44);
  else { const b = headW(BOSS), h = headW(PL); camSpline(t - T.aufseher2 + 0.3, T.s17 - T.aufseher2 + 0.3, [far(V(LANE - 0.6, 2.8, z - 9.6), b, h), far(V(LANE - 1.3, 2.4, z - 8.2), b, h)], [b.clone().lerp(h, 0.5).add(V(0, -0.5, 0))], ease.out, 54, 50); hand(t, 0.015); } }, { sun: [LANE, 0, 100], fill: 0.8, r: 22 });
// 17) Outro: Steigflug, fertige Pyramide im Abendlicht
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [V(60, 8, 140), V(40, 60, 200)], [V(0, 20, 0), V(0, 25, 0)], ease.sine, 50, 52), { sun: [0, 0, 0], r: 80 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.14; g.warm.value = 0.12; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.4;
  const lapse = IN(T.s13, T.s14, t), dusk = t >= T.s17;
  if (lapse) { const a = (t - T.s13) * 2.2; SUNDIR = V(Math.cos(a) * 80, 40 + Math.abs(Math.sin(a)) * 40, Math.sin(a) * 60); } else SUNDIR = dusk ? V(-90, 26, 40) : V(-55, 62, 48);
  cast(t); fx(t);
  skyU.warm.value = dusk ? 0.8 : lapse ? 0.3 + 0.3 * Math.sin((t - T.s13) * 2.2) : 0.05; ZONE.fog.color.set(dusk ? "#e8b886" : "#ead6ae");
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  sun.intensity = dusk ? 2.0 : 2.7; sun.color.set(dusk ? "#ffb070" : "#ffe6bc");
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 12; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); } // Schnitt-Punch + Schwebe-Roll
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s5, T.s6, t) && t > T.gleich) g.dark.value = 0.35 * smooth(T.gleich, T.gleich + 0.5, t);
  if (dusk) { g.warm.value = 0.4; g.vig.value = 0.5; }
  if (IN(T.s2, T.s3, t) && t > T.aliens) { g.flash.value = 0.25 * (1 - smooth(T.aliens, T.aliens + 0.4, t)); g.flashCol.value.set("#9fffd8"); }
  camera.near = 0.05; camera.far = 6000; camera.updateProjectionMatrix();
  bloom.strength = 0.2; bloom.threshold = 0.9;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
