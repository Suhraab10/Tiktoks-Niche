// "Was wäre, wenn es nie Casinos gegeben hätte?" – Monte & Knossi (Parodie im Klötzchen-Stil)
// Alles ist eine reine Funktion der Timeline-Zeit t.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { WORDS } from "./words.js";

const W = 1080, H = 1920, DURATION = 53.5;
const canvas = document.getElementById("film-canvas");

// ---------- Hilfen ----------
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sine: (u) => 0.5 - Math.cos(Math.PI * u) / 2, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u, back: (u) => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); } };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function shake(t, amp, seed = 1) { return V(Math.sin(t * 7.1 + seed) * 0.6 + Math.sin(t * 13.3 + seed * 2) * 0.4, Math.sin(t * 8.7 + seed * 3) * 0.6 + Math.sin(t * 15.1 + seed) * 0.4, 0).multiplyScalar(amp); }
const FONT = "Lilita One";
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function signTex(text, o = {}) {
  const w = o.w || 1024, h = o.h || 256;
  return canvasTex(w, h, (c) => { c.fillStyle = o.bg || "#fff"; rr(c, 0, 0, w, h, o.r ?? 36); c.fill(); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 14; rr(c, 14, 14, w - 28, h - 28, (o.r ?? 36) - 8); c.stroke(); }
    c.textAlign = "center"; c.textBaseline = "middle"; const lines = text.split("\n"); const fs = o.fs || 150; c.font = `${fs}px "${FONT}"`; if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 28; } c.fillStyle = o.fg || "#222";
    lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + 8 + (i - (lines.length - 1) / 2) * fs * 1.05)); });
}

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1400);
const skyU = { top: { value: new THREE.Color("#3d8ef0") }, hor: { value: new THREE.Color("#cfeaff") } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h=clamp(p.y*1.6,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.7)),1.); }" })));
scene.fog = new THREE.FogExp2("#d6ecff", 0.0028);
const hemi = new THREE.HemisphereLight("#cfe8ff", "#86a565", 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff1d6", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { near: 1, far: 320 }); scene.add(sun, sun.target);
function sunFocus(x, z, r = 40) { sun.target.position.set(x, 0, z); if (sunLow) sun.position.set(x - 110, 34, z + 70); else sun.position.set(x - 55, 100, z + 40); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
const lamps = [];
const DUSK_WIN = new THREE.Color("#ffbf6b"), DAY_WIN = new THREE.Color("#0a1a40");
const ENV = {
  dusk: { top: "#121a3e", hor: "#ff7a4a", fog: "#5a4560", fd: 0.0024, hs: "#7a70b8", hg: "#231a2a", hi: 0.26, sc: "#ff7a3a", si: 0.6, exp: 0.66, sunLow: true },
  day: { top: "#2a76e0", hor: "#bfe0ff", fog: "#c6def5", fd: 0.0012, hs: "#cfe8ff", hg: "#6f8f52", hi: 0.75, sc: "#ffe6c2", si: 3.0, exp: 0.92 },
  vegas: { top: "#0b0f33", hor: "#5a2a7a", fog: "#2a1a44", fd: 0.0035, hs: "#6a5ab8", hg: "#1a1028", hi: 0.55, sc: "#9a8cff", si: 0.5, exp: 1.1 },
  hall: { top: "#14081f", hor: "#14081f", fog: "#1a0b26", fd: 0.0, hs: "#ff9ad5", hg: "#2a0e20", hi: 0.9, sc: "#ffd2a0", si: 0.3, exp: 1.05 },
  room: { top: "#10131f", hor: "#10131f", fog: "#0c0e16", fd: 0.0, hs: "#7a8ac0", hg: "#2a2a36", hi: 1.1, sc: "#8fa8ff", si: 0.4, exp: 1.0 },
  dawn: { top: "#2b3d7a", hor: "#ff9f7e", fog: "#e9a48c", fd: 0.004, hs: "#ffbfa3", hg: "#3c3552", hi: 0.8, sc: "#ff9455", si: 1.8, exp: 1.0 },
};
let curEnv = null; let sunLow = false;
function setEnv(k) { if (curEnv === k) return; curEnv = k; const e = ENV[k]; sunLow = !!e.sunLow; winGlass.emissive.copy(k === "day" ? DAY_WIN : DUSK_WIN); winGlass.emissiveIntensity = k === "day" ? 0.4 : 0.9; skyU.top.value.set(e.top); skyU.hor.value.set(e.hor); scene.fog.color.set(e.fog); scene.fog.density = e.fd; hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; sun.color.set(e.sc); sun.intensity = e.si; renderer.toneMappingExposure = e.exp; lamps.forEach((l) => (l.material.emissiveIntensity = k === "dawn" || k === "vegas" || k === "dusk" ? 2.4 : 0)); duskLights.forEach((l) => (l.intensity = k === "dusk" ? 45 : 0)); scene.environmentIntensity = k === "day" ? 0.28 : 0.22; }
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.4, 0.5, 0.9));
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.3 }, flash: { value: 0 }, sat: { value: 1.12 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig; uniform float flash; uniform float sat; varying vec2 vUv;
    void main(){ vec4 c=texture2D(tDiffuse,vUv); float g=dot(c.rgb,vec3(.299,.587,.114)); c.rgb=mix(vec3(g),c.rgb,sat);
      vec2 d=vUv-.5; d.x*=.62; c.rgb*=mix(1.,smoothstep(.78,.25,length(d)),vig); c.rgb=mix(c.rgb,vec3(1.),flash); gl_FragColor=c; }` });
composer.addPass(grade); composer.addPass(new OutputPass());

// ---------- Materialien / Geometrie ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o })); return matCache.get(k); }
const GOLD = new THREE.MeshStandardMaterial({ color: "#f2b81e", metalness: 0.85, roughness: 0.28, emissive: "#6b4500", emissiveIntensity: 0.35 });
function box(w, h, d, mat, r = 0) { const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function cyl(rt, rb, h, mat, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function sph(r, mat, s = 20) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, s, s), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
function plane(w, d, mat, x, y, z) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); return p; }
function wallSign(tex, w, h, x, y, z, ry, emissive = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#fff", emissiveMap: tex, emissiveIntensity: emissive })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
const white = M("#ffffff");
const winGlass = new THREE.MeshStandardMaterial({ color: "#2b4d8c", roughness: 0.15, metalness: 0.3, emissive: "#0a1a40", emissiveIntensity: 0.4 });

// ---------- Gesichter ----------
const faceCache = new Map();
function faceTex(expr, blink = false, tattoo = false) {
  const key = expr + blink + tattoo; if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(256, 256, (c) => {
    const ink = "#1d1a1a"; c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = "round"; c.lineJoin = "round";
    const eyeY = 108, dx = 46, shock = expr === "shock" || expr === "tempted" || expr === "puke";
    if (expr === "disgust" || expr === "puke") { const g = c.createLinearGradient(0, 120, 0, 256); g.addColorStop(0, "rgba(120,200,80,0)"); g.addColorStop(1, "rgba(110,190,70,0.75)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = ink; }
    for (const s of [-1, 1]) { const x = 128 + s * dx;
      if (blink) { c.lineWidth = 9; c.beginPath(); c.moveTo(x - 16, eyeY + 4); c.lineTo(x + 16, eyeY + 4); c.stroke(); }
      else if (expr === "grin" || expr === "happy" || expr === "shout") { c.lineWidth = 11; c.beginPath(); c.arc(x, eyeY + 10, 17, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      else { c.beginPath(); c.ellipse(x, eyeY + (expr === "sad" ? 4 : 0), shock ? 19 : 16, shock ? 27 : expr === "sad" ? 18 : 21, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 5, eyeY - 8, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = ink; } }
    c.lineWidth = 10; const brow = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    if (shock) { brow(64, 62, 102, 56); brow(154, 56, 192, 62); } else if (expr === "sad") { brow(66, 78, 100, 68); brow(156, 68, 190, 78); }
    else if (expr === "smug" || expr === "sly") { brow(66, 76, 102, 74); brow(154, 60, 190, 70); } else if (expr === "angry" || expr === "angryC") { brow(64, 66, 104, 82); brow(152, 82, 192, 66); } else if (expr === "disgust") { brow(64, 70, 102, 82); brow(154, 82, 192, 70); } else { brow(68, 74, 100, 70); brow(156, 70, 188, 74); }
    c.lineWidth = 9;
    if (expr === "neutral") { c.beginPath(); c.arc(128, 160, 24, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
    else if (expr === "happy" || expr === "shout") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.moveTo(expr === "shout" ? 84 : 88, 154); c.quadraticCurveTo(128, expr === "shout" ? 240 : 224, expr === "shout" ? 172 : 168, 154); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#ff7d8c"; c.beginPath(); c.ellipse(128, expr === "shout" ? 200 : 190, 18, 9, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.fillRect(96, 156, 64, 12); }
    else if (expr === "grin") { c.fillStyle = "#fff"; rr(c, 74, 148, 108, 46, 20); c.fill(); c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(78, 171); c.lineTo(178, 171); c.stroke(); }
    else if (expr === "shock") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(128, 176, 17, 24, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.stroke(); }
    else if (expr === "tempted" || expr === "sly") { c.lineWidth = 8; c.beginPath(); c.moveTo(94, 166); c.quadraticCurveTo(140, 190, 170, 150); c.stroke(); }
    else if (expr === "sad") { c.beginPath(); c.arc(128, 196, 26, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (expr === "smug") { c.beginPath(); c.moveTo(96, 166); c.quadraticCurveTo(140, 186, 168, 154); c.stroke(); }
    else if (expr === "angry") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(128, 178, 26, 14, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.stroke(); }
    else if (expr === "angryC") { c.beginPath(); c.moveTo(100, 178); c.lineTo(156, 178); c.stroke(); }
    else if (expr === "disgust") { c.lineWidth = 8; c.beginPath(); c.moveTo(92, 176); for (let x = 92; x <= 164; x += 12) c.lineTo(x, 176 + (((x - 92) / 12) % 2 ? -8 : 8)); c.stroke(); c.fillStyle = "#7bd35a"; c.beginPath(); c.ellipse(78, 150, 14, 9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(178, 150, 14, 9, 0, 0, 7); c.fill(); }
    else if (expr === "puke") { c.fillStyle = "#3a1a10"; c.beginPath(); c.ellipse(128, 182, 30, 30, 0, 0, 7); c.fill(); c.fillStyle = "#8fd14f"; c.beginPath(); c.ellipse(128, 196, 24, 16, 0, 0, 7); c.fill(); }
    if (tattoo) { c.save(); c.strokeStyle = "#6a4bd8"; c.fillStyle = "rgba(150,120,255,0.55)"; c.lineWidth = 3; c.beginPath(); c.moveTo(212, 62); c.lineTo(222, 74); c.lineTo(214, 82); c.lineTo(226, 94); c.lineTo(216, 100); c.lineTo(224, 112); c.lineTo(210, 104); c.lineTo(216, 92); c.lineTo(204, 84); c.lineTo(212, 74); c.closePath(); c.fill(); c.stroke(); c.restore();
      c.save(); c.strokeStyle = "#2f3a48"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(172, 150); c.lineTo(172, 140); c.lineTo(178, 145); c.lineTo(183, 136); c.lineTo(188, 145); c.lineTo(194, 140); c.lineTo(194, 150); c.closePath(); c.stroke(); for (const x of [172, 183, 194]) { c.beginPath(); c.arc(x, x === 183 ? 133 : 137, 2, 0, 7); c.stroke(); } c.restore(); c.strokeStyle = "#3a4a5a"; c.lineWidth = 3; c.beginPath(); c.moveTo(196, 122); c.bezierCurveTo(206, 140, 192, 156, 202, 176); c.bezierCurveTo(208, 190, 198, 200, 204, 214); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(200 + (k % 2 ? 4 : -2), 140 + k * 18, 3, 0, 7); c.stroke(); } }
  });
  faceCache.set(key, t); return t;
}

// ---------- Figuren ----------
const SKIN = ["#f5cfa6", "#e3ad7f", "#c98b5b", "#8f5b3b", "#f9dcc0"];
const actors = [];
const camoTex = canvasTex(256, 256, (c) => { c.fillStyle = "#4b5236"; c.fillRect(0, 0, 256, 256); const r = mulberry32(42); const cols = ["#2b2d22", "#6d6a48", "#8a8460", "#3a3f2a"]; for (let i = 0; i < 60; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); c.ellipse(r() * 256, r() * 256, 14 + r() * 26, 8 + r() * 16, r() * 3, 0, 7); c.fill(); } });
camoTex.wrapS = camoTex.wrapT = THREE.RepeatWrapping;
const CAMO = new THREE.MeshStandardMaterial({ map: camoTex, roughness: 0.9 });
function makeChar(o) {
  const skin = M(o.skin || SKIN[0]);
  const shirt = o.shirtMat || M(o.shirt || "#3a7bd5", { roughness: 0.8 });
  const sleeve = o.sleeveMat || shirt;
  const pants = o.pantsMat || M(o.pants || "#2b3b5c", { roughness: 0.85 });
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const legs = [-0.52, 0.52].map((x) => { const p = new THREE.Group(); p.position.set(x, 2.2, 0); const l = box(0.98, 2.2, 1.0, pants, 0.12); l.position.y = -1.1; p.add(l); const sh = box(1.02, 0.32, 1.12, M(o.shoes || "#2a2a2a"), 0.1); sh.position.set(0, -2.08, 0.06); p.add(sh); body.add(p); return p; });
  const torso = box(2.08, 2.25, 1.05, shirt, 0.16); torso.position.y = 3.32; body.add(torso);
  const arms = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 1.52, 4.3, 0); const a = box(0.92, 1.75, 0.94, sleeve, 0.14); a.position.y = -0.82; p.add(a); const hd = box(0.84, 0.5, 0.86, skin, 0.14); hd.position.y = -1.9; p.add(hd); if (o.ring && s > 0) p.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 16), GOLD), 0, -1.95, 0.42)); body.add(p); return p; });
  const head = new THREE.Group(); head.position.y = 4.5; body.add(head);
  const hw = o.headW || 1.55;
  head.add(at(box(hw, 1.5, 1.5, skin, 0.3), 0, 0.8, 0));
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(o.face || "neutral", false, o.tattoo), transparent: true, roughness: 0.9, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), faceMat); face.position.set(0, 0.8, 0.765); head.add(face);
  const hairMat = M(o.hair || "#4a3020", { roughness: 0.9 });
  const hs = o.hairStyle || "short";
  if (hs === "short") { head.add(at(box(hw + 0.11, 0.42, 1.62, hairMat, 0.16), 0, 1.62, -0.02)); head.add(at(box(hw + 0.11, 0.9, 0.3, hairMat, 0.1), 0, 1.18, -0.72)); }
  if (hs === "spiky") { for (let i = 0; i < 6; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 6), hairMat); cn.position.set(-0.55 + (i % 3) * 0.55, 1.72, i < 3 ? 0.3 : -0.35); cn.rotation.z = ((i % 3) - 1) * 0.35; cn.castShadow = true; head.add(cn); } head.add(at(box(1.62, 0.3, 1.58, hairMat, 0.12), 0, 1.6, 0)); }
  if (hs === "bun") { head.add(at(box(1.64, 0.4, 1.6, hairMat, 0.16), 0, 1.6, -0.03)); head.add(at(sph(0.42, hairMat), 0, 1.95, -0.45)); }
  if (hs === "swoop") { head.add(at(box(hw + 0.12, 0.5, 1.64, hairMat, 0.2), 0, 1.66, -0.02)); const f = box(hw * 0.8, 0.34, 0.5, hairMat, 0.14); f.position.set(0.15, 1.52, 0.6); f.rotation.z = -0.12; head.add(f); head.add(at(box(hw + 0.1, 0.8, 0.3, hairMat, 0.1), 0, 1.2, -0.72)); }
  if (o.cap) { const cm = M("#121214", { roughness: 0.7 }); head.add(at(box(1.7, 0.6, 1.68, cm, 0.24), 0, 1.72, 0)); const brim = box(1.5, 0.1, 0.95, cm, 0.04); brim.position.set(0, 1.46, 1.15); brim.rotation.x = 0.08; head.add(brim);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.42), new THREE.MeshStandardMaterial({ map: signTex("M", { w: 256, h: 160, bg: "rgba(0,0,0,0)", fg: "#f2f2f2", fs: 140, r: 0 }), transparent: true })); logo.position.set(0, 1.78, 0.85); head.add(logo);
    head.add(at(box(hw + 0.08, 0.4, 0.3, hairMat, 0.1), 0, 1.25, -0.7)); }
  if (o.beard) { const bm = M(o.beard, { roughness: 1 }); head.add(at(box(1.5, 0.6, 0.34, bm, 0.14), 0, 0.1, 0.66)); }
  if (o.glasses) { const gm = M("#222"); for (const s of [-1, 1]) head.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20), gm), s * 0.255, 0.92, 0.8)); }
  let crown = null;
  if (o.crown) {
    crown = new THREE.Group(); crown.position.set(0, 1.5, 0); head.add(crown);
    const CG = new THREE.MeshStandardMaterial({ color: "#f7c21a", metalness: 0.75, roughness: 0.28, emissive: "#7a5200", emissiveIntensity: 0.3 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.16, 0.62, 40, 1, true), CG); band.material.side = THREE.DoubleSide; band.position.y = 0.31; band.castShadow = true; crown.add(band);
    for (const y of [0.04, 0.6]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(y > 0.3 ? 1.21 : 1.17, 0.06, 8, 48), CG); rim.rotation.x = Math.PI / 2; rim.position.y = y; crown.add(rim); }
    const ptShape = new THREE.Shape(); ptShape.moveTo(-0.5, 0); ptShape.quadraticCurveTo(-0.22, 0.25, -0.06, 0.82); ptShape.lineTo(0.06, 0.82); ptShape.quadraticCurveTo(0.22, 0.25, 0.5, 0); ptShape.closePath();
    const ptGeo = new THREE.ExtrudeGeometry(ptShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); ptGeo.translate(0, 0, -0.03);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const pt = new THREE.Mesh(ptGeo, CG); pt.position.set(Math.sin(a) * 1.19, 0.6, Math.cos(a) * 1.19); pt.rotation.y = a; pt.rotation.x = -0.12; pt.castShadow = true; crown.add(pt); const ball = sph(0.11, CG, 10); ball.position.set(Math.sin(a) * 1.08, 1.47, Math.cos(a) * 1.08); crown.add(ball); }
    const gems = [["#e0102a", 0], ["#2a5bff", 0.55], ["#ff6fb0", -0.55], ["#e0102a", 1.1], ["#2a5bff", -1.1]];
    for (const [col, a] of gems) { const g = sph(0.17, new THREE.MeshStandardMaterial({ color: col, roughness: 0.08, metalness: 0.1, emissive: col, emissiveIntensity: 0.35 }), 14); g.scale.set(1, 1.25, 0.45); g.position.set(Math.sin(a) * 1.22, 0.32, Math.cos(a) * 1.22); g.rotation.y = a; crown.add(g); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; if (gems.some(([, ga]) => Math.abs(((a - ga + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.2)) continue; const d = sph(0.045, CG, 6); d.position.set(Math.sin(a) * 1.22, 0.32, Math.cos(a) * 1.22); crown.add(d); }
  }
  if (o.post) { const pm = M("#f2c200", { roughness: 0.6 }); body.add(at(box(2.12, 0.28, 1.09, pm), 0, 2.6, 0)); const strap = box(0.22, 3.1, 0.08, pm); strap.position.set(0, 3.4, 0.56); strap.rotation.z = -0.72; body.add(strap); const bag = box(1.4, 1.1, 0.6, pm, 0.12); bag.position.set(-1.05, 2.4, 0.6); body.add(bag); const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), new THREE.MeshStandardMaterial({ map: signTex("POST", { w: 256, h: 120, bg: "#f2c200", fg: "#1b2b5a", fs: 96, r: 10 }) })); lbl.position.set(-1.05, 2.45, 0.91); body.add(lbl); }
  if (o.chain) { const ch = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.075, 8, 30, Math.PI), GOLD); ch.rotation.z = Math.PI; ch.position.set(0, 4.3, 0.55); body.add(ch); }
  if (o.hoodie) { const hd = box(1.7, 0.8, 0.5, shirt, 0.2); hd.position.set(0, 4.35, -0.62); body.add(hd); for (const s of [-0.32, 0.32]) body.add(at(cyl(0.05, 0.05, 0.9, M("#f2f2f2"), 6), s, 3.8, 0.56)); }
  if (o.camoShoulders) { for (const s of [-1, 1]) body.add(at(box(0.7, 0.55, 1.08, CAMO, 0.1), s * 0.72, 4.18, 0)); }
  if (o.bag) { const strap = box(0.2, 3.1, 0.08, M("#1a1a1a")); strap.position.set(0, 3.4, 0.56); strap.rotation.z = 0.72; body.add(strap); body.add(at(box(1.05, 0.62, 0.42, M("#151515", { roughness: 0.4 }), 0.12), 0.65, 2.55, 0.62)); body.add(at(box(0.5, 0.08, 0.05, GOLD), 0.65, 2.6, 0.85)); }
  if (o.patches) { body.add(at(box(0.5, 0.42, 0.06, M("#5d5d5d")), -0.55, 2.8, 0.55)); body.add(at(box(0.36, 0.3, 0.06, M("#6b5b4b")), 0.5, 3.9, 0.55)); }
  if (o.apron) { const ap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.2, 0.08), [white, white, white, white, new THREE.MeshStandardMaterial({ map: signTex("POMMES", { w: 512, h: 512, bg: "#ffffff", fg: "#e0102a", fs: 120, r: 30 }) }), white]); ap.position.set(0, 2.9, 0.56); ap.castShadow = true; body.add(ap); }
  root.scale.setScalar(o.scale || 1);
  const a = { root, body, legs, arms, head, face, faceMat, crown, expr: o.face || "neutral", blinkSeed: o.seed || 1, tattoo: !!o.tattoo };
  a.setFace = (e) => { a.expr = e; };
  a.applyFace = (t) => { const bl = (t * 1.0 + a.blinkSeed * 0.37) % 3.1 < 0.11 && !["shout", "grin", "happy"].includes(a.expr); const tex = faceTex(a.expr, bl, a.tattoo); if (faceMat.map !== tex) { faceMat.map = tex; faceMat.needsUpdate = true; } };
  a.pose = (p = {}) => { legs[0].rotation.x = p.lL || 0; legs[1].rotation.x = p.lR || 0; arms[0].rotation.set(p.aLx || 0, p.aLy || 0, p.aLz || 0); arms[1].rotation.set(p.aRx || 0, p.aRy || 0, p.aRz || 0); head.rotation.set(p.hx || 0, p.hy || 0, p.hz || 0); body.position.y = p.by || 0; body.position.z = p.bzz || 0; body.rotation.set(p.bx || 0, p.bry || 0, p.bz || 0); };
  a.walk = (ph, amt = 1, extra = {}) => { const s = Math.sin(ph) * 0.62 * amt; a.pose({ lL: s, lR: -s, aLx: -s * 0.9, aRx: s * 0.9, by: Math.abs(Math.cos(ph)) * 0.12 * amt, ...extra }); };
  a.idle = (t, extra = {}) => { const b = Math.sin(t * 2.2 + (o.seed || 0)) * 0.04; a.pose({ aLz: 0.05, aRz: -0.05, hz: b * 0.6, hx: b * 0.5, ...extra }); };
  a.sit = (t, extra = {}) => { const b = Math.sin(t * 1.8 + (o.seed || 0)) * 0.03; a.pose({ lL: -1.5, lR: -1.42, by: -2.05, bx: -0.12, hx: 0.15 + b, aLx: -0.5, aRx: -0.6, aLz: 0.15, aRz: -0.15, ...extra }); };
  a.place = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.y = ry; root.visible = true; };
  root.visible = false; scene.add(root); actors.push(a); return a;
}

const dummy = new THREE.Object3D();
// ---------- Welt: große, lebendige Stadt ----------
plane(1600, 1600, M("#7fcf5a", { roughness: 1 }), 0, 0, 0);
const hillM = M("#5fb84a", { roughness: 1 });
for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 420 + hash(i, 7) * 80; const h = new THREE.Mesh(new THREE.SphereGeometry(90 + hash(i, 9) * 60, 20, 12), hillM); h.scale.set(1, 0.42 + hash(i, 3) * 0.25, 1); h.position.set(Math.cos(a) * r, -10, Math.sin(a) * r - 60); scene.add(h); }
plane(18, 340, M("#5b5f6b", { roughness: 0.9 }), 0, 0.02, -60);
for (const s of [-1, 1]) { plane(5.5, 340, M("#d9d2c5", { roughness: 0.95 }), s * 11.75, 0.05, -60); scene.add(at(box(0.5, 0.3, 340, M("#bdb5a6")), s * 9.1, 0.15, -60)); }
for (let z = 100; z > -225; z -= 9) plane(0.5, 4, M("#fff6d0"), 0, 0.04, z);
const PAL = ["#ff9fc2", "#7fe0d6", "#ffd65c", "#b9a2ff", "#9be38b", "#ff9b6b", "#8fc8ff", "#fff0b3", "#f7b2a0"];
const ROOF = ["#e2544f", "#3d5a99", "#7a3fa0", "#d97b29", "#2f8f6d"];
function prism(w, h, d, mat) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function house(x, z, face, w, h, d, seed, detail = true) {
  const g = new THREE.Group(); const r = mulberry32(seed); const col = PAL[Math.floor(r() * PAL.length)];
  g.add(at(box(d, h, w, M(col), 0.3), 0, h / 2, 0)); g.add(at(box(d + 0.6, 0.6, w + 0.6, M("#ffffff")), 0, h - 0.3, 0));
  const roof = prism(d + 1.4, 5 + r() * 3, w + 1, M(ROOF[Math.floor(r() * ROOF.length)])); roof.position.y = h; g.add(roof);
  if (r() > 0.4) g.add(at(box(1.4, 3.5, 1.4, M("#8a4b3a")), d * 0.2, h + 3, w * 0.25));
  if (detail) {
    const rows = Math.max(3, Math.floor((h - 3) / 4.2)), cols = Math.max(3, Math.floor(w / 4.2));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      if (i === 0 && j === Math.floor(cols / 2)) continue;
      const zz = -w / 2 + (j + 0.5) * (w / cols), yy = 3.6 + i * 4.2;
      g.add(at(box(0.3, 2.6, 2.1, white), d / 2 + 0.1, yy, zz)); g.add(at(box(0.3, 2.2, 1.7, winGlass), d / 2 + 0.2, yy, zz));
      if (i > 0 && j % 2 === 0 && r() > 0.55) { g.add(at(box(1.4, 0.25, 3.2, M("#ffffff")), d / 2 + 0.8, yy - 1.4, zz)); g.add(at(box(0.12, 1.0, 3.2, M("#3a3a46")), d / 2 + 1.45, yy - 0.8, zz)); }
      if (i > 0 && r() > 0.8) g.add(at(box(0.6, 0.5, 1.8, M(["#ff6fae", "#ffd84a", "#e63946"][Math.floor(r() * 3)])), d / 2 + 0.55, yy - 1.2, zz));
    }
    g.add(at(box(0.3, 3.8, 2.4, M("#6b3f24")), d / 2 + 0.12, 1.9, 0)); g.add(at(box(1.6, 0.2, 3.2, M("#ffffff")), d / 2 + 0.8, 4.0, 0));
  }
  g.position.set(x, 0, z); g.rotation.y = face === 1 ? 0 : face === -1 ? Math.PI : face === "z+" ? -Math.PI / 2 : Math.PI / 2;
  scene.add(g); return g;
}
function tree(x, z, s = 1) { const g = new THREE.Group(); g.add(at(cyl(0.35, 0.5, 3.4, M("#7a5230")), 0, 1.7, 0)); const lm = M("#43b043", { roughness: 0.85 }); g.add(at(sph(2.1, lm, 14), 0, 4.6, 0)); g.add(at(sph(1.5, lm, 12), 1.2, 5.6, 0.3)); g.add(at(sph(1.4, lm, 12), -1.1, 5.4, -0.4)); g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g); return g; }
function lamp(x, z) { const g = new THREE.Group(); g.add(at(cyl(0.15, 0.2, 8, M("#2d2d38")), 0, 4, 0)); const b = sph(0.5, new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf6b", emissiveIntensity: 0 })); b.position.y = 8.2; g.add(b); lamps.push(b); g.position.set(x, 0, z); scene.add(g); }
const SKIP_L = [-45];
let seed = 21;
for (let z = 75; z > -205; z -= 16) {
  house(21, z, -1, 15, 18 + hash(seed) * 10, 12, seed++);
  if (!SKIP_L.some((k) => Math.abs(z - k) < 9)) house(-21, z, 1, 15, 18 + hash(seed) * 10, 12, seed++); else seed++;
  if (z + 6 > 22 || z + 6 < -84) house(44, z + 6, -1, 15, 26 + hash(seed) * 14, 14, seed++, false); else seed++;
  house(-44, z - 4, 1, 15, 26 + hash(seed) * 14, 14, seed++, false);
  tree(10.5, z + 8, 0.85); if (z - 6 < -25 || z - 6 > 12) tree(-10.5, z - 6, 0.85); if (z + 2 < -25 || z + 2 > 12) lamp(-9.6, z + 2); lamp(9.6, z - 6);
}
// Hochhaus-Skyline
const towerTex = canvasTex(128, 256, (c) => { c.fillStyle = "#6f8fb8"; c.fillRect(0, 0, 128, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { c.fillStyle = hash(x + y * 7, 5) > 0.75 ? "#ffe9a8" : hash(x * 3 + y, 2) > 0.5 ? "#a9c6ea" : "#4d6d99"; c.fillRect(6 + x * 20, 6 + y * 16, 14, 10); } });
towerTex.wrapS = towerTex.wrapT = THREE.RepeatWrapping;
const towers = [];
for (let i = 0; i < 34; i++) {
  const r = mulberry32(4000 + i); const ang = -Math.PI * 0.95 + r() * Math.PI * 1.9; const dist = 170 + r() * 120;
  const x = Math.sin(ang) * dist, z = -60 - Math.cos(ang) * dist; if (Math.abs(x) < 70 && z > -240) continue;
  const h = 70 + r() * 110, w = 18 + r() * 16; const tex = towerTex.clone(); tex.needsUpdate = true; tex.repeat.set(w / 14, h / 28);
  const m = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.25, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0 });
  const t = box(w, h, w, m); t.position.set(x, h / 2, z); scene.add(t); towers.push(m);
  if (r() > 0.5) scene.add(at(cyl(0.4, 0.4, 14, M("#ccc")), x, h + 7, z));
}
// Wolken
const cloudM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 });
const clouds = [];
for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const r = mulberry32(5000 + i); for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(8 + r() * 8, 14, 10), cloudM); sp.position.set((k - 2) * 9 + r() * 4, r() * 4, r() * 8); sp.scale.y = 0.6; g.add(sp); } g.userData = { x: -260 + r() * 520, z: -320 + r() * 420, y: 130 + r() * 50 }; scene.add(g); clouds.push(g); }
// Vögel (Schwärme)
const birdM = M("#2b2b33", { side: THREE.DoubleSide });
const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.35, 1.2, 0, 0.05], 3)); wingGeo.computeVertexNormals();
const birds = [];
for (let i = 0; i < 30; i++) { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.8), birdM); g.add(body); const wl = new THREE.Mesh(wingGeo, birdM); const wr = new THREE.Mesh(wingGeo, birdM); wr.scale.x = -1; g.add(wl, wr); g.userData = { wl, wr, r: mulberry32(6000 + i) }; g.scale.setScalar(1.3); scene.add(g); birds.push(g); }
function updateBirds(t) { birds.forEach((b, i) => { const r = b.userData.r; const r0 = mulberry32(6000 + i); const ox = (r0() - 0.5) * 14, oy = (r0() - 0.5) * 5, oz = (r0() - 0.5) * 14, ph = r0() * 6;
  const flock = i < 16 ? 0 : 1; const c = flock === 0 ? { x: 25 + Math.cos(t * 0.22) * 55, y: 34 + Math.sin(t * 0.5) * 4, z: -35 + Math.sin(t * 0.22) * 55 } : { x: 50 - ((t * 7) % 140) + 70 * 0, y: 20 + Math.sin(t * 0.7) * 2, z: -26 + Math.sin(t * 0.3) * 10 };
  const dir = flock === 0 ? Math.atan2(-Math.sin(t * 0.22), Math.cos(t * 0.22)) + Math.PI : -Math.PI / 2;
  b.position.set(c.x + ox, c.y + oy + Math.sin(t * 2 + ph) * 0.4, c.z + oz); b.rotation.y = dir; const fl = Math.sin(t * 13 + ph) * 0.7; b.userData.wl.rotation.z = fl; b.userData.wr.rotation.z = -fl; }); }
// Autos
const CARC = ["#e63946", "#3a86ff", "#ffbe0b", "#06d6a0", "#ffffff", "#8338ec"];
const cars = [];
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const cm = new THREE.MeshStandardMaterial({ color: CARC[i], metalness: 0.4, roughness: 0.3 }); g.add(at(box(3.4, 1.5, 6.6, cm, 0.4), 0, 1.25, 0)); g.add(at(box(3.0, 1.2, 3.6, new THREE.MeshStandardMaterial({ color: "#1d2a3a", roughness: 0.05, metalness: 0.6 }), 0.35), 0, 2.4, -0.3)); for (const [x, z] of [[-1.6, 2.1], [1.6, 2.1], [-1.6, -2.1], [1.6, -2.1]]) { const wl = cyl(0.62, 0.62, 0.5, M("#111"), 16); wl.rotation.z = Math.PI / 2; wl.position.set(x, 0.62, z); g.add(wl); } g.userData = { lane: i % 2 ? 4.3 : -4.3, dir: i % 2 ? -1 : 1, off: i * 55, sp: 11 + i }; scene.add(g); cars.push(g); }
function updateCars(t) { cars.forEach((c) => { const u = c.userData; let z = (u.off + t * u.sp) % 300; z = u.dir > 0 ? 90 - z : -210 + z; c.position.set(u.lane, 0, z); c.rotation.y = u.dir > 0 ? Math.PI : 0; }); }
// Autohaus
const dealer = new THREE.Group(); scene.add(dealer);
dealer.add(at(box(14, 11, 16, M("#e8eef5"), 0.3), -21, 5.5, -45));
const glass = new THREE.Mesh(new THREE.BoxGeometry(0.15, 7, 13), new THREE.MeshPhysicalMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.22, roughness: 0.02, metalness: 0.1, depthWrite: false, envMapIntensity: 1.5 })); glass.position.set(-13.9, 3.8, -45); dealer.add(glass);
const frameM = M("#c7ccd4", { metalness: 0.6, roughness: 0.3 });
scene.add(at(box(0.5, 7.6, 0.5, frameM), -13.9, 3.8, -51.6)); scene.add(at(box(0.5, 7.6, 0.5, frameM), -13.9, 3.8, -38.4)); scene.add(at(box(0.5, 0.6, 13.5, frameM), -13.9, 7.5, -45)); scene.add(at(box(0.5, 0.5, 13.5, frameM), -13.9, 0.25, -45));
for (const z of [-48.5, -42.5]) { const st = box(0.06, 5.5, 0.12, M("#ffffff", { transparent: true, opacity: 0.35 })); st.position.set(-13.8, 4.2, z); st.rotation.x = 0.6; scene.add(st); }
plane(12.5, 15, M("#f4f4f4", { roughness: 0.2, metalness: 0.1 }), -21, 0.12, -45);
wallSign(signTex("AUTOHAUS", { w: 1024, h: 200, bg: "#1b1f2a", fg: "#ffd84a", fs: 140 }), 9, 1.8, -13.6, 9.3, -45, Math.PI / 2);
const car = new THREE.Group(); const carM = new THREE.MeshStandardMaterial({ color: "#ffcc00", roughness: 0.2, metalness: 0.6 });
const cb = new THREE.Shape(); cb.moveTo(-4.4, 0.4); cb.lineTo(4.4, 0.4); cb.lineTo(4.6, 1.2); cb.lineTo(1.6, 1.5); cb.lineTo(0.2, 2.5); cb.lineTo(-2.4, 2.5); cb.lineTo(-4.5, 1.6); cb.closePath();
const cg = new THREE.ExtrudeGeometry(cb, { depth: 3.6, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 3 }); cg.translate(0, 0, -1.8); const cmesh = new THREE.Mesh(cg, carM); cmesh.castShadow = true; car.add(cmesh);
const cw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 3.4), new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.05, metalness: 0.7 })); cw.position.set(-0.8, 2.15, 0); cw.rotation.z = -0.25; car.add(cw);
for (const [x, z] of [[-2.9, 1.9], [2.9, 1.9], [-2.9, -1.9], [2.9, -1.9]]) { const wl = cyl(0.75, 0.75, 0.5, M("#111"), 20); wl.rotation.x = Math.PI / 2; wl.position.set(x, 0.75, z); car.add(wl); }
car.position.set(-21, 0.1, -45); car.rotation.y = Math.PI / 2 + 0.5; scene.add(car);
const priceM = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshStandardMaterial({ map: signTex("300.000 €", { w: 512, h: 200, bg: "#ffffff", fg: "#e0102a", fs: 110, border: "#111", r: 20 }) })); priceM.position.set(-17.5, 1.6, -41.5); priceM.rotation.y = Math.PI / 2; scene.add(priceM);
// Bahnhof
const stone = M("#e9dcc5", { roughness: 0.9 });
plane(60, 90, M("#a9a39a", { roughness: 0.95 }), 40, 0.05, -30);
scene.add(at(box(22, 22, 64, stone, 0.3), 71, 11, -30)); scene.add(at(box(16, 14, 16, M("#d8c6a8"), 0.3), 70, 29, -30)); scene.add(at(prism(18, 7, 18, M("#3d5a99")), 70, 36, -30));
wallSign(signTex("BUXTEHUDE\nHauptbahnhof", { w: 1536, h: 400, bg: "#1f3b73", fg: "#ffffff", fs: 160, r: 30 }), 20, 5.2, 59.85, 16.2, -30, -Math.PI / 2, 0.25);
const clockTex = canvasTex(256, 256, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = "#222"; c.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.lineWidth = 8; c.beginPath(); c.moveTo(128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95); c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.stroke(); } c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.beginPath(); c.moveTo(128, 128); c.lineTo(180, 158); c.stroke(); });
const clk = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshStandardMaterial({ map: clockTex })); clk.position.set(61.9, 29, -30); clk.rotation.y = -Math.PI / 2; scene.add(clk);
for (let i = 0; i < 7; i++) { const zz = -51 + i * 7; scene.add(at(box(0.4, 7, 4, i === 3 ? M("#7b4a2a") : winGlass), 59.9, 3.5, zz)); scene.add(at(box(0.5, 0.7, 4.8, white), 59.9, 7.3, zz)); scene.add(at(box(0.4, 4, 3.4, winGlass), 59.9, 11, zz)); }
const plazaTrees = [[46, -70], [46, -52], [46, -8], [46, 10]].map(([x, z]) => tree(x, z, 1.0));
for (let i = 0; i < 6; i++) scene.add(at(box(0.6, 0.8, 4, M("#7a5230")), 50, 0.4, -60 + i * 10));
// Tauben auf dem Platz
const pigeons = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const pm = M(i % 3 ? "#8a8f9c" : "#6d7180"); g.add(at(box(0.5, 0.45, 0.8, pm, 0.15), 0, 0.42, 0)); const hd = box(0.3, 0.3, 0.3, pm, 0.1); hd.position.set(0, 0.75, 0.38); g.add(hd); g.add(at(box(0.08, 0.06, 0.16, M("#e8a33a")), 0, 0.72, 0.58)); g.userData = { hd, r: mulberry32(7000 + i) }; scene.add(g); pigeons.push(g); }
function updatePigeons(t) { pigeons.forEach((p, i) => { const r0 = mulberry32(7000 + i); const x = 50 + r0() * 6, z = -27 + r0() * 8; p.position.set(x + Math.sin(t * 0.4 + i) * 0.6, 0, z + Math.cos(t * 0.3 + i) * 0.6); p.rotation.y = r0() * 6 + Math.sin(t * 0.5 + i); p.userData.hd.position.y = 0.75 - Math.max(0, Math.sin(t * 5 + i * 1.3)) * 0.35; }); }
// Streaming-Zimmer
const room = new THREE.Group(); scene.add(room); room.position.set(300, 0, 300);
const rb = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 14), M("#4a4e66", { side: THREE.BackSide })); rb.position.y = 4.5; rb.receiveShadow = true; room.add(rb);
room.add(at(box(6, 0.3, 2.6, M("#3a2a20")), 0, 3.0, -5)); room.add(at(box(0.3, 3, 0.3, M("#222")), -2.7, 1.5, -5)); room.add(at(box(0.3, 3, 0.3, M("#222")), 2.7, 1.5, -5));
const offT = canvasTex(512, 288, (c, w, h) => { c.fillStyle = "#0a0a0f"; c.fillRect(0, 0, w, h); c.font = `86px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#b8b8cc"; c.fillText("OFFLINE", w / 2, h / 2 - 10); c.font = `34px "${FONT}"`; c.fillText("seit 2016", w / 2, h / 2 + 60); c.strokeStyle = "#ffffff22"; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w, 0); c.lineTo(w - 40 - i * 22, 30 + i * 26); c.stroke(); } });
const mon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.25), [M("#111"), M("#111"), M("#111"), M("#111"), new THREE.MeshStandardMaterial({ map: offT, emissive: "#fff", emissiveMap: offT, emissiveIntensity: 1.0 }), M("#111")]); mon.position.set(0, 4.7, -5.6); room.add(mon); room.add(at(box(0.3, 1.2, 0.3, M("#111")), 0, 3.6, -5.7));
const chair = new THREE.Group(); chair.add(at(box(2.2, 0.5, 2.2, M("#c0392b"), 0.2), 0, 2.2, 0)); chair.add(at(box(2.2, 3.4, 0.5, M("#c0392b"), 0.2), 0, 3.9, 1.0)); chair.add(at(cyl(0.15, 0.15, 1.8, M("#333")), 0, 1.0, 0)); chair.position.set(3.2, 0, -2.4); chair.rotation.y = -0.7; room.add(chair);
const roomLight = new THREE.PointLight("#8fb0ff", 140, 30, 1.6); roomLight.position.set(-4, 6, 2); room.add(roomLight);
const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: "#c9d3ff" }), 80); room.add(dust);
// Haustür für die Postszene (linkes Haus bei z=-5, Fassade x=-15)
const parcel = new THREE.Group(); const cardM = M("#c49a63", { roughness: 1 });
const pBody = box(1.6, 1.1, 1.3, cardM, 0.04); pBody.position.y = 0.55; parcel.add(pBody); parcel.add(at(box(1.62, 0.06, 0.25, M("#d9c08a")), 0, 1.11, 0));
const flapA = new THREE.Group(); flapA.position.set(0, 1.1, 0.65); flapA.add(at(box(1.6, 0.05, 0.65, cardM), 0, 0, -0.32)); parcel.add(flapA);
const flapB = new THREE.Group(); flapB.position.set(0, 1.1, -0.65); flapB.add(at(box(1.6, 0.05, 0.65, cardM), 0, 0, 0.32)); parcel.add(flapB);
scene.add(parcel); parcel.visible = false;
const poop = new THREE.Group(); const poM = M("#6b3f1f", { roughness: 0.55 }); [[0.55, 0], [0.42, 0.33], [0.28, 0.6]].forEach(([r, y]) => { const tr = new THREE.Mesh(new THREE.TorusGeometry(r, 0.2, 10, 24), poM); tr.rotation.x = Math.PI / 2; tr.position.y = y; poop.add(tr); }); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.35, 12), poM); tip.position.y = 0.85; poop.add(tip);
const pFace = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(128, 72, (c) => { c.fillStyle = "#fff"; for (const x of [40, 88]) { c.beginPath(); c.arc(x, 30, 14, 0, 7); c.fill(); } c.fillStyle = "#111"; for (const x of [42, 86]) { c.beginPath(); c.arc(x, 32, 7, 0, 7); c.fill(); } }), transparent: true })); pFace.position.set(0, 0.45, 0.52); poop.add(pFace);
scene.add(poop); poop.visible = false;
const flies = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), M("#111")); scene.add(f); f.visible = false; flies.push(f); }
const stinkTex = canvasTex(64, 256, (c) => { c.strokeStyle = "#7bd35a"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); for (let y = 250; y > 8; y -= 4) c.lineTo(32 + Math.sin(y / 18) * 18, y); c.stroke(); });
const stinks = []; for (let i = 0; i < 3; i++) { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: stinkTex, transparent: true, depthWrite: false })); s2.scale.set(0.45, 1.8, 1); scene.add(s2); s2.visible = false; stinks.push(s2); }
// ---------- Las-Vegas-Casino (erscheint am Ende auf dem Platz, Fassade bei x=50 nach +x) ----------
const vegas = new THREE.Group(); scene.add(vegas); vegas.visible = false;
const vgM = new THREE.MeshStandardMaterial({ color: "#2a1446", roughness: 0.4, metalness: 0.3 });
vegas.add(at(box(22, 30, 64, vgM, 0.4), 38, 15, -30)); vegas.add(at(box(14, 46, 18, M("#3a1a5e", { metalness: 0.4, roughness: 0.3 }), 0.4), 36, 23, -30));
const goldStrip = new THREE.MeshStandardMaterial({ color: "#ffd84a", emissive: "#ffb000", emissiveIntensity: 1.6 });
for (const y of [10, 20, 30]) vegas.add(at(box(0.4, 0.5, 64.5, goldStrip), 49.3, y, -30));
const neonCols = ["#ff2bd6", "#22e5ff", "#ffe14a"];
const neonStrips = []; for (let i = 0; i < 9; i++) { const m = new THREE.MeshStandardMaterial({ color: neonCols[i % 3], emissive: neonCols[i % 3], emissiveIntensity: 2.2 }); const b = box(0.3, 28, 0.4, m); b.position.set(49.3, 15, -60 + i * 7.5); vegas.add(b); neonStrips.push(m); }
const casinoTex = signTex("CASINO", { w: 1536, h: 384, bg: "#14062b", fg: "#ffe14a", fs: 300, glow: "#ff2bd6", border: "#ff2bd6", r: 60 });
const casinoSignM = new THREE.MeshStandardMaterial({ map: casinoTex, emissive: "#ffffff", emissiveMap: casinoTex, emissiveIntensity: 1.3 });
const casinoSign = new THREE.Mesh(new THREE.PlaneGeometry(30, 7.5), casinoSignM); casinoSign.position.set(49.7, 37, -30); casinoSign.rotation.y = Math.PI / 2; vegas.add(casinoSign);
const subTex = signTex("JACKPOT · 24/7 · ROULETTE", { w: 1536, h: 192, bg: "#ff2bd6", fg: "#ffffff", fs: 120, r: 30 });
const sub = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.75), new THREE.MeshStandardMaterial({ map: subTex, emissive: "#fff", emissiveMap: subTex, emissiveIntensity: 1.0 })); sub.position.set(49.6, 26, -30); sub.rotation.y = Math.PI / 2; vegas.add(sub);
// Lauflichter um Schild und Eingang
const BULBS = 160; const bulbI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), BULBS); vegas.add(bulbI);
const bulbPos = []; const rect = (cy, cz, hh, hw, n) => { for (let i = 0; i < n; i++) { const u = i / n, per = 2 * (hh + hw); let d = u * per, y, z; if (d < hw) { y = cy + hh / 2; z = cz - hw / 2 + d; } else if ((d -= hw) < hh) { z = cz + hw / 2; y = cy + hh / 2 - d; } else if ((d -= hh) < hw) { y = cy - hh / 2; z = cz + hw / 2 - d; } else { d -= hw; z = cz - hw / 2; y = cy - hh / 2 + d; } bulbPos.push([50.0, y, z]); } };
rect(37, -30, 9, 32, 100); rect(5.5, -30, 11, 14, 60);
const bulbCol = new THREE.Color();
bulbPos.forEach((p, i) => { dummy.position.set(...p); dummy.updateMatrix(); bulbI.setMatrixAt(i, dummy.matrix); });
// Eingang + roter Teppich + Säulen + Palmen + Scheinwerfer
vegas.add(at(box(0.4, 9, 12, new THREE.MeshStandardMaterial({ color: "#ffcf6b", emissive: "#ffb347", emissiveIntensity: 0.45 })), 49.4, 4.5, -30));
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), M("#c4102a", { roughness: 0.9 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(54, 0.09, -30); vegas.add(carpet);
for (const z of [-37.5, -22.5]) { vegas.add(at(cyl(0.9, 1.0, 12, M("#f5e6c8", { roughness: 0.4 }), 20), 50.6, 6, z)); vegas.add(at(box(2.4, 0.8, 2.4, GOLD), 50.6, 12.3, z)); }
function palm(x, z) { const g = new THREE.Group(); g.add(at(cyl(0.35, 0.55, 10, M("#8a6a3a")), 0, 5, 0)); const lf = M("#2fae4a", { side: THREE.DoubleSide }); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 5.5), lf); l.position.set(0, 10, 0); l.rotation.set(-1.1, (i / 7) * Math.PI * 2, 0); l.translateY(2.4); g.add(l); } g.position.set(x, 0, z); vegas.add(g); }
for (const z of [-46, -14, -54, -6]) palm(z === -54 || z === -6 ? 52 : 54, z);
const beamM = new THREE.MeshBasicMaterial({ color: "#bfe7ff", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const beams = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(4, 160, 24, 1, true), beamM); c.position.y = 80; c.rotation.x = Math.PI; g.add(c); g.position.set(40, 46, -46 + i * 10.7); vegas.add(g); beams.push(g); }
const vegLights = [["#ff2bd6", -42], ["#22e5ff", -18], ["#ffd84a", -30]].map(([c, z]) => { const l = new THREE.PointLight(c, 0, 45, 1.5); l.position.set(57, 15, z); vegas.add(l); return l; });
function updateVegas(t, power = 1) {
  vegLights.forEach((l, i) => (l.intensity = power * (60 + Math.sin(t * 3 + i) * 15)));
  bulbPos.forEach((p, i) => { const on = ((i + Math.floor(t * 14)) % 4 < 2) && power > i / BULBS; bulbCol.set(on ? (i % 2 ? "#ffe14a" : "#ffffff") : "#3a2a10"); bulbI.setColorAt(i, bulbCol); }); bulbI.instanceColor.needsUpdate = true;
  neonStrips.forEach((m, i) => (m.emissiveIntensity = power * (1.6 + Math.sin(t * 6 + i) * 0.6)));
  casinoSignM.emissiveIntensity = power > 0.3 ? 1.3 * (hash(Math.floor(t * 12), 4) > 0.15 || power >= 1 ? 1 : 0.3) : 0.05;
  beams.forEach((b, i) => { b.rotation.set(Math.sin(t * 0.9 + i * 1.7) * 0.45, 0, Math.cos(t * 0.7 + i) * 0.35); b.visible = power > 0.5; });
}
// Casino-Halle (Innen, fern)
const hall = new THREE.Group(); scene.add(hall); hall.position.set(0, -200, 0);
const carpetTex = canvasTex(256, 256, (c) => { c.fillStyle = "#7a0c1e"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#e8b53a"; c.lineWidth = 6; for (let i = -256; i < 512; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i + 256, 0); c.lineTo(i, 256); c.stroke(); } c.fillStyle = "#ffd84a"; for (let x = 32; x < 256; x += 64) for (let y = 0; y < 256; y += 64) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } });
carpetTex.wrapS = carpetTex.wrapT = THREE.RepeatWrapping; carpetTex.repeat.set(10, 14);
const hf = new THREE.Mesh(new THREE.PlaneGeometry(70, 100), new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.95 })); hf.rotation.x = -Math.PI / 2; hf.position.y = 0.06; hf.receiveShadow = true; hall.add(hf);
const hw = new THREE.Mesh(new THREE.BoxGeometry(70, 22, 100), M("#2a1238", { side: THREE.BackSide, roughness: 0.6 })); hw.position.y = 11; hall.add(hw);
for (let i = 0; i < 8; i++) { const m = new THREE.MeshStandardMaterial({ color: neonCols[i % 3], emissive: neonCols[i % 3], emissiveIntensity: 2.4 }); hall.add(at(box(0.3, 0.4, 100, m), i % 2 ? 34.6 : -34.6, 4 + Math.floor(i / 2) * 4, 0)); }
const SLOTS = 48; const slotCab = new THREE.InstancedMesh(new RoundedBoxGeometry(2.2, 4.6, 1.8, 2, 0.15), new THREE.MeshStandardMaterial({ color: "#c8102e", roughness: 0.35, metalness: 0.3 }), SLOTS);
const slotScr = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.1), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), SLOTS);
const slotTop = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), SLOTS);
const slotSpots = [];
for (let row = 0; row < 6; row++) for (let k = 0; k < 8; k++) { const x = (row % 2 ? 1 : -1) * (8 + Math.floor(row / 2) * 8); const z = -30 + k * 7.5; const face = row % 2 ? -Math.PI / 2 : Math.PI / 2; slotSpots.push([x, z, face]); }
slotSpots.forEach(([x, z, f], i) => { dummy.position.set(x, 2.3, z); dummy.rotation.set(0, f, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); slotCab.setMatrixAt(i, dummy.matrix); const n = V(Math.sin(f), 0, Math.cos(f)); dummy.position.set(x + n.x * 0.92, 3.2, z + n.z * 0.92); dummy.updateMatrix(); slotScr.setMatrixAt(i, dummy.matrix); dummy.position.set(x, 4.9, z); dummy.updateMatrix(); slotTop.setMatrixAt(i, dummy.matrix); });
hall.add(slotCab, slotScr, slotTop); slotCab.castShadow = true;
const chand = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const cm = new THREE.MeshBasicMaterial({ color: "#fff2c4", toneMapped: false }); g.add(sph(1.3, cm, 14)); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; g.add(at(sph(0.35, cm, 8), Math.sin(a) * 2.2, -0.9, Math.cos(a) * 2.2)); } g.position.set(i % 2 ? 6 : -6, 17, -24 + Math.floor(i / 2) * 22); hall.add(g); chand.push(g); }
for (const [x, z] of [[-6, -20], [6, 2], [-6, 24]]) { const pl = new THREE.PointLight("#ffd9a0", 260, 40, 1.4); pl.position.set(x, 14, z); hall.add(pl); }
const roulette = new THREE.Group(); roulette.add(at(cyl(4.2, 4.0, 1.6, M("#3b2414"), 32), 0, 0.8, 0)); roulette.add(at(cyl(3.9, 3.9, 0.1, M("#0c7a3a", { roughness: 0.9 }), 32), 0, 1.65, 0)); const wheel = cyl(1.4, 1.4, 0.3, M("#c8102e", { metalness: 0.3, roughness: 0.3 }), 37); wheel.position.y = 1.85; roulette.add(wheel); roulette.position.set(0, 0, -12); hall.add(roulette);
const scrCol = new THREE.Color();
function updateHall(t) { slotSpots.forEach((_, i) => { scrCol.setHSL(((i * 0.13 + t * 0.4) % 1), 0.9, (Math.floor(t * 5) + i) % 3 ? 0.6 : 0.85); slotScr.setColorAt(i, scrCol); bulbCol.set((Math.floor(t * 6) + i) % 2 ? "#ffd400" : "#ff2b6e"); slotTop.setColorAt(i, bulbCol); }); slotScr.instanceColor.needsUpdate = true; slotTop.instanceColor.needsUpdate = true; wheel.rotation.y = t * 4; }
// Requisiten
const cup = new THREE.Group(); cup.add(at(cyl(0.55, 0.42, 1.1, M("#c9a271", { roughness: 1 }), 20), 0, 0.55, 0)); cup.add(at(cyl(0.5, 0.5, 0.02, M("#3a2a1a")), 0, 1.0, 0)); const cupCoin = cyl(0.28, 0.28, 0.06, GOLD); cupCoin.position.set(0.1, 1.02, 0); cupCoin.rotation.z = 0.15; cup.add(cupCoin); scene.add(cup); cup.position.set(55.6, 0, -22.4);
const euroTex = canvasTex(128, 128, (c) => { c.fillStyle = "#f5c22b"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = "#9a6a00"; c.font = `86px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("€", 64, 70); });
function coinMesh(r = 0.36) { const g = new THREE.Group(); g.add(cyl(r, r, 0.07, GOLD, 28)); const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 28), new THREE.MeshStandardMaterial({ map: euroTex, metalness: 0.4, roughness: 0.35, emissive: "#fff", emissiveMap: euroTex, emissiveIntensity: 0.2 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.04; g.add(f); scene.add(g); g.visible = false; return g; }
const handCoins = [coinMesh(), coinMesh(), coinMesh(0.26)];
const wallet = new THREE.Group(); wallet.add(box(1.8, 0.12, 1.3, M("#6b3f24", { roughness: 0.7 }), 0.05)); const wlHinge = new THREE.Group(); wlHinge.position.set(0, 0.06, -0.65); const wl2 = box(1.8, 0.12, 1.3, M("#5a3420", { roughness: 0.7 }), 0.05); wl2.position.set(0, 0, -0.65); wlHinge.add(wl2); wallet.add(wlHinge); scene.add(wallet); wallet.visible = false;
const moth = new THREE.Group(); const mw = M("#9b9086", { roughness: 1, side: THREE.DoubleSide }); const mwl = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mw); mwl.position.x = -0.3; const mwr = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mw); mwr.position.x = 0.3; const mwlG = new THREE.Group(); mwlG.add(mwl); const mwrG = new THREE.Group(); mwrG.add(mwr); moth.add(mwlG, mwrG, at(box(0.12, 0.12, 0.5, M("#5a524a")), 0, 0, 0)); scene.add(moth); moth.visible = false;
const COINS = 140; const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 20), GOLD, COINS); coins.castShadow = true; coins.frustumCulled = false; scene.add(coins);
const starTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fffbe0"); g.addColorStop(0.25, "#ffd84acc"); g.addColorStop(1, "#ffd84a00"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 10 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); });
const sparks = []; for (let i = 0; i < 14; i++) { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s2.visible = false; scene.add(s2); sparks.push(s2); }
// Gedankenblase mit Niere
const thinkTex = canvasTex(512, 420, (c) => { c.fillStyle = "#ffffff"; c.strokeStyle = "#1d1a1a"; c.lineWidth = 10; const blobs = [[256, 170, 150, 118], [150, 150, 90, 80], [362, 150, 90, 80], [256, 90, 110, 70]]; blobs.forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.stroke(); }); blobs.forEach(([x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx - 6, ry - 6, 0, 0, 7); c.fill(); }); for (const [x, y, r] of [[140, 330, 26], [95, 385, 15]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = "#b3243a"; c.beginPath(); c.moveTo(200, 120); c.bezierCurveTo(190, 60, 290, 50, 300, 110); c.bezierCurveTo(305, 140, 280, 150, 282, 175); c.bezierCurveTo(285, 205, 310, 230, 280, 255); c.bezierCurveTo(240, 285, 185, 250, 190, 190); c.bezierCurveTo(192, 160, 205, 150, 200, 120); c.fill(); c.fillStyle = "#ffffff66"; c.beginPath(); c.ellipse(225, 110, 14, 26, -0.4, 0, 7); c.fill();
  c.font = `64px "${FONT}"`; c.textAlign = "center"; c.fillStyle = "#1a8f3a"; c.fillText("5.000 €?", 380, 260); });
const thought = new THREE.Sprite(new THREE.SpriteMaterial({ map: thinkTex, transparent: true, depthWrite: false })); thought.scale.set(5.2, 4.3, 1); scene.add(thought); thought.visible = false;

const PUKE = 90; const puke = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: "#8fd14f", roughness: 0.3, emissive: "#3a6a10", emissiveIntensity: 0.3 }), PUKE); puke.frustumCulled = false; scene.add(puke);
function pukeAt(t, t0, o, dir) { for (let i = 0; i < PUKE; i++) { const r = mulberry32(8800 + i); const tau = t - t0 - (i / PUKE) * 1.0; if (tau < 0 || tau > 0.9 || t < t0) { dummy.position.set(0, -60, 0); dummy.scale.setScalar(0.001); } else { const sp = 4 + r() * 2; dummy.position.set(o.x + dir.x * sp * tau + (r() - 0.5) * 0.4, Math.max(0.05, o.y + (1 + r()) * tau - 9 * tau * tau), o.z + dir.z * sp * tau + (r() - 0.5) * 0.4); dummy.scale.setScalar(0.6 + r() * 0.8); } dummy.updateMatrix(); puke.setMatrixAt(i, dummy.matrix); } puke.instanceMatrix.needsUpdate = true; }
// ---------- Besetzung ----------
const monte = makeChar({ shirt: "#151517", sleeveMat: CAMO, pants: "#141416", hair: "#8a6a3a", hairStyle: "short", cap: true, chain: true, ring: true, bag: true, hoodie: true, camoShoulders: true, patches: true, tattoo: true, skin: SKIN[4], face: "sad", seed: 2, shoes: "#f2f2f2" });
const knossi = makeChar({ shirt: "#1f4e9c", pants: "#1b2b5a", hair: "#d9a95c", hairStyle: "swoop", crown: true, post: true, headW: 1.72, skin: SKIN[0], face: "grin", seed: 5, shoes: "#111" });
const oma = makeChar({ shirt: "#b58ad6", pants: "#5a4a6a", hair: "#d9d9d9", hairStyle: "bun", glasses: true, skin: SKIN[4], face: "neutral", seed: 6 });
const crowd = []; const CP = ["#e63946", "#2a9d8f", "#f4a261", "#8338ec", "#3a86ff", "#ffbe0b", "#fb5607", "#06d6a0", "#ef476f", "#118ab2"];
for (let i = 0; i < 22; i++) { const r = mulberry32(600 + i); crowd.push(makeChar({ shirt: CP[Math.floor(r() * CP.length)], pants: ["#2b3b5c", "#3d3d3d", "#6b4f3a", "#2f6f4f"][Math.floor(r() * 4)], hair: ["#2a1a10", "#6b4b33", "#d9b26b", "#111", "#a33"][Math.floor(r() * 5)], hairStyle: ["short", "spiky", "bun", "short"][Math.floor(r() * 4)], skin: SKIN[Math.floor(r() * SKIN.length)], face: ["neutral", "happy", "neutral", "smug"][Math.floor(r() * 4)], seed: i + 10, scale: 0.88 + r() * 0.18 })); }

// ---------- Effekte ----------
function coinBurst(list, t) { let n = 0; const g = -16;
  for (const b of list) { const tau = t - b.t0; if (tau < 0 || tau > b.dur) continue;
    for (let i = 0; i < b.count && n < COINS; i++, n++) { const r = mulberry32(b.seed * 1000 + i); const a = r() * Math.PI * 2, sp = b.speed * (0.5 + r() * 0.7); const tt = Math.max(0, tau - r() * 0.12);
      dummy.position.set(b.o.x + (b.dir.x * sp + Math.cos(a) * b.spread * r()) * tt, Math.max(0.1, b.o.y + b.up * (0.6 + r() * 0.6) * tt + 0.5 * g * tt * tt), b.o.z + (b.dir.z * sp + Math.sin(a) * b.spread * r()) * tt);
      dummy.rotation.set(tt * (6 + r() * 8), r() * 6, tt * (4 + r() * 6)); dummy.scale.setScalar(clamp(tau * 8) * (b.scale || 1)); dummy.updateMatrix(); coins.setMatrixAt(n, dummy.matrix); } }
  for (let i = n; i < COINS; i++) { dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix(); coins.setMatrixAt(i, dummy.matrix); } coins.instanceMatrix.needsUpdate = true; }
function sparkle(t, t0, center, rad, n = 14) { sparks.forEach((s, i) => { const tau = t - t0 - (i % 7) * 0.05; if (tau < 0 || tau > 0.9 || i >= n) return; const r = mulberry32(i + 40); const a = r() * 6.28; s.visible = true; s.position.set(center.x + Math.cos(a) * rad * (0.4 + r()), center.y + (r() - 0.3) * rad * 1.4, center.z + Math.sin(a) * rad * (0.4 + r())); const k = Math.sin((tau / 0.9) * Math.PI); s.scale.setScalar(0.4 + k * 1.1 * rad * 0.5); s.material.opacity = k; s.material.rotation = tau * 3; }); }

// ---------- Kamera ----------
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 55, fov1 = fov0) {
  const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const T = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null;
  camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(T ? T.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix();
}

// ---------- Szenen-Bausteine ----------
const crowdSpots = crowd.map((_, i) => { const r = mulberry32(300 + i); return { x: 30 + r() * 18, z: -50 + r() * 44, dir: r() < 0.5 ? 1 : -1, ph: r() * 6.28, sp: 2 + r() * 1.5 }; });
function stationCrowd(t, count = 14) { crowd.slice(0, count).forEach((c, i) => { const s = crowdSpots[i]; let z = s.z + s.dir * t * s.sp; z = -60 + ((z + 60) % 60 + 60) % 60; c.place(s.x, 0, z, s.dir > 0 ? 0 : Math.PI); c.walk(t * 7 + s.ph, 0.9); }); }
const MONTE_SIT = V(57.8, 0, -24.4);
const duskLights = [[50, -22], [50, -34], [44, -10]].map(([x, z]) => { const l = new THREE.PointLight("#ffb35c", 0, 26, 1.4); l.position.set(x, 8.5, z); scene.add(l); const p2 = new THREE.Group(); p2.add(at(cyl(0.15, 0.2, 8, M("#2d2d38")), 0, 4, 0)); const b2 = sph(0.5, new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf6b", emissiveIntensity: 0 })); b2.position.y = 8.2; p2.add(b2); lamps.push(b2); p2.position.set(x, 0, z); scene.add(p2); return l; });
function monteSitting(t, expr = "sad", extra = {}) { monte.place(MONTE_SIT.x, 0, MONTE_SIT.z, -Math.PI / 2); monte.setFace(expr); monte.sit(t, extra); }
function streetCrowd(t, z0, z1, count = 10, off = 0) { crowd.slice(off, off + count).forEach((c, i) => { const r = mulberry32(900 + i + off); const dir = r() < 0.5 ? 1 : -1; const z = lerp(z0, z1, r()) + dir * t * 2.4; c.place((r() < 0.5 ? -1 : 1) * (10.6 + r() * 2.2), 0, z, dir > 0 ? 0 : Math.PI); c.walk(t * 7 + i, 0.9); }); }
function hallCrowd(t) { crowd.slice(0, 12).forEach((c, i) => { const [x, z, f] = slotSpots[(i * 4 + 1) % SLOTS]; const n = V(Math.sin(f), 0, Math.cos(f)); c.place(x + n.x * 2.6, -200, z + n.z * 2.6, f + Math.PI); c.idle(t, { aRx: -1.3 + Math.sin(t * 3 + i) * 0.15, aLx: -0.4 }); c.setFace(i % 2 ? "happy" : "grin"); }); }

// ---------- Shots (Zeiten = Wort-Zeitstempel aus assets/voice/words.json) ----------
const SHOTS = [
  { s: 0.0, e: 2.85, env: "dusk", f(lt, t) { // Von oben auf die Stadt, Sturzflug Richtung Bahnhof
      sunFocus(40, -30, 60); stationCrowd(t, 20); monteSitting(t, "sad");
      camSpline(lt, 2.85, [V(-20, 120, 110), V(5, 98, 40), V(20, 85, -10)], [V(10, 30, -220), V(25, 0, -70), V(45, 0, -30)], ease.sine, 60, 58); } },
  { s: 2.85, e: 5.65, env: "dusk", f(lt, t) { // Weiter runter bis vor Monte
      sunFocus(50, -26, 35); stationCrowd(t, 20); monteSitting(t, "sad");
      camSpline(lt, 2.8, [V(20, 85, -10), V(36, 30, -18), V(48, 7, -22), V(52.4, 3.8, -23.2)], [V(45, 0, -30), V(55, 1, -27), V(57.6, 2.8, -24.4), V(57.8, 3.4, -24.4)], ease.out, 58, 44); } },
  { s: 5.65, e: 7.35, env: "dusk", f(lt, t) { // Froschperspektive weit: Monte klein vor dem großen Bahnhof
      sunFocus(52, -26, 40); stationCrowd(t, 20); monteSitting(t, "sad");
      camSpline(lt, 1.7, [V(44.5, 0.8, -15.5), V(44.0, 0.9, -16.5)], [V(58, 9, -27), V(58, 10.5, -27.5)], ease.sine, 60, 58); } },
  { s: 7.35, e: 8.58, env: "dusk", f(lt, t) { // Detail Pappbecher (Kamera gleitet)
      sunFocus(52, -24, 20); monteSitting(t, "sad");
      camSpline(lt, 1.23, [V(53.0, 3.4, -20.4), V(53.4, 3.0, -21.0)], [V(55.6, 0.9, -22.4)], ease.sine, 44, 38); } },
  { s: 8.58, e: 9.63, env: "room", f(lt, t) { // Keine Slot-Streams
      sunFocus(300, 300, 15); camSpline(lt, 1.05, [V(298.6, 5.0, 302.0), V(299.4, 4.9, 299.8)], [V(300, 4.7, 294.4)], ease.sine, 54, 46);
      for (let i = 0; i < 80; i++) { const r = mulberry32(i); dummy.position.set((r() - 0.5) * 10, 1 + ((r() * 7 + t * 0.15 * (0.5 + r())) % 7), (r() - 0.5) * 10); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); dust.setMatrixAt(i, dummy.matrix); } dust.instanceMatrix.needsUpdate = true; } },
  { s: 9.63, e: 10.6, env: "dusk", f(lt, t) { // Keine Millionen: Portemonnaie auf dem Boden, Motte
      sunFocus(52, -24, 20); monteSitting(t, "sad", { aLx: -0.9, aRx: -0.9 });
      wallet.visible = true; wallet.position.set(55.2, 0.1, -25.0); wallet.rotation.set(0, Math.PI / 2, 0); wlHinge.rotation.x = lerp(0, -2.6, ease.out(clamp(lt / 0.3)));
      moth.visible = lt > 0.25; const mt = clamp((lt - 0.25) / 0.7); moth.position.set(55.2 - mt * 1.0, 0.5 + mt * 3.0 + Math.sin(mt * 18) * 0.15, -25.0 + Math.sin(mt * 9) * 0.5); const fl = Math.sin(t * 60) * 0.9; mwlG.rotation.z = fl; mwrG.rotation.z = -fl; moth.rotation.set(0.6, 0, 0);
      camSpline(lt, 0.97, [V(53.2, 4.6, -26.6), V(53.4, 4.9, -26.4)], [V(55.2, 0.4, -25.0), V(55.0, 1.6, -25.0)], ease.sine, 50, 46); } },
  { s: 10.6, e: 12.08, env: "dusk", f(lt, t) { // Kein Lambo: Monte drückt sich an die Scheibe (Hände an der Scheibe, nicht durch)
      sunFocus(-18, -45, 20); monte.place(-12.75, 0, -45.6, -Math.PI / 2); monte.setFace("sad"); monte.pose({ aLx: -2.45, aRx: -2.45, aLz: 0.22, aRz: -0.22, bx: 0.0, hx: 0.05 });
      camSpline(lt, 1.48, [V(-26.6, 2.6, -47.6), V(-25.8, 2.9, -47.0)], [V(-12.75, 4.8, -45.6)], ease.sine, 50, 46); } },
  { s: 12.08, e: 15.53, env: "dusk", f(lt, t) { // Monte zählt Kleingeld
      sunFocus(52, -24, 20); monteSitting(t, "neutral", { aLx: -1.3, aRx: -1.25, aLz: 0.35, aRz: -0.35, hx: 0.45 });
      const hp = new THREE.Vector3(); monte.arms[0].children[1].getWorldPosition(hp);
      handCoins.forEach((c, i) => { const appear = 2.0 + i * 0.3; c.visible = lt > appear; const k = ease.back(clamp((lt - appear) / 0.25)); c.position.set(hp.x - 0.1, hp.y + 0.32 + i * 0.09, hp.z + (i - 1) * 0.36); c.scale.setScalar(Math.max(0.01, k)); });
      camSpline(lt, 3.45, [V(51.6, 3.8, -23.4), V(52.4, 3.6, -23.7)], [V(56.0, 2.9, -24.3)], ease.sine, 42, 36); } },
  { s: 15.53, e: 18.23, env: "dusk", f(lt, t) { // Bodenkamera am Becher: Münzen fliegen rein
      sunFocus(52, -24, 20); const throwT = clamp((lt - 1.3) / 0.5); monteSitting(t, lt > 1.2 ? "happy" : "neutral", { aRx: lerp(-1.25, -2.0, ease.back(throwT)), aLx: -0.6, hx: 0.3 });
      handCoins.forEach((c, i) => { const u = clamp((lt - 1.35 - i * 0.07) / 0.45); const s0 = V(55.9, 2.9 + i * 0.09, -24.2 + (i - 1) * 0.36), s1 = V(55.6, 1.25, -22.4); c.visible = u < 0.98; c.position.set(lerp(s0.x, s1.x, u), lerp(s0.y, s1.y, u) + Math.sin(u * Math.PI) * 1.3, lerp(s0.z, s1.z, u)); c.rotation.set(u * 9, 0, u * 5); });
      camSpline(lt, 2.7, [V(52.6, 0.8, -20.6), V(53.0, 0.9, -21.0)], [V(55.8, 1.6, -22.6), V(56.4, 2.4, -23.4)], ease.sine, 52, 48); } },
  { s: 18.23, e: 19.85, env: "dusk", f(lt, t) { // "Rein in die Olga!"
      sunFocus(52, -24, 20); monteSitting(t, "shout", { aRx: -2.6, aRz: -0.4, aLz: 0.3, hx: -0.1 + Math.sin(t * 10) * 0.03, bx: -0.2 });
      const punch = lt > 0.95 ? ease.out(clamp((lt - 0.95) / 0.18)) : 0;
      camSpline(lt, 1.62, [V(52.8, 4.4, -24.0), V(53.4, 4.4, -24.2)], [V(57.8, 4.4, -24.4)], ease.sine, lerp(44, 33, punch)); camera.position.add(shake(t, 0.04 + punch * 0.05, 3));
      coinBurst([{ t0: 19.17, dur: 1.3, count: 24, seed: 3, o: V(55.6, 1.2, -22.4), dir: V(0, 0, 0), speed: 0, spread: 3, up: 9, scale: 0.6 }], t); } },
  { s: 19.85, e: 20.69, env: "dusk", f(lt, t) { // "Und Knossi?" – Totale Straße, Autos, Knossi läuft mit Paketen
      sunFocus(-8, -10, 40); streetCrowd(t, -40, 20, 10, 2); knossi.place(-11.4, 0, -14 + lt * 2.2, 0); knossi.walk(t * 6.5, 0.8, { aRx: -1.3, aLx: -1.3 });
      parcel.visible = true; parcel.position.set(-11.4, 2.6, -14 + lt * 2.2 + 1.5); parcel.rotation.set(0, 0, 0);
      camSpline(lt, 0.84, [V(9, 12, 18), V(6, 10, 12)], [V(-10, 3, -12), V(-10, 3.5, -11)], ease.sine, 50, 46); } },
  { s: 20.69, e: 22.17, env: "day", f(lt, t) { // "Der König des Internets?" – Froschperspektive, Krone glänzt
      sunFocus(-10, -8, 25); knossi.place(-11.4, 0, -10, Math.PI / 2 - 0.3); knossi.setFace("smug"); knossi.idle(t, { aLz: 0.5, aRz: -0.5, hx: -0.15 }); sparkle(t, 20.89, V(-11.4, 7.9, -10), 1.3, 8);
      camSpline(lt, 1.48, [V(-7.8, 0.8, -8.2), V(-8.2, 0.7, -8.8)], [V(-11.4, 6.0, -10), V(-11.4, 7.0, -10)], ease.sine, 54, 50); } },
  { s: 22.17, e: 23.57, env: "day", f(lt, t) { // "Ist jetzt Postbote." – seitliche Kamerafahrt mitlaufend
      sunFocus(-8, -8, 30); const z = -14 + lt * 3.0; knossi.place(-11.0, 0, z, 0); knossi.setFace("grin"); knossi.walk(t * 6.5, 0.9, { aRx: -1.3, aLx: -1.3 });
      parcel.visible = true; parcel.position.set(-11.0, 2.55, z + 1.55); parcel.rotation.set(0, 0, 0); streetCrowd(t, -30, 10, 6, 10);
      camSpline(lt, 1.4, [V(-1.5, 5.4, z - 2.0), V(-1.5, 5.4, z + 0.2)], [V(-11.0, 4.4, z), V(-11.0, 4.4, z + 1.2)], ease.lin, 50, 50); } },
  { s: 23.57, e: 24.61, env: "day", f(lt, t) { // "Er bringt Pakete." – hohe Schräge: Paket vor die Tür
      sunFocus(-12, -5, 25); knossi.place(-12.4, 0, -6.6, -Math.PI / 2); knossi.setFace("grin"); const d = ease.out(clamp(lt / 0.6)); knossi.pose({ aRx: lerp(-1.3, -0.9, d), aLx: lerp(-1.3, -0.9, d), bx: lerp(0, 0.35, d) });
      parcel.visible = true; parcel.position.set(lerp(-14.0, -14.2, d), lerp(2.3, 0.05, d), -6.6); parcel.rotation.set(0, Math.PI / 2, 0);
      camSpline(lt, 1.04, [V(-4.5, 11, -1.5), V(-5.5, 10, -2.5)], [V(-13.2, 1.5, -6.4)], ease.sine, 50, 46); } },
  { s: 24.61, e: 26.95, env: "day", f(lt, t) { // "Und in jedem Paket ist... Scheiße." – Oma öffnet, Kot mit Fliegen
      sunFocus(-12, -5, 20); oma.place(-14.6, 0, -4.6, Math.PI / 2 - 0.2); oma.setFace(lt > 1.65 ? "shock" : "neutral"); oma.pose({ aLx: -0.9, aRx: -0.9, bx: 0.3, hx: 0.35 });
      parcel.visible = true; parcel.position.set(-13.2, 0.05, -5.2); parcel.rotation.set(0, Math.PI / 2, 0); const op = ease.back(clamp((lt - 0.6) / 0.4)); flapA.rotation.x = op * 2.2; flapB.rotation.x = -op * 2.2;
      const pu = ease.back(clamp((lt - 1.6) / 0.35)); poop.visible = lt > 1.55; poop.position.set(-13.2, 0.4 + pu * 0.9, -5.2); poop.scale.setScalar(0.4 + pu * 0.6); poop.rotation.y = -Math.PI / 2 + Math.sin(t * 3) * 0.1;
      flies.forEach((f, i) => { f.visible = lt > 1.7; const a = t * (5 + i) + i * 1.3; f.position.set(-13.2 + Math.cos(a) * 0.9, 2.0 + Math.sin(t * 7 + i) * 0.35, -5.2 + Math.sin(a) * 0.9); });
      stinks.forEach((s2, i) => { s2.visible = lt > 1.8; const k = ((t * 0.8 + i * 0.33) % 1); s2.position.set(-13.2 + (i - 1) * 0.5, 2.0 + k * 1.2, -5.2); s2.material.opacity = Math.sin(k * Math.PI); });
      camSpline(lt, 2.34, [V(-8.6, 5.0, -1.2), V(-9.8, 4.0, -2.6)], [V(-13.4, 2.2, -5.0), V(-13.2, 1.5, -5.2)], ease.sine, 48, 42); } },
  { s: 26.95, e: 28.57, env: "day", f(lt, t) { // Pause zum Einblenden: Knossi ekelt sich und kotzt allmählich
      sunFocus(-12, -5, 20); const turn = ease.io(clamp((lt - 0.35) / 0.35)); const ry = lerp(-Math.PI / 2 + 0.35, 0.45, turn); knossi.place(-10.6, 0, -4.4, ry); const bend = ease.io(clamp((lt - 0.7) / 0.3));
      knossi.setFace(lt < 0.8 ? "disgust" : "puke"); knossi.pose({ aLx: -0.6, aRx: -0.6, aLz: 0.5, aRz: -0.5, bx: lerp(0, 0.22, bend), hx: lerp(0, 0.3, bend) + Math.sin(t * 22) * (lt < 0.7 ? 0.03 : 0) });
      parcel.visible = true; parcel.position.set(-13.2, 0.05, -5.2); parcel.rotation.set(0, Math.PI / 2, 0); flapA.rotation.x = 2.2; flapB.rotation.x = -2.2; poop.visible = true; poop.position.set(-13.2, 1.3, -5.2); poop.scale.setScalar(1); poop.rotation.y = -Math.PI / 2;
      flies.forEach((f, i) => { f.visible = true; const a = t * (5 + i) + i * 1.3; f.position.set(-13.2 + Math.cos(a) * 0.9, 2.0 + Math.sin(t * 7 + i) * 0.35, -5.2 + Math.sin(a) * 0.9); });
      const hp = new THREE.Vector3(); knossi.face.getWorldPosition(hp); pukeAt(t, 27.8, V(hp.x + Math.sin(ry) * 0.5, hp.y - 0.5, hp.z + Math.cos(ry) * 0.5), V(Math.sin(ry) * 0.7, 0, Math.cos(ry) * 0.7));
      camSpline(lt, 1.62, [V(-15.0, 6.0, 7.2), V(-14.6, 5.8, 6.4)], [V(-11.0, 3.6, -4.0), V(-10.8, 3.2, -3.8)], ease.sine, 50, 48); camera.position.add(shake(t, lt > 0.7 ? 0.04 : 0.015, 6)); } },
  { s: 28.57, e: 30.79, env: "day", f(lt, t) { // "Beschwert sich jemand..." – seitlicher Two-Shot
      sunFocus(-12, -5, 20); oma.place(-14.4, 0, -4.4, Math.PI / 2); oma.setFace("angry"); oma.pose({ aRx: -2.4 + Math.sin(t * 12) * 0.3, aRz: -0.2, hy: Math.sin(t * 8) * 0.1 });
      knossi.place(-10.4, 0, -4.6, -Math.PI / 2); knossi.setFace("smug"); knossi.idle(t, { aLz: 0.2, aRz: -0.2 });
      parcel.visible = true; parcel.position.set(-12.4, 0.05, -5.6); parcel.rotation.set(0, Math.PI / 2, 0); flapA.rotation.x = 2.2; flapB.rotation.x = -2.2; poop.visible = true; poop.position.set(-12.4, 1.3, -5.6); poop.scale.setScalar(1); poop.rotation.y = 0;
      camSpline(lt, 2.22, [V(-12.4, 4.2, 6.5), V(-12.4, 4.4, 5.0)], [V(-12.4, 3.6, -4.6)], ease.sine, 48, 44); } },
  { s: 30.79, e: 32.07, env: "day", f(lt, t) { // "Alge!" – Knossi zeigt in die Kamera
      sunFocus(-12, -5, 20); knossi.place(-10.4, 0, -4.6, -Math.PI / 2 + 0.6); knossi.setFace("angry"); knossi.pose({ aRx: -1.55, aRz: 0.1, hx: 0.05, bx: 0.08 });
      const k = ease.out(clamp(lt / 0.25)); camSpline(lt, 1.28, [V(-15.0, 6.4, -0.8), V(-14.4, 6.3, -1.4)], [V(-10.4, 5.8, -4.6)], ease.sine, lerp(48, 38, k)); camera.position.add(shake(t, 0.05, 8)); } },
  { s: 32.07, e: 34.59, env: "vegas", f(lt, t) { // Blaue Stunde: Drohne über die Stadt, in der Ferne ein Leuchten
      sunFocus(40, -30, 50); vegas.visible = true; updateVegas(t, 1); towers.forEach((m) => (m.emissiveIntensity = 0.5));
      camSpline(lt, 2.52, [V(110, 85, -90), V(86, 62, -60), V(64, 48, -44)], [V(40, 10, -30), V(46, 22, -30), V(49, 26, -30)], ease.sine, 58, 54); } },
  { s: 34.59, e: 36.12, env: "vegas", f(lt, t) { // "Lichter. Musik." – Neon geht an, Lauflichter
      sunFocus(46, -30, 30); vegas.visible = true; updateVegas(t, clamp((lt + 0.1) / 0.9)); towers.forEach((m) => (m.emissiveIntensity = 0.5));
      camSpline(lt, 1.53, [V(60, 22, -18), V(60, 24, -22)], [V(49.7, 34, -30), V(49.7, 36, -30)], ease.sine, 50, 46); } },
  { s: 36.12, e: 37.94, env: "vegas", f(lt, t) { // "Ein riesiges Casino." – Froschperspektive, Monte & Knossi winzig davor
      sunFocus(52, -30, 40); vegas.visible = true; updateVegas(t, 1); towers.forEach((m) => (m.emissiveIntensity = 0.5));
      monte.place(56, 0, -31.5, Math.PI / 2 * -1 + Math.PI); monte.setFace("shock"); monte.idle(t, { hx: -0.4 }); knossi.place(56, 0, -28.5, Math.PI / 2); knossi.setFace("shock"); knossi.idle(t, { hx: -0.4 });
      monte.root.rotation.y = -Math.PI / 2; knossi.root.rotation.y = -Math.PI / 2;
      camSpline(lt, 1.82, [V(66, 1.0, -36), V(65, 1.2, -34)], [V(50, 22, -30), V(50, 26, -30)], ease.sine, 64, 60); } },
  { s: 37.94, e: 39.2, env: "vegas", f(lt, t) { // "Ka-Ching!" – Knossi nah, Lichter spiegeln sich
      sunFocus(52, -30, 20); vegas.visible = true; updateVegas(t, 1);
      knossi.place(56, 0, -28.5, -Math.PI / 2); knossi.setFace("shout"); const up = ease.back(clamp(lt / 0.25)); knossi.pose({ aLz: lerp(0.1, 2.5, up), aRz: lerp(-0.1, -2.5, up), hx: -0.15 });
      sparkle(t, 38.01, V(56, 8.0, -28.5), 1.6, 12); coinBurst([{ t0: 37.97, dur: 1.6, count: 40, seed: 9, o: V(56, 12, -28.5), dir: V(0, 0, 0), speed: 0, spread: 5, up: 1, scale: 0.7 }], t);
      camSpline(lt, 1.26, [V(51.6, 5.4, -26.4), V(52.0, 5.6, -26.8)], [V(56, 6.0, -28.5)], ease.sine, 46, 40); camera.position.add(shake(t, 0.03, 4)); } },
  { s: 39.2, e: 40.98, env: "vegas", f(lt, t) { // "Die beiden gingen sofort rein." – von hinten auf dem roten Teppich
      sunFocus(52, -30, 20); vegas.visible = true; updateVegas(t, 1); const x = lerp(53.6, 50.4, lt / 1.8);
      monte.place(x, 0, -31.6, -Math.PI / 2); monte.setFace("happy"); monte.walk(t * 7, 1); knossi.place(x + 0.2, 0, -28.4, -Math.PI / 2); knossi.setFace("grin"); knossi.walk(t * 7 + 1.5, 1);
      camSpline(lt, 1.78, [V(58.8, 8.5, -11.5), V(58.0, 8.0, -13.5)], [V(49, 6, -30), V(48.5, 6, -30)], ease.lin, 56, 54); } },
  { s: 40.98, e: 43.98, env: "hall", f(lt, t) { // Halle: Orbit, Monte denkt an seine Niere
      updateHall(t); hallCrowd(t); const c = V(0, -200, 6);
      monte.place(c.x - 1.6, c.y, c.z, 0.3); monte.setFace(lt > 1.4 ? "sly" : "shock"); monte.idle(t, { aRx: lt > 1.4 ? -2.3 : 0, aRz: -0.3, hx: -0.15 });
      knossi.place(c.x + 1.8, c.y, c.z - 0.4, -0.3); knossi.setFace("happy"); knossi.idle(t, { aLz: 2.4, aRz: -2.4 });
      thought.visible = lt > 1.45; const tb = ease.back(clamp((lt - 1.45) / 0.3)); thought.position.set(c.x - 1.6, c.y + 9.5, c.z + 0.6); thought.scale.set(4.2 * tb, 3.5 * tb, 1);
      const a = -0.5 + lt * 0.28; camera.position.set(c.x + Math.sin(a) * 11, c.y + 6.0 + lt * 0.4, c.z + Math.cos(a) * 11); camera.up.set(0, 1, 0); camera.lookAt(c.x, c.y + 6.2, c.z); camera.fov = 56; camera.updateProjectionMatrix(); } },
  { s: 43.98, e: 45.7, env: "hall", f(lt, t) { // "Rein in die Olga!" – Nah im Casino
      updateHall(t); hallCrowd(t); const c = V(0, -200, 6);
      monte.place(c.x - 1.6, c.y, c.z, 0.2); monte.setFace("shout"); monte.pose({ aRx: -2.7, aRz: -0.3, aLz: 0.3, hx: -0.1 + Math.sin(t * 10) * 0.03 });
      coinBurst([{ t0: 44.71, dur: 1.4, count: 50, seed: 11, o: V(c.x - 1.6, c.y + 13, c.z), dir: V(0, 0, 0), speed: 0, spread: 6, up: 1, scale: 0.7 }], t);
      const punch = lt > 0.65 ? ease.out(clamp((lt - 0.65) / 0.18)) : 0;
      camSpline(lt, 1.72, [V(c.x - 0.2, c.y + 5.0, c.z + 5.6), V(c.x - 0.6, c.y + 5.0, c.z + 5.0)], [V(c.x - 1.6, c.y + 5.2, c.z)], ease.sine, lerp(48, 36, punch)); camera.position.add(shake(t, 0.04 + punch * 0.05, 2)); } },
  { s: 45.7, e: 53.5, env: "hall", f(lt, t) { // Vierte Wand: beide schauen in die Kamera
      updateHall(t); hallCrowd(t); const c = V(0, -200, 6);
      monte.place(c.x - 1.7, c.y, c.z, 0.12); monte.setFace(lt > 0.5 ? "smug" : "neutral"); monte.idle(t, { aRx: lt > 0.4 && lt < 2.6 ? -1.55 : -0.1, aRz: lt > 0.4 && lt < 2.6 ? 0.15 : -0.05 });
      knossi.place(c.x + 1.9, c.y, c.z, -0.12); knossi.setFace(lt > 1.4 ? "sly" : "grin"); knossi.idle(t, { aLz: lt > 1.3 ? 0.9 : 0.1, aRz: lt > 1.3 ? -0.9 : -0.1, hz: lt > 1.3 ? 0.15 : 0 });
      camSpline(lt, 7.8, [V(c.x, c.y + 5.8, c.z + 13.5), V(c.x, c.y + 5.6, c.z + 10.5)], [V(c.x, c.y + 5.0, c.z)], ease.sine, 50, 44); camera.position.add(shake(t, 0.01, 7)); } },
];

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const shot = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - shot.s;
  for (const a of actors) { a.root.visible = false; a.pose({}); }
  for (const o of [wallet, moth, parcel, poop, thought, ...handCoins, ...flies, ...stinks, ...sparks]) o.visible = false;
  handCoins.forEach((c) => { c.scale.setScalar(1); c.rotation.set(0, 0, 0); }); flapA.rotation.x = 0; flapB.rotation.x = 0;
  vegas.visible = false; towers.forEach((m) => (m.emissiveIntensity = 0)); grade.uniforms.flash.value = 0;
  setEnv(shot.env); coinBurst([], t);
  clouds.forEach((c) => { const u = c.userData; c.position.set(((u.x + t * 3 + 400) % 800) - 400, u.y, u.z); c.visible = shot.env === "day"; });
  updateBirds(t); updateCars(t); updatePigeons(t); birds.forEach((b) => (b.visible = shot.env === "day")); pigeons.forEach((p) => (p.visible = shot.env === "day"));
  pukeAt(-99, 0, V(0, 0, 0), V(0, 0, 0));
  shot.f(lt, t);
  const talk = WORDS.find((w) => w.silent && t >= w.s - 0.05 && t < w.e + 0.05);
  if (talk) { const who = talk.who === "M" ? monte : knossi; const open = Math.floor(t * 11) % 2 === 0; const CL = { shout: "grin", angry: "angryC", happy: "smug", grin: "smug", sly: "smug" }; if (who.root.visible) { if (!CL[who.expr]) who.setFace("shout"); if (!open) who.setFace(CL[who.expr] || "grin"); } }
  for (const a of actors) if (a.root.visible) a.applyFace(t);
  composer.render();
}

// ---------- Start ----------
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; renderAt(pending); })();
