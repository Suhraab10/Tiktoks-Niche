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
// OBBY: Roblox-Hindernisparcours am Tag, Plattformen 12 m über einem Lavasee. y = oben, der Parcours läuft Richtung −z.
// =====================================================================
const OBBY = new THREE.Scene(); OBBY.environment = ENV; OBBY.environmentIntensity = 0.55;
const SKYC = new THREE.Color("#bfe3ff"); OBBY.fog = new THREE.Fog(SKYC.clone(), 60, 420);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const TOP = 12; // Oberkante der Plattformen
{ const tx = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2f7fe6"); g.addColorStop(0.45, "#69b4ff"); g.addColorStop(0.62, "#cfeaff"); g.addColorStop(1, "#ffd9a8"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; OBBY.add(sky); OBBY.userData.sky = sky; }
const hemi = new THREE.HemisphereLight("#d8ecff", "#ff9a4a", 1.1); OBBY.add(hemi);
const sun = new THREE.DirectionalLight("#fff4e0", 2.6); sun.position.set(30, 60, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -0.0006; OBBY.add(sun, sun.target); sun.target.position.set(0, TOP, -6);
const lavaUp = new THREE.PointLight("#ff6a1a", 0, 60, 1.4); lavaUp.position.set(0, 4, -6); OBBY.add(lavaUp);
// Noppen-Textur (Studs) – der typische Baustein-Look
const studTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { const g = c.createRadialGradient(x - 6, y - 6, 2, x, y, 22); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#e4e4e4"); g.addColorStop(1, "#b9b9b9"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; c.stroke(); } c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [1, 1]);
const brickMats = new Map();
function brickMat(color, w, d) { const k = color + w + "x" + d; if (!brickMats.has(k)) { const t = studTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.2, d / 1.2); brickMats.set(k, new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.55 })); } return brickMats.get(k); }
function brick(w, h, d, color, x, y, z, parent = OBBY) { const side = M(color, { roughness: 0.6 }); const top = brickMat(color, w, d);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
// Lava: animierte Textur (leuchtend), Blasen
const lavaDraw = (c, w, h) => { c.fillStyle = "#c22a06"; c.fillRect(0, 0, w, h); const r = mulberry32(7); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 8 + r() * 46; const g = c.createRadialGradient(x, y, 0, x, y, s); const hot = r() > 0.5; g.addColorStop(0, hot ? "rgba(255,236,120,.95)" : "rgba(255,140,30,.9)"); g.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); }
  c.strokeStyle = "rgba(60,8,0,.55)"; c.lineWidth = 5; for (let i = 0; i < 40; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } };
const lavaTex = canvasTex(512, 512, lavaDraw, [60, 60]);
const lava = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: lavaTex, emissiveMap: lavaTex, emissive: "#ffffff", emissiveIntensity: 0.55, roughness: 0.4 })); lava.rotation.x = -Math.PI / 2; OBBY.add(lava);
const BUBBLES = []; { const r = mulberry32(31); for (let i = 0; i < 40; i++) { const b = sph(0.5, NEON("#ffb347", 1.3), 12); b.userData = { x: (r() - 0.5) * 50, z: -6 + (r() - 0.5) * 50, ph: r() * 3, s: 0.3 + r() * 0.8 }; OBBY.add(b); BUBBLES.push(b); } }
// Parcours
const P0 = brick(6, 1, 6, "#2e86c1", 0, TOP - 0.5, 1);                 // letzter Checkpoint (blau)
const CP = new THREE.Group(); OBBY.add(CP); CP.position.set(-1.2, TOP, 2);
{ const pad = box(2.2, 0.12, 2.2, M("#39d353", { emissive: "#1a8a30", emissiveIntensity: 0.6 }), 0.04); pad.position.y = 0.06; CP.add(pad); const fl = box(0.12, 3, 0.12, M("#dddddd")); fl.position.set(-1.0, 1.5, 1.0); CP.add(fl); const fg = box(1.1, 0.7, 0.05, M("#39d353", { emissive: "#1a8a30", emissiveIntensity: 0.5 })); fg.position.set(-1.55, 2.6, 1.0); CP.add(fg); }
const FIN = brick(8, 1, 7, "#f1c40f", 0, TOP - 0.5, -14.5);           // Ziel (gold)
const WIN = new THREE.Group(); OBBY.add(WIN); WIN.position.set(0, TOP, -16.8);
{ const gm = M("#ffd24a", { metalness: 0.8, roughness: 0.25, emissive: "#a06a00", emissiveIntensity: 0.35 });
  for (const s of [-1, 1]) { const p = box(0.6, 6, 0.6, gm, 0.08); p.position.set(s * 3.2, 3, 0); p.castShadow = true; WIN.add(p); } const bar = box(7, 1.2, 0.6, gm, 0.1); bar.position.y = 6.4; WIN.add(bar);
  const t = canvasTex(512, 96, (c) => { c.fillStyle = "#1a1a1a"; c.fillRect(0, 0, 512, 96); c.font = "700 76px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffe14a"; c.fillText("🏆 WIN 🏆", 256, 52); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sg.position.set(0, 6.4, 0.31); WIN.add(sg);
  const cup = new THREE.Group(); const c1 = cyl(0.5, 0.25, 0.9, gm, 20); c1.position.y = 1.4; cup.add(c1); const c2 = cyl(0.12, 0.12, 0.5, gm, 12); c2.position.y = 0.75; cup.add(c2); const c3 = box(0.7, 0.2, 0.7, gm, 0.05); c3.position.y = 0.5; cup.add(c3); const ped = brick(1.4, 0.4, 1.4, "#ffffff", 0, 0.2, 0, cup); cup.position.set(2.7, 0, 0.6); WIN.add(cup); WIN.userData.cup = cup; }
// frühere Stufen hinter dem Spieler (+z) + Killbrick + Drehbalken
const STAGES = [[1.5, 9, 4, "#e74c3c"], [-1.5, 15, 3, "#27ae60"], [1.8, 21, 3, "#8e44ad"], [0, 28, 5, "#e67e22"], [-2, 35, 3, "#16a085"]];
STAGES.forEach(([x, z, s, col]) => brick(s, 1, s, col, x, TOP - 0.5 + (z > 20 ? 0.8 : 0), z));
const KILL = box(3, 0.4, 1, M("#ff2a2a", { emissive: "#ff0000", emissiveIntensity: 0.9 }), 0.05); KILL.position.set(-1.5, TOP + 0.2, 15); OBBY.add(KILL);
const SPIN = new THREE.Group(); SPIN.position.set(0, TOP + 0.9, 28); OBBY.add(SPIN); { const b = box(5.5, 0.4, 0.4, M("#ff2a2a", { emissive: "#ff0000", emissiveIntensity: 0.8 }), 0.05); SPIN.add(b); const hub = cyl(0.3, 0.3, 1, M("#333"), 12); hub.position.y = -0.5; SPIN.add(hub); }
// ferne Obby-Türme, schwebende Blöcke, Wolken
{ const r = mulberry32(55); const cols = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#1abc9c", "#ff6fa8"];
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 45 + r() * 220; const x = Math.cos(a) * d, z = -10 + Math.sin(a) * d; const s = 2 + r() * 6; const y = 4 + r() * 40; const b = brick(s, s * (0.3 + r() * 0.5), s, cols[i % cols.length], x, y, z); b.castShadow = false; b.rotation.y = r() * 3; }
  for (let i = 0; i < 6; i++) { const a = r() * 6.283, d = 90 + r() * 140; const x = Math.cos(a) * d, z = -10 + Math.sin(a) * d; let y = 0; for (let k = 0; k < 10; k++) { const s = 3 + r() * 3; const b = brick(s, 1.2, s, cols[(i + k) % cols.length], x + (r() - 0.5) * 6, y, z + (r() - 0.5) * 6); b.castShadow = false; y += 4 + r() * 4; } }
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 });
  for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const a = r() * 6.283, d = 80 + r() * 300; g.position.set(Math.cos(a) * d, 40 + r() * 70, Math.sin(a) * d); for (let k = 0; k < 6; k++) { const b = box(6 + r() * 10, 3 + r() * 3, 5 + r() * 8, cm, 1.2); b.position.set((r() - 0.5) * 16, (r() - 0.5) * 3, (r() - 0.5) * 8); g.add(b); } OBBY.add(g); } }
// Konfetti beim Ziel
const CONF_N = 140; const confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.02, 0.09), new THREE.MeshBasicMaterial({ vertexColors: false, toneMapped: false }), CONF_N); confetti.frustumCulled = false; OBBY.add(confetti); confetti.visible = false;
{ const r = mulberry32(8); const c = new THREE.Color(); for (let i = 0; i < CONF_N; i++) { c.set(["#ff3355", "#ffe14a", "#39ff88", "#3d8bff", "#ff2bd6"][i % 5]); confetti.setColorAt(i, c); } }
const _cm = new THREE.Matrix4(), _cq = new THREE.Quaternion(), _cs = V(1, 1, 1), _cp = V(0, 0, 0), _ce = new THREE.Euler();
function updateConfetti(o, dt) { const r = mulberry32(3); for (let i = 0; i < CONF_N; i++) { const a = r() * 6.283, v = 2 + r() * 5, vy = 6 + r() * 7; _cp.set(o.x + Math.cos(a) * v * dt, o.y + vy * dt - 4.5 * dt * dt, o.z + Math.sin(a) * v * dt); _ce.set(dt * (3 + r() * 8), dt * 5 * r(), dt * 7); _cq.setFromEuler(_ce); _cm.compose(_cp, _cq, _cs); confetti.setMatrixAt(i, _cm); } confetti.instanceMatrix.needsUpdate = true; }
// Lava-Spritzer + Respawn-Funken
const SPL_N = 70; const splash = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), NEON("#ffb347", 1.4), SPL_N); splash.frustumCulled = false; OBBY.add(splash); splash.visible = false;
function updateSplash(o, dt, k = 1) { const r = mulberry32(12); for (let i = 0; i < SPL_N; i++) { const a = r() * 6.283, v = (1.5 + r() * 4) * k, vy = (5 + r() * 7) * k; _cp.set(o.x + Math.cos(a) * v * dt, o.y + vy * dt - 12 * dt * dt, o.z + Math.sin(a) * v * dt); _cs.setScalar(Math.max(0, 0.25 * (1 - dt / 1.2))); _cq.identity(); _cm.compose(_cp, _cq, _cs); splash.setMatrixAt(i, _cm); } _cs.set(1, 1, 1); splash.instanceMatrix.needsUpdate = true; }
const SPARK = new THREE.Group(); OBBY.add(SPARK); { const r = mulberry32(5); for (let i = 0; i < 24; i++) { const g = glow(i % 2 ? "#9fffb0" : "#ffffff", 0.5, 0.9); g.userData = { a: r() * 6.283, h: r() * 3, s: 0.5 + r() }; SPARK.add(g); } } SPARK.visible = false;
// ---------- Figuren ----------
// Hauptfigur: Signatur-Outfit oranger Hoodie
const PL = makeBlock(randomLook(808, { top: "#ff7a1a", print: null, pants: "#2c3446", hairStyle: "short", hair: "#3a2214", skin: "#e8b896", hat: undefined, headphones: undefined, glasses: undefined, backpack: undefined, scarf: undefined, bag: undefined, chain: undefined, beard: false, mustache: false, coatLen: undefined, rips: false, neon: "#ff9a3a", scale: 0.62, stripes: "#f4f2ee", sole: "#ff9a3a", soleGlow: true, lines: false }), OBBY);
// Der „Noob“: klassischer Standard-Avatar (gelb, blau, grün) – als eigene Klötzchen-Parodie
const NOOB = makeBlock({ seed: 4242, skin: "#f5cd30", top: "#0d69ac", pants: "#a4bd47", shoe: "#a4bd47", hairStyle: "none", sleeve: false, print: null, lines: false, scale: 0.62, brow: "#222" }, OBBY);
for (const c of [PL, NOOB]) c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
// ADMIN-Schild über dem Kopf + Krone + Bann-Hammer
const ADMIN = new THREE.Group(); OBBY.add(ADMIN); ADMIN.visible = false;
{ const t = canvasTex(512, 160, (c) => { c.font = "700 112px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 18; c.strokeStyle = "#3a1d00"; c.strokeText("ADMIN", 256, 84); const g = c.createLinearGradient(0, 30, 0, 140); g.addColorStop(0, "#fff6b0"); g.addColorStop(0.5, "#ffd23a"); g.addColorStop(1, "#ff9a00"); c.fillStyle = g; c.fillText("ADMIN", 256, 84); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, depthTest: false, fog: false })); sp.scale.set(1.7, 0.53, 1); sp.renderOrder = 10; ADMIN.add(sp);
  const gl = glow("#ffd23a", 3.0, 0.4); ADMIN.add(gl); ADMIN.userData.sp = sp; }
const CROWN = new THREE.Group(); { const gm = M("#ffd24a", { metalness: 0.85, roughness: 0.2, emissive: "#a06a00", emissiveIntensity: 0.4 }); const b = box(0.7, 0.18, 0.7, gm, 0.03); CROWN.add(b); for (const [x, z] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28], [0, 0.3], [0, -0.3]]) { const s = box(0.14, 0.28, 0.14, gm, 0.02); s.position.set(x, 0.2, z); CROWN.add(s); } const gem = box(0.16, 0.16, 0.05, NEON("#ff2a55", 1.5)); gem.position.set(0, 0.1, 0.36); CROWN.add(gem); }
NOOB.neck.add(CROWN); CROWN.position.set(0, 0.98, 0); CROWN.visible = false;
const HAMMER = new THREE.Group(); { const hm = M("#4a4a52", { metalness: 0.8, roughness: 0.3 }); const head = box(1.4, 0.8, 0.8, hm, 0.08); head.position.y = -2.4; HAMMER.add(head); const st = box(1.42, 0.25, 0.82, NEON("#ff2a3a", 1.4)); st.position.y = -2.4; HAMMER.add(st);
  const hd = cyl(0.11, 0.11, 2.4, M("#6a4220"), 10); hd.position.y = -1.2; HAMMER.add(hd);
  const t = canvasTex(256, 96, (c) => { c.font = "700 80px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffffff"; c.fillText("BAN", 128, 52); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.42), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); p.position.set(0, -2.4, s * 0.42); p.rotation.y = s > 0 ? 0 : Math.PI; HAMMER.add(p); } }
NOOB.arms[1].add(HAMMER); HAMMER.position.set(0, -1.0, 0.1); HAMMER.rotation.x = Math.PI; HAMMER.visible = false;

// =====================================================================
// Figuren-Bewegung (reine Funktion von t)
// =====================================================================
const G = 30;                       // „Roblox-Schwerkraft“
const EDGE = -1.8;                  // Absprungkante von P0
function jumpPath(t, t0, p0, v, g = G) { const u = t - t0; return V(p0.x + v.x * u, p0.y + v.y * u - 0.5 * g * u * u, p0.z + v.z * u); }
// Spieler
const PJ = { run: T.jump + 0.05, take: T.jump + 0.6 };          // Anlauf, Absprung
const PSTART = V(-0.3, TOP, -0.2), PTAKE = V(-0.2, TOP, EDGE), PV = V(0, 6.5, -5.6);
const LAVA_T = PJ.take + (PV.y + Math.sqrt(PV.y * PV.y + 2 * G * TOP)) / G; // Zeitpunkt Lava
const PRESPAWN = V(CP.position.x, TOP, CP.position.z);
// Noob
const NJ0 = { t: T.noob + 0.25, p: V(1.5, TOP, 7.6), v: V(-0.9, 9, -11) };   // Sprung auf P0
const NJ0_LAND = NJ0.t + 2 * 9 / G;
const NSTAND = V(1.3, TOP, -0.6);
const NJ1 = { run: T.rueber + 0.1, take: T.rueber + 0.55, v: V(-0.6, 11.5, 0) }; NJ1.v.z = -(12.8 - 0) / (2 * 11.5 / G);
const NJ1_LAND = NJ1.take + 2 * NJ1.v.y / G;
function playerAt(t) {
  const c = PL; resetPose(c); c.root.visible = true; c.root.rotation.order = "YXZ"; c.expr = "fear";
  let p = PSTART.clone(), yaw = Math.PI;
  if (t < PJ.run) { POSE.pockets(c); c.neck.rotation.x = t > T.lava - 0.2 ? 0.55 : 0.1; c.expr = t < T.tode ? "neutral" : "fear"; c.neck.rotation.y = Math.sin(t * 1.3) * 0.15; }
  else if (t < PJ.take) { const u = (t - PJ.run) / (PJ.take - PJ.run); p.lerpVectors(PSTART, PTAKE, u * u); walkPose(c, t * 16, 1.2, 1.2); c.expr = "squint"; }
  else if (t < LAVA_T) { p = jumpPath(t, PJ.take, PTAKE, PV); const u = t - PJ.take; c.legs[0].rotation.x = -0.9; c.legs[1].rotation.x = 0.4; c.arms.forEach((a, i) => a.rotation.set(-2.6 + Math.sin(t * 20 + i) * 0.6, 0, (i ? -1 : 1) * 0.5)); c.expr = u > 0.35 ? "shock" : "squint"; c.root.rotation.x = Math.min(0.5, u * 0.6); }
  else if (t < T.respawn) { c.root.visible = false; }
  else { p = PRESPAWN.clone(); POSE.pockets(c); c.expr = t < T.rueber ? "squint" : "shock"; yaw = Math.PI;
    if (t < T.respawn + 0.6) { const k = smooth(T.respawn, T.respawn + 0.5, t); c.root.scale.setScalar(0.62 * (0.4 + 0.6 * k)); } else c.root.scale.setScalar(0.62);
    // schaut zum Noob, wenn er kommt, dann zum Ziel
    if (t > T.noob && t < T.rueber + 0.4) yaw = Math.PI + lerp(0, 2.4, smooth(T.noob, T.noob + 0.6, t)) * (1 - smooth(T.kopf + 1.2, T.rueber + 0.2, t)) * 0.9;
    if (t > T.ohne) { c.arms[0].rotation.set(-2.0, 0, 0.5); c.arms[1].rotation.set(-2.0, 0, -0.5); c.neck.rotation.x = -0.15; }
    if (t > T.admin) { c.expr = "fear"; c.root.position.z += 0; } }
  c.root.position.copy(p); c.root.rotation.y = yaw;
  faceUpdate(c, t);
}
function noobAt(t) {
  const c = NOOB; resetPose(c); c.root.rotation.order = "YXZ"; c.expr = "smile"; c.root.visible = t > T.noob - 0.3;
  let p = NJ0.p.clone(), yaw = Math.PI;
  if (t < NJ0.t) { walkPose(c, t * 12, 1, 1); p.z += (NJ0.t - t) * 3; }
  else if (t < NJ0_LAND) { p = jumpPath(t, NJ0.t, NJ0.p, NJ0.v); c.legs[0].rotation.x = -0.8; c.arms.forEach((a, i) => a.rotation.set(-2.8, 0, (i ? -1 : 1) * 0.3)); }
  else if (t < NJ1.run) { const land = jumpPath(NJ0_LAND, NJ0.t, NJ0.p, NJ0.v); land.y = TOP; const u = smooth(NJ0_LAND, NJ0_LAND + 0.9, t); p.lerpVectors(land, NSTAND, u); if (u < 1) walkPose(c, t * 12, 1 - u, 1 - u);
    yaw = Math.PI + lerp(0, -0.9, smooth(T.kopf - 0.2, T.kopf + 0.3, t)) * (1 - smooth(T.kopf + 1.6, T.rueber, t)); }
  else if (t < NJ1.take) { const u = (t - NJ1.run) / (NJ1.take - NJ1.run); p.lerpVectors(NSTAND, V(NSTAND.x, TOP, EDGE), u * u); walkPose(c, t * 16, 1.2, 1.2); }
  else if (t < NJ1_LAND) { p = jumpPath(t, NJ1.take, V(NSTAND.x, TOP, EDGE), NJ1.v); c.legs[0].rotation.x = -0.9; c.legs[1].rotation.x = 0.3; c.arms.forEach((a, i) => a.rotation.set(-2.9, 0, (i ? -1 : 1) * 0.25)); }
  else { const land = jumpPath(NJ1_LAND, NJ1.take, V(NSTAND.x, TOP, EDGE), NJ1.v); p.set(land.x, TOP, land.z); const sq = 1 - 0.2 * Math.exp(-(t - NJ1_LAND) * 12) * Math.sin((t - NJ1_LAND) * 30); c.root.scale.set(0.62, 0.62 * sq, 0.62);
    // dreht sich um (Gesicht zur Kamera/zum Spieler)
    yaw = lerp(Math.PI, 0, ease.io(smooth(T.dreht + 0.4, T.dreht + 1.6, t)));
    if (t > T.ez - 0.1 && t < T.dreht) { c.talk = Math.abs(Math.sin((t - T.ez) * 14)) * 0.5; c.arms[1].rotation.set(-0.4, 0, -0.9); }
    if (t > T.admin) { c.expr = "neutral"; c.brows.forEach((b) => (b.position.y = 0.2)); }
    if (t > T.folg - 0.3) { const u = smooth(T.folg - 0.3, T.folg + 0.4, t); c.arms[1].rotation.set(lerp(0, -3.0, u), 0, -0.15); } }
  if (t < NJ1_LAND) c.root.scale.setScalar(0.62);
  c.root.position.copy(p); c.root.rotation.y = yaw; faceUpdate(c, t);
  // Augenbrauen „böse“ ab Admin
  if (t > T.admin) c.brows.forEach((b, i) => (b.rotation.z = (i ? -1 : 1) * 0.35));
}
// =====================================================================
// Kamera-Helfer
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const head = (c) => { c.neck.updateMatrixWorld(true); return c.neck.localToWorld(V(0, 0.44, 0)); };
// =====================================================================
// Shots (Perspektive wechselt bei jedem Schnitt)
// =====================================================================
const S = []; const shot = (s, e, f) => S.push({ s, e, f });
const ST0 = { pov: false, red: 0, shake: 0 };
const st = { ...ST0 };
// 1) Drohne: Sturzflug über den Obby-Parcours bis hinter den Spieler
shot(0, T.dive, (lt, t, d) => camSpline(lt, d, [V(34, 46, 60), V(14, 26, 22), V(2.5, TOP + 3.2, 7.5)], [V(0, TOP, -6), V(0, TOP, -8), V(0, TOP + 1, -10)], ease.io, 58, 52));
// 2) Über die Schulter: die Lücke und das goldene Ziel
shot(T.dive, T.tode, (lt, t, d) => { camSpline(lt, d, [V(1.6, TOP + 2.3, 4.0), V(1.1, TOP + 2.1, 2.9)], [V(0, TOP + 0.5, -12), V(0, TOP + 0.8, -14)], ease.sine, 50, 46); hand(t, 0.02); });
// 3) Nahaufnahme Gesicht: 99 Tode
shot(T.tode, T.lava, (lt, t, d) => { const h = head(PL); camSpline(lt, d, [h.clone().add(V(0.9, 0.15, -2.2)), h.clone().add(V(0.6, 0.1, -1.6))], [h.clone().add(V(0, 0.02, 0))], ease.sine, 44, 40); hand(t, 0.01); });
// 4) Ego: Blick runter in die Lava
shot(T.lava, T.jump, (lt, t, d) => { const h = head(PL); camera.position.copy(h).add(V(0, 0.1, -0.35 - 1.3 * smooth(0, 0.8, lt))); camera.up.set(0, 1, 0); camera.lookAt(h.x + Math.sin(t * 0.8) * 0.4, lerp(TOP - 6, 0, smooth(0, d, lt)), h.z - lerp(7, 4.5, lt / d)); camera.fov = lerp(62, 54, lt / d); camera.updateProjectionMatrix(); hand(t, 0.015); st.pov = true; });
// 5) Seitlich: Anlauf und Sprung
shot(T.jump, T.fall, (lt, t, d) => { const p = PL.root.position; camSpline(lt, d, [V(9, TOP + 2.2, 1.5), V(9, TOP + 2.6, -2.5)], [V(p.x, TOP + 1, p.z - 1)], ease.sine, 48, 50); camera.lookAt(p.x, TOP + 1.0, p.z - 1.5); });
// 6) Von oben: er fällt in die Lava
shot(T.fall, T.respawn, (lt, t, d) => { const p = PL.root.visible ? PL.root.position.clone() : jumpPath(LAVA_T, PJ.take, PTAKE, PV); camera.position.set(p.x + 3.5, Math.max(p.y + 7.5, 7.5), p.z + 4.5); camera.up.set(0, 1, 0); camera.lookAt(p.x, Math.max(p.y - 1, 0), p.z - 0.5); camera.fov = 56; camera.updateProjectionMatrix(); if (t > LAVA_T) { shakeCam(t, 0.12); st.red = 1 - smooth(LAVA_T, LAVA_T + 0.4, t) * 0.5; } });
// 7) Respawn am Checkpoint (frustriert)
shot(T.respawn, T.noob, (lt, t, d) => { const h = head(PL); camSpline(lt, d, [h.clone().add(V(2.4, 0.6, -3.2)), h.clone().add(V(1.6, 0.3, -2.4))], [h.clone().add(V(0, -0.4, 0))], ease.out, 50, 46); });
// 8) Froschperspektive: der Noob kommt angesprungen
shot(T.noob, T.kopf, (lt, t, d) => { const p = NOOB.root.position; camSpline(lt, d, [V(-2.6, TOP + 0.4, -1.2), V(-2.2, TOP + 0.5, -0.4)], [V(p.x, p.y + 1.6, p.z)], ease.sine, 56, 54); camera.lookAt(p.x, p.y + 1.3, p.z); });
// 9) Nahaufnahme Noob: gelber Kopf, null Robux
shot(T.kopf, T.rueber, (lt, t, d) => { const h = head(NOOB); const fw = V(Math.sin(NOOB.root.rotation.y), 0, Math.cos(NOOB.root.rotation.y)); camSpline(lt, d, [h.clone().add(fw.clone().multiplyScalar(2.3)).add(V(0.4, 0.1, 0)), h.clone().add(fw.clone().multiplyScalar(1.6)).add(V(0.3, 0.05, 0))], [h.clone().add(V(0, 0.0, 0))], ease.sine, 44, 40); });
// 10) Orbit: der Noob springt einfach rüber
shot(T.rueber, T.ohne, (lt, t, d) => { const p = NOOB.root.position; const a = lerp(0.9, 2.3, ease.sine(lt / d)); camera.position.set(p.x + Math.cos(a) * 9, TOP + 3.5, -6 + Math.sin(a) * 9 * 0.6 + 2); camera.up.set(0, 1, 0); camera.lookAt(p.x, Math.max(TOP + 1, p.y + 1), p.z); camera.fov = 52; camera.updateProjectionMatrix(); });
// 11) Über die Schulter des Spielers: Noob jubelt am Ziel, Konfetti
shot(T.ohne, T.ez, (lt, t, d) => { const h = head(PL); camSpline(lt, d, [h.clone().add(V(-0.9, 0.6, 2.2)), h.clone().add(V(-0.6, 0.5, 1.6))], [V(0, TOP + 1.6, -13.4)], ease.sine, 42, 36); });
// 12) Noob: „Ez.“ (Teleobjektiv über die Lücke)
shot(T.ez, T.dreht, (lt, t, d) => { const h = head(NOOB); camSpline(lt, d, [h.clone().add(V(-1.3, 0.35, -2.6)), h.clone().add(V(-1.0, 0.3, -2.1))], [h.clone()], ease.sine, 42, 38); });
// 13) Er dreht sich langsam um (Push-in von vorn)
shot(T.dreht, T.admin, (lt, t, d) => { const h = head(NOOB); camSpline(lt, d, [h.clone().add(V(0.2, 0.4, 6.5)), h.clone().add(V(0.1, 0.2, 3.6))], [h.clone().add(V(0, -0.2, 0))], ease.io, 40, 38); });
// 14) Froschperspektive: ADMIN erscheint, Himmel verdunkelt sich
shot(T.admin, T.folg, (lt, t, d) => { const p = NOOB.root.position; camSpline(lt, d, [V(p.x + 2.4, TOP + 0.3, p.z + 4.2), V(p.x + 1.9, TOP + 0.25, p.z + 3.6)], [V(p.x, TOP + 2.4, p.z)], ease.sine, 54, 50); camera.lookAt(p.x, TOP + 2.5, p.z); if (lt < 0.4) shakeCam(t, 0.04 * (1 - lt / 0.4)); });
// 15) Er starrt in die Kamera, hebt den Bann-Hammer
shot(T.folg, DURATION + 1, (lt, t, d) => { const h = head(NOOB); camSpline(lt, d, [h.clone().add(V(0, 0.3, 4.6)), h.clone().add(V(0, 0.2, 3.3))], [h.clone().add(V(0, 0.35, 0))], ease.sine, 48, 44); });
// =====================================================================
// Rendern
// =====================================================================
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  Object.assign(st, ST0);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.12; g.warm.value = 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.32;
  playerAt(t); noobAt(t); OBBY.updateMatrixWorld(true);
  s.f(lt, t, d);
  // POV: eigenen Kopf ausblenden
  PL.neck.visible = !st.pov;
  // Welt-Animation
  lavaTex.offset.set(t * 0.004, t * 0.006); lava.material.emissiveIntensity = 0.55 + Math.sin(t * 2) * 0.05;
  BUBBLES.forEach((b) => { const u = b.userData; const k = ((t * 0.8 + u.ph) % 2.2) / 2.2; b.position.set(u.x, -0.2 + Math.sin(k * Math.PI) * 0.4, u.z); b.scale.setScalar(u.s * Math.sin(k * Math.PI) + 0.01); });
  SPIN.rotation.y = t * 1.8; WIN.userData.cup.rotation.y = t * 1.2;
  splash.visible = t > LAVA_T && t < LAVA_T + 1.2; if (splash.visible) updateSplash(jumpPath(LAVA_T, PJ.take, PTAKE, PV).setY(0.2), t - LAVA_T, 1.2);
  SPARK.visible = t > T.respawn - 0.1 && t < T.respawn + 1.2; if (SPARK.visible) SPARK.children.forEach((sp) => { const u = sp.userData, k = t - T.respawn; sp.position.set(PRESPAWN.x + Math.cos(u.a + k * 3) * 0.8, TOP + ((u.h + k * 2.5 * u.s) % 3), PRESPAWN.z + Math.sin(u.a + k * 3) * 0.8); sp.material.opacity = 0.9 * (1 - smooth(T.respawn + 0.6, T.respawn + 1.2, t)); });
  confetti.visible = t > NJ1_LAND && t < NJ1_LAND + 3.2; if (confetti.visible) updateConfetti(V(0, TOP + 2, -13.5), t - NJ1_LAND);
  // Admin
  ADMIN.visible = t > T.admin; CROWN.visible = t > T.admin; HAMMER.visible = t > T.folg - 0.4;
  if (ADMIN.visible) { const h = head(NOOB); const pop = ease.out(smooth(T.admin, T.admin + 0.35, t)); ADMIN.position.copy(h).add(V(0, 0.95 + Math.sin(t * 3) * 0.04, 0)); ADMIN.scale.setScalar(Math.max(0.01, pop * (1 + 0.25 * Math.exp(-(t - T.admin) * 6)))); }
  const dark = smooth(T.admin, T.admin + 0.8, t);
  hemi.intensity = lerp(1.1, 0.45, dark); sun.intensity = lerp(2.6, 0.9, dark); sun.color.set(dark > 0.5 ? "#ffb08a" : "#fff4e0"); OBBY.fog.color.copy(SKYC).lerp(new THREE.Color("#3a1820"), dark * 0.8);
  OBBY.userData.sky.material.color.setScalar(lerp(1, 0.38, dark)); lavaUp.intensity = 20 + dark * 60;
  g.flash.value = t > T.admin && t < T.admin + 0.25 ? (1 - (t - T.admin) / 0.25) * 0.5 : 0; g.flashCol.value.set("#fff2b0");
  if (st.red) { g.flash.value = st.red * 0.45; g.flashCol.value.set("#ff2a10"); }
  camera.near = st.pov ? 0.05 : 0.1; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.96;
  rpass.scene = OBBY; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(OBBY, camera); ready = true; renderAt(pending); })();
