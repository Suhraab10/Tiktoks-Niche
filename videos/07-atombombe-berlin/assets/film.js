// „Was wäre, wenn …“ – Video 07 „Atombombe über Berlin“ (Three.js, Neon-Glow-Look), reine Funktion der Timeline-Zeit t.
// Einheiten: Meter. Fernsehturm steht im Ursprung. x = Osten, z = Süden.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T } from "./timing.js";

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
  if (o.scarf) { const sc = box(1.1, 0.2, 0.66, M(o.scarf), 0.06); sc.position.y = 2.1; root.add(sc); const en = box(0.2, 0.5, 0.06, M(o.scarf), 0.03); en.position.set(0.22, 1.82, 0.32); root.add(en); }
}
function addHeadGear(o, add) {
  if (o.headphones) { const hm = M(o.headphones, { roughness: 0.4 }); add(1.0, 0.07, 0.14, hm, 0, 0.98, 0, 0.03); for (const s of [-1, 1]) add(0.12, 0.3, 0.3, hm, s * 0.5, 0.48, 0, 0.05); }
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
// CITY: Neon-Berlin bei Nacht
// =====================================================================
const CITY = new THREE.Scene(); CITY.environment = ENV; CITY.environmentIntensity = 0.25;
CITY.fog = new THREE.FogExp2("#2a1438", 0.00011);
const skyU = { fire: { value: 0 }, white: { value: 0 }, fdir: { value: V(0, 0.1, -1) }, fogC: { value: new THREE.Color("#2a1438") } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(100000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=q.xyww; }",
  fragmentShader: `uniform float fire, white; uniform vec3 fdir; uniform vec3 fogC; varying vec3 p;
    float h(vec3 q){ return fract(sin(dot(q, vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ float y=clamp(p.y,0.,1.); vec3 top=vec3(0.012,0.014,0.05), mid=vec3(0.06,0.03,0.14), hor=vec3(0.32,0.12,0.34);
      vec3 c=mix(hor, mid, smoothstep(0.,0.12,y)); c=mix(c, top, smoothstep(0.1,0.6,y));
      vec3 g=floor(p*420.); float s=step(0.9975,h(g))*smoothstep(0.05,0.3,y)*(1.-fire); c+=vec3(s);
      float f=max(dot(p,normalize(fdir)),0.); c+=fire*(vec3(1.,0.45,0.12)*pow(f,3.)*1.6+vec3(0.5,0.2,0.08)*(1.-y)*0.9);
      c=mix(fogC, c, smoothstep(-0.02,0.3,p.y)); c=mix(c, vec3(1.,0.95,0.88)*3., white); gl_FragColor=vec4(c,1.); }` }));
sky.frustumCulled = false; CITY.add(sky);
const hemi = new THREE.HemisphereLight("#6a7cff", "#1a1020", 0.55); CITY.add(hemi);
const moonL = new THREE.DirectionalLight("#8aa0ff", 0.5); moonL.position.set(300, 500, 200); CITY.add(moonL);
const camFill = new THREE.PointLight("#ffd6f0", 0, 30, 1.2); CITY.add(camFill);
const fireL = new THREE.PointLight("#ffe2b0", 0, 0, 0); CITY.add(fireL); // Licht des Feuerballs (ohne Abfall)
const CI = instancer(CITY);
// Boden
const groundM = new THREE.MeshStandardMaterial({ color: "#0b0b14", roughness: 0.55, metalness: 0.2 });
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(240000, 240000), groundM); g.rotation.x = -Math.PI / 2; CITY.add(g); }
const plazaTex = canvasTex(512, 512, (c) => { c.fillStyle = "#262433"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#3a3850"; c.lineWidth = 2; for (let i = 0; i <= 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } const r = mulberry32(5); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * 512, r() * 512, 2, 2); } }, [40, 40]);
const plazaM = new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.35, metalness: 0.25 });
function flat(w, d, m, x, z, y = 0.02) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); CITY.add(p); return p; }
flat(560, 400, plazaM, 40, 20);
const roadM = new THREE.MeshStandardMaterial({ color: "#121218", roughness: 0.4, metalness: 0.3 });
const laneM = NEON("#ffe7a0", 0.8);
function road(x0, z0, x1, z1, w) { const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); const p = flat(len, w, roadM, (x0 + x1) / 2, (z0 + z1) / 2, 0.03); p.rotation.z = -a;
  for (let s = 0; s < len; s += 18) CI.add("lane", UBOX, laneM, V(x0 + Math.cos(a) * s, 0.05, z0 + Math.sin(a) * s), QY(-a), V(7, 0.02, 0.25)); }
// ---------- Fernsehturm ----------
const TOWER = new THREE.Group(); CITY.add(TOWER);
const concrete = M("#6e7280", { roughness: 0.55, metalness: 0.2 });
{ const sh = cyl(4.6, 16, 250, concrete, 32); sh.position.y = 125; TOWER.add(sh);
  for (let y = 20; y < 200; y += 30) { const rg = cyl(16 - y * 0.046 + 0.3, 16 - y * 0.046 + 0.3, 0.8, NEON("#ff2bd6", 1.4), 32); rg.position.y = y; TOWER.add(rg); }
  for (let i = 0; i < 3; i++) { const st = box(1.2, 245, 1.2, NEON("#00e5ff", 1.6)); const a = i * 2.094; st.position.set(Math.cos(a) * 10, 122, Math.sin(a) * 10); st.rotation.set(Math.sin(a) * 0.024, 0, -Math.cos(a) * 0.024); TOWER.add(st); } }
const kugelM = new THREE.MeshStandardMaterial({ color: "#d0d4de", metalness: 0.9, roughness: 0.25, envMapIntensity: 1.2 });
{ const k = sph(16, kugelM, 48); k.position.y = 213; TOWER.add(k);
  const band = cyl(16.25, 16.25, 4, NEON("#ff2bd6", 1.8), 48); band.position.y = 215; TOWER.add(band);
  const band2 = cyl(15.2, 15.2, 1.2, NEON("#ffffff", 1.6), 48); band2.position.y = 205; TOWER.add(band2);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const p = box(1.2, 5, 0.5, NEON("#ffe7b0", 1.4)); p.position.set(Math.cos(a) * 16.1, 222, Math.sin(a) * 16.1); p.rotation.y = -a + Math.PI / 2; p.scale.set(1, 1, 1); TOWER.add(p); }
  const top = cyl(4.4, 4.6, 40, concrete, 24); top.position.y = 248; TOWER.add(top);
  for (let i = 0; i < 12; i++) { const s = cyl(1.6, 1.6, 10, M(i % 2 ? "#e8e8e8" : "#d01818", { roughness: 0.5 }), 12); s.position.y = 273 + i * 8; s.scale.setScalar(1 - i * 0.06); TOWER.add(s); }
  const tip = glow("#ff2020", 24); tip.position.y = 368; TOWER.add(tip); const mid = glow("#ff2020", 16); mid.position.y = 255; TOWER.add(mid); }
// Pavillon (Faltdächer) am Fuß
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const g = new THREE.Group(); g.position.set(Math.cos(a) * 34, 0, Math.sin(a) * 34); g.rotation.y = -a;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(20, 14, 4, 1, true), M("#7a7e8c", { roughness: 0.5, side: THREE.DoubleSide })); roof.position.y = 9; roof.rotation.y = Math.PI / 4; g.add(roof);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(20, 14, 4, 1, true)), lineMat("#00e5ff")); edge.position.y = 9; edge.rotation.y = Math.PI / 4; g.add(edge);
  const glass = box(26, 5, 26, M("#1a2440", { emissive: "#ffb870", emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.5 })); glass.position.y = 2.5; g.add(glass); TOWER.add(g); }
// ---------- Weltzeituhr ----------
const WZU = new THREE.Group(); WZU.position.set(95, 0, 60); CITY.add(WZU);
const clockTex = canvasTex(512, 256, () => {}); // wird in drawClock gezeichnet
function drawClock(txt) { const c = clockTex.image.getContext("2d"); c.fillStyle = "#04060c"; c.fillRect(0, 0, 512, 256); c.font = "700 170px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#00e5ff"; c.shadowBlur = 30; c.fillStyle = "#bff6ff"; c.fillText(txt, 256, 136); clockTex.needsUpdate = true; }
drawClock("18:42");
{ const col = cyl(0.9, 1.1, 6.5, M("#8a8f98", { metalness: 0.8, roughness: 0.3 }), 16); col.position.y = 3.25; WZU.add(col);
  const base = cyl(4.2, 4.6, 0.5, M("#5a5f6a", { metalness: 0.4 }), 32); base.position.y = 0.25; WZU.add(base);
  const ring = new THREE.Group(); ring.position.y = 8; WZU.add(ring); WZU.userData.ring = ring;
  const drum = cyl(4.4, 4.4, 2.6, M("#202634", { metalness: 0.6, roughness: 0.3 }), 24); ring.add(drum);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const p = box(1.0, 2.2, 0.1, NEON(NEONC[i % NEONC.length], 0.9)); p.position.set(Math.cos(a) * 4.42, 0, Math.sin(a) * 4.42); p.rotation.y = -a + Math.PI / 2; ring.add(p); }
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); disp.position.set(0, 4.6, 1.0); WZU.add(disp); WZU.userData.disp = disp;
  const dispBack = box(4.5, 2.4, 0.3, M("#111")); dispBack.position.set(0, 4.6, 0.8); WZU.add(dispBack);
  const atom = new THREE.Group(); atom.position.y = 11.2; WZU.add(atom); WZU.userData.atom = atom;
  for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.06, 6, 40), NEON("#ffe14a", 1.5)); o.rotation.set(i * 1.05, i * 0.7, 0); atom.add(o); const b = sph(0.28, NEON("#ff8a00", 1.6), 12); b.position.set(Math.cos(i * 2.1) * 1.8, Math.sin(i * 2.1) * 1.2, 0); atom.add(b); }
  const st = cyl(0.12, 0.12, 2.6, M("#8a8f98", { metalness: 0.8 }), 8); st.position.y = 10.2; WZU.add(st); }
// ---------- Schilder ----------
function signTex(text, col, bg = "#05060c", w = 512, h = 160, font = 110) { return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = col; c.fillText(text, w / 2, h / 2 + 6); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); }); }
function sign(scene, text, col, w, x, y, z, ry = 0, k = 1.6) { const tex = signTex(text, col); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 512), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(k, k, k), toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
function uSign(scene, x, y, z, ry = 0) { const t = canvasTex(128, 128, (c) => { c.fillStyle = "#1554c8"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#fff"; c.font = "700 104px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U", 64, 70); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); const p = cyl(0.12, 0.12, y, M("#444"), 8); p.position.set(x, y / 2 - 1.2, z - 0.1); scene.add(p); }
function sSign(scene, x, y, z, ry = 0) { const t = canvasTex(128, 128, (c) => { c.fillStyle = "#0a0a0a"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#13a538"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 96px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("S", 64, 70); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5), transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); }
// ---------- Gebäude in der Nähe (einzeln, mit passendem Fensterraster) ----------
const OBST = []; // Hindernisse für Fußgänger (Kreise: x, z, r)
const nearB = [];
function building(x, z, w, h, d, seed, o = {}) {
  const fl = Math.max(3, Math.round(h / 3.2)), cols = Math.max(2, Math.round(w / 3.4)); const tex = windowTex(seed, cols, fl, o.warm ?? 0.55, o.lit ?? 0.5); const texS = windowTex(seed + 1, Math.max(2, Math.round(d / 3.4)), fl, o.warm ?? 0.55, o.lit ?? 0.5);
  const base = new THREE.Color(o.col || "#1a1b2a");
  const mf = new THREE.MeshStandardMaterial({ color: base, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 1.3, roughness: 0.6, map: tex });
  const ms = new THREE.MeshStandardMaterial({ color: base, emissiveMap: texS, emissive: "#ffffff", emissiveIntensity: 1.3, roughness: 0.6, map: texS });
  const mr = M("#15151f");
  const b = new THREE.Mesh(UBOX, [ms, ms, mr, mr, mf, mf]); b.scale.set(w, h, d); b.position.set(x, h / 2, z); b.rotation.y = o.ry || 0; CITY.add(b);
  const nc = o.neon || NEONC[seed % NEONC.length]; const q = QY(o.ry || 0);
  const P = (lx, ly, lz) => V(lx, ly, lz).applyQuaternion(q).add(V(x, 0, z));
  for (const [lx, lz, sx, sz] of [[0, d / 2, w, 0.5], [0, -d / 2, w, 0.5], [w / 2, 0, 0.5, d], [-w / 2, 0, 0.5, d]]) CI.add("roofneon", UBOX, NEON("#ffffff", 2), P(lx, h + 0.3, lz), q, V(sx + 0.5, 0.5, sz + 0.5), nc);
  if (o.stripes) for (const sx of [-1, 1]) CI.add("roofneon", UBOX, NEON("#ffffff", 2), P(sx * w / 2, h / 2, d / 2 + 0.3), q, V(0.5, h, 0.5), nc);
  OBST.push([x, z, Math.hypot(w, d) / 2 + 1]); nearB.push(b); return b;
}
// Alexanderplatz-Rand
building(215, 20, 40, 125, 30, 11, { neon: "#00e5ff", stripes: true, warm: 0.4 }); // Hotel-Hochhaus
sign(CITY, "HOTEL BERLIN", "#00e5ff", 34, 215, 118, 35.6, 0);
building(110, 185, 150, 32, 46, 12, { neon: "#ff2bd6" }); sign(CITY, "KAUFHAUS", "#ff2bd6", 44, 110, 26, 161.6, Math.PI);
building(-40, 210, 90, 28, 40, 13, { neon: "#ffe14a" }); sign(CITY, "KINO", "#ffe14a", 16, -40, 20, 189.6, Math.PI);
building(300, 140, 60, 45, 50, 14, { neon: "#39ff88" }); building(300, -120, 70, 60, 40, 15, { neon: "#7a5cff", stripes: true });
building(-150, -160, 70, 40, 60, 16, { neon: "#ff8a00" }); building(60, -200, 120, 36, 40, 17, { neon: "#3d8bff" });
building(-170, 30, 50, 22, 60, 18, { neon: "#ff3355" }); // Rathaus-Block
sign(CITY, "CURRYWURST", "#ffe14a", 9, 165, 6, 85, -Math.PI / 2, 1.8);
sign(CITY, "SPÄTI", "#39ff88", 7, 165, 6, 105, -Math.PI / 2, 1.8);
uSign(CITY, 130, 4.2, 95, -Math.PI / 2 + 0.3); sSign(CITY, 150.5, 12, 60, -Math.PI / 2);
// Kiosk + Bänke + Bäume auf dem Platz (Hindernisse)
{ const k = box(4, 3, 3, M("#2a2238"), 0.1); k.position.set(140, 1.5, 95); CITY.add(k); OBST.push([140, 95, 3.2]);
  const awn = box(4.6, 0.3, 4, NEON("#ff8a00", 0.8)); awn.position.set(140, 3.2, 95); CITY.add(awn); }
const TREES = [[60, 20], [125, 25], [60, 110], [125, 125], [40, 70]];
for (const [x, z] of TREES) { const tr = cyl(0.3, 0.4, 5, M("#3a2a20"), 8); tr.position.set(x, 2.5, z); CITY.add(tr); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), M("#1d4a2a", { roughness: 0.9, emissive: "#0a2a10", emissiveIntensity: 0.4 })); l.position.set(x + (hash(i, x) - 0.5) * 2.4, 6.5 + hash(i, z) * 1.6, z + (hash(i + 3, x) - 0.5) * 2.4); CITY.add(l); }
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.08, 6, 32), NEON("#39ff88", 1.2)); ringL.rotation.x = Math.PI / 2; ringL.position.set(x, 0.15, z); CITY.add(ringL); OBST.push([x, z, 1.9]); }
for (const [x, z, ry] of [[85, 35, 0], [105, 85, Math.PI / 2], [70, 90, 0.4]]) { const b = box(3.2, 0.5, 0.8, M("#5a4a3a")); b.position.set(x, 0.55, z); b.rotation.y = ry; CITY.add(b); const bl = box(3.2, 0.7, 0.12, M("#5a4a3a")); bl.position.set(x - Math.sin(ry) * 0.4, 1.1, z - Math.cos(ry) * 0.4); bl.rotation.y = ry; CITY.add(bl); OBST.push([x, z, 2.0]); }
OBST.push([95, 60, 5.2]); // Weltzeituhr
for (let i = 0; i < 6; i++) OBST.push([Math.cos(i / 6 * 6.283) * 34, Math.sin(i / 6 * 6.283) * 34, 18]);
// Laternen
const LAMPS = [[52, 50], [135, 55], [90, 125], [52, 125], [135, 128]];
for (const [x, z] of LAMPS) { const p = cyl(0.12, 0.16, 6, M("#2a2c30", { metalness: 0.7 }), 8); p.position.set(x, 3, z); CITY.add(p); const h = box(0.8, 0.25, 0.8, NEON("#ffe2b0", 1.4)); h.position.set(x, 6.1, z); CITY.add(h); const g = glow("#ffcf8a", 6, 0.6); g.position.set(x, 6, z); CITY.add(g); OBST.push([x, z, 0.8]); }
// ---------- S-Bahn-Viadukt (entlang z bei x = 152) + Zug ----------
{ const vm = M("#3a2f3a", { roughness: 0.8 }); for (let z = -600; z < 600; z += 20) { const pier = box(3, 8, 12, vm); pier.position.set(152, 4, z); CITY.add(pier); }
  const deck = box(12, 2, 1200, vm); deck.position.set(152, 9, 0); CITY.add(deck); for (const s of [-1, 1]) { const n = box(0.3, 0.3, 1200, NEON("#ff2bd6", 1.2)); n.position.set(152 + s * 6.1, 9.8, 0); CITY.add(n); } }
const TRAIN = new THREE.Group(); CITY.add(TRAIN);
for (let i = 0; i < 4; i++) { const car = box(3, 3.6, 17.5, M("#b5121b", { roughness: 0.4 }), 0.3); car.position.set(0, 0, i * 18); TRAIN.add(car); const up = box(3.05, 1.2, 17.5, M("#f2c400", { roughness: 0.4 }), 0.2); up.position.set(0, 1.4, i * 18); TRAIN.add(up);
  for (const s of [-1, 1]) { const w = box(0.05, 1, 15, NEON("#fff1c8", 1.3)); w.position.set(s * 1.53, 0.7, i * 18); TRAIN.add(w); } }
function updateTrain(t) { TRAIN.position.set(152, 11.8, -300 + ((t * 14) % 700)); }
// Tram
const TRAM = new THREE.Group(); CITY.add(TRAM);
for (let i = 0; i < 3; i++) { const car = box(10, 3.3, 2.6, M("#f2c400", { roughness: 0.4 }), 0.3); car.position.set(i * 10.4, 1.9, 0); TRAM.add(car); for (const s of [-1, 1]) { const w = box(8.5, 1.1, 0.05, NEON("#fff1c8", 1.2)); w.position.set(i * 10.4, 2.3, s * 1.32); TRAM.add(w); } }
road(-150, 140, 600, 140, 14);
function updateTram(t) { TRAM.position.set(260 - t * 7, 0, 140); }
// ---------- Unter den Linden + Brandenburger Tor (Westen) ----------
road(-150, 150, -2600, 150, 22); road(500, -20, 3800, -20, 30);
const LINDEN = [];
const TRUNKG = new THREE.CylinderGeometry(0.25, 0.35, 1, 6), LEAFG = new THREE.IcosahedronGeometry(1, 1), lleafM = M("#1f4a2e", { roughness: 0.9, emissive: "#0c2a14", emissiveIntensity: 0.5 });
const lbodyTex = windowTex(31, 14, 7, 0.75, 0.55), lbodyM = new THREE.MeshStandardMaterial({ color: "#20212e", map: lbodyTex, emissiveMap: lbodyTex, emissive: "#ffffff", emissiveIntensity: 1.2, roughness: 0.6 });
for (let x = -200; x > -2240; x -= 16) for (const s of [-1, 1]) { const z = 150 + s * 15; CI.add("ltrunk", TRUNKG, M("#2a1e18"), V(x, 2.5, z), null, V(1, 5, 1)); CI.add("lleaf", LEAFG, lleafM, V(x, 6.5, z), null, V(3.4, 2.8, 3.4)); LINDEN.push([x, z]); }
for (let x = -260; x > -2200; x -= 70) for (const s of [-1, 1]) { const h = 20 + hash(x, s) * 8; CI.add("lbody", UBOX, lbodyM, V(x, h / 2, 150 + s * 46), null, V(64, h, 26));
  CI.add("roofneon", UBOX, NEON("#ffffff", 2), V(x, h + 0.3, 150 + s * 33), null, V(64, 0.5, 0.5), NEONC[(Math.abs(x) / 70 + s + 2) % NEONC.length | 0]); }
// Tor (zerlegbar in Teile)
const TOR = new THREE.Group(); TOR.position.set(-2300, 0, 150); CITY.add(TOR);
const sand = new THREE.MeshStandardMaterial({ color: "#d9c9a3", roughness: 0.7, emissive: "#ffb060", emissiveIntensity: 0.25 });
const torParts = [];
function torPart(m, x, y, z) { m.position.set(x, y, z); TOR.add(m); torParts.push({ m, p0: m.position.clone(), r0: m.rotation.clone() }); return m; }
for (const zc of [-27.5, -16.5, -5.5, 5.5, 16.5, 27.5]) for (const xc of [-4.5, 4.5]) torPart(cyl(0.95, 1.05, 14, sand, 16), xc, 7.4, zc);
for (const zc of [-30, -18, -6, 6, 18, 30]) torPart(box(11, 2.6, 12, sand), 0, 15.7, zc);
for (const zc of [-22, -11, 0, 11, 22]) torPart(box(10, 3.2, 11, sand), 0, 18.6, zc);
torPart(box(9, 2.4, 14, sand), 0, 21.4, 0);
const quad = new THREE.Group(); { const qm = M("#3f6f5a", { metalness: 0.6, roughness: 0.4 }); for (let i = 0; i < 4; i++) { const h = box(1.2, 2.2, 3.4, qm, 0.2); h.position.set(-1.5, 1.4, -3 + i * 2); quad.add(h); const hd = box(1.4, 1.2, 0.8, qm, 0.2); hd.position.set(-2.6, 2.8, -3 + i * 2); quad.add(hd); } const wag = box(2, 1.4, 4, qm, 0.2); wag.position.set(0.8, 1.2, 0); quad.add(wag); const vic = box(0.8, 3.4, 0.8, qm, 0.2); vic.position.set(0.8, 3.6, 0); quad.add(vic); const ar = box(0.3, 1.8, 2.2, qm, 0.1); ar.position.set(0.8, 5.6, 0); quad.add(ar); }
torPart(quad, 0, 22.6, 0);
for (const s of [-1, 1]) torPart(box(10, 9, 12, sand), 0, 4.5, s * 40);
const torLight = new THREE.PointLight("#ffc27a", 3, 90, 1.2); torLight.position.set(-2330, 12, 150); CITY.add(torLight);
const torGlow = glow("#ffb060", 70, 0.35); torGlow.position.set(-2304, 14, 150); CITY.add(torGlow);
// ---------- Karl-Marx-Allee (Osten): lange Plattenbauten ----------
for (let x = 650; x < 3700; x += 140) for (const s of [-1, 1]) building(x, -20 + s * 42, 120, 32 + hash(x, s) * 10, 22, 40 + (x / 140 | 0) * 2 + (s > 0 ? 1 : 0), { neon: NEONC[(x / 140 + (s > 0 ? 3 : 0)) % NEONC.length | 0], warm: 0.7, lit: 0.55 });
// ---------- Kiez in 9 km Entfernung (Süden, z = 9000) ----------
const KZ = 9000;
road(0, KZ - 400, 0, KZ + 250, 12);
for (let z = KZ - 380; z < KZ + 240; z += 34) for (const s of [-1, 1]) building(s * 24, z, 18, 15 + hash(z, s) * 4, 30, 200 + (z - KZ + 400) / 34 * 2 + (s > 0 ? 1 : 0), { ry: 0, neon: NEONC[((z / 34 | 0) + (s > 0 ? 2 : 0)) % NEONC.length], warm: 0.75, lit: 0.6 });
const KTREES = []; for (let z = KZ - 360; z < KZ + 230; z += 17) for (const s of [-1, 1]) { const x = s * 11.5 + (hash(z, s) - 0.5) * 0.4; const tr = cyl(0.22, 0.32, 4.4, M("#3a2a20"), 8); tr.position.set(x, 2.2, z); CITY.add(tr);
  const leaves = []; for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), new THREE.MeshStandardMaterial({ color: "#1f4a2e", roughness: 0.9, emissive: "#ff6a1a", emissiveIntensity: 0 })); l.position.set(x + (hash(i, z) - 0.5) * 1.8, 5.6 + hash(i, s + z) * 1.2, z + (hash(i + 3, z) - 0.5) * 1.8); CITY.add(l); leaves.push(l); }
  KTREES.push({ x, z, leaves }); }
const KCARS = []; for (let z = KZ - 340; z < KZ + 200; z += 13) for (const s of [-1, 1]) { if (hash(z, s + 5) < 0.35) continue; const g = new THREE.Group(); const col = TOPC[(z / 13 + s + 20 | 0) % TOPC.length]; const b = box(1.9, 0.9, 4.3, M(col, { metalness: 0.6, roughness: 0.35 }), 0.2); b.position.y = 0.75; g.add(b); const c = box(1.7, 0.7, 2.3, M("#0d1018", { roughness: 0.1, metalness: 0.6 }), 0.2); c.position.set(0, 1.5, -0.2); g.add(c);
  for (const wz of [-1.4, 1.4]) for (const wx of [-0.9, 0.9]) { const w = cyl(0.36, 0.36, 0.25, M("#111"), 12); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); g.add(w); }
  g.position.set(s * 7.3, 0, z); CITY.add(g); KCARS.push(g); }
// Straßenlaternen im Kiez
for (let z = KZ - 370; z < KZ + 240; z += 30) for (const s of [-1, 1]) { const p = cyl(0.1, 0.14, 7, M("#2a2c30", { metalness: 0.7 }), 8); p.position.set(s * 9, 3.5, z + 15); CITY.add(p); const h = box(0.6, 0.2, 1.4, NEON("#ffd9a0", 1.5)); h.position.set(s * 8.4, 7, z + 15); CITY.add(h); }
sign(CITY, "SPÄTI", "#39ff88", 6, 14.6, 4.5, KZ + 20, -Math.PI / 2, 1.8); sign(CITY, "DÖNER", "#ff8a00", 6, -14.6, 4.5, KZ - 40, Math.PI / 2, 1.8); sign(CITY, "BÄCKEREI", "#ffe14a", 7, 14.6, 4.5, KZ - 90, -Math.PI / 2, 1.8);
// ---------- Ferne Stadt (instanziert) ----------
const farTex = windowTex(77, 8, 12, 0.6, 0.5), farM = new THREE.MeshStandardMaterial({ color: "#16172a", map: farTex, emissiveMap: farTex, emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.7 });
const farB = [];
function blockedFar(x, z, r) {
  if (Math.hypot(x, z) < 320) return true;
  if (x < -120 && x > -2700 && Math.abs(z - 150) < 70 + r) return true;            // Unter den Linden
  if (x > 450 && x < 3900 && Math.abs(z + 20) < 110 + r) return true;             // Karl-Marx-Allee
  if (Math.abs(x) < 60 + r && z > KZ - 450 && z < KZ + 300) return true;          // Kiez
  if (Math.abs(x) < 40 + r && z > 1500 && z < KZ - 400) return true;                // Sichtachse Kiez → Zentrum
  if (x < -1800 && x > -3400 && Math.abs(z - 150) < 600) return true;              // Tiergarten
  return false;
}
{ const r = mulberry32(99); let n = 0; while (n < 5200) { const rad = 300 * Math.exp(r() * Math.log(60)), a = r() * 6.283; const x = Math.cos(a) * rad, z = Math.sin(a) * rad; const s = 30 + rad * 0.012 + r() * 30; if (blockedFar(x, z, s)) continue;
  const h = (rad < 2500 ? 22 + r() * 40 : 16 + r() * 22) * (r() > 0.96 ? 2.6 : 1); const ry = r() * 0.4; CI.add("far", UBOX, farM, V(x, h / 2, z), QY(ry), V(s, h, s * (0.6 + r() * 0.6)), null); farB.push([x, z, h, s]);
  if (rad < 6000 && r() > 0.55) CI.add("roofneon", UBOX, NEON("#ffffff", 2), V(x, h + 0.4, z), QY(ry), V(s + 0.6, 0.8, 0.8), NEONC[n % NEONC.length]); n++; } }
// Tiergarten (Bäume westlich vom Tor)
{ const r = mulberry32(5); for (let i = 0; i < 900; i++) { const x = -2380 - r() * 1000, z = 150 + (r() - 0.5) * 1100; if (Math.abs(z - 150) < 14) continue; const s = 3 + r() * 3; CI.add("tleaf", LEAFG, M("#1a3d24", { roughness: 0.9, emissive: "#081a0c", emissiveIntensity: 0.4 }), V(x, s * 1.6, z), null, V(s, s * 0.9, s)); } }
const CIM = CI.flush();

// =====================================================================
// Effekte: Feuerball, Atompilz, Druckwelle/Staub, Trümmer
// =====================================================================
const NOISE = `
  vec3 hash3(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return -1.+2.*fract(sin(p)*43758.5453123); }
  float noise(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 u=f*f*(3.-2.*f);
    return mix(mix(mix(dot(hash3(i),f),dot(hash3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(hash3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
               mix(mix(dot(hash3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(hash3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z); }
  float fbm(vec3 p){ float a=0.5, s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }`;
function LD(o) { o.vertexShader = "#include <common>\n#include <logdepthbuf_pars_vertex>\n" + o.vertexShader; const i = o.vertexShader.lastIndexOf("}"); o.vertexShader = o.vertexShader.slice(0, i) + "\n#include <logdepthbuf_vertex>\n}" + o.vertexShader.slice(i + 1);
  o.fragmentShader = "#include <logdepthbuf_pars_fragment>\n" + o.fragmentShader.replace("void main(){", "void main(){\n#include <logdepthbuf_fragment>\n"); return o; }
const FB = V(0, 520, 0);
const fbU = { time: { value: 0 }, heat: { value: 1 }, bright: { value: 1 } };
const fireball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial(LD({ uniforms: fbU, fog: false, toneMapped: false,
  vertexShader: NOISE + `uniform float time; varying vec3 vN; varying vec3 vP; varying float vD; varying vec3 vV;
    void main(){ vec3 p=position; float d=fbm(p*2.2+vec3(0.,-time*0.35,0.)); vD=d; p*=1.+d*0.12; vP=position; vec4 w=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform float time, heat, bright; varying vec3 vN; varying vec3 vP; varying float vD; varying vec3 vV;
    void main(){ float n=fbm(vP*3.5+vec3(time*0.2,-time*0.5,0.))*0.5+0.5; float fr=pow(1.-max(dot(vN,vV),0.),2.);
      float k=clamp(heat*1.05 - (1.-n)*0.75 + fr*0.1, 0., 1.);
      vec3 smoke=vec3(0.12,0.05,0.04), red=vec3(0.75,0.13,0.03), ora=vec3(1.5,0.55,0.1), wht=vec3(2.3,2.0,1.6);
      vec3 c = k<0.33 ? mix(smoke,red,k/0.33) : k<0.66 ? mix(red,ora,(k-0.33)/0.33) : mix(ora,wht,(k-0.66)/0.34);
      gl_FragColor=vec4(c*bright,1.); }` })));
fireball.position.copy(FB); fireball.visible = false; CITY.add(fireball);
const fbGlow = glow("#ffcc88", 1, 1); fbGlow.position.copy(FB); CITY.add(fbGlow);
// Puff-Wolken (instanziert, eigener Shader) – Atompilz, Bodenstaub, Staubwand
const puffU = { time: { value: 0 }, glowY: { value: 0 }, glowR: { value: 1 }, glowK: { value: 1 }, tint: { value: new THREE.Color("#8a7a70") }, lightDir: { value: V(0.3, 0.8, 0.4).normalize() } };
function puffMat(extra = {}) { const u = THREE.UniformsUtils.clone(puffU); Object.assign(u, extra); return new THREE.ShaderMaterial(LD({ uniforms: u, fog: false, toneMapped: false,
  vertexShader: NOISE + `uniform float time; varying vec3 vW; varying vec3 vN; varying float vS;
    void main(){ vec3 p=position; float d=noise(p*2.7+vec3(float(gl_InstanceID)*1.7, time*0.2, 0.)); p*=1.+d*0.28; vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vS=d;
      gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 tint; uniform vec3 lightDir; uniform float glowY, glowR, glowK; varying vec3 vW; varying vec3 vN; varying float vS;
    void main(){ float l=0.35+0.65*max(dot(normalize(vN),lightDir),0.); vec3 c=tint*l*(0.8+vS*0.6);
      float g=glowK*clamp(1.-(vW.y-glowY)/glowR,0.,1.); g=g*g; c+=vec3(2.6,0.9,0.22)*g*(0.6+vS);
      gl_FragColor=vec4(c,1.); }` })); }
const PUFFG = new THREE.IcosahedronGeometry(1, 2);
// Atompilz: Stamm + Kappe (Torus) + Kappe-Oberseite
const MUSH_N = 420; const mushM = puffMat(); const mush = new THREE.InstancedMesh(PUFFG, mushM, MUSH_N); mush.frustumCulled = false; mush.visible = false; CITY.add(mush);
const mushP = []; { const r = mulberry32(17); for (let i = 0; i < MUSH_N; i++) { const kind = i < 150 ? 0 : i < 360 ? 1 : 2; mushP.push({ kind, a: r() * 6.283, b: r() * 6.283, h: r(), s: 0.6 + r() * 0.7, sp: 0.3 + r() * 0.5 }); } }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(1, 1, 1), _p = V(0, 0, 0);
function updateMush(u, t) { // u: 0 (Feuerball steigt) … 1 (Pilz 20 km)
  const Hc = lerp(2200, 16500, ease.out(u)), R = lerp(900, 6800, ease.out(u)), rr = lerp(650, 2600, ease.out(u)), stemR = lerp(260, 1300, u);
  mushP.forEach((p, i) => { let x, y, z, s;
    if (p.kind === 0) { const hh = p.h * (Hc - rr * 0.6); const sw = stemR * (0.6 + 0.5 * (1 - p.h)) ; const a = p.a + t * 0.15 * p.sp; x = Math.cos(a) * sw * 0.6; z = Math.sin(a) * sw * 0.6; y = hh + 80; s = sw * 0.75 * p.s; }
    else if (p.kind === 1) { const a = p.a + t * 0.03; const b = p.b - t * 0.5 * p.sp; const rad = R + Math.cos(b) * rr * 0.8; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = Hc + Math.sin(b) * rr * 0.75; s = rr * 0.55 * p.s; }
    else { const a = p.a, d = Math.sqrt(p.h) * R; x = Math.cos(a) * d; z = Math.sin(a) * d; y = Hc + rr * 0.65 + (1 - p.h) * rr * 0.3; s = rr * 0.6 * p.s; }
    _p.set(x, y, z); _s.setScalar(s); _m.compose(_p, _q, _s); mush.setMatrixAt(i, _m); });
  mush.instanceMatrix.needsUpdate = true; mushM.uniforms.glowY.value = Hc - rr; mushM.uniforms.glowR.value = rr * 2.2; mushM.uniforms.glowK.value = lerp(1.3, 0.55, u); mushM.uniforms.time.value = t;
}
// Bodenstaub-Ring (Druckwelle am Boden) um das Zentrum
const RING_N = 260; const ringM = puffMat({ tint: { value: new THREE.Color("#6a5a50") } }); const dustRing = new THREE.InstancedMesh(PUFFG, ringM, RING_N); dustRing.frustumCulled = false; dustRing.visible = false; CITY.add(dustRing);
function updateRing(R, H, t, cx = 0, cz = 0) { const r = mulberry32(3); for (let i = 0; i < RING_N; i++) { const a = i / RING_N * 6.283 + r() * 0.02; const rr = R * (0.97 + r() * 0.06); const s = H * (0.5 + r() * 0.6); _p.set(cx + Math.cos(a) * rr, s * 0.6, cz + Math.sin(a) * rr); _s.setScalar(s); _m.compose(_p, _q, _s); dustRing.setMatrixAt(i, _m); } dustRing.instanceMatrix.needsUpdate = true; ringM.uniforms.glowY.value = -1e5; ringM.uniforms.time.value = t; }
// Staubwand (lokal in der Straße)
const WALL_N = 160; const wallM = puffMat({ tint: { value: new THREE.Color("#8c7464") } }); const dustWall = new THREE.InstancedMesh(PUFFG, wallM, WALL_N); dustWall.frustumCulled = false; dustWall.visible = false; CITY.add(dustWall);
const wallP = []; { const r = mulberry32(23); for (let i = 0; i < WALL_N; i++) wallP.push([r(), r(), r(), r()]); }
function updateWall(x, zc, width, height, t, dir = -1) { wallP.forEach(([a, b, c, d], i) => { const s = 5 + c * 9; _p.set(x - dir * b * 30 + Math.sin(t * 3 + i) * 1.5, s * 0.5 + d * height, zc + (a - 0.5) * width); _s.setScalar(s * (1 + b * 0.6)); _m.compose(_p, _q, _s); dustWall.setMatrixAt(i, _m); }); dustWall.instanceMatrix.needsUpdate = true; wallM.uniforms.glowY.value = 0; wallM.uniforms.glowR.value = 25; wallM.uniforms.glowK.value = 0.5; wallM.uniforms.time.value = t; wallM.uniforms.lightDir.value.set(1, 0.6, 0).normalize(); }
// Trümmer-Partikel (kleine Kästen)
const DEB_N = 260; const debris = new THREE.InstancedMesh(UBOX, M("#5a4a40", { emissive: "#ff6a20", emissiveIntensity: 0.25 }), DEB_N); debris.frustumCulled = false; debris.visible = false; CITY.add(debris);
const debP = []; { const r = mulberry32(31); for (let i = 0; i < DEB_N; i++) debP.push([r(), r(), r(), r(), r()]); }
function updateDebris(origin, dir, dt, spread = 20, speed = 60) { const e = new THREE.Euler(); debP.forEach(([a, b, c, d, f], i) => { const tt = Math.max(0, dt - f * 0.4); const v = speed * (0.6 + a * 0.8);
  _p.set(origin.x + dir.x * v * tt + (b - 0.5) * spread, Math.max(0.2, origin.y + (c * 25) * tt - 4.9 * tt * tt + d * 10), origin.z + dir.z * v * tt + (b - 0.5) * spread * 2.5 + (c - 0.5) * spread);
  e.set(tt * (3 + a * 6), tt * (2 + b * 5), 0); _q.setFromEuler(e); _s.set(0.3 + a * 1.2, 0.2 + b * 0.8, 0.3 + c); _m.compose(_p, _q, _s); debris.setMatrixAt(i, _m); }); _q.identity(); debris.instanceMatrix.needsUpdate = true; }
// Rauch (aufsteigend, Kiez)
const SMK_N = 120; const smkM = puffMat({ tint: { value: new THREE.Color("#3a3438") } }); const smoke = new THREE.InstancedMesh(PUFFG, smkM, SMK_N); smoke.frustumCulled = false; smoke.visible = false; CITY.add(smoke);
function updateSmoke(t, t0) { const dt = Math.max(0, t - t0); const r = mulberry32(41); for (let i = 0; i < SMK_N; i++) { const tr = KTREES[Math.floor(r() * KTREES.length)]; const life = (dt * (0.5 + r() * 0.6) + r()) % 1.6; const s = (0.6 + life * 2.2) * clamp(dt * 1.5); _p.set(tr.x + (r() - 0.5) * 2 + life * 1.2, 6 + life * 9, tr.z + (r() - 0.5) * 2); _s.setScalar(s); _m.compose(_p, _q, _s); smoke.setMatrixAt(i, _m); } smoke.instanceMatrix.needsUpdate = true; smkM.uniforms.glowY.value = 4; smkM.uniforms.glowR.value = 8; smkM.uniforms.glowK.value = 0.6; smkM.uniforms.time.value = t; }
// Feuerball-Verlauf über die Timeline
function fireState(t) {
  if (t < T.blitz) return { on: false, r: 0, heat: 1, light: 0 };
  const dt = t - T.blitz;
  let r;
  if (t < T.kt) r = 60 + 260 * ease.out(clamp(dt / (T.kt - T.blitz)));
  else if (t < T.feuer) r = 320 + 80 * (t - T.kt) / (T.feuer - T.kt);
  else r = 400 + 550 * ease.out(clamp((t - T.feuer) / 2.6));
  const heat = t < T.feuer + 1.2 ? 1 : lerp(1, 0.62, smooth(T.feuer + 1.2, T.druck, t)) - 0.25 * smooth(T.druck, T.pilz, t);
  const light = 1 + 9 * Math.exp(-dt * 3);
  return { on: true, r, heat, light };
}

// =====================================================================
// MAP: Neon-Karte Berlin (1 Einheit = 1 km, Alex im Ursprung, x Ost, z Süd)
// =====================================================================
const MAP = new THREE.Scene(); MAP.background = new THREE.Color("#03040a");
const BERLIN = [[-17, -13], [-9, -19], [-1, -18], [6, -15], [10, -11], [16, -8], [20, -2], [21, 6], [24, 12], [18, 17], [10, 14], [4, 17], [-2, 19], [-8, 13], [-12, 13], [-19, 15], [-21, 8], [-24, 2], [-22, -5], [-19, -9]];
const SPREE = [[22, 9], [17, 8.5], [12, 8], [7, 4], [4, 2], [1.5, 0.8], [0.2, 0.3], [-2, 0.2], [-4, 0.8], [-6, 0], [-8, -1.5], [-11, -1], [-14, -0.5]];
const HAVEL = [[-14, -12], [-14.5, -6], [-14, -0.5], [-15, 4], [-16, 8], [-17, 12], [-18, 16]];
const DIST = [["MITTE", 0.6, 2.2], ["KREUZBERG", 2.4, 4.4], ["NEUKÖLLN", 4.5, 7.5], ["PRENZLAUER BERG", 1.5, -3.2], ["PANKOW", 0, -10], ["CHARLOTTENBURG", -7.5, 1.8], ["LICHTENBERG", 7, -0.8], ["MARZAHN", 13, -5], ["KÖPENICK", 14, 10.5], ["TEMPELHOF", 0.5, 9], ["STEGLITZ", -6.5, 10], ["REINICKENDORF", -8, -10.5], ["WEDDING", -2.5, -5]];
const mapTex = canvasTex(2048, 2048, (c, w, h) => {
  const S = 2048 / 60, X = (x) => w / 2 + x * S, Y = (z) => h / 2 + z * S;
  c.fillStyle = "#04050d"; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(80,110,255,.12)"; c.lineWidth = 2; for (let i = -30; i <= 30; i += 2) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), h); c.stroke(); c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(w, Y(i)); c.stroke(); }
  // Stadtfläche
  c.beginPath(); BERLIN.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); c.fillStyle = "#0b0d22"; c.fill();
  const r = mulberry32(8); c.fillStyle = "rgba(255,190,120,.5)"; for (let i = 0; i < 9000; i++) { const x = (r() - 0.5) * 48, z = (r() - 0.5) * 40; if (Math.hypot(x, z) > 22 && r() > 0.3) continue; c.globalAlpha = 0.15 + r() * 0.5 * Math.max(0, 1 - Math.hypot(x, z) / 22); c.fillRect(X(x), Y(z), 2 + r() * 3, 2 + r() * 3); } c.globalAlpha = 1;
  c.save(); c.shadowColor = "#00e5ff"; c.shadowBlur = 24; c.strokeStyle = "#00e5ff"; c.lineWidth = 6; c.beginPath(); BERLIN.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); c.stroke(); c.restore();
  for (const [L, wd] of [[SPREE, 14], [HAVEL, 18]]) { c.save(); c.shadowColor = "#3d8bff"; c.shadowBlur = 20; c.strokeStyle = "#3d8bff"; c.lineWidth = wd; c.lineJoin = c.lineCap = "round"; c.beginPath(); L.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.stroke(); c.restore(); }
  c.save(); c.setLineDash([22, 14]); c.shadowColor = "#ff2bd6"; c.shadowBlur = 16; c.strokeStyle = "#ff2bd6"; c.lineWidth = 5; c.beginPath(); c.ellipse(X(-1), Y(1), 6.5 * S, 5 * S, 0, 0, 7); c.stroke(); c.restore();
  c.font = "700 36px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = "rgba(200,210,255,.55)"; for (const [n, x, z] of DIST) c.fillText(n, X(x), Y(z));
  c.font = "700 70px 'Lilita One'"; c.fillStyle = "#ffffff"; c.fillText("SPANDAU", X(-15.5), Y(-2.2));
  c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(X(-2.3), Y(0.15), 12, 0, 7); c.fill(); c.font = "700 34px 'Lilita One'"; c.fillText("BRANDENBURGER TOR", X(-2.6), Y(-0.6));
});
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: mapTex })); p.rotation.x = -Math.PI / 2; MAP.add(p); }
const mapRings = {};
function mapRing(key, km, col) { const g = new THREE.Group(); const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, depthWrite: false })); fill.rotation.x = -Math.PI / 2; fill.position.y = 0.02; g.add(fill);
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), toneMapped: false, transparent: true, depthWrite: false })); edge.rotation.x = -Math.PI / 2; edge.position.y = 0.04; g.add(edge);
  const lt = canvasTex(256, 96, (c) => { c.font = "700 70px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText(km + " KM", 128, 50); c.fillStyle = col; c.fillText(km + " KM", 128, 50); });
  const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, toneMapped: false, depthTest: false })); lab.scale.set(4.2, 1.6, 1); g.add(lab); g.userData = { km, fill, edge, lab }; g.visible = false; MAP.add(g); mapRings[key] = g; return g; }
mapRing("fb", 0.95, "#ffffff"); mapRings.fb.userData.lab.visible = false; mapRing("d5", 5, "#ff3355"); mapRing("h11", 11, "#ff8a00"); mapRing("f15", 15, "#00e5ff");
const alexDot = glow("#ffffff", 3); alexDot.position.y = 0.3; MAP.add(alexDot);
function setRing(key, u, t) { const g = mapRings[key]; if (u <= 0) { g.visible = false; return; } g.visible = true; const R = g.userData.km * ease.out(clamp(u)); g.userData.fill.scale.setScalar(R); g.userData.edge.scale.setScalar(R); g.userData.edge.material.opacity = 0.75 + 0.25 * Math.sin(t * 8); g.userData.lab.position.set(R * 0.71 + 0.4, 0.5, -R * 0.71 - 0.4); g.userData.lab.material.opacity = smooth(0.5, 0.9, u); }

// =====================================================================
// DE: Deutschlandkarte (1 Einheit = 10 km, Berlin im Ursprung, x Ost, z Süd)
// =====================================================================
const DE = new THREE.Scene(); DE.background = new THREE.Color("#020309");
const GER = [[8.6, 54.9], [9.9, 54.8], [10.9, 54.4], [10.9, 54.0], [11.9, 54.2], [12.5, 54.5], [13.4, 54.6], [14.2, 53.9], [14.4, 53.3], [14.1, 52.8], [14.6, 52.6], [14.7, 52.1], [14.8, 51.6], [15.0, 51.1], [14.3, 50.9], [13.5, 50.6], [12.9, 50.4], [12.2, 50.3], [12.1, 49.9], [12.5, 49.6], [13.0, 49.3], [13.8, 48.8], [13.4, 48.5], [13.0, 48.2], [12.9, 47.7], [13.0, 47.5], [12.2, 47.7], [11.1, 47.4], [10.5, 47.5], [9.6, 47.6], [8.6, 47.7], [7.6, 47.6], [7.6, 48.1], [7.8, 48.6], [8.2, 49.0], [7.4, 49.2], [6.4, 49.5], [6.1, 50.1], [6.1, 50.6], [5.9, 51.0], [6.2, 51.4], [5.95, 51.8], [6.8, 51.95], [7.0, 52.4], [7.0, 53.3], [7.2, 53.7], [8.0, 53.6], [8.6, 53.9], [8.9, 54.1], [8.6, 54.5]];
const geo = (lon, lat) => [(lon - 13.4) * Math.cos(52.5 * Math.PI / 180) * 11.13, -(lat - 52.52) * 11.13];
const CITIES = [["BERLIN", 13.4, 52.52], ["HAMBURG", 10.0, 53.55], ["MÜNCHEN", 11.58, 48.14], ["KÖLN", 6.96, 50.94], ["FRANKFURT", 8.68, 50.11], ["LEIPZIG", 12.37, 51.34], ["DRESDEN", 13.74, 51.05], ["HANNOVER", 9.73, 52.37], ["STUTTGART", 9.18, 48.78]];
const deTex = canvasTex(2048, 2048, (c, w, h) => {
  const S = 2048 / 110, cx = -18, cz = 22, X = (x) => w / 2 + (x - cx) * S, Y = (z) => h / 2 + (z - cz) * S;
  c.fillStyle = "#03040c"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(80,110,255,.08)"; c.lineWidth = 2; for (let i = -60; i <= 60; i += 5) { c.beginPath(); c.moveTo(X(i + cx), 0); c.lineTo(X(i + cx), h); c.stroke(); c.beginPath(); c.moveTo(0, Y(i + cz)); c.lineTo(w, Y(i + cz)); c.stroke(); }
  const P = GER.map(([lo, la]) => geo(lo, la));
  c.beginPath(); P.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); c.fillStyle = "#0b0e26"; c.fill();
  c.save(); c.shadowColor = "#00e5ff"; c.shadowBlur = 30; c.strokeStyle = "#00e5ff"; c.lineWidth = 7; c.stroke(); c.restore();
  c.font = "700 120px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,.22)"; c.fillText("POLEN", X(geo(17.2, 52.3)[0]), Y(geo(17.2, 52.3)[1])); c.font = "700 70px 'Lilita One'"; c.fillText("TSCHECHIEN", X(geo(15.2, 49.9)[0]), Y(geo(15.2, 49.9)[1]));
  c.fillStyle = "rgba(255,255,255,.12)"; c.fillText("OSTSEE", X(geo(13.0, 55.2)[0]), Y(geo(13.0, 55.2)[1]));
  for (const [n, lo, la] of CITIES) { const [x, z] = geo(lo, la); c.fillStyle = n === "LEIPZIG" ? "#ffe14a" : "#ffffff"; c.beginPath(); c.arc(X(x), Y(z), n === "BERLIN" ? 16 : 11, 0, 7); c.fill(); c.font = `700 ${n === "BERLIN" || n === "LEIPZIG" ? 64 : 46}px 'Lilita One'`; c.fillText(n, X(x), Y(z) - 26); }
});
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), new THREE.MeshBasicMaterial({ map: deTex })); p.rotation.x = -Math.PI / 2; p.position.set(-18, 0, 22); DE.add(p); }
const deFlash = new THREE.Group(); DE.add(deFlash);
for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe9b0").multiplyScalar(2.5), toneMapped: false, transparent: true, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.05; deFlash.add(r); }
const deBerlin = glow("#ffd9a0", 6); deBerlin.position.y = 0.3; DE.add(deBerlin);
const LEIPZIG = geo(12.37, 51.34);
const leipGlow = glow("#ffe14a", 5); leipGlow.position.set(LEIPZIG[0], 0.3, LEIPZIG[1]); DE.add(leipGlow);
const flashLine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe14a").multiplyScalar(2.2), toneMapped: false })); DE.add(flashLine);
const kmLab = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(320, 96, (c) => { c.font = "700 64px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText("150 KM", 160, 50); c.fillStyle = "#ffe14a"; c.fillText("150 KM", 160, 50); }), toneMapped: false, depthTest: false })); kmLab.scale.set(7, 2.1, 1); DE.add(kmLab);
// Fallout-Fahne (wächst nach Osten)
const plumeTex = canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(140,255,90,.95)"); g.addColorStop(0.5, "rgba(200,255,60,.55)"); g.addColorStop(1, "rgba(255,200,40,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, h / 2); c.bezierCurveTo(w * 0.15, h * 0.05, w * 0.7, h * 0.02, w, h * 0.3); c.lineTo(w, h * 0.7); c.bezierCurveTo(w * 0.7, h * 0.98, w * 0.15, h * 0.95, 0, h / 2); c.fill();
  const r = mulberry32(4); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(30,60,10,${r() * 0.25})`; c.beginPath(); c.arc(r() * w, h * 0.2 + r() * h * 0.6, 3 + r() * 10, 0, 7); c.fill(); } });
const plume = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: plumeTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) })); plume.rotation.x = -Math.PI / 2; plume.position.y = 0.08; DE.add(plume);
const arrows = []; { const at = canvasTex(128, 128, (c) => { c.strokeStyle = "#ffffff"; c.lineWidth = 16; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(30, 20); c.lineTo(98, 64); c.lineTo(30, 108); c.stroke(); });
  for (let i = 0; i < 14; i++) { const a = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: at, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) })); a.rotation.x = -Math.PI / 2; a.position.y = 0.12; DE.add(a); arrows.push(a); } }
const windLab = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(320, 96, (c) => { c.font = "700 60px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText("WIND →", 160, 50); c.fillStyle = "#ffffff"; c.fillText("WIND →", 160, 50); }), toneMapped: false, depthTest: false })); windLab.scale.set(8, 2.4, 1); DE.add(windLab);
function deState(t) {
  // Lichtblitz-Ringe bis Leipzig
  const u = clamp((t - T.leipzig - 0.1) / 1.4);
  deFlash.children.forEach((r, i) => { const k = clamp(u * 1.3 - i * 0.15); r.visible = k > 0 && k < 1; r.scale.setScalar(0.5 + k * 17); r.material.opacity = 1 - k; });
  deBerlin.material.opacity = t < T.leipzig + 1.2 ? 1 : 0.7; deBerlin.scale.setScalar(t < T.leipzig + 0.4 ? 12 : 6);
  const lu = smooth(T.leipzig + 0.5, T.leipzig + 1.3, t); leipGlow.material.opacity = lu * (0.7 + 0.3 * Math.sin(t * 10)); leipGlow.scale.setScalar(4 + lu * 2);
  const L = Math.hypot(LEIPZIG[0], LEIPZIG[1]) * smooth(T.leipzig + 0.3, T.leipzig + 1.2, t); const ang = Math.atan2(LEIPZIG[1], LEIPZIG[0]);
  flashLine.visible = L > 0.05 && t < T.weiter + 0.6; flashLine.scale.set(L, 1, 1); flashLine.position.set(Math.cos(ang) * L / 2, 0.1, Math.sin(ang) * L / 2); flashLine.rotation.y = -ang;
  kmLab.visible = flashLine.visible && L > 6; kmLab.position.set(Math.cos(ang) * 8 - 1.5, 1, Math.sin(ang) * 8 - 2.2);
  // Fallout
  const pu = smooth(T.wind - 0.1, T.merk - 0.3, t); plume.visible = pu > 0; const len = 2 + 38 * pu; plume.scale.set(len, 4 + 6 * pu, 1); plume.position.set(len / 2 - 0.5, 0.08, 1.2 * pu);
  plume.rotation.z = 0; plume.rotation.set(-Math.PI / 2, 0, 0.06);
  arrows.forEach((a, i) => { const lane = (i % 3) - 1, ph = ((t * 0.35 + i / 14 * 3) % 1); a.visible = t > T.wind - 0.2; a.position.set(-6 + ph * 46, 0.12, lane * 6 + 1); a.material.opacity = Math.sin(ph * Math.PI) * smooth(T.wind - 0.2, T.wind + 0.4, t); });
  windLab.visible = t > T.wind; windLab.position.set(6, 1.2, -6); windLab.material.opacity = smooth(T.wind, T.wind + 0.4, t);
}

// =====================================================================
// FLAT: Wohnung in Spandau (15 km), Fenster nach Osten (−z)
// =====================================================================
const FLAT = new THREE.Scene(); FLAT.environment = ENV; FLAT.environmentIntensity = 0.3; FLAT.background = new THREE.Color("#000000");
const fAmb = new THREE.HemisphereLight("#8a7aff", "#201018", 0.35); FLAT.add(fAmb);
const lamp = new THREE.PointLight("#ffc98a", 4, 9, 1.4); lamp.position.set(1.6, 1.9, 0.6); FLAT.add(lamp);
const ledL = new THREE.PointLight("#ff2bd6", 2.5, 7, 1.5); ledL.position.set(0, 2.4, 0.5); FLAT.add(ledL);
const winL = new THREE.SpotLight("#fff1d8", 0, 30, 0.8, 0.5, 1); winL.position.set(0.3, 1.7, -6); winL.target.position.set(0, 0.6, 1.5); winL.castShadow = true; winL.shadow.mapSize.set(1024, 1024); winL.shadow.bias = -0.0005; FLAT.add(winL, winL.target);
const RW = 2.3, RD = 2.6, RH = 2.6, WX = 0.25, WY0 = 0.85, WY1 = 2.25, WW = 1.8;
const roomWallM = M("#2a2540", { roughness: 0.9 }), floorM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#6a4a32"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#5e4029" : "#71503a"; c.fillRect(0, i * 32, 256, 31); } }, [4, 4]), roughness: 0.6 });
function fbox(w, h, d, m, x, y, z, cast = true) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; FLAT.add(b); return b; }
fbox(RW * 2, 0.1, RD * 2, floorM, 0, -0.05, 0, false); fbox(RW * 2, 0.1, RD * 2, M("#1d1a2a"), 0, RH + 0.05, 0, false);
fbox(0.1, RH, RD * 2, roomWallM, -RW, RH / 2, 0, false); fbox(0.1, RH, RD * 2, roomWallM, RW, RH / 2, 0, false); fbox(RW * 2, RH, 0.1, roomWallM, 0, RH / 2, RD, false);
// Fensterwand mit Öffnung
fbox(RW + WX - WW / 2, RH, 0.2, roomWallM, (-RW + WX - WW / 2) / 2, RH / 2, -RD); fbox(RW - WX - WW / 2, RH, 0.2, roomWallM, (RW + WX + WW / 2) / 2, RH / 2, -RD);
fbox(WW, WY0, 0.2, roomWallM, WX, WY0 / 2, -RD); fbox(WW, RH - WY1, 0.2, roomWallM, WX, (RH + WY1) / 2, -RD);
const frameM = M("#e8e6f0", { roughness: 0.5 }); fbox(WW, 0.06, 0.24, frameM, WX, WY0, -RD); fbox(WW, 0.06, 0.24, frameM, WX, WY1, -RD); fbox(0.06, WY1 - WY0, 0.24, frameM, WX - WW / 2, (WY0 + WY1) / 2, -RD); fbox(0.06, WY1 - WY0, 0.24, frameM, WX + WW / 2, (WY0 + WY1) / 2, -RD); fbox(0.05, WY1 - WY0, 0.22, frameM, WX, (WY0 + WY1) / 2, -RD);
fbox(WW + 0.2, 0.05, 0.36, frameM, WX, WY0 - 0.03, -RD + 0.12); // Fensterbank
// Möbel
const deskM = M("#3a3a46", { roughness: 0.5 }); fbox(0.75, 0.05, 1.5, deskM, RW - 0.42, 0.75, 0.4); fbox(0.05, 0.75, 0.05, deskM, RW - 0.1, 0.37, -0.3); fbox(0.05, 0.75, 0.05, deskM, RW - 0.75, 0.37, -0.3); fbox(0.05, 0.75, 0.05, deskM, RW - 0.75, 0.37, 1.1); fbox(0.05, 0.75, 0.05, deskM, RW - 0.1, 0.37, 1.1);
const mon = fbox(0.06, 0.45, 0.8, M("#111"), RW - 0.15, 1.1, 0.4); { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), NEON("#7a5cff", 0.8)); s.rotation.y = -Math.PI / 2; s.position.set(RW - 0.19, 1.1, 0.4); FLAT.add(s); }
fbox(0.25, 0.03, 0.6, NEON("#00e5ff", 0.9), RW - 0.45, 0.79, 0.4);
const lampG = new THREE.Group(); { const b = cyl(0.08, 0.1, 0.03, M("#222"), 12); b.position.set(RW - 0.3, 0.79, 1.0); FLAT.add(b); const a = cyl(0.015, 0.015, 0.45, M("#222"), 6); a.position.set(RW - 0.3, 1.0, 1.0); FLAT.add(a); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 16, 1, true), M("#ffcf8a", { emissive: "#ffcf8a", emissiveIntensity: 1.5, side: THREE.DoubleSide })); sh.position.set(RW - 0.32, 1.25, 1.0); FLAT.add(sh); }
const chair = new THREE.Group(); { const s = box(0.5, 0.07, 0.5, M("#1a1a1a")); s.position.y = 0.48; chair.add(s); const b = box(0.07, 0.6, 0.5, M("#1a1a1a")); b.position.set(-0.24, 0.8, 0); chair.add(b); const p = cyl(0.03, 0.03, 0.45, M("#333"), 8); p.position.y = 0.23; chair.add(p); const f = cyl(0.25, 0.25, 0.03, M("#333"), 5); f.position.y = 0.03; chair.add(f); } chair.position.set(RW - 1.25, 0, 0.45); FLAT.add(chair);
// Bett links
fbox(1.0, 0.35, 2.0, M("#3a2a24"), -RW + 0.52, 0.18, 1.3); fbox(0.96, 0.18, 1.96, M("#d8d4e8", { roughness: 0.9 }), -RW + 0.52, 0.43, 1.3); fbox(0.9, 0.08, 1.2, M("#ff6fa8", { roughness: 0.95 }), -RW + 0.52, 0.55, 1.65); fbox(0.6, 0.14, 0.35, M("#f4f2ee"), -RW + 0.52, 0.58, 0.48);
// Regal, Poster, Pflanze, LED-Leiste
fbox(0.3, 1.8, 0.9, M("#2e2a3a"), -RW + 0.17, 0.9, -1.6); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) fbox(0.2, 0.25 + hash(i, k) * 0.08, 0.1, M(TOPC[(i * 5 + k) % TOPC.length]), -RW + 0.18, 0.35 + i * 0.42, -1.95 + k * 0.17);
{ const pt = canvasTex(256, 360, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ff2bd6"); g.addColorStop(1, "#3d1a7a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(128, 150, 70, 0, 7); c.fill(); c.fillStyle = "#1a0a2a"; for (let i = 0; i < 6; i++) c.fillRect(0, 150 + i * 14, w, 6); c.font = "700 54px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("BERLIN", 128, 320); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.84), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.6 })); p.rotation.y = Math.PI / 2; p.position.set(-RW + 0.06, 1.6, 0.7); FLAT.add(p); }
{ const pot = cyl(0.14, 0.11, 0.26, M("#c8673e"), 12); pot.position.set(-RW + 0.3, 0.13, -0.6); FLAT.add(pot); for (let i = 0; i < 7; i++) { const l = box(0.06, 0.5, 0.18, M("#2e7a3a"), 0.02); l.position.set(-RW + 0.3, 0.5, -0.6); l.rotation.set((hash(i, 2) - 0.5) * 0.8, i * 0.9, (hash(i, 3) - 0.5) * 0.8); FLAT.add(l); } }
for (const [x, z, w, d] of [[0, -RD + 0.1, RW * 2, 0.04], [0, RD - 0.1, RW * 2, 0.04], [-RW + 0.1, 0, 0.04, RD * 2], [RW - 0.1, 0, 0.04, RD * 2]]) { const s = box(w, 0.03, d, NEON("#ff2bd6", 1.6)); s.position.set(x, RH - 0.05, z); FLAT.add(s); }
// Vorhänge
const curtains = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(WX + s * (WW / 2 + 0.2), 0, -RD + 0.16); const c = box(0.42, 1.95, 0.04, M("#5a3a8a", { roughness: 0.95 })); c.position.y = 1.4; g.add(c); FLAT.add(g); return g; });
// Außen: Skyline + Himmel + ferner Feuerball
const outU = { white: { value: 0 }, fire: { value: 0 } };
const outSky = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.ShaderMaterial(LD({ uniforms: outU, toneMapped: false, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform float white, fire; varying vec2 vUv; void main(){ vec3 c=mix(vec3(0.3,0.12,0.32), vec3(0.015,0.015,0.06), smoothstep(0.45,0.9,vUv.y)); float d=distance(vUv, vec2(0.42,0.5)); c+=fire*vec3(1.6,0.6,0.15)*exp(-d*5.); c=mix(c, vec3(4.,3.8,3.4), white); gl_FragColor=vec4(c,1.); }" })));
outSky.position.set(0, 60, -200); FLAT.add(outSky);
const skyline = new THREE.Mesh(new THREE.PlaneGeometry(320, 60), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 192, (c, w, h) => { c.clearRect(0, 0, w, h); const r = mulberry32(12); let x = 0; while (x < w) { const bw = 20 + r() * 50, bh = 30 + r() * 120; c.fillStyle = "#06060e"; c.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 6; y < h - 4; y += 9) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (r() > 0.6) { c.fillStyle = r() > 0.5 ? "#ffcf8a" : "#9fd8ff"; c.fillRect(xx, y, 4, 4); } x += bw + 2; } }), transparent: true, toneMapped: false }));
skyline.position.set(0, 18, -120); FLAT.add(skyline);
const farFire = sph(3.2, NEON("#ffd9a0", 3.5), 24); farFire.position.set(-14, 26, -190); FLAT.add(farFire); const farGlow = glow("#ffb060", 60, 0.9); farGlow.position.copy(farFire.position); FLAT.add(farGlow);
// Glas + Splitter
const glassM = new THREE.MeshStandardMaterial({ color: "#cfe4ff", emissive: "#5a7aa0", emissiveIntensity: 0.6, transparent: true, opacity: 0.4, roughness: 0.05, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false });
const shards = []; { const nx = 7, ny = 6, gw = WW - 0.08, gh = WY1 - WY0 - 0.06, r = mulberry32(55); const P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const jx = i > 0 && i < nx ? (r() - 0.5) * 0.6 : 0, jy = j > 0 && j < ny ? (r() - 0.5) * 0.6 : 0; P.push([(i + jx) / nx * gw - gw / 2, (j + jy) / ny * gh - gh / 2]); }
  const tri = (a, b, c) => { const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3; const s = new THREE.Shape(); s.moveTo(a[0] - cx, a[1] - cy); s.lineTo(b[0] - cx, b[1] - cy); s.lineTo(c[0] - cx, c[1] - cy); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), glassM); const p0 = V(WX + cx, (WY0 + WY1) / 2 + cy, -RD + 0.02); m.position.copy(p0); FLAT.add(m); shards.push({ m, p0, v: V((cx) * 2 + (r() - 0.5) * 1.6, (r() - 0.35) * 1.4, 6 + r() * 7), w: V(r() * 14, r() * 14, r() * 14), d: r() * 0.08 }); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P[j * (nx + 1) + i], b = P[j * (nx + 1) + i + 1], c = P[(j + 1) * (nx + 1) + i], d = P[(j + 1) * (nx + 1) + i + 1]; tri(a, b, d); tri(a, d, c); } }
function shatter(dt) { // dt Sekunden seit dem Aufprall (Zeitlupe vorher anwenden)
  for (const s of shards) { const tt = Math.max(0, dt - s.d); if (tt <= 0) { s.m.position.copy(s.p0); s.m.rotation.set(0, 0, 0); continue; }
    const y = s.p0.y + s.v.y * tt - 4.9 * tt * tt; s.m.position.set(s.p0.x + s.v.x * tt, Math.max(0.02, y), Math.min(RD - 0.1, s.p0.z + s.v.z * tt)); s.m.rotation.set(s.w.x * tt, s.w.y * tt, s.w.z * tt); }
  const k = clamp(dt * 4); curtains.forEach((g, i) => { g.rotation.x = -k * 0.9 * (0.8 + 0.2 * Math.sin(dt * 20 + i)); g.rotation.y = (i ? -1 : 1) * k * 0.5; });
}
// Person in der Wohnung
const FP = makeBlock({ seed: 501, scale: 0.62, skin: "#e8b896", hair: "#1a1410", hairStyle: "curls", top: "#111114", print: "txt:030", printCol: "#00e5ff", pants: "#3a4a5a", shoe: "#f4f2ee", sole: "#ff2bd6", soleGlow: true, neon: "#ff2bd6", headphones: "#f4f2ee", chain: "#d0d4da" }, FLAT);
// Partikel-Staub im Raum (nach dem Aufprall)
const roomDust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => (hash(i, i % 3 + 1) - 0.5) * (i % 3 === 0 ? RW * 2 : i % 3 === 1 ? RH * 2 : RD * 2)), 3)), new THREE.PointsMaterial({ color: "#c8a080", size: 0.012, transparent: true, opacity: 0 })); roomDust.position.y = RH / 2; FLAT.add(roomDust);

// =====================================================================
// Menschen am Alexanderplatz: individuelle Wege (kollisionsgeprüft) + eigene Gesten
// =====================================================================
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const AREA = { x0: 46, x1: 146, z0: 8, z1: 128 };
const SAMPLE = []; for (let t = 3.3; t <= 7.7; t += 0.1) SAMPLE.push(t); for (let k = 0; k <= 50; k++) SAMPLE.push(3.4 + k * 0.08);
const people = [];
function entPos(e, t) { if (e.kind === "static") return [e.x + Math.sin(t * 0.7 + e.seed) * 0.15, e.z + Math.cos(t * 0.5 + e.seed) * 0.15, e.ry];
  const L = e.len, s = ((t * e.v / L + e.ph) % 2 + 2) % 2, u = s < 1 ? s : 2 - s; const dir = s < 1 ? 1 : -1;
  const x = lerp(e.ax, e.bx, u), z = lerp(e.az, e.bz, u); return [x, z, Math.atan2((e.bx - e.ax) * dir, (e.bz - e.az) * dir)]; }
function fits(e) { for (const t of SAMPLE) { const [x, z] = entPos(e, t); if (x < AREA.x0 || x > AREA.x1 || z < AREA.z0 || z > AREA.z1) return false;
    for (const [ox, oz, r] of OBST) if (Math.hypot(x - ox, z - oz) < r + e.r + 0.25) return false;
    for (const q of people) { const [qx, qz] = entPos(q, t); if (Math.hypot(x - qx, z - qz) < e.r + q.r + 0.35) return false; } }
  return true; }
const ACTS = ["walk", "walk", "phone", "phoneEar", "coffee", "pockets", "jog", "dog", "bike", "walk", "phone", "talkpair"];
const STATICS = ["selfie", "guitar", "talk", "laugh", "wave", "phoneEar", "dance"];
{ const r = mulberry32(2026); let tries = 0, seed = 10;
  // Kind mit Luftballon (Held der Szene „Dann:“)
  const kid = { kind: "static", act: "kid", x: 112, z: 78, ry: -Math.PI / 2, r: 0.5, seed: 9 }; people.push(kid);
  while (people.length < 46 && tries < 4000) { tries++;
    if (r() < 0.25) { const e = { kind: "static", act: STATICS[Math.floor(r() * STATICS.length)], x: lerp(AREA.x0 + 2, AREA.x1 - 2, r()), z: lerp(AREA.z0 + 2, AREA.z1 - 2, r()), ry: r() * 6.283, r: 0.6, seed: seed }; if (fits(e)) { people.push(e); seed++; } continue; }
    const act = ACTS[Math.floor(r() * ACTS.length)]; const a = r() * 6.283; const len = 10 + r() * 30; const ax = lerp(AREA.x0, AREA.x1, r()), az = lerp(AREA.z0, AREA.z1, r());
    const v = act === "jog" ? 2.6 + r() * 0.6 : act === "bike" ? 4.2 + r() : 0.9 + r() * 0.55;
    const e = { kind: "walk", act, ax, az, bx: ax + Math.cos(a) * len, bz: az + Math.sin(a) * len, len, v, ph: r() * 2, r: act === "bike" ? 1.1 : act === "dog" ? 1.4 : act === "talkpair" ? 1.5 : 0.5, seed };
    if (fits(e)) { people.push(e); seed++; } }
  for (const e of people) {
    const look = randomLook(e.seed, e.act === "kid" ? { scale: 0.4, hairStyle: "pigtails", top: "#ffe14a", print: "star", printCol: "#ff2bd6", cheeks: true, backpack: "#ff6fa8", sole: "#00e5ff", soleGlow: true } : {});
    e.c = makeBlock(look, CITY);
    if (e.act === "talkpair") { e.c2 = makeBlock(randomLook(e.seed + 500), CITY); }
    if (e.act === "dog") e.dog = makeDog(CITY, ["#c8873e", "#2a2a2a", "#f4f2ee", "#8a5a30"][e.seed % 4]);
    if (e.act === "bike") e.bike = makeBike(CITY, NEONC[e.seed % NEONC.length]);
    if (e.act === "kid") { const b = sph(0.42, NEON("#ff2bd6", 1.3), 16); b.position.set(0.85, 5.2, 0.2); e.c.root.add(b); const st = cyl(0.01, 0.01, 3.4, M("#ffffff"), 4); st.position.set(0.85, 3.4, 0.2); e.c.root.add(st); e.balloon = b; }
    if (e.act === "guitar") { const g = new THREE.Group(); const bd = box(0.7, 0.9, 0.22, M("#a0522d"), 0.1); g.add(bd); const nk = box(0.12, 1.1, 0.08, M("#3a2a1a")); nk.position.set(0, 0.9, 0); g.add(nk); g.position.set(0.1, 1.5, 0.45); g.rotation.z = -1.0; e.c.root.add(g); } }
}
let peopleVisible = true;
function updatePeople(t, o = {}) {
  const fire = o.fire ?? true; const tf = fire && t > T.blitz ? T.blitz + (t - T.blitz) * 0.12 : t; const shieldU = fire ? smooth(T.blitz + 0.05, T.blitz + 0.6, t) : 0;
  for (const e of people) { const c = e.c; c.root.visible = peopleVisible; if (e.c2) e.c2.root.visible = peopleVisible; if (e.dog) e.dog.g.visible = peopleVisible; if (e.bike) e.bike.g.visible = peopleVisible; if (!peopleVisible) continue;
    resetPose(c); const [x, z, ry] = entPos(e, tf); c.root.position.set(x, 0, z); c.root.rotation.y = ry; const s = e.seed;
    if (e.kind === "walk") {
      const ph = tf * e.v * (e.act === "jog" ? 3.4 : 4.8) + s;
      if (e.act === "bike") { c.root.position.y = 0.55; c.legs[0].rotation.x = -1.1 + Math.sin(ph) * 0.5; c.legs[1].rotation.x = -1.1 - Math.sin(ph) * 0.5; c.arms.forEach((a) => a.rotation.set(-1.25, 0, 0)); c.root.rotation.x = 0; e.bike.g.position.set(x, 0, z); e.bike.g.rotation.y = ry; e.bike.wheels.forEach((w) => (w.rotation.x = tf * e.v * 3)); }
      else { walkPose(c, ph, e.act === "jog" ? 1.3 : 1, e.act === "jog" ? 1.6 : 1);
        if (e.act === "jog") { c.arms.forEach((a) => (a.rotation.z += 0)); c.arms[0].rotation.x -= 0.4; c.arms[1].rotation.x -= 0.4; c.root.rotation.x = 0.12; }
        if (e.act === "phone") POSE.phoneLook(c, tf); if (e.act === "phoneEar") POSE.phoneEar(c, tf); if (e.act === "coffee") POSE.coffee(c, tf); if (e.act === "pockets") POSE.pockets(c);
        if (e.act === "dog") { c.arms[1].rotation.set(-0.5, 0, -0.35); const dx = Math.cos(ry) * 0.9, dz = -Math.sin(ry) * 0.9; e.dog.g.position.set(x + dx + Math.sin(tf * 1.3) * 0.15, 0, z + dz + Math.sin(ry) * 0.3); e.dog.g.rotation.y = ry; e.dog.legs.forEach((l, i) => (l.rotation.x = Math.sin(tf * 9 + i * 1.6) * 0.6)); e.dog.tail.rotation.y = Math.sin(tf * 12) * 0.6; }
        if (e.act === "talkpair") { POSE.talk(c, tf); const c2 = e.c2; resetPose(c2); const dx = Math.cos(ry) * 1.0, dz = -Math.sin(ry) * 1.0; c2.root.position.set(x + dx, 0, z + dz); c2.root.rotation.y = ry; walkPose(c2, ph + 0.4, 1); c2.neck.rotation.y = -0.5; c2.expr = Math.sin(tf * 0.8 + s) > 0.3 ? "laugh" : "smile"; c.neck.rotation.y = 0.45; } } }
    else { const a = e.act;
      if (a === "kid") { c.root.position.y = Math.max(0, Math.sin(tf * 7)) * 0.12 * (tf < T.dann ? 1 : 0); c.expr = "smile"; c.arms[1].rotation.set(-2.4, 0, -0.2);
        if (e.balloon) e.balloon.position.x = 0.85 + Math.sin(t * 1.3) * 0.12; if (tf >= T.dann - 0.05 && !(fire && t > T.blitz + 0.05)) { POSE.point(c, tf); c.arms[0].rotation.set(-0.4, 0, 0.5); } }
      else if (a === "dance") { c.root.position.y = Math.abs(Math.sin(tf * 6 + s)) * 0.05; c.arms[0].rotation.set(-1.6 + Math.sin(tf * 6) * 0.8, 0, 0.6); c.arms[1].rotation.set(-1.6 - Math.sin(tf * 6) * 0.8, 0, -0.6); c.legs[0].rotation.x = Math.sin(tf * 6) * 0.35; c.legs[1].rotation.x = -Math.sin(tf * 6) * 0.35; c.root.rotation.y = ry + Math.sin(tf * 3) * 0.5; c.expr = "smile"; }
      else POSE[a]?.(c, tf);
      if (a !== "dance") c.root.rotation.y = ry + Math.sin(tf * 0.6 + s) * 0.2; }
    if (shieldU > 0) { POSE.shield(c, t, shieldU); const away = Math.atan2(x, z); if (e.act !== "kid") c.root.rotation.y = lerp(c.root.rotation.y, away + (e.seed % 3 - 1) * 0.4, shieldU * 0.85); if (e.c2) POSE.shield(e.c2, t, shieldU); if (e.act === "kid") { c.expr = "shock"; } }
    if (e.c2) faceUpdate(e.c2, t); faceUpdate(c, t); }
}
// Kiez-Bewohner (9 km)
const KPEOPLE = [
  { x: 13.4, z: KZ + 6, ry: Math.PI, look: { hairStyle: "bun", hair: "#d8d8dc", top: "#7a4a8a", print: "floral", printCol: "#f6a6c8", coatLen: 0.6, glasses: true, pearls: true } },
  { x: 14.4, z: KZ + 1.5, ry: Math.PI, look: { hairStyle: "mohawk", hair: "#39ff88", top: "#111114", print: "txt:KIEZ", printCol: "#39ff88", chain: "#d0d4da", rips: true } },
  { x: 13.0, z: KZ - 3, ry: Math.PI * 0.9, look: { hairStyle: "afro", hair: "#1a1410", skin: "#6e4430", top: "#e67e22", print: "bolt", printCol: "#111111", headphones: "#ff2bd6" } },
  { x: 14.2, z: KZ + 11, ry: -Math.PI * 0.95, look: { hairStyle: "long", hair: "#d8b060", top: "#2e86c1", print: "heart", printCol: "#ffffff", backpack: "#f1c40f" } },
  { x: 12.8, z: KZ + 15, ry: Math.PI, look: { hairStyle: "beanie", hatCol: "#c0392b", top: "#27ae60", print: "txt:SPREE", printCol: "#ffe14a", beard: true, hair: "#6a3e1e" } },
  { x: 14.0, z: KZ - 8, ry: Math.PI * 1.05, look: { hairStyle: "short", hair: "#9a9a9a", top: "#30336b", print: "check", printCol: "#4b6bd6", mustache: true, scale: 0.6 } },
  { x: -13.5, z: KZ + 4, ry: Math.PI * 0.95, look: { hairStyle: "pigtails", hair: "#a8642e", top: "#ff6b81", print: "ghost", printCol: "#ffffff", scale: 0.44, cheeks: true } },
  { x: -14.2, z: KZ + 8, ry: Math.PI, look: { hairStyle: "curls", hair: "#3a2214", skin: "#8d5a3c", top: "#f4f2ee", print: "txt:B", printCol: "#ff3355", bag: "#111" } },
].map((k, i) => { k.c = makeBlock(randomLook(300 + i, { ...k.look, soleGlow: true, sole: NEONC[i % NEONC.length], neon: NEONC[(i + 3) % NEONC.length] }), CITY); k.c.root.visible = false; return k; });
function updateKiez(t, mode) { KPEOPLE.forEach((k, i) => { const c = k.c; c.root.visible = true; resetPose(c); const s = i * 1.7;
  if (mode === "heat") { const u = smooth(T.haut - 0.1, T.haut + 0.5 + i * 0.05, t); c.root.position.set(k.x + Math.sin(t * 0.8 + s) * 0.05, 0, k.z); c.root.rotation.y = lerp(k.ry, k.ry + (i % 2 ? 2.4 : -2.4), u * 0.6); walkPose(c, t * 5 + s, 1 - u); POSE.shield(c, t, u); }
  else { const u = smooth(T.knall, T.knall + 0.6, t), run = Math.max(0, t - T.knall - 0.2 - i * 0.05); c.root.position.set(k.x, 0, k.z + run * (3.6 + (i % 3) * 0.5)); c.root.rotation.y = 0; walkPose(c, t * 12 + s, 1.4 * u, 1.6); c.arms.forEach((a) => (a.rotation.x -= 0.5 * u)); c.root.rotation.x = 0.18 * u; c.expr = "fear"; if (u < 1) POSE.shield(c, t, 1 - u); }
  faceUpdate(c, t); }); }
// Luftballon-Kind etc. bekommen Licht von der Kamera
// =====================================================================
// Kamera-Helfer
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
// Maßstab (20 km) neben dem Pilz
const RULER = new THREE.Group(); CITY.add(RULER); RULER.position.set(11500, 0, 0); RULER.visible = false;
{ const bar = box(120, 20000, 120, NEON("#00e5ff", 1.6)); bar.position.y = 10000; RULER.add(bar); for (let k = 5; k <= 20; k += 5) { const tk = box(1400, 140, 140, NEON("#00e5ff", 1.6)); tk.position.set(-700, k * 1000, 0); RULER.add(tk);
    const lt = canvasTex(320, 110, (c) => { c.font = "700 84px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 12; c.strokeStyle = "#000"; c.strokeText(k + " KM", 160, 58); c.fillStyle = k === 20 ? "#ffe14a" : "#bff6ff"; c.fillText(k + " KM", 160, 58); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, toneMapped: false, depthTest: false, fog: false })); sp.scale.set(5200, 1800, 1); sp.position.set(2900, k * 1000, 0); RULER.add(sp); }
  const plane = new THREE.Group(); const pb = box(1200, 160, 160, NEON("#ffffff", 1.2)); plane.add(pb); const pw = box(240, 60, 1100, NEON("#ffffff", 1.2)); plane.add(pw); plane.position.set(-2600, 10000, 0); RULER.add(plane);
  const pt = canvasTex(420, 110, (c) => { c.font = "700 60px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText("✈ Flugzeug", 210, 58); c.fillStyle = "#fff"; c.fillText("✈ Flugzeug", 210, 58); });
  const ps = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, toneMapped: false, depthTest: false, fog: false })); ps.scale.set(5600, 1500, 1); ps.position.set(-2600, 11300, 0); RULER.add(ps); }
RULER.traverse((o) => { if (o.material) o.material.fog = false; });

// =====================================================================
// Shots
// =====================================================================
const S = []; const shot = (s, e, sc, f) => S.push({ s, e, sc, f });
const st = { towerHeat: 0, towerGone: false, fireOverride: null, people: true, peopleOpts: {}, wall: null, fog: 0.00011, ring: null, mush: null, kiez: null, flatFlash: 0, flatFire: 0, shatter: null, fp: null, tor: null, smoke: null, debris: null, flash: 0 };
// 1) Hook: Drohnenflug über das nächtliche Berlin auf den Fernsehturm zu
shot(0, T.alex, "city", (lt, t, d) => { camSpline(lt, d, [V(-1500, 950, 2300), V(-650, 430, 1150), V(-120, 150, 430)], [V(0, 230, 0), V(0, 200, 0), V(40, 70, 70)], ease.sine, 56, 50); });
// 2) Kran runter auf den Alexanderplatz
shot(T.alex, T.alex2, "city", (lt, t, d) => { camSpline(lt, d, [V(175, 55, 170), V(150, 20, 150)], [V(80, 4, 60), V(78, 6, 62)], ease.out, 50, 50); });
// 3) Tracking auf Hüfthöhe durch die Menschen
shot(T.alex2, T.uhr, "city", (lt, t, d) => { camSpline(lt, d, [V(58, 1.5, 124), V(96, 1.6, 121)], [V(30, 14, 40), V(62, 12, 30)], ease.lin, 52, 52); hand(t, 0.05); });
// 4) Weltzeituhr: 18:42, Kamera zieht auf
shot(T.uhr, T.dann, "city", (lt, t, d) => { camSpline(lt, d, [V(95.5, 4.8, 66.5), V(103, 3, 78)], [V(95, 4.7, 61), V(93, 8, 58)], ease.io, 46, 54); });
// 5) „Dann:“ Kind zeigt nach oben → Blitz
shot(T.dann, T.heller, "city", (lt, t, d) => { const k = people[0].c; const h = V(112, 0, 78); camSpline(lt, d, [V(109.6, 0.75, 78.6), V(109.9, 0.7, 78.5)], [V(112, 1.1, 78)], ease.lin, 50, 54); if (t > T.blitz) shakeCam(t, 0.02); });
// 6) „Heller als tausend Sonnen“: Gegenlicht, alle schützen ihre Augen
shot(T.heller, T.kt, "city", (lt, t, d) => { camSpline(lt, d, [V(146, 0.7, 92), V(138, 1.0, 86)], [V(40, 55, 20), V(40, 62, 20)], ease.sine, 58, 52); });
// 7) Feuerball über dem Turm (aus 4 km Westen)
shot(T.kt, T.hiro, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(-4200, 80, 900), V(-4000, 95, 820)], [V(0, 420, 0)], ease.sine, 40, 38); });
// 8) Hoch aus Süden: Stadt + Feuerball
shot(T.hiro, T.feuer, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(1800, 2400, 7600), V(1500, 2100, 6900)], [V(0, 300, 0)], ease.sine, 42, 40); });
// 9) Karl-Marx-Allee: Feuerball wächst am Ende der Straße
shot(T.feuer, T.breit, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(3300, 5, -18), V(3050, 7, -20)], [V(0, 420, -20)], ease.sine, 46, 44); hand(t, 0.3); });
// 10) Teleobjektiv: Größe des Feuerballs
shot(T.breit, T.sonne, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(-900, 250, 9000), V(-700, 260, 9000)], [V(0, 560, 0)], ease.sine, 22, 21); });
// 11) Nah an der Oberfläche
shot(T.sonne, T.weg, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(-900, 420, 2900), V(-700, 400, 2650)], [V(0, 620, 0), V(-60, 640, 0)], ease.sine, 46, 42); });
// 12) „Alles darin ist sofort weg“: Glut verschluckt die Häuser → Weiß
shot(T.weg, T.turm, "city", (lt, t, d) => { st.people = false; camSpline(lt, d, [V(1500, 26, 1000), V(1420, 30, 940)], [V(100, 250, 40)], ease.sine, 50, 48); st.flash = smooth(d - 0.5, d, lt) * 0.9; shakeCam(t, 0.3); });
// 13) Der Fernsehturm im Inneren des Feuerballs – glüht und verschwindet
shot(T.turm, T.druck, "city", (lt, t, d) => { st.people = false; st.fireOverride = { r: 960, heat: 0.5 }; st.towerHeat = smooth(0, 0.6, lt); st.towerGone = lt > 0.85; st.debris = { o: V(0, 213, 0), dir: V(0.7, 0, 0.7), dt: Math.max(0, lt - 0.85), spread: 60, speed: 140 };
  camSpline(lt, d, [V(170, 40, 190), V(150, 45, 170)], [V(0, 210, 0)], ease.sine, 54, 52); shakeCam(t, 0.4); });
// 14) Karte: 5 km
shot(T.druck, T.strassen, "map", (lt, t, d) => { st.ring = { fb: 1, d5: lt / d }; camSpline(lt, d, [V(0, 38, 14), V(0, 33, 12)], [V(0, 0, 0)], ease.sine, 50, 50); });
// 15) Unter den Linden: Staubwand rast durch die Straße
shot(T.strassen, T.tor, "city", (lt, t, d) => { st.people = false; const xw = -260 - lt * 400; st.wall = { x: xw, z: 150, w: 70, h: 26 }; st.debris = { o: V(xw - 10, 2, 150), dir: V(-1, 0, 0), dt: lt + 0.6, spread: 10, speed: 420 };
  camSpline(lt, d, [V(xw - 95, 4, 146), V(xw - 85, 5, 147)], [V(xw, 14, 150)], ease.lin, 54, 54); shakeCam(t, 0.35); });
// 16) Brandenburger Tor: Druckwelle trifft
shot(T.tor, T.hitze, "city", (lt, t, d) => { st.people = false; const xw = -1980 - lt * 230; const hit = Math.max(0, lt - (2300 - 1980) / 230); st.wall = { x: xw, z: 150, w: 120, h: 30 }; st.tor = hit;
  camSpline(lt, d, [V(-2420, 7, 156), V(-2400, 8, 154)], [V(-2300, 15, 150)], ease.sine, 48, 50); if (hit > 0) { shakeCam(t, 0.5); st.debris = { o: V(-2300, 10, 150), dir: V(-1, 0, 0), dt: hit, spread: 25, speed: 70 }; } st.flash = smooth(d - 0.45, d, lt) * 0.0; });
// 17) Karte: 11 km
shot(T.hitze, T.haut, "map", (lt, t, d) => { st.ring = { fb: 1, d5: 1, h11: lt / d * 1.2 }; camSpline(lt, d, [V(0, 46, 16), V(0, 52, 18)], [V(0, 0, 1)], ease.sine, 50, 50); });
// 18) Kiez in 9 km: Hitze – alle schützen das Gesicht
shot(T.haut, T.knall, "city", (lt, t, d) => { st.people = false; st.kiez = "heat"; st.smoke = T.haut + 0.4; camSpline(lt, d, [V(2.5, 1.7, KZ + 30), V(2.8, 1.75, KZ + 27)], [V(8, 2.6, KZ - 10)], ease.sine, 60, 58); hand(t, 0.03); });
// 19) Kiez: noch kein Knall – am Horizont rollt die Druckwelle heran, alle rennen
shot(T.knall, T.spandau, "city", (lt, t, d) => { st.people = false; st.kiez = "run"; st.smoke = T.haut + 0.4; st.ringR = { R: 5400 + lt * 800, H: 420 }; camSpline(lt, d, [V(1.5, 1.8, KZ + 30), V(1.8, 1.9, KZ + 28)], [V(4, 45, KZ - 1000)], ease.sine, 58, 58); hand(t, 0.05); });
// 20) Karte: 15 km bis Spandau
shot(T.spandau, T.fenster, "map", (lt, t, d) => { st.ring = { fb: 1, d5: 1, h11: 1, f15: lt / d * 1.25 }; camSpline(lt, d, [V(-2, 62, 20), V(-9, 50, 14)], [V(-2, 0, 2), V(-10, 0, -1)], ease.sine, 50, 50); });
// 21) Wohnung in Spandau: Fenster zerspringt
shot(T.fenster, T.splitter, "flat", (lt, t, d) => { st.flatFire = 1; st.shatter = Math.max(0, lt - 0.45); st.fp = "away"; camSpline(lt, d, [V(0.5, 1.45, 1.7), V(0.45, 1.42, 1.45)], [V(WX, 1.55, -RD)], ease.sine, 54, 54); if (lt > 0.45) shakeCam(t, 0.01); });
// 22) Zeitlupe: Splitter fliegen durchs Zimmer
shot(T.splitter, T.pilz, "flat", (lt, t, d) => { st.flatFire = 1; st.shatter = 0.04 + lt * 0.2; st.fp = "away"; camSpline(lt, d, [V(0.15, 0.5, 1.7), V(0.2, 0.55, 1.5)], [V(0.25, 1.45, -2.4)], ease.sine, 60, 58); });
// 23) Atompilz aus 40 km mit Maßstab
shot(T.pilz, T.leipzig, "city", (lt, t, d) => { st.people = false; st.mush = 0.3 + 0.7 * ease.out(clamp(lt / d)); st.fog = 0.00002; camSpline(lt, d, [V(-14000, 1400, 40000), V(-13000, 1500, 38500)], [V(3800, 8800, 0)], ease.sine, 52, 52); });
// 24) Deutschlandkarte: Blitz bis Leipzig
shot(T.leipzig, T.weiter, "de", (lt, t, d) => { camSpline(lt, d, [V(-2, 46, 14), V(-4, 62, 26)], [V(-3, 0, 2), V(-4, 0, 6)], ease.sine, 50, 50); });
// 25) Hunderte Kilometer: ganz Deutschland
shot(T.weiter, T.wind, "de", (lt, t, d) => { camSpline(lt, d, [V(-6, 70, 34), V(-12, 112, 44)], [V(-6, 0, 10), V(-12, 0, 20)], ease.io, 50, 50); });
// 26) Fallout zieht nach Polen
shot(T.wind, T.merk, "de", (lt, t, d) => { camSpline(lt, d, [V(-2, 80, 30), V(10, 70, 22)], [V(4, 0, 8), V(14, 0, 4)], ease.sine, 50, 50); });
// 27) Wohnung: Blitz am Fenster, Person steht auf
shot(T.merk, T.geh, "flat", (lt, t, d) => { st.flatFlash = Math.exp(-Math.max(0, lt - 0.25) * 2.2) * (lt > 0.25 ? 1 : 0); st.flatFire = lt > 0.25 ? 1 : 0; st.fp = { mode: "desk", lt }; camSpline(lt, d, [V(-1.95, 1.5, 2.45), V(-1.85, 1.45, 2.35)], [V(0.5, 1.1, -0.1)], ease.sine, 64, 62); });
// 28) Person geht zum Fenster → STOPP
shot(T.geh, T.leg, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "walk", lt }; camSpline(lt, d, [V(-1.3, 1.5, 1.8), V(-1.1, 1.45, 1.6)], [V(0.4, 1.2, -1.5)], ease.sine, 52, 52); });
// 29) Auf den Boden legen
shot(T.leg, T.spaeter, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "drop", lt }; camSpline(lt, d, [V(1.95, 2.45, 1.9), V(1.85, 2.4, 1.8)], [V(0.1, 0.2, 0.5)], ease.sine, 58, 56); });
// 30) Sekunden später: Fenster platzt über der liegenden Person
shot(T.spaeter, T.abo, "flat", (lt, t, d) => { st.flatFire = 1; st.fp = { mode: "lie", lt }; st.shatter = Math.max(0, lt - 0.55) * 0.45; camSpline(lt, d, [V(0.55, 0.7, 2.45), V(0.5, 0.72, 2.4)], [V(0.25, 1.0, -2.5)], ease.sine, 60, 60); if (lt > 0.55) shakeCam(t, 0.008); });
// 31) Abo: zurückgespult – Berlin ist heil, Drohne steigt am Turm vorbei
shot(T.abo, T.ende + 1, "city", (lt, t, d) => { st.peopleOpts = { fire: false, t: 3.4 + lt * 0.78 }; camSpline(lt, d, [V(128, 2.4, 112), V(110, 40, 150), V(-40, 205, 170), V(-70, 245, 90)], [V(95, 5, 60), V(40, 120, 20), V(0, 215, 0), V(0, 222, 0)], ease.io, 52, 56);
  const k = 1 - smooth(0, 0.35, lt); grade.uniforms.rgb.value = k * 1.4; grade.uniforms.tear.value = k; });

// =====================================================================
// renderAt
// =====================================================================
const towerMats = []; TOWER.traverse((o) => { if (o.isMesh) towerMats.push(o); });
const heatTowerM = new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.2, 1.2), toneMapped: false });
const towerOrig = towerMats.map((o) => o.material);
function setTowerHeat(k) { towerMats.forEach((o, i) => { o.material = k > 0.05 ? heatTowerM : towerOrig[i]; }); heatTowerM.color.setRGB(0.6 + 2.2 * k, 0.15 + 0.7 * k, 0.03 + 0.15 * k); }
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, { towerHeat: 0, towerGone: false, fireOverride: null, people: true, peopleOpts: {}, wall: null, fog: 0.00011, ring: null, mush: null, kiez: null, flatFlash: 0, flatFire: 0, shatter: null, fp: null, tor: 0, smoke: null, debris: null, flash: 0, ringR: null });
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.5;
  s.f(lt, t, d);
  if (s.sc === "city") {
    rpass.scene = CITY; CITY.fog.density = st.fog; camera.near = st.mush != null ? 5 : 0.1; camera.far = 120000; camera.updateProjectionMatrix();
    const live = !(st.peopleOpts.fire === false);
    const fs = live ? fireState(t) : { on: false }; mapRings.fb.userData.lab.visible = false;
    const fr = st.fireOverride ? { on: true, r: st.fireOverride.r, heat: st.fireOverride.heat, light: 1.4 } : fs;
    fireball.visible = fr.on && st.mush == null; fireball.scale.setScalar(fr.r || 1); fbU.heat.value = fr.heat ?? 1; fbU.time.value = t; fbU.bright.value = 1;
    fireball.material.side = st.fireOverride ? THREE.DoubleSide : THREE.FrontSide;
    fbGlow.visible = fireball.visible; fbGlow.scale.setScalar((fr.r || 1) * 2.4); fbGlow.material.opacity = 0.22 * (fr.heat ?? 1);
    fireL.intensity = fr.on ? Math.min(6, (fr.light ?? 1) * 1.6) * (fr.heat ?? 1) : 0; CITY.fog.color.set("#2a1438").lerp(new THREE.Color("#6a3a2a"), fr.on ? 0.8 : 0); fireL.color.set(fr.heat > 0.9 ? "#fff0dc" : "#ffb070");
    skyU.fogC.value.copy(CITY.fog.color); skyU.fire.value = fr.on ? 0.6 * (fr.heat ?? 1) : 0; skyU.white.value = live && t > T.blitz ? Math.exp(-(t - T.blitz) * 4) * 0.9 : 0; skyU.fdir.value.copy(FB).sub(camera.position).normalize();
    hemi.intensity = 0.55; moonL.intensity = fr.on ? 0.2 : 0.5;
    // Blitz im Bild
    if (live && t > T.blitz) { const k = Math.exp(-(t - T.blitz) * 3.2); g.flash.value = Math.max(g.flash.value, (t < T.blitz + 0.12 ? 1 : k * 0.85)); g.warm.value = 0.25 * (1 - k); }
    g.flash.value = Math.max(g.flash.value, st.flash);
    if (fr.on && t > T.feuer) g.warm.value = Math.max(g.warm.value, 0.25);
    // Turm
    TOWER.visible = !(live && t > T.turm + 0.85 && t < T.abo) && !st.towerGone; setTowerHeat(st.towerHeat);
    // Pilz
    mush.visible = st.mush != null; RULER.visible = mush.visible; if (mush.visible) { updateMush(st.mush, t); dustRing.visible = true; updateRing(9000 + st.mush * 5000, 700 + st.mush * 600, t); } else dustRing.visible = false;
    if (st.ringR) { dustRing.visible = true; updateRing(st.ringR.R, st.ringR.H, t); }
    // Staubwand + Trümmer
    dustWall.visible = !!st.wall; if (st.wall) updateWall(st.wall.x, st.wall.z, st.wall.w, st.wall.h, t);
    debris.visible = !!st.debris; if (st.debris) updateDebris(st.debris.o, st.debris.dir, st.debris.dt, st.debris.spread, st.debris.speed);
    // Linden: Bäume hinter der Staubwand werden umgerissen
    { const im = CIM.lleaf, it = CIM.ltrunk; const wx = st.wall ? st.wall.x : (live && t > T.strassen ? -1e9 : 1e9); LINDEN.forEach(([x, z], i) => { const hitd = x - wx; const k = st.wall ? clamp(hitd / 25) : (wx < 0 ? 1 : 0); const q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), k * 1.3);
      _m.compose(V(x - k * 4, 6.5 - k * 4, z), q, V(3.4, 2.8, 3.4).multiplyScalar(1 - k * 0.6)); im.setMatrixAt(i, _m); _m.compose(V(x - k * 2, 2.5 - k * 1.5, z), q, V(1, 5, 1)); it.setMatrixAt(i, _m); }); im.instanceMatrix.needsUpdate = true; it.instanceMatrix.needsUpdate = true; }
    // Tor
    torParts.forEach(({ m, p0, r0 }, i) => { const h = st.tor; if (h > 0 && live && t >= T.tor) { const r = mulberry32(i + 3); const vx = -(25 + r() * 45), vy = 6 + r() * 14, vz = (r() - 0.5) * 30; m.position.set(p0.x + vx * h, Math.max(1, p0.y + vy * h - 9.8 * h * h), p0.z + vz * h); m.rotation.set(r0.x + h * (r() * 6), r0.y + h * r() * 4, r0.z + h * (r() - 0.5) * 8); }
      else { m.position.copy(p0); m.rotation.copy(r0); } });
    TOR.visible = !(live && t > T.hitze && t < T.abo);
    // Kiez
    const heatK = st.kiez ? 1 : 0; KTREES.forEach((tr) => tr.leaves.forEach((l) => (l.material.emissiveIntensity = heatK * smooth(T.haut + 0.2, T.haut + 1.4, t) * 1.6)));
    if (st.kiez) { updateKiez(t, st.kiez); g.warm.value = 0.55; g.heat.value = 1; fireL.intensity = 7; fireL.color.set("#ffb070"); } else KPEOPLE.forEach((k) => (k.c.root.visible = false));
    smoke.visible = st.smoke != null; if (st.smoke != null) updateSmoke(t, st.smoke);
    // Menschen am Platz
    peopleVisible = st.people && camera.position.distanceTo(V(95, 0, 60)) < 600; updatePeople(st.peopleOpts.t ?? t, { fire: live });
    // Licht an der Kamera (Gesichter)
    camFill.position.copy(camera.position).add(V(0, 1.5, 0)); camFill.intensity = camera.position.y < 80 ? 2.2 : 0;
    WZU.userData.ring.rotation.y = t * 0.3; WZU.userData.atom.rotation.y = t * 0.8; updateTrain(st.peopleOpts.t ?? t); updateTram(st.peopleOpts.t ?? t);
    bloom.strength = fr.on ? 0.55 : 0.85; bloom.threshold = fr.on ? 0.92 : 0.78;
  } else if (s.sc === "map") {
    rpass.scene = MAP; camera.near = 0.1; camera.far = 500; camera.updateProjectionMatrix();
    for (const k in mapRings) setRing(k, st.ring?.[k] ?? 0, t); alexDot.scale.setScalar(2.5 + Math.sin(t * 9) * 0.5);
    bloom.strength = 0.8; bloom.threshold = 0.8; g.vig.value = 0.6;
  } else if (s.sc === "de") {
    rpass.scene = DE; camera.near = 0.1; camera.far = 800; camera.updateProjectionMatrix(); deState(t); bloom.strength = 0.75; bloom.threshold = 0.88; g.vig.value = 0.6;
  } else if (s.sc === "flat") {
    rpass.scene = FLAT; camera.near = 0.02; camera.far = 1000; camera.updateProjectionMatrix();
    outU.white.value = st.flatFlash; outU.fire.value = st.flatFire; farFire.visible = farGlow.visible = st.flatFire > 0; farGlow.material.opacity = 0.9;
    winL.intensity = st.flatFlash * 110 + st.flatFire * 18; winL.color.set(st.flatFlash > 0.3 ? "#fff6e8" : "#ffb070");
    g.flash.value = st.flatFlash * 0.35; g.warm.value = st.flatFire * 0.15;
    shatter(st.shatter ?? 0); shards.forEach((sh) => (sh.m.visible = true)); roomDust.material.opacity = st.shatter ? clamp(st.shatter * 2) * 0.7 : 0; roomDust.rotation.y = t * 0.05;
    // Person
    chair.visible = !(st.fp && (st.fp.mode === "drop" || st.fp.mode === "lie"));
    const c = FP; resetPose(c); c.root.visible = st.fp !== "away";
    if (st.fp && st.fp !== "away") { const { mode, lt: l } = st.fp; const deskPos = V(RW - 1.25, 0, 0.45);
      if (mode === "desk") { const up = smooth(0.7, 1.5, l); c.root.position.set(deskPos.x - 0.1, 0, deskPos.z); c.root.rotation.y = lerp(Math.PI / 2, -Math.PI * 0.85, smooth(0.5, 1.6, l));
        if (up < 1) { c.legs.forEach((lg) => (lg.rotation.x = -1.5 * (1 - up))); c.root.position.y = -0.12 * (1 - up); }
        if (l < 0.35) POSE.phoneLook(c, t); else { c.expr = "shock"; c.arms[0].rotation.set(-1.2, 0, 0.6); c.arms[1].rotation.set(-1.4, 0, -0.5); } c.neck.rotation.y = lerp(0, -1.1, smooth(0.3, 0.6, l)) * (1 - smooth(0.5, 1.6, l)); }
      if (mode === "walk") { const u = smooth(0, 0.75, l); c.root.position.set(lerp(RW - 1.35, 0.45, u), 0, lerp(0.45, -1.25, u)); c.root.rotation.y = Math.atan2(0.45 - (RW - 1.35), -1.25 - 0.45); walkPose(c, l * 11, 1 - smooth(0.6, 0.85, l)); c.expr = "shock";
        if (l > 0.8) { const b = smooth(0.85, 1.4, l); c.root.position.z += b * 0.4; c.root.rotation.y += b * Math.PI; c.arms[1].rotation.set(-1.6, 0, -0.4); c.expr = "fear"; } }
      if (mode === "drop" || mode === "lie") { const u = mode === "lie" ? 1 : smooth(0.05, 0.7, l); const p = V(0.15, 0, -0.45); c.root.rotation.order = "YXZ"; c.root.position.set(p.x, lerp(0, 0.19, u), p.z); c.root.rotation.set(lerp(0, Math.PI / 2, u), 0, 0);
        c.legs.forEach((lg, i) => (lg.rotation.x = lerp(-0.8, 0.05, u))); c.arms.forEach((a, i) => { a.rotation.set(lerp(-0.5, -2.9, u), 0, (i ? -1 : 1) * lerp(0.2, 0.45, u)); }); c.neck.rotation.x = lerp(0, 0.35, u); c.expr = "fear"; }
      faceUpdate(c, t); }
    bloom.strength = 0.7; bloom.threshold = 0.8; g.vig.value = 0.55;
  }
  camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; for (const sc of [CITY, MAP, DE, FLAT]) renderer.compile(sc, camera); ready = true; renderAt(pending); })();
