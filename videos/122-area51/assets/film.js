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
// ZONE (Video 122): Area 51, Nevada. Salzsee (Groom Lake) bei (0,0,0), Startbahn entlang z bei x = RWX,
// Hangars bei x = HX, Tor + Wachhäuschen im Süden (z = GZ), Berge ringsum. Flugzeuge hoch oben für Himmelsszenen.
// Büro-/Schreibtisch-Set bei y = UGY (Innenraum), Cockpit-Set wird an die Kamera gehängt.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.35;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#e2c9a4"), 0.0016);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const UGY = -200;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
// ---------- Himmel (Tag / Abend / Nacht) ----------
const skyU = { haze: { value: new THREE.Color("#eed7b0") }, warm: { value: 0 }, night: { value: 0 }, t: { value: 0 } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform vec3 haze; uniform float warm, night, t; varying vec3 p;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5); }
      void main(){ float y=clamp(p.y,0.,1.); vec3 top=mix(vec3(0.24,0.5,0.88), vec3(0.22,0.18,0.45), warm); vec3 hz=mix(haze, vec3(1.0,0.5,0.25), warm);
      vec3 c=mix(hz, top, smoothstep(0.,0.45,y)); vec3 n=mix(vec3(0.05,0.07,0.16), vec3(0.01,0.01,0.05), smoothstep(0.,0.6,y));
      vec2 g=floor(p.xz/(p.y+0.3)*180.); float st=step(0.996,h(g))*smoothstep(0.05,0.3,y)*(0.7+0.3*sin(t*3.+h(g)*40.));
      c=mix(c, n+st, night); gl_FragColor=vec4(c,1.); }` }));
  sk.frustumCulled = false; ZONE.add(sk); }
const hemi = new THREE.HemisphereLight("#fff1d6", "#b08a5a", 0.95); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6bc", 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 400 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; ZONE.add(sun, sun.target);
let SUNDIR = V(-55, 62, 48);
function sunAt(x, y, z, r = 30) { sun.target.position.set(x, y, z); sun.position.set(x + SUNDIR.x, y + SUNDIR.y, z + SUNDIR.z); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.far = 300 + r * 2; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Texturen ----------
const dirtTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c8a77a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#b8966a", "#d4b488", "#a88a60", "#dcc298", "#9a7c56"][Math.floor(r() * 5)]; c.fillRect(r() * w, r() * h, 2, 2); } }, [80, 80]);
const saltTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#ece6da"; c.fillRect(0, 0, w, h); const r = mulberry32(5); c.strokeStyle = "rgba(150,130,110,.35)"; c.lineWidth = 1.5; for (let i = 0; i < 70; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } }, [24, 24]);
const runTex = canvasTex(128, 512, (c, w, h) => { c.fillStyle = "#4a4a4c"; c.fillRect(0, 0, w, h); const r = mulberry32(6); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#555558" : "#3e3e40"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#f2f2f2"; for (let y = 0; y < h; y += 64) c.fillRect(w / 2 - 3, y, 6, 34); c.fillRect(6, 0, 4, h); c.fillRect(w - 10, 0, 4, h); }, [1, 30]);
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
// ---------- Boden, Salzsee, Berge, Büsche ----------
const RWX = 40, HX = 75, GZ = 260;
{ const g = mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 1 }), 0, 0, 0); g.receiveShadow = true; ZONE.add(g);
  const salt = mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: saltTex, roughness: 0.6 }), -120, 0.03, -40); salt.scale.set(150, 1, 230); salt.receiveShadow = true; ZONE.add(salt);
  const I = instancer(ZONE), r = mulberry32(21), G = new THREE.ConeGeometry(1, 1, 7, 1); const mm = new THREE.MeshStandardMaterial({ color: "#9a7650", roughness: 1, flatShading: true });
  for (let i = 0; i < 140; i++) { const a = r() * 6.28, d = 520 + r() * 900, x = Math.cos(a) * d, z = Math.sin(a) * d; const s = 120 + r() * 220; I.add("mtn", G, mm, V(x, -4, z), QY(r() * 6), V(s, 40 + r() * 140, s * (0.6 + r() * 0.5)), ["#9a7650", "#8a6a48", "#a8845a", "#7a5e40"][i % 4]); }
  const bm = new THREE.MeshStandardMaterial({ color: "#7a8a52", roughness: 1 }), BG = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * 700, z = (r() - 0.5) * 700; if (Math.hypot((x + 120) / 150, (z + 40) / 230) < 1.05 || Math.abs(x - RWX) < 16 || (x > HX - 20 && x < HX + 40 && z > -80 && z < 80)) continue; const s = 0.4 + r() * 0.8; I.add("bush", BG, bm, V(x, s * 0.4, z), QY(r() * 6), V(s, s * 0.7, s), ["#7a8a52", "#8a9460", "#6a7a48"][i % 3]); }
  // Joshua-Bäume
  const tm = new THREE.MeshStandardMaterial({ color: "#6a5a44", roughness: 1 }), lm = new THREE.MeshStandardMaterial({ color: "#5a7a3a", roughness: 1 }), CY = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 600, z = 120 + r() * 260; if (Math.abs(x - RWX) < 20 || Math.abs(x) < 14) continue; const h = 2.5 + r() * 3; I.add("jt", CY, tm, V(x, 0, z), QY(r() * 6), V(0.25, h, 0.25)); for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); const p = V(x + Math.sin(a) * 0.9, h + 0.3 + r() * 0.6, z + Math.cos(a) * 0.9); I.add("jt", CY, tm, V(x, h * 0.75, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8)), V(0.16, 1.4, 0.16)); I.add("jl", BG, lm, p, QY(r() * 6), V(0.45, 0.6, 0.45)); } }
  Object.values(I.flush()).forEach((q) => (q.receiveShadow = q.castShadow = true)); }
// Startbahn + Rollweg
{ const rw = mesh(new THREE.PlaneGeometry(16, 1800).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: runTex, roughness: 0.85 }), RWX, 0.05, -300); rw.receiveShadow = true; ZONE.add(rw);
  const tw = mesh(new THREE.PlaneGeometry(HX - RWX, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#5a5a5c", roughness: 0.9 }), (RWX + HX) / 2, 0.04, 0); tw.receiveShadow = true; ZONE.add(tw);
  const apron = mesh(new THREE.PlaneGeometry(50, 160).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6a6a6c", roughness: 0.9 }), HX + 10, 0.045, 0); apron.receiveShadow = true; ZONE.add(apron); }
const RLIGHTS = []; for (let i = 0; i < 60; i++) for (const s of [-1, 1]) { const g = glow("#ffd890", 1.2, 0); g.position.set(RWX + s * 8.5, 0.3, 200 - i * 20); ZONE.add(g); RLIGHTS.push(g); }
// ---------- Hangars, Tower, Radar, Wassertank ----------
const HANG = [];
{ const wm = M("#d8d4cc", { roughness: 0.6, metalness: 0.2 }), dm = M("#8a8c90", { roughness: 0.5, metalness: 0.4 });
  for (let i = 0; i < 4; i++) { const z = -60 + i * 34, g = new THREE.Group(); g.position.set(HX + 22, 0, z);
    const back = box(22, 12, 26, wm); back.position.set(6, 6, 0); g.add(back); const roof = mesh(new THREE.CylinderGeometry(13, 13, 22, 28, 1, false, 0, Math.PI), wm); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.position.set(6, 12, 0); roof.scale.set(1, 1, 0.42); g.add(roof);
    const door = box(0.4, 11, 24, dm); door.position.set(-5.2, 5.5, 0); g.add(door); g.userData.door = door; const inn = box(0.2, 11, 24, M("#1a1a1e")); inn.position.set(-5.12, 5.5, 0); g.add(inn);
    g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ZONE.add(g); HANG.push(g); }
  plain(4, 14, 4, wm, HX + 8, 7, 90); plain(6.5, 3, 6.5, M("#2a3a4a", { metalness: 0.6, roughness: 0.2 }), HX + 8, 15.5, 90); plain(7, 0.4, 7, wm, HX + 8, 17.2, 90);
  const tank = cyl(4, 4, 6, M("#c8c4bc", { metalness: 0.3 }), 24); tank.position.set(HX + 40, 14, 110); tank.castShadow = true; ZONE.add(tank); for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { const l = cyl(0.25, 0.25, 11, M("#8a8c90"), 6); l.position.set(HX + 40 + dx, 5.5, 110 + dz); ZONE.add(l); } }
const RADAR = new THREE.Group(); { const d = mesh(new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3), M("#e8e8ea", { side: THREE.DoubleSide, metalness: 0.4, roughness: 0.4 })); d.rotation.x = Math.PI / 2.4; d.position.y = 9; RADAR.add(d); const p = cyl(0.5, 0.8, 9, M("#9a9ca0"), 10); p.position.y = 4.5; RADAR.add(p); RADAR.position.set(HX + 30, 0, 140); RADAR.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(RADAR); }
// ---------- Zaun, Tor, Wachhäuschen, Schilder ----------
{ const pm = M("#8a8c90", { metalness: 0.5 }); for (let i = 0; i < 40; i++) { const p = cyl(0.06, 0.06, 2.4, pm, 6); p.position.set(-60 + i * 4, 1.2, GZ); ZONE.add(p); }
  const fm = new THREE.MeshStandardMaterial({ color: "#a0a4a8", transparent: true, opacity: 0.35, side: THREE.DoubleSide, metalness: 0.6 }); for (const [x0, x1] of [[-60, -6], [6, 100]]) { const f = mesh(new THREE.PlaneGeometry(x1 - x0, 2.2), fm, (x0 + x1) / 2, 1.2, GZ); ZONE.add(f); }
  plain(3, 2.6, 3, M("#e8e4da"), 9, 1.3, GZ - 2); plain(3.4, 0.25, 3.4, M("#3a3c40"), 9, 2.7, GZ - 2);
  const bar = box(11, 0.18, 0.18, M("#e43a3a")); bar.position.set(1, 1.1, GZ + 0.2); ZONE.add(bar); }
const WARN = signMesh("SPERRGEBIET\nBetreten verboten!\nSchusswaffengebrauch erlaubt", 4.2, 2.6, "#f4f2ea", "#b81e1e", 92, { border: "#b81e1e" });
WARN.position.set(-4.5, 2.4, GZ + 8); WARN.castShadow = true; ZONE.add(WARN); { const p = cyl(0.07, 0.07, 1.6, M("#5a5c60"), 6); p.position.set(-4.5, 0.8, GZ + 7.98); ZONE.add(p); }
const WARN2 = signMesh("ACHTUNG\nMilitärisches Gelände", 3, 1.5, "#f4f2ea", "#1a1a1a", 100, { border: "#1a1a1a" }); WARN2.position.set(-14, 1.8, GZ + 30); WARN2.rotation.y = 0.3; ZONE.add(WARN2);
// Sensor im Boden (blinkt)
const SENSOR = new THREE.Group(); { const b = box(0.5, 0.25, 0.5, M("#5a5a52")); b.position.y = 0.12; SENSOR.add(b); const l = glow("#ff3344", 0.6, 1); l.position.y = 0.32; SENSOR.add(l); SENSOR.userData.l = l; SENSOR.position.set(3.5, 0, GZ + 18); SENSOR.scale.setScalar(2.2); ZONE.add(SENSOR); }
// ---------- Fahrzeuge ----------
function pickup() { const g = new THREE.Group(); const wm = M("#f2f2f0", { roughness: 0.35, metalness: 0.3 }), tm = M("#1a1a1c", { roughness: 0.8 });
  const body = box(2.0, 0.8, 4.8, wm, 0.12); body.position.y = 0.85; g.add(body); const cab = box(1.9, 0.75, 1.8, wm, 0.12); cab.position.set(0, 1.6, -0.5); g.add(cab); const win = box(1.92, 0.5, 1.4, M("#2a3a4a", { metalness: 0.6, roughness: 0.1 })); win.position.set(0, 1.65, -0.5); g.add(win);
  for (const [x, z] of [[-1, -1.5], [1, -1.5], [-1, 1.5], [1, 1.5]]) { const w = cyl(0.42, 0.42, 0.3, tm, 16); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); }
  const lb = box(1.2, 0.15, 0.3, M("#ffb020", { emissive: "#ff8a00", emissiveIntensity: 1.2 })); lb.position.set(0, 2.05, -0.5); g.add(lb);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const TRUCKS = [pickup(), pickup()];
const DUSTP = []; for (let i = 0; i < 20; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#d8bc90", transparent: true, opacity: 0.4, depthWrite: false })); ZONE.add(s); DUSTP.push(s); }
// Flugzeug-Baukasten
const mWhite = M("#f4f4f2", { roughness: 0.35, metalness: 0.2 }), mSilver = M("#d8dce2", { roughness: 0.18, metalness: 0.95 }), mBlack = M("#16161a", { roughness: 0.55, metalness: 0.3, flatShading: true });
function airliner(stripe) { const g = new THREE.Group(); const f = mesh(new THREE.CapsuleGeometry(1.5, 16, 8, 20), mWhite); f.rotation.x = Math.PI / 2; g.add(f);
  const st = mesh(new THREE.CylinderGeometry(1.52, 1.52, 15, 20, 1, true, Math.PI * 0.42, Math.PI * 0.16), M(stripe, { side: THREE.DoubleSide })); st.rotation.x = Math.PI / 2; st.rotation.y = Math.PI / 2; g.add(st); const st2 = st.clone(); st2.rotation.y = -Math.PI / 2; g.add(st2);
  const w = box(26, 0.3, 3.4, mWhite); w.position.set(0, -0.4, 0.5); g.add(w); const tw = box(8, 0.2, 1.6, mWhite); tw.position.set(0, 0.4, 8.6); g.add(tw); const fin = box(0.25, 3.4, 2.4, mWhite); fin.position.set(0, 2.2, 8.4); g.add(fin);
  for (const s of [-1, 1]) { const e = cyl(0.55, 0.55, 2.4, M("#9a9ca0", { metalness: 0.6 }), 14); e.rotation.x = Math.PI / 2; e.position.set(s * 5, -1.0, -0.4); g.add(e); }
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const wdw = box(0.05, 0.3, 0.3, M("#22303e")); wdw.position.set(s * 1.5, 0.35, -6 + i * 0.95); g.add(wdw); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); return g; }
const AIRLINER = airliner("#2a5aa8"), JANET = airliner("#c8282a");
const U2 = new THREE.Group(); { const f = mesh(new THREE.CapsuleGeometry(0.55, 10, 6, 16), mSilver); f.rotation.x = Math.PI / 2; U2.add(f); const w = box(32, 0.14, 1.8, mSilver); w.position.set(0, 0, -0.5); U2.add(w);
  const fin = box(0.14, 2.2, 1.6, mSilver); fin.position.set(0, 1.2, 5.2); U2.add(fin); const tp = box(5, 0.1, 1.1, mSilver); tp.position.set(0, 0.3, 5.3); U2.add(tp); const cp = mesh(new THREE.SphereGeometry(0.5, 16, 10), M("#3a5a7a", { metalness: 0.7, roughness: 0.1 })); cp.position.set(0, 0.45, -3.6); cp.scale.set(0.9, 0.8, 1.6); U2.add(cp);
  const gl = glow("#fff6d8", 9, 0); U2.add(gl); U2.userData.glint = gl; U2.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(U2); }
const STEALTH = new THREE.Group(); { const sh = new THREE.Shape(); sh.moveTo(0, -7); sh.lineTo(6.5, 4.5); sh.lineTo(2.5, 3.2); sh.lineTo(0, 4.4); sh.lineTo(-2.5, 3.2); sh.lineTo(-6.5, 4.5); sh.lineTo(0, -7);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.4, bevelSegments: 1 }); g.rotateX(Math.PI / 2); const m = mesh(g, mBlack); STEALTH.add(m); const ck = mesh(new THREE.ConeGeometry(1.2, 4, 4, 1), mBlack); ck.rotation.x = -Math.PI / 2; ck.position.set(0, 0.7, -3); ck.scale.set(1, 1, 0.45); STEALTH.add(ck);
  for (const s of [-1, 1]) { const f = box(0.12, 1.8, 1.6, mBlack); f.position.set(s * 1.4, 1.2, 3.6); f.rotation.z = s * 0.6; STEALTH.add(f); const n = glow(s > 0 ? "#39ff88" : "#ff3344", 0.9, 0.9); n.position.set(s * 6.4, 0.2, 4.4); STEALTH.add(n); } ZONE.add(STEALTH); }
// ---------- Ufo + Alien ----------
const UFO = new THREE.Group(); { const m = M("#c9d2dc", { metalness: 0.9, roughness: 0.25 }); const d = mesh(new THREE.SphereGeometry(1, 40, 16), m); d.scale.set(7, 1.4, 7); UFO.add(d);
  const dome = mesh(new THREE.SphereGeometry(2.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#7ef0ff", emissive: "#2ad0ff", emissiveIntensity: 0.8, transparent: true, opacity: 0.8, roughness: 0.1 })); dome.position.y = 0.9; UFO.add(dome);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; const l = sph(0.32, NEON(k % 2 ? "#39ff88" : "#ffe14a", 2.5), 10); l.position.set(Math.cos(a) * 6.3, -0.2, Math.sin(a) * 6.3); UFO.add(l); }
  const beam = mesh(new THREE.CylinderGeometry(2, 9, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#9fffd8", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.position.y = -20; UFO.add(beam); UFO.userData.beam = beam;
  const ul = new THREE.PointLight("#6fffc8", 0, 60, 1.2); ul.position.y = -6; UFO.add(ul); UFO.userData.l = ul; }
ZONE.add(UFO); UFO.visible = false;
// ---------- Innenraum (Büro, y = UGY): Schreibtisch, Akte, Fernseher, Aktenschrank ----------
const OFF = new THREE.Group(); OFF.position.set(0, UGY, 0); ZONE.add(OFF);
const offL = new THREE.PointLight("#ffe2b0", 0, 18, 1.4); offL.position.set(0, UGY + 3.4, 0.5); ZONE.add(offL);
{ const wall = M("#6a7a72", { roughness: 0.9 }), floor = M("#4a3a2c", { roughness: 0.8 }); plain(14, 0.2, 10, floor, 0, -0.1, 0, OFF); plain(14, 5, 0.2, wall, 0, 2.5, -4, OFF); plain(0.2, 5, 10, wall, -7, 2.5, 0, OFF); plain(0.2, 5, 10, wall, 7, 2.5, 0, OFF);
  plain(3.2, 0.12, 1.6, M("#5a3a22", { roughness: 0.6 }), 0, 1.0, 0, OFF); for (const [x, z] of [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]]) plain(0.1, 1.0, 0.1, M("#3a2618"), x, 0.5, z, OFF);
  const lamp = cyl(0.05, 0.25, 0.3, M("#2a5a3a", { metalness: 0.4 }), 16); lamp.position.set(1.1, 1.45, -0.4); OFF.add(lamp); const lg = glow("#ffe2b0", 1.2, 0.6); lg.position.set(1.1, 1.3, -0.4); OFF.add(lg);
  // Aktenschrank
  plain(1.2, 2.4, 0.9, M("#7a7c80", { metalness: 0.5, roughness: 0.4 }), 4.5, 1.2, -3.3, OFF); for (let k = 0; k < 4; k++) plain(1.0, 0.45, 0.05, M("#8a8c90", { metalness: 0.5 }), 4.5, 0.4 + k * 0.56, -2.82, OFF);
  const flag = signMesh("TOP SECRET", 3, 0.8, "#1a1a1a", "#e8e4d8", 150); flag.position.set(-2.5, 3.4, -3.88); OFF.add(flag); }
const DRAWER = plain(1.0, 0.45, 0.85, M("#8a8c90", { metalness: 0.5 }), 4.5, 1.52, -3.0, OFF);
const FILE = new THREE.Group(); { const t = canvasTex(512, 680, (c, w, h) => { c.fillStyle = "#f2ead6"; c.fillRect(0, 0, w, h); c.font = "38px 'Lilita One'"; c.fillStyle = "#222"; c.fillText("CIA – AKTE", 40, 70); c.fillText("Projekt AQUATONE", 40, 120);
    const r = mulberry32(61); for (let i = 0; i < 13; i++) { const y = 175 + i * 36; c.fillStyle = "#3a3a3a"; c.fillRect(40, y, 420 * (0.5 + r() * 0.5), 8); if (r() > 0.45) { c.fillStyle = "#0c0c0c"; c.fillRect(60 + r() * 120, y - 10, 140 + r() * 160, 26); } } });
  const p = mesh(new THREE.PlaneGeometry(0.9, 1.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); FILE.add(p); FILE.position.set(-0.4, UGY + 1.07, 0.1); FILE.rotation.y = 0.15; ZONE.add(FILE); }
function stamp(text, col) { const t = canvasTex(512, 200, (c, w, h) => { c.strokeStyle = col; c.lineWidth = 14; c.strokeRect(12, 12, w - 24, h - 24); c.font = "110px 'Lilita One'"; c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 6); });
  const m = mesh(new THREE.PlaneGeometry(0.75, 0.29).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 4; ZONE.add(m); m.visible = false; return m; }
const STAMP1 = stamp("GEHEIM", "#c81e1e"), STAMP2 = stamp("2013: ES GIBT SIE", "#1e7a2e");
// Röhrenfernseher (1989)
const TV = new THREE.Group(); { const b = box(1.6, 1.3, 1.2, M("#5a4a3a", { roughness: 0.6 }), 0.12); TV.add(b); const tvTex = canvasTex(512, 400, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); g.addColorStop(0, "#5a7aa8"); g.addColorStop(1, "#0a1428"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "#c8d4e0"; c.beginPath(); c.ellipse(w / 2, h * 0.45, 150, 38, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(w / 2, h * 0.38, 60, 40, 0, Math.PI, 0); c.fill(); c.fillStyle = "#ffe14a"; c.font = "64px 'Lilita One'"; c.textAlign = "center"; c.fillText("UFO-ARBEIT?", w / 2, h * 0.8); c.font = "40px 'Lilita One'"; c.fillStyle = "#fff"; c.fillText("TV-Interview 1989", w / 2, h * 0.94);
      c.fillStyle = "rgba(255,255,255,.06)"; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2); });
  const s = mesh(new THREE.PlaneGeometry(1.25, 0.98), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false })); s.position.z = 0.605; TV.add(s); for (const k of [-1, 1]) { const a = cyl(0.015, 0.015, 0.9, M("#9a9ca0", { metalness: 0.8 }), 6); a.position.set(k * 0.3, 1.0, 0); a.rotation.z = k * 0.5; TV.add(a); }
  TV.position.set(-3.6, UGY + 1.62, -2.6); TV.rotation.y = 0.35; ZONE.add(TV); plain(2.2, 1.0, 1.4, M("#5a3a22"), -3.6, 0.5, -2.6, OFF); }
// ---------- Cockpit (an die Kamera gehängt) ----------
const COCK = new THREE.Group(); { const dm = M("#2a2c30", { roughness: 0.7 }), fm = M("#3a3c42", { roughness: 0.6 });
  const dash = box(3.2, 0.7, 0.7, dm, 0.08); dash.position.set(0, -0.95, -1.5); COCK.add(dash);
  for (let i = 0; i < 8; i++) { const g = cyl(0.11, 0.11, 0.04, M("#111"), 20); g.rotation.x = Math.PI / 2 - 0.4; g.position.set(-1.1 + (i % 4) * 0.32, -0.72 + Math.floor(i / 4) * 0.22 - 0.15, -1.14); COCK.add(g); const n = box(0.012, 0.08, 0.01, M("#f4f4f0")); n.position.copy(g.position).add(V(0, 0.02, 0.03)); n.rotation.z = i * 0.7; COCK.add(n); }
  for (const s of [-1, 1]) { const p = box(0.18, 2.2, 0.2, fm); p.position.set(s * 1.05, 0.15, -1.6); p.rotation.z = s * -0.25; COCK.add(p); }
  const top = box(3.4, 0.25, 1.6, fm); top.position.set(0, 1.15, -1.1); COCK.add(top); const yoke = box(0.5, 0.08, 0.08, M("#1a1a1a")); yoke.position.set(-0.55, -0.65, -0.95); COCK.add(yoke); COCK.userData.yoke = yoke;
  COCK.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); ZONE.add(COCK); COCK.visible = false; }
// ---------- Schilder ----------
const SIGNS = {};
function addSign(k, text, w, h, col = "#ffffff", font = 150, glowK = 0.5) { const s = signMesh(text, w, h, "rgba(0,0,0,0)", col, font, { transparent: true, stroke: "#100c14", glow: glowK }); s.visible = false; s.renderOrder = 5; s.material.depthTest = false; ZONE.add(s); SIGNS[k] = s; return s; }
addSign("ufo", "UFO?!", 3, 1, "#7ef0ff", 200);
addSign("ali", "Aliens?", 3.2, 1, "#39ff88", 170);
addSign("y55", "1955", 3, 1, "#ffe14a", 220);
addSign("janet", "„Janet“", 3, 1, "#ff6a6a", 200);
addSign("u2", "U-2 · 20 km hoch", 6, 1.1, "#ffe14a", 130);
addSign("k6", "6 km", 2.4, 0.8, "#ffffff", 180); addSign("k20", "20 km", 2.4, 0.8, "#ffe14a", 180);
addSign("half", "50 % der Ufos", 5, 1.1, "#7ef0ff", 140);
addSign("mio", "2.000.000 Zusagen", 6, 1.1, "#ffe14a", 120); addSign("real", "gekommen: ein paar Tausend", 7, 1.1, "#ffffff", 84);
addSign("lazar", "Beweise: keine", 5, 1.1, "#ff6a6a", 150);
const XS = (() => { const t = canvasTex(512, 512, (c) => { c.lineCap = "round"; for (const [col, lw] of [["#1a0808", 90], ["#ff3344", 62]]) { c.strokeStyle = col; c.lineWidth = lw; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(80, 80 + k * 352); c.lineTo(432, 432 - k * 352); c.stroke(); } } });
  const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 6; ZONE.add(m); m.visible = false; return m; })();
// Ufo-Meldungen (fliegende Zettel)
const PAPERS = []; { const t = canvasTex(256, 330, (c, w, h) => { c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, w, h); c.fillStyle = "#b81e1e"; c.font = "44px 'Lilita One'"; c.fillText("UFO!", 20, 54); c.fillStyle = "#555"; for (let i = 0; i < 8; i++) c.fillRect(20, 80 + i * 28, 200 - (i % 3) * 30, 8); });
  const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }); for (let i = 0; i < 26; i++) { const p = mesh(new THREE.PlaneGeometry(0.42, 0.55), m); ZONE.add(p); PAPERS.push(p); } }
// ---------- Figuren ----------
const PL = tagShadow(makeBlock({ seed: 220, top: "#f4f2ee", pants: "#1c2236", shoe: "#111", skin: "#f0c8a4", hair: "#6a4a2a", officerCap: true, capCol: "#1c2236", suit: true, tie: "#1c2236", scale: 0.6 }, ZONE));
const COP = tagShadow(makeBlock({ seed: 221, top: "#f4f2ee", pants: "#1c2236", shoe: "#111", skin: "#e2b08c", hair: "#2a1a12", officerCap: true, capCol: "#1c2236", suit: true, tie: "#1c2236", mustache: true, scale: 0.6 }, ZONE));
const AGENT = tagShadow(makeBlock({ seed: 222, top: "#16161a", pants: "#16161a", shoe: "#0a0a0a", skin: "#e8bc98", hair: "#141010", suit: true, tie: "#0a0a0a", glasses: "#0a0a0a", scale: 0.64 }, ZONE));
const GUARD = [223, 224].map((s, i) => tagShadow(makeBlock({ seed: s, top: "#b8a072", pants: "#8a7a56", shoe: "#3a2a1a", skin: i ? "#8d5a3c" : "#e8b896", hair: "#2a1a12", glasses: "#0a0a0a", armyHelmet: undefined, scale: 0.62 }, ZONE)));
const ALIEN = tagShadow(makeBlock({ seed: 225, top: "#9aa8a4", pants: "#9aa8a4", shoe: "#9aa8a4", skin: "#a8c4b0", hair: "#a8c4b0", hairStyle: "bald", sleeve: false, scale: 0.5 }, ZONE));
const FANS = [0, 1, 2, 3, 4, 5].map((i) => tagShadow(makeBlock({ seed: 230 + i, top: ["#ff6fa8", "#2e86c1", "#39b54a", "#ffb020", "#8e44ad", "#e74c3c"][i], pants: ["#2c3446", "#e8d8b0", "#1c1c20"][i % 3], shoe: "#f4f2ee", skin: i % 2 ? "#a8e8a0" : ["#f6d2b0", "#c48a5e", "#8d5a3c"][i % 3], hair: ["#d8b060", "#1a1410", "#6a4a2a"][i % 3], hairStyle: ["bun", "short", "curls"][i % 3], scale: 0.58 }, ZONE)));
const MIC = box(0.08, 0.14, 0.08, M("#1a1a1a")); ZONE.add(MIC);
const FANSIGN = signMesh("STORM AREA 51", 1.6, 0.6, "#f4f2ea", "#1a1a1a", 120, { border: "#2e86c1" }); ZONE.add(FANSIGN);
// Video 122 „Area 51“ – Figuren, Effekte, Kamera (reine Funktion von t)
function show(c) { c.root.visible = true; resetPose(c); c.neck.scale.setScalar(c.o.headScale || 1.32); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); c.closed = 0; c.talk = 0; c.expr = "neutral"; }
function at(c, x, y, z, yaw) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; return c; }
const headW = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, HC, 0)); };
const handW = (c, i = 1) => { c.root.updateMatrixWorld(true); return c.arms[i].localToWorld(V(0, -1.0, 0.05)); };
const IN = (a, b, t) => t >= a && t < b;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function orbit(lt, d, c, R, y, a0, a1, fov = 50) { const a = lerp(a0, a1, ease.sine(clamp(lt / d))); camera.position.set(c.x + Math.sin(a) * R, y, c.z + Math.cos(a) * R); camera.up.set(0, 1, 0); camera.lookAt(c); camera.fov = fov; camera.updateProjectionMatrix(); }
// Schild vor der Kamera: ndc-Position, Anteil der Bildbreite; nie über dem Titel (ndcY ≤ 0.3) oder auf den Untertiteln (ndcY ≥ 0.02)
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
// ---------- Orte ----------
const CP = V(0, 600, 0); // Cockpit (Pilotenauge) hoch über der Wüste, Flug Richtung −z
const seatPL = CP.clone().add(V(-0.55, 0, 0.3)), seatCOP = CP.clone().add(V(0.75, 0, 0.3));
function worldSign(s, p, w) { s.position.copy(p); s.quaternion.copy(camera.quaternion); s.scale.setScalar(w / s.geometry.parameters.width); s.visible = true; }
function cockpit(t) { COCK.visible = true; COCK.position.copy(CP); COCK.rotation.set(0, 0, Math.sin(t * 0.6) * 0.02);
  const p = at(PL, seatPL.x, seatPL.y - 1.62, seatPL.z, Math.PI); p.arms.forEach((a, k) => a.rotation.set(-1.25, 0, k ? -0.15 : 0.15)); p.legs.forEach((l) => (l.rotation.x = -1.4)); p.root.position.y += 0.45;
  const c = at(COP, seatCOP.x, seatCOP.y - 1.62, seatCOP.z, Math.PI); c.arms.forEach((a, k) => a.rotation.set(-1.2, 0, k ? -0.15 : 0.15)); c.legs.forEach((l) => (l.rotation.x = -1.4)); c.root.position.y += 0.45; }
// ---------- Figuren pro Szene ----------
function cast(t) {
  ALL.forEach((c) => (c.root.visible = false)); COCK.visible = false; MIC.visible = false; FANSIGN.visible = false; TRUCKS.forEach((v) => (v.visible = false)); DUSTP.forEach((d) => (d.visible = false));
  if (t < T.s2 || IN(T.s15, T.s17, t)) { cockpit(t);
    if (IN(T.s1, T.s2, t) || IN(T.s15, T.s16, t)) { // PL dreht sich, Funkgerät am Mund
      PL.neck.rotation.y = IN(T.s15, T.s16, t) ? 0.5 : 0.25; PL.arms[1].rotation.set(-2.4, 0, -0.5); MIC.visible = true; MIC.position.copy(handW(PL, 1)).add(V(0, 0.08, -0.05)); PL.talk = IN(T.s1, T.s2, t) ? 0.15 + Math.abs(Math.sin(t * 12)) * 0.3 : 0; PL.expr = IN(T.s15, T.s16, t) ? "smile" : "shock";
      COP.neck.rotation.y = -0.6; COP.expr = "laugh"; }
    else { PL.root.visible = false; PL.expr = t > T.silbernes || t > T.glaenzt && t > T.s16 ? "shock" : "neutral"; COP.expr = "smile"; } }
  // 2) Alien im Strahl (Nacht)
  if (IN(T.s2, T.s3, t)) { const k = smooth(T.aliens, T.aliens + 1.4, t); const a = at(ALIEN, HX - 8, lerp(5, 0, k), 30, -Math.PI / 2); a.arms.forEach((q, i) => q.rotation.set(-0.5, 0, i ? -0.9 : 0.9)); a.expr = "smile"; a.root.rotation.y = -Math.PI / 2 + Math.sin(t) * 0.2; }
  // 6) Wachen + Pick-ups
  if (IN(T.s6, T.s7, t)) { const v = TRUCKS[0]; v.visible = true; const k = smooth(T.pickups - 1.5, T.pickups + 1.5, t); v.position.set(lerp(-30, 14, k), 0, GZ + 46); v.rotation.y = Math.PI / 2;
    DUSTP.forEach((d, i) => { const u = (t * 0.7 + i / DUSTP.length) % 1; d.visible = true; d.position.set(v.position.x - 2.5 - u * 6, 0.4 + u * 1.5, GZ + 46 + Math.sin(i * 3.3) * 1.2); d.scale.setScalar(1 + u * 3); d.material.opacity = 0.4 * (1 - u) * (k < 1 ? 1 : 0.3); });
    const g = at(GUARD[0], 12, 0, GZ + 43.6, Math.PI * 0.95); g.expr = "squint"; g.arms.forEach((a, i) => a.rotation.set(-0.3, 0, i ? -0.3 : 0.3)); TRUCKS[1].visible = true; TRUCKS[1].position.set(18, 0, GZ - 6); TRUCKS[1].rotation.y = 0.4; }
  // 7) Janet: Arbeiter steigen aus
  if (IN(T.s7, T.s8, t)) { [GUARD[1], COP, AGENT].forEach((c, i) => { const u = clamp((t - T.janet - i * 0.4) / 3); const w = at(c, RWX - 10 + u * 6, 0, -40 + i * 1.6, Math.PI / 2); if (u > 0 && u < 1) walkPose(w, t * 6 + i, 0.8, 0.8); }); }
  // 11) Agent: psst + Schublade
  if (IN(T.s11, T.s12, t)) { const a = at(AGENT, 3.0, UGY, -1.6, -0.5); a.expr = "squint"; const k = smooth(T.s11 + 0.4, T.s11 + 1.0, t); a.arms[1].rotation.set(-2.6 * k, 0, 0.35 * k); a.neck.rotation.x = 0.05; a.closed = 0.2; }
  // 14) Storm Area 51: kleine Gruppe am Tor
  if (IN(T.s14, T.s15, t)) { FANS.forEach((c, i) => { const naruto = i % 3 === 0; const x = -6 + i * 2.2, z = GZ + 7 + (i % 2) * 1.5 - (naruto ? smooth(T.gekommen, T.s15, t) * 2 : 0); const f = at(c, x, 0, z, Math.PI + Math.sin(i) * 0.3); f.expr = i % 2 ? "laugh" : "smile";
      if (naruto) { f.root.rotation.x = 0.5; f.arms.forEach((a) => a.rotation.set(1.2, 0, 0)); walkPose(f, t * 9 + i, 0.9, 0); f.arms.forEach((a) => a.rotation.set(1.2, 0, 0)); } else f.arms[1].rotation.set(-2.6 + Math.sin(t * 5 + i) * 0.3, 0, -0.2); });
    FANSIGN.visible = true; FANSIGN.position.copy(handW(FANS[1], 1)).add(V(0, 0.45, 0)); FANSIGN.rotation.set(0, Math.PI, 0);
    const g = at(GUARD[1], 9, 0, GZ - 4, 0); g.expr = "squint"; g.arms.forEach((a, i) => a.rotation.set(-0.2, 0, i ? -0.25 : 0.25)); }
  ALL.forEach((c) => { if (c.root.visible) faceUpdate(c, t); });
}
const ALL = [PL, COP, AGENT, ...GUARD, ALIEN, ...FANS];
function fx(t) {
  Object.values(SIGNS).forEach((s) => (s.visible = false)); XS.visible = false; UFO.visible = false; STAMP1.visible = STAMP2.visible = false;
  // U-2 hoch oben (Himmelsszenen) / am Boden
  U2.visible = false; U2.userData.glint.material.opacity = 0; AIRLINER.visible = false; JANET.visible = false; STEALTH.visible = false;
  if (t < T.s2 || IN(T.s16, T.s17, t)) { U2.visible = true; U2.position.set(CP.x - 60 + (t % 40) * 2.5, CP.y + 380, CP.z - 1400); U2.rotation.set(0, Math.PI / 2 - 0.3, 0); const g = 0.65 + 0.35 * Math.sin(t * 2.3); U2.userData.glint.material.opacity = g; U2.userData.glint.scale.setScalar(70 + 30 * Math.sin(t * 3.1)); }
  SENSOR.userData.l.material.opacity = 0.4 + 0.6 * (Math.sin(t * 6) > 0 ? 1 : 0);
  RLIGHTS.forEach((g, i) => (g.material.opacity = NIGHT(t) ? 0.9 : 0));
  // Papiere
  PAPERS.forEach((p, i) => { p.visible = IN(T.s10, T.s11, t); if (!p.visible) return; const u = clamp((t - T.s10) * 0.35 + (i % 7) * 0.06); const a = i * 2.4 + t * 1.5; p.position.set(Math.sin(a) * (1.8 - u * 1.2) + (i % 3) * 0.2 - 0.3, UGY + 4 - u * 2.9 + (i % 5) * 0.12, Math.cos(a) * (1.2 - u * 0.8)); p.rotation.set(-Math.PI / 2 * u + Math.sin(a) * 0.6 * (1 - u), a * (1 - u), Math.cos(a) * 0.5 * (1 - u)); });
  // Schublade + Stempel
  DRAWER.position.z = -3.0 + 0.6 * (IN(T.s11, T.s12, t) ? smooth(T.schwieg, T.schwieg + 0.5, t) - smooth(T.mythos2, T.mythos2 + 0.5, t) : 0);
  if (IN(T.s5, T.s6, t)) { STAMP1.visible = true; STAMP1.position.copy(FILE.position).add(V(0.05, 0.012, -0.25)); STAMP1.rotation.set(0, 0.15 - 0.2, 0); STAMP1.scale.setScalar(1 + 2 * (1 - smooth(T.s5, T.s5 + 0.25, t)));
    if (t > T.zugegeben) { STAMP2.visible = true; STAMP2.position.copy(FILE.position).add(V(0.05, 0.014, 0.25)); STAMP2.rotation.set(0, 0.15 + 0.1, 0); STAMP2.scale.setScalar(1 + 2 * (1 - smooth(T.zugegeben, T.zugegeben + 0.25, t))); } }
  // Hangar-Tor 1 geht auf (U-2)
  HANG.forEach((h, i) => (h.userData.door.position.y = 5.5 + (i === 1 && IN(T.s8, T.s9, t) ? 10.5 * smooth(T.s8 - 0.2, T.s8 + 0.6, t) : 0)));
  if (IN(T.s8, T.s9, t)) { U2.visible = true; const k = smooth(T.s8 + 0.8, T.s9, t); U2.position.set(HANG[1].position.x + 2 - k * 30, 1.2, HANG[1].position.z); U2.rotation.set(0, -Math.PI / 2, 0); }
  // 9) Höhenvergleich: Diagramm-Maßstab
  if (IN(T.s9, T.s10, t)) { AIRLINER.visible = true; AIRLINER.scale.setScalar(30); AIRLINER.position.set(-200 + (t - T.s9) * 30, 600, 0); AIRLINER.rotation.set(0, -Math.PI / 2, 0); U2.visible = true; U2.scale.setScalar(36); U2.position.set(200 - (t - T.s9) * 40, 2000, 0); U2.rotation.set(0, Math.PI / 2, 0);
    U2.userData.glint.material.opacity = t > T.glaenzte ? 0.9 : 0.2; U2.userData.glint.scale.setScalar(t > T.glaenzte ? 26 + Math.sin(t * 4) * 6 : 10); } else { U2.scale.setScalar(1); AIRLINER.scale.setScalar(1); }
  // 7) Janet landet
  if (IN(T.s7, T.s8, t)) { JANET.visible = true; const k = smooth(T.s7, T.janet + 0.3, t); JANET.position.set(RWX, lerp(30, 2.3, k), lerp(200, -20, ease.out(clamp((t - T.s7) / (T.s8 - T.s7))))); JANET.rotation.set(-0.06 * (1 - k), 0, 0); }
  // 12) Tarnkappenjet
  if (IN(T.s12, T.s13, t)) { STEALTH.visible = true; const u = (t - T.s12) / (T.s13 - T.s12); STEALTH.position.set(HX - 30 + u * 10, 26 - u * 6, 120 - u * 180); STEALTH.rotation.set(0.05, 0, Math.sin(t) * 0.05); }
  // 2) Ufo über der Basis + 17) Outro-Licht
  if (IN(T.s2, T.s3, t)) { UFO.visible = true; const k = smooth(T.s2, T.aliens + 0.6, t); UFO.position.set(HX - 8, lerp(120, 34, k) + Math.sin(t * 2) * 0.6, 30); UFO.rotation.y = t * 1.4; UFO.userData.beam.material.opacity = 0.18 * smooth(T.aliens - 0.3, T.aliens + 0.3, t); UFO.userData.l.intensity = 900 * k;
    if (t > T.mythos + 1.4) UFO.position.y += Math.pow(t - T.mythos - 1.4, 2) * 60; }
}
const NIGHT = (t) => IN(T.s2, T.s3, t) || IN(T.s12, T.s13, t) || t >= T.s17;
const DUSK = (t) => t < T.s2 || IN(T.s9, T.s10, t) || IN(T.s15, T.s17, t);
const OFFICE = (t) => IN(T.s5, T.s6, t) || IN(T.s10, T.s12, t) || IN(T.s13, T.s14, t);
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f, o = {}) => S.push({ s, e, f, sunP: o.sun || [0, 0, 0], fill: o.fill ?? 0, r: o.r || 30 });
const eye = (dx = 0, dy = 0, dz = 0) => seatPL.clone().add(V(dx, dy, dz));
// 0) Cockpit-POV: Blick nach vorn, Zoom auf das Glänzen
shot(0, T.s1, (lt, t, d) => { const g = U2.position; const k = smooth(0.3, T.hoch, t); camSpline(lt, d, [eye(0.05, 0.05, 0.35), eye(0, 0.02, 0.1)], [eye(0.3, -0.25, -5), g.clone()], ease.sine, 62, 62);
  camera.lookAt(eye(0.3, -0.25, -5).lerp(g, ease.io(k))); camera.fov = lerp(62, 14, ease.io(k)); camera.rotateZ(Math.sin(t * 1.3) * 0.05); camera.updateProjectionMatrix(); hand(t, 0.006); if (t > T.hoch) shakeCam(t, 0.004); }, { sun: [0, 600, 0], fill: 0.6, r: 10 });
// 1) Pilot funkt: Gegenschuss vom Armaturenbrett
shot(T.s1, T.s2, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.9, -0.3, -3.4)), h.clone().add(V(1.0, -0.2, -2.5))], [h.clone().add(V(0.15, -0.1, 0)), h.clone().add(V(0.3, -0.1, 0))], ease.out, 54, 44); if (t > T.ufo) camSign(SIGNS.ufo, 0.2, 0.33, 0.45, (t - T.ufo) / 0.3); hand(t, 0.01); }, { sun: [0, 600, 0], fill: 1.4, r: 8 });
// 2) Nacht: Ufo über der Basis, Alien im Strahl
shot(T.s2, T.s3, (lt, t, d) => { camSpline(lt, d, [V(HX - 26, 1.2, 62), V(HX - 22, 2.4, 50)], [V(HX - 8, 10, 30), V(HX - 8, 24, 30)], ease.sine, 58, 52); if (t > T.aliens) camSign(SIGNS.ali, 0, 0.24, 0.5, (t - T.aliens) / 0.3); if (t > T.mythos + 0.9) camSign(XS, 0, 0.12, 0.42, (t - T.mythos - 0.9) / 0.3); }, { sun: [HX, 0, 30], fill: 0, r: 40 });
// 3) Totale: Drohne um die Basis
shot(T.s3, T.s4, (lt, t, d) => camSpline(lt, d, [V(HX - 60, 40, 80), V(HX - 25, 26, 58)], [V(HX + 10, 3, 0), V(HX + 14, 4, -10)], ease.sine, 50, 46), { sun: [HX, 0, 0], r: 120 });
// 4) Tiefflug über den Salzsee zur Startbahn
shot(T.s4, T.s5, (lt, t, d) => { camSpline(lt, d, [V(-260, 18, -140), V(-120, 6, -50), V(RWX - 10, 8, 10), V(HX - 30, 30, 60)], [V(-80, 0, -20), V(RWX, 2, 0), V(HX, 4, 0), V(HX, 4, -10)], ease.io, 54, 48); if (t > T.cia) camSign(SIGNS.y55, 0, 0.24, 0.4, (t - T.cia) / 0.3); }, { sun: [0, 0, 0], r: 120 });
// 5) Akte: GEHEIM → 2013 freigegeben
shot(T.s5, T.s6, (lt, t, d) => { const f = FILE.position; camSpline(lt, d, [f.clone().add(V(0.6, 1.9, 1.4)), f.clone().add(V(0.1, 1.35, 0.55))], [f.clone(), f.clone()], ease.out, 50, 44); }, { sun: [0, UGY, 0], fill: 1.4, r: 6 });
// 6) Tor: Warnschild → Sensor → Pick-up
shot(T.s6, T.s7, (lt, t, d) => { if (t < T.sensoren - 0.2) camSpline(t - T.s6, T.sensoren - 0.2 - T.s6, [V(-1, 2.2, GZ + 19), V(-3.0, 2.4, GZ + 14.5)], [V(-4.5, 2.3, GZ + 8)], ease.out, 54, 50);
  else camSpline(t - T.sensoren + 0.2, T.s7 - T.sensoren + 0.2, [V(1.0, 1.8, GZ + 24), V(5, 2.2, GZ + 28), V(4, 3.2, GZ + 33)], [V(3.5, 0.5, GZ + 18), V(8, 0.8, GZ + 30), V(12, 1.4, GZ + 46)], ease.io, 50, 46); }, { sun: [5, 0, GZ + 25], fill: 0.4, r: 30 });
// 7) Janet landet
shot(T.s7, T.s8, (lt, t, d) => { const j = JANET.position; camSpline(lt, d, [V(RWX - 22, 3, 150), V(RWX - 18, 2.2, 10)], [j.clone(), j.clone()], ease.sine, 46, 44); camera.lookAt(j); if (t > T.janet) camSign(SIGNS.janet, 0, 0.24, 0.4, (t - T.janet) / 0.3); }, { sun: [RWX, 0, 40], r: 60 });
// 8) U-2 rollt aus dem Hangar
shot(T.s8, T.s9, (lt, t, d) => { const h = HANG[1].position; camSpline(lt, d, [V(h.x - 48, 4, h.z + 4), V(h.x - 30, 2.4, h.z + 1)], [V(h.x - 5, 5, h.z), U2.position.clone()], ease.sine, 54, 46); if (t > T.spion) camSign(SIGNS.u2, 0, 0.24, 0.82, (t - T.spion) / 0.3); }, { sun: [HX, 0, 0], fill: 0, r: 40 });
// 9) Höhenvergleich im Abendlicht
shot(T.s9, T.s10, (lt, t, d) => { camSpline(lt, d, [V(0, 1000, 1900), V(0, 1200, 1700)], [V(0, 1250, 0), V(0, 1350, 0)], ease.sine, 60, 56); if (t > T.sechs) worldSign(SIGNS.k6, AIRLINER.position.clone().add(V(0, -180, 0)), 520); if (t > T.glaenzte - 0.6) worldSign(SIGNS.k20, U2.position.clone().add(V(0, 200, 0)), 520); }, { sun: [0, 1200, 0], r: 400 });
// 10) Ufo-Meldungen regnen auf den Schreibtisch
shot(T.s10, T.s11, (lt, t, d) => { camSpline(lt, d, [V(1.8, UGY + 2.6, 3.4), V(1.0, UGY + 2.0, 2.4)], [V(0, UGY + 1.5, 0), V(0, UGY + 1.1, 0)], ease.out, 54, 48); if (t > T.haelfte) camSign(SIGNS.half, 0, 0.24, 0.9, (t - T.haelfte) / 0.3); }, { sun: [0, UGY, 0], fill: 1.2, r: 8 });
// 11) Agent: psst
shot(T.s11, T.s12, (lt, t, d) => { const h = headW(AGENT); camSpline(lt, d, [h.clone().add(V(-2.4, -0.2, 3.0)), h.clone().add(V(-1.1, -0.1, 2.0))], [h.clone().add(V(0, -0.3, 0)), h.clone().add(V(0, -0.15, 0))], ease.io, 50, 44); }, { sun: [0, UGY, 0], fill: 1.2, r: 8 });
// 12) Tarnkappenjet zieht über die Kamera
shot(T.s12, T.s13, (lt, t, d) => { const s = STEALTH.position; camera.position.set(HX - 26, 1.4, 20 - lt * 3); camera.up.set(0, 1, 0); camera.lookAt(s); camera.fov = 52; camera.updateProjectionMatrix(); }, { sun: [HX, 0, 0], r: 60 });
// 13) Fernseher 1989
shot(T.s13, T.s14, (lt, t, d) => { const p = TV.position; camSpline(lt, d, [p.clone().add(V(1.6, 0.3, 3.8)), p.clone().add(V(0.8, 0.1, 2.7))], [p.clone(), p.clone()], ease.out, 46, 44); if (t > T.beweise) camSign(SIGNS.lazar, 0, 0.24, 0.62, (t - T.beweise) / 0.3); }, { sun: [0, UGY, 0], fill: 0.6, r: 8 });
// 14) Storm Area 51: Kran von hoch oben auf das Häufchen am Tor
shot(T.s14, T.s15, (lt, t, d) => { camSpline(lt, d, [V(-30, 60, GZ + 90), V(-8, 12, GZ + 30), V(-1, 2.2, GZ + 14)], [V(0, 0, GZ + 10), V(0, 1, GZ + 8), V(-0.5, 1.4, GZ + 7)], ease.io, 54, 46); if (t > T.millionen && t < T.gekommen) camSign(SIGNS.mio, 0, 0.24, 0.8, (t - T.millionen) / 0.3); if (t > T.gekommen) camSign(SIGNS.real, 0, 0.24, 0.86, (t - T.gekommen) / 0.3); }, { sun: [0, 0, GZ + 8], fill: 0.4, r: 24 });
// 15) Kommentarfrage: Pilot schaut in die Kamera
shot(T.s15, T.s16, (lt, t, d) => { const h = headW(PL); camSpline(lt, d, [h.clone().add(V(1.8, 0, -3.3)), h.clone().add(V(1.1, -0.05, -2.5))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 46, 40); hand(t, 0.008); }, { sun: [0, 600, 0], fill: 1.4, r: 8 });
// 16) Loop: zurück im Cockpit, das Glänzen
shot(T.s16, T.s17, (lt, t, d) => { const g = U2.position; const k = smooth(T.glaenzt - 0.6, T.s17, t); camera.position.copy(eye(0, 0.03, 0.2)); camera.up.set(0, 1, 0); camera.lookAt(eye(0.3, -0.25, -5).lerp(g, ease.io(k))); camera.fov = lerp(62, 22, ease.io(k)); camera.updateProjectionMatrix(); hand(t, 0.006); }, { sun: [0, 600, 0], fill: 0.6, r: 10 });
// 17) Outro: Nachtflug über die Basis
shot(T.s17, T.ende + 1, (lt, t, d) => camSpline(lt, d, [V(HX - 60, 10, 120), V(HX - 100, 70, 220)], [V(HX + 10, 4, 0), V(HX, 0, -40)], ease.sine, 50, 54), { sun: [HX, 0, 0], r: 120 });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.14; g.warm.value = 0.08; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.42;
  const night = NIGHT(t), dusk = DUSK(t), off = OFFICE(t);
  SUNDIR = night ? V(-40, 60, 30) : dusk ? V(-200, 16, -60) : V(-55, 62, 48);
  cast(t); fx(t);
  skyU.warm.value = dusk ? 1 : 0; skyU.night.value = night ? 1 : 0; skyU.t.value = t;
  ZONE.fog.color.set(night ? "#0c1222" : dusk ? "#c87a52" : "#e2c9a4"); ZONE.fog.density = dusk ? 0.0007 : night ? 0.002 : 0.0016;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2], s.r);
  sun.intensity = off ? 0 : night ? 0.35 : dusk ? 2.4 : 2.6; sun.color.set(night ? "#8aa4ff" : dusk ? "#ff9a5a" : "#ffe6bc");
  hemi.intensity = off ? 0.35 : night ? 0.28 : dusk ? 0.55 : 0.95; hemi.color.set(night ? "#4a5a8a" : "#fff1d6"); hemi.groundColor.set(night ? "#10141e" : dusk ? "#4a2a22" : "#b08a5a"); ZONE.environmentIntensity = night || off ? 0.06 : 0.35;
  offL.intensity = off ? (IN(T.s13, T.s14, t) ? 18 : 40) : 0;
  ZONE.updateMatrixWorld(true);
  s.f(lt, t, d);
  { const w = 1 - ease.out(clamp(lt / 0.5)); camera.fov += w * 12; camera.rotateZ(Math.sin(t * 0.7) * 0.012 + w * 0.03 * (S.indexOf(s) % 2 ? 1 : -1)); camera.updateProjectionMatrix(); } // Schnitt-Punch + Schwebe-Roll
  camFill.intensity = s.fill; camFill.position.copy(camera.position).add(V(0, 0.4, 0));
  if (IN(T.s5, T.s6, t) && t > T.gleich) g.dark.value = 0.35 * smooth(T.gleich, T.gleich + 0.5, t);
  if (dusk) { g.warm.value = 0.35; g.vig.value = 0.5; } if (night) { g.sat.value = 1.2; g.vig.value = 0.55; }
  if (IN(T.s2, T.s3, t) && t > T.aliens) { g.flash.value = 0.3 * (1 - smooth(T.aliens, T.aliens + 0.4, t)); g.flashCol.value.set("#9fffd8"); }
  if (IN(T.s5, T.s6, t) && t > T.zugegeben && t < T.zugegeben + 0.2) { g.flash.value = 0.25; g.flashCol.value.set("#ffffff"); }
  camera.near = 0.05; camera.far = 9000; camera.updateProjectionMatrix();
  bloom.strength = night ? 0.45 : 0.22; bloom.threshold = 0.85;
  rpass.scene = ZONE; camera.updateMatrixWorld(true);
  composer.render();
}
window.DBG = () => ({ shots: S.length });
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(ZONE, camera); ready = true; renderAt(pending); window.renderAt = renderAt; window.ready = true; })();
