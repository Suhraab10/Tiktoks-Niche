// "Was wäre, wenn es nie Casinos gegeben hätte?" – Monte & Knossi (Parodie im Klötzchen-Stil)
// Alles ist eine reine Funktion der Timeline-Zeit t.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";

const W = 1080, H = 1920, DURATION = 46.5;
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
const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1400);
const skyU = { top: { value: new THREE.Color("#3d8ef0") }, hor: { value: new THREE.Color("#cfeaff") } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h=clamp(p.y*1.6,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.7)),1.); }" })));
scene.fog = new THREE.FogExp2("#d6ecff", 0.0028);
const hemi = new THREE.HemisphereLight("#cfe8ff", "#86a565", 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff1d6", 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { near: 1, far: 320 }); scene.add(sun, sun.target);
function sunFocus(x, z, r = 40) { sun.target.position.set(x, 0, z); sun.position.set(x - 55, 100, z + 40); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
const lamps = [];
const ENV = {
  day: { top: "#3d8ef0", hor: "#cfeaff", fog: "#d6ecff", fd: 0.0028, hs: "#cfe8ff", hg: "#86a565", hi: 1.15, sc: "#fff1d6", si: 2.7, exp: 1.05 },
  room: { top: "#10131f", hor: "#10131f", fog: "#0c0e16", fd: 0.0, hs: "#7a8ac0", hg: "#2a2a36", hi: 1.1, sc: "#8fa8ff", si: 0.4, exp: 1.0 },
  dawn: { top: "#2b3d7a", hor: "#ff9f7e", fog: "#e9a48c", fd: 0.004, hs: "#ffbfa3", hg: "#3c3552", hi: 0.8, sc: "#ff9455", si: 1.8, exp: 1.0 },
};
let curEnv = null;
function setEnv(k) { if (curEnv === k) return; curEnv = k; const e = ENV[k]; skyU.top.value.set(e.top); skyU.hor.value.set(e.hor); scene.fog.color.set(e.fog); scene.fog.density = e.fd; hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; sun.color.set(e.sc); sun.intensity = e.si; renderer.toneMappingExposure = e.exp; lamps.forEach((l) => (l.material.emissiveIntensity = k === "dawn" ? 2.0 : 0)); }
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
    const eyeY = 108, dx = 46, shock = expr === "shock" || expr === "tempted";
    for (const s of [-1, 1]) { const x = 128 + s * dx;
      if (blink) { c.lineWidth = 9; c.beginPath(); c.moveTo(x - 16, eyeY + 4); c.lineTo(x + 16, eyeY + 4); c.stroke(); }
      else if (expr === "grin" || expr === "happy" || expr === "shout") { c.lineWidth = 11; c.beginPath(); c.arc(x, eyeY + 10, 17, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      else { c.beginPath(); c.ellipse(x, eyeY + (expr === "sad" ? 4 : 0), shock ? 19 : 16, shock ? 27 : expr === "sad" ? 18 : 21, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 5, eyeY - 8, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = ink; } }
    c.lineWidth = 10; const brow = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    if (shock) { brow(64, 62, 102, 56); brow(154, 56, 192, 62); } else if (expr === "sad") { brow(66, 78, 100, 68); brow(156, 68, 190, 78); }
    else if (expr === "smug" || expr === "sly") { brow(66, 76, 102, 74); brow(154, 60, 190, 70); } else if (expr === "angry") { brow(64, 66, 104, 82); brow(152, 82, 192, 66); } else { brow(68, 74, 100, 70); brow(156, 70, 188, 74); }
    c.lineWidth = 9;
    if (expr === "neutral") { c.beginPath(); c.arc(128, 160, 24, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
    else if (expr === "happy" || expr === "shout") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.moveTo(expr === "shout" ? 84 : 88, 154); c.quadraticCurveTo(128, expr === "shout" ? 240 : 224, expr === "shout" ? 172 : 168, 154); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#ff7d8c"; c.beginPath(); c.ellipse(128, expr === "shout" ? 200 : 190, 18, 9, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.fillRect(96, 156, 64, 12); }
    else if (expr === "grin") { c.fillStyle = "#fff"; rr(c, 74, 148, 108, 46, 20); c.fill(); c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(78, 171); c.lineTo(178, 171); c.stroke(); }
    else if (expr === "shock") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(128, 176, 17, 24, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.stroke(); }
    else if (expr === "tempted" || expr === "sly") { c.lineWidth = 8; c.beginPath(); c.moveTo(94, 166); c.quadraticCurveTo(140, 190, 170, 150); c.stroke(); }
    else if (expr === "sad") { c.beginPath(); c.arc(128, 196, 26, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (expr === "smug") { c.beginPath(); c.moveTo(96, 166); c.quadraticCurveTo(140, 186, 168, 154); c.stroke(); }
    else if (expr === "angry") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(128, 178, 26, 14, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.stroke(); }
    if (tattoo) { c.strokeStyle = "#3a4a5a"; c.lineWidth = 3; c.beginPath(); c.moveTo(196, 122); c.bezierCurveTo(206, 140, 192, 156, 202, 176); c.bezierCurveTo(208, 190, 198, 200, 204, 214); c.stroke(); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(200 + (k % 2 ? 4 : -2), 140 + k * 18, 3, 0, 7); c.stroke(); } }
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
    crown = new THREE.Group(); crown.position.set(0, 1.72, 0); head.add(crown);
    const card = M("#c79a63", { roughness: 1 }); crown.userData = { card, parts: [], gems: [] };
    const ring = cyl(0.98, 0.98, 0.62, card, 28); ring.material = card; crown.add(ring); crown.userData.parts.push(ring);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.7, 4), card); sp.position.set(Math.sin(a) * 0.9, 0.62, Math.cos(a) * 0.9); sp.castShadow = true; crown.add(sp); crown.userData.parts.push(sp); const ball = sph(0.09, card, 8); ball.position.set(Math.sin(a) * 0.9, 1.0, Math.cos(a) * 0.9); crown.add(ball); crown.userData.parts.push(ball); }
    const gc = ["#e0102a", "#2a5bff", "#ff5fa2", "#22c55e"];
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; const g = sph(0.14, M(gc[i], { roughness: 0.9 }), 12); g.position.set(Math.sin(a) * 1.0, 0.02, Math.cos(a) * 1.0); g.scale.set(1, 1, 0.5); g.lookAt(0, 0.02, 0); crown.add(g); crown.userData.gems.push([g, gc[i]]); }
    crown.setGold = (k) => { crown.userData.parts.forEach((p) => (p.material = k ? GOLD : card)); crown.userData.gems.forEach(([g, col]) => (g.material = k ? M(col, { roughness: 0.1, metalness: 0.2, emissive: col, emissiveIntensity: 0.6 }) : M(col, { roughness: 0.9 }))); };
  }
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

// ---------- Welt: größere Stadt ----------
plane(1600, 1600, M("#7fcf5a", { roughness: 1 }), 0, 0, 0);
const hillM = M("#5fb84a", { roughness: 1 });
for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 360 + hash(i, 7) * 80; const h = new THREE.Mesh(new THREE.SphereGeometry(90 + hash(i, 9) * 60, 20, 12), hillM); h.scale.set(1, 0.42 + hash(i, 3) * 0.25, 1); h.position.set(Math.cos(a) * r, -10, Math.sin(a) * r - 60); scene.add(h); }
plane(18, 320, M("#5b5f6b", { roughness: 0.9 }), 0, 0.02, -60);
for (const s of [-1, 1]) { plane(5.5, 320, M("#d9d2c5", { roughness: 0.95 }), s * 11.75, 0.05, -60); scene.add(at(box(0.5, 0.3, 320, M("#bdb5a6")), s * 9.1, 0.15, -60)); }
for (let z = 90; z > -220; z -= 9) plane(0.5, 4, M("#fff6d0"), 0, 0.04, z);
const PAL = ["#ff9fc2", "#7fe0d6", "#ffd65c", "#b9a2ff", "#9be38b", "#ff9b6b", "#8fc8ff", "#fff0b3", "#f7b2a0"];
const ROOF = ["#e2544f", "#3d5a99", "#7a3fa0", "#d97b29", "#2f8f6d"];
function prism(w, h, d, mat) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function house(x, z, face, w, h, d, seed, detail = true) {
  const g = new THREE.Group(); const r = mulberry32(seed); const col = PAL[Math.floor(r() * PAL.length)];
  g.add(at(box(d, h, w, M(col), 0.3), 0, h / 2, 0));
  g.add(at(box(d + 0.6, 0.6, w + 0.6, M("#ffffff")), 0, h - 0.3, 0));
  const roof = prism(d + 1.4, 5 + r() * 3, w + 1, M(ROOF[Math.floor(r() * ROOF.length)])); roof.position.y = h; g.add(roof);
  if (r() > 0.4) g.add(at(box(1.4, 3.5, 1.4, M("#8a4b3a")), d * 0.2, h + 3, w * 0.25));
  if (detail) {
    const rows = Math.max(3, Math.floor((h - 3) / 4.2)), cols = Math.max(3, Math.floor(w / 4.2));
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      if (i === 0 && j === Math.floor(cols / 2)) continue;
      const zz = -w / 2 + (j + 0.5) * (w / cols), yy = 3.6 + i * 4.2;
      g.add(at(box(0.3, 2.6, 2.1, white), d / 2 + 0.1, yy, zz)); g.add(at(box(0.3, 2.2, 1.7, winGlass), d / 2 + 0.2, yy, zz));
      if (i > 0 && j % 2 === 0 && r() > 0.55) { g.add(at(box(1.4, 0.25, 3.2, M("#ffffff")), d / 2 + 0.8, yy - 1.4, zz)); g.add(at(box(0.12, 1.0, 3.2, M("#3a3a46")), d / 2 + 1.45, yy - 0.8, zz)); }
    }
    g.add(at(box(0.3, 3.8, 2.4, M("#6b3f24")), d / 2 + 0.12, 1.9, 0));
  }
  g.position.set(x, 0, z); g.rotation.y = face === 1 ? 0 : face === -1 ? Math.PI : face === "z+" ? -Math.PI / 2 : Math.PI / 2;
  scene.add(g); return g;
}
function tree(x, z, s = 1) { const g = new THREE.Group(); g.add(at(cyl(0.35, 0.5, 3.4, M("#7a5230")), 0, 1.7, 0)); const lm = M("#43b043", { roughness: 0.85 }); g.add(at(sph(2.1, lm, 14), 0, 4.6, 0)); g.add(at(sph(1.5, lm, 12), 1.2, 5.6, 0.3)); g.add(at(sph(1.4, lm, 12), -1.1, 5.4, -0.4)); g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g); }
function lamp(x, z) { const g = new THREE.Group(); g.add(at(cyl(0.15, 0.2, 8, M("#2d2d38")), 0, 4, 0)); const b = sph(0.5, new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf6b", emissiveIntensity: 0 })); b.position.y = 8.2; g.add(b); lamps.push(b); g.position.set(x, 0, z); scene.add(g); }
const SKIP_R = [-75, -45], SKIP_L = [-10, -45];
let seed = 21;
for (let z = 75; z > -205; z -= 16) {
  if (!SKIP_R.some((k) => Math.abs(z - k) < 9)) house(21, z, -1, 15, 18 + hash(seed) * 10, 12, seed++); else seed++;
  if (!SKIP_L.some((k) => Math.abs(z - k) < 9)) house(-21, z, 1, 15, 18 + hash(seed) * 10, 12, seed++); else seed++;
  if (z + 6 > 22 || z + 6 < -84) house(44, z + 6, -1, 15, 26 + hash(seed) * 14, 14, seed++, false); else seed++; house(-44, z - 4, 1, 15, 26 + hash(seed) * 14, 14, seed++, false);
  tree(10.5, z + 8, 0.85); tree(-10.5, z - 6, 0.85); lamp(-9.6, z + 2); lamp(9.6, z - 6);
}
// Leeres Grundstück: "Hier könnte Ihr Casino stehen"
plane(15, 14, M("#6fbf4a", { roughness: 1 }), 20, 0.06, -75);
const lotSign = new THREE.Group(); scene.add(lotSign); lotSign.position.set(16, 0, -75);
lotSign.add(at(box(0.3, 5, 0.3, M("#7a5230")), 0, 2.5, -3)); lotSign.add(at(box(0.3, 5, 0.3, M("#7a5230")), 0, 2.5, 3));
const lotT = signTex("HIER KÖNNTE\nIHR CASINO\nSTEHEN", { w: 768, h: 512, bg: "#fffdf2", fg: "#2a2a2a", fs: 118, border: "#c0392b", r: 24 });
const lotM = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.MeshStandardMaterial({ map: lotT })); lotM.position.set(-0.2, 5.2, 0); lotM.rotation.y = -Math.PI / 2; lotSign.add(lotM);
const xM = M("#e0102a"); for (const s of [-1, 1]) { const b = box(0.2, 0.35, 8.2, xM); b.position.set(-0.32, 5.2, 0); b.rotation.x = s * 0.58; lotSign.add(b); }
for (let i = 0; i < 14; i++) lotSign.add(at(box(0.25, 1.6, 0.25, M("#fff8ea")), 0.5, 0.8, -7 + i));
lotSign.children.filter((c) => c.geometry && c.geometry.parameters && c.geometry.parameters.depth === 8.2).forEach((c) => c.scale.set(0.6, 0.6, 1));
// Autohaus mit Lambo-artigem Sportwagen (links, Glasfront bei x=-13.5 nach +x)
const dealer = new THREE.Group(); scene.add(dealer);
dealer.add(at(box(14, 11, 16, M("#e8eef5"), 0.3), -21, 5.5, -45));
const glass = new THREE.Mesh(new THREE.BoxGeometry(0.2, 7, 13), new THREE.MeshStandardMaterial({ color: "#bfe3ff", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, depthWrite: false })); glass.position.set(-13.9, 3.8, -45); dealer.add(glass);
scene.add(at(box(0.5, 7.6, 0.5, M("#c7ccd4")), -13.9, 3.8, -51.6)); scene.add(at(box(0.5, 7.6, 0.5, M("#c7ccd4")), -13.9, 3.8, -38.4)); scene.add(at(box(0.5, 0.6, 13.5, M("#c7ccd4")), -13.9, 7.5, -45));
plane(12.5, 15, M("#f4f4f4", { roughness: 0.2, metalness: 0.1 }), -21, 0.12, -45);
// Innen: hohe Hohlwand, damit man nicht durchschaut
wallSign(signTex("AUTOHAUS", { w: 1024, h: 200, bg: "#1b1f2a", fg: "#ffd84a", fs: 140 }), 9, 1.8, -13.6, 9.3, -45, Math.PI / 2);
const car = new THREE.Group(); const carM = new THREE.MeshStandardMaterial({ color: "#ffcc00", roughness: 0.2, metalness: 0.6 });
const cb = new THREE.Shape(); cb.moveTo(-4.4, 0.4); cb.lineTo(4.4, 0.4); cb.lineTo(4.6, 1.2); cb.lineTo(1.6, 1.5); cb.lineTo(0.2, 2.5); cb.lineTo(-2.4, 2.5); cb.lineTo(-4.5, 1.6); cb.closePath();
const cg = new THREE.ExtrudeGeometry(cb, { depth: 3.6, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 3 }); cg.translate(0, 0, -1.8); const cmesh = new THREE.Mesh(cg, carM); cmesh.castShadow = true; car.add(cmesh);
const cw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 3.4), new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.05, metalness: 0.7 })); cw.position.set(-0.8, 2.15, 0); cw.rotation.z = -0.25; car.add(cw);
for (const [x, z] of [[-2.9, 1.9], [2.9, 1.9], [-2.9, -1.9], [2.9, -1.9]]) { const wl = cyl(0.75, 0.75, 0.5, M("#111"), 20); wl.rotation.x = Math.PI / 2; wl.position.set(x, 0.75, z); car.add(wl); }
car.position.set(-21, 0.1, -45); car.rotation.y = Math.PI / 2 + 0.5; scene.add(car);
const priceT = signTex("300.000 €", { w: 512, h: 200, bg: "#ffffff", fg: "#e0102a", fs: 110, border: "#111", r: 20 });
const priceM = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshStandardMaterial({ map: priceT })); priceM.position.set(-17.5, 1.6, -41.5); priceM.rotation.y = Math.PI / 2; scene.add(priceM);
// Imbiss "Knossis Pommes" (links, z=-10) – Theke zeigt nach +x
const imb = new THREE.Group(); scene.add(imb); imb.position.set(-11.8, 0, -10);
imb.add(at(box(6, 1.6, 9, M("#d94a3a"), 0.15), -2.6, 0.8, 0)); imb.add(at(box(6, 1.2, 9, M("#f4e3c1"), 0.15), -2.6, 8.2, 0)); imb.add(at(box(0.3, 6.2, 9, M("#f4e3c1")), -5.45, 4.7, 0));
imb.add(at(box(1.2, 0.3, 9.6, M("#f7f7f7"), 0.06), 0.4, 1.7, 0));
imb.add(at(box(6.6, 0.4, 10, M("#f4e3c1")), -2.6, 8.9, 0));
const aw = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 10), new THREE.MeshStandardMaterial({ map: canvasTex(64, 512, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#fff" : "#e8454f"; c.fillRect(0, i * 32, 64, 32); } }) })); aw.position.set(0.9, 8.1, 0); aw.rotation.z = -0.3; aw.castShadow = true; imb.add(aw);
for (const z of [-4.3, 4.3]) imb.add(at(box(0.4, 6.4, 0.4, M("#f4e3c1")), 0.25, 4.8, z));
const imbT = signTex("KNOSSIS POMMES", { w: 1024, h: 220, bg: "#ffd84a", fg: "#c0392b", fs: 128, border: "#c0392b" });
const imbS = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.95), new THREE.MeshStandardMaterial({ map: imbT })); imbS.position.set(0.45, 10.1, 0); imbS.rotation.y = Math.PI / 2; imb.add(imbS);
imb.add(at(box(0.2, 2.1, 9.4, M("#c0392b")), 0.3, 10.1, 0));
const fries = new THREE.Group(); const fy = M("#ffcf3f", { roughness: 0.6 }); for (let i = 0; i < 3; i++) { const cone = cyl(0.45, 0.25, 0.9, M("#e0102a"), 12); cone.position.set(0.3, 2.3, -3 + i * 0.9); fries.add(cone); for (let k = 0; k < 6; k++) { const f = box(0.1, 0.7, 0.1, fy); f.position.set(0.3 + (hash(i * 7 + k) - 0.5) * 0.5, 2.9, -3 + i * 0.9 + (hash(k * 3 + i) - 0.5) * 0.5); f.rotation.z = (hash(k + i) - 0.5) * 0.5; fries.add(f); } } imb.add(fries);
const ketchup = new THREE.Group(); ketchup.add(at(cyl(0.28, 0.32, 1.0, M("#d6101f", { roughness: 0.3 }), 14), 0, 0.5, 0)); ketchup.add(at(cyl(0.12, 0.2, 0.35, white, 10), 0, 1.15, 0)); scene.add(ketchup); ketchup.visible = false;
const register = new THREE.Group(); register.add(at(box(1.3, 0.8, 1.2, M("#6c7480", { metalness: 0.4, roughness: 0.4 }), 0.1), 0, 0.4, 0)); const regTop = box(1.0, 0.5, 0.6, M("#3a3f48"), 0.08); regTop.position.set(0, 1.0, -0.2); regTop.rotation.x = -0.4; register.add(regTop);
const drawer = box(1.1, 0.3, 1.1, M("#9aa3ad", { metalness: 0.5, roughness: 0.3 }), 0.05); drawer.position.set(0, 0.2, 0); register.add(drawer); register.position.set(-11.7, 1.85, -7.4); register.rotation.y = Math.PI / 2; scene.add(register);
// Bahnhof (Fassade bei x=60, nach -x)
const stone = M("#e9dcc5", { roughness: 0.9 });
plane(60, 90, M("#c9c3b8", { roughness: 0.95 }), 40, 0.05, -30);
scene.add(at(box(22, 22, 64, stone, 0.3), 71, 11, -30));
scene.add(at(box(16, 14, 16, M("#d8c6a8"), 0.3), 70, 29, -30));
scene.add(at(prism(18, 7, 18, M("#3d5a99")), 70, 36, -30));
wallSign(signTex("HAUPTBAHNHOF", { w: 1536, h: 256, bg: "#1f3b73", fg: "#ffffff", fs: 170, r: 30 }), 20, 3.3, 59.85, 16.5, -30, -Math.PI / 2);
const clockTex = canvasTex(256, 256, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = "#222"; c.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.lineWidth = 8; c.beginPath(); c.moveTo(128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95); c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.stroke(); } c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.beginPath(); c.moveTo(128, 128); c.lineTo(180, 158); c.stroke(); });
const clk = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), new THREE.MeshStandardMaterial({ map: clockTex })); clk.position.set(61.9, 29, -30); clk.rotation.y = -Math.PI / 2; scene.add(clk);
for (let i = 0; i < 7; i++) { const zz = -51 + i * 7; scene.add(at(box(0.4, 7, 4, i === 3 ? M("#7b4a2a") : winGlass), 59.9, 3.5, zz)); scene.add(at(box(0.5, 0.7, 4.8, white), 59.9, 7.3, zz)); scene.add(at(box(0.4, 4, 3.4, winGlass), 59.9, 11, zz)); }
for (const zz of [-70, -52, -8, 10]) tree(46, zz, 1.0);
for (let i = 0; i < 6; i++) scene.add(at(box(0.6, 0.8, 4, M("#7a5230")), 50, 0.4, -60 + i * 10));
// Streaming-Zimmer (fern, eigener Innenraum)
const room = new THREE.Group(); scene.add(room); room.position.set(300, 0, 300);
const roomM = M("#4a4e66", { side: THREE.BackSide }); const rb = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 14), roomM); rb.position.y = 4.5; rb.receiveShadow = true; room.add(rb);
room.add(at(box(6, 0.3, 2.6, M("#3a2a20")), 0, 3.0, -5)); room.add(at(box(0.3, 3, 0.3, M("#222")), -2.7, 1.5, -5)); room.add(at(box(0.3, 3, 0.3, M("#222")), 2.7, 1.5, -5));
const offT = canvasTex(512, 288, (c, w, h) => { c.fillStyle = "#0a0a0f"; c.fillRect(0, 0, w, h); c.font = `86px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#b8b8cc"; c.fillText("OFFLINE", w / 2, h / 2 - 10); c.font = `34px "${FONT}"`; c.fillText("seit 2016", w / 2, h / 2 + 60); c.strokeStyle = "#ffffff22"; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w, 0); c.lineTo(w - 40 - i * 22, 30 + i * 26); c.stroke(); } });
const mon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.25), [M("#111"), M("#111"), M("#111"), M("#111"), new THREE.MeshStandardMaterial({ map: offT, emissive: "#fff", emissiveMap: offT, emissiveIntensity: 1.0 }), M("#111")]); mon.position.set(0, 4.7, -5.6); room.add(mon); room.add(at(box(0.3, 1.2, 0.3, M("#111")), 0, 3.6, -5.7));
const chair = new THREE.Group(); chair.add(at(box(2.2, 0.5, 2.2, M("#c0392b"), 0.2), 0, 2.2, 0)); chair.add(at(box(2.2, 3.4, 0.5, M("#c0392b"), 0.2), 0, 3.9, 1.0)); chair.add(at(box(1.4, 2.4, 0.55, M("#111"), 0.2), 0, 4.0, 1.0)); chair.add(at(cyl(0.15, 0.15, 1.8, M("#333")), 0, 1.0, 0)); chair.position.set(3.2, 0, -2.4); chair.rotation.y = -0.7; room.add(chair);
const roomLight = new THREE.PointLight("#8fb0ff", 140, 30, 1.6); roomLight.position.set(-4, 6, 2); room.add(roomLight);
const dust = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: "#c9d3ff" }), 80); room.add(dust);
// Spielautomat
const slot = new THREE.Group(); const red = M("#c8102e", { roughness: 0.35, metalness: 0.25 });
slot.add(at(box(2.6, 5.4, 2.0, red, 0.2), 0, 2.7, 0)); slot.add(at(box(2.8, 0.4, 2.2, GOLD, 0.1), 0, 5.5, 0)); slot.add(at(box(2.8, 0.4, 2.2, GOLD, 0.1), 0, 1.6, 0));
const stop = cyl(1.3, 1.3, 2.2, red, 32); stop.rotation.z = Math.PI / 2; stop.position.set(0, 5.6, 0); slot.add(stop);
const jack = signTex("JACKPOT", { w: 512, h: 160, bg: "#1b0630", fg: "#ffe14a", fs: 110, glow: "#ff2bd6", r: 30 });
slot.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.72), new THREE.MeshStandardMaterial({ map: jack, emissive: "#fff", emissiveMap: jack, emissiveIntensity: 0.8 })), 0, 6.0, 1.12));
const cherry = (c, x, y, s) => { c.strokeStyle = "#2f8a2f"; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(x - 22 * s, y - 10 * s); c.quadraticCurveTo(x, y - 70 * s, x + 10 * s, y - 80 * s); c.moveTo(x + 22 * s, y - 6 * s); c.quadraticCurveTo(x + 14 * s, y - 50 * s, x + 10 * s, y - 80 * s); c.stroke(); c.fillStyle = "#e0102a"; for (const dx of [-22, 22]) { c.beginPath(); c.arc(x + dx * s, y + (dx > 0 ? 4 : 0) * s, 26 * s, 0, 7); c.fill(); } c.fillStyle = "#ffffffaa"; for (const dx of [-30, 14]) { c.beginPath(); c.arc(x + dx * s, y - 8 * s, 7 * s, 0, 7); c.fill(); } };
const reels = canvasTex(768, 320, (c, w, h) => { c.fillStyle = "#2a0a12"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { c.fillStyle = "#fffdf5"; rr(c, 24 + i * 248, 24, 224, 272, 24); c.fill(); cherry(c, 136 + i * 248, 190, 1.4); } c.strokeStyle = "#ffcc00"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
slot.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.92), new THREE.MeshStandardMaterial({ map: reels, emissive: "#fff", emissiveMap: reels, emissiveIntensity: 0.45 })), 0, 3.95, 1.02));
const bulbs = []; for (let i = 0; i < 14; i++) { const u = i / 14; const pos = u < 0.5 ? [-1.25, 2.3 + u * 6] : [1.25, 2.3 + (u - 0.5) * 6]; const b = sph(0.13, new THREE.MeshStandardMaterial({ color: "#fff", emissive: i % 2 ? "#ffd400" : "#ff2b6e", emissiveIntensity: 1.5 }), 10); b.position.set(pos[0], pos[1], 1.05); slot.add(b); bulbs.push(b); }
const lever = new THREE.Group(); lever.position.set(1.45, 3.6, 0.2); lever.add(at(cyl(0.1, 0.1, 2.2, M("#ccc", { metalness: 0.9, roughness: 0.2 })), 0, 1.1, 0)); lever.add(at(sph(0.32, M("#e0102a", { roughness: 0.2 })), 0, 2.25, 0)); slot.add(lever);
const slotLight = new THREE.PointLight("#ff4d6d", 0, 14, 2); slotLight.position.set(0, 4.5, 2.6); slot.add(slotLight);
slot.position.set(58.6, 0, -27.2); slot.rotation.y = -Math.PI / 2; scene.add(slot);

// Requisiten
const cup = new THREE.Group(); cup.add(at(cyl(0.55, 0.42, 1.1, M("#c9a271", { roughness: 1 }), 20), 0, 0.55, 0)); cup.add(at(cyl(0.5, 0.5, 0.02, M("#3a2a1a")), 0, 1.0, 0)); const cupCoin = cyl(0.28, 0.28, 0.06, GOLD); cupCoin.position.set(0.1, 1.02, 0); cupCoin.rotation.z = 0.15; cup.add(cupCoin); scene.add(cup); cup.position.set(56.0, 0, -23.6);
const euroTex = canvasTex(128, 128, (c) => { c.fillStyle = "#f5c22b"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = "#9a6a00"; c.font = `86px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("€", 64, 70); });
function coinMesh(r = 0.36) { const g = new THREE.Group(); const cm = cyl(r, r, 0.07, GOLD, 28); g.add(cm); const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 28), new THREE.MeshStandardMaterial({ map: euroTex, metalness: 0.4, roughness: 0.35, emissive: "#fff", emissiveMap: euroTex, emissiveIntensity: 0.2 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.04; g.add(f); scene.add(g); g.visible = false; return g; }
const handCoins = [coinMesh(), coinMesh(), coinMesh(0.26)];
const wallet = new THREE.Group(); const wl1 = box(1.8, 0.12, 1.3, M("#6b3f24", { roughness: 0.7 }), 0.05); wallet.add(wl1); const wl2 = box(1.8, 0.12, 1.3, M("#5a3420", { roughness: 0.7 }), 0.05); wl2.position.set(0, 0, -0.65); const wlHinge = new THREE.Group(); wlHinge.position.set(0, 0, -0.65); wl2.position.set(0, 0, -0.65); wlHinge.add(wl2); wallet.add(wlHinge); scene.add(wallet); wallet.visible = false;
const moth = new THREE.Group(); const mw = M("#9b9086", { roughness: 1, side: THREE.DoubleSide }); const mwl = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mw); mwl.position.x = -0.3; const mwr = mwl.clone(); mwr.position.x = 0.3; const mwlG = new THREE.Group(); mwlG.add(mwl); const mwrG = new THREE.Group(); mwrG.add(mwr); moth.add(mwlG, mwrG, at(box(0.12, 0.12, 0.5, M("#5a524a")), 0, 0, 0)); scene.add(moth); moth.visible = false;
const tray = new THREE.Group(); tray.add(at(box(1.4, 0.15, 1.0, M("#e0102a")), 0, 0, 0)); for (let k = 0; k < 10; k++) tray.add(at(box(0.1, 0.6, 0.1, M("#ffcf3f")), (hash(k) - 0.5) * 1.1, 0.35, (hash(k + 9) - 0.5) * 0.7)); scene.add(tray); tray.visible = false;
const COINS = 140; const coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 20), GOLD, COINS); coins.castShadow = true; coins.frustumCulled = false; scene.add(coins);
const dummy = new THREE.Object3D();
const starTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fffbe0"); g.addColorStop(0.25, "#ffd84acc"); g.addColorStop(1, "#ffd84a00"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 10 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); });
const sparks = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s); sparks.push(s); }

// ---------- Besetzung ----------
const monte = makeChar({ shirt: "#151517", sleeveMat: CAMO, pants: "#141416", hair: "#8a6a3a", hairStyle: "short", cap: true, chain: true, ring: true, bag: true, hoodie: true, camoShoulders: true, patches: true, tattoo: true, skin: SKIN[4], face: "sad", seed: 2, shoes: "#f2f2f2" });
const knossi = makeChar({ shirt: "#141416", pants: "#2a2a30", hair: "#d9a95c", hairStyle: "swoop", crown: true, hoodie: true, apron: true, headW: 1.72, skin: SKIN[0], face: "grin", seed: 5, shoes: "#111" });
const kunde = makeChar({ shirt: "#3a86ff", pants: "#2b3b5c", hair: "#2a1a10", hairStyle: "spiky", skin: SKIN[2], face: "neutral", seed: 8, scale: 0.8 });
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

// ---------- Kamera: weiche Spline-Fahrten ----------
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 55, fov1 = fov0) {
  const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const T = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null;
  camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(T ? T.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix();
}
const toW = (x, y, z) => V(x, y, z).applyQuaternion(camera.quaternion).add(camera.position);

// ---------- Szenen-Bausteine ----------
const crowdSpots = crowd.map((_, i) => { const r = mulberry32(300 + i); return { x: 30 + r() * 24, z: -50 + r() * 44, dir: r() < 0.5 ? 1 : -1, ph: r() * 6.28, sp: 2 + r() * 1.5 }; });
function stationCrowd(t, count = 14) { crowd.slice(0, count).forEach((c, i) => { const s = crowdSpots[i]; let z = s.z + s.dir * t * s.sp; z = -60 + ((z + 60) % 60 + 60) % 60; c.place(s.x, 0, z, s.dir > 0 ? 0 : Math.PI); c.walk(t * 7 + s.ph, 0.9); }); }
function monteSitting(t, expr = "sad", extra = {}) { monte.place(57.8, 0, -24.4, -Math.PI / 2); monte.setFace(expr); monte.sit(t, extra); }
function streetCrowd(t, z0, z1, count = 10, off = 0) { crowd.slice(off, off + count).forEach((c, i) => { const r = mulberry32(900 + i + off); const dir = r() < 0.5 ? 1 : -1; let z = lerp(z0, z1, r()) + dir * t * 2.4; c.place((r() < 0.5 ? -1 : 1) * (10.5 + r() * 2.4), 0, z, dir > 0 ? 0 : Math.PI); c.walk(t * 7 + i, 0.9); }); }
function knossiAtImbiss(t, expr = "grin", extra = {}) { knossi.place(-13.6, 0, -9.0, Math.PI / 2); knossi.setFace(expr); knossi.idle(t, extra); }

// ---------- Shots (Zeiten = Wort-Zeitstempel aus assets/voice/words.json) ----------
const SHOTS = [
  { s: 0.0, e: 2.55, env: "day", f(lt, t) { // HOOK: Bodenkamera – Monte sitzt am Bahnhof, Beine laufen vorbei
      sunFocus(52, -24, 30); monteSitting(t, "sad"); stationCrowd(t);
      crowd.slice(14, 17).forEach((c, i) => { c.place(53 + i * 0.4, 0, -12 - ((t * 3 + i * 4) % 24), Math.PI); c.walk(t * 7 + i, 1); });
      camSpline(lt, 2.55, [V(49.0, 1.1, -21.0), V(50.2, 1.3, -22.4), V(51.4, 1.6, -23.4)], [V(57.6, 2.4, -24.2), V(57.7, 2.6, -24.3)], ease.out, 50, 44); } },
  { s: 2.55, e: 4.62, env: "day", f(lt, t) { // Nah: Monte, Push-in
      sunFocus(52, -24, 30); monteSitting(t, "sad", { hy: -0.15 + lt * 0.08 }); stationCrowd(t);
      camSpline(lt, 2.07, [V(53.4, 4.0, -22.6), V(54.4, 3.9, -23.3)], [V(57.8, 3.6, -24.4)], ease.sine, 42, 36); } },
  { s: 4.62, e: 5.52, env: "day", f(lt, t) { // Drohne steigt: "Am Bahnhof"
      sunFocus(52, -26, 40); monteSitting(t, "sad"); stationCrowd(t, 22);
      camSpline(lt, 0.9, [V(44, 5, -16), V(38, 14, -12), V(30, 24, -8)], [V(57, 3, -25), V(60, 10, -28)], ease.out, 56, 60); } },
  { s: 5.52, e: 6.75, env: "day", f(lt, t) { // Vogel/Detail: Pappbecher
      sunFocus(52, -24, 20); monteSitting(t, "sad"); camSpline(lt, 1.23, [V(53.6, 5.6, -21.6), V(54.0, 5.0, -22.0)], [V(56.2, 1.0, -23.7)], ease.out, 46, 40); } },
  { s: 6.75, e: 9.1, env: "day", f(lt, t) { // Vogelperspektive über die große Stadt -> leeres Grundstück
      sunFocus(10, -70, 55); streetCrowd(t, -95, -50, 14, 0);
      camSpline(lt, 2.35, [V(-20, 95, -10), V(-4, 55, -50), V(3, 7.2, -70.6)], [V(0, 0, -40), V(10, 0, -70), V(16, 5.2, -75.4)], ease.sine, 60, 48); } },
  { s: 9.1, e: 10.2, env: "room", f(lt, t) { // Streaming-Zimmer: OFFLINE
      sunFocus(300, 300, 15); camSpline(lt, 1.1, [V(298.6, 5.0, 302.0), V(299.4, 4.9, 299.8)], [V(300, 4.7, 294.4)], ease.sine, 54, 46);
      for (let i = 0; i < 80; i++) { const r = mulberry32(i); dummy.position.set((r() - 0.5) * 10, 1 + ((r() * 7 + t * 0.15 * (0.5 + r())) % 7), (r() - 0.5) * 10); dummy.scale.setScalar(1); dummy.updateMatrix(); dust.setMatrixAt(i, dummy.matrix); } dust.instanceMatrix.needsUpdate = true; } },
  { s: 10.2, e: 11.12, env: "day", f(lt, t) { // Detail: leeres Portemonnaie, Motte fliegt raus
      sunFocus(52, -24, 20); monteSitting(t, "sad", { aLx: -1.2, aRx: -1.2 }); wallet.visible = true; wallet.position.set(56.0, 2.4, -24.3); wallet.rotation.set(0, Math.PI / 2, 0); wlHinge.rotation.x = -lerp(0.2, 1.9, ease.out(clamp(lt / 0.3)));
      moth.visible = lt > 0.25; const mt = clamp((lt - 0.25) / 0.65); moth.position.set(56.0 - mt * 1.2, 2.7 + mt * 2.4 + Math.sin(mt * 18) * 0.15, -24.3 + Math.sin(mt * 9) * 0.6); const fl = Math.sin(t * 60) * 0.9; mwlG.rotation.z = fl; mwrG.rotation.z = -fl; moth.rotation.set(0.6, 0, 0);
      camSpline(lt, 0.92, [V(55.0, 6.6, -24.3), V(55.1, 6.9, -24.3)], [V(56.0, 2.6, -24.3), V(55.8, 3.4, -24.3)], ease.sine, 48, 44); } },
  { s: 11.12, e: 12.75, env: "day", f(lt, t) { // Kein Lambo: aus dem Autohaus durch das Auto auf Monte an der Scheibe
      sunFocus(-18, -45, 20); monte.place(-12.6, 0, -45.6, -Math.PI / 2); monte.setFace("sad"); monte.pose({ aLx: -2.3, aRx: -2.3, aLz: 0.3, aRz: -0.3, bx: 0.08, hx: 0.05 });
      camSpline(lt, 1.63, [V(-26.6, 2.6, -47.6), V(-25.6, 2.9, -46.9)], [V(-12.6, 4.6, -45.6)], ease.sine, 50, 44); } },
  { s: 12.75, e: 16.2, env: "day", f(lt, t) { // OTS: Monte zählt Kleingeld (2,20 €)
      sunFocus(52, -24, 20); monteSitting(t, "neutral", { aLx: -1.3, aRx: -1.25, aLz: 0.35, aRz: -0.35, hx: 0.45 });
      const hp = new THREE.Vector3(); monte.arms[0].children[1].getWorldPosition(hp);
      handCoins.forEach((c, i) => { const appear = 2.15 + i * 0.28; c.visible = lt > appear; const k = ease.back(clamp((lt - appear) / 0.25)); c.position.set(hp.x - 0.25 - k * 0, hp.y + 0.35 + i * 0.09, hp.z + (i - 1) * 0.42); c.rotation.set(0, 0, 0); c.scale.setScalar(Math.max(0.01, k)); });
      camSpline(lt, 3.45, [V(51.6, 3.8, -23.4), V(52.4, 3.6, -23.7)], [V(56.0, 2.9, -24.3)], ease.sine, 42, 36); } },
  { s: 16.2, e: 18.85, env: "day", f(lt, t) { // Bodenkamera am Becher: Münzen fliegen rein
      sunFocus(52, -24, 20); const throwT = clamp((lt - 1.4) / 0.5); monteSitting(t, lt > 1.2 ? "happy" : "neutral", { aRx: lerp(-1.25, -2.0, ease.back(throwT)), aLx: -0.6, hx: 0.3 });
      handCoins.forEach((c, i) => { c.visible = true; const u = clamp((lt - 1.45 - i * 0.07) / 0.45); const s0 = V(56.0, 2.9 + i * 0.09, -24.0 + (i - 1) * 0.42), s1 = V(56.0, 1.2, -23.6); c.position.set(lerp(s0.x, s1.x, u), lerp(s0.y, s1.y, u) + Math.sin(u * Math.PI) * 1.4, lerp(s0.z, s1.z, u)); c.rotation.set(u * 9, 0, u * 5); c.visible = u < 1; });
      camSpline(lt, 2.65, [V(53.2, 0.7, -22.2), V(53.6, 0.8, -22.6)], [V(56.2, 1.6, -23.8), V(56.6, 2.4, -24.0)], ease.sine, 52, 48); } },
  { s: 18.85, e: 20.85, env: "day", f(lt, t) { // "Rein in die Olga!" – Nah, Punch-in
      sunFocus(52, -24, 20); monteSitting(t, "shout", { aRx: -2.6, aRz: -0.4, aLz: 0.3, hx: -0.1 + Math.sin(t * 10) * 0.03, bx: -0.2 });
      const punch = lt > 0.8 ? ease.out(clamp((lt - 0.8) / 0.18)) : 0;
      camSpline(lt, 2.0, [V(53.0, 4.4, -24.4), V(53.5, 4.4, -24.4)], [V(57.8, 4.4, -24.4)], ease.sine, lerp(44, 32, punch)); camera.position.add(shake(t, 0.04 + punch * 0.05, 3));
      coinBurst([{ t0: 19.65, dur: 1.2, count: 24, seed: 3, o: V(56.0, 1.2, -23.6), dir: V(0, 0, 0), speed: 0, spread: 3, up: 9, scale: 0.6 }], t); } },
  { s: 20.85, e: 21.88, env: "day", f(lt, t) { // "Und Knossi?" – Totale Straße mit Imbiss
      sunFocus(-8, -10, 35); streetCrowd(t, -40, 20, 12, 4); knossiAtImbiss(t, "grin"); kunde.place(-9.4, 0, -4, -Math.PI / 2 - 0.3); kunde.walk(t * 6, 0.4);
      camSpline(lt, 1.03, [V(7, 9, 22), V(5, 8, 16)], [V(-11, 4, -9), V(-11, 4.5, -10)], ease.sine, 50, 46); } },
  { s: 21.88, e: 23.25, env: "day", f(lt, t) { // "Der König des Internets?" – Froschperspektive, Gegenlicht
      sunFocus(-12, -9, 20); knossiAtImbiss(t, "smug", { aLz: 0.9, aRz: -0.9, hx: -0.15 }); sparkle(t, 22.05, V(-13.6, 7.6, -9.0), 1.2, 8);
      camSpline(lt, 1.37, [V(-9.2, 0.9, -8.0), V(-9.6, 0.8, -8.4)], [V(-13.6, 6.0, -9.0), V(-13.6, 7.2, -9.0)], ease.sine, 54, 50); } },
  { s: 23.25, e: 24.62, env: "day", f(lt, t) { // "Verkauft jetzt Pommes" – hohe Schräge auf den Imbiss
      sunFocus(-10, -10, 25); knossiAtImbiss(t, "grin", { aRx: -1.5 + Math.sin(t * 14) * 0.25, aLx: -1.2 }); kunde.place(-9.4, 0, -4.5, -Math.PI / 2); kunde.idle(t);
      camSpline(lt, 1.37, [V(4, 14, -1), V(2.5, 12.5, -3)], [V(-11.5, 2.5, -9.5)], ease.sine, 50, 46); } },
  { s: 24.62, e: 26.0, env: "day", f(lt, t) { // "Die Krone ist aus Pappe" – Orbit um die Krone
      sunFocus(-12, -9, 15); knossiAtImbiss(t, "smug", { hx: 0.08 });
      const a = 0.6 + lt * 0.9; const c = V(-13.6, 6.6, -9.0); camera.position.set(c.x + 3.4 + Math.sin(a) * 0.6, c.y + 0.3, c.z + Math.cos(a) * 3.2); camera.lookAt(c.x, c.y - 0.3, c.z); camera.fov = 44; camera.updateProjectionMatrix(); } },
  { s: 26.0, e: 28.3, env: "day", f(lt, t) { // OTS Kunde zahlt
      sunFocus(-10, -8, 20); knossiAtImbiss(t, "grin", { aRx: -0.9 }); kunde.place(-9.2, 0, -7.4, -Math.PI / 2); kunde.idle(t, { aRx: lerp(-0.2, -1.6, ease.out(clamp((lt - 0.8) / 0.5))) });
      handCoins[0].visible = lt > 1.2; handCoins[0].position.set(lerp(-10.8, -11.4, clamp((lt - 1.2) / 0.4)), lerp(3.4, 1.95, ease.in(clamp((lt - 1.2) / 0.4))), -7.6);
      camSpline(lt, 2.3, [V(-5.0, 6.9, -4.0), V(-5.8, 6.7, -4.6)], [V(-12.6, 4.4, -8.6)], ease.sine, 48, 44); } },
  { s: 28.3, e: 29.85, env: "day", f(lt, t) { // "Ka-Ching!" – Froschperspektive, Arme hoch, Kasse springt auf
      sunFocus(-10, -8, 20); const up = ease.back(clamp(lt / 0.25)); knossiAtImbiss(t, "shout", { aLz: lerp(0.1, 2.6, up), aRz: lerp(-0.1, -2.6, up), hx: -0.2 });
      drawer.position.x = 0; drawer.position.z = lerp(0, 0.9, ease.back(clamp(lt / 0.2)));
      coinBurst([{ t0: 28.3, dur: 1.6, count: 45, seed: 7, o: V(-13.4, 11, -9.0), dir: V(0, 0, 0), speed: 0, spread: 5, up: 1, scale: 0.7 }], t);
      grade.uniforms.flash.value = lt < 0.12 ? (1 - lt / 0.12) * 0.35 : 0;
      camSpline(lt, 1.55, [V(-7.4, 2.6, -6.4), V(-8.0, 2.4, -6.8)], [V(-13.2, 5.6, -8.8)], ease.out, 50, 42); camera.position.add(shake(t, 0.05, 6)); } },
  { s: 29.85, e: 31.98, env: "day", f(lt, t) { // POV Knossi: Kunde schüttelt den Kopf beim Ketchup
      sunFocus(-10, -8, 20); kunde.place(-9.0, 0, -8.8, -Math.PI / 2); kunde.setFace(lt > 0.6 ? "angry" : "neutral"); kunde.idle(t, { hy: lt > 0.7 ? Math.sin(t * 16) * 0.45 : 0, aRx: lt > 0.9 ? -1.4 : 0, aRz: lt > 0.9 ? -0.5 : 0 });
      ketchup.visible = true; ketchup.position.set(-10.6, lerp(1.9, 2.6, ease.out(clamp(lt / 0.5))), -9.0);
      camSpline(lt, 2.13, [V(-13.4, 5.6, -9.0), V(-13.0, 5.4, -9.0)], [V(-8.8, 3.6, -8.8)], ease.sine, 48, 44); } },
  { s: 31.98, e: 33.45, env: "day", f(lt, t) { // "Alge!" – Knossi zeigt in die Kamera, Push-in
      sunFocus(-10, -8, 20); knossiAtImbiss(t, "angry", { aRx: -1.55, aRz: 0.1, hx: 0.05, bx: 0.1 });
      const k = ease.out(clamp(lt / 0.25)); camSpline(lt, 1.47, [V(-7.8, 5.9, -9.0), V(-8.6, 5.9, -9.0)], [V(-13.6, 5.6, -9.0)], ease.sine, lerp(46, 36, k)); camera.position.add(shake(t, 0.05, 8)); } },
  { s: 33.45, e: 36.55, env: "dawn", f(lt, t) { // Morgengrauen: Drohne über die Stadt zum Bahnhof, blinkender Kasten
      sunFocus(56, -26, 30); monteSitting(t, "sad"); slot.visible = true;
      camSpline(lt, 3.1, [V(0, 60, 20), V(25, 40, -5), V(44, 14, -20)], [V(30, 0, -30), V(56, 2, -27), V(58.6, 3.5, -27.2)], ease.sine, 56, 46); } },
  { s: 36.55, e: 39.2, env: "dawn", f(lt, t) { // Detail Automat: Kirschen
      sunFocus(56, -26, 20); monteSitting(t, "shock", { hy: 0.9, hx: -0.1 }); slot.visible = true;
      camSpline(lt, 2.65, [V(52.4, 4.6, -29.2), V(54.4, 4.3, -28.4)], [V(58.6, 4.1, -27.2)], ease.sine, 46, 38); } },
  { s: 39.2, e: 41.92, env: "dawn", f(lt, t) { // Seitlich: Monte und Knossi sehen sich an
      sunFocus(56, -26, 20); slot.visible = true; const turn = ease.io(clamp((lt - 0.5) / 0.6));
      monteSitting(t, "shock", { hy: lerp(0.9, -0.6, turn), hx: -0.15 });
      knossi.place(56.6, 0, -19.5, Math.PI); knossi.setFace("shock"); knossi.idle(t, { aRx: -1.2, hy: lerp(-0.4, 0.5, turn) }); tray.visible = true; const hp = new THREE.Vector3(); knossi.arms[1].children[1].getWorldPosition(hp); tray.position.set(hp.x, hp.y + 0.35, hp.z - 0.4);
      camSpline(lt, 2.72, [V(44.5, 4.6, -23.2), V(45.5, 4.5, -22.6)], [V(56.8, 3.8, -22.4)], ease.sine, 50, 46); } },
  { s: 41.92, e: 43.5, env: "dawn", f(lt, t) { // "Ka-Ching?" – Knossi Nah, Krone wird golden
      sunFocus(56, -26, 20); slot.visible = true; knossi.place(56.6, 0, -19.5, Math.PI); knossi.setFace("sly"); knossi.idle(t, { aRx: -1.2, hz: 0.12 }); knossi.crown.setGold(lt > 0.45);
      tray.visible = true; const hp = new THREE.Vector3(); knossi.arms[1].children[1].getWorldPosition(hp); tray.position.set(hp.x, hp.y + 0.35, hp.z - 0.4);
      sparkle(t, 42.35, V(56.6, 7.2, -19.5), 1.4, 12);
      camSpline(lt, 1.58, [V(55.4, 6.4, -25.0), V(55.8, 6.4, -24.4)], [V(56.6, 6.3, -19.5)], ease.sine, 42, 36); } },
  { s: 43.5, e: 46.5, env: "dawn", f(lt, t) { // POV Automat: beide beugen sich davor
      sunFocus(56, -26, 20); slot.visible = true; knossi.crown.setGold(true);
      const lean = ease.io(clamp(lt / 1.4));
      monte.place(53.2, 0, -28.05, Math.PI / 2 - 0.12); monte.setFace("happy"); monte.idle(t, { bx: lerp(0, 0.14, lean), aRx: -1.6, aRz: -0.1, hx: 0.1 });
      knossi.place(53.2, 0, -26.2, Math.PI / 2 + 0.12); knossi.setFace("grin"); knossi.idle(t, { bx: lerp(0, 0.12, lean), aLz: 0.3, aRz: -0.3 });
      handCoins[0].visible = true; const hp = new THREE.Vector3(); monte.arms[1].children[1].getWorldPosition(hp); handCoins[0].position.set(hp.x + 0.2, hp.y + 0.45, hp.z); handCoins[0].rotation.set(0, 0, Math.PI / 2); handCoins[0].rotateY(t);
      camSpline(lt, 3.0, [V(57.9, 4.0, -27.15), V(57.5, 4.2, -27.15)], [V(53.2, 5.3, -27.1), V(53.2, 5.5, -27.1)], ease.sine, 60, 52); camera.position.add(shake(t, 0.012, 5)); } },
];

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const shot = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - shot.s;
  for (const a of actors) { a.root.visible = false; a.pose({}); }
  for (const o of [cup, wallet, moth, ketchup, tray, ...handCoins]) o.visible = false;
  cup.visible = true; handCoins.forEach((c) => { c.scale.setScalar(1); c.rotation.set(0, 0, 0); });
  sparks.forEach((s) => (s.visible = false)); drawer.position.z = 0; slot.visible = false; knossi.crown.setGold(false);
  grade.uniforms.flash.value = 0; setEnv(shot.env);
  bulbs.forEach((b, i) => (b.material.emissiveIntensity = (Math.floor(t * 6) + i) % 2 ? 1.6 : 0.15));
  coinBurst([], t);
  shot.f(lt, t);
  slotLight.intensity = slot.visible ? (Math.floor(t * 6) % 2 ? 9 : 4) : 0; slotLight.color.set(Math.floor(t * 3) % 2 ? "#ff3d6e" : "#ffcc33");
  for (const a of actors) if (a.root.visible) a.applyFace(t);
  composer.render();
}

// ---------- Start ----------
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { renderer.compile(scene, camera); ready = true; renderAt(pending); })();
