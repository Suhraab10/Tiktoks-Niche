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
function addOutfit(o, root, legs, top) {
  if (o.print) { const pt = printTex(o.print, o.top || "#3a6ea5", o.printCol || "#ffffff"); const m = new THREE.MeshStandardMaterial({ map: pt, emissiveMap: pt, emissive: "#ffffff", emissiveIntensity: o.printGlow ?? 0.35, roughness: 0.75 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.04), m); p.position.set(0, 1.56, o.coatLen ? 0.316 : 0.283); root.add(p); if (o.printBack !== false) { const b = p.clone(); b.position.z = -(o.coatLen ? 0.316 : 0.283); b.rotation.y = Math.PI; root.add(b); } }
  if (o.chain) { const gm = new THREE.MeshStandardMaterial({ color: o.chain, metalness: 1, roughness: 0.22 }); for (let i = 0; i <= 10; i++) { const u = i / 10, x = (u - 0.5) * 0.56, y = 2.08 - Math.sin(u * Math.PI) * 0.36; const l = box(0.07, 0.045, 0.03, gm, 0.01); l.position.set(x, y, 0.3); l.rotation.z = (u - 0.5) * 1.6; root.add(l); } const pd = box(0.12, 0.14, 0.035, gm, 0.02); pd.position.set(0, 1.64, 0.31); root.add(pd); }
  if (o.pearls) { const pm = new THREE.MeshStandardMaterial({ color: "#f4f0e6", roughness: 0.15, metalness: 0.1 }); for (let i = 0; i <= 12; i++) { const u = i / 12; const s = sph(0.03, pm, 10); s.position.set((u - 0.5) * 0.5, 2.09 - Math.sin(u * Math.PI) * 0.2, 0.3); root.add(s); } }
  if (o.bowtie) { const bm = M(o.bowtie); for (const s of [-1, 1]) { const b = box(0.12, 0.1, 0.04, bm, 0.02); b.position.set(s * 0.07, 2.04, 0.3); root.add(b); } }
  legs.forEach((g, i) => { const s = i ? 1 : -1;
    if (o.stripes) { const st = box(0.03, 0.78, 0.12, M(o.stripes), 0.01); st.position.set(s * 0.245, -0.34, 0); g.add(st); }
    if (o.rips) { const rp = box(0.2, 0.09, 0.02, M(o.skin || "#f2c9a0"), 0.01); rp.position.set(0, -0.36 + (i ? 0.08 : 0), 0.256); g.add(rp); const fr = box(0.24, 0.02, 0.02, M("#e8e8e8"), 0.005); fr.position.set(0, -0.31 + (i ? 0.08 : 0), 0.257); g.add(fr); }
    if (o.sole) { const so = box(0.52, 0.06, 0.64, o.soleGlow ? NEON(o.sole, 1.4) : M(o.sole), 0.02); so.position.set(0, -0.99, 0.04); g.add(so); } });
  if (o.belt) { const b = box(1.06, 0.08, 0.58, M("#1c1410"), 0.02); b.position.y = 1.04; root.add(b); const bk = box(0.12, 0.09, 0.02, new THREE.MeshStandardMaterial({ color: "#d8c070", metalness: 1, roughness: 0.3 }), 0.01); bk.position.set(0, 1.04, 0.3); root.add(bk); }
  if (o.backpack) { const bp = box(0.72, 0.8, 0.3, M(o.backpack), 0.08); bp.position.set(0, 1.62, -0.43); root.add(bp); for (const s of [-1, 1]) { const st = box(0.1, 0.9, 0.04, M(o.backpack), 0.01); st.position.set(s * 0.3, 1.66, 0.29); root.add(st); } }
  if (o.suit) { const sh = box(0.34, 0.56, 0.02, M("#f4f2ee", { roughness: 0.5 }), 0.01); sh.position.set(0, 1.83, 0.285); root.add(sh); const ti = box(0.1, 0.48, 0.02, M(o.tie || "#111114", { roughness: 0.4 }), 0.01); ti.position.set(0, 1.78, 0.298); root.add(ti);
    for (const s of [-1, 1]) { const la = box(0.14, 0.62, 0.02, M(o.top || "#111"), 0.01); la.position.set(s * 0.2, 1.82, 0.292); la.rotation.z = s * 0.28; root.add(la); } }
  if (o.scarf) { const sc = box(1.1, 0.2, 0.66, M(o.scarf), 0.06); sc.position.y = 2.1; root.add(sc); const en = box(0.2, 0.5, 0.06, M(o.scarf), 0.03); en.position.set(0.22, 1.82, 0.32); root.add(en); }
}
function addHeadGear(o, add) {
  if (o.headphones) { const hm = M(o.headphones, { roughness: 0.4 }); add(1.0, 0.07, 0.14, hm, 0, 0.98, 0, 0.03); for (const s of [-1, 1]) add(0.12, 0.3, 0.3, hm, s * 0.5, 0.48, 0, 0.05); }
  if (o.stripeCap) { const cm = M(o.stripeCap, { roughness: 0.8 }); add(0.95, 0.27, 0.95, cm, 0, 0.98, 0); add(0.72, 0.06, 0.48, cm, 0, 0.87, 0.6); // Cap mit grün-rot-grünem Streifen (ohne Logo)
    add(0.97, 0.13, 0.97, M("#1f7a3a", { roughness: 0.7 }), 0, 0.93, 0); add(0.975, 0.045, 0.975, M("#c0262d", { roughness: 0.7 }), 0, 0.93, 0); add(0.12, 0.29, 0.97, M("#1f7a3a"), 0, 0.99, 0.0); add(0.05, 0.3, 0.98, M("#c0262d"), 0, 0.99, 0.0); }
  if (o.shades) { add(0.76, 0.15, 0.04, M("#050507", { roughness: 0.08, metalness: 0.7 }), 0, 0.5, 0.47, 0.02); add(0.06, 0.05, 0.5, M("#050507"), 0.42, 0.52, 0.22, 0.01); add(0.06, 0.05, 0.5, M("#050507"), -0.42, 0.52, 0.22, 0.01); }
  if (o.earpiece) { add(0.07, 0.13, 0.09, M("#e0e0e0", { roughness: 0.3 }), -0.46, 0.44, 0.04, 0.02); add(0.025, 0.36, 0.025, M("#e0e0e0"), -0.47, 0.22, -0.02, 0.005); }
  if (o.capBack) { add(0.94, 0.22, 0.94, M(o.capBack), 0, 0.96, 0); add(0.6, 0.05, 0.36, M(o.capBack), 0, 0.88, -0.6); }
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
function makeBlock(o, scene) {
  const sc = o.scale || 0.62, root = new THREE.Group(); root.scale.setScalar(sc); scene.add(root);
  const skin = M(o.skin || "#f2c9a0", { roughness: 0.6 }), top = M(o.top || "#3a6ea5", { roughness: 0.75 }), pants = M(o.pants || "#2c3446", { roughness: 0.85 }), shoeM = M(o.shoe || "#1c1c20");
  const neon = o.neon || "#00e5ff";
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.26, 1.0, 0); const l = RB(0.47, 0.84, 0.5, pants, 0.05); l.position.y = -0.42 + 0.08; g.add(l); const sh = RB(0.5, 0.2, 0.6, shoeM, 0.05); sh.position.set(0, -0.92, 0.04); g.add(sh); if (o.lines !== false) outline(g, 0.47, 0.84, 0.5, neon, -0.34); root.add(g); return g; });
  const torso = RB(1.04, 1.1, 0.56, top, 0.08); torso.position.y = 1.56; root.add(torso); if (o.lines !== false) outline(root, 1.04, 1.1, 0.56, neon, 1.56);
  if (o.coatLen) { const c = RB(1.1, o.coatLen, 0.62, top, 0.08); c.position.y = 1.1 - o.coatLen / 2 + 0.6; root.add(c); }
  if (o.bag) { const b = RB(0.5, 0.55, 0.25, M(o.bag), 0.05); b.position.set(0.62, 1.25, 0.1); root.add(b); const st = RB(0.08, 1.0, 0.6, M(o.bag), 0.02); st.position.set(0.1, 1.78, 0); st.rotation.z = 0.75; root.add(st); }
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.77, 2.02, 0); const a = RB(0.44, 0.98, 0.46, o.sleeve === false ? skin : top, 0.05); a.position.y = -0.42; g.add(a); const hd = RB(0.4, 0.22, 0.42, skin, 0.05); hd.position.y = -0.98; g.add(hd); if (o.lines !== false) outline(g, 0.44, 0.98, 0.46, neon, -0.42); root.add(g); return g; });
  addOutfit(o, root, legs, top);
  const neck = new THREE.Group(); neck.position.y = 2.12; neck.rotation.order = "YXZ"; root.add(neck);
  const head = RB(0.86, 0.86, 0.86, skin, 0.1); head.position.y = 0.44; neck.add(head);
  const face = new THREE.Group(); face.position.set(0, 0.44, 0.43); neck.add(face);
  const eyes = [-1, 1].map((s) => { const e = RB(0.2, 0.24, 0.04, eyeW, 0.02); e.position.set(s * 0.18, 0.06, 0.01); face.add(e); const p = RB(0.1, 0.13, 0.03, pupM, 0.015); p.position.set(s * 0.18, 0.05, 0.035); face.add(p); return { e, p, s }; });
  const brows = [-1, 1].map((s) => { const b = RB(0.24, 0.06, 0.04, M(o.brow || o.hair || "#3a2a1a"), 0.01); b.position.set(s * 0.18, 0.24, 0.02); face.add(b); return b; });
  const mouth = RB(0.3, 0.06, 0.03, mouthM, 0.01); mouth.position.set(0, -0.2, 0.012); face.add(mouth);
  const teeth = RB(0.26, 0.04, 0.02, toothM, 0.005); teeth.position.set(0, -0.18, 0.03); face.add(teeth);
  const corners = [-1, 1].map((s) => { const c = RB(0.07, 0.06, 0.03, mouthM, 0.01); c.position.set(s * 0.17, -0.17, 0.012); face.add(c); return c; });
  const hairM = M(o.hair || "#3a2a1a", { roughness: 0.85 });
  const add = (w, h, d, m, x, y, z, r = 0.04) => { const b = RB(w, h, d, m, r); b.position.set(x, y, z); neck.add(b); return b; };
  const hs = o.hairStyle || "short";
  if (hs === "short") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); }
  if (hs === "pigtails") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.6, 0.2, hairM, 0, 0.62, -0.37); for (const s of [-1, 1]) add(0.22, 0.5, 0.22, hairM, s * 0.55, 0.5, -0.1); }
  if (hs === "bald") { for (const s of [-1, 1]) add(0.08, 0.3, 0.6, hairM, s * 0.45, 0.5, -0.12); add(0.9, 0.3, 0.1, hairM, 0, 0.5, -0.44); }
  if (hs === "bun") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); add(0.42, 0.32, 0.42, hairM, 0, 1.12, -0.12); }
  if (hs === "long") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.96, 1.15, 0.24, hairM, 0, 0.35, -0.38); for (const s of [-1, 1]) add(0.1, 0.95, 0.5, hairM, s * 0.48, 0.42, -0.14); }
  if (hs === "afro") { add(1.24, 0.62, 1.16, hairM, 0, 0.98, -0.08, 0.2); for (const s of [-1, 1]) add(0.2, 0.55, 0.8, hairM, s * 0.55, 0.62, -0.12, 0.08); }
  if (hs === "mohawk") { for (const s of [-1, 1]) add(0.06, 0.3, 0.7, M("#2a2a2a"), s * 0.45, 0.6, -0.08); add(0.22, 0.38, 0.95, hairM, 0, 1.04, -0.02, 0.05); }
  if (hs === "curls") { add(0.94, 0.2, 0.94, hairM, 0, 0.92, 0); const r = mulberry32(o.seed + 7); for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = 0.25 + r() * 0.22; add(0.2, 0.2, 0.2, hairM, Math.cos(a) * rr, 1.02 + r() * 0.08, Math.sin(a) * rr - 0.05, 0.06); } }
  if (hs === "beanie") { add(0.96, 0.34, 0.96, M(o.hatCol || "#c0392b"), 0, 0.96, 0, 0.08); add(0.98, 0.12, 0.98, M(o.hatCol2 || "#f4f2ee"), 0, 0.8, 0, 0.04); add(0.2, 0.2, 0.2, M(o.hatCol2 || "#f4f2ee"), 0, 1.2, 0, 0.08); }
  if (o.hat === "cap") { add(0.94, 0.24, 0.94, M(o.hatCol || "#f2c400"), 0, 0.96, 0); add(0.7, 0.06, 0.4, M(o.hatCol || "#f2c400"), 0, 0.87, 0.55); }
  if (o.glasses) { const gm = M(o.glasses === true ? "#141414" : o.glasses, { roughness: 0.3 }); for (const s of [-1, 1]) { add(0.3, 0.035, 0.03, gm, s * 0.18, 0.66, 0.46, 0.005); add(0.3, 0.035, 0.03, gm, s * 0.18, 0.34, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.33, 0.5, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.03, 0.5, 0.46, 0.005); } }
  if (o.beard) add(0.8, 0.3, 0.12, M(o.hair || "#3a2a1a"), 0, 0.18, 0.43, 0.05);
  if (o.mustache) add(0.42, 0.09, 0.05, M(o.hair || "#3a2a1a"), 0, 0.3, 0.45, 0.02);
  if (o.cheeks) for (const s of [-1, 1]) add(0.13, 0.07, 0.02, M("#f08a8a"), s * 0.28, 0.32, 0.435, 0.01);
  addHeadGear(o, add);
  // Handy (in der rechten Hand), Kaffeebecher (linke Hand)
  const phone = RB(0.24, 0.42, 0.05, M("#111"), 0.03); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.36), NEON("#9fd8ff", 0.9)); scr.position.z = 0.03; phone.add(scr); phone.position.set(0, -1.12, 0.18); phone.rotation.x = -1.2; arms[1].add(phone); phone.visible = false;
  const cup = RB(0.18, 0.28, 0.18, M("#f4f2ee"), 0.03); cup.position.set(0, -1.15, 0.12); arms[0].add(cup); cup.visible = !!o.cup;
  const c = { o, root, legs, arms, neck, head, eyes, brows, mouth, teeth, corners, phone, cup, expr: "neutral", talk: 0, sc, props: [] };
  blocks.push(c); return c;
}
function resetPose(c) { c.legs.forEach((l) => l.rotation.set(0, 0, 0)); c.arms.forEach((a, i) => a.rotation.set(0, 0, i ? -0.06 : 0.06)); c.neck.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.expr = "neutral"; c.talk = 0; c.phone.visible = false; }
function walkPose(c, ph, amt = 1, armAmt = 1) { const a = Math.sin(ph) * 0.65 * amt; c.legs[0].rotation.x = a; c.legs[1].rotation.x = -a; c.arms[0].rotation.x = -a * 0.8 * armAmt; c.arms[1].rotation.x = a * 0.8 * armAmt; c.root.position.y += Math.abs(Math.cos(ph)) * 0.05 * amt * c.sc; }
function faceUpdate(c, t) {
  const blink = ((t * 0.9 + c.o.seed * 0.37) % 4) < 0.12 ? 0.15 : 1; const wide = c.expr === "shock" || c.expr === "fear" ? 1.25 : 1;
  c.eyes.forEach(({ e, p }) => { e.scale.set(1, wide * blink, 1); p.scale.set(c.expr === "shock" ? 0.7 : 1, blink, 1); });
  const ex = c.expr; const ta = c.talk; const sm = ex === "smile" || ex === "laugh";
  c.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ex === "shock" || ex === "fear" ? 0.29 : sm ? 0.27 : 0.24; b.rotation.z = ex === "fear" ? -s * 0.3 : ex === "squint" ? s * 0.25 : 0; });
  const open = ex === "shock" ? 2.6 : ex === "laugh" ? 2.0 + Math.abs(Math.sin(t * 14)) * 1.2 : ex === "fear" ? 1.8 : 1;
  c.mouth.scale.set(sm ? 1.3 : ex === "shock" ? 0.8 : 1, open + ta * 3.2, 1); c.mouth.position.y = -0.2 - ta * 0.05 - (open - 1) * 0.02;
  c.teeth.visible = sm || ta > 0.25; c.teeth.position.y = -0.18;
  c.corners.forEach((k, i) => { const s = i ? 1 : -1; k.visible = sm; k.position.set(s * 0.2, -0.17, 0.012); k.rotation.z = s * 0.5; });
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
// SEA: stürmische Nacht auf dem Meer. Einheiten Meter, y = oben. Spieler fällt bei (0,0,0) ins Wasser.
// Schiff fährt Richtung −z. Geteiltes Meer: Korridor entlang x bei z = CZ.
// =====================================================================
function LD(o) { o.vertexShader = "#include <common>\n#include <logdepthbuf_pars_vertex>\n" + o.vertexShader; const i = o.vertexShader.lastIndexOf("}"); o.vertexShader = o.vertexShader.slice(0, i) + "\n#include <logdepthbuf_vertex>\n}" + o.vertexShader.slice(i + 1);
  o.fragmentShader = "#include <logdepthbuf_pars_fragment>\n" + o.fragmentShader.replace("void main(){", "void main(){\n#include <logdepthbuf_fragment>\n"); return o; }
const SEA = new THREE.Scene(); SEA.environment = ENV; SEA.environmentIntensity = 0.18;
const FOG_AIR = new THREE.Color("#0b1219"), FOG_UNDER = new THREE.Color("#04222c");
SEA.fog = new THREE.FogExp2(FOG_AIR.clone(), 0.0042);
const CZ = -8, DEPTH = 22, CW = 7;
// ---------- Himmel: Sturmwolken, Blitze, goldenes Licht für Sahur ----------
const skyU = { flash: { value: 0 }, time: { value: 0 }, gold: { value: 0 }, fogC: { value: FOG_AIR.clone() } };
{ const sk = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader: `uniform float flash, time, gold; uniform vec3 fogC; varying vec3 p;
      float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 q){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(q); q*=2.1; a*=.5; } return s; }
      void main(){ float y=clamp(p.y,0.,1.); vec2 uv=p.xz/(p.y+0.25)*1.6+vec2(time*0.05,time*0.02);
        float c=fbm(uv); vec3 col=mix(vec3(0.05,0.07,0.1), vec3(0.16,0.19,0.24), c); col=mix(col, vec3(0.02,0.03,0.05), smoothstep(0.2,0.9,y));
        col += flash*vec3(0.75,0.82,1.)*(0.5+c);
        float gd=max(dot(p, normalize(vec3(0.15,1.,0.05))),0.); col += gold*vec3(1.6,1.1,0.45)*pow(gd,8.)*(0.6+c);
        col=mix(fogC, col, smoothstep(-0.02,0.18,p.y)); gl_FragColor=vec4(col,1.); }` }));
  sk.frustumCulled = false; SEA.add(sk); }
const sHemi = new THREE.HemisphereLight("#5a6a88", "#05080c", 0.38); SEA.add(sHemi);
const moonL = new THREE.DirectionalLight("#7f93b8", 0.3); moonL.position.set(-200, 400, 100); SEA.add(moonL);
const boltL = new THREE.DirectionalLight("#c8d6ff", 0); boltL.position.set(300, 600, -400); SEA.add(boltL);
const camFill = new THREE.PointLight("#9fb4d6", 0, 12, 1.4); SEA.add(camFill);
const BOLTS = [0.7, 6.8, 19.3, 41.9, 43.4, 44.6, 52.9, 53.75];
const flashAt = (t) => BOLTS.reduce((m, b) => (t >= b ? Math.max(m, Math.exp(-(t - b) * 9) * (0.75 + 0.25 * Math.sin((t - b) * 90))) : m), 0);
// ---------- Wellen (GPU + identische CPU-Version) ----------
const W5 = [[1, 0.3, 62, 1.1], [0.7, 1, 37, 0.7], [-0.4, 1, 21, 0.38], [1, -0.6, 11, 0.18], [0.2, -1, 6.3, 0.09]].map(([x, z, L, A]) => { const l = Math.hypot(x, z); return [x / l, z / l, L, A]; });
const seaU = { uT: { value: 0 }, uOff: { value: new THREE.Vector2() }, uPart: { value: 0 }, uFront: { value: 0 }, uRogue: { value: new THREE.Vector4(1, 0, -999, 0) }, uShip: { value: new THREE.Vector3(0, 0, 0) }, uCalm: { value: 1 } };
const GLSL_H = `uniform float uT, uPart, uFront, uCalm; uniform vec2 uOff; uniform vec4 uRogue; uniform vec3 uShip;
  float Wv(vec2 p, vec2 d, float L, float A){ float k=6.2831/L; float ph=dot(p,d)*k - uT*sqrt(9.8*k); float s=sin(ph)*0.5+0.5; return A*(pow(s,1.6)*2.-1.); }
  float baseH(vec2 p){ float h=0.;
    ${W5.map(([x, z, L, A]) => `h+=Wv(p,vec2(${x.toFixed(4)},${z.toFixed(4)}),${L.toFixed(1)},${A.toFixed(2)});`).join(" ")}
    h*=uCalm; float rd=dot(p,uRogue.xy)-uRogue.z; h+=uRogue.w*exp(-rd*rd/70.); return h; }
  float partM(vec2 p){ return uPart*(1.-smoothstep(${CW.toFixed(1)}, ${(CW + 6.5).toFixed(1)}, abs(p.y-(${CZ.toFixed(1)}))))*(1.-smoothstep(uFront, uFront+40., abs(p.x))); }
  float H(vec2 p){ float m=partM(p); float bulge=uPart*1.8*exp(-pow(abs(p.y-(${CZ.toFixed(1)}))-${(CW + 6).toFixed(1)},2.)/10.)*(1.-smoothstep(uFront, uFront+40., abs(p.x))); return mix(baseH(p)+bulge, -${DEPTH.toFixed(1)}, m); }`;
function waveH(x, z, t, o = seaState) { let h = 0; for (const [dx, dz, L, A] of W5) { const k = 6.2831 / L; const ph = (x * dx + z * dz) * k - t * Math.sqrt(9.8 * k); const s = Math.sin(ph) * 0.5 + 0.5; h += A * (Math.pow(s, 1.6) * 2 - 1); }
  h *= o.calm; const rd = x * o.rogue[0] + z * o.rogue[1] - o.rogue[2]; h += o.rogue[3] * Math.exp(-rd * rd / 70);
  const m = o.part * (1 - smooth(CW, CW + 6.5, Math.abs(z - CZ))) * (1 - smooth(o.front, o.front + 40, Math.abs(x))); return lerp(h, -DEPTH, m); }
const seaState = { calm: 1, rogue: [1, 0, -999, 0], part: 0, front: 0 };
// Polargitter (fein in der Mitte, grob am Horizont), folgt der Kamera
const oceanGeo = (() => { const R = 260, SG = 512, RMAX = 2600, K = 6; const pos = [0, 0, 0], idx = [];
  for (let i = 1; i <= R; i++) { const r = RMAX * (Math.exp(i / R * K) - 1) / (Math.exp(K) - 1); for (let j = 0; j < SG; j++) { const a = j / SG * 6.28318; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < SG; j++) idx.push(0, 1 + (j + 1) % SG, 1 + j);
  for (let i = 1; i < R; i++) for (let j = 0; j < SG; j++) { const a = 1 + (i - 1) * SG + j, b = 1 + (i - 1) * SG + (j + 1) % SG, c = 1 + i * SG + j, d = 1 + i * SG + (j + 1) % SG; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); return g; })();
const oceanM = new THREE.MeshStandardMaterial({ color: "#0b2a36", roughness: 0.14, metalness: 0.05, envMapIntensity: 0.7, side: THREE.DoubleSide });
oceanM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, seaU);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + GLSL_H + "\nvarying float vFoam; varying float vWall; varying vec3 vWp;")
    .replace("#include <beginnormal_vertex>", `vec2 wq=position.xz+uOff; float ee=0.22+length(position.xz)*0.012; vec3 objectNormal=normalize(vec3(H(wq-vec2(ee,0.))-H(wq+vec2(ee,0.)), 2.*ee, H(wq-vec2(0.,ee))-H(wq+vec2(0.,ee))));`)
    .replace("#include <begin_vertex>", `vec2 wp=position.xz+uOff; float hh=H(wp); vec3 transformed=vec3(wp.x, hh, wp.y); float mm=partM(wp); vWall=mm*(1.-mm)*4.;
      float wake=(1.-smoothstep(10.,17.,abs(wp.x-uShip.x)))*step(uShip.y, wp.y)*exp(-(wp.y-uShip.y)/260.)*uShip.z;
      vFoam=clamp((baseH(wp)-1.25)*1.0,0.,1.)*(1.-mm)+wake; vWp=transformed;`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vFoam; varying float vWall; varying vec3 vWp; float fh0(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); } float fh(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(fh0(i),fh0(i+vec2(1,0)),f.x),mix(fh0(i+vec2(0,1)),fh0(i+vec2(1,1)),f.x),f.y); }")
    .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float fn=fh(vWp.xz*0.9)*0.6+fh(vWp.xz*3.1)*0.4; totalEmissiveRadiance += vec3(0.22,0.27,0.3)*vFoam*smoothstep(0.45,0.85,fn);
      totalEmissiveRadiance += vec3(0.05,0.32,0.45)*vWall*(0.6+0.4*fh(vec2(vWp.x*0.35, vWp.y*0.6)));`); };
const ocean = new THREE.Mesh(oceanGeo, oceanM); ocean.frustumCulled = false; SEA.add(ocean);
// Meeresboden im Korridor (nur nach dem Teilen sichtbar)
const sandTex = canvasTex(512, 512, (c) => { c.fillStyle = "#8a7a5a"; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 10) { c.strokeStyle = `rgba(60,48,30,${0.18 + (y % 30 === 0 ? 0.1 : 0)})`; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); c.stroke(); } const r = mulberry32(5); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,240,210" : "40,30,20"},${r() * 0.2})`; c.fillRect(r() * 512, r() * 512, 2, 2); } }, [300, 4]);
const SEABED = new THREE.Group(); SEA.add(SEABED); SEABED.visible = false;
{ const sb = new THREE.Mesh(new THREE.PlaneGeometry(3000, (CW + 4) * 2), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95 })); sb.rotation.x = -Math.PI / 2; sb.position.set(0, -DEPTH + 0.3, CZ); SEABED.add(sb);
  const r = mulberry32(21); const rockM = M("#3a3a40", { roughness: 0.9 }), weedM = M("#1f6a3a", { roughness: 0.8, emissive: "#0a3018", emissiveIntensity: 0.5 }), starM = M("#e0602a", { roughness: 0.6 }), shellM = M("#e8dcc8", { roughness: 0.4 });
  for (let i = 0; i < 260; i++) { const x = -40 + r() * 600, z = CZ + (r() - 0.5) * (CW * 2 - 1.5); if ((Math.abs(z - CZ) < 1.6 && x < 400) || x < 8) continue; const k = r();
    if (k < 0.35) { const s = 0.3 + r() * 1.2; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), rockM); m.position.set(x, -DEPTH + 0.3 + s * 0.4, z); m.rotation.set(r(), r() * 3, r()); SEABED.add(m); }
    else if (k < 0.7) { const h = 0.6 + r() * 1.8; for (let j = 0; j < 3; j++) { const w = box(0.08, h, 0.04, weedM); w.position.set(x + j * 0.12, -DEPTH + 0.3 + h / 2, z); w.rotation.z = (r() - 0.5) * 0.5; SEABED.add(w); } }
    else if (k < 0.85) { const st = new THREE.Group(); for (let a = 0; a < 5; a++) { const arm = box(0.08, 0.03, 0.28, starM, 0.01); arm.position.set(Math.sin(a * 1.2566) * 0.12, 0, Math.cos(a * 1.2566) * 0.12); arm.rotation.y = a * 1.2566; st.add(arm); } st.position.set(x, -DEPTH + 0.33, z); SEABED.add(st); }
    else { const sh = sph(0.12, shellM, 8); sh.scale.set(1, 0.4, 1); sh.position.set(x, -DEPTH + 0.33, z); SEABED.add(sh); } }
  // Schiffswrack-Anker + Schatztruhe (Easter Egg)
  const an = new THREE.Group(); const am = M("#4a3a30", { metalness: 0.6, roughness: 0.6 }); const sh = box(0.25, 3, 0.25, am); sh.position.y = 1.5; an.add(sh); const cr = box(2.2, 0.25, 0.25, am); cr.position.y = 0.3; an.add(cr); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.08, 8, 16), am); rg.position.y = 3.2; an.add(rg); an.position.set(38, -DEPTH + 0.3, CZ - 3.5); an.rotation.set(0, 0.4, 0.5); SEABED.add(an);
  const ch = new THREE.Group(); const cb = box(1.2, 0.7, 0.8, M("#6a4220"), 0.05); cb.position.y = 0.35; ch.add(cb); const cl = box(1.22, 0.3, 0.82, M("#6a4220"), 0.05); cl.position.set(0, 0.85, -0.25); cl.rotation.x = -0.7; ch.add(cl); const gd = box(1.0, 0.12, 0.6, NEON("#ffcf6a", 1.1)); gd.position.y = 0.72; ch.add(gd); ch.position.set(70, -DEPTH + 0.3, CZ + 4); ch.rotation.y = -0.5; SEABED.add(ch); }
// Zappelnde Fische im Korridor
const FISH = []; { const r = mulberry32(33); for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const col = ["#d8d8e0", "#f0a040", "#5aa0d8"][i % 3]; const b = box(0.5, 0.18, 0.12, M(col, { metalness: 0.5, roughness: 0.3 }), 0.05); g.add(b); const t = box(0.15, 0.2, 0.03, M(col)); t.position.x = -0.3; g.add(t); g.position.set(4 + r() * 60, -DEPTH + 0.42, CZ + (r() - 0.5) * 10); g.userData.s = r() * 6; SEABED.add(g); FISH.push(g); } }
// ---------- Regen ----------
const RAIN_N = 2600; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.75, 0.012), new THREE.MeshBasicMaterial({ color: "#a8bcd4", transparent: true, opacity: 0.38, depthWrite: false, fog: false }), RAIN_N); rain.frustumCulled = false; SEA.add(rain);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.18, 0, 0.22)), _s = V(1, 1, 1), _p = V(0, 0, 0), _qi = new THREE.Quaternion();
function updateRain(t, c) { const r = mulberry32(9); for (let i = 0; i < RAIN_N; i++) { const x = c.x + (r() - 0.5) * 44, z = c.z + (r() - 0.5) * 44; const y = c.y + 18 - (((r() * 36 + t * 24) % 36)); _p.set(x + (c.y + 18 - y) * 0.22, y, z - (c.y + 18 - y) * 0.18); _m.compose(_p, _q, _s); rain.setMatrixAt(i, _m); } rain.instanceMatrix.needsUpdate = true; }
// Luftblasen (unter Wasser)
const BUB_N = 160; const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.55, depthWrite: false }), BUB_N); bubbles.frustumCulled = false; SEA.add(bubbles); bubbles.visible = false;
function updateBubbles(t, c, fwd) { const r = mulberry32(4); for (let i = 0; i < BUB_N; i++) { const d = 0.5 + r() * 4; const x = c.x + fwd.x * d + (r() - 0.5) * 3, z = c.z + fwd.z * d + (r() - 0.5) * 3; const y = c.y - 2.5 + ((r() * 4 + t * (1 + r() * 2)) % 4.5); _p.set(x + Math.sin(t * 3 + i) * 0.1, y, z); _s.setScalar(0.006 + r() * 0.02); _m.compose(_p, _qi, _s); bubbles.setMatrixAt(i, _m); } _s.set(1, 1, 1); bubbles.instanceMatrix.needsUpdate = true; }
// Gischt-Ring (Aufprall)
const SPL_N = 120; const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshStandardMaterial({ color: "#dfeef6", roughness: 0.3, emissive: "#6a8a9a", emissiveIntensity: 0.6 }), SPL_N); splash.frustumCulled = false; SEA.add(splash); splash.visible = false;
function updateSplash(o, dt, k = 1) { const r = mulberry32(12); for (let i = 0; i < SPL_N; i++) { const a = r() * 6.283, v = (2 + r() * 5) * k, vy = (4 + r() * 7) * k; const tt = dt * (0.7 + r() * 0.5); _p.set(o.x + Math.cos(a) * v * tt, o.y + vy * tt - 9.8 * tt * tt, o.z + Math.sin(a) * v * tt); _s.setScalar(Math.max(0, (0.06 + r() * 0.14) * k * (1 - tt / 1.6))); _m.compose(_p, _qi, _s); splash.setMatrixAt(i, _m); } _s.set(1, 1, 1); splash.instanceMatrix.needsUpdate = true; }
// ---------- Kreuzfahrtschiff ----------
const SHIP = new THREE.Group(); SEA.add(SHIP);
const SHIP_X = -22, FALL_LOCAL = V(17.0, 16, 120);
const shipDist = (u) => (u < 0 ? 10 * u : 250 * (1 - Math.exp(-u / 25)));
const shipZ = (t) => -118 - shipDist(t - 2.8);
const hullTex = (emi) => { const tx = canvasTex(512, 256, (c, w, h) => { c.fillStyle = emi ? "#000" : "#0f1d33"; c.fillRect(0, 0, w, h); if (!emi) { c.fillStyle = "#f2f4f6"; c.fillRect(0, 0, w, h * 0.42); c.fillStyle = "#b8141e"; c.fillRect(0, h * 0.97, w, h * 0.03); }
    c.fillStyle = "#3aa8ff"; c.fillRect(0, h * 0.42, w, 5); const r = mulberry32(emi ? 3 : 3);
    for (const yy of [0.08, 0.2, 0.31]) for (let x = 6; x < w; x += 16) { const on = r() < 0.8; c.fillStyle = on ? (emi ? `hsl(38,90%,${60 + r() * 20}%)` : "#ffe2a8") : "#22304a"; if (emi && !on) continue; c.beginPath(); c.arc(x, yy * h + 6, 4.5, 0, 7); c.fill(); } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1 / 60, 1 / 24); tx.offset.set(0, 0); return tx; };
{ const sh = new THREE.Shape(); sh.moveTo(-18, -150); sh.lineTo(18, -150); sh.lineTo(18, 80); sh.quadraticCurveTo(18, 130, 0, 150); sh.quadraticCurveTo(-18, 130, -18, 80); sh.lineTo(-18, -150);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 24, bevelEnabled: false, curveSegments: 16 }); g.rotateX(-Math.PI / 2); g.translate(0, -8, 0);
  const sideM = new THREE.MeshStandardMaterial({ map: hullTex(false), emissiveMap: hullTex(true), emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.45, metalness: 0.2 }); sideM.map.rotation = 0;
  const hull = new THREE.Mesh(g, [M("#c8ccd2", { roughness: 0.6 }), sideM]); SHIP.add(hull); }
// Balkon-Fassade der Aufbauten
function balconyMat(nx, ny, seed) { const draw = (emi) => (c, w, h) => { const r = mulberry32(seed); const cw = w / 8, rh = h / 4; c.fillStyle = emi ? "#000" : "#eef0f2"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const on = r() < 0.55; const k = r(); const col = k < 0.7 ? `hsl(${34 + r() * 14},90%,${58 + r() * 18}%)` : k < 0.85 ? `hsl(${200 + r() * 20},70%,${70 + r() * 10}%)` : `hsl(${300 + r() * 30},70%,70%)`;
      if (!emi) { c.fillStyle = "#1a2433"; c.fillRect(x * cw + 3, y * rh + 4, cw - 6, rh * 0.72); c.fillStyle = "rgba(200,220,240,.5)"; c.fillRect(x * cw + 2, y * rh + rh * 0.62, cw - 4, 3); }
      if (on) { c.fillStyle = emi ? col : col; c.globalAlpha = emi ? 1 : 0.85; c.fillRect(x * cw + 5, y * rh + 6, cw - 10, rh * 0.55); c.globalAlpha = 1; } } };
  const a = canvasTex(256, 128, draw(false)), b = canvasTex(256, 128, draw(true)); for (const t of [a, b]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(nx, ny); }
  return new THREE.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: "#ffffff", emissiveIntensity: 1.0, roughness: 0.5 }); }
function deckBlock(w, h, d, x, y, z, seed) { const side = balconyMat(d / 48, h / 12, seed), front = balconyMat(w / 48, h / 12, seed + 1), top = M("#d8dde2", { roughness: 0.7 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, front, front]); b.position.set(x, y + h / 2, z); SHIP.add(b); return b; }
deckBlock(30, 30, 230, 0, 16, 25, 11);  // Hauptaufbau (Deck 5–14)
deckBlock(26, 6, 160, 0, 46, 10, 21);   // Pooldeck
deckBlock(20, 5, 40, 0, 52, -60, 31);   // Brücke oben
{ const fm = M("#f2f4f6", { roughness: 0.5 }); const fn = box(12, 16, 26, fm, 1.2); fn.position.set(0, 60, 95); fn.rotation.x = -0.12; SHIP.add(fn); const st = box(12.2, 3, 26.2, NEON("#3aa8ff", 1.2)); st.position.set(0, 64, 95.7); st.rotation.x = -0.12; SHIP.add(st);
  const cap = box(11, 1.2, 24, M("#111")); cap.position.set(0, 68.3, 96.6); cap.rotation.x = -0.12; SHIP.add(cap);
  // Wasserrutsche (bunt) + Lichterketten
  const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 9; pts.push(V(Math.cos(a) * 5 - 6, 62 - i * 0.28, 40 + Math.sin(a) * 5 + i * 0.4)); }
  const sl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.7, 10), M("#ff3d7a", { roughness: 0.3, emissive: "#ff3d7a", emissiveIntensity: 0.25 })); SHIP.add(sl);
  for (let z = -120; z < 150; z += 3) for (const s of [-1, 1]) { const g = glow(["#ffd9a0", "#9fd0ff", "#ffb0e0"][(z / 3 | 0) % 3 & 3] || "#ffd9a0", 1.6, 0.9); g.position.set(s * 13, 52.5, z * 0.6 + 10); SHIP.add(g); }
  for (let i = 0; i < 12; i++) { const g = glow("#fff2d0", 1.2, 0.8); g.position.set(17.2, 19, -100 + i * 22); SHIP.add(g); }
  const nameT = canvasTex(1024, 128, (c) => { c.font = "700 96px 'Lilita One'"; c.fillStyle = "#0f1d33"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MS NORDLICHT", 512, 70); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), new THREE.MeshBasicMaterial({ map: nameT, transparent: true })); nm.position.set(18.05, 12.5, -100); nm.rotation.y = Math.PI / 2; SHIP.add(nm);
  const nm2 = nm.clone(); nm2.position.set(0, 12.5, 150.2); nm2.rotation.y = 0; nm2.scale.setScalar(0.7); SHIP.add(nm2); }
// Promenadendeck mit Reling (Steuerbord, x = +17.6)
const railM = M("#d0d4da", { metalness: 0.8, roughness: 0.3 }), glassM = new THREE.MeshStandardMaterial({ color: "#a8c8e0", transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.2 });
{ const deck = box(3.2, 0.2, 260, M("#7a5a3e", { roughness: 0.35, metalness: 0.1 })); deck.position.set(16.2, 16.0, 20); SHIP.add(deck);
  const top = box(0.12, 0.12, 260, railM); top.position.set(17.7, 17.1, 20); SHIP.add(top); const gl = box(0.04, 0.95, 260, glassM); gl.position.set(17.7, 16.6, 20); SHIP.add(gl);
  for (let z = -108; z < 150; z += 2.5) { const p = box(0.08, 1.1, 0.08, railM); p.position.set(17.7, 16.6, z); SHIP.add(p); }
  // Heckdeck mit Reling
  const st = box(36, 0.2, 6, M("#7a5a3e", { roughness: 0.35 })); st.position.set(0, 16.0, 146); SHIP.add(st); const sr = box(36, 0.12, 0.12, railM); sr.position.set(0, 17.1, 149.2); SHIP.add(sr); }
const shipLights = [-60, 20, 100].map((z) => { const L = new THREE.PointLight("#ffd9a8", 380, 160, 1.6); L.position.set(22, 22, z); SHIP.add(L); return L; });
const sternL = new THREE.PointLight("#ffe2b8", 300, 120, 1.6); sternL.position.set(0, 24, 158); SHIP.add(sternL);
// Suchscheinwerfer (oben auf der Brücke) + sichtbarer Lichtkegel
const SEARCH = new THREE.SpotLight("#f2f6ff", 2500, 1200, 0.03, 0.35, 1.25); SEA.add(SEARCH, SEARCH.target);
const SEARCH_LOCAL = V(0, 58, -78);
const beamU = { col: { value: new THREE.Color(0.9, 0.95, 1.0) }, op: { value: 0.55 } };
const beamGeo = new THREE.CylinderGeometry(0.6, 1, 1, 24, 1, true); beamGeo.translate(0, -0.5, 0);
const beam = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial(LD({ uniforms: beamU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  vertexShader: "varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY=-position.y; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }",
  fragmentShader: "uniform vec3 col; uniform float op; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(abs(dot(normalize(vN),vV)),1.5); gl_FragColor=vec4(col*op*f*(1.-vY)*(0.35+0.65*exp(-vY*3.)),1.); }" })));
beam.frustumCulled = false; SEA.add(beam); const beamGlow = glow("#eaf2ff", 6, 0.7);
const spotDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: glowTex, color: "#e4eeff", transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); spotDisc.rotation.x = -Math.PI / 2; SEA.add(spotDisc); SEA.add(beamGlow);
const _a = V(0, 0, 0), _b = V(0, 0, 0);
function updateSearch(t, P) { const src = SHIP.localToWorld(SEARCH_LOCAL.clone()); SEARCH.position.copy(src); beamGlow.position.copy(src);
  // kreist um das Heck / sucht – kommt dem Spieler bei „findet“ ganz nah, trifft ihn aber nie
  const sternW = SHIP.localToWorld(V(0, 0, 150)); const R = lerp(60, 15, smooth(T.licht, T.findet + 0.2, t)) + 35 * smooth(T.findet + 0.8, T.ring + 2, t);
  const a = t * 0.62 + 2.1; const tp = V(P.x + Math.cos(a) * R, 0, P.z + Math.sin(a) * R); const ts = V(sternW.x + Math.cos(t * 0.7) * 50, 0, sternW.z + 45 + Math.sin(t * 0.7) * 40);
  const tgt = ts.lerp(tp, smooth(T.splash + 1, T.schiff, t));
  const dd = Math.hypot(tgt.x - P.x, tgt.z - P.z); if (dd < 13) { tgt.x = P.x + (tgt.x - P.x) / dd * 13; tgt.z = P.z + (tgt.z - P.z) / dd * 13; }
  SEARCH.target.position.copy(tgt); SEARCH.target.updateMatrixWorld(); spotDisc.position.set(tgt.x, waveH(tgt.x, tgt.z, t) + 0.6, tgt.z);
  spotDisc.scale.setScalar(src.distanceTo(tgt) * Math.tan(0.03) * 1.2); const L = src.distanceTo(tgt); beam.position.copy(src); beam.scale.set(L * Math.tan(0.03) * 1.15, L, L * Math.tan(0.03) * 1.15); beam.quaternion.setFromUnitVectors(V(0, -1, 0), tgt.clone().sub(src).normalize()); }
// Crew-Mitglied am Heck (wirft den Ring)
const CREW = makeBlock(randomLook(77, { top: "#d8ff2a", print: "txt:CREW", printCol: "#111111", hat: "cap", hatCol: "#0f1d33", pants: "#0f1d33", scale: 0.62, neon: "#d8ff2a" }), SEA);
// Rettungsring
const RING = new THREE.Group(); SEA.add(RING); RING.visible = false;
{ const tx = canvasTex(256, 16, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#f4f4f2" : "#ff5a14"; c.fillRect(i * 32, 0, 32, 16); } });
  const tr = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 32), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, emissive: "#ff5a14", emissiveIntensity: 0.35 })); tr.rotation.x = Math.PI / 2; RING.add(tr);
  const gl = glow("#ff8a40", 2.2, 0.45); RING.add(gl); }
// ---------- Tung Tung Tung Sahur (Holzstamm mit Glupschaugen, dünnen Armen/Beinen, Schläger) ----------
const woodTex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = "#a8643c"; c.fillRect(0, 0, w, h); const r = mulberry32(4);
  for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${r() > 0.5 ? "70,35,18" : "200,130,90"},${0.12 + r() * 0.2})`; c.lineWidth = 1 + r() * 2.5; c.beginPath(); let x = r() * w; c.moveTo(x, 0); for (let y = 0; y <= h; y += 16) { x += (r() - 0.5) * 5; c.lineTo(x, y); } c.stroke(); }
  for (let i = 0; i < 6; i++) { const cx = r() * w, cy = r() * h; c.strokeStyle = "rgba(70,35,18,.3)"; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.ellipse(cx, cy, k * 6, k * 16, 0, 0, 7); c.stroke(); } } });
function makeTung(scene) { const g = new THREE.Group(); scene.add(g); const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65 }), dark = M("#6e3a1e", { roughness: 0.7 }), limb = M("#a86a44", { roughness: 0.6 });
  const body = cyl(0.5, 0.5, 3.0, wood, 32); body.position.y = 2.6; g.add(body); const top = sph(0.5, wood, 32); top.scale.y = 0.16; top.position.y = 4.1; g.add(top);
  const face = new THREE.Group(); face.position.set(0, 3.3, 0); g.add(face);
  const eyeM = M("#f8f8f4", { roughness: 0.2 }), pupM = M("#0a0a0a", { roughness: 0.15 }); const pupils = [];
  for (const s of [-1, 1]) { const so = sph(0.2, dark, 20); so.scale.set(1, 1, 0.45); so.position.set(s * 0.2, 0.05, 0.4); face.add(so); const e = sph(0.165, eyeM, 24); e.scale.z = 0.75; e.position.set(s * 0.2, 0.05, 0.47); face.add(e);
    const p = sph(0.085, pupM, 16); p.scale.z = 0.6; p.position.set(s * 0.2, 0.05, 0.585); face.add(p); pupils.push(p); const hl = sph(0.022, NEON("#ffffff", 1.2), 8); hl.position.set(0.03, 0.03, 0.05); p.add(hl);
    const br = box(0.28, 0.06, 0.1, dark, 0.02); br.position.set(s * 0.2, 0.27, 0.46); br.rotation.z = -s * 0.18; face.add(br); }
  const nose = sph(0.08, wood, 16); nose.scale.set(1, 1.3, 0.9); nose.position.set(0, -0.14, 0.5); face.add(nose);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 6, 20, Math.PI * 0.75), dark); smile.position.set(0, -0.24, 0.47); smile.rotation.z = Math.PI + Math.PI * 0.125; face.add(smile);
  for (const s of [-1, 1]) { const ch = sph(0.08, wood, 12); ch.scale.set(1, 0.7, 0.5); ch.position.set(s * 0.27, -0.2, 0.43); face.add(ch); }
  const seg = (len, r, m) => { const c = cyl(r, r * 0.85, len, m, 12); c.geometry.translate(0, -len / 2, 0); return c; };
  const arms = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.55, 2.95, 0); g.add(sh); sh.add(seg(0.62, 0.075, limb)); const el = new THREE.Group(); el.position.y = -0.62; sh.add(el); el.add(seg(0.55, 0.065, limb));
    const hd = new THREE.Group(); hd.position.y = -0.58; el.add(hd); const palm = box(0.13, 0.16, 0.08, limb, 0.03); hd.add(palm); for (let f = 0; f < 4; f++) { const fi = box(0.025, 0.1, 0.03, limb, 0.01); fi.position.set(-0.045 + f * 0.03, -0.12, 0.01); hd.add(fi); } return { sh, el, hd }; });
  const legs = [-1, 1].map((s) => { const hp = new THREE.Group(); hp.position.set(s * 0.2, 1.15, 0); g.add(hp); hp.add(seg(0.52, 0.085, limb)); const kn = new THREE.Group(); kn.position.y = -0.52; hp.add(kn); kn.add(seg(0.55, 0.075, limb));
    const ft = box(0.22, 0.09, 0.38, limb, 0.04); ft.position.set(0, -0.58, 0.1); kn.add(ft); for (let k = 0; k < 5; k++) { const toe = sph(0.032, limb, 8); toe.position.set(-0.08 + k * 0.04, -0.58, 0.3); kn.add(toe); } return { hp, kn }; });
  const bat = new THREE.Group(); const bb = cyl(0.11, 0.035, 1.9, M("#c98a5a", { roughness: 0.5 }), 16); bb.position.y = -0.95; bat.add(bb); const knob = cyl(0.05, 0.05, 0.04, M("#c98a5a"), 12); knob.position.y = 0.02; bat.add(knob); arms[1].hd.add(bat); bat.position.set(0, -0.08, 0.04);
  const aura = glow("#ffcf6a", 9, 0.35); aura.position.y = 2.4; g.add(aura); const L = new THREE.PointLight("#ffd28a", 0, 45, 1.3); L.position.set(0, 3.5, 5); g.add(L);
  return { g, face, pupils, arms, legs, bat, aura, L }; }
const TUNG = makeTung(SEA); TUNG.g.visible = false; const TS = 1.45;
// Riesiger Baseballschläger (Geschenk)
const GIFT = new THREE.Group(); SEA.add(GIFT); { const b = cyl(0.17, 0.05, 2.6, M("#d8a070", { roughness: 0.45, emissive: "#6a3a10", emissiveIntensity: 0.3 }), 20); b.position.y = -1.3; GIFT.add(b); const gl = glow("#ffd28a", 4, 0.35); gl.position.y = -1.8; GIFT.add(gl); } GIFT.visible = false;
// ---------- Spieler (Klötzchen, orange Signatur-Puffer-Hoodie) ----------
const PL = makeBlock(randomLook(808, { top: "#ff7a1a", print: null, coatLen: undefined, pants: "#2c3446", hairStyle: "short", hair: "#3a2214", skin: "#e8b896", hat: undefined, headphones: undefined, glasses: undefined, backpack: undefined, scarf: undefined, bag: undefined, chain: undefined, beard: false, mustache: false, neon: "#ff9a3a", scale: 0.62, stripes: "#f4f2ee", sole: "#ff9a3a", soleGlow: true }), SEA);

// =====================================================================
// Zustand der Welt (reine Funktion von t)
// =====================================================================
{ const h = box(3, 2.2, 3, M("#c8ccd2", { metalness: 0.6, roughness: 0.4 }), 0.2); h.position.copy(SEARCH_LOCAL).add(V(0, -1.6, 0)); SHIP.add(h); }
const RL = V(-2.5, 0, -27);               // Landepunkt Rettungsring
const ROGUE0 = T.welle - 1.2, ROGUE_V = 22;
function seaAt(t) {
  seaState.calm = 1 + 0.3 * smooth(T.leer - 1, T.leer + 1, t) * (1 - smooth(T.sahur, T.tung, t)) - 0.45 * smooth(T.meer, T.weg, t);
  const amp = t < ROGUE0 ? 0 : 3.2 * smooth(ROGUE0, ROGUE0 + 0.8, t) * (1 - smooth(T.welle + 2.6, T.welle + 4.2, t));
  seaState.rogue = [1, 0, -45 + (t - ROGUE0) * ROGUE_V, amp];
  seaState.part = smooth(T.haut + 0.8, T.meer + 1.0, t); seaState.front = lerp(4, 900, Math.pow(smooth(T.haut + 0.8, T.weg + 0.6, t), 1.6));
  seaU.uT.value = t; seaU.uCalm.value = seaState.calm; seaU.uRogue.value.set(...seaState.rogue); seaU.uPart.value = seaState.part; seaU.uFront.value = seaState.front;
}
function shipAt(t) { SHIP.position.set(SHIP_X, Math.sin(t * 0.6) * 0.2, shipZ(t)); SHIP.rotation.set(Math.sin(t * 0.45) * 0.005, 0, Math.sin(t * 0.37) * 0.01); SHIP.updateMatrixWorld(true);
  seaU.uShip.value.set(SHIP_X, shipZ(t) + 150, 1); }
// Spielerweg im Wasser
const PK = [[T.splash, 0, 0], [T.schwimm, 0, 0.3], [T.null, 0.2, -4.5], [T.eng, -0.2, -7.5], [T.kraft, 0, -8.5], [T.welle, -0.8, -12], [T.leer, -0.4, -11], [T.meer, 0, -10]];
function PXZ(t) { let x = PK[0][1], z = PK[0][2]; for (let i = 0; i < PK.length - 1; i++) { if (t >= PK[i][0]) { const u = smooth(PK[i][0], PK[i + 1][0], t); x = lerp(PK[i][1], PK[i + 1][1], u); z = lerp(PK[i][2], PK[i + 1][2], u); } }
  const dr = 1 - smooth(T.meer, T.meer + 1, t); return [x + Math.sin(t * 0.7) * 0.25 * dr, z + Math.cos(t * 0.53) * 0.2 * dr]; }
const DUNK = [[T.minute + 0.45, 0.8, 1.0], [T.minute + 1.5, 0.6, 0.7], [T.welle + 0.6, 1.0, 1.3], [T.hilfe - 0.55, 0.45, 0.5], [T.schwimm + 1.1, 0.35, 0.35]];
const dunk = (t) => DUNK.reduce((d, [a, l, k]) => (t > a && t < a + l ? Math.max(d, Math.sin((t - a) / l * Math.PI) * k) : d), 0);
const sinkK = (t) => smooth(T.leer + 0.5, T.leer + 2.2, t) * (1 - smooth(T.sahur - 0.3, T.sahur + 0.9, t));
const swimming = (t) => (t > T.schwimm && t < T.null) || (t > T.kraft && t < T.welle + 0.3);
// Rettungsring
function ringAt(t) { let x = RL.x; const pos = -45 + (t - ROGUE0) * ROGUE_V; if (pos - 0.6 > x) x = pos - 0.6; const z = RL.z + (x - RL.x) * 0.12; return V(x, waveH(x, z, t) + 0.06, z); }
const ringPos = () => ringAt(curT);
let curT = 0;
// Blickrichtung (Gier) des Spielers
function yawAt(t, P) { let y = Math.PI; if (t > T.kraft && t < T.welle + 0.5) { y = Math.atan2(RL.x - P[0], RL.z - P[1]); }
  if (t >= T.nein - 0.4 && t < T.leer + 1.5) { const r = ringAt(t); y = Math.atan2(r.x - P[0], r.z - P[1]); }
  if (t > T.meer + 1) y = lerp(Math.PI, Math.PI / 2, smooth(T.meer + 1, T.weg, t)); return y; }
const BED = -DEPTH + 0.3;
// =====================================================================
// Spieler
// =====================================================================
PL.root.rotation.order = "YXZ";
const pv = { eye: V(0, 0, 0), yaw: Math.PI };
function playerAt(t) {
  const c = PL; resetPose(c); c.root.rotation.order = "YXZ"; c.root.visible = true; c.neck.visible = true; c.expr = "fear";
  if (t < T.kipp) { // an der Reling, schaut aufs Meer
    const p = SHIP.localToWorld(FALL_LOCAL.clone().add(V(0, 0.1, 0))); c.root.position.copy(p); c.root.rotation.set(0.12, Math.PI / 2, 0);
    c.arms.forEach((a, i) => a.rotation.set(-1.2, 0, (i ? -1 : 1) * 0.25)); c.neck.rotation.x = 0.35; c.expr = t < 2.15 ? "neutral" : "shock";
  } else if (t < T.kipp + 0.35) { // kippt über die Reling
    const u = ease.in(smooth(T.kipp, T.kipp + 0.35, t)), a = 0.12 + u * 1.5; const rx = -0.7, ry = -1.0;
    const lx = rx * Math.cos(a) + ry * Math.sin(a), ly = -rx * Math.sin(a) + ry * Math.cos(a);
    c.root.position.copy(SHIP.localToWorld(V(17.7 + lx, 17.1 + ly, 120))); c.root.rotation.set(a, Math.PI / 2, 0);
    c.arms.forEach((a2, i) => a2.rotation.set(-2.6 + Math.sin(t * 30 + i) * 0.4, 0, (i ? -1 : 1) * 0.6)); c.legs.forEach((l, i) => (l.rotation.x = (i ? 0.5 : -0.3))); c.expr = "shock";
  } else if (t < T.splash) { // Sturz
    const t0 = T.kipp + 0.35, u = smooth(t0, T.splash, t) * 0 + clamp((t - t0) / (T.splash - t0)); const a0 = 1.62, rx = -0.7, ry = -1.0;
    const p0 = SHIP.localToWorld(V(17.7 + rx * Math.cos(a0) + ry * Math.sin(a0), 17.1 - rx * Math.sin(a0) + ry * Math.cos(a0), 120)); p0.copy(new THREE.Vector3().copy(p0));
    const P0 = fallStart; c.root.position.set(lerp(P0.x, 0, u), lerp(P0.y, -1.4, u * u), lerp(P0.z, 0, u)); c.root.rotation.set(1.62 + u * 1.4, Math.PI / 2, Math.sin(u * 5) * 0.3);
    c.arms.forEach((a2, i) => a2.rotation.set(-2.4 + Math.sin(t * 22 + i * 2) * 0.9, 0, (i ? -1 : 1) * (0.6 + Math.sin(t * 17 + i) * 0.4))); c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 19 + i * 3) * 0.8)); c.expr = "shock";
  } else { // im Wasser
    const [x, z] = PXZ(t); const yaw = yawAt(t, [x, z]); const h = waveH(x, z, t); const sw = swimming(t);
    let y = h - (sw ? 0.85 : 1.38) - dunk(t) * 0.9 - sinkK(t) * 2.4; if (t < T.look + 0.4) y = lerp(-2.6, h - 1.38, smooth(T.splash, T.look + 0.4, t));
    const bed = y <= BED + 0.02 || t > T.weg - 0.5; y = Math.max(y, BED);
    c.root.position.set(x, y, z);
    if (bed) { c.root.rotation.set(0, yaw, 0); c.expr = t > T.weg ? "neutral" : "shock"; c.arms[0].rotation.set(-0.2, 0, 0.15); c.arms[1].rotation.set(-0.5, 0, -0.1); c.neck.rotation.x = -0.1; }
    else if (sw) { c.root.rotation.set(1.25, yaw, 0); c.arms.forEach((a, i) => a.rotation.set(-((t * 5.2 + i * Math.PI) % 6.283), 0, (i ? -1 : 1) * 0.2)); c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 12 + i * Math.PI) * 0.45)); c.neck.rotation.x = -0.9; }
    else { c.root.rotation.set(-0.12, yaw, 0); const w = t * 5.5; c.arms.forEach((a, i) => { const s = i ? -1 : 1; a.rotation.set(-0.9 + Math.sin(w + i) * 0.35, 0, s * (1.15 + Math.sin(w + i * 1.3) * 0.35)); });
      c.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 8 + i * Math.PI) * 0.5)); c.neck.rotation.y = Math.sin(t * 2.3) * 0.5 * (t < T.schiff ? 1 : 0.4); }
    if (t > T.hilfe && t < T.licht) { c.arms[1].rotation.set(-0.4, 0, 2.5 + Math.sin(t * 11) * 0.35); c.expr = "shock"; c.talk = 0.5 + Math.abs(Math.sin(t * 9)) * 0.4; c.neck.rotation.x = -0.25; }
    if (t > T.regel && t < T.minute) { c.talk = Math.abs(Math.sin(t * 38)) * 0.25; c.root.position.x += Math.sin(t * 47) * 0.015; }
  }
  faceUpdate(c, t);
}
let fallStart = V(0, 0, 0);
// POV-Arme (hängen an der Kamera)
const POVA = new THREE.Group(); SEA.add(POVA);
const povArm = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.21, -0.27, 0.02); POVA.add(sh); const sl = box(0.13, 0.13, 0.6, M("#ff7a1a", { roughness: 0.75 }), 0.03); sl.position.z = -0.3; sh.add(sl);
  const cuff = box(0.135, 0.135, 0.05, M("#f4f2ee"), 0.02); cuff.position.z = -0.58; sh.add(cuff); const hd = box(0.11, 0.055, 0.15, M("#e8b896", { roughness: 0.6 }), 0.02); hd.position.z = -0.68; sh.add(hd); return { sh, hd, s }; });
function povArms(mode, t, aim) { POVA.visible = !!mode; if (!mode) return; POVA.position.copy(camera.position); POVA.quaternion.copy(camera.quaternion); POVA.updateMatrixWorld(true);
  for (const { sh, s } of povArm) { sh.rotation.set(0, 0, 0); sh.visible = true;
    if (mode === "tread") { sh.rotation.set(-0.55 + Math.sin(t * 5.5 + s) * 0.12, s * (0.35 + Math.sin(t * 5.5 + s * 1.3) * 0.3), 0); }
    if (mode === "crawl") { const ph = ((t * 0.85 + (s > 0 ? 0.5 : 0)) % 1); sh.rotation.set(0.55 - 6.283 * ph, s * 0.08, 0); }
    if (mode === "reach") { if (s > 0) sh.rotation.set(0.45 + Math.sin(t * 13) * 0.02, 0.32 + Math.sin(t * 9) * 0.03, 0); else sh.rotation.set(-0.7 + Math.sin(t * 5) * 0.1, 0.3, 0); }
    if (mode === "hold") { if (s > 0) sh.rotation.set(-0.2, 0.2, 0); else sh.rotation.set(-0.8, 0.25, 0); }
    if (mode === "grab") { const u = aim ?? 0; if (s > 0) sh.rotation.set(lerp(-0.7, 0.25, u), lerp(0.2, 0.3, u), 0); else sh.rotation.set(-0.8, 0.25, 0); } } }
// =====================================================================
// Crew + Ring + Tung + Geschenk
// =====================================================================
function crewAt(t) { const c = CREW; resetPose(c); c.root.position.copy(SHIP.localToWorld(V(7, 16.1, 146.5))); c.root.rotation.y = 0; c.expr = "shock";
  const u = smooth(T.ring + 0.35, T.ring + 0.75, t); c.arms[1].rotation.set(lerp(0.9, -2.3, u), 0, -0.2); c.arms[0].rotation.set(-0.6, 0, 0.3); c.root.rotation.x = lerp(-0.1, 0.2, u); faceUpdate(c, t); }
function crewRing(t) { const u = clamp((t - (T.ring + 0.7)) / 2.2); if (t < T.ring + 0.7) { const p = new THREE.Vector3(); CREW.arms[1].updateMatrixWorld(true); CREW.arms[1].localToWorld(p.set(0, -1.15, 0.25)); return p; }
  return SHIP.localToWorld(V(7 + u * 2, 17.6 + 26 * u - 40 * u * u, 147 + 70 * u)); }
function tungAt(t) {
  const K = TUNG; K.g.visible = t >= T.sahur; if (!K.g.visible) return; K.g.scale.setScalar(TS);
  const hov = V(0, 0.9 + Math.sin(t * 1.6) * 0.2, -17.5);
  let p = V(0, 75, -26).lerp(hov, ease.out(smooth(T.sahur, T.tung + 0.2, t)));
  p.z += 0.8 * smooth(T.stare, T.gibt, t);
  p.y -= 0.6 * smooth(T.haut + 0.25, T.haut + 0.65, t);
  const land = V(5, BED, -8.5); p.lerp(land, ease.io(smooth(T.meer + 0.6, T.weg - 0.2, t)));
  let yaw = 0, walk = 0;
  if (t > T.meer + 0.6) yaw = lerp(0, Math.PI / 2, smooth(T.meer + 0.6, T.weg - 0.3, t));
  if (t > T.weg - 0.2) { const tw = Math.min(t, T.folg + 0.25) - (T.weg - 0.2); p.x += tw * 2.0; walk = t < T.folg + 0.25 ? 1 : 0; yaw = lerp(Math.PI / 2, -Math.PI / 2, ease.io(smooth(T.folg + 0.2, T.folg + 1.1, t))); }
  K.g.position.copy(p); K.g.rotation.set(0, yaw, 0);
  // Pose
  const [L, R] = K.arms; for (const a of K.arms) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); } L.sh.rotation.z = -0.22; R.sh.rotation.z = 0.22;
  R.sh.rotation.x = -0.45; R.el.rotation.x = -1.3; K.bat.rotation.set(-1.25, 0, 0);
  for (const l of K.legs) { l.hp.rotation.set(0, 0, 0); l.kn.rotation.set(0, 0, 0); }
  if (t < T.meer) { K.legs.forEach((l, i) => { l.hp.rotation.x = Math.sin(t * 1.3 + i) * 0.12; l.kn.rotation.x = 0.15; }); }
  // Klopfen bei „Tung Tung Tung“
  let tap = 0; for (const tt of [T.tung1, T.tung2, T.tung3]) if (t > tt - 0.05 && t < tt + 0.16) tap = Math.max(tap, Math.sin(clamp((t - tt + 0.05) / 0.21) * Math.PI));
  L.sh.rotation.x = -0.9 * smooth(T.tung - 0.2, T.tung + 0.2, t) * (1 - smooth(T.stare, T.stare + 0.4, t)); L.el.rotation.x = L.sh.rotation.x * 0.8; L.sh.rotation.z = lerp(-0.22, 0.35, smooth(T.tung - 0.2, T.tung + 0.2, t) * (1 - smooth(T.stare, T.stare + 0.4, t)));
  R.el.rotation.x -= 0; R.sh.rotation.x += tap * 0.55; K.bat.rotation.x += tap * 0.5;
  // Geschenk überreichen
  const give = smooth(T.gibt, T.gibt + 0.5, t) * (1 - smooth(T.gibt + 1.7, T.gibt + 2.2, t)); L.sh.rotation.x = lerp(L.sh.rotation.x, -1.45, give); L.el.rotation.x = lerp(L.el.rotation.x, -0.1, give); L.sh.rotation.z = lerp(L.sh.rotation.z, 0, give);
  // Schlag aufs Wasser
  if (t > T.haut - 0.1 && t < T.meer + 0.6) { const up = smooth(T.haut - 0.1, T.haut + 0.45, t), dn = smooth(T.haut + 0.5, T.haut + 0.7, t); R.sh.rotation.x = lerp(lerp(-0.45, -3.0, up), -1.2, dn); R.el.rotation.x = lerp(-1.3, -0.2, up); K.bat.rotation.x = lerp(-1.25, -0.2, up); }
  if (walk) { const ph = (t - T.weg) * 5.2; K.legs.forEach((l, i) => { const s = Math.sin(ph + i * Math.PI); l.hp.rotation.x = s * 0.6; l.kn.rotation.x = Math.max(0, -s) * 0.9; }); L.sh.rotation.x = Math.sin(ph) * 0.5; K.g.position.y += Math.abs(Math.cos(ph)) * 0.12; }
  if (t > T.weg - 0.2) { R.sh.rotation.x = -0.25; R.el.rotation.x = -0.7; K.bat.rotation.x = -1.9; }
  // Glupschaugen folgen der Kamera
  K.g.updateMatrixWorld(true); const cl = K.face.worldToLocal(camera.position.clone()); const d = cl.normalize();
  K.pupils.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 0.2 + d.x * 0.055, 0.05 + d.y * 0.055, 0.585); });
  K.aura.material.opacity = 0.35 + 0.15 * Math.sin(t * 3); K.L.intensity = 14 * smooth(T.sahur, T.tung, t);
}
function giftAt(t, pov) { GIFT.visible = t > T.tung && t < DURATION + 1; if (!GIFT.visible) return; GIFT.scale.setScalar(1.25);
  const hand = new THREE.Vector3(); TUNG.arms[0].hd.updateMatrixWorld(true); TUNG.arms[0].hd.getWorldPosition(hand);
  const u = ease.io(smooth(T.gibt + 0.9, T.gibt + 1.7, t)); const qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI)); // Griff oben? -> Schläger aufrecht
  if (u <= 0) { GIFT.position.copy(hand); GIFT.quaternion.setFromEuler(new THREE.Euler(Math.PI, 0, 0.2)); return; }
  let tgt, q;
  if (pov) { povArm[1].hd.updateMatrixWorld(true); tgt = povArm[1].hd.getWorldPosition(new THREE.Vector3()); q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI * 0.62, 0, -0.15))); }
  else { PL.arms[1].updateMatrixWorld(true); tgt = PL.arms[1].localToWorld(V(0, -1.0, 0.1)); q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PL.root.rotation.y, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-2.5, 0, 0.25))); }
  GIFT.position.copy(hand.lerp(tgt, u)); GIFT.quaternion.setFromEuler(new THREE.Euler(Math.PI, 0, 0.2)).slerp(q, u); }
// =====================================================================
// Kamera-Helfer
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
function look(pos, tgt, fov) { camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.fov = fov; camera.updateProjectionMatrix(); }
const headW = () => { PL.neck.updateMatrixWorld(true); return PL.neck.localToWorld(V(0, 0.44, 0)); };
// Ego-Perspektive: Auge knapp über der Welle, Blick über Gier/Neigung
function pov(t, yaw, pitch = 0, fov = 62, roll = 0) { const [x, z] = PXZ(t); const h = waveH(x, z, t);
  let y = h + 0.3 + Math.sin(t * 2.2) * 0.05 - dunk(t) * 1.1 - sinkK(t) * 2.2; if (t > T.meer) y = Math.max(y, BED + 1.55);
  camera.position.set(x, y, z); camera.up.set(Math.sin(roll) * Math.cos(yaw), Math.cos(roll), -Math.sin(roll) * Math.sin(yaw));
  camera.lookAt(x + Math.sin(yaw) * Math.cos(pitch), y + Math.sin(pitch), z + Math.cos(yaw) * Math.cos(pitch)); camera.fov = fov; camera.updateProjectionMatrix();
  // Kopf wippt mit der Wellenneigung
  const sl = (waveH(x + 0.6, z, t) - waveH(x - 0.6, z, t)) * 0.25; camera.rotateZ(sl); st.pov = true; }
// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const ST0 = { pov: false, arms: null, aim: 0, uw: null, rain: true, dark: 0, vig: 0.5, shake: 0, crew: false };
const st = { ...ST0 };
const SL = (x, y, z) => SHIP.localToWorld(V(x, y, z));
// 1) Luftaufnahme: Kreuzfahrtschiff im Sturm, Sturzflug Richtung Reling
shot(0, T.deck, (lt, t, d) => { const pl = SL(17, 17.5, 120); camSpline(lt, d, [SL(170, 120, 330), SL(95, 60, 210), SL(38, 24, 134)], [SL(0, 20, 0), SL(8, 20, 80), pl], ease.io, 56, 48); });
// 2) Spieler an der Reling (Gesicht, Regen, Lichter)
shot(T.deck, T.kipp, (lt, t, d) => { camSpline(lt, d, [SL(21.8, 17.2, 117.2), SL(20.6, 17.5, 118.4)], [SL(17.1, 17.55, 120)], ease.sine, 44, 40); hand(t, 0.03); });
// 3) Er rutscht aus und kippt über die Reling (vom Deck aus)
shot(T.kipp, T.kipp + 0.5, (lt, t, d) => { camSpline(lt, d, [SL(13.4, 18.8, 126.8), SL(14.0, 19.2, 125.6)], [SL(17.6, 17.0, 120.2), SL(18.8, 15.0, 120)], ease.out, 52, 56); shakeCam(t, 0.02); });
// 4) Von der Wasseroberfläche: Sturz Richtung Kamera, Aufprall
shot(T.kipp + 0.5, T.splash + 0.14, (lt, t, d) => { look(V(7.5, 1.4, 6.5), V(-1.5, 10, 0.5).lerp(V(0, 0.6, 0), ease.io(clamp(lt / d))), 60); hand(t, 0.06); if (t > T.splash) shakeCam(t, 0.08); });
// 5) Unter Wasser: Ego, Blasen, Blick nach oben
shot(T.splash + 0.14, T.look + 0.1, (lt, t, d) => { const u = lt / d; camera.position.set(0, lerp(-2.6, -0.9, u), 0); camera.up.set(0, 1, 0); camera.lookAt(0.6 * Math.sin(t * 3), 2, -1.5 + u); camera.fov = 70; camera.updateProjectionMatrix(); camera.rotateZ(Math.sin(t * 4) * 0.2); st.pov = true; st.uw = true; st.arms = "tread"; });
// 6) Ego: panisch umsehen
shot(T.look + 0.1, T.look + 2.7, (lt, t, d) => { const k = [Math.PI + 1.1, Math.PI - 0.9, Math.PI + 0.25, Math.PI + 2.2, Math.PI - 0.2]; const u = lt / d * (k.length - 1), i = Math.min(k.length - 2, Math.floor(u)), f = ease.io(u - i);
  pov(t, lerp(k[i], k[i + 1], f), 0.04 + Math.sin(t * 3) * 0.05, 64); st.arms = "tread"; hand(t, 0.04); });
// 7) Gesicht in den Wellen (Panik)
shot(T.look + 2.7, T.schiff, (lt, t, d) => { const hw = headW(); const yaw = PL.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const s = V(fw.z, 0, -fw.x);
  const c = hw.clone().add(fw.clone().multiplyScalar(lerp(2.6, 1.9, lt / d))).add(s.multiplyScalar(0.5)); c.y = Math.max(waveH(c.x, c.z, t) + 0.35, hw.y + 0.05); look(c, hw.clone().add(V(0, 0.05, 0)), 46); hand(t, 0.05); });
// 8) Ego: das Schiff fährt einfach weiter
shot(T.schiff, T.schwimm, (lt, t, d) => { pov(t, Math.PI + 0.08 + Math.sin(t * 0.9) * 0.05, 0.05, lerp(44, 36, lt / d)); st.arms = "tread"; hand(t, 0.03); });
// 9) Ego: kraulen, hinterher
shot(T.schwimm, T.null, (lt, t, d) => { pov(t, Math.PI + Math.sin(t * 2.6) * 0.06, 0.02, 66, Math.sin(t * 5.3) * 0.08); st.arms = "crawl"; });
// 10) Drohne: winziger Schwimmer, riesiges Meer
shot(T.null, T.regel, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x + 9, 30, z + 26), V(x + 4, 62, z + 14)], [V(x, 0, z), V(x - 2, 0, z - 20)], ease.sine, 52, 58); });
// 11) Nahaufnahme: zittern, Kälteschock
shot(T.regel, T.minute, (lt, t, d) => { const hw = headW(); const yaw = PL.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const s = V(fw.z, 0, -fw.x);
  const c = hw.clone().add(fw.clone().multiplyScalar(lerp(1.8, 1.35, lt / d))).add(s.multiplyScalar(-0.75)); c.y = Math.max(waveH(c.x, c.z, t) + 0.3, hw.y + 0.15); look(c, hw.clone().add(V(0, 0.02, 0)), 44); shakeCam(t, 0.008); });
// 12) Ego: Wellen schlagen über dir zusammen
shot(T.minute, T.eng, (lt, t, d) => { pov(t, Math.PI - 0.15 + Math.sin(t * 1.4) * 0.2, 0.08, 66, Math.sin(t * 3.1) * 0.1); st.arms = "tread"; hand(t, 0.04); });
// 13) Unter Wasser: strampelnde Beine von unten
shot(T.eng, T.hilfe, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x + 2.4, -4.2, z + 1.6), V(x + 1.6, -3.6, z + 1.0)], [V(x, -0.9, z)], ease.sine, 62, 58); st.uw = true; st.rain = false; });
// 14) Er schreit um Hilfe, winkt
shot(T.hilfe, T.licht, (lt, t, d) => { const hw = headW(); const yaw = PL.root.rotation.y; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const s = V(fw.z, 0, -fw.x);
  const c = hw.clone().add(fw.clone().multiplyScalar(lerp(3.0, 2.4, lt / d))).add(s.multiplyScalar(-1.3)); c.y = Math.max(waveH(c.x, c.z, t) + 0.4, hw.y + 0.45); look(c, hw.clone().add(V(0, 0.35, 0)), 52); hand(t, 0.05); });
// 15) Suchscheinwerfer streift übers Wasser (hinter dem Spieler, Blick zum Schiff)
shot(T.licht, T.findet, (lt, t, d) => { const hw = headW(); const c = hw.clone().add(V(1.4, 0.4, 2.8)); c.y = Math.max(waveH(c.x, c.z, t) + 0.5, hw.y + 0.5); look(c, V(hw.x - 6, hw.y + 3, hw.z - 60).lerp(V(hw.x + 4, 1, hw.z - 30), lt / d), 50); hand(t, 0.05); });
// 16) Von oben: der Lichtkegel verfehlt ihn knapp
shot(T.findet, T.ring, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x - 10, 34, z + 18), V(x - 6, 40, z + 10)], [V(x, 0, z - 2)], ease.sine, 50, 46); });
// 17) Heck: Crew wirft einen Rettungsring
shot(T.ring, T.kraft, (lt, t, d) => { camSpline(lt, d, [SL(1.0, 19.2, 139.5), SL(2.0, 19.8, 138.6)], [SL(7, 17.4, 147), SL(9, 17, 165)], ease.sine, 56, 52); st.crew = true; hand(t, 0.03); });
// 18) Ego: schwimm zum Ring!
shot(T.kraft, T.welle, (lt, t, d) => { const [x, z] = PXZ(t); pov(t, Math.atan2(RL.x - x, RL.z - z) + Math.sin(t * 2.6) * 0.05, -0.02, 60, Math.sin(t * 5.3) * 0.07); st.arms = "crawl"; });
// 19) Totale: Riesenwelle nimmt den Ring mit
shot(T.welle, T.nein, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x - 14, 7.5, z + 12), V(x - 9, 9.5, z + 9)], [V(x + 1, 0.5, z - 9), V(x + 9, 1, z - 12)], ease.sine, 56, 54); hand(t, 0.06); });
// 20) Ego: greift ins Leere, Ring treibt weg
shot(T.nein, T.leer, (lt, t, d) => { const [x, z] = PXZ(t); const r = ringAt(t); pov(t, Math.atan2(r.x - x, r.z - z), 0.02, 50); st.arms = "reach"; hand(t, 0.03); });
// 21) Ego: du gehst unter, alles wird dunkel
shot(T.leer, T.leer + 2.0, (lt, t, d) => { pov(t, Math.PI * 0.6 + lt * 0.1, lerp(0.05, 0.6, smooth(0.3, 1.8, lt)), 64, Math.sin(t * 2) * 0.1); st.arms = "tread"; st.dark = 0.25 * smooth(0, 1.8, lt); st.vig = 0.85; });
// 22) Hoch oben: allein im schwarzen Sturm
shot(T.leer + 2.0, T.sahur, (lt, t, d) => { const [x, z] = PXZ(t); camSpline(lt, d, [V(x + 3, 12, z + 6), V(x + 2, 30, z + 4)], [V(x, -1, z)], ease.sine, 50, 60); st.dark = 0.15; st.vig = 0.8; });
// 23) Gold im Himmel: Tung Tung Tung Sahur schwebt herab
shot(T.sahur, T.tung, (lt, t, d) => { const [x, z] = PXZ(t); const c = V(x + 2.2, 0, z + 4.0); c.y = waveH(c.x, c.z, t) + 0.9; look(c, V(0, lerp(30, 6, ease.out(clamp(lt / d))), -16), 54); hand(t, 0.04); });
// 24) Froschperspektive: Sahur klopft mit dem Schläger
shot(T.tung, T.stare, (lt, t, d) => { camSpline(lt, d, [V(3.2, 0, -8.0), V(2.2, 0, -9.0)], [V(0, 4.6, -17.5)], ease.sine, 56, 50); camera.position.y = Math.max(camera.position.y, waveH(camera.position.x, camera.position.z, t) + 0.5); camera.lookAt(0, 4.4, -17.5);
  for (const tt of [T.tung1, T.tung2, T.tung3]) if (t > tt && t < tt + 0.2) shakeCam(t, 0.05); });
// 25) Ego: er starrt dich nur an
shot(T.stare, T.gibt, (lt, t, d) => { const [x, z] = PXZ(t); const g = TUNG.g.position; pov(t, Math.atan2(g.x - x, g.z - z), 0.5, lerp(56, 46, lt / d)); st.arms = "tread"; });
// 26) Ego: du nimmst den riesigen Schläger
shot(T.gibt, T.haut, (lt, t, d) => { const [x, z] = PXZ(t); const g = TUNG.g.position; pov(t, Math.atan2(g.x - x, g.z - z), lerp(0.55, 0.3, smooth(0.8, 2, lt)), 62); st.arms = lt > 1.7 ? "hold" : "grab"; st.aim = smooth(0.5, 1.4, lt); });
// 27) Totale: er haut aufs Wasser
shot(T.haut, T.meer, (lt, t, d) => { camSpline(lt, d, [V(-15, 4.5, -3), V(-17, 5.5, -1)], [V(0, 4, -14)], ease.sine, 54, 58); if (t > T.haut + 0.7) shakeCam(t, 0.18 * (1 - smooth(T.haut + 0.7, T.meer, t))); });
// 28) Epische Luftaufnahme: das Meer teilt sich
shot(T.meer, T.weg, (lt, t, d) => { camSpline(lt, d, [V(-55, 30, 38), V(-62, 62, 30)], [V(10, -8, -10), V(70, -18, -8)], ease.sine, 56, 60); if (lt < 0.8) shakeCam(t, 0.12 * (1 - lt / 0.8)); });
// 29) Am Meeresboden: Sahur läuft weg … und dreht sich um
shot(T.weg, DURATION + 1, (lt, t, d) => { const p = PL.root.position; const tg = TUNG.g.position; camSpline(lt, d, [V(p.x - 4.4, BED + 3.1, p.z + 0.5), V(p.x - 6.8, BED + 3.7, p.z + 0.65)], [V(tg.x, BED + 3.5, CZ)], ease.sine, 54, 50); camera.lookAt(lerp(p.x, tg.x, 0.5), BED + 3.2, lerp(p.z, CZ, 0.5)); st.rain = false; });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3); curT = t;
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  seaAt(t); shipAt(t);
  // Sturzstartpunkt (deterministisch)
  { const a0 = 1.62, rx = -0.7, ry = -1.0, t0 = T.kipp + 0.35; SHIP.position.z = shipZ(t0); SHIP.updateMatrixWorld(true); fallStart = SHIP.localToWorld(V(17.7 + rx * Math.cos(a0) + ry * Math.sin(a0), 17.1 - rx * Math.sin(a0) + ry * Math.cos(a0), 120)); shipAt(t); }
  playerAt(t); tungAt(t);
  if (t > T.ring - 1 && t < T.kraft + 1) crewAt(t); CREW.root.visible = t > T.ring - 1 && t < T.kraft + 1;
  s.f(lt, t, d);
  SEA.updateMatrixWorld(true);
  tungAt(t); giftAt(t, st.pov && st.arms);
  const cp = camera.position;
  const under = st.uw ?? cp.y < waveH(cp.x, cp.z, t) - 0.03;
  // Spieler im POV ausblenden
  PL.root.visible = !st.pov; povArms(st.pov ? st.arms : null, t, st.aim); if (st.pov && st.arms) giftAt(t, true);
  // Ring
  RING.visible = false;
  if (st.crew && t > T.ring - 1) { RING.visible = t < T.ring + 2.9; RING.position.copy(crewRing(t)); RING.rotation.set(t * 4, t * 3, 0); }
  else if (t > T.kraft - 0.5 && t < T.sahur) { RING.visible = true; const r = ringAt(t); RING.position.copy(r); const e = 0.5; RING.rotation.set((waveH(r.x, r.z + e, t) - waveH(r.x, r.z - e, t)) * 0.8, 0, -(waveH(r.x + e, r.z, t) - waveH(r.x - e, r.z, t)) * 0.8); }
  // Meeresboden
  SEABED.visible = seaState.part > 0.02; FISH.forEach((f, i) => { const k = t * (8 + i) + f.userData.s; f.rotation.set(Math.sin(k) * 0.6, f.userData.s, Math.sin(k * 1.3) * 0.8); f.position.y = BED + 0.15 + Math.abs(Math.sin(k * 0.5)) * 0.25; });
  // Suchscheinwerfer
  { const [x, z] = t < T.splash ? [0, 0] : PXZ(t); updateSearch(t, { x, z }); const vis = t < T.meer; SEARCH.visible = beam.visible = beamGlow.visible = vis; }
  // Splash beim Aufprall / beim Schlag
  splash.visible = false;
  if (t > T.splash && t < T.splash + 1.7 && !st.uw) { splash.visible = true; updateSplash(V(0, 0, 0), t - T.splash, 1.4); }
  const slamT = T.haut + 0.7; if (t > slamT && t < slamT + 1.8) { splash.visible = true; updateSplash(V(0.5, 0, -11.5), t - slamT, 3.2); }
  // Himmel, Blitze
  const fl = flashAt(t) + (t > slamT && t < slamT + 0.5 ? (1 - (t - slamT) / 0.5) * 1.2 : 0);
  skyU.flash.value = fl; skyU.time.value = t; skyU.gold.value = smooth(T.sahur, T.tung, t) * (1 + 0.6 * smooth(T.meer, T.weg, t));
  boltL.intensity = fl * 3.5; g.flash.value = fl * 0.12; g.flashCol.value.set(t > T.haut ? "#ffe6b0" : "#dfe8ff");
  sHemi.intensity = 0.38 + 0.25 * smooth(T.meer, T.weg, t); moonL.intensity = 0.3 + 0.5 * smooth(T.meer, T.weg, t);
  // Nebel/Unterwasser
  if (under) { SEA.fog.color.copy(FOG_UNDER); SEA.fog.density = 0.11; skyU.fogC.value.copy(FOG_UNDER); g.sat.value = 0.75; g.vig.value = 0.8; bubbles.visible = true; const fw = new THREE.Vector3(); camera.getWorldDirection(fw); updateBubbles(t, cp, fw); }
  else { SEA.fog.color.copy(FOG_AIR).lerp(new THREE.Color("#3a2c18"), skyU.gold.value * 0.25); SEA.fog.density = lerp(0.0042, 0.0024, smooth(T.meer, T.weg, t)); skyU.fogC.value.copy(SEA.fog.color); bubbles.visible = false; }
  rain.visible = st.rain && !under; if (rain.visible) updateRain(t, cp);
  // Licht an der Kamera
  camFill.position.copy(cp).add(V(0, 1.2, 0.3)); camFill.intensity = st.pov ? 0 : 2.4; camFill.distance = 14;
  g.dark.value = st.dark; g.vig.value = Math.max(g.vig.value, st.vig); if (st.pov && !under) g.vig.value = Math.max(g.vig.value, 0.62);
  camera.near = st.pov ? 0.04 : 0.08; camera.far = 9000; camera.updateProjectionMatrix();
  seaU.uOff.value.set(Math.round(cp.x * 4) / 4, Math.round(cp.z * 4) / 4);
  bloom.strength = 0.8; bloom.threshold = 0.8;
  rpass.scene = SEA; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(SEA, camera); ready = true; renderAt(pending); })();
