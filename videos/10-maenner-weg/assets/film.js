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
  c.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = ex === "shock" || ex === "fear" ? 0.29 : sm ? 0.27 : 0.24; b.rotation.z = ex === "fear" || ex === "sad" ? -s * 0.3 : ex === "squint" ? s * 0.25 : 0; });
  const open = ex === "shock" ? 2.6 : ex === "laugh" ? 2.0 + Math.abs(Math.sin(t * 14)) * 1.2 : ex === "fear" ? 1.8 : 1;
  c.mouth.scale.set(sm ? 1.3 : ex === "shock" ? 0.8 : 1, open + ta * 3.2, 1); c.mouth.position.y = -0.2 - ta * 0.05 - (open - 1) * 0.02;
  c.teeth.visible = sm || ta > 0.25; c.teeth.position.y = -0.18;
  c.corners.forEach((k, i) => { const s = i ? 1 : -1; k.visible = sm || ex === "sad" || ex === "smug"; k.position.set(s * 0.2, ex === "sad" ? -0.23 : -0.17, 0.012); k.rotation.z = ex === "sad" ? -s * 0.5 : ex === "smug" ? (s > 0 ? 0.6 : 0) : s * 0.5; if (ex === "smug" && s < 0) k.visible = false; });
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
// TOWN: bunte Roblox-Kleinstadt am Tag. Straße entlang x (Fahrbahn z 4…12),
// Nordseite (z < 0): JVA (Knast) · Café BLOXX · Kita/Nagelstudio mit Spielplatz.
// Zeitebenen (Ära): 0 = heute, 1 / 10 / 25 / 300 Jahre später.
// =====================================================================
const TOWN = new THREE.Scene(); TOWN.environment = ENV; TOWN.environmentIntensity = 0.3;
const SKYC = new THREE.Color("#cfe8ff"); TOWN.fog = new THREE.Fog(SKYC.clone(), 80, 360);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
{ const tx = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2f7fe6"); g.addColorStop(0.45, "#6cb6ff"); g.addColorStop(0.62, "#d6eeff"); g.addColorStop(1, "#ffe2b8"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; TOWN.add(sky); TOWN.userData.sky = sky; }
const hemi = new THREE.HemisphereLight("#e4f2ff", "#8a7a5a", 0.8); TOWN.add(hemi);
const sun = new THREE.DirectionalLight("#fff3dc", 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 }); sun.shadow.bias = -0.0005; TOWN.add(sun, sun.target);
function sunAt(x, z, r = 24) { sun.target.position.set(x, 0, z); sun.position.set(x + 28, 50, z + 34); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 2);
// ---------- Noppen-Bausteine ----------
const studTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { const g = c.createRadialGradient(x - 6, y - 6, 2, x, y, 22); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#e4e4e4"); g.addColorStop(1, "#b9b9b9"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 3; c.stroke(); } c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [1, 1]);
const brickMats = new Map();
function brickMat(color, w, d) { const k = color + w + "x" + d; if (!brickMats.has(k)) { const t = studTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.2, d / 1.2); brickMats.set(k, new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.55 })); } return brickMats.get(k); }
function brick(w, h, d, color, x, y, z, parent = TOWN) { const side = M(color, { roughness: 0.6 }); const top = brickMat(color, w, d);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function shade(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
// ---------- Boden ----------
{ const g = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#79c95a"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? "#6dbd50" : "#86d466"; c.fillRect(r() * w, r() * h, 3, 3); } }, [120, 120]);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: g, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.y = -0.02; p.receiveShadow = true; TOWN.add(p); }
const roadTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#44484f"; c.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 1400; i++) { c.fillStyle = r() > 0.5 ? "#3d4148" : "#4c5058"; c.fillRect(r() * w, r() * h, 2, 2); } c.fillStyle = "#f4f2ee"; c.fillRect(0, 122, 150, 12); }, [24, 1]);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(200, 8), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.0, 8); p.receiveShadow = true; TOWN.add(p); }
const swTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#d8d2c6"; c.fillRect(0, 0, w, h); c.strokeStyle = "#b9b2a4"; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, [100, 2]);
for (const z of [2, 14]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(200, 4), new THREE.MeshStandardMaterial({ map: swTex, roughness: 0.9 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.01, z); p.receiveShadow = true; TOWN.add(p);
  const curb = box(200, 0.12, 0.25, M("#bdb6a8")); curb.position.set(0, 0.06, z === 2 ? 4 : 12); curb.receiveShadow = true; TOWN.add(curb); }
// ---------- Gebäude ----------
const BLD = [];
function facadeTex(base, w, h, seed, o = {}) {
  const cols = Math.max(1, Math.round(w / 3.2)), rows = Math.max(1, Math.round(h / 3.1));
  return canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = base; c.fillRect(0, 0, W2, H2); const cw = W2 / cols, rh = H2 / rows; const r = mulberry32(seed);
    c.fillStyle = "rgba(255,255,255,.12)"; for (let y = 0; y < rows; y++) c.fillRect(0, y * rh + rh - 6, W2, 6);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { if (y === rows - 1 && o.door != null && Math.abs(x - o.door) < 0.5) continue; if (o.skipGround && y === rows - 1) continue;
      const wx = x * cw + cw * 0.2, wy = y * rh + rh * 0.18, ww = cw * 0.6, wh = rh * 0.56; c.fillStyle = "#f8f8f4"; c.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
      const g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, "#9fd4ff"); g.addColorStop(1, r() > 0.3 ? "#3f7fc0" : "#ffd98a"); c.fillStyle = g; c.fillRect(wx, wy, ww, wh); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(wx + ww * 0.1, wy + wh * 0.08, ww * 0.18, wh * 0.6);
      if (o.bars) { c.fillStyle = "#2a2e34"; for (let k = 1; k < 5; k++) c.fillRect(wx + ww * k / 5 - 3, wy, 6, wh); } }
    if (o.door != null) { const dx = o.door * cw + cw * 0.18, dw = cw * 0.64; c.fillStyle = "#6a4022"; c.fillRect(dx, H2 - rh * 0.78, dw, rh * 0.78); c.fillStyle = "#9fd4ff"; c.fillRect(dx + dw * 0.15, H2 - rh * 0.7, dw * 0.7, rh * 0.32); } });
}
function building(x0, x1, z0, z1, h, color, o = {}) {
  const front = o.front ?? 1; const w = x1 - x0, d = z1 - z0; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); TOWN.add(g);
  const ft = facadeTex(color, w, h, Math.round(x0 * 7 + z0 * 3 + 1000), o); const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.7 }); const sm = M(color, { roughness: 0.7 });
  const mats = [sm, sm, sm, sm, front > 0 ? fm : sm, front > 0 ? sm : fm];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const roof = brick(w + 0.5, 0.6, d + 0.5, o.roof || shade(color, 0.8), 0, h + 0.3, 0, g);
  const b = { g, body, roof, h, w, d, front, x0, x1, z0, z1, fz: front > 0 ? z1 : z0, color }; BLD.push(b); return b;
}
const CAFE = building(-6, 6, -10, 0, 7, "#f3c98b", { door: 0.5, skipGround: true });
const JVA = building(-24, -11, -12, 0, 9, "#8e98a3", { bars: true, skipGround: true, roof: "#5d6670" });
const KITA = building(9, 25, -18, -8, 6, "#ffd84d", { door: 2, roof: "#ff7b54" });
building(-46, -25, -12, 0, 12, "#6fa8dc"); building(26, 44, -12, 0, 10, "#93c47d"); building(45, 68, -12, 0, 14, "#e06666"); building(-70, -47, -12, 0, 9, "#f6b26b");
[[-46, -31, 11, "#f6b26b"], [-30, -15, 8, "#8e7cc3"], [-14, 0, 13, "#76d7c4"], [1, 14, 9, "#ff8fab"], [15, 30, 12, "#ffd966"], [31, 46, 10, "#a4c2f4"], [47, 66, 15, "#c27ba0"]].forEach(([a, b, h, c]) => building(a, b, 16.5, 28, h, c, { front: -1, door: 1 }));
// Schilder
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(512, Math.round(512 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; c.strokeRect(7, 7, W2 - 14, H2 - 14); } c.font = `700 ${font}px 'Lilita One'`; c.textAlign = "center"; c.textBaseline = "middle"; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 24; } c.fillStyle = fg; c.fillText(text, W2 / 2, H2 / 2 + 6); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.neon ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); }
{ const s = signMesh("CAFÉ BLOXX", 7, 1.3, "#5a3220", "#ffe9c2", 120, { border: "#ffcf7a" }); s.position.set(0, 4.3, 0.06); TOWN.add(s);
  const j = signMesh("JVA BLOXHEIM", 8, 1.1, "#2b3038", "#e8edf2", 100); j.position.set(-17.5, 6.2, 0.06); TOWN.add(j); }
const KSIGN = signMesh("KITA SONNENSCHEIN", 11, 1.5, "#ffffff", "#ff7b54", 76, { border: "#3db8ff" }); KSIGN.position.set(17, 4.6, -7.94); TOWN.add(KSIGN);
const NSIGN = signMesh("NAGELSTUDIO", 11, 1.7, "#2a0a20", "#ff5fc8", 104, { neon: true, glow: "#ff2bd6", border: "#ff8ad8" }); NSIGN.position.set(17, 4.6, -7.92); TOWN.add(NSIGN); NSIGN.visible = false;
const RENT = signMesh("ZU VERMIETEN", 3.6, 0.9, "#ffffff", "#d0202a", 92, { border: "#d0202a" }); RENT.position.set(-17.5, 3.9, 0.12); TOWN.add(RENT); RENT.visible = false;
// Café: Markise, Fenster, Tische, Stühle, Tassen
const AWN = new THREE.Group(); TOWN.add(AWN);
{ const t = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#e2343c"; c.fillRect(i * 32, 0, 32, h); } }); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.9), m); a.position.set(0, 3.15, 0.9); a.rotation.x = -Math.PI / 2 + 0.38; a.castShadow = true; AWN.add(a); AWN.userData.m = m;
  const gl = box(10, 2.2, 0.08, M("#bfe3ff", { roughness: 0.1, metalness: 0.2, emissive: "#ffd9a0", emissiveIntensity: 0.25 })); gl.position.set(0.5, 1.3, 0.04); TOWN.add(gl);
  for (const x of [-4.6, -1.6, 1.6, 4.6]) { const f = box(0.14, 2.3, 0.12, M("#5a3220")); f.position.set(x, 1.3, 0.08); TOWN.add(f); } }
function chair(x, z, ry, col = "#5a3220") { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const m = M(col); const s = box(0.55, 0.07, 0.5, m, 0.02); s.position.y = 0.48; g.add(s); const b = box(0.55, 0.6, 0.07, m, 0.02); b.position.set(0, 0.8, -0.24); g.add(b); for (const [a, c] of [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.2], [0.23, 0.2]]) { const l = box(0.05, 0.48, 0.05, m); l.position.set(a, 0.24, c); g.add(l); } g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); TOWN.add(g); return g; }
function table(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); const top = cyl(0.62, 0.62, 0.06, M("#f4f2ee", { roughness: 0.35 }), 24); top.position.y = 0.78; g.add(top); const p = cyl(0.06, 0.06, 0.76, M("#333"), 10); p.position.y = 0.39; g.add(p); const f = cyl(0.3, 0.3, 0.04, M("#333"), 16); f.position.y = 0.02; g.add(f); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); TOWN.add(g); return g; }
const TA = V(0, 0, 2.2); table(TA.x, TA.z); const CHA = chair(TA.x - 1.0, TA.z, Math.PI / 2), CHB = chair(TA.x + 1.0, TA.z, -Math.PI / 2);
table(3.7, 2.0); chair(3.7, 1.0, 0); table(-3.6, 2.0); chair(-4.6, 2.0, Math.PI / 2); chair(-2.6, 2.0, -Math.PI / 2);
function cupMesh(col = "#ffffff") { const g = new THREE.Group(); const c = cyl(0.07, 0.06, 0.13, M(col, { roughness: 0.3 }), 14); c.position.y = 0.065; g.add(c); const cof = cyl(0.062, 0.062, 0.01, M("#4a2a14"), 14); cof.position.y = 0.125; g.add(cof); const s = cyl(0.11, 0.11, 0.015, M(col), 16); g.add(s); return g; }
const CUPS = [V(-0.32, 0.81, 0.05), V(0.32, 0.81, -0.05)].map((p) => { const c = cupMesh(); c.position.copy(p).add(TA); TOWN.add(c); return c; });
// JVA-Tor (Gitter, schwingt auf)
const GATE = new THREE.Group(); GATE.position.set(-19.2, 0, 0.15); TOWN.add(GATE);
{ const dark = box(3.4, 3.2, 0.05, M("#15181c")); dark.position.set(-17.5, 1.6, 0.04); TOWN.add(dark); const gm = M("#3a3f46", { metalness: 0.7, roughness: 0.4 });
  for (let i = 0; i <= 8; i++) { const b = cyl(0.05, 0.05, 3.1, gm, 8); b.position.set(0.2 + i * 0.38, 1.55, 0); GATE.add(b); } for (const y of [0.3, 1.6, 2.9]) { const b = box(3.3, 0.1, 0.08, gm); b.position.set(1.7, y, 0); GATE.add(b); }
  for (let x = -23.8; x < -11.2; x += 0.5) { const s = box(0.04, 0.5, 0.04, gm); s.position.set(x, 9.85, -0.3); s.rotation.z = (x * 7) % 2 > 1 ? 0.4 : -0.4; TOWN.add(s); } }
// Spielplatz vor der Kita: Zaun, Sand, Schaukeln, Rutsche, Bank
const SWINGS = [];
{ const fence = M("#ffffff", { roughness: 0.6 }); for (let x = 9.2; x <= 24.8; x += 0.45) { if (x > 16.2 && x < 17.8) continue; const p = box(0.1, 0.8, 0.06, fence); p.position.set(x, 0.4, -0.25); p.castShadow = true; TOWN.add(p); } const rail = box(15.8, 0.08, 0.06, fence); rail.position.set(17, 0.62, -0.25); TOWN.add(rail);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 7.5), M("#f1d9a0", { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(17, 0.015, -4.1); sand.receiveShadow = true; TOWN.add(sand);
  const pm = M("#e2343c", { roughness: 0.5 }); for (const x of [11.6, 16.4]) for (const z of [-5.0, -3.6]) { const p = cyl(0.08, 0.08, 2.7, pm, 10); p.position.set(x, 1.3, z); p.rotation.x = z < -4 ? 0.2 : -0.2; TOWN.add(p); }
  const top = cyl(0.09, 0.09, 4.9, pm, 10); top.rotation.z = Math.PI / 2; top.position.set(14, 2.6, -4.3); TOWN.add(top);
  for (const x of [13.0, 15.0]) { const g = new THREE.Group(); g.position.set(x, 2.6, -4.3); TOWN.add(g); for (const s of [-1, 1]) { const ch = box(0.03, 2.05, 0.03, M("#9aa0a6", { metalness: 0.8 })); ch.position.set(s * 0.28, -1.03, 0); g.add(ch); } const seat = box(0.7, 0.07, 0.3, M("#3d6bff"), 0.02); seat.position.y = -2.06; seat.castShadow = true; g.add(seat); SWINGS.push(g); }
  const sl = brick(1.2, 3.0, 1.2, "#3db8ff", 21, 1.5, -5.5); const ramp = box(0.9, 0.08, 3.6, M("#ffd23a", { roughness: 0.3 }), 0.03); ramp.position.set(21, 1.55, -3.2); ramp.rotation.x = -0.72; ramp.castShadow = true; TOWN.add(ramp); }
const BENCH = V(23.6, 0, -1.4);
{ const g = new THREE.Group(); g.position.copy(BENCH); g.rotation.y = Math.PI; const m = M("#7a4a2a"); const s = box(1.8, 0.08, 0.5, m, 0.02); s.position.y = 0.48; g.add(s); const b = box(1.8, 0.45, 0.06, m, 0.02); b.position.set(0, 0.78, -0.24); g.add(b); for (const x of [-0.8, 0.8]) { const l = box(0.08, 0.48, 0.45, M("#333")); l.position.set(x, 0.24, 0); g.add(l); } g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); }
// Gerüst am grünen Haus (Bauarbeiter)
{ const sm = M("#c7cbd0", { metalness: 0.6, roughness: 0.4 }); for (let x = 27; x <= 35; x += 2) for (const z of [0.4, 1.4]) { const p = cyl(0.05, 0.05, 7, sm, 8); p.position.set(x, 3.5, z); TOWN.add(p); } for (const y of [2.6, 5.2]) { const pl = box(8.4, 0.08, 1.2, M("#b98a4a"), 0.01); pl.position.set(31, y, 0.9); pl.castShadow = pl.receiveShadow = true; TOWN.add(pl); } }
// Laternen, Bäume
function lamp(x, z) { const p = cyl(0.07, 0.09, 4.2, M("#2c3038"), 8); p.position.set(x, 2.1, z); TOWN.add(p); const h = box(0.5, 0.25, 0.5, M("#2c3038"), 0.05); h.position.set(x, 4.3, z); TOWN.add(h); }
const leafM = M("#3fae4a", { roughness: 0.8 }), trunkM = M("#7a4f2a", { roughness: 0.9 });
function tree(x, z, s = 1, seed = 1, parent = TOWN) { const g = new THREE.Group(); g.position.set(x, 0, z); const r = mulberry32(seed); const t = box(0.4 * s, 2.6 * s, 0.4 * s, trunkM); t.position.y = 1.3 * s; g.add(t);
  for (let i = 0; i < 4; i++) { const k = (1.4 + r() * 0.8) * s; const l = box(k, k * 0.8, k, leafM, 0.08 * s); l.position.set((r() - 0.5) * 1.2 * s, 2.7 * s + r() * 1.0 * s, (r() - 0.5) * 1.2 * s); l.rotation.y = r(); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); parent.add(g); return g; }
for (const x of [-30, -9, 8.2, 25.5, 40]) lamp(x, 3.75); for (const x of [-36, -27, 7, 37]) lamp(x, 12.3);
// Crash-Laterne (Auto ohne Fahrer kracht rein): kippt um ihren Fuß
const CLAMP = new THREE.Group(); CLAMP.position.set(-6, 0, 12.3); TOWN.add(CLAMP);
{ const p = cyl(0.07, 0.09, 4.2, M("#2c3038"), 8); p.position.y = 2.1; CLAMP.add(p); const h = box(0.5, 0.25, 0.5, M("#2c3038"), 0.05); h.position.y = 4.3; CLAMP.add(h); const b = glow("#fff2c0", 1.2, 0.0); b.position.y = 4.15; CLAMP.add(b); CLAMP.userData.bulb = b; CLAMP.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
// Funken + Rauch beim Crash
const SPARKS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), NEON("#ffd35a", 2.2), 60); SPARKS.frustumCulled = false; TOWN.add(SPARKS);
const SMOKE = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#8a8a8a", roughness: 1, transparent: true, opacity: 0.75 }), 24); SMOKE.frustumCulled = false; TOWN.add(SMOKE);
function updateCrash(t, t0, p) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const u = t - t0; const r = mulberry32(42);
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, v = 2 + r() * 5, vy = 2 + r() * 5; const ok = u > 0 && u < 0.9; m4.compose(V(p.x + Math.cos(a) * v * u, p.y + vy * u - 6 * u * u, p.z + Math.sin(a) * v * u), q, V(1, 1, 1).multiplyScalar(ok ? 1 - u / 0.9 : 0)); SPARKS.setMatrixAt(i, m4); }
  for (let i = 0; i < 24; i++) { const a = r() * 6.283; const k = Math.max(0, u - r() * 0.4); const s = u > 0 ? Math.min(1, k * 1.5) * (0.4 + r() * 0.5) : 0; m4.compose(V(p.x + Math.cos(a) * 0.6 + k * 0.3, p.y + k * (0.6 + r()), p.z + Math.sin(a) * 0.6), q, V(s, s, s)); SMOKE.setMatrixAt(i, m4); }
  SPARKS.instanceMatrix.needsUpdate = true; SMOKE.instanceMatrix.needsUpdate = true; }
for (const [x, z] of [[-40, 3.6], [-28.5, 13], [-8.5, 13], [10, 13], [28, 13], [44, 3.6]]) tree(x, z, 0.9, x * 3 + z);
// Ferne Hügel, Wolken, Bausteine am Horizont
{ const r = mulberry32(55); const cols = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6", "#e67e22", "#1abc9c", "#ff6fa8"];
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 110 + r() * 200; const s = 8 + r() * 14; const b = brick(s, s * (0.6 + r() * 1.6), s, cols[i % cols.length], Math.cos(a) * d, 0, Math.sin(a) * d); b.position.y = b.geometry.parameters.height / 2; b.castShadow = false; }
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 });
  for (let i = 0; i < 24; i++) { const g = new THREE.Group(); const a = r() * 6.283, d = 90 + r() * 260; g.position.set(Math.cos(a) * d, 55 + r() * 60, Math.sin(a) * d); for (let k = 0; k < 6; k++) { const b = box(6 + r() * 10, 3 + r() * 3, 5 + r() * 8, cm, 1.2); b.position.set((r() - 0.5) * 16, (r() - 0.5) * 3, (r() - 0.5) * 8); g.add(b); } TOWN.add(g); } }
// ---------- Ära-Gruppen ----------
const ERA1 = new THREE.Group(), ERA10 = new THREE.Group(), ERA25 = new THREE.Group(), ERA300 = new THREE.Group(); TOWN.add(ERA1, ERA10, ERA25, ERA300);
const bagG = new RoundedBoxGeometry(1, 1, 1, 2, 0.32);
function pile(parent, cx, cz, n, rx, rz, hmax, seed) { const r = mulberry32(seed); const cols = ["#1d1f22", "#2a2d31", "#1f3a26", "#24405e", "#3a3a3a", "#d8d2c0"]; const im = new THREE.InstancedMesh(bagG, M("#ffffff", { roughness: 0.35, metalness: 0.1 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const u = r(), a = r() * 6.283; const d = Math.sqrt(u); const x = cx + Math.cos(a) * d * rx, z = cz + Math.sin(a) * d * rz; const s = 0.45 + r() * 0.35; const y = (1 - d) * hmax * (0.6 + r() * 0.5) + s * 0.4; e.set(r() * 0.6, r() * 3, r() * 0.6); q.setFromEuler(e); m4.compose(V(x, y, z), q, V(s, s * 0.9, s)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(cols[Math.floor(r() * cols.length)])); }
  im.castShadow = im.receiveShadow = true; parent.add(im); return im; }
const PILES = [[-8.4, 1.6, 90, 2.2, 1.6, 2.6], [-27, 2.0, 220, 3.6, 2.2, 4.2], [6.8, 3.0, 50, 1.4, 1.0, 1.4], [-3, 13.6, 120, 3.0, 1.8, 2.6], [18, 14, 90, 2.4, 1.6, 2.2], [32, 3.0, 70, 2.0, 1.2, 1.8], [-14, 3.2, 60, 1.6, 0.9, 1.5]];
for (const [x, z, n, rx, rz, h] of PILES) pile(ERA1, x, z, n, rx, rz, h, x * 13 + z);
const FLIES = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.035, 0.05), M("#111"), 80); FLIES.frustumCulled = false; TOWN.add(FLIES);
function updateFlies(t, on) { FLIES.visible = on; if (!on) return; const m4 = new THREE.Matrix4(); for (let i = 0; i < 80; i++) { const p = PILES[i % PILES.length]; const r = mulberry32(i * 31); const a = t * (2 + r() * 3) * (r() > 0.5 ? 1 : -1) + r() * 6.28, rr = 0.6 + r() * 1.6; m4.makeTranslation(p[0] + Math.cos(a) * rr, p[5] * 0.6 + 0.6 + Math.sin(t * 5 + i) * 0.4 + r() * 1.2, p[1] + Math.sin(a) * rr * 0.8); FLIES.setMatrixAt(i, m4); } FLIES.instanceMatrix.needsUpdate = true; }
// Spinnweben am JVA-Tor (Ära 1+)
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c) => { c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 0); const a = i / 8 * Math.PI / 2; c.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); c.stroke(); } for (let k = 1; k < 7; k++) { c.beginPath(); c.arc(0, 0, k * 36, 0, Math.PI / 2); c.stroke(); } }), transparent: true, side: THREE.DoubleSide })); w.position.set(-15.9, 2.5, 0.18); w.rotation.z = Math.PI; ERA1.add(w); ERA10.add(w.clone()); }
// Bewuchs: Gras-Büschel (Ära 10 wenig, 25 viel, 300 Dschungel), Ranken an Fassaden
const tuftG = new THREE.BoxGeometry(1, 1, 1);
function greenery(parent, n, seed, area, hgt = 0.25) { const r = mulberry32(seed); const im = new THREE.InstancedMesh(tuftG, M("#ffffff", { roughness: 0.9 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { let x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]); if (x > -5.5 && x < 5.5 && z > 0.2 && z < 5) { x += 12 * (x < 0 ? -1 : 1); } const s = 0.3 + r() * 0.7; q.setFromAxisAngle(V(0, 1, 0), r() * 3); m4.compose(V(x, hgt * s * 0.5, z), q, V(s, hgt * s * (1 + r()), s)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color().setHSL(0.27 + r() * 0.08, 0.55, 0.32 + r() * 0.15)); }
  im.receiveShadow = true; parent.add(im); return im; }
function vines(parent, n, seed, hk) { const r = mulberry32(seed); const im = new THREE.InstancedMesh(tuftG, M("#ffffff", { roughness: 0.85 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0;
  while (i < n) { const b = BLD[Math.floor(r() * BLD.length)]; const x = b.x0 + 0.3 + r() * (b.w - 0.6), y = Math.pow(r(), 1.6) * b.h * hk, s = 0.3 + r() * 0.55; m4.compose(V(x, y, b.fz + b.front * (0.08 + r() * 0.15)), q, V(s, s * (1 + r() * 2), s * 0.5)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color().setHSL(0.28 + r() * 0.07, 0.6, 0.25 + r() * 0.15)); i++; }
  im.castShadow = true; parent.add(im); return im; }
// Ära 25: blühende, saubere Stadt – Blumenkästen, Bäume, Wimpelketten, Solar-Dächer
{ const r = mulberry32(25); const box2 = M("#8a5a32", { roughness: 0.8 }); const fl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), M("#ffffff", { roughness: 0.6 }), 2400); const stem = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1, 0.035), M("#3a9a3a"), 2400); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0;
  const cols = ["#ff4d8d", "#ffd23a", "#ff7b54", "#b56bff", "#ffffff", "#ff3355", "#3db8ff"];
  const planter = (x, z, w) => { const b = box(w, 0.4, 0.55, box2, 0.04); b.position.set(x, 0.2, z); b.castShadow = b.receiveShadow = true; ERA25.add(b); for (let k = 0; k < w * 14 && n < 2400; k++) { const fx = x + (r() - 0.5) * (w - 0.15), fz = z + (r() - 0.5) * 0.4, h = 0.45 + r() * 0.3; m4.compose(V(fx, h, fz), q, V(1, 1, 1)); fl.setMatrixAt(n, m4); fl.setColorAt(n, new THREE.Color(cols[Math.floor(r() * cols.length)])); m4.compose(V(fx, h / 2 + 0.1, fz), q, V(1, h - 0.1, 1)); stem.setMatrixAt(n, m4); n++; } };
  for (let x = -44; x <= 44; x += 5.5) { if (x > -14 && x < 8) continue; planter(x, 3.55, 1.8); } for (let x = -40; x <= 44; x += 6) planter(x, 12.6, 1.8);
  for (const b of BLD) if (b !== CAFE && b !== KITA) for (let x = b.x0 + 1.2; x < b.x1 - 1; x += 3.4) planter(x, b.fz + b.front * 0.4, 1.6);
  for (let x = -5; x <= 5; x += 2.5) planter(x, 0.35, 1.6);
  fl.count = n; stem.count = n; ERA25.add(fl, stem);
  for (const [x, z] of [[-33, 13.2], [-20, 13.2], [-12, 13.2], [14, 13.2], [22, 13.2], [-30, 3.3], [-15, 3.4], [33, 3.3]]) { const t = tree(x, z, 0.95, x * 11 + z, ERA25); t.traverse((o) => { if (o.isMesh && o.material === leafM) o.material = M(r() > 0.5 ? "#ff9ccf" : "#4cc85a", { roughness: 0.8 }); }); }
  const flagG = new THREE.PlaneGeometry(0.36, 0.42); const fm = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.7 }));
  for (const x of [-30, -16, 16, 30]) for (let k = 0; k <= 18; k++) { const u = k / 18; const z = lerp(3.75, 12.3, u), y = 5.4 - Math.sin(u * Math.PI) * 0.8; const f = new THREE.Mesh(flagG, fm[k % fm.length]); f.position.set(x, y - 0.2, z); f.rotation.y = Math.PI / 2; f.rotation.z = Math.PI; ERA25.add(f); }
  const solar = M("#1a2a50", { roughness: 0.15, metalness: 0.6 }); for (const b of BLD) if (b !== JVA) for (let x = b.x0 + 1; x < b.x1 - 2; x += 2.6) { const p = box(2.2, 0.08, Math.min(3, b.d - 1), solar); p.position.set(x + 1.1, b.h + 0.75, (b.z0 + b.z1) / 2); p.rotation.x = 0.25; ERA25.add(p); } }

// Ära 25: friedliche Zukunftsstadt – Glastürme mit Neonringen, fliegende Autos, Drohnen, Schwebezug, Hologramm
{ const r = mulberry32(2525); const tc = ["#bfe6ff", "#ffd1ec", "#d9ccff", "#c8ffe8", "#fff1c2"];
  const glass = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.55, roughness: 0.08 });
  const tower = (x, z, w, h, col, ring) => { const g = new THREE.Group(); g.position.set(x, 0, z); const b = box(w, h, w, glass(col), Math.min(1.4, w * 0.2)); b.position.y = h / 2; g.add(b);
    for (let y = 8; y < h - 2; y += 9) { const rg = new THREE.Mesh(new THREE.TorusGeometry(w * 0.64, 0.2, 6, 32), NEON(ring, 1.6)); rg.rotation.x = Math.PI / 2; rg.position.y = y; g.add(rg); }
    const sp = cyl(0.12, 0.5, 8, M("#e8f4ff", { metalness: 0.8, roughness: 0.2 }), 8); sp.position.y = h + 4; g.add(sp); const tip = glow(ring, 5, 0.9); tip.position.y = h + 8.2; g.add(tip); ERA25.add(g); return g; };
  for (let k = 0; k < 18; k++) tower(-100 + k * 12 + (r() - 0.5) * 5, -45 - r() * 40, 7 + r() * 6, 40 + r() * 60, tc[k % 5], NEONC[k % NEONC.length]);
  for (let k = 0; k < 10; k++) tower(-90 + k * 20 + r() * 6, 45 + r() * 40, 7 + r() * 5, 35 + r() * 50, tc[(k + 2) % 5], NEONC[(k + 3) % NEONC.length]);
  // Brücken zwischen Türmen (Himmelsstege)
  for (let k = 0; k < 5; k++) { const b = box(14, 0.5, 2.2, glass("#e8f4ff"), 0.2); b.position.set(-60 + k * 30, 30 + k * 5, -50); ERA25.add(b); const e = box(14, 0.12, 0.12, NEON("#00e5ff", 1.4)); e.position.set(b.position.x, b.position.y + 0.3, -48.9); ERA25.add(e); } }
function makeFly(col) { const g = new THREE.Group(); const b = box(1.8, 0.6, 3.6, M(col, { metalness: 0.6, roughness: 0.25 }), 0.28); b.position.y = 0.3; g.add(b);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#aee4ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 })); dome.scale.set(1, 0.7, 1.5); dome.position.set(0, 0.58, -0.2); g.add(dome);
  for (const [x, z] of [[-0.98, 1.2], [0.98, 1.2], [-0.98, -1.2], [0.98, -1.2]]) { const ri = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.08, 6, 20), NEON("#00e5ff", 1.8)); ri.rotation.x = Math.PI / 2; ri.position.set(x, 0.05, z); g.add(ri); }
  const under = glow("#7af3ff", 3, 0.75); under.position.y = -0.35; g.add(under);
  for (const x of [-0.55, 0.55]) { const l = glow("#ffffff", 0.6, 0.9); l.position.set(x, 0.35, 1.84); g.add(l); const tl = glow("#ff3355", 0.5, 0.9); tl.position.set(x, 0.35, -1.84); g.add(tl); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ERA25.add(g); return g; }
const FLYCARS = ["#ff5fa2", "#ffffff", "#3ad6a0", "#7a5cff", "#ffd23a", "#3db8ff", "#ff7b54", "#e84393", "#f4f2ee", "#39ff88", "#ff8ad8", "#5fe3ff", "#ff5fa2", "#ffffff", "#3ad6a0", "#7a5cff", "#ffd23a", "#3db8ff", "#ff7b54", "#e84393", "#f4f2ee", "#39ff88", "#ff8ad8", "#5fe3ff"].map(makeFly);
const DRONES = []; for (let k = 0; k < 7; k++) { const g = new THREE.Group(); g.add(box(0.5, 0.15, 0.5, M("#f4f2ee", { metalness: 0.4 }), 0.05)); for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) { const pr = cyl(0.2, 0.2, 0.02, NEON("#00e5ff", 1.2), 12); pr.position.set(x, 0.1, z); g.add(pr); } const pk = box(0.3, 0.3, 0.3, M("#ff9ccf"), 0.03); pk.position.y = -0.3; g.add(pk); ERA25.add(g); DRONES.push(g); }
const TRAIN = new THREE.Group(); ERA25.add(TRAIN); for (let k = 0; k < 5; k++) { const c = box(7.6, 2.2, 2.6, M("#f4f2ee", { metalness: 0.5, roughness: 0.2 }), 1.0); c.position.x = k * 8; TRAIN.add(c); const w = box(7, 0.6, 2.66, new THREE.MeshStandardMaterial({ color: "#7fd8ff", roughness: 0.05, metalness: 0.4 })); w.position.set(k * 8, 0.35, 0); TRAIN.add(w); const s = box(7.6, 0.15, 2.7, NEON("#ff5fc8", 1.6)); s.position.set(k * 8, -0.8, 0); TRAIN.add(s); }
const HOLO = new THREE.Group(); HOLO.position.set(0, 13.5, -5); ERA25.add(HOLO);
{ const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), new THREE.MeshBasicMaterial({ color: "#ff8ad8", wireframe: true, transparent: true, opacity: 0.9 })); HOLO.add(s);
  const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 0), new THREE.MeshBasicMaterial({ color: "#ffb8ec", transparent: true, opacity: 0.45 })); HOLO.add(h);
  for (const a of [0, 1.1]) { const rg = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.07, 6, 48), NEON("#00e5ff", 1.6)); rg.rotation.set(Math.PI / 2 + a * 0.4, a, 0); HOLO.add(rg); }
  const gl = glow("#ff8ad8", 9, 0.6); HOLO.add(gl); }
function updateFuture(t) {
  const Y = [6.5, 9, 11.5, 14.5, 17.5, 21], Z = [6, 9.5, 7.5, 11, 5, 8];
  FLYCARS.forEach((g, k) => { const dir = k % 2 ? 1 : -1, sp = 9 + (k % 4) * 2.5, lane = k % 6; const x = ((k * 23 + dir * sp * t) % 130 + 130) % 130 - 65;
    const z = ([0, -16, -30, 20][Math.floor(k / 6)] + Z[lane]) + Math.sin(t * 0.7 + k) * 0.6; g.position.set(x, Y[lane] + Math.sin(t * 2 + k) * 0.25, z); g.rotation.set(0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t * 1.3 + k) * 0.06); });
  DRONES.forEach((g, k) => { const a = t * (0.35 + k * 0.05) + k * 0.9, R = 10 + k * 3; g.position.set(Math.cos(a) * R - 4 + k * 2, 8 + k * 0.9 + Math.sin(t * 2 + k) * 0.2, Math.sin(a) * R * 0.5 + 2); g.rotation.y = -a; });
  TRAIN.position.set(((t * 16) % 260) - 150, 26, -24); HOLO.rotation.y = t * 0.6; HOLO.children[1].rotation.x = t * 0.9; }
// ---------- Fahrzeuge ----------
function makeCar(col) { const g = new THREE.Group(); const body = box(1.9, 0.8, 4.2, M(col, { metalness: 0.5, roughness: 0.35 }), 0.2); body.position.y = 0.7; g.add(body);
  const cab = box(1.7, 0.7, 2.2, new THREE.MeshStandardMaterial({ color: "#9fc8e8", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.35 }), 0.18); cab.position.set(0, 1.42, -0.2); g.add(cab);
  for (const [x, z] of [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]]) { const w = cyl(0.36, 0.36, 0.3, M("#151515"), 16); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); }
  for (const x of [-0.6, 0.6]) { const l = glow("#fff2c0", 0.5, 0.8); l.position.set(x, 0.75, 2.12); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); g.userData.body = body; return g; }
const CAR1 = makeCar("#2e86c1"), CAR2 = makeCar("#e84393");
const BIKE = makeBike(TOWN, "#27ae60");
const DOG = makeDog(TOWN, "#c8873e");
const LEASH = box(0.03, 0.03, 1, M("#e2343c")); TOWN.add(LEASH);
// ---------- Puff-Wolken (Männer verschwinden) ----------
const PUFF_N = 18; const puffM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffe8f6", emissiveIntensity: 0.6 });
const PUFFS = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), puffM, PUFF_N * 16); PUFFS.frustumCulled = false; TOWN.add(PUFFS);
const POOFS = []; // {p: Vector3, t0}
function updatePuffs(t) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0;
  POOFS.forEach((pf, k) => { const r = mulberry32(k * 97 + 5); const u = t - pf.t0; for (let j = 0; j < PUFF_N; j++) { const a = r() * 6.283, b = r() * 1.2 - 0.3, v = 0.8 + r() * 1.6; let s = 0;
      if (u > 0 && u < 1.4) s = (0.25 + r() * 0.35) * pf.k * Math.sin(Math.min(1, u / 0.12) * Math.PI / 2) * (1 - smooth(0.5, 1.4, u)); const d = (1 - Math.exp(-u * 4)) * v * pf.k;
      m4.compose(V(pf.p.x + Math.cos(a) * Math.cos(b) * d, pf.p.y + Math.sin(b) * d + u * 0.6, pf.p.z + Math.sin(a) * Math.cos(b) * d), q, V(s, s, s).addScalar(1e-4)); PUFFS.setMatrixAt(i++, m4); } });
  for (; i < PUFFS.count; i++) { m4.makeScale(0, 0, 0); PUFFS.setMatrixAt(i, m4); } PUFFS.instanceMatrix.needsUpdate = true; }
const POOFGLOW = []; for (let i = 0; i < 16; i++) { const g = glow("#ffc8ef", 3, 0.0); TOWN.add(g); POOFGLOW.push(g); }
// ---------- Badezimmer (Spinne), unter der Welt bei y = -200 ----------
const BATH = new THREE.Group(); BATH.position.set(0, -200, 0); TOWN.add(BATH);
{ const tile = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#e8f6ff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a9cfe6"; c.lineWidth = 4; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, k * 32); c.lineTo(w, k * 32); c.stroke(); } }, [4, 2]);
  const wm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.3, side: THREE.BackSide }); const room = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 5), [wm, wm, M("#ffffff", { side: THREE.BackSide }), M("#c9e3f2", { side: THREE.BackSide, roughness: 0.4 }), wm, wm]); room.position.y = 1.5; room.receiveShadow = true; BATH.add(room);
  const tub = box(1.6, 0.6, 0.8, M("#ffffff", { roughness: 0.15 }), 0.12); tub.position.set(-1.6, 0.3, -2.05); BATH.add(tub); const wc = box(0.45, 0.45, 0.6, M("#ffffff", { roughness: 0.15 }), 0.1); wc.position.set(1.8, 0.23, -2.1); BATH.add(wc); const tank = box(0.5, 0.5, 0.2, M("#ffffff", { roughness: 0.15 }), 0.05); tank.position.set(1.8, 0.7, -2.4); BATH.add(tank);
  const mir = box(1.0, 0.8, 0.04, M("#cfe8ff", { roughness: 0.02, metalness: 0.9 }), 0.02); mir.position.set(0.2, 1.7, -2.48); BATH.add(mir); const sink = box(0.7, 0.18, 0.45, M("#ffffff", { roughness: 0.15 }), 0.05); sink.position.set(0.2, 0.9, -2.25); BATH.add(sink);
  const L = new THREE.PointLight("#fff6e8", 5, 12, 1.5); L.position.set(0, 2.7, 0); BATH.add(L); const lamp2 = sph(0.15, NEON("#fff6e8", 1.5)); lamp2.position.set(0, 2.9, 0); BATH.add(lamp2);
  BATH.traverse((o) => { if (o.isMesh) { o.castShadow = o !== room; o.receiveShadow = true; } }); }
const STOOL = new THREE.Group(); { const m = M("#ff7b54"); const s = box(0.6, 0.08, 0.6, m, 0.03); s.position.y = 0.55; STOOL.add(s); for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) { const l = box(0.06, 0.55, 0.06, m); l.position.set(a, 0.27, b); STOOL.add(l); } STOOL.position.set(0.9, 0, -0.8); BATH.add(STOOL); }
const SPIDER = new THREE.Group(); BATH.add(SPIDER);
{ const bm = M("#151217", { roughness: 0.6 }); const ab = box(0.55, 0.42, 0.65, bm, 0.15); ab.position.set(0, 0.42, -0.42); SPIDER.add(ab); const th = box(0.42, 0.3, 0.4, bm, 0.1); th.position.set(0, 0.36, 0.05); SPIDER.add(th);
  for (const s of [-1, 1]) for (const y of [0.42, 0.34]) { const e = box(0.08, 0.08, 0.03, NEON("#ff2a2a", 1.6), 0.02); e.position.set(s * (y > 0.4 ? 0.08 : 0.15), y, 0.26); SPIDER.add(e); }
  const fang = M("#2a2228"); for (const s of [-1, 1]) { const f = box(0.06, 0.14, 0.06, fang); f.position.set(s * 0.07, 0.2, 0.27); SPIDER.add(f); }
  SPIDER.userData.legs = []; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.position.set(s * 0.2, 0.38, 0.15 - k * 0.14); g.rotation.y = s * (0.5 - k * 0.35); const a = box(0.6, 0.05, 0.05, bm); a.position.set(s * 0.3, 0.12, 0); a.rotation.z = s * 0.45; g.add(a); const b = box(0.05, 0.05, 0.05, bm); const lw = new THREE.Group(); lw.position.set(s * 0.56, 0.24, 0); g.add(lw); const lo = box(0.05, 0.55, 0.05, bm); lo.position.set(s * 0.1, -0.22, 0); lo.rotation.z = -s * 0.35; lw.add(lo); SPIDER.add(g); SPIDER.userData.legs.push({ g, s, k }); }
  SPIDER.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
function updateSpider(t, t0) { const u = Math.max(0, t - t0); SPIDER.position.set(lerp(-1.4, 0.1, Math.min(1, u / 2.2)), 0, lerp(1.4, -0.2, Math.min(1, u / 2.2))); SPIDER.rotation.y = Math.atan2(1.5, -1.6);
  SPIDER.userData.legs.forEach(({ g, s, k }) => { g.rotation.x = Math.sin(t * 16 + k * 1.6 + (s > 0 ? 0 : Math.PI)) * 0.25; }); SPIDER.position.y = Math.abs(Math.sin(t * 16)) * 0.02; }
// ---------- Figuren ----------
const tagShadow = (c) => c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
// Die zwei Freundinnen (Signatur-Outfits)
const LOOKA = { seed: 11, skin: "#f2c9a0", hair: "#e8c26a", hairStyle: "long", top: "#ff5fa2", pants: "#f4f2ee", shoe: "#f4f2ee", print: "heart", printCol: "#ffffff", lines: false, scale: 0.6, cheeks: true, pearls: true };
const LOOKB = { seed: 22, skin: "#b07a55", hair: "#2a1a12", hairStyle: "long", cheeks: true, top: "#3ad6a0", pants: "#2e4a6a", shoe: "#ffffff", print: "star", printCol: "#ffffff", lines: false, scale: 0.6, chain: "#d8c070" };
const WA = makeBlock(LOOKA, TOWN), WB = makeBlock(LOOKB, TOWN);
const WA2 = makeBlock({ ...LOOKA, seed: 12, hair: "#dcdcdc", glasses: "#7a5a3a", top: "#c9739a", print: null, cheeks: false }, TOWN);
const WB2 = makeBlock({ ...LOOKB, seed: 23, hair: "#e8e8e8", glasses: true, top: "#5aa88a", print: null, scarf: "#8e44ad" }, TOWN);
// Männer (verschwinden)
const MEN = [];
function man(seed, extra) { const c = makeBlock(randomLook(seed, { hairStyle: ["short", "bald", "mohawk", "curls", "short"][seed % 5], scale: 0.62, lines: false, pearls: false, ...extra }), TOWN); MEN.push(c); return c; }
const WAITER = man(101, { top: "#f4f2ee", print: null, bowtie: "#111", pants: "#111114", hairStyle: "short", hair: "#1a1410", mustache: true });
const LAPTOP = man(102, { top: "#30336b", print: "txt:GG", hat: "cap", hatCol: "#111", headphones: "#ff2bd6" });
const JOGGER = man(103, { top: "#e67e22", print: "num:23", pants: "#111", headphones: undefined, backpack: undefined, coatLen: undefined });
const CYCLIST = man(104, { top: "#27ae60", print: "bolt", backpack: "#111" });
const DRIVER = man(105, { top: "#c0392b", print: null, beard: true });
const DOGMAN = man(106, { top: "#8e44ad", print: null, coatLen: 0.5, hat: undefined });
const WORKER = man(107, { top: "#ff8a00", print: "stripes", printCol: "#e8ff3a", pants: "#2e4a6a", hat: "cap", hatCol: "#f2c400" });
const WALKM = [man(108, {}), man(109, {}), man(110, {}), man(111, {})];
// Frauen, die bleiben (Passantinnen) + Fahrerin
const WALKW = [makeBlock(randomLook(201, { hairStyle: "long", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN), makeBlock(randomLook(202, { hairStyle: "pigtails", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN), makeBlock(randomLook(203, { hairStyle: "bun", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN)];
const DRIVER2 = makeBlock(randomLook(204, { hairStyle: "long", scale: 0.6, lines: false, beard: false, mustache: false }), TOWN);
const TRAY = new THREE.Group(); { const tr = cyl(0.3, 0.3, 0.03, M("#c0c4c8", { metalness: 0.8, roughness: 0.3 }), 20); TRAY.add(tr); for (const [x, z] of [[-0.12, 0.05], [0.13, -0.06]]) { const c = cupMesh(); c.position.set(x, 0.02, z); TRAY.add(c); } TOWN.add(TRAY); }
const LAPMESH = new THREE.Group(); { const b = box(0.5, 0.03, 0.35, M("#9aa0a6", { metalness: 0.8 })); LAPMESH.add(b); const s = box(0.5, 0.33, 0.02, M("#9aa0a6", { metalness: 0.8 })); s.position.set(0, 0.16, -0.17); s.rotation.x = -0.25; LAPMESH.add(s); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), NEON("#7ad0ff", 1.0)); sc.position.set(0, 0.16, -0.155); sc.rotation.x = -0.25; LAPMESH.add(sc); LAPMESH.position.set(3.7, 0.83, 2.1); LAPMESH.rotation.y = Math.PI; TOWN.add(LAPMESH); }
const HAMMER = new THREE.Group(); { const h = box(0.05, 0.4, 0.05, M("#7a4f2a")); h.position.y = -0.2; HAMMER.add(h); const hd = box(0.2, 0.1, 0.1, M("#555", { metalness: 0.8 })); hd.position.y = -0.4; HAMMER.add(hd); TOWN.add(HAMMER); }
// Motorhaube (Ära 10: Mia repariert), Schraubenschlüssel, Kinder (Kita voll)
const HOOD = box(1.8, 0.06, 1.4, M("#2e86c1", { metalness: 0.5, roughness: 0.35 }), 0.03); HOOD.geometry.translate(0, 0, 0.7); TOWN.add(HOOD); HOOD.visible = false;
const WRENCH = new THREE.Group(); { const h = box(0.06, 0.45, 0.03, M("#b8bcc4", { metalness: 0.9, roughness: 0.25 })); h.position.y = -0.22; WRENCH.add(h); const hd = box(0.16, 0.1, 0.03, M("#b8bcc4", { metalness: 0.9, roughness: 0.25 })); hd.position.y = -0.47; WRENCH.add(hd); TOWN.add(WRENCH); WRENCH.visible = false; }
const KIDS = [301, 302, 303, 304, 305, 306].map((sd, k) => makeBlock(randomLook(sd, { scale: 0.36, lines: false, beard: false, mustache: false, chain: undefined, coatLen: undefined, bag: undefined, hairStyle: ["pigtails", "short", "curls", "long", "bun", "afro"][k] }), TOWN));
for (const c of [...MEN, WA, WB, WA2, WB2, ...WALKW, DRIVER2, ...KIDS]) tagShadow(c);

// =====================================================================
// Zeitebenen + Figuren (alles reine Funktion von t)
// =====================================================================
const eraAt = (t) => (t < T.y1 ? 0 : t < T.y10 ? 1 : t < T.y25 ? 10 : 25);
let curEra = -1;
function setEra(e) {
  if (e === curEra) return; curEra = e;
  ERA1.visible = e === 1; ERA10.visible = e === 10; ERA25.visible = e === 25; ERA300.visible = false;
  RENT.visible = e === 1; GATE.rotation.y = e === 1 ? -1.9 : 0; NSIGN.visible = false; KSIGN.visible = true;
  AWN.userData.m.color.set("#ffffff"); CUPS.forEach((c) => (c.visible = true));
  BIKE.g.visible = e < 10; HOOD.visible = e === 10;
  hemi.intensity = e === 25 ? 0.9 : 0.8; TOWN.fog.color.set(e === 25 ? "#d8ecff" : "#cfe8ff");
}
function talkAmt(t, who) { const w = TALK.find((q) => q.who === who && t >= q.s && t < q.e); if (!w) return 0; return 0.15 + Math.abs(Math.sin(t * 15 + Math.sin(t * 7) * 2)) * 0.45; }
function hide(c) { c.root.visible = false; }
function show(c) { c.root.visible = true; resetPose(c); c.root.rotation.order = "YXZ"; c.root.scale.setScalar(c.sc); }
function sit(c, x, z, yaw, y = 0.07) { show(c); c.root.position.set(x, y, z); c.root.rotation.y = yaw; c.legs.forEach((l) => (l.rotation.x = -1.45)); }
function stand(c, x, z, yaw) { show(c); c.root.position.set(x, 0, z); c.root.rotation.y = yaw; }
function walk(c, x, z, yaw, t, sp = 1) { stand(c, x, z, yaw); walkPose(c, t * 6.5 * sp + c.o.seed, 0.9, 0.9); }
const tableArms = (c, t) => { c.arms[0].rotation.set(-1.15, 0, 0.15); c.arms[1].rotation.set(-1.15, 0, -0.15); };
const SEATA = V(TA.x - 0.95, 0, TA.z), SEATB = V(TA.x + 0.95, 0, TA.z);
const POOFT = (c, i) => T.poof + hash(i, 9) * 0.18;
// Fahrzeuge
const CRASH_U = T.crash - T.poof;
function carPose(t, e) {
  if (e >= 10) return { x: 2, z: 10.8, yaw: -Math.PI / 2, k: 0 };
  const u = Math.min(t - T.poof, 99); if (u < 0) return { x: 6 - 7 * u, z: 10, yaw: -Math.PI / 2, k: 0 };
  const uu = Math.min(u, CRASH_U), st = smooth(0.2, 1.3, uu); let x = 6 - 7.5 * uu, z = 10 + 1.6 * st, yaw = -Math.PI / 2 + 0.35 * st;
  if (u > CRASH_U) { const b = 1 - Math.exp(-(u - CRASH_U) * 7); x += 0.35 * b; yaw += 0.18 * b; }
  return { x, z, yaw, k: u > CRASH_U ? 1 : 0 };
}
const bikeX = (t) => { const u = t - T.poof; return u < 0 ? -6 + 4.5 * u : -6 + 4.5 * Math.min(u, 1.1) - 2.0 * Math.min(u, 1.1) ** 2; };
function women(t, e) {
  for (const c of [WA, WB, WA2, WB2]) hide(c);
  if (t >= T.y1 && t < T.y25) {
    // Ära 1/10: Einzelszenen
    if (t >= T.spinne && t < T.muell) { const p = V(0.9, -200 + 0.59, -0.8); stand(WA, p.x, p.z, -0.81); WA.root.position.y = p.y; WA.expr = "fear"; WA.arms[0].rotation.set(-2.7 + Math.sin(t * 18) * 0.15, 0, 0.5); WA.arms[1].rotation.set(-2.7 - Math.sin(t * 18) * 0.15, 0, -0.5); WA.legs[0].rotation.x = Math.max(0, Math.sin(t * 9)) * -0.5; WA.root.position.y += Math.abs(Math.sin(t * 9)) * 0.05; WA.neck.rotation.x = 0.35; WA.talk = talkAmt(t, "A"); }
    if (t >= T.muell && t < T.knast) { const x = -4.9 - (t - T.muell) * 0.35; walk(WB, x, 3.3, -Math.PI / 2, t, 0.5); WB.expr = "squint"; WB.arms[1].rotation.set(-2.35, 0, -0.7); WB.neck.rotation.x = 0.1; WB.talk = talkAmt(t, "B"); WB.neck.rotation.y = Math.sin(t * 1.4) * 0.2 - 0.25; }
    if (t >= T.knast && t < T.y10) { stand(WA, -16.0, 1.7, 0.15); WA.expr = t > T.sorry - 0.1 ? "laugh" : "smug"; WA.arms[0].rotation.set(-1.25, 0.0, 1.05); WA.arms[1].rotation.set(-1.25, 0.0, -1.05); WA.neck.rotation.z = 0.12; WA.talk = talkAmt(t, "A"); WA.root.rotation.y = 0.15 + Math.sin(t * 1.2) * 0.05; }
    if (t >= T.y10 && t < T.kita) { stand(WB, -1.05, 10.15, Math.PI / 2 - 0.25); WB.expr = t > T.slay - 0.1 ? "smug" : "smile"; WB.talk = talkAmt(t, "B");
      if (t < T.slay - 0.2) { WB.arms[1].rotation.set(-1.3 + Math.sin(t * 14) * 0.25, 0, -0.2); WB.arms[0].rotation.set(-1.0, 0, 0.2); WB.root.rotation.x = 0.12; WB.neck.rotation.x = 0.25; }
      else { const u = smooth(T.slay - 0.2, T.slay + 0.15, t); WB.arms[1].rotation.set(lerp(-1.3, -2.9, u), 0, -0.25); WB.arms[0].rotation.set(lerp(-1.0, 0.1, u), 0, lerp(0.2, 0.9, u)); WB.neck.rotation.y = -0.6 * u; }
      WB.root.updateMatrixWorld(true); WRENCH.position.copy(WB.arms[1].localToWorld(V(0, -1.05, 0.05))); WRENCH.quaternion.copy(WB.arms[1].getWorldQuaternion(new THREE.Quaternion())); }
    if (t >= T.kita && t < T.y25) { stand(WA, 19.6, -0.9, lerp(Math.PI * 0.9, 0.1, smooth(T.tuff - 0.7, T.tuff - 0.2, t))); WA.expr = "smile"; WA.talk = talkAmt(t, "A"); if (t > T.tuff - 0.2) { WA.expr = "laugh"; const u = smooth(T.tuff - 0.2, T.tuff + 0.1, t); WA.arms[0].rotation.set(lerp(0, -2.8, u), 0, 0.3); WA.arms[1].rotation.set(lerp(0, -2.8, u), 0, -0.3); } }
  } else if (e === 25) {
    sit(WA2, SEATA.x, SEATA.z, Math.PI / 2); sit(WB2, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(WA2, t); tableArms(WB2, t);
    for (const c of [WA2, WB2]) { c.neck.rotation.x = 0.1; c.root.rotation.x = 0.04; c.expr = "smile"; }
    WA2.talk = talkAmt(t, "A2"); WB2.talk = talkAmt(t, "B2");
    if (t > T.besser) { WB2.neck.rotation.y = Math.sin(t * 1.1) * 0.12; WB2.arms[1].rotation.set(-1.6 - Math.abs(Math.sin(t * 2.4)) * 0.4, 0, -0.3); }
    if (t > T.vermiss && t < T.schuld) { WA2.expr = "sad"; WA2.neck.rotation.x = 0.25; }
    if (t > T.wasdenn && t < T.schuld) { WB2.expr = "squint"; WB2.neck.rotation.z = 0.18; }
    const L = TALK[TALK.length - 1].e;
    if (t > T.schuld) { WA2.expr = t > L - 0.9 ? "laugh" : "smug"; WA2.neck.rotation.x = -0.05; }
    if (t > L - 0.9) { for (const c of [WA2, WB2]) { c.expr = "laugh"; c.neck.rotation.x = -0.2 + Math.sin(t * 14) * 0.05; c.arms[0].rotation.x = -1.6; } WB2.root.rotation.x = -0.08; }
  } else {
    // Café heute (bis 1 Jahr später)
    sit(WA, SEATA.x, SEATA.z, Math.PI / 2); sit(WB, SEATB.x, SEATB.z, -Math.PI / 2); tableArms(WA, t); tableArms(WB, t);
    WA.talk = talkAmt(t, "A"); WB.talk = talkAmt(t, "B"); WA.expr = "smile"; WB.expr = "smile";
    if (t > T.cafe && t < T.zock) { WA.neck.rotation.y = Math.sin(t * 1.3) * 0.12; WA.arms[1].rotation.set(-1.4 - Math.abs(Math.sin(t * 2.6)) * 0.5, 0, -0.3); }
    if (t > T.zock && t < T.wunsch) { WB.expr = "laugh"; WB.arms[0].rotation.set(-1.6 - Math.abs(Math.sin(t * 2.2)) * 0.4, 0, 0.4); if (t > T.zock + 1.6) WA.expr = "laugh"; }
    if (t > T.wunsch && t < T.poof) { WA.expr = "smug"; WA.root.rotation.x = 0.1 * smooth(T.wunsch, T.wunsch + 0.6, t); WA.neck.rotation.x = -0.05; WB.expr = "smile"; }
    if (t > T.poof) { WA.expr = WB.expr = "shock"; const k = smooth(T.poof + 2.4, T.wo + 0.4, t);
      stand(WB, lerp(SEATB.x, SEATB.x + 0.35, k), lerp(SEATB.z, SEATB.z + 0.8, k), lerp(-Math.PI / 2, -Math.PI * 0.15, k)); WB.expr = "shock"; WB.legs.forEach((l) => (l.rotation.x = lerp(-1.45, 0, k))); WB.root.position.y = lerp(0.07, 0, k); WB.arms[0].rotation.set(-2.0, 0, 0.6); WB.arms[1].rotation.set(-2.0, 0, -0.6); WB.talk = talkAmt(t, "B");
      WB.neck.rotation.y = Math.sin(t * 3) * 0.5; WA.neck.rotation.y = Math.sin(t * 2.3 + 1) * 0.6; WA.arms[0].rotation.set(-2.2, 0, 0.4); WA.arms[1].rotation.set(-2.2, 0, -0.4); }
  }
  for (const c of [WA, WB, WA2, WB2]) if (c.root.visible) faceUpdate(c, t);
}
function menAt(t, e) {
  const alive = (c, i) => e === 0 && t < POOFT(c, i);
  MEN.forEach((c, i) => hide(c)); POOFS.length = 0;
  const reg = (c, i) => { const p = c.root.getWorldPosition(V(0, 0, 0)); POOFS.push({ p: p.add(V(0, 1.0, 0)), t0: POOFT(c, i), k: 1 }); };
  // Kellner
  { const c = WAITER, i = MEN.indexOf(c); const x = t < 6 ? -5 + t : 1; if (t < 6) walk(c, x, 0.95, Math.PI / 2, t, 0.8); else { stand(c, 1.2, 0.95, Math.PI * 0.35); c.neck.rotation.y = Math.sin(t) * 0.2; }
    c.arms[0].rotation.set(-1.55, 0, 0.1); c.expr = "smile"; c.root.updateMatrixWorld(true); const hp = c.arms[0].localToWorld(V(0, -1.05, 0.3));
    if (alive(c, i)) { TRAY.position.copy(hp); TRAY.rotation.set(0, 0, 0); } else { const u = t - POOFT(c, i); const y = Math.max(0.02, hp.y - 4.9 * u * u); TRAY.position.set(hp.x + u * 0.3, y, hp.z); TRAY.rotation.set(Math.min(1.2, u * 3), 0, Math.min(0.6, u * 2)); }
    TRAY.visible = e === 0; if (!alive(c, i)) hide(c); faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Laptop-Typ (Manspreading + Zocken)
  { const c = LAPTOP, i = MEN.indexOf(c); sit(c, 3.7, 1.08, 0); c.legs[0].rotation.z = -0.5; c.legs[1].rotation.z = 0.5; c.arms[0].rotation.set(-1.25 + Math.sin(t * 22) * 0.08, 0, 0.2); c.arms[1].rotation.set(-1.25 + Math.cos(t * 25) * 0.08, 0, -0.2);
    c.expr = t > T.zock - 0.4 && t < T.wunsch ? "shock" : "squint"; c.talk = t > T.zock - 0.4 && t < T.wunsch ? 0.4 + Math.abs(Math.sin(t * 13)) * 0.4 : 0; c.root.position.y += t > T.zock && t < T.wunsch ? Math.abs(Math.sin(t * 9)) * 0.03 : 0; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Jogger, Passanten
  [[JOGGER, 25, -3.2, 12.7, 2.4], [WALKM[0], -20, 1.3, 15.1, 1], [WALKM[1], 12, -1.1, 13.5, 1], [WALKM[2], 30, -1.1, 3.1, 1], [WALKM[3], 30, -1.4, 15.7, 1]].forEach(([c, x0, v, z, sp]) => { const i = MEN.indexOf(c); walk(c, x0 + v * t, z, v > 0 ? Math.PI / 2 : -Math.PI / 2, t, sp); c.expr = "neutral"; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); });
  // Radfahrer
  { const c = CYCLIST, i = MEN.indexOf(c); const x = bikeX(t); const u = t - POOFT(c, i); BIKE.g.position.set(x, 0, 5.2); BIKE.g.rotation.set(0, Math.PI / 2, 0); BIKE.g.rotation.order = "YXZ"; BIKE.wheels.forEach((w) => (w.rotation.x = 0));
    if (u > 0.3) BIKE.g.rotation.z = -Math.min(1.45, (u - 0.3) ** 2 * 4); if (e >= 1) { BIKE.g.position.set(bikeX(99), 0, 5.2); BIKE.g.rotation.z = -1.45; }
    sit(c, x, 5.2, Math.PI / 2, 0.36); c.legs[0].rotation.x = -0.9 + Math.sin(t * 9) * 0.4; c.legs[1].rotation.x = -0.9 - Math.sin(t * 9) * 0.4; c.arms.forEach((a) => a.rotation.set(-1.2, 0, 0)); c.root.position.x -= 0.1; c.expr = "smile"; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Autos
  { const c = DRIVER, i = MEN.indexOf(c); const cp = carPose(t, e); CAR1.position.set(cp.x, 0, cp.z); CAR1.rotation.y = cp.yaw; CAR1.position.y = cp.k && t - T.crash < 0.3 ? Math.sin((t - T.crash) * 30) * 0.04 : 0; CAR1.updateMatrixWorld(true);
    sit(c, 0, 0, 0); c.root.position.copy(CAR1.localToWorld(V(-0.42, 0.18, -0.1))); c.root.rotation.y = cp.yaw; c.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c);
    CLAMP.rotation.z = e === 0 || e === 1 ? 0.5 * ease.out(smooth(T.crash, T.crash + 0.4, t)) : 0; CLAMP.userData.bulb.material.opacity = t > T.crash && t < T.crash + 0.8 && Math.sin(t * 50) > 0 ? 0.9 : 0;
    updateCrash(e === 0 ? t : 0, T.crash, V(-5.9, 0.9, 12.2)); SMOKE.visible = e === 0;
    if (e === 10) { HOOD.position.copy(CAR1.localToWorld(V(0, 1.12, 0.85))); HOOD.rotation.order = "YXZ"; HOOD.rotation.set(-1.05, cp.yaw, 0); } }
  { const x = -50 + 8 * t; CAR2.position.set(x, 0, 6); CAR2.rotation.y = Math.PI / 2; CAR2.visible = e === 0; CAR2.updateMatrixWorld(true); const c = DRIVER2; sit(c, 0, 0, 0); c.root.position.copy(CAR2.localToWorld(V(-0.42, 0.18, -0.1))); c.root.rotation.y = Math.PI / 2; c.arms.forEach((a) => a.rotation.set(-1.3, 0, 0)); c.root.visible = e === 0; faceUpdate(c, t); }
  // Hundebesitzer + Hund
  { const c = DOGMAN, i = MEN.indexOf(c); const tp = POOFT(c, i); const tx = Math.min(t, tp); const x = -16 + 0.5 * tx; walk(c, x, 3.0, Math.PI / 2, tx, 0.6); if (!alive(c, i)) hide(c); c.root.updateMatrixWorld(true);
    const hp = c.arms[1].localToWorld(V(0, -1.05, 0)); c.arms[1].rotation.x = -0.4; const dogP = V(x + 1.4, 0, 3.0);
    DOG.g.visible = e === 0; DOG.g.position.copy(dogP); DOG.g.rotation.y = Math.PI / 2; DOG.legs.forEach((l, k) => (l.rotation.x = t < tp ? Math.sin(t * 12 + k * 1.6) * 0.5 : 0)); DOG.tail.rotation.y = Math.sin(t * (t < tp ? 10 : 20)) * 0.6;
    if (t > tp) { DOG.g.rotation.y = Math.PI / 2 + Math.sin((t - tp) * 3) * 0.9; DOG.legs[2].rotation.x = DOG.legs[3].rotation.x = -0.9; DOG.g.position.y = -0.08; }
    const a = t < tp ? hp : V(dogP.x - 0.9, 0.02, 3.0); const b = V(dogP.x, 0.45, dogP.z + 0.0).add(V(0.2, 0, 0)); LEASH.visible = e === 0; LEASH.position.copy(a).add(b).multiplyScalar(0.5); LEASH.scale.z = a.distanceTo(b); LEASH.lookAt(b);
    faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Bauarbeiter auf dem Gerüst
  { const c = WORKER, i = MEN.indexOf(c); stand(c, 30, 0.75, Math.PI); c.root.position.y = 2.64; c.arms[1].rotation.set(-1.6 - Math.max(0, Math.sin(t * 7)) * 0.9, 0, -0.1); c.root.updateMatrixWorld(true);
    const hp = c.arms[1].localToWorld(V(0, -1.05, 0)); if (alive(c, i)) { HAMMER.position.copy(hp); HAMMER.rotation.set(c.arms[1].rotation.x, Math.PI, 0); } else { const u = t - POOFT(c, i); HAMMER.position.set(hp.x, Math.max(0.05, hp.y - 4.9 * u * u), hp.z + u * 0.4); HAMMER.rotation.set(u * 9, 0, 0.5); }
    HAMMER.visible = e === 0; faceUpdate(c, t); reg(c, i); if (!alive(c, i)) hide(c); }
  // Passantinnen gehen einfach weiter
  [[WALKW[0], -8, 0.8, 3.3], [WALKW[1], -25, 1.1, 14.3]].forEach(([c, x0, v, z]) => { walk(c, x0 + v * t, z, Math.PI / 2, t, 1); c.root.visible = e === 0; c.expr = t > T.poof ? "shock" : "smile"; if (t > T.poof) c.neck.rotation.y = Math.sin(t * 2) * 0.6; faceUpdate(c, t); });
  hide(WALKW[2]);
  // Ära 25: Leute flanieren durch die schöne Stadt
  if (e === 25) [[WALKW[0], -14, 0.9, 13.4], [WALKW[1], 20, -0.8, 14.6], [WALKW[2], -30, 0.7, 3.0]].forEach(([c, x0, v, z]) => { walk(c, x0 + v * (t - T.y25), z, v > 0 ? Math.PI / 2 : -Math.PI / 2, t, 0.8); c.expr = "smile"; faceUpdate(c, t); });
  // Kinder: Ära 10 auf dem Spielplatz, Ära 25 laufen mit
  KIDS.forEach(hide);
  if (e === 10) { const sw = (k) => { const g = SWINGS[k], a = g.rotation.x; return V(g.position.x, 2.6 - 2.06 * Math.cos(a), -4.3 - 2.06 * Math.sin(a)); };
    [0, 1].forEach((k) => { const c = KIDS[k], p = sw(k); sit(c, p.x, p.z, 0, p.y + 0.13 - 0.36); c.arms.forEach((a) => a.rotation.set(-2.6, 0, 0)); c.expr = "laugh"; c.root.rotation.x = -SWINGS[k].rotation.x; faceUpdate(c, t); });
    { const c = KIDS[2], u = (t * 0.45) % 1; const p = V(21, lerp(2.74, 0.36, u), lerp(-4.55, -1.85, u)); sit(c, p.x, p.z, 0, p.y - 0.3); c.root.rotation.x = 0.7; c.arms.forEach((a) => a.rotation.set(-2.8, 0, 0)); c.expr = "laugh"; faceUpdate(c, t); }
    [3, 4, 5].forEach((k) => { const c = KIDS[k], a = t * 1.6 + k * 2.1; walk(c, 17.8 + Math.cos(a) * 1.5, -3.5 + Math.sin(a) * 1.3, Math.atan2(-Math.sin(a), Math.cos(a)), t * 1.6, 1.4); c.expr = "laugh"; faceUpdate(c, t); }); }
  if (e === 25) [3, 4, 5].forEach((k, j) => { const c = KIDS[k]; walk(c, -13 + j * 0.9 + 0.9 * (t - T.y25), 12.8 + (j % 2) * 0.5, Math.PI / 2, t * 1.4, 1.2); c.expr = "smile"; faceUpdate(c, t); });
  updatePuffs(t);
  POOFGLOW.forEach((g, k) => { const pf = POOFS[k]; if (!pf) { g.visible = false; return; } const u = t - pf.t0; g.visible = u > 0 && u < 0.5; g.position.copy(pf.p); g.material.opacity = 0.9 * (1 - u / 0.5); g.scale.setScalar(1.5 + u * 6); });
}
// =====================================================================
// Kamera
// =====================================================================
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
const head = (c) => { c.root.updateMatrixWorld(true); return c.neck.localToWorld(V(0, 0.44, 0)); };
const S = []; const shot = (s, e, f, sunP = [0, 2, 24]) => S.push({ s, e, f, sunP });
const C = (x, y, z) => V(x, y, z).add(TA).sub(V(0, 0, 0));
// 1) Drohne über der Stadt, runter zum Café
shot(0, 1.6, (lt, t, d) => camSpline(lt, d, [V(44, 22, 8), V(22, 11, 8.5), V(9, 4.2, 8)], [V(0, 0, 4), V(0, 1, 2)], ease.io, 55, 50), [4, 4, 40]);
// 2) Straße auf Augenhöhe: Kellner, Radfahrer, Autos
shot(1.6, T.cafe, (lt, t, d) => camSpline(lt, d, [V(10, 1.9, 7.4), V(6.8, 1.7, 6.4)], [V(-1, 1.0, 1.5), V(0, 1.0, 2.0)], ease.sine, 52, 48));
// 3) Zwei-Shot am Tisch (von der Straße)
shot(T.cafe, 5.6, (lt, t, d) => { camSpline(lt, d, [C(0.2, 1.75, 4.4), C(0.1, 1.55, 3.5)], [C(0, 1.05, 0)], ease.sine, 46, 44); hand(t, 0.01); });
// 4) Über die Schulter von A auf B
shot(5.6, T.zock, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [C(-1.95, 1.6, 1.35), C(-1.75, 1.55, 1.2)], [h.clone().add(V(0, -0.08, 0))], ease.sine, 42, 40); });
// 5) Insert: Typ am Nachbartisch zockt + Manspreading
shot(T.zock, 9.9, (lt, t, d) => { camSpline(lt, d, [V(5.0, 1.25, 3.6), V(4.6, 1.15, 3.1)], [V(3.7, 0.85, 1.1)], ease.sine, 50, 46); hand(t, 0.015); }, [3.7, 1, 18]);
// 6) Über die Schulter von B auf A (lacht)
shot(9.9, T.wunsch, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [C(1.95, 1.6, 1.35), C(1.75, 1.55, 1.2)], [h.clone().add(V(0, -0.08, 0))], ease.sine, 42, 40); });
// 7) Nahaufnahme A: „Ich wünschte, die wären einfach weg.“
shot(T.wunsch, T.count, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(1.55, 0.12, 0.35)), h.clone().add(V(1.0, 0.05, 0.18))], [h.clone().add(V(0, -0.03, 0))], ease.io, 40, 36); });
// 8–10) Countdown: 3 – Straße mit allen Männern, 2 – Kellner, 1 – Auto + Radfahrer
shot(T.count, T.count + 0.75, (lt, t, d) => camSpline(lt, d, [V(-7, 5.2, 12.5), V(-6.2, 4.8, 11.5)], [V(2, 0.8, 3)], ease.sine, 52, 50), [0, 5, 30]);
shot(T.count + 0.75, T.count + 1.5, (lt, t, d) => { const h = head(WAITER); camSpline(lt, d, [h.clone().add(V(1.2, 0.1, 1.5)), h.clone().add(V(0.9, 0.05, 1.1))], [h.clone().add(V(0, -0.25, 0))], ease.sine, 44, 42); });
shot(T.count + 1.5, T.poof, (lt, t, d) => { camSpline(lt, d, [V(-3, 0.9, 12.7), V(-2.6, 1.0, 12.6)], [V(CAR1.position.x, 1.1, 10)], ease.sine, 48, 46); camera.lookAt(CAR1.position.x - 1, 1.1, 10); }, [2, 8, 24]);
// 11) PUFF – alle Männer weg (weite Einstellung, Ruckeln)
const P = T.poof;
shot(P, P + 0.78, (lt, t, d) => { camSpline(lt, d, [V(-9.5, 3.0, 10.5), V(-9.2, 2.9, 10.2)], [V(1.5, 0.9, 3.5)], ease.out, 54, 52); if (lt < 0.6) shakeCam(t, 0.05 * (1 - lt / 0.6)); }, [-2, 5, 26]);
// 12) Chaos: Auto ohne Fahrer kracht gegen die Laterne
shot(P + 0.78, P + 1.85, (lt, t, d) => { camSpline(lt, d, [V(-12.2, 1.3, 8.4), V(-11.8, 1.25, 8.6)], [V(-5.4, 1.0, 11.6)], ease.sine, 50, 48); if (t > T.crash) shakeCam(t, 0.08 * Math.exp(-(t - T.crash) * 4)); }, [-6, 10, 18]);
// 13) Fahrrad liegt, Hund steht allein da
shot(P + 1.85, P + 2.4, (lt, t, d) => camSpline(lt, d, [V(-1.8, 0.6, 6.8), V(-2.0, 0.55, 6.5)], [V(-5.6, 0.4, 3.9)], ease.sine, 52, 50), [-5, 4, 14]);
// 14) Tablett liegt zerschellt am Boden
shot(P + 2.4, T.wo, (lt, t, d) => { const q = TRAY.position.clone(); q.y = 0.05; camSpline(lt, d, [q.clone().add(V(1.3, 0.75, 1.5)), q.clone().add(V(1.0, 0.6, 1.2))], [q], ease.sine, 46, 44); }, [1, 1, 10]);
// 15) Schock der Freundinnen
shot(T.wo, T.y1, (lt, t, d) => camSpline(lt, d, [C(0.6, 1.9, 4.9), C(0.4, 1.85, 5.7)], [C(0.3, 1.15, 0.4)], ease.out, 50, 52));
// 16) 1 JAHR SPÄTER – Drohne über Müll + Crash-Auto
shot(T.y1, T.spinne, (lt, t, d) => camSpline(lt, d, [V(-24, 15, 18), V(-17, 9, 12)], [V(-14, 0.5, 2), V(-10, 1, 5)], ease.out, 54, 50), [-14, 3, 36]);
// 17) Bad: Spinne, A auf dem Hocker
shot(T.spinne, T.spinne + 1.0, (lt, t, d) => camSpline(lt, d, [V(2.1, -198.0, 0.6), V(2.0, -198.1, 0.45)], [V(-0.6, -199.7, 0.9), V(-0.1, -199.6, 0.3)], ease.sine, 60, 56), [0, 0, 6]);
shot(T.spinne + 1.0, T.muell, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(-0.7, -0.55, 1.2)), h.clone().add(V(-0.5, -0.45, 0.95))], [h.clone()], ease.sine, 50, 46); shakeCam(t, 0.008); }, [0, 0, 6]);
// 18) Müllberge
const MM = (T.muell + T.knast) / 2, KK = (T.knast + T.y10) / 2;
shot(T.muell, MM, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [V(h.x - 2.4, 1.6, 5.6), V(h.x - 2.0, 1.5, 5.2)], [h.clone().add(V(-0.6, -0.35, -0.3))], ease.sine, 48, 46); }, [-7, 2, 20]);
shot(MM, T.knast, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [V(-11.6, 1.1, 5.8), V(-11.2, 1.15, 5.5)], [h.clone().add(V(0, -0.25, 0))], ease.sine, 46, 44); }, [-8, 2, 20]);
// 19) JVA
shot(T.knast, KK, (lt, t, d) => camSpline(lt, d, [V(-14.6, 0.9, 9.2), V(-15.0, 1.0, 8.4)], [V(-17.5, 2.8, 0.6)], ease.sine, 56, 54), [-17, 2, 22]);
shot(KK, T.y10, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(0.6, 0.15, 1.9)), h.clone().add(V(0.45, 0.1, 1.55))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 42, 40); }, [-16, 2, 14]);
// 20) 10 JAHRE SPÄTER – Drohne zur Werkstatt-Szene
shot(T.y10, T.auto, (lt, t, d) => camSpline(lt, d, [V(10, 11, 22), V(5, 6, 17)], [V(1, 0.5, 10), V(0, 1, 10.5)], ease.out, 54, 50), [1, 10, 26]);
// 21) Mia repariert das Auto
const SL = T.slay - 0.25;
shot(T.auto, SL, (lt, t, d) => camSpline(lt, d, [V(-4.2, 1.5, 14.6), V(-3.7, 1.4, 14.0)], [V(0.2, 0.9, 10.6)], ease.sine, 48, 46), [0, 10, 16]);
shot(SL, T.kita, (lt, t, d) => { const h = head(WB); camSpline(lt, d, [h.clone().add(V(1.5, -0.2, 2.6)), h.clone().add(V(1.2, -0.15, 2.2))], [h.clone().add(V(0, 0.1, 0))], ease.out, 50, 48); }, [0, 10, 12]);
// 22) Kita voller als je zuvor
const TF = T.tuff - 0.45;
shot(T.kita, TF, (lt, t, d) => camSpline(lt, d, [V(15.6, 2.3, 5.8), V(16.2, 2.0, 4.2)], [V(17, 0.9, -3.0)], ease.sine, 54, 50), [17, -3, 16]);
shot(TF, T.y25, (lt, t, d) => { const h = head(WA); camSpline(lt, d, [h.clone().add(V(-0.3, 0.15, 2.1)), h.clone().add(V(-0.2, 0.1, 1.7))], [h.clone().add(V(0, -0.1, 0))], ease.sine, 46, 44); }, [19, -2, 12]);
// 23) 25 JAHRE SPÄTER – friedliche Zukunftsstadt mit fliegenden Autos
const FU = T.y25 + (T.alt - T.y25) * 0.5;
shot(T.y25, FU, (lt, t, d) => camSpline(lt, d, [V(-34, 16, 9), V(-14, 10, 8.5)], [V(10, 12, 0), V(14, 7, -4)], ease.out, 58, 56), [-6, 8, 40]);
shot(FU, T.alt, (lt, t, d) => camSpline(lt, d, [V(-3.5, 0.9, 13.4), V(-2.5, 1.1, 13.2)], [V(1, 9, 3), V(2, 8, 0)], ease.sine, 62, 60), [-4, 4, 30]);
// 24) Die beiden – alt – im Café, glücklich
shot(T.alt, T.besser, (lt, t, d) => camSpline(lt, d, [C(0.2, 2.0, 5.0), C(0.1, 1.85, 4.3)], [C(0, 1.35, 0)], ease.sine, 46, 44));
const BW = T.besser + 1.7;
shot(T.besser, BW, (lt, t, d) => camSpline(lt, d, [V(4.5, 0.7, 10.5), V(3.6, 0.8, 9.6)], [V(0, 6.5, -3), V(0, 5.5, -3)], ease.sine, 64, 62), [0, 6, 30]);
shot(BW, T.vermiss, (lt, t, d) => { const h = head(WB2); camSpline(lt, d, [C(-1.7, 1.95, 2.3), C(-1.5, 1.85, 2.0)], [h.clone().add(V(0, -0.1, 0))], ease.sine, 42, 40); });
shot(T.vermiss, T.wasdenn, (lt, t, d) => { const h = head(WA2); camSpline(lt, d, [C(1.7, 1.95, 2.3), C(1.5, 1.85, 2.0)], [h.clone().add(V(0, -0.1, 0))], ease.io, 42, 38); });
shot(T.wasdenn, T.schuld, (lt, t, d) => { const h = head(WB2); camSpline(lt, d, [h.clone().add(V(-2.4, 0.25, 1.3)), h.clone().add(V(-2.1, 0.2, 1.1))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 40, 38); });
const PL = TALK[TALK.length - 1].e - 0.9;
shot(T.schuld, PL, (lt, t, d) => { const h = head(WA2); camSpline(lt, d, [h.clone().add(V(2.5, 0.25, 1.3)), h.clone().add(V(1.9, 0.15, 1.0))], [h.clone().add(V(0, -0.05, 0))], ease.io, 40, 36); });
// 25) Beide lachen – Kran hoch über die blühende Stadt
shot(PL, DURATION + 1, (lt, t, d) => camSpline(lt, d, [C(0.2, 2.0, 5.0), C(1.2, 4.5, 7.5), C(3, 12, 12)], [C(0, 1.35, 0), C(0, 2.5, 0), C(-6, 22, -60)], ease.io, 46, 56), [0, 4, 34]);
// =====================================================================
// Rendern
// =====================================================================
const ST0 = { flash: 0 }; const st = { ...ST0 };
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const e = eraAt(t); setEra(e);
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = e === 25 ? 1.2 : 1.12; g.warm.value = e === 25 ? 0.08 : 0; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.3;
  women(t, e); menAt(t, e);
  // Schaukeln, Spinne, Fliegen, Schilder
  SWINGS.forEach((w, k) => (w.rotation.x = Math.sin(t * 1.9 + k * 1.7) * (e === 10 ? 0.5 : 0.04)));
  updateSpider(t, T.spinne - 0.3); updateFlies(t, e === 1 || e === 10);
  WRENCH.visible = e === 10 && t >= T.y10 && t < T.kita;
  if (e === 25) { CAR1.visible = CAR2.visible = false; HOOD.visible = false; updateFuture(t);
    // Helden-Autos fliegen nah an der Kamera vorbei
    const hero = (g, t0, t1, a, b, yaw) => { if (t < t0 - 0.5 || t > t1 + 0.5) return; const u = (t - t0) / (t1 - t0); g.position.lerpVectors(a, b, u); g.position.y += Math.sin(u * Math.PI) * 0.6; g.rotation.set(0, yaw, -0.12); };
    hero(FLYCARS[0], T.y25, FU, V(-20, 9, 12), V(10, 7, 3), Math.PI / 2 - 0.25);
    hero(FLYCARS[1], T.y25 + 0.4, FU + 0.4, V(-26, 13.5, 3), V(4, 10, 8), Math.PI / 2 + 0.2);
    hero(FLYCARS[2], FU, T.alt, V(-14, 7, 5), V(12, 10, 2), Math.PI / 2);
    hero(FLYCARS[3], FU + 0.3, T.alt + 0.3, V(14, 12.5, 0), V(-10, 11, 6), -Math.PI / 2);
    hero(FLYCARS[4], T.besser, BW, V(-16, 8.5, 3), V(14, 9.5, 2.5), Math.PI / 2);
    hero(FLYCARS[5], T.besser + 0.3, BW + 0.3, V(16, 11, -1), V(-14, 10, 0), -Math.PI / 2);
    hero(FLYCARS[6], PL + 1, DURATION, V(-20, 14, 6), V(18, 16, -2), Math.PI / 2); } else CAR1.visible = true;
  sunAt(s.sunP[0], s.sunP[1], s.sunP[2]);
  TOWN.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Blitz beim PUFF, Ära-Wechsel-Flash
  if (t > T.poof - 0.02 && t < T.poof + 0.35) { g.flash.value = 0.6 * (1 - (t - T.poof) / 0.35); g.flashCol.value.set("#ffe6f6"); }
  if (t > T.crash - 0.02 && t < T.crash + 0.45) { const k = 1 - (t - T.crash) / 0.45; g.rgb.value = 0.9 * k; g.tear.value = 0.8 * k * (Math.sin(t * 70) > 0 ? 1 : 0.3); g.flash.value = Math.max(g.flash.value, 0.35 * k); g.flashCol.value.set("#fff4d0"); }
  for (const y of [T.y1, T.y10, T.y25]) if (t > y && t < y + 0.25) { g.flash.value = 0.5 * (1 - (t - y) / 0.25); g.flashCol.value.set("#ffffff"); }
  camera.near = 0.05; camera.far = 2000; camera.updateProjectionMatrix();
  bloom.strength = 0.3; bloom.threshold = 0.95;
  rpass.scene = TOWN; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(TOWN, camera); ready = true; renderAt(pending); })();
