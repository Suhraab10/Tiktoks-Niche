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
import { T, TALK, MOUTH } from "./timing.js";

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
// Schutz: NaN/extreme HDR-Werte (z. B. aus Haar-Geometrie) vor dem Bloom entfernen
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); bool bad = !(c.r==c.r) || !(c.g==c.g) || !(c.b==c.b) || !(c.a==c.a) || c.r>1e4 || c.g>1e4 || c.b>1e4; gl_FragColor = bad ? vec4(0.,0.,0.,1.) : vec4(min(c.rgb, vec3(2.5)), 1.); }" }));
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
// ---------- Klötzchen-Menschen (klassischer Roblox-Look wie Video 04/10) ----------
// Als Knochen-Hierarchie mit Mixamo-Namen (T-Pose) + starre Quader-Teile → Mixamo-X-Bot-Bewegungen werden retargetet.
import { GLTFLoader } from "./lib/addons/GLTFLoader.js";
import * as SkeletonUtils from "./lib/addons/SkeletonUtils.js";
const gltfL = new GLTFLoader(); const loadG = (f) => new Promise((ok, no) => gltfL.load("assets/models/" + f, ok, undefined, no));
const G_XBOT = await loadG("Xbot.glb");
const BSC = 0.6; // Klötzchen-Einheit → Meter (Figur ≈ 1,8 m)
const bmat = new Map(); function BM(c, o = {}) { const k = c + JSON.stringify(o); if (!bmat.has(k)) bmat.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o })); return bmat.get(k); }
const rbCache = new Map(); function RBG(w, h, d, r) { const k = [w, h, d, r].join(","); if (!rbCache.has(k)) rbCache.set(k, r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d)); return rbCache.get(k); }
// Quader an Elternteil: Größe (w,h,d), Mitte (x,y,z)
function blk(par, w, h, d, m, x, y, z, r = 0.05) { const o = new THREE.Mesh(RBG(w, h, d, r), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
function bone(name, par, x, y, z) { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); if (par) par.add(b); return b; }
// T-Shirt-Prints
const printCache = new Map();
function printTex(kind, base, acc) { const key = kind + base + acc; if (printCache.has(key)) return printCache.get(key);
  const t = canvasTex(256, 160, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.fillStyle = acc; c.textAlign = "center"; c.textBaseline = "middle"; const cy = 80;
    const txt = (s, size) => { c.font = `700 ${size}px "Lilita One"`; c.fillText(s, 128, cy + 4); };
    if (kind === "heart") { c.beginPath(); c.moveTo(128, 135); c.bezierCurveTo(60, 90, 85, 25, 128, 60); c.bezierCurveTo(171, 25, 196, 90, 128, 135); c.fill(); }
    else if (kind === "star") { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 54, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(128 + Math.cos(a) * r, cy + Math.sin(a) * r); } c.fill(); }
    else if (kind === "bolt") { c.beginPath(); c.moveTo(145, 18); c.lineTo(95, 88); c.lineTo(125, 88); c.lineTo(108, 145); c.lineTo(165, 70); c.lineTo(135, 70); c.closePath(); c.fill(); }
    else if (kind === "smile") { c.beginPath(); c.arc(128, cy, 50, 0, 7); c.fill(); c.fillStyle = base; c.fillRect(106, 56, 12, 18); c.fillRect(138, 56, 12, 18); c.strokeStyle = base; c.lineWidth = 8; c.beginPath(); c.arc(128, cy + 4, 26, 0.3, Math.PI - 0.3); c.stroke(); }
    else if (kind === "stripes") { for (let y = 0; y < h; y += 36) c.fillRect(0, y, w, 16); }
    else if (kind === "flower") { const r = mulberry32(3); for (let i = 0; i < 9; i++) { const x = 20 + r() * 216, y = 20 + r() * 120; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 7, 0, 7); c.fill(); } c.fillStyle = "#ffe26a"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.fillStyle = acc; } }
    else if (kind.startsWith("txt:")) { const s = kind.slice(4); txt(s, s.length > 6 ? 40 : s.length > 3 ? 62 : 90); } });
  printCache.set(key, t); return t; }
// ---------- Bauplan (T-Pose, Blick +Z, Füße auf y = 0) ----------
function buildBlock(o) {
  const skin = BM(o.skin, { roughness: 0.5 }), top = BM(o.top, { roughness: 0.7 }), pants = BM(o.pants, { roughness: 0.8 }), shoe = BM(o.shoe || "#1c1c20", { roughness: 0.45 }), hairM = BM(o.hair, { roughness: 0.75 });
  const sleeve = o.sleeve === false ? skin : top, W = o.w || 1, fem = !!o.fem; const LL = 1.22, TT = 1.1; // längere Beine + Rumpf (größere Figuren)
  const root = new THREE.Group(); root.name = "block"; root.scale.setScalar(BSC);
  const B = {}; B.Hips = bone("Hips", root, 0, 0.14 + 0.88 * LL, 0); B.Spine = bone("Spine", B.Hips, 0, 0.12, 0); B.Spine1 = bone("Spine1", B.Spine, 0, 0.2 * TT, 0); B.Spine2 = bone("Spine2", B.Spine1, 0, 0.2 * TT, 0);
  B.Neck = bone("Neck", B.Spine2, 0, 0.58 + 0.66 * (TT - 1), 0); B.Head = bone("Head", B.Neck, 0, 0.02, 0);
  for (const [S, s] of [["Left", 1], ["Right", -1]]) {
    B[S + "Shoulder"] = bone(S + "Shoulder", B.Spine2, s * 0.3, 0.46 + 0.66 * (TT - 1), 0); B[S + "Arm"] = bone(S + "Arm", B[S + "Shoulder"], s * 0.47 * W, 0, 0);
    B[S + "ForeArm"] = bone(S + "ForeArm", B[S + "Arm"], s * 0.47, 0, 0); B[S + "Hand"] = bone(S + "Hand", B[S + "ForeArm"], s * 0.4, 0, 0);
    B[S + "HandMiddle1"] = bone(S + "HandMiddle1", B[S + "Hand"], s * 0.2, 0, 0); B[S + "HandIndex1"] = bone(S + "HandIndex1", B[S + "Hand"], s * 0.19, 0, 0.12); B[S + "HandPinky1"] = bone(S + "HandPinky1", B[S + "Hand"], s * 0.18, 0, -0.12);
    B[S + "UpLeg"] = bone(S + "UpLeg", B.Hips, s * 0.26 * W, -0.02, 0); B[S + "Leg"] = bone(S + "Leg", B[S + "UpLeg"], 0, -0.46 * LL, 0);
    B[S + "Foot"] = bone(S + "Foot", B[S + "Leg"], 0, -0.42 * LL, 0); B[S + "ToeBase"] = bone(S + "ToeBase", B[S + "Foot"], 0, -0.08, 0.25);
  }
  const TW = 1.04 * W;
  // Rumpf
  blk(B.Hips, TW * 0.98, 0.26, 0.54, pants, 0, 0.04, 0, 0.05);
  blk(B.Spine, TW, 0.44 + 0.4 * (TT - 1), 0.56, top, 0, 0.17 + 0.2 * (TT - 1), 0, 0.06);
  const ut = blk(B.Spine2, TW, 0.66 * TT, 0.56, top, 0, 0.27 + 0.33 * (TT - 1), 0, 0.08);
  if (o.belly) blk(B.Spine, TW * 0.9, 0.36, 0.14, top, 0, 0.14, 0.3, 0.06);
  if (o.print) { const pt = printTex(o.print, o.top, o.printCol || "#ffffff"); const p = new THREE.Mesh(new THREE.PlaneGeometry(TW * 0.86, 0.54), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.7 })); p.position.set(0, 0.22, 0.282); B.Spine2.add(p); }
  if (o.hood) { blk(B.Spine2, TW * 0.82, 0.2, 0.36, BM(o.top2 || o.top, { roughness: 0.7 }), 0, 0.56, -0.2, 0.08); blk(B.Spine, TW * 0.6, 0.22, 0.08, BM(o.top2 || o.top, { roughness: 0.7 }), 0, 0.1, 0.3, 0.04);
    for (const s of [-1, 1]) blk(B.Spine2, 0.035, 0.3, 0.03, BM("#f4f2ee"), s * 0.12, 0.38, 0.29, 0.01); }
  if (o.jacket) for (const s of [-1, 1]) { blk(B.Spine2, TW * 0.3, 0.68, 0.06, BM(o.jacket, { roughness: 0.5 }), s * TW * 0.36, 0.27, 0.29, 0.02); blk(B.Spine, TW * 0.3, 0.46, 0.06, BM(o.jacket, { roughness: 0.5 }), s * TW * 0.36, 0.17, 0.29, 0.02); }
  if (o.chain) { const gm = BM(o.chain, { metalness: 1, roughness: 0.22 }); for (let i = 0; i <= 8; i++) { const u = i / 8; const l = blk(B.Spine2, 0.07, 0.045, 0.03, gm, (u - 0.5) * 0.46, 0.56 - Math.sin(u * Math.PI) * 0.3, 0.29, 0.01); l.rotation.z = (u - 0.5) * 1.6; } }
  if (o.skirt) blk(B.Hips, TW * 1.08, 0.46 * LL * (o.skirtLen || 1), 0.64, BM(o.skirt, { roughness: 0.75 }), 0, -0.12 * LL - 0.12 * ((o.skirtLen || 1) - 1), 0, 0.06);
  if (o.belt) { blk(B.Hips, TW + 0.02, 0.08, 0.57, BM("#1c1410"), 0, 0.13, 0, 0.02); blk(B.Hips, 0.12, 0.09, 0.02, BM("#d8c070", { metalness: 1, roughness: 0.3 }), 0, 0.13, 0.29, 0.01); }
  if (o.backpack) { blk(B.Spine2, 0.72, 0.74, 0.3, BM(o.backpack), 0, 0.2, -0.43, 0.08); }
  // Arme (T-Pose entlang ±x) + Hände
  for (const [S, s] of [["Left", 1], ["Right", -1]]) {
    blk(B[S + "Arm"], 0.53, 0.44, 0.46, sleeve, s * 0.2, 0, 0, 0.05);
    blk(B[S + "ForeArm"], 0.43, 0.42, 0.44, o.longSleeve ? top : sleeve === top && !o.short ? top : skin, s * 0.19, 0, 0, 0.05);
    if (o.short && o.sleeve !== false) blk(B[S + "Arm"], 0.3, 0.46, 0.48, top, s * 0.1, 0, 0, 0.05);
    blk(B[S + "Hand"], 0.24, 0.4, 0.42, skin, s * 0.1, 0, 0, 0.05);
    if (o.bracelet && S === "Right") blk(B[S + "ForeArm"], 0.08, 0.46, 0.48, BM("#e8c25a", { metalness: 0.9, roughness: 0.25 }), s * 0.36, 0, 0, 0.02);
    if (o.watch && S === "Left") blk(B[S + "ForeArm"], 0.1, 0.46, 0.48, BM("#1b1b1f", { roughness: 0.3 }), s * 0.34, 0, 0, 0.02);
    // Beine + Schuhe
    blk(B[S + "UpLeg"], 0.47, 0.54 * LL, 0.5, pants, 0, -0.2 * LL, 0, 0.05);
    blk(B[S + "Leg"], 0.45, 0.46 * LL, 0.48, o.shorts || o.bareLegs ? skin : pants, 0, -0.2 * LL, 0, 0.05);
    if (o.shorts) blk(B[S + "Leg"], 0.47, 0.12, 0.5, pants, 0, 0.02, 0, 0.03);
    if (o.boots) blk(B[S + "Leg"], 0.48, 0.3 * LL, 0.51, shoe, 0, -0.27 * LL, 0, 0.04);
    if (o.stripes) blk(B[S + "UpLeg"], 0.03, 0.54 * LL, 0.12, BM(o.stripes), s * 0.245, -0.2 * LL, 0, 0.01);
    blk(B[S + "Foot"], 0.5, 0.2, 0.62, shoe, 0, -0.03, 0.06, 0.06);
    if (o.sole) blk(B[S + "Foot"], 0.52, 0.06, 0.64, BM(o.sole), 0, -0.12, 0.06, 0.02);
  }
  // Kopf (Würfel) + Gesicht
  const HS = o.headS || 1; const hc = new THREE.Group(); hc.name = "headC"; hc.position.set(0, 0.42 * HS, 0); hc.scale.setScalar(HS); B.Head.add(hc);
  blk(hc, 0.86 * (o.faceW || 1), 0.86, 0.86, skin, 0, 0, 0, 0.1);
  const F = new THREE.Group(); F.name = "face"; F.position.set(0, 0, 0.43); hc.add(F);
  const eyeW = BM("#ffffff", { roughness: 0.3 }), pupM = BM(o.eyes || "#0b0b0e", { roughness: 0.2 }), mouthM = BM("#2a0c10", { roughness: 0.6 }), browM = BM(o.brow || o.hair, { roughness: 0.8 });
  for (const [k, s] of [["L", 1], ["R", -1]]) {
    const eg = new THREE.Group(); eg.name = "eye" + k; eg.position.set(s * 0.18, 0.06, 0.01); F.add(eg);
    blk(eg, 0.2, 0.24, 0.04, eyeW, 0, 0, 0, 0.02).name = "eyeW" + k;
    const pg = new THREE.Group(); pg.name = "iris" + k; pg.position.set(0, -0.01, 0.025); eg.add(pg); blk(pg, 0.1, 0.13, 0.03, pupM, 0, 0, 0, 0.015); blk(pg, 0.035, 0.035, 0.01, BM("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 }), 0.02, 0.03, 0.017, 0.004);
    const lid = blk(eg, 0.22, 0.02, 0.05, skin, 0, 0.13, 0.005, 0.005); lid.name = "lid" + k;
    const mk = new THREE.Object3D(); mk.name = "Bip01_" + k + "Eye"; mk.position.set(0, 0, 0.03); eg.add(mk);
    if (fem) for (let i = 0; i < 2; i++) { const l = blk(eg, 0.06, 0.03, 0.03, BM("#111"), s * (0.09 + i * 0.03), 0.12 - i * 0.03, 0.02, 0.005); l.name = "lash"; l.rotation.z = s * (0.6 + i * 0.3); }
    const br = new THREE.Group(); br.name = "brow" + k; br.position.set(s * 0.18, 0.24, 0.02); F.add(br); blk(br, 0.24, o.browH || 0.06, 0.04, browM, 0, 0, 0, 0.01);
  }
  const mg = new THREE.Group(); mg.name = "mouth"; mg.position.set(0, -0.2, 0.012); F.add(mg);
  blk(mg, 0.3, 0.06, 0.03, fem ? BM(o.lip || "#5a1022", { roughness: 0.5 }) : mouthM, 0, 0, 0, 0.01).name = "mIn";
  blk(mg, 0.2, 0.05, 0.02, BM("#d94a5a"), 0, -0.02, 0.008, 0.008).name = "mTongue";
  blk(mg, 0.26, 0.04, 0.02, BM("#f4f1ea", { roughness: 0.4 }), 0, 0.02, 0.018, 0.005).name = "mTeeth";
  for (const [k, s] of [["mCL", 1], ["mCR", -1]]) { const c = blk(mg, 0.07, 0.06, 0.03, fem ? BM(o.lip || "#5a1022") : mouthM, s * 0.17, 0.03, 0, 0.01); c.name = k; }
  const ul = new THREE.Object3D(); ul.name = "Bip01_MUpperLip"; ul.position.set(0, 0.05, 0.03); mg.add(ul);
  if (o.cheeks) for (const s of [-1, 1]) blk(F, 0.13, 0.07, 0.02, BM("#f08a8a"), s * 0.28, -0.12, 0.005, 0.01);
  if (o.freckles) for (let i = 0; i < 6; i++) blk(F, 0.025, 0.025, 0.01, BM("#a8643a"), (i % 3 - 1) * 0.06 + (i < 3 ? -0.22 : 0.22), -0.07 - Math.floor(i / 3) * 0.0, 0.005, 0.004);
  // Haare / Kopfbedeckung (Koordinaten relativ zur Kopfmitte, Kopf = 0.86)
  const hg = new THREE.Group(); hg.name = "hairG"; hc.add(hg);
  const add = (w, h, d, m, x, y, z, r = 0.04) => blk(hg, w, h, d, m, x, y - 0.44, z, r);
  const hs = o.hairStyle || "short";
  if (hs === "short") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); }
  if (hs === "quiff") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.5, 0.2, hairM, 0, 0.66, -0.37); add(0.7, 0.2, 0.36, hairM, 0.05, 1.08, 0.2, 0.06).name = "quiffTop"; for (const s of [-1, 1]) add(0.06, 0.3, 0.5, hairM, s * 0.45, 0.62, -0.1); }
  if (hs === "pigtails") { add(0.92, 0.22, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.6, 0.2, hairM, 0, 0.62, -0.37); for (const s of [-1, 1]) { add(0.12, 0.12, 0.12, BM(o.tie || "#ff4fa0"), s * 0.5, 0.72, -0.1); add(0.22, 0.55, 0.22, hairM, s * 0.58, 0.42, -0.1); } }
  if (hs === "bun") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); add(0.92, 0.4, 0.2, hairM, 0, 0.7, -0.37); add(0.42, 0.32, 0.42, hairM, 0, 1.12, -0.12); }
  if (hs === "long") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.96, 1.15, 0.24, hairM, 0, 0.35, -0.38); for (const s of [-1, 1]) add(0.1, 0.95, 0.5, hairM, s * 0.48, 0.42, -0.14); add(0.9, 0.14, 0.12, hairM, 0, 0.82, 0.42, 0.03); }
  if (hs === "pony") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.92, 0.45, 0.2, hairM, 0, 0.68, -0.37); add(0.14, 0.14, 0.14, BM(o.tie || "#ff4fa0"), 0, 0.86, -0.5); add(0.26, 0.7, 0.24, hairM, 0, 0.45, -0.58); for (const s of [-1, 1]) add(0.1, 0.5, 0.3, hairM, s * 0.48, 0.66, -0.2); }
  if (hs === "bob") { add(0.96, 0.24, 0.96, hairM, 0, 0.92, -0.01); add(0.98, 0.62, 0.26, hairM, 0, 0.6, -0.38); for (const s of [-1, 1]) add(0.12, 0.62, 0.7, hairM, s * 0.49, 0.6, -0.06); add(0.6, 0.14, 0.1, hairM, -0.12, 0.84, 0.44, 0.03); }
  if (hs === "afro") { add(1.24, 0.62, 1.16, hairM, 0, 0.98, -0.08, 0.2); for (const s of [-1, 1]) add(0.2, 0.55, 0.8, hairM, s * 0.55, 0.62, -0.12, 0.08); }
  if (hs === "puffs") { add(0.92, 0.2, 0.92, hairM, 0, 0.92, -0.01); for (const s of [-1, 1]) add(0.46, 0.46, 0.46, hairM, s * 0.48, 1.05, -0.05, 0.16); }
  if (hs === "curls") { add(0.94, 0.2, 0.94, hairM, 0, 0.92, 0); add(0.94, 0.6, 0.2, hairM, 0, 0.62, -0.37); const r = mulberry32((o.seed || 1) + 7); for (let i = 0; i < 16; i++) { const a = r() * 6.28, rr = 0.25 + r() * 0.22; add(0.2, 0.2, 0.2, hairM, Math.cos(a) * rr, 1.02 + r() * 0.08, Math.sin(a) * rr - 0.05, 0.06); } }
  if (hs === "side") { add(0.94, 0.22, 0.94, hairM, 0, 0.92, -0.01); add(0.96, 0.85, 0.24, hairM, 0, 0.5, -0.38); add(0.14, 0.95, 0.5, hairM, 0.49, 0.42, -0.1); add(0.12, 0.45, 0.5, hairM, -0.48, 0.7, -0.14); add(0.7, 0.16, 0.12, hairM, 0.1, 0.84, 0.43, 0.03); }
  if (o.beanie) { add(0.96, 0.34, 0.96, BM(o.beanie), 0, 0.96, 0, 0.08); add(0.98, 0.12, 0.98, BM(o.beanie2 || "#f4f2ee"), 0, 0.8, 0, 0.04); }
  if (o.cap) { add(0.94, 0.24, 0.94, BM(o.cap), 0, 0.96, 0); add(0.7, 0.06, 0.4, BM(o.cap), 0, 0.87, 0.55); }
  if (o.headphones) { const hm = BM(o.headphones, { roughness: 0.4 }); add(1.0, 0.07, 0.14, hm, 0, 0.98, 0, 0.03); for (const s of [-1, 1]) add(0.12, 0.3, 0.3, hm, s * 0.5, 0.48, 0, 0.05); }
  if (o.bow) { for (const s of [-1, 1]) add(0.16, 0.14, 0.06, BM(o.bow), s * 0.1 + 0.25, 1.02, 0.25, 0.03); add(0.07, 0.08, 0.07, BM(o.bow), 0.25, 1.02, 0.25, 0.02); }
  if (o.glasses) { const gm = BM(o.glasses === true ? "#141414" : o.glasses, { roughness: 0.3 }); for (const s of [-1, 1]) { add(0.3, 0.035, 0.03, gm, s * 0.18, 0.66, 0.46, 0.005); add(0.3, 0.035, 0.03, gm, s * 0.18, 0.34, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.33, 0.5, 0.46, 0.005); add(0.035, 0.32, 0.03, gm, s * 0.03, 0.5, 0.46, 0.005); } }
  if (o.earrings) for (const s of [-1, 1]) add(0.06, 0.12, 0.06, BM(o.earrings, { metalness: 0.9, roughness: 0.2 }), s * 0.46, 0.3, 0.05, 0.02);
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { scene: root, animations: [], spec: o };
}
// ---------- Besetzung ----------
const HERO_SPEC = { seed: 1, skin: "#efc2a0", hair: "#3a2214", hairStyle: "quiff", top: "#2e86c1", top2: "#24689a", hood: true, longSleeve: true, print: "bolt", printCol: "#ffe14a", pants: "#1f2a44", shoe: "#f4f2ee", sole: "#c0392b", watch: true };
const WSPECS = [
  { skin: "#f6d2b0", hair: "#c0392b", hairStyle: "long", top: "#ff6b81", print: "heart", pants: "#2c3446", shoe: "#f4f2ee", cheeks: true, earrings: "#f0c75a", short: true },
  { skin: "#6e4430", hair: "#1a1410", hairStyle: "afro", top: "#f1c40f", print: "star", printCol: "#111111", pants: "#111114", shoe: "#f4f2ee", bracelet: true, short: true, lip: "#7a1838" },
  { skin: "#f6d2b0", hair: "#d8b060", hairStyle: "pony", tie: "#3d8bff", top: "#f4f2ee", print: "txt:LOVE", printCol: "#ff4fa0", pants: "#5a6a7a", shoe: "#ff6fa8", longSleeve: true, cheeks: true },
  { skin: "#d9a07a", hair: "#1a1410", hairStyle: "bob", top: "#8e44ad", pants: "#d8d4cc", shoe: "#1c1c20", glasses: true, longSleeve: true, lip: "#7a1040" },
  { skin: "#c99772", hair: "#20201f", hairStyle: "bun", top: "#16a085", pants: "#1f2a44", skirt: "#1f2a44", bareLegs: true, shoe: "#e8e0d0", earrings: "#f0c75a", short: true },
  { skin: "#efc2a0", hair: "#6a3e1e", hairStyle: "curls", top: "#e67e22", print: "smile", pants: "#2c3446", shoe: "#f4f2ee", w: 1.12, belly: true, freckles: true, short: true },
  { skin: "#4f3022", hair: "#0d0b0a", hairStyle: "puffs", top: "#e84393", top2: "#f4f2ee", hood: true, longSleeve: true, pants: "#f4f2ee", shoe: "#e84393", lip: "#6a1030" },
  { skin: "#f6d2b0", hair: "#e8e0d0", hairStyle: "bob", top: "#1e272e", jacket: "#111114", pants: "#111114", shoe: "#1c1c20", boots: true, longSleeve: true, cap: "#c0392b", lip: "#a01828" },
  { skin: "#e8b896", hair: "#3a2214", hairStyle: "pigtails", tie: "#f1c40f", top: "#6ab04c", print: "flower", printCol: "#ffffff", pants: "#3a3228", shorts: true, shoe: "#f4f2ee", cheeks: true, short: true },
  { skin: "#8d5a3c", hair: "#1a1410", hairStyle: "curls", top: "#c0392b", pants: "#22283a", skirt: "#f1c40f", bareLegs: true, shoe: "#f4f2ee", earrings: "#f0c75a", short: true, seed: 9 },
  { skin: "#f2c9a0", hair: "#ff6fa8", hairStyle: "side", top: "#00a8cc", print: "stripes", printCol: "#f4f2ee", pants: "#f4f2ee", shoe: "#00a8cc", glasses: "#c0392b", longSleeve: true, headphones: "#f4f2ee" },
  { skin: "#e8b896", hair: "#0d0b0a", hairStyle: "long", top: "#fde047", jacket: "#1e272e", pants: "#1e272e", shoe: "#1c1c20", boots: true, longSleeve: true, earrings: "#d0d4da", bow: "#c0392b" },
  { skin: "#6e4430", hair: "#3d8bff", hairStyle: "bun", top: "#3a7be0", print: "txt:QUEEN", printCol: "#ffe14a", pants: "#e9e4dc", shoe: "#f1c40f", bracelet: true, w: 1.1, belly: true, short: true, chain: "#d8c070" },
];
WSPECS.forEach((s, i) => { s.fem = true; s.seed ??= i + 2; });
const G_HERO = buildBlock(HERO_SPEC); const G_WOMEN = WSPECS.map(buildBlock);
// Tag 3: zwei „Männer“ – in Wahrheit verkleidete Frauen (lange Haare unter Perücke + Cap, Bart angeklebt)
const FSPECS = [
  { fem: true, seed: 31, skin: "#efc2a0", hair: "#d8b060", hairStyle: "long", lip: "#2a0c10", top: "#5a6470", print: "txt:GYM", printCol: "#f4f2ee", pants: "#2c3446", shoe: "#1c1c20", w: 1.1, brow: "#3a2214" },
  { fem: true, seed: 32, skin: "#c99772", hair: "#7a2a1a", hairStyle: "side", lip: "#2a0c10", top: "#3f7a3a", jacket: "#2f5a2c", longSleeve: true, pants: "#c8b89a", shoe: "#5b3a24", boots: true, w: 1.08, brow: "#1a1410" },
];
const G_FAKE = FSPECS.map(buildBlock);
// ---------- Retargeting X-Bot → Klötzchen (Welt-Rotations-Delta, beide in T-Pose) ----------
const bname = (n) => n.replace(/^mixamorig:?/, "");
function bonesOf(root) { const out = []; root.traverse((o) => { if (o.isBone) out.push(o); }); return out; }
const worldQ = (o) => o.getWorldQuaternion(new THREE.Quaternion());
function bake(src, clip, dstScene, fps = 30) {
  const sr = SkeletonUtils.clone(src.scene), dst = dstScene.clone(true); sr.updateMatrixWorld(true); dst.updateMatrixWorld(true);
  const sB = {}; for (const b of bonesOf(sr)) sB[bname(b.name)] = b; const dB = bonesOf(dst);
  const sT = {}, dT = new Map(), dLocalT = new Map(); for (const k in sB) sT[k] = worldQ(sB[k]); for (const b of dB) { dT.set(b, worldQ(b)); dLocalT.set(b, b.quaternion.clone()); }
  const rootParentQ = new Map(); for (const b of dB) if (!b.parent.isBone) rootParentQ.set(b, worldQ(b.parent));
  const n = Math.max(2, Math.round(clip.duration * fps) + 1); const times = new Float32Array(n); const vals = new Map(dB.map((b) => [b, new Float32Array(n * 4)]));
  const mixer = new THREE.AnimationMixer(sr); const act = mixer.clipAction(clip); act.play();
  const Wm = new Map(), inv = new THREE.Quaternion(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const t = Math.min(clip.duration, i / fps); times[i] = t; mixer.setTime(t); sr.updateMatrixWorld(true);
    for (const b of dB) { const k = bname(b.name), s = sB[k]; const pw = b.parent.isBone ? Wm.get(b.parent) : rootParentQ.get(b); let w;
      if (s) { w = worldQ(s).multiply(inv.copy(sT[k]).invert()).multiply(dT.get(b)); } else w = pw.clone().multiply(dLocalT.get(b));
      Wm.set(b, w); q.copy(pw).invert().multiply(w); vals.get(b).set([q.x, q.y, q.z, q.w], i * 4); } }
  const tracks = dB.map((b) => new THREE.QuaternionKeyframeTrack(b.name + ".quaternion", times, vals.get(b)));
  return new THREE.AnimationClip(clip.name.toLowerCase(), clip.duration, tracks);
}
const CLIPS_USED = ["run", "walk", "idle", "headshake", "sad_pose", "agree"];
function bakeAll(dstScene) { const out = {}; for (const c of G_XBOT.animations) if (CLIPS_USED.includes(c.name.toLowerCase())) out[c.name.toLowerCase()] = bake(G_XBOT, c, dstScene); return out; }
const CL_FS = G_FAKE.map((g) => bakeAll(g.scene)); const CL_H = bakeAll(G_HERO.scene); const CL_WS = G_WOMEN.map((g) => bakeAll(g.scene)); const CL_W = CL_WS[0];
// ---------- Akteur: pose(a, zeitA, b, zeitB, mix) + Klötzchen-Mimik ----------
function actor(src, clips, scale = 1) {
  const root = src.scene.clone(true); root.scale.multiplyScalar(scale); root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
  const holder = new THREE.Group(); holder.add(root); const mixer = new THREE.AnimationMixer(root); const acts = {};
  for (const k in clips) { const a = mixer.clipAction(clips[k]); a.play(); a.setEffectiveWeight(0); acts[k] = a; }
  const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const N = (n) => root.getObjectByName(n); const F = {}; for (const n of ["eyeL", "eyeR", "irisL", "irisR", "lidL", "lidR", "browL", "browR", "mIn", "mTongue", "mTeeth", "mCL", "mCR"]) F[n] = N(n);
  const base = {}; for (const k in F) base[k] = { p: F[k].position.clone(), s: F[k].scale.clone(), r: F[k].rotation.clone() };
  const a = { g: holder, root, mixer, acts, bones, morph: [], spec: src.spec, x: { brow: 0, wide: 0, look: [0, 0], sad: 0 },
    pose(A, ta, B2, tb, m = 0) { for (const k in acts) acts[k].setEffectiveWeight(0); const X = acts[A]; X.setEffectiveWeight(1 - m); X.time = ta % X.getClip().duration; if (B2 && m > 0) { const Y = acts[B2]; Y.setEffectiveWeight(m); Y.time = tb % Y.getClip().duration; } mixer.update(0); root.updateMatrixWorld(true); },
    // open 0..1.2 (Sprechen/Schreien), smile −1..1 (negativ = traurig), blink 0..1; a.x: brow (+ überrascht, − wütend), wide (Schock), look [x,y], sad
    face(open = 0, smile = 0, blink = 0) { const x = a.x; for (const k in F) { F[k].position.copy(base[k].p); F[k].scale.copy(base[k].s); F[k].rotation.copy(base[k].r); }
      const sm = clamp(smile, -1, 1), op = clamp(open, 0, 1.3), wd = clamp(x.wide), sad = Math.max(clamp(x.sad), -Math.min(0, sm)), hap = Math.max(0, sm);
      for (const [k, s] of [["L", 1], ["R", -1]]) { const bl = clamp(blink + (hap > 0.75 ? (hap - 0.75) * 1.6 : 0) - wd);
        F["eye" + k].scale.set(1 + wd * 0.12, (1 + wd * 0.28) * (1 - bl * 0.85), 1); F["lid" + k].position.y = base["lid" + k].p.y - bl * 0.1; F["lid" + k].scale.y = 1 + bl * 6;
        F["iris" + k].position.x = base["iris" + k].p.x + x.look[0] * 0.04; F["iris" + k].position.y = base["iris" + k].p.y + x.look[1] * 0.04; F["iris" + k].scale.setScalar(wd > 0.5 ? 0.72 : 1);
        const br = F["brow" + k]; br.position.y = base["brow" + k].p.y + wd * 0.06 + Math.max(0, x.brow) * 0.06 + hap * 0.02 + sad * 0.02 + Math.min(0, x.brow) * 0.02;
        br.rotation.z = s * (Math.min(0, x.brow) * -0.35) - s * sad * 0.32; }
      // Mund
      const w = 1 + hap * 0.3 - wd * 0.15; const oy = op * 3.0 + (wd > 0.5 ? 1.6 : 0);
      F.mIn.scale.set(w, 1 + oy, 1); F.mIn.position.y = -oy * 0.025; F.mTongue.visible = op > 0.35; F.mTongue.position.y = -oy * 0.045; F.mTongue.scale.x = w;
      F.mTeeth.visible = hap > 0.35 || op > 0.25; F.mTeeth.position.y = 0.02; F.mTeeth.scale.x = w;
      for (const [k, s] of [["mCL", 1], ["mCR", -1]]) { const c = F[k]; c.visible = hap > 0.2 || sad > 0.2; c.position.x = s * (0.17 * w); c.position.y = hap > 0.2 ? 0.03 : -0.03; c.rotation.z = hap > 0.2 ? s * 0.5 : -s * 0.5; } } };
  return a;
}
// ---------- Welt: bunte Kleinstadt-Hauptstraße mit Vorstadt dahinter, Riesenrad + Heißluftballons (Video 11) ----------
// Hauptstraße entlang x, Fahrbahn z ∈ [-6, 6], Gehwege bis |z| = 10.5, Häuserfronten bei z = ±10.5.
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
bloom.strength = 0.22; bloom.threshold = 0.92; bloom.radius = 0.4;
const CITY = new THREE.Scene(); CITY.environment = ENV; CITY.environmentIntensity = 0.42;
CITY.background = canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5f95d6"); g.addColorStop(0.55, "#a9cdf0"); g.addColorStop(1, "#f4dcc0"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
CITY.fog = new THREE.Fog("#d9e3ee", 70, 420);
const hemi = new THREE.HemisphereLight("#d6e8ff", "#7a6550", 0.55); CITY.add(hemi);
const sun = new THREE.DirectionalLight("#ffe7c8", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; CITY.add(sun, sun.target);
function sunAt(x, z, r = 26) { sun.target.position.set(x, 0, z); sun.position.set(x - 30, 46, z + 38); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 160; c.updateProjectionMatrix(); }
const RND = mulberry32(1107);
// ---------- Texturen ----------
const asphalt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#3b3d40"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let i = 0; i < 9000; i++) { const g = 40 + r() * 40; c.fillStyle = `rgb(${g},${g},${g + 3})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(20,20,22,.5)"; c.lineWidth = 1.5; c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } }, [24, 2]);
const paving = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(5); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const g = 178 + r() * 26; c.fillStyle = `rgb(${g},${g - 4},${g - 10})`; c.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } c.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i <= 8; i++) { c.fillRect(i * 64 - 1, 0, 2, h); c.fillRect(0, i * 64 - 1, w, 2); } }, [80, 2.2]);
const ROAD = new THREE.Mesh(new THREE.PlaneGeometry(320, 12), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 })); ROAD.rotation.x = -Math.PI / 2; ROAD.receiveShadow = true; CITY.add(ROAD);
for (const s of [1, -1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(320, 4.5), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.85 })); sw.rotation.x = -Math.PI / 2; sw.position.set(0, 0.15, s * 8.25); sw.receiveShadow = true; CITY.add(sw);
  const curb = box(320, 0.16, 0.25, M("#b9b6b0", { roughness: 0.8 })); curb.position.set(0, 0.08, s * 6.1); curb.receiveShadow = true; CITY.add(curb); }
{ const lm = M("#f2f0e8", { roughness: 0.6 }); const ins = instancer(CITY); for (let x = -158; x < 160; x += 6) ins.add("ld", UBOX, lm, V(x, 0.01, 0), null, V(3, 0.02, 0.15));
  for (const z of [-5.4, 5.4]) ins.add("le", UBOX, lm, V(0, 0.01, z), null, V(320, 0.02, 0.12));
  for (let k = 0; k < 9; k++) for (const x0 of [30, 112]) ins.add("zebra", UBOX, lm, V(x0, 0.012, -4.8 + k * 1.2), null, V(4, 0.02, 0.6)); ins.flush(); }
// ---------- Fassaden ----------
const GABLE = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, 1); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g; })(); // Dachprisma: First entlang x
const SHOPS = ["BÄCKEREI", "APOTHEKE", "CAFÉ LUNA", "KIOSK", "FRISEUR", "DÖNER", "BLUMEN", "BUCHLADEN", "MODE", "BANK", "SUPERMARKT", "ELEKTRO", "OPTIKER", "PIZZERIA", "SPORT", "SCHUHE"];
const WALLS = ["#f7a8b8", "#9fd8c8", "#a8c8f0", "#ffd36e", "#c9b0f0", "#ffb27a", "#b8e08a", "#f4f1ea", "#ff8f8f", "#8fd0f0", "#f0c8e0", "#e8d890"];
function facade(seed, w, h, wall, o = {}) {
  const r = mulberry32(seed), PX = 48, cw = Math.round(w * PX), chh = Math.round(h * PX);
  return canvasTex(cw, chh, (c, W2, H2) => {
    c.fillStyle = wall; c.fillRect(0, 0, W2, H2);
    for (let i = 0; i < 2400; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.025 + r() * 0.03})`; c.fillRect(r() * W2, r() * H2, 2 + r() * 5, 2 + r() * 5); }
    if (o.brick) { c.fillStyle = "rgba(0,0,0,.12)"; for (let y = 0; y < H2; y += 6) { c.fillRect(0, y, W2, 1); for (let x = (y / 6) % 2 ? 0 : 7; x < W2; x += 14) c.fillRect(x, y, 1, 6); } }
    const floors = Math.floor((h - 4.5) / 3.3), cols = Math.max(2, Math.floor(w / 2.6)); const fw = W2 / cols;
    // Gesims-Linien
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(0, H2 - 4.4 * PX, W2, 6); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, H2 - 4.4 * PX + 6, W2, 4);
    const frame = o.frame || "#f7f5f0", gl0 = ["#2c4766", "#36577a", "#253c58", "#41678d"];
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      if (o.skip && o.skip(f, k)) continue;
      const x = k * fw + fw * 0.22, y = H2 - (4.6 + (f + 1) * 3.3 - 0.75) * PX, ww = fw * 0.56, wh = 1.75 * PX;
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 5, y - 5, ww + 10, wh + 12); c.fillStyle = frame; c.fillRect(x - 4, y - 4, ww + 8, wh + 8);
      const g = c.createLinearGradient(x, y, x + ww, y + wh); const gc = gl0[Math.floor(r() * 4)]; g.addColorStop(0, "#9fc3e0"); g.addColorStop(0.35, gc); g.addColorStop(1, "#1b2a3c"); c.fillStyle = g; c.fillRect(x, y, ww, wh);
      if (r() < 0.45) { c.fillStyle = ["#f3efe4", "#e9e2cf", "#d8c9b0"][Math.floor(r() * 3)]; const cu = r() * 0.4; c.fillRect(x, y, ww * cu, wh); c.fillRect(x + ww * (1 - cu * 0.8), y, ww * cu * 0.8, wh); }
      c.fillStyle = frame; c.fillRect(x + ww / 2 - 2, y, 4, wh); c.fillRect(x, y + wh * 0.32, ww, 3);
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x - 8, y + wh + 6, ww + 16, 5); c.fillStyle = "#f2efe8"; c.fillRect(x - 8, y + wh + 4, ww + 16, 4);
    }
    // Erdgeschoss: Laden
    const gy = H2 - 4.2 * PX; c.fillStyle = o.shopCol || "#2d2f33"; c.fillRect(0, gy, W2, 4.2 * PX);
    const g2 = c.createLinearGradient(0, gy + PX, 0, H2); g2.addColorStop(0, "#5d7fa0"); g2.addColorStop(1, "#1d2733"); c.fillStyle = g2; c.fillRect(PX * 0.5, gy + 1.3 * PX, W2 - PX, 2.9 * PX);
    c.fillStyle = "rgba(255,240,210,.35)"; for (let k = 0; k < 6; k++) c.fillRect(PX + r() * (W2 - 3 * PX), gy + 2.7 * PX + r() * PX, PX * (0.4 + r()), PX * 0.25);
    c.fillStyle = "#1a1c20"; for (let x = PX * 0.5; x < W2; x += W2 / 4) c.fillRect(x, gy + 1.3 * PX, 5, 2.9 * PX);
    if (o.shop) { c.fillStyle = o.signBg || "#f4f1ea"; c.fillRect(PX * 0.4, gy + 0.2 * PX, W2 - PX * 0.8, 0.95 * PX); c.fillStyle = o.signFg || "#1c2a3a"; c.font = `bold ${Math.round(0.68 * PX)}px "Lilita One", sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.shop, W2 / 2, gy + 0.7 * PX); }
  });
}
const BLD = [];
function building(x0, x1, side, h, seed, o = {}) {
  const w = x1 - x0, d = o.d || 14, zf = side * 10.5, zc = side * (10.5 + d / 2);
  const wall = o.wall || WALLS[seed % WALLS.length];
  const tex = facade(seed, w, h, wall, { shop: o.shop === undefined ? SHOPS[seed % SHOPS.length] : o.shop, brick: o.brick ?? seed % 4 === 1, signBg: o.signBg, signFg: o.signFg, skip: o.skip, frame: o.frame });
  const sideM = new THREE.MeshStandardMaterial({ color: shadeC(wall, 0.92), roughness: 0.9 }); const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, transparent: !!o.cut, alphaTest: o.cut ? 0.5 : 0 });
  if (o.cut) o.cut(tex);
  const mats = [sideM, sideM, M(shadeC(wall, 0.7)), sideM, side < 0 ? front : sideM, side > 0 ? front : sideM];
  let body;
  if (o.cut) { // Vorderfassade als eigene Fläche (mit Loch), Baukörper etwas dahinter
    body = new THREE.Group(); const fp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), front); fp.position.set((x0 + x1) / 2, h / 2, zf); fp.rotation.y = side > 0 ? Math.PI : 0; fp.castShadow = fp.receiveShadow = true; body.add(fp);
    for (const [bx0, bx1, by0, by1, bz0, bz1] of o.mass) { const b = new THREE.Mesh(UBOX, sideM); b.scale.set(bx1 - bx0, by1 - by0, bz1 - bz0); b.position.set((bx0 + bx1) / 2, (by0 + by1) / 2, (bz0 + bz1) / 2); b.castShadow = b.receiveShadow = true; body.add(b); }
  } else { body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); body.position.set((x0 + x1) / 2, h / 2, zc); body.castShadow = body.receiveShadow = true; }
  CITY.add(body);
  const cor = box(w + 0.5, 0.55, 0.7, M(shadeC(wall, 1.08), { roughness: 0.7 })); cor.position.set((x0 + x1) / 2, h + 0.1, zf + side * 0.1); cor.castShadow = true; CITY.add(cor);
  const roofC = ["#c0392b", "#3d4450", "#7a3a2e", "#2e5a8a", "#5b3a30", "#33402f"][seed % 6];
  if (o.flat) { const roof = box(w, 0.3, d, M("#5b5652", { roughness: 0.9 })); roof.position.set((x0 + x1) / 2, h + 0.15, zc); CITY.add(roof); }
  else { const rh = Math.min(5, d * 0.38); const rf = new THREE.Mesh(GABLE, M(roofC, { roughness: 0.85 })); rf.scale.set(w + 0.6, rh, d + 0.6); rf.position.set((x0 + x1) / 2, h + 0.35, zc); rf.castShadow = rf.receiveShadow = true; CITY.add(rf);
    const gm = M(shadeC(wall, 0.96), { roughness: 0.9 }); for (const ex of [x0 + 0.02, x1 - 0.02]) { const gb = new THREE.Mesh(GABLE, gm); gb.scale.set(0.05, rh * 0.98, d * 0.98); gb.position.set(ex, h + 0.36, zc); CITY.add(gb); }
    const r = mulberry32(seed * 7); if (r() < 0.6) { const ch = box(0.8, 2.2, 0.8, M("#8a4a3a", { roughness: 0.9 })); ch.position.set(x0 + 2 + r() * (w - 4), h + rh * 0.6 + 0.6, zc + side * d * 0.15); ch.castShadow = true; CITY.add(ch); }
    if (r() < 0.7) { const dw = box(1.6, 1.4, 1.4, M(shadeC(wall, 1.02), { roughness: 0.8 })); dw.position.set(x0 + w * (0.3 + r() * 0.4), h + 0.9, zf + side * 1.6); CITY.add(dw); const dwg = box(1.0, 0.8, 0.05, M("#2c4766", { roughness: 0.1, metalness: 0.4 })); dwg.position.set(dw.position.x, h + 0.9, zf + side * 0.87); CITY.add(dwg); const dr = box(1.9, 0.12, 1.7, M(roofC)); dr.position.set(dw.position.x, h + 1.66, zf + side * 1.6); CITY.add(dr); } }
  // Balkone
  if (!o.noBalc && seed % 3 === 0) { const floors = Math.floor((h - 4.5) / 3.3); for (let f = 1; f < floors; f += 1) { const bx = (x0 + x1) / 2 + (f % 2 ? -1 : 1) * w * 0.22; const y = 4.6 + f * 3.3 - 0.75 - 0.15;
    const sl = box(2.6, 0.14, 1.1, M("#e8e6e0")); sl.position.set(bx, y, zf + side * 0.55); sl.castShadow = true; CITY.add(sl); const rl = box(2.6, 0.9, 0.05, M("#2a2c30", { metalness: 0.6, roughness: 0.4 })); rl.position.set(bx, y + 0.5, zf + side * 1.08); CITY.add(rl);
    if (f % 2 === 0) { const pl = sph(0.3, M("#4f8f3a")); pl.position.set(bx - 0.9, y + 0.35, zf + side * 0.7); CITY.add(pl); } } }
  // Markise
  if (!o.noAwn && seed % 2 === 0) { const aw = box(w - 1.2, 0.08, 1.6, M(["#c0392b", "#2e6e4e", "#264d7a", "#d07a1f"][seed % 4], { roughness: 0.8 })); aw.position.set((x0 + x1) / 2, 3.9, zf + side * 0.8); aw.rotation.x = side * 0.22; aw.castShadow = true; CITY.add(aw); }
  const B = { x0, x1, side, h, w, zf, body }; BLD.push(B); return B;
}
function shadeC(col, k) { return "#" + new THREE.Color(col).multiplyScalar(k).getHexString(); }
// Häuserzeilen (Lücken: Seitenstraßen bei x = 30 und 112); wo Bildschirme hängen, bleiben die Häuser hoch
const SCRSPOT = [{ side: 1, x0: 40, x1: 56, top: 18.5 }, { side: -1, x0: 69, x1: 83, top: 16 }, { side: 1, x0: 115, x1: 133, top: 21 }, { side: -1, x0: 15, x1: 25, top: 16 }];
const HOME_X = [-8, 8], HOTEL_X = [92, 108];
let sd = 1;
for (const side of [1, -1]) { let x = -160; while (x < 160) { const w = 10 + Math.floor(RND() * 8); if (x < 34 && x + w > 26) { x = 34; continue; } if (x < 116 && x + w > 108 && x + w > 108) { if (x < 116 && x + w > 108) { x = 116; continue; } }
    if (side > 0 && x < HOME_X[1] && x + w > HOME_X[0]) { x = HOME_X[1]; continue; } if (side < 0 && x < HOTEL_X[1] && x + w > HOTEL_X[0]) { x = HOTEL_X[1]; continue; }
    const scr = SCRSPOT.find((q) => q.side === side && x < q.x1 && x + w > q.x0); building(x, Math.min(x + w, 160), side, scr ? Math.max(scr.top, 11.3) : 8 + Math.floor(RND() * 2) * 3.3, sd++, scr ? { flat: true } : {}); x += w; } }
// Heimhaus des Helden (Nordseite): Fenster im 3. OG mit echtem Zimmer dahinter
const ROOMY = 4.6 + 2 * 3.3; // Fußboden des Zimmers (≈ 11.2)
const HOME = building(HOME_X[0], HOME_X[1], 1, 20.4, 501, { shop: "BLUMEN", noBalc: true, noAwn: true, d: 14, flat: true,
  skip: (f, k) => f === 2 && k === 2, cut: () => {},
  mass: [[-8, 8, 0, ROOMY, 10.6, 24.5], [-8, 8, ROOMY + 3.3, 20.4, 10.6, 24.5], [-8, -4, ROOMY, ROOMY + 3.3, 10.6, 24.5], [4, 8, ROOMY, ROOMY + 3.3, 10.6, 24.5], [-4, 4, ROOMY, ROOMY + 3.3, 16.2, 24.5]] });
// Loch in die Fassade (Fenster des Zimmers, Spalte 2 von 6, Etage 2)
{ const tex = HOME.body.children[0].material.map; const cv = tex.image; const c = cv.getContext("2d"); const PX = 48, cols = 6, fw = cv.width / cols, x = 2 * fw + fw * 0.12, ww = fw * 0.76, y = cv.height - (4.6 + 3 * 3.3 - 0.85) * PX, wh = 2.05 * PX;
  c.fillStyle = "#f7f5f0"; c.fillRect(x - 6, y - 6, ww + 12, wh + 12); c.clearRect(x, y, ww, wh); tex.needsUpdate = true;
  HOME.win = { x: HOME_X[0] + (x + ww / 2) / PX, y: 20.4 - (y + wh / 2) / PX, w: ww / PX, h: wh / PX }; }
// Hotel mit Glas-Lobby (Südseite)
const HOTEL = building(HOTEL_X[0], HOTEL_X[1], -1, 26.5, 777, { shop: "HOTEL ASTORIA", signBg: "#1c2a3a", signFg: "#f2d58a", noAwn: true, flat: true, cut: () => {},
  mass: [[92, 108, 4.2, 26.5, -24.5, -10.6], [92, 108, 0, 4.2, -24.5, -19], [92, 92.4, 0, 4.2, -19, -10.6], [107.6, 108, 0, 4.2, -19, -10.6]] });
{ const tex = HOTEL.body.children[0].material.map; const c = tex.image.getContext("2d"); const PX = 48; c.clearRect(PX * 0.5, tex.image.height - 2.9 * PX, tex.image.width - PX, 2.9 * PX); tex.needsUpdate = true; }
const LOBBY = new THREE.Group(); CITY.add(LOBBY);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 8.4), M("#d9d2c5", { roughness: 0.25, metalness: 0.1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(100, 0.16, -14.8); fl.receiveShadow = true; LOBBY.add(fl);
  const desk = box(4.5, 1.1, 1.0, M("#6a4a33", { roughness: 0.5 }), 0.05); desk.position.set(103, 0.7, -17.6); LOBBY.add(desk); const sign = box(3.2, 0.5, 0.05, NEON("#f2d58a", 1.3)); sign.position.set(103, 2.6, -18.9); LOBBY.add(sign);
  for (const x of [95, 99, 105]) { const p = cyl(0.25, 0.25, 4.0, M("#efe9df")); p.position.set(x, 2.1, -14.5); LOBBY.add(p); }
  const plant = sph(0.6, M("#3f7f35")); plant.position.set(93.5, 1.0, -12); LOBBY.add(plant); const pot = cyl(0.4, 0.3, 0.6, M("#2b2b2b")); pot.position.set(93.5, 0.45, -12); LOBBY.add(pot);
  const lamp = new THREE.PointLight("#ffe3b0", 18, 14); lamp.position.set(100, 3.6, -14); LOBBY.add(lamp); }
// Glasfront + Schiebetür der Lobby
const GLASSM = new THREE.MeshPhysicalMaterial({ color: "#cfe6f2", roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22 });
for (const [x0, x1] of [[92.5, 98.4], [101.6, 107.5]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 3.9), GLASSM); g.position.set((x0 + x1) / 2, 2.1, -10.6); CITY.add(g); }
const DOORL = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.0), GLASSM), DOORR = DOORL.clone(); for (const d of [DOORL, DOORR]) { d.position.set(100, 1.65, -10.62); CITY.add(d); }
const DOORF = box(3.4, 0.15, 0.15, M("#2a2c30", { metalness: 0.7, roughness: 0.3 })); DOORF.position.set(100, 3.2, -10.6); CITY.add(DOORF);
const LOCK = box(0.05, 0.3, 0.05, M("#e8c25a", { metalness: 0.9, roughness: 0.2 })); CITY.add(LOCK);
// ---------- Straßenmöbel ----------
function lampPost(x, z) { const s = Math.sign(z); const p = cyl(0.08, 0.11, 6.4, M("#2b2e33", { metalness: 0.5, roughness: 0.5 }), 10); p.position.set(x, 3.2, z); p.castShadow = true; CITY.add(p);
  const a = box(0.08, 0.08, 1.6, M("#2b2e33")); a.position.set(x, 6.3, z - s * 0.8); CITY.add(a); const hd = box(0.5, 0.18, 0.8, M("#3a3d42")); hd.position.set(x, 6.22, z - s * 1.5); CITY.add(hd); }
for (let x = -150; x <= 150; x += 18) { lampPost(x, 6.6); lampPost(x + 9, -6.6); }
const TREES = [];
function tree(x, z, s = 1, seed = 1) { const g = new THREE.Group(); g.position.set(x, 0.15, z); const r = mulberry32(seed); const tr = cyl(0.13 * s, 0.2 * s, 3.2 * s, M("#5b4433", { roughness: 0.95 }), 8); tr.position.y = 1.6 * s; tr.castShadow = true; g.add(tr);
  const lm = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.26 + r() * 0.06, 0.45, 0.3 + r() * 0.08), roughness: 0.9 });
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.9 + r() * 0.6) * s, 1), lm); b.position.set((r() - 0.5) * 1.8 * s, (3.4 + r() * 1.6) * s, (r() - 0.5) * 1.8 * s); b.castShadow = true; g.add(b); }
  const pit = box(1.2, 0.04, 1.2, M("#4b3a2c")); pit.position.y = 0.02; g.add(pit); CITY.add(g); TREES.push(g); return g; }
for (let x = -146; x <= 150; x += 13) { if (Math.abs(x - 30) < 6 || Math.abs(x - 112) < 6) continue; tree(x + 3, 9.2, 0.95, x * 3 + 1); if (Math.abs(x - 100) > 8) tree(x - 2, -9.2, 0.95, x * 5 + 2); }
// Bank, Mülleimer, Bushaltestelle, Ampel
for (let x = -140; x <= 150; x += 26) { const bn = box(1.8, 0.08, 0.5, M("#7a5434", { roughness: 0.7 })); bn.position.set(x + 7, 0.62, 9.9); CITY.add(bn); const bb = box(1.8, 0.45, 0.06, M("#7a5434")); bb.position.set(x + 7, 0.95, 10.15); CITY.add(bb);
  const bin = cyl(0.25, 0.22, 0.85, M("#2f5d3a", { roughness: 0.6 }), 12); bin.position.set(x + 11, 0.58, 6.9); CITY.add(bin); }
function trafficLight(x, z) { const p = cyl(0.07, 0.07, 3.6, M("#2b2e33"), 8); p.position.set(x, 1.95, z); CITY.add(p); const hb = box(0.32, 0.9, 0.26, M("#1d1f22"), 0.04); hb.position.set(x, 3.9, z); CITY.add(hb);
  const ls = ["#ff3b2f", "#ffb020", "#36d16b"].map((c, k) => { const l = sph(0.09, new THREE.MeshBasicMaterial({ color: "#222" }), 12); l.position.set(x, 4.18 - k * 0.28, z + Math.sign(z || 1) * -0.14); CITY.add(l); l.userData.on = new THREE.Color(c).multiplyScalar(2.2); return l; }); return ls; }
const TLIGHTS = [trafficLight(26, 6.8), trafficLight(34, -6.8), trafficLight(108, 6.8), trafficLight(116, -6.8)];
function updateLights(t, blink) { for (const ls of TLIGHTS) ls.forEach((l, k) => { const on = blink ? k === 1 && Math.sin(t * 6) > 0 : k === 2; l.material.color.copy(on ? l.userData.on : new THREE.Color("#222")); }); }
// Bushaltestelle mit Werbeplakat
const BUSAD = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.25 }));
{ const g = new THREE.Group(); g.position.set(62, 0.15, 9.6); const rf = box(4.2, 0.12, 1.6, M("#2b2e33", { metalness: 0.5 })); rf.position.set(0, 2.6, -0.3); g.add(rf); for (const x of [-2, 2]) { const p = box(0.1, 2.6, 0.1, M("#2b2e33")); p.position.set(x, 1.3, 0.3); g.add(p); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.3), GLASSM); back.position.set(0, 1.35, 0.35); back.rotation.y = Math.PI; g.add(back); BUSAD.position.set(1.2, 1.35, 0.32); BUSAD.rotation.y = Math.PI; g.add(BUSAD);
  const bn = box(2.2, 0.08, 0.45, M("#9aa0a6", { metalness: 0.6 })); bn.position.set(-0.6, 0.5, 0.1); g.add(bn); CITY.add(g); }
// Zeitungen, die über die leere Straße wehen
const PAPERS = []; for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ color: "#efece4", side: THREE.DoubleSide, roughness: 0.9 })); p.castShadow = true; CITY.add(p); PAPERS.push(p); }
function updatePapers(t, on) { PAPERS.forEach((p, k) => { p.visible = on; if (!on) return; const u = t * (1.6 + k * 0.3) + k * 7; p.position.set(((u * 2.2 + k * 9) % 40) - 12 + k * 3, 0.2 + Math.abs(Math.sin(u * 1.7)) * 0.5, -3 + k * 1.3 + Math.sin(u) * 0.8); p.rotation.set(u * 1.3, u * 0.7, u * 2.1); }); }
// ---------- Autos ----------
function makeCar(col, seed) { const g = new THREE.Group(); const pm = new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const body = box(1.85, 0.62, 4.3, pm, 0.22); body.position.y = 0.62; g.add(body); const hood = box(1.75, 0.2, 1.3, pm, 0.1); hood.position.set(0, 0.95, 1.35); g.add(hood);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#1d2733", roughness: 0.05, metalness: 0.6 }); const cab = box(1.62, 0.6, 2.1, glass, 0.22); cab.position.set(0, 1.18, -0.25); g.add(cab); const top = box(1.5, 0.08, 1.7, pm, 0.04); top.position.set(0, 1.5, -0.3); g.add(top);
  const tire = M("#141414", { roughness: 0.85 }), rim = M("#c9ccd0", { metalness: 0.9, roughness: 0.25 });
  for (const [x, z] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) { const w = cyl(0.34, 0.34, 0.24, tire, 18); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); g.add(w); const rm = cyl(0.2, 0.2, 0.25, rim, 12); rm.rotation.z = Math.PI / 2; rm.position.set(x * 1.01, 0.34, z); g.add(rm); }
  for (const x of [-0.6, 0.6]) { const l = box(0.4, 0.12, 0.05, NEON("#fff6dc", 1.1)); l.position.set(x, 0.78, 2.15); g.add(l); const tl = box(0.4, 0.1, 0.05, NEON("#ff2a2a", 0.9)); tl.position.set(x, 0.8, -2.15); g.add(tl); }
  const plate = box(0.5, 0.12, 0.02, M("#f4f4f4")); plate.position.set(0, 0.45, 2.16); g.add(plate);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); CITY.add(g); return g; }
const CARCOL = ["#1f3b63", "#b8bcc2", "#2a2a2c", "#8c1c1c", "#f2f2f0", "#3d5a40", "#5e6b78", "#c46a1c"];
const PARKED = []; { const r = mulberry32(77); for (let x = -150; x < 150; x += 7 + r() * 6) { if (Math.abs(x - 30) < 7 || Math.abs(x - 112) < 7 || Math.abs(x - 62) < 4) continue; const s = r() > 0.5 ? 1 : -1; const c = makeCar(CARCOL[Math.floor(r() * CARCOL.length)]); c.position.set(x, 0, s * 4.7); c.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; PARKED.push(c); } }
// ---------- Riesige Bildschirme (Nachrichten) ----------
const SCREENS = [];
function screenAt(x, y, z, w, h, ry) { const fr = box(w + 0.4, h + 0.4, 0.3, M("#141518", { metalness: 0.6, roughness: 0.4 })); fr.position.set(x, y, z); fr.rotation.y = ry; CITY.add(fr);
  const m = new THREE.MeshBasicMaterial({ color: "#0c0d10", toneMapped: false }); const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, z); s.rotation.y = ry; s.translateZ(0.16); CITY.add(s); SCREENS.push({ mesh: s, m, w, h }); return s; }
screenAt(48, 14, 10.4, 14, 8, Math.PI); screenAt(76, 12, -10.4, 12, 7, 0); screenAt(124, 16, 10.4, 16, 9, Math.PI); screenAt(150, 18.5, 0, 20, 11, -Math.PI / 2); screenAt(20, 13, -10.4, 9, 5.5, 0);
for (const z of [-9, 9]) { const leg = box(0.7, 13, 0.7, M("#2b2e33", { metalness: 0.5, roughness: 0.4 })); leg.position.set(150.3, 6.5, z); leg.castShadow = true; CITY.add(leg); }
// ---------- Hubschrauber ----------
const HELI = new THREE.Group(); CITY.add(HELI);
{ const pm = new THREE.MeshPhysicalMaterial({ color: "#e8eaee", metalness: 0.4, roughness: 0.3, clearcoat: 1 }); const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), pm); body.scale.set(1, 0.95, 1.7); HELI.add(body);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshPhysicalMaterial({ color: "#1b2a3a", roughness: 0.05, metalness: 0.7 })); glass.rotation.x = Math.PI / 2 - 0.3; glass.position.set(0, 0.25, 1.1); HELI.add(glass);
  const tail = cyl(0.18, 0.4, 5.2, pm, 12); tail.rotation.x = Math.PI / 2; tail.position.set(0, 0.35, -4.2); HELI.add(tail); const fin = box(0.1, 1.2, 0.8, M("#c0392b")); fin.position.set(0, 1.0, -6.6); HELI.add(fin);
  const stripe = box(2.86, 0.3, 3.4, M("#c0392b", { roughness: 0.4 })); stripe.position.y = -0.3; stripe.scale.set(0.99, 1, 1); HELI.add(stripe);
  for (const x of [-0.9, 0.9]) { const sk = box(0.08, 0.08, 3.4, M("#333")); sk.position.set(x, -1.55, 0); HELI.add(sk); for (const z of [-0.8, 0.8]) { const st = box(0.06, 0.45, 0.06, M("#333")); st.position.set(x * 0.85, -1.3, z); HELI.add(st); } }
  const mast = cyl(0.1, 0.1, 0.5, M("#333")); mast.position.y = 1.5; HELI.add(mast); const rot = new THREE.Group(); rot.position.y = 1.75; HELI.add(rot); HELI.userData.rot = rot;
  for (let k = 0; k < 4; k++) { const b = box(5.2, 0.04, 0.28, M("#1a1a1a")); b.position.x = 2.6; const p = new THREE.Group(); p.rotation.y = k * Math.PI / 2; p.add(b); rot.add(p); }
  const blur = new THREE.Mesh(new THREE.CircleGeometry(5.3, 40), new THREE.MeshBasicMaterial({ color: "#222", transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); blur.rotation.x = -Math.PI / 2; rot.add(blur);
  const tr = new THREE.Group(); tr.position.set(0.2, 1.0, -6.6); HELI.add(tr); HELI.userData.tr = tr; for (let k = 0; k < 2; k++) { const b = box(0.04, 1.3, 0.12, M("#1a1a1a")); b.rotation.x = k * Math.PI / 2; tr.add(b); }
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (c) => { c.fillStyle = "#c0392b"; c.fillRect(0, 0, 256, 64); c.fillStyle = "#fff"; c.font = 'bold 44px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("NEWS 24", 128, 34); }), transparent: true }));
  for (const s of [1, -1]) { const l = lbl.clone(); l.position.set(s * 1.42, 0.1, -0.4); l.rotation.y = s * Math.PI / 2; HELI.add(l); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 22, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.y = -11.5; HELI.add(cone); HELI.userData.cone = cone;
  HELI.traverse((o) => { if (o.isMesh && o !== cone) o.castShadow = true; }); }
function heliAt(t, p, yaw) { HELI.position.copy(p); HELI.rotation.set(0.12 + Math.sin(t * 0.9) * 0.03, yaw, Math.sin(t * 0.7) * 0.05); HELI.userData.rot.rotation.y = t * 31; HELI.userData.tr.rotation.x = t * 45; }
// ---------- Schlafzimmer (hinter dem Fenster im Heimhaus) ----------
const ROOM = new THREE.Group(); CITY.add(ROOM);
{ const y0 = ROOMY, wallM = M("#e8e1d4", { roughness: 0.9 }), floorM = M("#9b7350", { roughness: 0.6 });
  const fl = box(8, 0.1, 5.6, floorM); fl.position.set(0, y0 + 0.05, 13.4); fl.receiveShadow = true; ROOM.add(fl); const ce = box(8, 0.1, 5.6, wallM); ce.position.set(0, y0 + 3.25, 13.4); ROOM.add(ce);
  for (const x of [-3.95, 3.95]) { const w = box(0.1, 3.3, 5.6, wallM); w.position.set(x, y0 + 1.65, 13.4); w.receiveShadow = true; ROOM.add(w); } const bw = box(8, 3.3, 0.1, wallM); bw.position.set(0, y0 + 1.65, 16.15); ROOM.add(bw);
  const bed = box(2.0, 0.5, 2.4, M("#f1f1f1", { roughness: 0.95 }), 0.12); bed.position.set(-2.4, y0 + 0.45, 14.6); bed.castShadow = true; ROOM.add(bed); const blanket = box(2.05, 0.18, 1.6, M("#3b5f8f", { roughness: 0.95 }), 0.08); blanket.position.set(-2.4, y0 + 0.75, 14.2); blanket.rotation.z = 0.05; ROOM.add(blanket);
  const pillow = box(1.2, 0.2, 0.5, M("#fafafa"), 0.1); pillow.position.set(-2.4, y0 + 0.8, 15.5); ROOM.add(pillow); const hb = box(2.1, 1.2, 0.12, M("#6b4a33")); hb.position.set(-2.4, y0 + 0.8, 15.9); ROOM.add(hb);
  const ns = box(0.6, 0.6, 0.5, M("#6b4a33"), 0.03); ns.position.set(-0.9, y0 + 0.35, 15.6); ROOM.add(ns);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ map: canvasTex(220, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#111"); g.addColorStop(1, "#3a1a5a"); c.fillStyle = g; c.fillRect(0, 0, 220, 300); c.fillStyle = "#ff4fa3"; c.font = 'bold 40px "Lilita One"'; c.textAlign = "center"; c.fillText("GAMING", 110, 60); c.fillStyle = "#4fd1ff"; c.beginPath(); c.arc(110, 170, 60, 0, 7); c.fill(); }) })); poster.position.set(1.8, y0 + 1.9, 16.08); poster.rotation.y = Math.PI; ROOM.add(poster);
  const desk = box(1.6, 0.08, 0.7, M("#d8d2c8")); desk.position.set(2.6, y0 + 0.78, 15.6); ROOM.add(desk); const mon = box(0.9, 0.55, 0.05, M("#111")); mon.position.set(2.6, y0 + 1.15, 15.85); ROOM.add(mon);
  const rl = new THREE.PointLight("#ffe2c0", 9, 9); rl.position.set(0, y0 + 2.9, 14); ROOM.add(rl); }
// Wecker (Nahaufnahme): Ziffern als Canvas
const CLOCKC = document.createElement("canvas"); CLOCKC.width = 256; CLOCKC.height = 96; const CLOCKT = new THREE.CanvasTexture(CLOCKC);
const CLOCK = new THREE.Group(); { const b = box(0.36, 0.16, 0.12, M("#1a1a1c", { roughness: 0.4 }), 0.03); CLOCK.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshBasicMaterial({ map: CLOCKT, toneMapped: false })); s.position.z = -0.062; s.rotation.y = Math.PI; CLOCK.add(s); CLOCK.position.set(-0.9, ROOMY + 0.73, 15.55); ROOM.add(CLOCK); }
function drawClock(on) { const c = CLOCKC.getContext("2d"); c.fillStyle = "#050505"; c.fillRect(0, 0, 256, 96); c.fillStyle = on ? "#ff3030" : "#5a0f0f"; c.font = 'bold 78px monospace'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("07:00", 128, 52); CLOCKT.needsUpdate = true; }
drawClock(true);
// ---------- Versteck: Abstellkammer (unter der Stadt, y = -200) ----------
const HIDE = new THREE.Group(); HIDE.position.set(0, -200, 0); CITY.add(HIDE);
const BULB = new THREE.Group(); const BULBL = new THREE.PointLight("#ffcf8a", 7, 7, 1.6); BULBL.castShadow = true; BULBL.shadow.mapSize.set(1024, 1024);
{ const wm = M("#6d665c", { roughness: 0.95 }); const fl = box(3.6, 0.1, 3.2, M("#4a4038", { roughness: 0.95 })); fl.receiveShadow = true; HIDE.add(fl);
  for (const [x, z, w, d] of [[-1.8, 0, 0.1, 3.2], [1.8, 0, 0.1, 3.2], [0, -1.6, 3.6, 0.1], [0, 1.6, 3.6, 0.1]]) { const wl = box(w, 2.8, d, wm); wl.position.set(x, 1.4, z); wl.receiveShadow = true; HIDE.add(wl); } const ce = box(3.6, 0.1, 3.2, wm); ce.position.y = 2.8; HIDE.add(ce);
  const shelf = box(1.4, 0.05, 0.4, M("#7a5a3a")); for (const y of [0.9, 1.5, 2.1]) { const s = shelf.clone(); s.position.set(-1.0, y, -1.38); HIDE.add(s); }
  for (let k = 0; k < 6; k++) { const b = box(0.2, 0.3, 0.2, M(["#d33", "#36c", "#fc3", "#3a3", "#eee", "#a5f"][k], { roughness: 0.5 })); b.position.set(-1.5 + (k % 3) * 0.4, 1.08 + Math.floor(k / 3) * 0.6, -1.38); HIDE.add(b); }
  const mop = cyl(0.025, 0.025, 1.5, M("#a07a4a")); mop.position.set(1.45, 0.8, -1.3); mop.rotation.z = 0.15; HIDE.add(mop); const mh = box(0.3, 0.12, 0.3, M("#ddd")); mh.position.set(1.36, 0.1, -1.3); HIDE.add(mh);
  const bucket = cyl(0.22, 0.18, 0.35, M("#2a6ecf", { roughness: 0.5 })); bucket.position.set(1.2, 0.22, -0.9); HIDE.add(bucket);
  for (let k = 0; k < 4; k++) { const p = box(0.45, 0.06, 0.45, M("#c8a678", { roughness: 0.9 })); p.position.set(0.7 + (k % 2) * 0.15, 0.08 + k * 0.065, 0.6 - k * 0.05); p.rotation.y = k * 0.3; HIDE.add(p); }
  // Strichliste (3 Tage) an der Wand
  for (let k = 0; k < 3; k++) { const s = box(0.05, 0.42, 0.02, M("#f6f3ea")); s.position.set(0.85 + k * 0.14, 1.45, -1.53); s.rotation.z = (k - 1) * 0.06; HIDE.add(s); }
  const door = box(0.95, 2.1, 0.06, M("#5a4636", { roughness: 0.8 })); door.position.set(0, 1.05, 1.56); HIDE.add(door); const gap = box(0.95, 0.04, 0.02, NEON("#ffe9c0", 1.4)); gap.position.set(0, 0.03, 1.52); HIDE.add(gap); HIDE.userData.gap = gap; HIDE.userData.door = door;
  const cord = box(0.01, 0.6, 0.01, M("#111")); cord.position.y = -0.3; BULB.add(cord); const bb = sph(0.06, NEON("#ffd9a0", 2.2), 12); bb.position.y = -0.62; BULB.add(bb); BULBL.position.y = -0.65; BULB.add(BULBL); BULB.position.set(0, 2.75, 0); HIDE.add(BULB);
  const hl = new THREE.HemisphereLight("#6b5a48", "#201812", 0.25); hl.position.y = 2; HIDE.add(hl); }
// ---------- Vorstadt hinter der Hauptstraße (bunte Einfamilienhäuser, Gärten, Bäume) ----------
{ const grass = new THREE.Mesh(new THREE.PlaneGeometry(900, 700), new THREE.MeshStandardMaterial({ color: "#6fae4a", roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.position.set(20, -0.03, 0); grass.receiveShadow = true; CITY.add(grass);
  for (const x0 of [30, 112]) { const sr = new THREE.Mesh(new THREE.PlaneGeometry(8, 300), new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 })); sr.rotation.x = -Math.PI / 2; sr.position.set(x0, -0.01, 0); CITY.add(sr); }
  const ins = instancer(CITY), r = mulberry32(4711); const HC = ["#f7a8b8", "#9fd8c8", "#a8c8f0", "#ffd36e", "#c9b0f0", "#ffb27a", "#b8e08a", "#f4f1ea", "#8fd0f0", "#f0c8e0"], RC = ["#c0392b", "#3d4450", "#7a3a2e", "#2e5a8a", "#5b3a30", "#33402f"];
  const wallM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85 }), roofM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85 }), winM = M("#2c4766", { roughness: 0.15, metalness: 0.4 }), trimM = M("#f7f5f0"), doorM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.6 });
  const leafM = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.9 }), LEAF = new THREE.IcosahedronGeometry(1, 1), TRUNK = new THREE.CylinderGeometry(0.7, 1, 1, 8);
  for (const side of [1, -1]) for (let row = 0; row < 4; row++) { const z = side * (34 + row * 22); for (let x = -180; x < 175; x += 15 + r() * 4) {
    if (Math.abs(x - 30) < 9 || Math.abs(x - 112) < 9) continue; if (x > 150 && side < 0 && row < 3) continue;
    const w = 8 + r() * 3, h = 4.2 + (r() < 0.4 ? 3 : 0), d = 7 + r() * 2, ry = side > 0 ? Math.PI : 0, fz = z - side * d / 2;
    ins.add("hw", UBOX, wallM, V(x, h / 2, z), QY(0), V(w, h, d), HC[Math.floor(r() * HC.length)]);
    ins.add("hr", GABLE, roofM, V(x, h, z), QY(0), V(w + 0.8, 2.6, d + 0.8), RC[Math.floor(r() * RC.length)]);
    for (const wx of [-w * 0.28, w * 0.28]) { ins.add("hwin", UBOX, winM, V(x + wx, h * 0.6, fz - side * 0.03), null, V(1.3, 1.2, 0.1)); ins.add("htr", UBOX, trimM, V(x + wx, h * 0.6, fz - side * 0.01), null, V(1.5, 1.4, 0.06)); }
    ins.add("hd", UBOX, doorM, V(x, 1.0, fz - side * 0.03), null, V(1.0, 2.0, 0.1), ["#c0392b", "#2e5a8a", "#2f6a2c", "#f4f1ea", "#ffd36e"][Math.floor(r() * 5)]);
    ins.add("hdw", UBOX, M("#9b978f", { roughness: 0.95 }), V(x + w * 0.35, 0.0, fz - side * 4), null, V(3, 0.04, 8));
    for (let k = 0; k < 2; k++) { const tx = x + (r() - 0.5) * 12, tz = z - side * (6.5 + r() * 3), s = 0.8 + r() * 0.6; ins.add("tt", TRUNK, M("#5b4433"), V(tx, 1.2 * s, tz), null, V(0.25 * s, 2.4 * s, 0.25 * s));
      ins.add("tl", LEAF, leafM, V(tx, 3.2 * s, tz), null, V(1.8 * s, 1.6 * s, 1.8 * s), ["#3d7a34", "#4a8a3a", "#2f6a2c", "#5a9440"][Math.floor(r() * 4)]); } } }
  const ims = ins.flush(); for (const k in ims) { ims[k].castShadow = true; ims[k].receiveShadow = true; } }
// ---------- Riesenrad am Ende der Straße (dreht sich langsam) ----------
const WHEEL = new THREE.Group(); WHEEL.position.set(205, 0, -26); CITY.add(WHEEL);
const WROT = new THREE.Group(); WROT.position.y = 36; WHEEL.add(WROT); const WGOND = [];
{ const R = 31, steel = M("#f4f2ee", { metalness: 0.3, roughness: 0.4 }), red = M("#d8343f", { metalness: 0.2, roughness: 0.45 });
  for (const z of [-2.2, 2.2]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.35, 8, 96), red); rim.position.z = z; WROT.add(rim); const rim2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.22, 8, 64), steel); rim2.position.z = z; WROT.add(rim2);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; const sp = box(0.22, R, 0.22, steel); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - Math.PI / 2; WROT.add(sp); } }
  const hub = cyl(1.6, 1.6, 5.4, red, 20); hub.rotation.x = Math.PI / 2; WROT.add(hub);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 8, 6), NEON("#ffe9a8", 1.6), 96 * 2); let bi = 0; const m4 = new THREE.Matrix4();
  for (const z of [-2.5, 2.5]) for (let k = 0; k < 96; k++) { const a = (k / 96) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * R, Math.sin(a) * R, z); bulbs.setMatrixAt(bi++, m4); } WROT.add(bulbs);
  const GC = ["#ffd23a", "#3a9bff", "#ff5c8a", "#4fd17a", "#b07aff", "#ff8a2a"];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const piv = new THREE.Group(); piv.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); WROT.add(piv);
    const gm = M(GC[k % GC.length], { roughness: 0.4 }); const cab = box(3.0, 2.4, 3.4, gm, 0.4); cab.position.y = -2.4; piv.add(cab); const rf = box(3.4, 0.35, 3.8, M("#f4f2ee"), 0.15); rf.position.y = -1.0; piv.add(rf);
    const win = box(3.05, 0.9, 3.45, M("#1b2a3c", { roughness: 0.1, metalness: 0.5 }), 0.1); win.position.y = -2.0; piv.add(win); const rod = box(0.15, 1.2, 0.15, steel); rod.position.y = -0.5; piv.add(rod); WGOND.push(piv); }
  for (const z of [-4.5, 4.5]) for (const s of [-1, 1]) { const len = Math.hypot(18, 36); const leg = box(0.9, len, 0.9, steel); leg.position.set(s * 9, 18, z); leg.rotation.z = -s * Math.atan2(18, 36); WHEEL.add(leg); }
  const base = box(26, 1.2, 14, M("#3a3d42")); base.position.y = 0.6; WHEEL.add(base);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 116, (c) => { c.fillStyle = "#d8343f"; c.fillRect(0, 0, 512, 116); c.fillStyle = "#ffe14a"; c.font = 'bold 80px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("RIESENRAD", 256, 62); }), toneMapped: false })); sg.position.set(0, 3.6, 7.2); WHEEL.add(sg);
  WHEEL.rotation.y = -Math.PI / 2 + 0.35; WHEEL.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
// ---------- Heißluftballons ----------
const BALLOONS = [];
{ const bt = (a, b) => canvasTex(256, 256, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? a : b; c.fillRect((k * w) / 8, 0, w / 8 + 1, h); } c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(0, h * 0.45, w, h * 0.06); });
  [[60, 58, -85, "#ff4f5a", "#ffd23a"], [-40, 72, 70, "#3a9bff", "#ffffff"], [140, 50, 60, "#4fd17a", "#ff8a2a"], [10, 88, -150, "#b07aff", "#ffe14a"]].forEach(([x, y, z, a, b], i) => {
    const g = new THREE.Group(); const env = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 24), new THREE.MeshStandardMaterial({ map: bt(a, b), roughness: 0.6 })); env.scale.set(1, 1.18, 1); g.add(env);
    const neck = cyl(3.2, 1.6, 4, new THREE.MeshStandardMaterial({ map: bt(a, b), roughness: 0.6 }), 16); neck.position.y = -8.8; g.add(neck);
    const bas = box(2.4, 1.8, 2.4, M("#8a5a2a", { roughness: 0.9 }), 0.15); bas.position.y = -14.5; g.add(bas); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rp = box(0.06, 4.2, 0.06, M("#3a2a1a")); rp.position.set(sx * 1.3, -12, sz * 1.3); g.add(rp); }
    g.position.set(x, y, z); g.userData = { x, y, z, ph: i * 1.7 }; CITY.add(g); BALLOONS.push(g); }); }
function updateFun(t) { WROT.rotation.z = t * 0.06; WGOND.forEach((p) => (p.rotation.z = -WROT.rotation.z)); BALLOONS.forEach((b) => { const u = b.userData; b.position.set(u.x + t * 0.35, u.y + Math.sin(t * 0.4 + u.ph) * 1.2, u.z); b.rotation.y = t * 0.05 + u.ph; }); }
// ---------- Besetzung: Held, Frauen, Menschenmenge, Porträt ----------
// Welt-Rotations-Helfer für Knochen
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
function boneDir(b) { const c = b.children.find((o) => o.isBone); b.getWorldPosition(_v); (c ? c.getWorldPosition(_v2) : _v2.copy(_v).add(V(0, 0.1, 0).applyQuaternion(b.getWorldQuaternion(_q)))); return _v2.sub(_v).normalize().clone(); }
function aimBone(b, dir, k = 1) { const from = boneDir(b), to = dir.clone().normalize(); const d = new THREE.Quaternion().setFromUnitVectors(from, to); if (k < 1) d.slerp(new THREE.Quaternion(), 1 - k);
  const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
function rotWorld(b, axis, ang) { const d = new THREE.Quaternion().setFromAxisAngle(axis, ang); const w = b.getWorldQuaternion(_q).premultiply(d); const pw = b.parent.getWorldQuaternion(_q2).invert(); b.quaternion.copy(pw.multiply(w)); b.updateMatrixWorld(true); }
const yawDir = (yaw, x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw); // lokale Richtung (x rechts? z vorn) → Welt
// Anhängen im Figuren-Rahmen (Welt-Achsen in Ruhepose): pos relativ zum Knochen in Metern, y oben, z vorn
function attach(bone, obj, pos, rot) { bone.updateMatrixWorld(true); const s = bone.getWorldScale(new THREE.Vector3()).x; const g = new THREE.Group(); g.scale.setScalar(1 / s);
  g.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert()); g.add(obj); obj.position.copy(pos); if (rot) obj.rotation.copy(rot); bone.add(g); return g; }
const wpos = (o) => o.getWorldPosition(new THREE.Vector3());
function rbByName(a, n) { let r = null; a.root.traverse((o) => { if (o.name === n) r = o; }); return r; }
// Handy in die rechte Hand: Rückseite auf der Handfläche, Bildschirm zeigt in Richtung Handflächen-Normale
function attachPhone(a, ph, side = "Right") { a.root.updateMatrixWorld(true); const h = a.bones[side + "Hand"]; const hp = wpos(h), mid = wpos(a.bones[side + "HandMiddle1"]), ix = wpos(a.bones[side + "HandIndex1"]), pk = wpos(a.bones[side + "HandPinky1"]);
  const dir = mid.clone().sub(hp).normalize(); let nrm = ix.clone().sub(pk).cross(dir).normalize(); if (side === "Left") nrm.negate(); nrm.multiplyScalar(PHONE_FLIP);
  const x = dir.clone().cross(nrm).normalize(); const m = new THREE.Matrix4().makeBasis(x, dir, nrm); const rq = new THREE.Quaternion().setFromRotationMatrix(m);
  const off = dir.clone().multiplyScalar(0.11).add(nrm.clone().multiplyScalar(0.14)); const g = attach(h, ph, off); ph.quaternion.copy(rq); return g; }
const PHONE_FLIP = 1;
// ---------- Held (Klötzchen: blauer Hoodie mit Blitz, Jeans, Sneaker) ----------
const HERO = actor(G_HERO, CL_H); CITY.add(HERO.g); HERO.root.updateMatrixWorld(true);
// Verkleidung als Klötzchen (Einheiten des Kopfes: Würfel 0.86, Mitte = 0)
const HC = HERO.root.getObjectByName("headC");
const SHADES = new THREE.Group(); { const dm = M("#050507", { roughness: 0.08, metalness: 0.7 }); const l = box(0.8, 0.17, 0.05, dm, 0.02); l.position.set(0, 0.07, 0.47); SHADES.add(l); for (const s of [-1, 1]) { const arm = box(0.05, 0.05, 0.5, M("#050507"), 0.01); arm.position.set(s * 0.43, 0.09, 0.22); SHADES.add(arm); } }
const BEARD = new THREE.Group(); { const hm = M("#3a2214", { roughness: 0.9 }); const b1 = box(0.8, 0.32, 0.12, hm, 0.05); b1.position.set(0, -0.27, 0.45); BEARD.add(b1); const m1 = box(0.44, 0.09, 0.06, hm, 0.02); m1.position.set(0, -0.12, 0.47); BEARD.add(m1); for (const s of [-1, 1]) { const sb = box(0.08, 0.4, 0.4, hm, 0.02); sb.position.set(s * 0.44, -0.12, 0.2); BEARD.add(sb); } }
const HAT = new THREE.Group(); { const cm = M("#c8282e", { roughness: 0.75 }); const c1 = box(0.96, 0.26, 0.96, cm, 0.06); c1.position.set(0, 0.54, 0); HAT.add(c1); const c2 = box(0.72, 0.06, 0.42, cm, 0.02); c2.position.set(0, 0.44, 0.6); HAT.add(c2); const c3 = box(0.98, 0.06, 0.98, M("#f4f2ee"), 0.02); c3.position.set(0, 0.42, 0); HAT.add(c3); }
HC.add(SHADES, BEARD, HAT);
const PHONE = new THREE.Group(); { const b = box(0.075, 0.155, 0.009, M("#111216", { metalness: 0.6, roughness: 0.3 }), 0.008); PHONE.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ color: new THREE.Color("#9fd0ff").multiplyScalar(1.3), toneMapped: false })); s.position.z = 0.0055; PHONE.add(s); PHONE.userData.screen = s; }
PHONE.scale.setScalar(1.9);
attachPhone(HERO, PHONE);
const QUIFF = HERO.root.getObjectByName("quiffTop");
function heroLook(disguise, phone) { if (QUIFF) QUIFF.visible = !disguise; HAT.visible = !!disguise; BEARD.visible = !!disguise; SHADES.visible = !!disguise; PHONE.visible = !!phone; }
heroLook(false, false);
const headPos = (a) => { const l = rbByName(a, "Bip01_LEye"), r = rbByName(a, "Bip01_REye"); return l && r ? wpos(l).add(wpos(r)).multiplyScalar(0.5).add(V(0, -0.02, 0)) : a.bones.Head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.08, 0)); };
// ---------- Frauen: 13 verschiedene Klötzchen-Frauen (eigene Frisuren, Outfits, Accessoires, Körperformen) ----------
const NWM = G_WOMEN.length; const WORDER = [0, 4, 11, 2, 7, 9, 1, 12, 5, 8, 3, 10, 6];
function woman(k, m = WORDER[k % NWM]) { const a = actor(G_WOMEN[m], CL_WS[m], 0.95 + hash(k, 3) * 0.08); CITY.add(a.g); a.k = k; a.m = m; return a; }
const WOMEN = Array.from({ length: 34 }, (_, k) => woman(k));
const WPHONES = WOMEN.map((w, k) => { const p = PHONE.clone(); p.scale.setScalar(1.9); p.visible = k % 3 === 0; attachPhone(w, p); return p; });
// ---------- Porträt + Sprite-Atlas (in den Haupt-Canvas gerendert, dann kopiert) ----------
function snapCanvas(scene, cam, w, h, bg) { renderer.setRenderTarget(null); renderer.setScissorTest(true); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); const ob = scene.background; scene.background = bg ? new THREE.Color(bg) : ob;
  renderer.render(scene, cam); scene.background = ob; renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h); return c; }
const STUDIO = new THREE.Scene(); STUDIO.environment = ENV; STUDIO.environmentIntensity = 0.6; { const k = new THREE.DirectionalLight("#fff0e0", 2.4); k.position.set(1.5, 2.5, 3); STUDIO.add(k); const f = new THREE.DirectionalLight("#a8c8ff", 1.0); f.position.set(-2, 1, 1); STUDIO.add(f); STUDIO.add(new THREE.HemisphereLight("#fff", "#555", 0.5)); }
let PORTRAIT;
{ const h = actor(G_HERO, CL_H); STUDIO.add(h.g); h.pose("idle", 0.4); h.face(0.15, 0.85); h.root.updateMatrixWorld(true);
  const hp = headPos(h); const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 50); cam.position.set(hp.x + 0.1, hp.y + 0.02, hp.z + 1.45); cam.lookAt(hp.x, hp.y - 0.02, hp.z);
  PORTRAIT = snapCanvas(STUDIO, cam, 512, 512, "#3b6fb6"); STUDIO.remove(h.g); }
const ATLAS = document.createElement("canvas"); const AC = 128, AR = 256, NF = 8, NV = 3, NVAR = 8; ATLAS.width = AC * NF; ATLAS.height = AR * NV * NVAR;
{ const ac = ATLAS.getContext("2d"); const cam = new THREE.OrthographicCamera(-0.6, 0.6, 2.2, -0.2, 0.1, 30);
  for (let vr = 0; vr < NVAR; vr++) { const w = woman(0, [1, 2, 3, 5, 6, 8, 10, 11][vr]); CITY.remove(w.g); STUDIO.add(w.g);
    for (let v = 0; v < NV; v++) { const ang = [0, Math.PI / 2, Math.PI][v]; cam.position.set(Math.sin(ang) * 6, 0, Math.cos(ang) * 6); cam.lookAt(0, 0, 0);
      for (let f = 0; f < NF; f++) { w.pose("run", (f / NF) * w.acts.run.getClip().duration); const c = snapCanvas(STUDIO, cam, AC * 2, AR * 2, "#ff00ff"); const cx = c.getContext("2d"); const id = cx.getImageData(0, 0, c.width, c.height), d = id.data;
        for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; const key = Math.min(r, b) - g; if (key > 90) d[i + 3] = 0; else if (key > 40) { d[i + 3] = 255 * (1 - (key - 40) / 50); d[i] = Math.min(r, g + 40); d[i + 2] = Math.min(b, g + 40); } }
        cx.putImageData(id, 0, 0); ac.drawImage(c, f * AC, (vr * NV + v) * AR, AC, AR); } } STUDIO.remove(w.g); } }
const ATLAST = new THREE.CanvasTexture(ATLAS); ATLAST.colorSpace = THREE.SRGBColorSpace; ATLAST.repeat.set(1 / NF, 1 / (NV * NVAR));
const CROWD = []; { const r = mulberry32(909); for (let i = 0; i < 300; i++) { const m = new THREE.SpriteMaterial({ map: ATLAST.clone(), transparent: true, alphaTest: 0.3, fog: true }); m.map.repeat.set(1 / NF, 1 / (NV * NVAR)); const s = new THREE.Sprite(m); s.center.set(0.5, 0.2 / 2.4); const sc = 0.96 + r() * 0.1; s.scale.set(1.2 * sc, 2.4 * sc, 1); s.userData = { lane: -5.6 + r() * 11.2 + (r() < 0.25 ? (r() < 0.5 ? 4.5 : -4.5) : 0), lag: 14 + r() * 60, ph: r() * 8, vr: Math.floor(r() * NVAR), sp: 0.9 + r() * 0.2 }; s.visible = false; CITY.add(s); CROWD.push(s); } }
function spriteFrame(s, f, heading) { // heading: Laufrichtung (Welt-Yaw); Ansicht nach Kamerawinkel
  const dx = camera.position.x - s.position.x, dz = camera.position.z - s.position.z; let a = Math.atan2(dx, dz) - heading; a = Math.atan2(Math.sin(a), Math.cos(a));
  const v = Math.abs(a) < Math.PI / 4 ? 0 : Math.abs(a) > (3 * Math.PI) / 4 ? 2 : 1; const flip = v === 1 && a < 0;
  const m = s.material.map; const row = s.userData.vr * NV + v; m.offset.set(((Math.floor(f) % NF) + (flip ? 1 : 0)) / NF, 1 - (row + 1) / (NV * NVAR)); m.repeat.x = (flip ? -1 : 1) / NF; }
// ---------- Plakate + Bildschirm-Inhalte mit dem Gesicht ----------
function posterTex(kind) { return canvasTex(512, 720, (c, w, h) => { const bg = ["#d81e3a", "#ffe14a", "#1d1f24", "#ff5fa2"][kind]; c.fillStyle = bg; c.fillRect(0, 0, w, h); c.drawImage(PORTRAIT, 36, 120, 440, 440);
  c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(36, 120, 440, 440); c.textAlign = "center"; c.fillStyle = kind === 1 ? "#1d1f24" : "#fff";
  c.font = 'bold 74px "Lilita One"'; c.fillText(["LETZTER MANN", "HEIRATE MICH!", "GESUCHT", "SINGLE?! 💍"][kind], w / 2, 92); c.font = 'bold 50px "Lilita One"'; c.fillText(["DER WELT GEFUNDEN!", "Bitte meld dich 💌", "Belohnung: ❤️❤️❤️", "Ruf an: 0800-MANN"][kind], w / 2, 640); }); }
const POSTERS = []; { const r = mulberry32(55); for (let k = 0; k < 18; k++) { const x = 40 + k * 2.1 + r() * 0.4; const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.83), new THREE.MeshStandardMaterial({ map: posterTex(k % 4), roughness: 0.6 })); p.position.set(x, 2.35 + (k % 3 === 1 ? 0.25 : 0), 10.44); p.rotation.set(0, Math.PI, (r() - 0.5) * 0.08); CITY.add(p); POSTERS.push(p); }
  for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.83), new THREE.MeshStandardMaterial({ map: posterTex((k + 1) % 4), roughness: 0.6 })); p.position.set(120 + k * 2.2, 2.4, -10.44); p.rotation.z = (r() - 0.5) * 0.08; CITY.add(p); POSTERS.push(p); } }
const NEWS = canvasTex(1024, 576, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b1c3d"); g.addColorStop(1, "#14306b"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.drawImage(PORTRAIT, 40, 70, 400, 400); c.strokeStyle = "#ffd23a"; c.lineWidth = 8; c.strokeRect(40, 70, 400, 400);
  c.fillStyle = "#d81e3a"; c.fillRect(470, 80, 520, 90); c.fillStyle = "#fff"; c.font = 'bold 72px "Lilita One"'; c.textBaseline = "middle"; c.fillText("EILMELDUNG", 495, 128);
  c.font = 'bold 66px "Lilita One"'; c.fillStyle = "#fff"; c.fillText("LETZTER MANN", 475, 245); c.fillText("DER WELT", 475, 320); c.fillStyle = "#ffd23a"; c.fillText("GEFUNDEN!", 475, 395);
  c.fillStyle = "#d81e3a"; c.fillRect(0, 490, w, 86); c.fillStyle = "#fff"; c.font = 'bold 44px "Lilita One"'; c.fillText("LIVE  •  +++ ER IST SINGLE +++ ALLE SENDER BERICHTEN +++", 24, 535);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(w - 60, 40, 14, 0, 7); c.fill(); c.font = 'bold 34px "Lilita One"'; c.fillText("LIVE", w - 150, 42); });
NEWS.wrapS = THREE.RepeatWrapping;
BUSAD.material.map = posterTex(1); BUSAD.material.emissiveMap = BUSAD.material.map; BUSAD.material.needsUpdate = true;
function screensOn(t, t0) { SCREENS.forEach((s, k) => { const u = t - t0 - k * 0.12; if (u < 0) { s.m.map = null; s.m.color.set("#0c0d10"); s.m.needsUpdate = true; return; }
    const fl = u < 0.45 ? (Math.sin(u * 90) > 0 ? 1 : 0.15) : 1; if (!s.m.map) { s.m.map = NEWS; s.m.needsUpdate = true; } s.m.color.setScalar(1.15 * fl); }); }
// ---------- Tag 3: zwei falsche „Männer“ (Perücke + Mütze + angeklebter Bart) ----------
const FAKE = G_FAKE.map((g, i) => { const a = actor(g, CL_FS[i]); CITY.add(a.g); a.g.visible = false; const hc = a.root.getObjectByName("headC");
  const hm = M(["#3a2214", "#2a1c12"][i], { roughness: 0.9 }); const top = new THREE.Group(), bd = new THREE.Group();
  const wig1 = box(0.92, 0.22, 0.92, hm, 0.04); wig1.position.set(0, 0.48, -0.01); top.add(wig1); const wig2 = box(0.92, 0.5, 0.2, hm, 0.04); wig2.position.set(0, 0.22, -0.37); top.add(wig2);
  if (i === 0) { const cm = M("#1d1f24", { roughness: 0.7 }); const c1 = box(0.96, 0.26, 0.96, cm, 0.06); c1.position.set(0, 0.56, 0); top.add(c1); const c2 = box(0.72, 0.06, 0.42, cm, 0.02); c2.position.set(0, 0.46, -0.6); top.add(c2); }
  else { const bm = M("#7d8790", { roughness: 0.95 }); const b1 = box(0.98, 0.34, 0.98, bm, 0.08); b1.position.set(0, 0.56, 0); top.add(b1); const b2 = box(1.0, 0.12, 1.0, M("#5d666e"), 0.04); b2.position.set(0, 0.4, 0); top.add(b2); }
  const b1 = box(0.8, 0.34, 0.12, hm, 0.05); b1.position.set(0, -0.27, 0.45); bd.add(b1); const m1 = box(0.46, 0.1, 0.06, hm, 0.02); m1.position.set(0, -0.12, 0.475); bd.add(m1);
  for (const s of [-1, 1]) { const sb = box(0.08, 0.42, 0.4, hm, 0.02); sb.position.set(s * 0.44, -0.12, 0.2); bd.add(sb); }
  hc.add(top, bd); a.dis = { top, bd }; a.hairG = a.root.getObjectByName("hairG"); a.lashes = []; a.root.traverse((o) => { if (o.name === "lash") a.lashes.push(o); });
  a.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return a; });
// u: 0 = verkleidet, 0..1 = Perücke/Bart fliegen weg, ≥1 = echt (lange Haare)
function fakeLook(a, u, k) { const { top, bd } = a.dis; const on = u < 1; top.visible = bd.visible = on; a.hairG.visible = u > 0; a.lashes.forEach((l) => (l.visible = u > 0));
  const s = k ? -1 : 1, e = clamp(u); top.position.set(s * e * 0.6, e * 1.6 - e * e * 0.4, -e * 0.3); top.rotation.set(-e * 1.2, 0, s * e * 2.2);
  bd.position.set(s * e * 0.5, -e * 1.4 - e * e * 1.2, e * 0.6); bd.rotation.set(e * 2.0, 0, -s * e * 1.4); }
// ---------- Inszenierung: alles als reine Funktion von t ----------
const UP = V(0, 1, 0);
const fwd = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));
const lookUp = (b, yaw, a) => rotWorld(b, fwd(yaw).cross(UP), a);
const turnHead = (b, a) => rotWorld(b, UP, a);
const heroRunX = (t) => 52 + 9.4 * (t - T.chase);
const HOOKT = (t) => 33.6 + t * 0.55;          // Hook = Vorgriff auf die Jagd
const mouthAt = (t, who = "H") => { const s = TALK.find((q) => q.who === who && t >= q.s - 0.02 && t <= q.e + 0.05); return s ? clamp((MOUTH[Math.floor(t * 30)] || 0) * 1.1) : 0; };
const HOOKP = V(0, 0, 0); let heroX = 0;
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 50, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
function hand(t, amp, seed = 1) { camera.position.x += (Math.sin(t * 1.7 + seed) * 0.6 + Math.sin(t * 3.1 + seed) * 0.4) * amp; camera.position.y += (Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.7) * 0.4) * amp; }
function shakeCam(t, amp) { camera.position.x += (Math.sin(t * 41) + Math.sin(t * 67)) * amp; camera.position.y += (Math.sin(t * 53) + Math.sin(t * 29)) * amp; }
// ---------- Held ----------
const HATFLY = SHADES.clone(); HATFLY.scale.setScalar(0.6 * 1.3); HATFLY.visible = false; CITY.add(HATFLY);
// ---------- Tag 3: Grill + Käfig in der Vorstadt-Seitenstraße (x = 30) ----------
const GRILL = new THREE.Group(); GRILL.position.set(30, 0, 47.2); CITY.add(GRILL); const SMOKE = [];
{ const bm = M("#1d1f24", { metalness: 0.5, roughness: 0.4 }); const b = box(1.1, 0.42, 0.62, bm, 0.08); b.position.y = 0.92; GRILL.add(b);
  for (const [x, z] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) { const l = box(0.06, 0.75, 0.06, bm, 0.01); l.position.set(x, 0.38, z); GRILL.add(l); }
  const coal = box(1.0, 0.04, 0.52, NEON("#ff7a2a", 1.3)); coal.position.y = 1.12; GRILL.add(coal);
  for (let k = 0; k < 5; k++) { const w = cyl(0.045, 0.045, 0.34, M("#9a4a2a", { roughness: 0.5 }), 10); w.rotation.x = Math.PI / 2; w.position.set(-0.36 + k * 0.18, 1.18, 0); GRILL.add(w); }
  const sm = new THREE.MeshStandardMaterial({ color: "#d8d4cc", transparent: true, opacity: 0.35, roughness: 1, depthWrite: false });
  for (let k = 0; k < 7; k++) { const p = sph(0.16, sm.clone(), 10); GRILL.add(p); SMOKE.push(p); }
  const tb = box(1.2, 0.06, 0.7, M("#c8873e", { roughness: 0.8 }), 0.02); tb.position.set(1.6, 0.75, 0.4); GRILL.add(tb); for (const x of [-0.5, 0.5]) { const l = box(0.06, 0.72, 0.6, M("#a06a2e")); l.position.set(1.6 + x, 0.37, 0.4); GRILL.add(l); }
  for (let k = 0; k < 3; k++) { const c = cyl(0.05, 0.05, 0.14, M(["#c0392b", "#2e86c1", "#f1c40f"][k], { metalness: 0.6, roughness: 0.3 }), 10); c.position.set(1.3 + k * 0.22, 0.85, 0.35); GRILL.add(c); }
  GRILL.traverse((o) => { if (o.isMesh && o.material.opacity === 1) o.castShadow = true; }); }
const CAGE = new THREE.Group(); CITY.add(CAGE);
{ const cm = M("#ff4fa0", { metalness: 0.6, roughness: 0.3 }), S2 = 1.15, Hc = 2.9;
  for (const [ax, sgn] of [["x", -1], ["x", 1], ["z", -1], ["z", 1]]) for (let k = -3; k <= 3; k++) { const b = cyl(0.03, 0.03, Hc, cm, 8); const o = k * (S2 / 3.2); if (ax === "x") b.position.set(o, Hc / 2, sgn * S2); else b.position.set(sgn * S2, Hc / 2, o); CAGE.add(b); }
  for (const y of [0.04, Hc]) { const f = box(S2 * 2 + 0.12, 0.08, S2 * 2 + 0.12, cm, 0.02); f.position.y = y; if (y > 1) CAGE.add(f); else { for (const [x, z, w, d] of [[0, -S2, S2 * 2.1, 0.1], [0, S2, S2 * 2.1, 0.1], [-S2, 0, 0.1, S2 * 2.1], [S2, 0, 0.1, S2 * 2.1]]) { const r = box(w, 0.1, d, cm, 0.02); r.position.set(x, 0.05, z); CAGE.add(r); } } }
  const mid = box(S2 * 2.1, 0.06, 0.08, cm, 0.02); mid.position.set(0, 1.0, -S2); CAGE.add(mid);
  const hs = new THREE.Shape(); hs.moveTo(0, -0.12); hs.bezierCurveTo(-0.2, 0.02, -0.12, 0.16, 0, 0.07); hs.bezierCurveTo(0.12, 0.16, 0.2, 0.02, 0, -0.12);
  const lock = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.06, bevelEnabled: false }), M("#ffd23a", { metalness: 0.3, roughness: 0.3, emissive: "#ffb020", emissiveIntensity: 0.5 })); lock.position.set(0.35, 0.95, -S2 - 0.08); CAGE.add(lock);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(512, 128, (c) => { c.fillStyle = "#ff4fa0"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#fff"; c.font = 'bold 82px "Lilita One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MEINS ❤", 256, 68); }), toneMapped: false })); sg.position.set(0, Hc + 0.3, -S2); CAGE.add(sg);
  const sp = box(0.06, 0.32, 0.06, cm); sp.position.set(0, Hc + 0.12, -S2); CAGE.add(sp);
  CAGE.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
const FPOS = [V(28.9, 0, 46.0), V(31.1, 0, 46.0)];
function fakesAt(t) { const on = t >= T.vers - 0.2; FAKE.forEach((a, k) => { a.g.visible = on; if (!on) return;
    const h = HERO.g.position; let p = FPOS[k].clone(); if (t >= T.cage) p = V(k ? 31.35 : 28.65, 0, 46.5);
    const to = h.clone().sub(p).setY(0); let yaw = Math.atan2(to.x, to.z), A = "idle", ta = t + k * 1.3; const sm = t >= T.reveal ? 1 : 0.8;
    if (t < T.bro) yaw = Math.PI + (k ? -0.9 : 0.9) * (t < T.zwei ? 1 : 1 - smooth(T.zwei, T.zwei + 0.6, t)); // stehen erst zum Grill
    a.g.position.copy(p); a.g.rotation.set(0, yaw, 0); a.pose(A, ta);
    const u = t < T.reveal + 0.1 ? 0 : (t - T.reveal - 0.1) / 0.7; fakeLook(a, u, k);
    if (k === 0 && t >= T.locker + 0.6 && t < T.reveal + 0.1) { const e = smooth(T.locker + 0.6, T.locker + 1.1, t); a.dis.bd.rotation.z = -0.28 * e; a.dis.bd.position.y = -0.07 * e; a.dis.bd.position.x = 0.05 * e; }
    const f = fwd(yaw);
    if (k === 0 && t >= T.bro && t < T.bro + 1.6) { const w = Math.sin((t - T.bro) * 14) * 0.35; aimBone(a.bones.RightArm, V(0, 1, 0).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.5)), 1); aimBone(a.bones.RightForeArm, V(0, 1, 0).add(fwd(yaw - Math.PI / 2).multiplyScalar(w)), 1); }
    if (k === 0 && t >= T.chill + 0.7 && t < T.chill + 1.9) { const q = smooth(T.chill + 0.7, T.chill + 1.0, t) * (1 - smooth(T.chill + 1.6, T.chill + 1.9, t)); aimBone(a.bones.RightArm, f.clone().add(V(0, -0.25, 0)), q); aimBone(a.bones.RightForeArm, f.clone().add(V(0, 0.05, 0)), q); }
    if (k === 1 && t >= T.chill && t < T.bart) { aimBone(a.bones.LeftArm, f.clone().add(V(0, -0.6, 0)), 0.8); aimBone(a.bones.LeftForeArm, f.clone().add(V(0.3, 0.6, 0)), 0.9); }
    if (t >= T.hab && t < T.cage) { for (const sd of ["Right", "Left"]) { aimBone(a.bones[sd + "Arm"], f.clone().add(V(0, 0.1, 0)), 0.9); aimBone(a.bones[sd + "ForeArm"], f.clone().add(V(0, 0.2, 0)), 0.9); } }
    if (t >= T.cage) { aimBone(a.bones.RightArm, f.clone().multiplyScalar(0.5).add(V(0, 0.9, 0)), 1); aimBone(a.bones.RightForeArm, V(0, 1, 0).add(f.clone().multiplyScalar(0.2)), 1); lookUp(a.bones.Neck, yaw, Math.sin(t * 9 + k) * 0.06); }
    a.face(clamp((mouthAt(t, k ? "F" : "M") + (k ? 0 : mouthAt(t, "F") * 0.6)) * 0.9), sm); });
  // Grill-Rauch + Käfig
  GRILL.visible = t >= T.vers - 0.2; SMOKE.forEach((p, k) => { const u = (t * 0.45 + k / 7) % 1; p.position.set(Math.sin(k * 2.1 + t) * 0.15 * u, 1.25 + u * 1.6, Math.cos(k * 1.7) * 0.1); p.scale.setScalar(0.6 + u * 1.6); p.material.opacity = 0.32 * (1 - u); });
  CAGE.visible = t >= T.cage - 0.05; const cu = clamp((t - T.cage + 0.05) / 0.32); CAGE.position.set(30.18, 7 * (1 - cu * cu), 44.15); }
function heroAt(t) {
  const H_ = HERO; let p = V(0, 0, 0), yaw = 0, A = "idle", ta = t, smile = 0.15, disg = false, ph = false, mouthK = 1; H_.g.visible = true; HATFLY.visible = false;
  const post = [];
  if (t < T.bed) { const tc = HOOKT(t); p.set(heroRunX(tc), 0, 0.5); yaw = Math.PI / 2; A = "run"; ta = tc; smile = 0; post.push(() => lookUp(H_.bones.Neck, yaw, -0.1)); }
  else if (t < T.leer) { const y = ROOMY + 0.1; const u = smooth(T.bed + 1.5, T.komisch + 0.1, t);
    p.set(lerp(-1.7, -1.33, u), y, lerp(14.2, 11.45, u)); yaw = Math.PI; A = u > 0 && u < 1 ? "walk" : "idle"; smile = 0.05;
    if (t < T.bed + 1.5) { A = "idle"; yaw = Math.PI - 0.4; post.push(() => { aimBone(H_.bones.RightArm, V(0.2, 1, 0.1), 0.9); aimBone(H_.bones.LeftArm, V(-0.2, 1, 0.1), 0.9); aimBone(H_.bones.RightForeArm, V(0, 1, 0), 0.8); aimBone(H_.bones.LeftForeArm, V(0, 1, 0), 0.8); }); }
    if (t > T.komisch + 0.3) post.push(() => turnHead(H_.bones.Head, Math.sin(t * 1.3) * 0.25)); }
  else if (t < T.hallo) { p.set(10 + 1.3 * (t - T.leer), 0, 0.8); yaw = Math.PI / 2; A = "walk"; post.push(() => turnHead(H_.bones.Head, Math.sin(t * 0.9) * 0.4)); }
  else if (t < T.news) { p.set(26, 0, 0.6); yaw = Math.PI / 2;
    if (t < T.wo) { A = "idle"; post.push(() => { for (const s of ["Right", "Left"]) { aimBone(H_.bones[s + "Arm"], fwd(yaw).add(V(0, -0.35, 0)).add(fwd(yaw + (s === "Right" ? -1 : 1) * Math.PI / 2).multiplyScalar(0.55)), 1); aimBone(H_.bones[s + "ForeArm"], fwd(yaw).add(V(0, 0.9, 0)).add(fwd(yaw + (s === "Right" ? 1 : -1) * Math.PI / 2).multiplyScalar(0.5)), 1); } lookUp(H_.bones.Neck, yaw, 0.12); }); }
    else { A = "headshake"; ta = (t - T.wo) * 0.9; } }
  else if (t < T.face) { p.set(40, 0, -1.5); yaw = 0.62; A = t < T.ich ? "idle" : "idle"; smile = 0; post.push(() => { lookUp(H_.bones.Neck, yaw, 0.32); lookUp(H_.bones.Head, yaw, 0.12); if (t > T.ich) { aimBone(H_.bones.RightArm, fwd(yaw).add(V(0, -0.6, 0)), 0.6); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0.0, 1.0, 0)), 1); } }); }
  else if (t < T.tuff) { p.set(46, 0, -1.2); yaw = Math.PI / 2 + 0.3; A = "idle"; ph = t > Math.min(T.face + 1.6, T.handy - 0.25); smile = t > T.handy ? 0.9 : 0.3;
    if (ph) post.push(() => { aimBone(H_.bones.RightArm, fwd(yaw).multiplyScalar(0.35).add(V(0, -0.9, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.25)), 1); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0, 0.55, 0)).add(fwd(yaw + Math.PI / 2).multiplyScalar(0.35)), 1); lookUp(H_.bones.Neck, yaw, -0.25); }); }
  else if (t < T.da) { p.set(46 + 1.3 * (t - T.tuff), 0, -0.6); yaw = Math.PI / 2; A = "walk"; smile = 1; }
  else if (t < T.chase) { p.set(50.6, 0, -0.4); const u = smooth(T.da + 0.2, T.da + 0.7, t); yaw = lerp(Math.PI / 2, -Math.PI / 2 + 0.2, u); A = "idle"; smile = 0; post.push(() => lookUp(H_.bones.Neck, yaw, 0.05)); }
  else if (t < T.geb) { p.set(heroRunX(t), 0, 0.5); yaw = Math.PI / 2; A = "run"; smile = 0; }
  else if (t < T.tuer + 0.15) { const u = clamp((t - T.geb) / (T.tuer + 0.15 - T.geb)); const a = V(heroRunX(T.geb), 0, 0.5), b = V(100, 0, -8), c = V(100.4, 0, -13.2);
    p = u < 0.55 ? a.lerp(b, u / 0.55) : b.lerp(c, (u - 0.55) / 0.45); yaw = u < 0.2 ? lerp(Math.PI / 2, Math.PI, u / 0.2) : Math.PI; A = "run"; smile = 0; }
  else if (t < T.plan) { p.set(100.4, 0, -13.2); const u = smooth(T.tuer + 0.15, T.tuer + 0.6, t); yaw = lerp(Math.PI, 0.15, u); A = "idle"; smile = 0;
    if (t > T.ab - 0.4 && t < T.ab + 0.5) post.push(() => { aimBone(H_.bones.RightArm, fwd(yaw).add(V(0, -0.2, 0)), 1); aimBone(H_.bones.RightForeArm, fwd(yaw).add(V(0, 0.2, 0)), 1); }); }
  else if (t < T.hey) { p.set(128 + 1.15 * (t - T.plan), 0, -8.1); yaw = Math.PI / 2; A = "walk"; disg = true; smile = 0.9; }
  else if (t < T.nein) { p.set(128 + 1.15 * (T.hey - T.plan), 0, -8.1); yaw = Math.PI / 2 - 0.25; A = "idle"; disg = true; smile = 0; }
  else if (t < T.vers) { const x0 = 128 + 1.15 * (T.hey - T.plan), u = t - T.nein; p.set(x0 + 9.5 * u, 0, -8.1 + Math.min(u, 0.6) * 6); yaw = Math.PI / 2 - 0.45; A = "run"; ta = u; disg = true; smile = 0;
    HATFLY.visible = u < 1.4; SHADES.visible = false; const hp = V(x0 + 0.3, 1.75, -8.1); HATFLY.position.set(hp.x - u * 1.5, hp.y + u * 2.2 - 3 * u * u, hp.z + u * 0.6); HATFLY.rotation.set(u * 5, u * 3, u * 4); }
  else { // Tag 3: Vorstadt-Seitenstraße, Grill, Käfig
    const hz = t < T.zwei ? 37 + 1.3 * (t - T.vers) : t < T.bro ? 37 + 1.3 * (T.zwei - T.vers) : Math.min(44.1, 37 + 1.3 * (T.zwei - T.vers) + 1.9 * (t - T.bro));
    p.set(30, 0, hz); yaw = 0; A = t < T.zwei ? "walk" : t > T.bro && hz < 44.09 ? "walk" : "idle"; ta = t * (t > T.bro ? 1.4 : 1); smile = t < T.zwei ? -0.4 : t < T.bart ? 0.9 : 0;
    const f0 = FAKE[0].g.position; const toF = f0.clone().sub(p).setY(0).normalize();
    if (t < T.zwei) post.push(() => lookUp(H_.bones.Neck, yaw, -0.25));
    if (t >= T.chill && t < T.bart) { const u = t - T.chill; if (u > 0.7 && u < 1.9) post.push(() => { const k = smooth(0.7, 1.0, u) * (1 - smooth(1.6, 1.9, u)); aimBone(H_.bones.RightArm, toF.clone().add(V(0, -0.25, 0)), k); aimBone(H_.bones.RightForeArm, toF.clone().add(V(0, 0.05, 0)), k); }); }
    if (t >= T.bart && t < T.cage) { yaw = Math.atan2(toF.x, toF.z) * 0.6; post.push(() => turnHead(H_.bones.Head, Math.atan2(toF.x, toF.z) * 0.35)); }
    if (t >= T.cage) { p.set(30, 0, 44.15); yaw = Math.PI; smile = t > T.frage ? 0.3 : -0.6; const L = TALK[TALK.length - 1].e;
      post.push(() => { for (const sd of ["Right", "Left"]) { const ox = sd === "Right" ? -0.35 : 0.35; aimBone(H_.bones[sd + "Arm"], V(ox, -0.05, -1), 1); aimBone(H_.bones[sd + "ForeArm"], V(ox * 0.3, 0.55, -1), 1); }
        if (t > L + 0.3) turnHead(H_.bones.Head, 0.55 * smooth(L + 0.3, L + 0.8, t)); }); }
  }
  HERO.x.wide = t >= T.zwei && t < T.bro ? 0.6 : t >= T.reveal + 0.2 && t < T.cage ? 1 : 0; HERO.x.brow = t >= T.bart && t < T.reveal ? -0.6 : 0;
  heroLook(disg, ph); if (t > T.nein && t < T.vers) SHADES.visible = false;
  H_.g.position.copy(p); H_.g.rotation.set(0, yaw, 0); H_.pose(A, ta); post.forEach((f) => f());
  H_.face(clamp(mouthAt(t) * 0.9 * mouthK), smile); heroX = p.x;
}
// ---------- Frauen + Menge ----------
const SLOT = (i) => V(92.9 + (i % 13) * 1.12, 0, -9.85 + Math.floor(i / 13) * 0.75);
function chaseWomanPos(i, tc) { const lag = 7 + i * 0.85 + hash(i, 7) * 3, lane = -5.2 + hash(i, 9) * 10.4; const x0 = 25 - (lag - 7) * 0.4;
  let x = tc < T.chase ? x0 : x0 + 11.2 * (tc - T.chase); x = Math.min(x, heroRunX(Math.min(tc, T.geb + 2)) - 2.2 - i * 0.12); return { x, z: lane }; }
function womenAt(t) {
  WOMEN.forEach((w) => (w.g.visible = false)); WPHONES.forEach((p, k) => (p.visible = k % 3 === 0));
  const chase = t < T.bed || (t >= T.da && t < T.plan);
  if (chase) { const tc = t < T.bed ? HOOKT(t) : t;
    WOMEN.forEach((w, i) => { const { x, z } = chaseWomanPos(i, tc); const s = SLOT(i); let p = V(x, 0, z), yaw = Math.PI / 2, A = "run", ta = tc * 1.0 + hash(i, 2) * 3;
      const u = smooth(s.x - 9, s.x - 0.5, x); if (u > 0) { p.lerpVectors(V(x, 0, z), s, u); yaw = lerp(Math.PI / 2, Math.PI, u); if (u >= 1) { A = "idle"; } }
      if (tc < T.chase) { A = "idle"; yaw = Math.PI / 2 + (hash(i, 4) - 0.5) * 0.8; if (i === 1) { p.set(22.2, 0, 1.15); } }
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(A, ta);
      if (tc < T.chase && i === 1) { aimBone(w.bones.RightArm, V(1, 0.25, -0.05), 1); aimBone(w.bones.RightForeArm, V(1, 0.22, -0.05), 1); }
      else if (A === "idle" && u >= 1) { for (const s2 of ["Right", "Left"]) { aimBone(w.bones[s2 + "Arm"], V(s2 === "Right" ? -0.4 : 0.4, 0.55, -1), 1); aimBone(w.bones[s2 + "ForeArm"], V(0, 0.9, -0.5), 1); } }
      else if (i % 3 === 0 && tc > T.chase) { aimBone(w.bones.RightArm, fwd(yaw).multiplyScalar(0.6).add(V(0, 0.7, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.3)), 1); aimBone(w.bones.RightForeArm, fwd(yaw).multiplyScalar(-0.3).add(V(0, 1, 0)), 1); } }); }
  else if (t >= T.plan && t < T.vers) { const hx = heroX;
    WOMEN.slice(0, 12).forEach((w, i) => { let p, yaw, A = "walk", ta = t + i;
      if (i === 0) { const sx = 128 + 1.15 * (T.hey - T.plan) + 1.3; if (t < T.hey) { p = V(sx + 9 - 1.2 * (t - T.plan) - 3.6 + 3.6, 0, -7.0); p.x = Math.max(sx, 148 - 1.3 * (t - T.plan) - 4); yaw = -Math.PI / 2; }
        else if (t < T.nein) { p = V(sx, 0, -7.2); yaw = -Math.PI / 2 - 0.5; A = "idle"; }
        else { const u = t - T.nein; p = V(sx + 8.5 * Math.max(0, u - 0.25), 0, -7.2 + Math.min(u, 0.6) * 5); yaw = Math.PI / 2 - 0.4; A = u > 0.25 ? "run" : "idle"; } }
      else { const dir = i % 2 ? 1 : -1, z = i % 2 ? -9.0 : 8.6; p = V(118 + i * 3.1 + dir * 1.1 * (t - T.plan), 0, z); yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (t > T.nein + 0.3) { const u = t - T.nein - 0.3; p.x += 8.5 * u; p.z = lerp(z, -2 + (i % 5) * 1.2, Math.min(1, u)); yaw = Math.PI / 2; A = "run"; ta = t + i * 0.3; } }
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(A, ta);
      if (i === 0 && t >= T.hey && t < T.nein + 0.25) { aimBone(w.bones.RightArm, fwd(yaw).add(V(0, 0.15, 0)), 0.8); aimBone(w.bones.RightForeArm, fwd(yaw).add(V(0, 0.2, 0)), 0.8); } });
    WPHONES.forEach((p) => (p.visible = false)); }
  if (t >= T.hab) { const N = 12; WOMEN.slice(0, N).forEach((w, i) => { const a = -2.35 + (i / (N - 1)) * 4.7 + (hash(i, 5) - 0.5) * 0.2, r = 3.1 + hash(i, 6) * 0.9;
      const tgt = V(30 + Math.sin(a) * r, 0, 44.15 + Math.cos(a) * r); const st = tgt.clone().add(V(0, 0, Math.cos(a) >= 0 ? 16 : -14)); const u = smooth(T.hab + i * 0.06, T.cage + 0.4 + i * 0.05, t);
      const p = st.lerp(tgt, u); const yaw = u < 0.98 ? (Math.cos(a) >= 0 ? Math.PI : 0) : Math.atan2(30 - p.x, 44.15 - p.z);
      w.g.visible = true; w.g.position.copy(p); w.g.rotation.set(0, yaw, 0); w.pose(u < 0.98 ? "run" : "idle", t + i * 0.7);
      if (u >= 0.98 && i % 3 === 0) { aimBone(w.bones.RightArm, fwd(yaw).multiplyScalar(0.6).add(V(0, 0.7, 0)).add(fwd(yaw - Math.PI / 2).multiplyScalar(0.3)), 1); aimBone(w.bones.RightForeArm, fwd(yaw).multiplyScalar(-0.3).add(V(0, 1, 0)), 1); } }); }
  // Sprite-Menge
  const crowdOn = t < T.bed || (t >= T.da && t < T.plan) || (t >= T.nein && t < T.vers);
  CROWD.forEach((s, i) => { s.visible = crowdOn; if (!crowdOn) return; const d = s.userData; let x, z = d.lane, run = true, heading = Math.PI / 2;
    if (t >= T.nein) { const u = t - T.nein; x = 112 - d.lag * 0.5 + 9 * u * d.sp; z = -2 + (d.lane * 0.6); }
    else { const tc = t < T.bed ? HOOKT(t) : t; const x0 = 22 - d.lag * 0.6; x = tc < T.chase ? x0 : x0 + 13.5 * d.sp * (tc - T.chase); if (tc < T.chase) run = false;
      const lim = 90 - (d.lag - 14) * 0.08 + (d.lane + 6) * 0.2; if (x > lim) { x = lim - (d.lag % 7); run = false; } }
    s.position.set(x, 0.0, z); spriteFrame(s, run ? (t * 14 + d.ph) : 0, heading); });
}
// ---------- Shots ----------
const S = []; const shot = (s, e, f, sunP = null) => S.push({ s, e, f, sunP });
const HP = () => headPos(HERO);
// HOOK (Vorgriff): Jagd – drei Einstellungen
shot(0, 1.7, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 5.2, 1.15, 1.6), V(h.x + 4.4, 1.25, 1.2)], [V(h.x - 2, 1.4, 0.3)], ease.lin, 46, 42); hand(t, 0.05); });
shot(1.7, 3.2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x - 46, 13, -2.5), V(h.x - 36, 10, -1.5)], [V(h.x - 4, 1, 0), V(h.x, 1, 0)], ease.out, 50, 46); });
shot(3.2, T.bed, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 2.4, h.y + 0.05, 2.0), V(h.x + 2.0, h.y, 1.7)], [h.clone().add(V(0, -0.05, -0.1))], ease.sine, 40, 36); hand(t, 0.025); });
// Zimmer: Wecker → Aufstehen → Blick aus dem Fenster
const RY = ROOMY;
shot(T.bed, T.bed + 1.4, (lt, t, d) => camSpline(lt, d, [V(-0.62, RY + 0.9, 15.0), V(-0.7, RY + 0.85, 15.15)], [V(-0.9, RY + 0.73, 15.55)], ease.sine, 32, 26));
shot(T.bed + 1.4, T.komisch + 0.2, (lt, t, d) => camSpline(lt, d, [V(2.9, RY + 2.1, 11.6), V(2.6, RY + 1.9, 11.9)], [V(-1.6, RY + 1.1, 13.4), V(-1.4, RY + 1.3, 12.2)], ease.sine, 54, 50));
shot(T.komisch + 0.2, T.leer, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.8, 0.25, 1.9)), h.clone().add(V(0.6, 0.18, 1.5))], [V(-1.6, 12.0, 0), V(-2.5, 10, -12)], ease.sine, 52, 46); });
// Leere Stadt
const EL = T.leer + 2.2;
shot(T.leer, EL, (lt, t, d) => camSpline(lt, d, [V(-40, 34, 3), V(-12, 18, 0.5)], [V(30, 2, 0), V(40, 0, 0)], ease.out, 56, 52), [10, 0, 50]);
shot(EL, T.hallo, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 4.4, 1.05, 2.0), V(h.x + 3.8, 1.1, 1.7)], [h.clone().add(V(0, -0.45, 0))], ease.lin, 50, 48); });
// „Hallo?!“ – symmetrische Totale, dann nah
shot(T.hallo, T.wo, (lt, t, d) => camSpline(lt, d, [V(4, 7.5, 0.6), V(8, 5.5, 0.6)], [V(40, 2, 0.6)], ease.out, 52, 50), [26, 0, 30]);
shot(T.wo, T.news, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.0, 0.05, -1.2)), h.clone().add(V(1.6, 0.02, -0.85))], [h.clone()], ease.sine, 40, 38); });
// Eilmeldung auf den Riesenbildschirmen
const N2 = T.news + 1.6;
shot(T.news, N2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x - 2.4, 0.9, h.z - 3.2), V(h.x - 2.0, 1.0, h.z - 2.6)], [V(46, 10, 10), V(47, 12.5, 10)], ease.out, 58, 54); }, [44, 2, 30]);
shot(N2, T.ich, (lt, t, d) => camSpline(lt, d, [V(58, 2.2, -2.5), V(64, 3.2, -3)], [V(140, 14, 2), V(150, 16, 0)], ease.sine, 46, 42), [70, 0, 60]);
shot(T.ich, T.face, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(1.4, -0.05, 1.9)), h.clone().add(V(0.95, -0.05, 1.3))], [h.clone().add(V(0, 0.02, 0))], ease.out, 40, 34); });
// Gesicht überall: Plakatwand, dann Handy
const F2 = Math.min(T.face + 1.6, T.handy - 0.25);
shot(T.face, F2, (lt, t, d) => camSpline(lt, d, [V(39, 1.9, 7.4), V(52, 2.1, 7.6)], [V(43, 2.3, 10.4), V(56, 2.4, 10.4)], ease.lin, 44, 44), [48, 8, 20]);
shot(F2, T.handy + 0.6, (lt, t, d) => { const h = HP(), f = fwd(HERO.g.rotation.y); camSpline(lt, d, [h.clone().addScaledVector(f, 1.7).add(V(0, -0.3, 0)), h.clone().addScaledVector(f, 1.4).add(V(0, -0.25, 0))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 42, 38); });
shot(T.handy + 0.6, T.tuff, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.3, -0.1, -0.4)), h.clone().add(V(1.7, -0.08, -0.25))], [h.clone().add(V(0, -0.05, 0))], ease.sine, 40, 36); });
// „lowkey tuff“: Held schlendert, Froschperspektive
shot(T.tuff, T.da, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 3.6, 0.35, -1.6), V(h.x + 3.0, 0.4, -1.4)], [h.clone().add(V(0, -0.25, 0))], ease.lin, 46, 44); }, [50, 0, 24]);
// „DA IST ER!“: über die Schulter der Frau
shot(T.da, T.chase, (lt, t, d) => camSpline(lt, d, [V(17.6, 2.7, 2.3), V(18.2, 2.55, 2.1)], [V(52, 1.1, -0.4)], ease.out, 40, 32), [36, 0, 30]);
// Jagd
const C2 = T.selfies - 0.2, C3 = T.heli - 0.3;
shot(T.chase, C2, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 5.5, 1.3, 1.8), V(h.x + 4.6, 1.2, 1.4)], [V(h.x - 3, 1.3, 0.3)], ease.lin, 50, 46); hand(t, 0.05); });
shot(C2, C3, (lt, t, d) => { const w = WOMEN[0].g.position; camSpline(lt, d, [V(w.x + 3.8, 1.6, w.z + 2.6), V(w.x + 3.3, 1.5, w.z + 2.2)], [V(w.x - 4, 1.3, w.z - 1)], ease.lin, 50, 48); hand(t, 0.06); });
shot(C3, T.geb, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 7, 0.5, -3.2), V(h.x + 5.5, 0.6, -2.8)], [V(h.x - 6, 13, 3), V(h.x - 3, 9, 2)], ease.sine, 60, 56); hand(t, 0.05); });
// Hotel-Lobby: rein, Tür zu, abschließen, Frauen an der Scheibe
shot(T.geb, T.tuer + 0.1, (lt, t, d) => camSpline(lt, d, [V(100.9, 1.6, -17.8), V(100.8, 1.55, -17.2)], [V(100, 1.3, -10.6)], ease.sine, 54, 52), [100, -8, 22]);
shot(T.tuer + 0.1, T.ab + 0.55, (lt, t, d) => camSpline(lt, d, [V(101.1, 1.5, -12.6), V(100.95, 1.47, -12.3)], [V(100.4, 1.35, -10.6)], ease.sine, 44, 40), [100, -8, 22]);
shot(T.ab + 0.55, T.plan, (lt, t, d) => { camSpline(lt, d, [V(100.3, 1.6, -16.6), V(100.3, 1.55, -15.9)], [V(100.2, 1.5, -10)], ease.sine, 56, 52); if (lt < 0.4) shakeCam(t, 0.02); }, [100, -8, 22]);
// Verkleidung
const PK = T.keiner;
shot(T.plan, PK, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(2.6, -0.2, 0.9)), h.clone().add(V(2.1, -0.15, 0.7))], [h.clone().add(V(0, -0.15, 0))], ease.lin, 44, 42); }, [132, -6, 24]);
shot(PK, T.hey, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x, 1.5, h.z + 5.5), V(h.x + 0.3, 1.45, h.z + 5.0)], [h.clone().add(V(0, -0.5, 0))], ease.lin, 46, 44); }, [134, -6, 24]);
// „Hey … bist du nicht …?!“
const HY = T.hey + 1.0;
shot(T.hey, HY, (lt, t, d) => { const w = headPos(WOMEN[0]), h = HP(); const dir = h.clone().sub(w).setY(0).normalize(), sd = V(-dir.z, 0, dir.x); camSpline(lt, d, [h.clone().addScaledVector(dir, 0.9).addScaledVector(sd, 0.55).add(V(0, 0.12, 0)), h.clone().addScaledVector(dir, 0.7).addScaledVector(sd, 0.5).add(V(0, 0.1, 0))], [w.clone()], ease.sine, 40, 36); }, [136, -6, 20]);
shot(HY, T.nein, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(1.5, 0.05, -1.5)), h.clone().add(V(1.15, 0.02, -1.15))], [h.clone()], ease.out, 38, 34); }, [136, -6, 20]);
// „NEIN!“ – Flucht, Hut fliegt
shot(T.nein, T.vers, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(h.x + 6, 2.4, h.z + 6.5), V(h.x + 4.5, 2.0, h.z + 5)], [V(h.x - 3, 1.0, h.z)], ease.out, 54, 50); if (lt < 0.3) shakeCam(t, 0.04); }, [140, -4, 26]);
// Tag 3: Vorstadt – zwei „Männer“ am Grill
const SB = [30, 44, 30], FH = (k) => headPos(FAKE[k]);
shot(T.vers, T.zwei, (lt, t, d) => { const h = HP(); camSpline(lt, d, [V(14, 26, 22), V(22, 13, 30), V(25.5, 6, 34)], [V(30, 0, 40), h.clone().add(V(0, -0.3, 0))], ease.io, 54, 50); }, SB);
shot(T.zwei, T.bro, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.85, 0.3, -1.7)), h.clone().add(V(0.7, 0.25, -1.3))], [V(30, 1.5, 46.6), V(30, 1.6, 46.2)], ease.sine, 44, 38); }, SB);
shot(T.bro, T.chill, (lt, t, d) => camSpline(lt, d, [V(33.2, 1.45, 43.6), V(32.7, 1.5, 44.0)], [V(29.9, 1.75, 45.4), V(29.8, 1.75, 45.3)], ease.sine, 48, 44), SB);
shot(T.chill, T.bart, (lt, t, d) => { const c = V(30, 1.35, 45.3); const at = (a) => c.clone().add(V(Math.sin(a) * 3.5, 0.75, -Math.cos(a) * 3.5)); camSpline(lt, d, [at(-0.95), at(-0.45), at(0.05)], [c], ease.lin, 50, 50); }, SB);
shot(T.bart, T.locker + 0.5, (lt, t, d) => { const h = HP(), f = FH(0); const dir = f.clone().sub(h).setY(0).normalize(), sd = V(dir.z, 0, -dir.x); camSpline(lt, d, [h.clone().addScaledVector(dir, 0.95).addScaledVector(sd, 0.75).add(V(0, 0.05, 0)), h.clone().addScaledVector(dir, 0.8).addScaledVector(sd, 0.6).add(V(0, 0.04, 0))], [h.clone()], ease.sine, 40, 36); }, SB);
shot(T.locker + 0.5, T.reveal, (lt, t, d) => { const h = HP(), f = FH(0); const dir = h.clone().sub(f).setY(0).normalize(), sd = V(dir.z, 0, -dir.x); camSpline(lt, d, [f.clone().addScaledVector(dir, 1.75).addScaledVector(sd, -0.45).add(V(0, -0.05, 0)), f.clone().addScaledVector(dir, 1.5).addScaledVector(sd, -0.4).add(V(0, -0.06, 0))], [f.clone().add(V(0, -0.1, 0))], ease.sine, 38, 34); }, SB);
shot(T.reveal, T.hab, (lt, t, d) => { camSpline(lt, d, [V(33.5, 3.6, 40.3), V(33.3, 3.5, 40.7)], [V(29.7, 1.6, 46.0), V(29.7, 1.7, 46.0)], ease.out, 46, 44); if (lt > 0.1 && lt < 0.4) shakeCam(t, 0.02); }, SB);
shot(T.hab, T.cage, (lt, t, d) => camSpline(lt, d, [V(37.5, 6.5, 36.5), V(36, 5.2, 38)], [V(30, 1, 45), V(30, 1.2, 44.6)], ease.out, 52, 50), SB);
shot(T.cage, T.frage, (lt, t, d) => { camSpline(lt, d, [V(30.5, 0.75, 40.6), V(30.35, 0.85, 41.3)], [V(30, 1.9, 44.1), V(30, 1.7, 44.1)], ease.out, 50, 46); const u = t - T.cage - 0.3; if (u > 0 && u < 0.35) shakeCam(t, 0.05 * (1 - u / 0.35)); }, SB);
const QW = T.frage + 4.6;
shot(T.frage, QW, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.0, -0.02, -2.3)), h.clone().add(V(0.0, -0.02, -2.0))], [h.clone().add(V(0, -0.04, 0))], ease.sine, 30, 28); hand(t, 0.004); }, SB);
shot(QW, DURATION + 1, (lt, t, d) => { const h = HP(); camSpline(lt, d, [h.clone().add(V(0.0, 0.1, -2.6)), h.clone().add(V(0.05, 0.2, -3.0))], [h.clone().add(V(0, -0.2, 0))], ease.sine, 34, 40); hand(t, 0.004); }, SB);
// ---------- Rendern ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = S.find((q) => t >= q.s && t < q.e) || S[S.length - 1]; const lt = t - s.s, d = s.e - s.s;
  const g = grade.uniforms; g.rgb.value = 0; g.tear.value = 0; g.time.value = t; g.flash.value = 0; g.sat.value = 1.06; g.warm.value = 0.06; g.dark.value = 0; g.heat.value = 0; g.vig.value = 0.35; g.grain.value = 0.01;
  const inHide = false; const inRoom = t >= T.bed && t < T.leer;
  // Welt-Zustand
  updateFun(t); const morning = t >= T.bed && t < T.news; updateLights(t, t >= T.bed && t < T.da); updatePapers(t, t >= T.leer && t < T.news);
  screensOn(t, t < T.bed ? -10 : T.news + 0.15); POSTERS.forEach((p) => (p.visible = t < T.bed || t >= T.face)); BUSAD.visible = t < T.bed || t >= T.face;
  drawClock(Math.sin(t * 9) > -0.2);
  const heliOn = t < T.bed || (t >= T.chase && t < T.plan) || (t >= T.nein && t < T.vers); HELI.visible = heliOn;
  heroAt(t); womenAt(t); fakesAt(t); WOMEN[0].face(clamp(mouthAt(t, "W") * 0.9), 0.1);
  if (heliOn) { const tc = t < T.bed ? HOOKT(t) : t; const hx = t >= T.nein ? heroX : Math.min(heroRunX(Math.min(tc, T.geb)), 100); heliAt(t, V(hx - 7 + Math.sin(t * 0.4) * 2, 21, 5), Math.PI / 2 - 0.2); }
  // Tür + Schloss
  const dc = t >= T.tuer && t < T.vers ? smooth(T.tuer, T.tuer + 0.35, t) : t >= T.geb && t < T.tuer ? 0 : 1; const open = (t >= T.geb - 0.4 && t < T.tuer) ? 1 : 1 - dc;
  DOORL.position.x = 99.2 - open * 1.5; DOORR.position.x = 100.8 + open * 1.5; LOCK.position.set(100.0, 1.35 + (t > T.ab ? 0 : 0.35), -10.55); LOCK.rotation.z = t > T.ab ? 0 : Math.PI / 2;
  // Versteck: Glühbirne pendelt, am Ende rüttelt die Tür
  BULB.rotation.z = Math.sin(t * 1.6) * 0.12; BULB.rotation.x = Math.cos(t * 1.3) * 0.06; const L = TALK[TALK.length - 1].e;
  HIDE.visible = false;
  ROOM.visible = inRoom || t < T.bed; // Zimmer nur im Hausinneren nötig
  if (s.sunP) sunAt(s.sunP[0], s.sunP[1], s.sunP[2]); else { const h = HP(); sunAt(h.x, h.z, 18); }
  CITY.updateMatrixWorld(true);
  s.f(lt, t, d);
  // Licht/Farbe je Szene
  if (inRoom) { g.warm.value = 0.1; } if (inHide) { g.sat.value = 0.92; g.warm.value = 0.18; g.vig.value = 0.6; }
  if (t > T.news && t < T.news + 0.4) { g.flash.value = 0.35 * (1 - (t - T.news) / 0.4); g.flashCol.value.set("#bfe0ff"); g.rgb.value = 0.5 * (1 - (t - T.news) / 0.4); }
  if (t > T.da && t < T.da + 0.25) { g.rgb.value = 0.6; }
  if (t > T.nein && t < T.nein + 0.3) { g.rgb.value = 0.7 * (1 - (t - T.nein) / 0.3); g.tear.value = 0.4 * (1 - (t - T.nein) / 0.3); }
  if (t > T.reveal + 0.1 && t < T.reveal + 0.4) { g.rgb.value = 0.6 * (1 - (t - T.reveal - 0.1) / 0.3); }
  if (t > T.cage + 0.25 && t < T.cage + 0.5) { g.flash.value = 0.3 * (1 - (t - T.cage - 0.25) / 0.25); g.flashCol.value.set("#ffd0e8"); }
  if (t > T.bed - 0.05 && t < T.bed + 0.25) { g.flash.value = 0.6 * (1 - (t - T.bed + 0.05) / 0.3); g.flashCol.value.set("#ffffff"); }
  CITY.fog.near = inHide || inRoom ? 400 : 70; CITY.fog.far = inHide || inRoom ? 900 : 420;
  camera.near = 0.03; camera.far = 1500; camera.updateProjectionMatrix();
  rpass.scene = CITY; camera.updateMatrixWorld(true);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.ready; renderer.compile(CITY, camera); ready = true; renderAt(pending); })();
