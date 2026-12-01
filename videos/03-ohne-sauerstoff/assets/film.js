// „Was wäre, wenn es keinen Sauerstoff gäbe?“ – 3D-Szenen (Three.js), reine Funktion der Timeline-Zeit t.
// Szenen: 1 Alltag/Hook · 2 Druckabfall/Feuer/Ozon · 3 Beton & Glas (Drahtgitter) · 4 Wasser · 5 Körper · 6 Rückkehr
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";
import { Pass } from "./lib/addons/Pass.js";
import { RoomEnvironment } from "./lib/addons/RoomEnvironment.js";
import { T } from "./timing.js";

const W = 1080, H = 1920, DURATION = T.ende;
const canvas = document.getElementById("film-canvas");

// ---------- Hilfen ----------
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), sine: (u) => 0.5 - Math.cos(Math.PI * u) / 2, out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function shake(t, amp, seed = 1) { return V(Math.sin(t * 7.1 + seed) * 0.6 + Math.sin(t * 13.3 + seed * 2) * 0.4, Math.sin(t * 8.7 + seed * 3) * 0.6 + Math.sin(t * 15.1 + seed) * 0.4, 0).multiplyScalar(amp); }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ---------- Renderer, Licht, Umgebung ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.28;
const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1400);
camera.layers.enable(2);
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h=clamp(p.y*1.6,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.7)),1.); }" }));
sky.layers.set(2); scene.add(sky);
scene.fog = new THREE.FogExp2("#c6def5", 0.0012);
const hemi = new THREE.HemisphereLight("#cfe8ff", "#6f8f52", 0.75); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6c2", 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { near: 1, far: 320 }); scene.add(sun, sun.target);
function sunFocus(x, z, r = 40) { sun.target.position.set(x, 0, z); sun.position.set(x - 55, 100, z + 40); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
const ENV = {
  day: { top: "#2a76e0", hor: "#bfe0ff", fog: "#c6def5", fd: 0.0012, hs: "#cfe8ff", hg: "#6f8f52", hi: 0.75, sc: "#ffe6c2", si: 3.0, exp: 0.92 },
  dumpf: { top: "#26324a", hor: "#7d8796", fog: "#6d7684", fd: 0.0026, hs: "#8a94a6", hg: "#3a3f38", hi: 0.55, sc: "#c9cfd8", si: 1.4, exp: 0.85 },
  uv: { top: "#2a0d5e", hor: "#c58cff", fog: "#7a5aa8", fd: 0.002, hs: "#c9a8ff", hg: "#3a2a4a", hi: 0.7, sc: "#f0e0ff", si: 4.2, exp: 0.95 },
  wire: { top: "#000000", hor: "#03050c", fog: "#000000", fd: 0.0, hs: "#000000", hg: "#000000", hi: 0, sc: "#000000", si: 0, exp: 1.0 },
  ruine: { top: "#3a3550", hor: "#d9875a", fog: "#8a7060", fd: 0.0042, hs: "#b8a090", hg: "#4a3a30", hi: 0.6, sc: "#ffb27a", si: 1.6, exp: 0.9 },
};
let curEnv = null;
function setEnv(k) { if (curEnv === k) return; curEnv = k; const e = ENV[k]; skyU.top.value.set(e.top); skyU.hor.value.set(e.hor); scene.fog.color.set(e.fog); scene.fog.density = e.fd; hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; sun.color.set(e.sc); sun.intensity = e.si; renderer.toneMappingExposure = e.exp; scene.environmentIntensity = k === "wire" ? 0 : 0.28; }

// ---------- Post: normale Szene oder Drahtgitter-Look ----------
// Drahtgitter: Ebene 0 wird mit dunklem Override-Material gerendert, Ebene 1 (Kanten, Partikel) leuchtend darüber.
const darkMat = new THREE.MeshBasicMaterial({ color: "#04070f" });
class WirePass extends Pass {
  constructor() { super(); this.needsSwap = false; this.enabled = false; }
  render(r, writeBuffer, readBuffer) {
    r.setRenderTarget(this.renderToScreen ? null : readBuffer); r.setClearColor("#000000", 1); r.clear();
    const ac = r.autoClear; r.autoClear = false;
    scene.overrideMaterial = darkMat; camera.layers.set(0); r.render(scene, camera);
    scene.overrideMaterial = null; camera.layers.set(1); r.render(scene, camera);
    camera.layers.set(0); camera.layers.enable(2); r.autoClear = ac;
  }
}
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
const normalPass = new RenderPass(scene, camera); composer.addPass(normalPass);
const wirePass = new WirePass(); composer.addPass(wirePass);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.4, 0.5, 0.9); composer.addPass(bloom);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: 0.3 }, flash: { value: 0 }, sat: { value: 1.1 }, dark: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig; uniform float flash; uniform float sat; uniform float dark; varying vec2 vUv;
    void main(){ vec4 c=texture2D(tDiffuse,vUv); float g=dot(c.rgb,vec3(.299,.587,.114)); c.rgb=mix(vec3(g),c.rgb,sat);
      vec2 d=vUv-.5; d.x*=.62; c.rgb*=mix(1.,smoothstep(.78,.25,length(d)),vig); c.rgb=mix(c.rgb,vec3(1.),flash); c.rgb*=1.-dark; gl_FragColor=c; }` });
composer.addPass(grade); composer.addPass(new OutputPass());
function setLook(wire) { wirePass.enabled = wire; normalPass.enabled = !wire; bloom.strength = wire ? 0.55 : 0.4; bloom.threshold = wire ? 0.35 : 0.9; }

// ---------- Materialien / Geometrie ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o })); return matCache.get(k); }
const edgeMat = new THREE.LineBasicMaterial({ color: "#d6e6ff" });
const edgeMatPeople = new THREE.LineBasicMaterial({ color: "#ffffff" });
function addEdges(mesh, mat = edgeMat) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 25), mat); l.layers.set(1); mesh.add(l); return l; }
function box(w, h, d, mat, r = 0, edges = false) { const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; if (edges) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), edges === "p" ? edgeMatPeople : edgeMat); l.layers.set(1); m.add(l); } return m; }
function cyl(rt, rb, h, mat, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function sph(r, mat, s = 20) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, s, s), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
function plane(w, d, mat, x, y, z) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); return p; }
const white = M("#ffffff");
const winGlass = new THREE.MeshStandardMaterial({ color: "#2b4d8c", roughness: 0.15, metalness: 0.3, emissive: "#0a1a40", emissiveIntensity: 0.4 });
const dummy = new THREE.Object3D();

// ---------- Gesichter & Figuren ----------
const faceCache = new Map();
function faceTex(expr, blink = false) {
  const key = expr + blink; if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(256, 256, (c) => {
    const ink = "#1d1a1a"; c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = "round"; const eyeY = 108, dx = 46, shock = expr === "shock" || expr === "pain";
    for (const s of [-1, 1]) { const x = 128 + s * dx;
      if (blink || expr === "pain") { c.lineWidth = 9; c.beginPath(); c.moveTo(x - 16, eyeY + 2 - (expr === "pain" ? s * -6 : 0)); c.lineTo(x + 16, eyeY + 6); c.stroke(); }
      else if (expr === "happy") { c.lineWidth = 11; c.beginPath(); c.arc(x, eyeY + 10, 17, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      else { c.beginPath(); c.ellipse(x, eyeY, shock ? 19 : 16, shock ? 27 : 21, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 5, eyeY - 8, 6, 0, 7); c.fill(); c.fillStyle = ink; } }
    c.lineWidth = 10; const brow = (a, b, d, e) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); };
    if (shock) { brow(64, 62, 102, 56); brow(154, 56, 192, 62); } else if (expr === "pain") { brow(64, 72, 102, 64); brow(154, 64, 192, 72); } else { brow(68, 74, 100, 70); brow(156, 70, 188, 74); }
    c.lineWidth = 9;
    if (expr === "happy") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.moveTo(88, 154); c.quadraticCurveTo(128, 224, 168, 154); c.closePath(); c.fill(); }
    else if (expr === "shock") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(128, 176, 17, 24, 0, 0, 7); c.fill(); }
    else if (expr === "pain") { c.beginPath(); c.moveTo(96, 178); for (let x = 96; x <= 160; x += 10) c.lineTo(x, 178 + (((x - 96) / 10) % 2 ? -7 : 7)); c.stroke(); }
    else { c.beginPath(); c.arc(128, 160, 24, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  });
  faceCache.set(key, t); return t;
}
const SKIN = ["#f5cfa6", "#e3ad7f", "#c98b5b", "#8f5b3b", "#f9dcc0"];
const actors = [];
function makeChar(o) {
  const skin = M(o.skin || SKIN[0]), shirt = M(o.shirt || "#3a7bd5", { roughness: 0.8 }), pants = M(o.pants || "#2b3b5c", { roughness: 0.85 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legs = [-0.52, 0.52].map((x) => { const p = new THREE.Group(); p.position.set(x, 2.2, 0); const l = box(0.98, 2.2, 1.0, pants, 0.12, "p"); l.position.y = -1.1; p.add(l); body.add(p); return p; });
  const torso = box(2.08, 2.25, 1.05, shirt, 0.16, "p"); torso.position.y = 3.32; body.add(torso);
  const arms = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 1.52, 4.3, 0); const a = box(0.92, 1.75, 0.94, shirt, 0.14, "p"); a.position.y = -0.82; p.add(a); const hd = box(0.84, 0.5, 0.86, skin, 0.14, "p"); hd.position.y = -1.9; p.add(hd); body.add(p); return p; });
  const head = new THREE.Group(); head.position.y = 4.5; body.add(head);
  head.add(at(box(1.55, 1.5, 1.5, skin, 0.3, "p"), 0, 0.8, 0));
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(o.face || "neutral"), transparent: true, roughness: 0.9, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), faceMat); face.position.set(0, 0.8, 0.765); head.add(face);
  const hairMat = M(o.hair || "#4a3020", { roughness: 0.9 });
  if (o.hairStyle === "spiky") { for (let i = 0; i < 6; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 6), hairMat); cn.position.set(-0.55 + (i % 3) * 0.55, 1.72, i < 3 ? 0.3 : -0.35); cn.rotation.z = ((i % 3) - 1) * 0.35; head.add(cn); } head.add(at(box(1.62, 0.3, 1.58, hairMat, 0.12), 0, 1.6, 0)); }
  else if (o.hairStyle === "bun") { head.add(at(box(1.64, 0.4, 1.6, hairMat, 0.16), 0, 1.6, -0.03)); head.add(at(sph(0.42, hairMat), 0, 1.95, -0.45)); }
  else { head.add(at(box(1.66, 0.42, 1.62, hairMat, 0.16), 0, 1.62, -0.02)); head.add(at(box(1.66, 0.9, 0.3, hairMat, 0.1), 0, 1.18, -0.72)); }
  if (o.hood) { body.add(at(box(1.7, 0.8, 0.5, shirt, 0.2), 0, 4.35, -0.62)); }
  root.scale.setScalar(o.scale || 1);
  const a = { root, body, legs, arms, head, face, faceMat, expr: o.face || "neutral", seed: o.seed || 1 };
  a.setFace = (e) => { a.expr = e; };
  a.applyFace = (t) => { const bl = (t + a.seed * 0.37) % 3.1 < 0.11 && a.expr === "neutral"; const tex = faceTex(a.expr, bl); if (faceMat.map !== tex) { faceMat.map = tex; faceMat.needsUpdate = true; } };
  a.pose = (p = {}) => { legs[0].rotation.x = p.lL || 0; legs[1].rotation.x = p.lR || 0; arms[0].rotation.set(p.aLx || 0, 0, p.aLz || 0); arms[1].rotation.set(p.aRx || 0, 0, p.aRz || 0); head.rotation.set(p.hx || 0, p.hy || 0, p.hz || 0); body.position.y = p.by || 0; body.rotation.set(p.bx || 0, 0, p.bz || 0); };
  a.walk = (ph, amt = 1, extra = {}) => { const s = Math.sin(ph) * 0.62 * amt; a.pose({ lL: s, lR: -s, aLx: -s * 0.9, aRx: s * 0.9, by: Math.abs(Math.cos(ph)) * 0.12 * amt, ...extra }); };
  a.idle = (t, extra = {}) => { const b = Math.sin(t * 2.2 + a.seed) * 0.04; a.pose({ aLz: 0.05, aRz: -0.05, hz: b * 0.6, hx: b * 0.5, ...extra }); };
  a.sit = (t, extra = {}) => { const b = Math.sin(t * 1.8 + a.seed) * 0.03; a.pose({ lL: -1.5, lR: -1.42, by: -2.05, hx: b, aLx: -0.4, aRx: -0.5, aLz: 0.2, aRz: -0.2, ...extra }); };
  a.ears = (t, k = 1) => { a.pose({ aLx: -0.2 * k, aRx: -0.2 * k, aLz: 2.75 * k, aRz: -2.75 * k, hx: 0.25 * k + Math.sin(t * 20) * 0.02 * k, by: a.root.userData.sitting ? -2.05 : 0, lL: a.root.userData.sitting ? -1.5 : 0, lR: a.root.userData.sitting ? -1.42 : 0 }); };
  a.place = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.y = ry; root.visible = true; };
  root.visible = false; scene.add(root); actors.push(a); return a;
}

// ---------- Welt ----------
const ground = plane(1600, 1600, M("#7fcf5a", { roughness: 1 }), 0, 0, 0);
const hillM = M("#5fb84a", { roughness: 1 });
for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 420 + hash(i, 7) * 80; const h = new THREE.Mesh(new THREE.SphereGeometry(90 + hash(i, 9) * 60, 20, 12), hillM); h.scale.set(1, 0.42 + hash(i, 3) * 0.25, 1); h.position.set(Math.cos(a) * r, -10, Math.sin(a) * r - 60); scene.add(h); }
plane(18, 340, M("#5b5f6b", { roughness: 0.9 }), 0, 0.02, -60);
for (const s of [-1, 1]) plane(5.5, 340, M("#d9d2c5", { roughness: 0.95 }), s * 11.75, 0.05, -60);
for (let z = 100; z > -225; z -= 9) plane(0.5, 4, M("#fff6d0"), 0, 0.04, z);
const PAL = ["#ff9fc2", "#7fe0d6", "#ffd65c", "#b9a2ff", "#9be38b", "#ff9b6b", "#8fc8ff", "#fff0b3", "#f7b2a0"];
const ROOF = ["#e2544f", "#3d5a99", "#7a3fa0", "#d97b29", "#2f8f6d"];
function prism(w, h, d, mat) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; addEdges(m); return m; }
const buildings = []; // { g, h, x, z, w } – für Zerfall
function house(x, z, face, w, h, d, seed) {
  const g = new THREE.Group(); const r = mulberry32(seed); const col = PAL[Math.floor(r() * PAL.length)];
  g.add(at(box(d, h, w, M(col), 0.3, true), 0, h / 2, 0)); g.add(at(box(d + 0.6, 0.6, w + 0.6, white), 0, h - 0.3, 0));
  const roof = prism(d + 1.4, 5 + r() * 3, w + 1, M(ROOF[Math.floor(r() * ROOF.length)])); roof.position.y = h; g.add(roof);
  const rows = Math.max(3, Math.floor((h - 3) / 4.2)), cols = Math.max(3, Math.floor(w / 4.2));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { if (i === 0 && j === Math.floor(cols / 2)) continue; const zz = -w / 2 + (j + 0.5) * (w / cols), yy = 3.6 + i * 4.2; g.add(at(box(0.3, 2.6, 2.1, white), d / 2 + 0.1, yy, zz)); g.add(at(box(0.3, 2.2, 1.7, winGlass), d / 2 + 0.2, yy, zz)); }
  g.add(at(box(0.3, 3.8, 2.4, M("#6b3f24")), d / 2 + 0.12, 1.9, 0));
  g.position.set(x, 0, z); g.rotation.y = face === 1 ? 0 : Math.PI; scene.add(g); buildings.push({ g, h: h + 6, x, z, w, d }); return g;
}
function tree(x, z, s = 1) { const g = new THREE.Group(); g.add(at(cyl(0.35, 0.5, 3.4, M("#7a5230")), 0, 1.7, 0)); const lm = M("#43b043", { roughness: 0.85 }); const a = sph(2.1, lm, 12); addEdges(a); g.add(at(a, 0, 4.6, 0)); g.add(at(sph(1.5, lm, 10), 1.2, 5.6, 0.3)); g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g); return g; }
const lamps = []; function lamp(x, z) { const g = new THREE.Group(); g.add(at(cyl(0.15, 0.2, 8, M("#2d2d38")), 0, 4, 0)); const b = sph(0.5, new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf6b", emissiveIntensity: 0 })); b.position.y = 8.2; g.add(b); lamps.push(b); g.position.set(x, 0, z); scene.add(g); }
let seed = 21;
for (let z = 75; z > -205; z -= 16) { house(21, z, -1, 15, 18 + hash(seed) * 10, 12, seed++); house(-21, z, 1, 15, 18 + hash(seed) * 10, 12, seed++); tree(10.5, z + 8, 0.85); tree(-10.5, z - 6, 0.85); lamp(-9.6, z + 2); lamp(9.6, z - 6); }
// Skyline
const towerTex = canvasTex(128, 256, (c) => { c.fillStyle = "#6f8fb8"; c.fillRect(0, 0, 128, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { c.fillStyle = hash(x + y * 7, 5) > 0.75 ? "#ffe9a8" : hash(x * 3 + y, 2) > 0.5 ? "#a9c6ea" : "#4d6d99"; c.fillRect(6 + x * 20, 6 + y * 16, 14, 10); } });
towerTex.wrapS = towerTex.wrapT = THREE.RepeatWrapping;
for (let i = 0; i < 34; i++) { const r = mulberry32(4000 + i); const ang = -Math.PI * 0.95 + r() * Math.PI * 1.9; const dist = 170 + r() * 120; const x = Math.sin(ang) * dist, z = -60 - Math.cos(ang) * dist; if (Math.abs(x) < 70 && z > -240) continue;
  const h = 70 + r() * 110, w = 18 + r() * 16; const tex = towerTex.clone(); tex.needsUpdate = true; tex.repeat.set(w / 14, h / 28);
  const t = box(w, h, w, new THREE.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.25 }), 0, true); t.position.set(x, h / 2, z); scene.add(t); buildings.push({ g: t, h, x, z, w, d: w, tower: true }); }
// Park (rechts hinter der Häuserreihe): Wiese, Wege, Teich, Picknick, Grill
const PARK = V(50, 0, -30);
plane(60, 90, M("#6fca4c", { roughness: 1 }), PARK.x, 0.03, PARK.z);
plane(4, 90, M("#e3d6b8", { roughness: 1 }), PARK.x - 12, 0.05, PARK.z); plane(60, 4, M("#e3d6b8", { roughness: 1 }), PARK.x, 0.05, PARK.z + 14);
const pond = new THREE.Group(); scene.add(pond); pond.position.set(PARK.x + 12, 0, PARK.z - 16);
const rim = new THREE.Mesh(new THREE.TorusGeometry(9, 0.6, 10, 48), M("#d7d1c4")); rim.rotation.x = Math.PI / 2; rim.position.y = 0.3; pond.add(rim); addEdges(rim);
const waterMat = new THREE.MeshStandardMaterial({ color: "#3fa9e8", roughness: 0.06, metalness: 0.1, emissive: "#0d4f80", emissiveIntensity: 0.35, transparent: true, opacity: 0.95 });
const water = new THREE.Mesh(new THREE.CircleGeometry(8.8, 48), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = 0.25; pond.add(water);
const waterGlow = new THREE.Mesh(new THREE.CircleGeometry(8.8, 48), new THREE.MeshBasicMaterial({ color: "#5ec8ff", transparent: true, opacity: 0.6 })); waterGlow.rotation.x = -Math.PI / 2; waterGlow.position.y = 0.27; waterGlow.layers.set(1); pond.add(waterGlow);
const crater = new THREE.Mesh(new THREE.CircleGeometry(8.8, 48), M("#5a4a3a", { roughness: 1 })); crater.rotation.x = -Math.PI / 2; crater.position.y = 0.22; crater.visible = false; pond.add(crater);
const fountain = cyl(0.8, 1.2, 1.6, M("#d7d1c4")); fountain.position.y = 0.8; pond.add(fountain);
const trees = []; for (const [dx, dz] of [[-24, -38], [-20, 20], [22, 30], [26, -40], [-26, 2], [4, 38], [26, 6]]) trees.push(tree(PARK.x + dx, PARK.z + dz, 1.2));
const blankets = [[PARK.x - 3, PARK.z + 4], [PARK.x + 6, PARK.z + 8], [PARK.x - 4, PARK.z - 6]];
const blanketTex = canvasTex(128, 128, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#e63946" : "#ffffff"; c.fillRect(x * 16, y * 16, 16, 16); } });
blankets.forEach(([x, z], i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshStandardMaterial({ map: blanketTex })); b.rotation.x = -Math.PI / 2; b.rotation.z = i * 0.4; b.position.set(x, 0.07, z); b.receiveShadow = true; scene.add(b); });
const basket = box(1.4, 1.0, 1.0, M("#a8743a"), 0.1, true); basket.position.set(PARK.x - 1.4, 0.5, PARK.z + 5.4); scene.add(basket);
// Grill mit Feuer
const grill = new THREE.Group(); grill.position.set(PARK.x + 2.4, 0, PARK.z - 1.5); scene.add(grill);
const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M("#1d1d1f", { metalness: 0.5, roughness: 0.4 })); bowl.position.y = 2.4; bowl.castShadow = true; grill.add(bowl); addEdges(bowl);
for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const l = cyl(0.06, 0.06, 2.4, M("#333")); l.position.set(Math.sin(a) * 0.7, 1.2, Math.cos(a) * 0.7); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); grill.add(l); }
const flameM = new THREE.MeshBasicMaterial({ color: "#ffb030", transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
const flames = []; for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.2, 8), flameM); f.position.set((hash(i) - 0.5) * 1.2, 2.9, (hash(i, 3) - 0.5) * 1.2); grill.add(f); flames.push(f); }
const flameLight = new THREE.PointLight("#ff9a3a", 0, 12, 1.5); flameLight.position.y = 3.5; grill.add(flameLight);
const smokeTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(200,200,200,0.8)"); g.addColorStop(1, "rgba(200,200,200,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const smokes = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); smokes.push(s); }
// Glasturm am Park
const glassTower = new THREE.Group(); glassTower.position.set(PARK.x + 34, 0, PARK.z - 4); scene.add(glassTower);
const gtGlass = new THREE.MeshPhysicalMaterial({ color: "#9fd4ff", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55, envMapIntensity: 1.4 });
const gtCore = box(12, 60, 12, M("#5a6f8c", { metalness: 0.4, roughness: 0.3 }), 0, true); gtCore.position.y = 30; glassTower.add(gtCore);
for (let i = 0; i < 14; i++) { const fl = box(14.4, 0.4, 14.4, M("#dfe6ee"), 0, true); fl.position.y = 2 + i * 4.3; glassTower.add(fl); }
const gtSkin = new THREE.Mesh(new THREE.BoxGeometry(14, 60, 14), gtGlass); gtSkin.position.y = 30; glassTower.add(gtSkin); addEdges(gtSkin);
buildings.push({ g: glassTower, h: 60, x: glassTower.position.x, z: glassTower.position.z, w: 14, d: 14, glass: true });
// Autos & Flugzeug
const cars = []; const CARC = ["#e63946", "#3a86ff", "#ffbe0b", "#06d6a0", "#ffffff", "#8338ec"];
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const cm = new THREE.MeshStandardMaterial({ color: CARC[i], metalness: 0.4, roughness: 0.3 }); g.add(at(box(3.4, 1.5, 6.6, cm, 0.4, true), 0, 1.25, 0)); g.add(at(box(3.0, 1.2, 3.6, new THREE.MeshStandardMaterial({ color: "#1d2a3a", roughness: 0.05, metalness: 0.6 }), 0.35, true), 0, 2.4, -0.3)); for (const [x, z] of [[-1.6, 2.1], [1.6, 2.1], [-1.6, -2.1], [1.6, -2.1]]) { const wl = cyl(0.62, 0.62, 0.5, M("#111"), 16); wl.rotation.z = Math.PI / 2; wl.position.set(x, 0.62, z); g.add(wl); } g.userData = { lane: i % 2 ? 4.3 : -4.3, dir: i % 2 ? -1 : 1, off: i * 55, sp: 11 + i }; scene.add(g); cars.push(g); }
function carDist(t, sp) { const stop = T.motor; if (t < stop) return t * sp; const d = Math.min(t - stop, 1.6); return stop * sp + sp * d - (sp / 3.2) * d * d; }
function updateCars(t) { cars.forEach((c) => { const u = c.userData; let z = (u.off + carDist(t, u.sp)) % 300; z = u.dir > 0 ? 90 - z : -210 + z; c.position.set(u.lane, 0, z); c.rotation.y = u.dir > 0 ? Math.PI : 0; }); }
const plane3 = new THREE.Group(); const pw = M("#f4f6f8", { metalness: 0.3, roughness: 0.3 });
const fus = cyl(1.4, 1.4, 22, pw, 20); fus.rotation.x = Math.PI / 2; plane3.add(fus); addEdges(fus);
const nose = sph(1.4, pw, 16); nose.scale.z = 1.8; nose.position.z = 11; plane3.add(nose);
const wing = box(30, 0.35, 4.5, pw, 0, true); wing.position.set(0, -0.4, 1); plane3.add(wing);
const tail = box(0.35, 5, 3.5, M("#e63946"), 0, true); tail.position.set(0, 2.8, -9.5); plane3.add(tail); plane3.add(at(box(10, 0.3, 2.6, pw, 0, true), 0, 0.6, -9.6));
const engGlow = []; for (const s of [-1, 1]) { const e = cyl(0.8, 0.8, 3, M("#9aa3ad")); e.rotation.x = Math.PI / 2; e.position.set(s * 6, -1.3, 2); plane3.add(e); const gl = new THREE.Mesh(new THREE.ConeGeometry(0.7, 3.5, 12), new THREE.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); gl.rotation.x = -Math.PI / 2; gl.position.set(s * 6, -1.3, -1.6); plane3.add(gl); engGlow.push(gl); }
scene.add(plane3);
function updatePlane(t) { const x = 180 - t * 9, dive = Math.max(0, t - T.motor); plane3.position.set(x, 95 - dive * dive * 0.9, -150); plane3.rotation.set(Math.min(0.5, dive * 0.12), -Math.PI / 2, 0); engGlow.forEach((g) => { g.visible = t < T.motor + 0.3; g.scale.setScalar(t < T.motor ? 1 : 1 - (t - T.motor) / 0.3); }); }
// Vögel
const birdM = M("#2b2b33", { side: THREE.DoubleSide });
const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.35, 1.2, 0, 0.05], 3)); wingGeo.computeVertexNormals();
const birds = []; for (let i = 0; i < 18; i++) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.8), birdM)); const wl = new THREE.Mesh(wingGeo, birdM), wr = new THREE.Mesh(wingGeo, birdM); wr.scale.x = -1; g.add(wl, wr); g.userData = { wl, wr }; g.scale.setScalar(1.3); scene.add(g); birds.push(g); }
function updateBirds(t) { birds.forEach((b, i) => { const r0 = mulberry32(6000 + i); const ox = (r0() - 0.5) * 14, oy = (r0() - 0.5) * 5, oz = (r0() - 0.5) * 14, ph = r0() * 6; const c = { x: 35 + Math.cos(t * 0.22) * 50, y: 32, z: -30 + Math.sin(t * 0.22) * 50 }; b.position.set(c.x + ox, c.y + oy + Math.sin(t * 2 + ph) * 0.4, c.z + oz); b.rotation.y = Math.atan2(-Math.sin(t * 0.22), Math.cos(t * 0.22)) + Math.PI; const fl = Math.sin(t * 13 + ph) * 0.7; b.userData.wl.rotation.z = fl; b.userData.wr.rotation.z = -fl; }); }
// Sterne (nur im Drahtgitter-Look)
const starGeo = new THREE.BufferGeometry(); const sp = []; for (let i = 0; i < 2500; i++) { const r = mulberry32(i + 99); const th = r() * Math.PI * 2, ph = Math.acos(r() * 0.9 + 0.05); sp.push(Math.sin(ph) * Math.cos(th) * 600, Math.cos(ph) * 600, Math.sin(ph) * Math.sin(th) * 600); }
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false })); stars.layers.set(1); scene.add(stars);
// Druckwelle
const ringM = new THREE.MeshBasicMaterial({ color: "#dfefff", transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 96), ringM); ring.rotation.x = Math.PI / 2; scene.add(ring);
const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), new THREE.MeshBasicMaterial({ color: "#bcd6ff", transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(bubble);
// UV-Sonne
const sunTex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "#ffffff"); g.addColorStop(0.18, "#f6ecff"); g.addColorStop(0.4, "rgba(200,140,255,0.6)"); g.addColorStop(1, "rgba(160,80,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
const uvSun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); uvSun.position.set(-180, 330, -380); uvSun.scale.setScalar(160); scene.add(uvSun);
const rayM = new THREE.MeshBasicMaterial({ color: "#d9b3ff", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const rays = new THREE.Group(); for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(6, 520), rayM); r.rotation.z = (i - 4) * 0.08; r.position.y = -240; rays.add(r); } rays.position.copy(uvSun.position); rays.lookAt(PARK); scene.add(rays);
// Trümmer, Splitter, Gasblasen, Körper-Energie
const DEB = 900; const debris = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#6f8fc0" }), DEB); debris.layers.set(1); debris.frustumCulled = false; scene.add(debris);
const SH = 260; const shards = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.4, 2.2), new THREE.MeshBasicMaterial({ color: "#7fb6e8", transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), SH); shards.layers.set(1); shards.frustumCulled = false; scene.add(shards);
const GB = 420; const gas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: "#5aa8d8", transparent: true, opacity: 0.6 }), GB); gas.layers.set(1); gas.frustumCulled = false; scene.add(gas);
const EN = 500; const energy = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: "#8fc4ff" }), EN); energy.layers.set(1); energy.frustumCulled = false; scene.add(energy);
function hideInst(m, n) { for (let i = 0; i < n; i++) { dummy.position.set(0, -500, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } m.instanceMatrix.needsUpdate = true; }
// Ruinen (nach der Rückkehr)
const rubble = new THREE.Group(); scene.add(rubble); rubble.visible = false;
const rubM = [M("#8a8076", { roughness: 1 }), M("#9b8f82", { roughness: 1 }), M("#6f665e", { roughness: 1 })];
buildings.filter((b) => !b.tower).forEach((b, k) => { for (let i = 0; i < 14; i++) { const r = mulberry32(k * 50 + i); const s = 1 + r() * 2.6; const m = box(s, s * 0.7, s, rubM[i % 3], 0.1); m.position.set(b.x + (r() - 0.5) * (b.d + 3), s * 0.3, b.z + (r() - 0.5) * (b.w + 3)); m.rotation.set(r(), r() * 3, r()); rubble.add(m); } });

// ---------- Besetzung ----------
const du = makeChar({ shirt: "#ff7a1a", pants: "#2f4d8a", hair: "#3a2414", hairStyle: "spiky", hood: true, skin: SKIN[1], seed: 1 });
const people = [];
const PP = [["#e63946", "#2b3b5c", "#6b4b33", "short", 0], ["#2a9d8f", "#3d3d3d", "#d9b26b", "bun", 4], ["#8338ec", "#2b3b5c", "#111", "short", 2], ["#ffbe0b", "#6b4f3a", "#a33", "bun", 1], ["#06d6a0", "#2f6f4f", "#2a1a10", "spiky", 3], ["#3a86ff", "#3d3d3d", "#6b4b33", "short", 0]];
PP.forEach(([s, p, h, hs, sk], i) => people.push(makeChar({ shirt: s, pants: p, hair: h, hairStyle: hs, skin: SKIN[sk], seed: i + 5, face: "happy" })));
const SPOTS = [[PARK.x - 4.2, PARK.z + 3.0, 0.6, 1], [PARK.x - 1.6, PARK.z + 5.8, 2.6, 1], [PARK.x + 5.0, PARK.z + 7.2, -0.4, 1], [PARK.x + 7.6, PARK.z + 9.0, 3.4, 1], [PARK.x - 4.0, PARK.z - 6.6, 1.4, 1], [PARK.x + 6.5, PARK.z - 6.0, -2.2, 0]];
const DU = V(PARK.x - 9, 0, PARK.z + 10);
function placePeople(t, mode = "idle") { people.forEach((p, i) => { const [x, z, ry, sitting] = SPOTS[i]; p.root.userData.sitting = !!sitting; p.place(x, 0, z, ry);
  if (mode === "ears") { p.setFace("pain"); p.ears(t + i, 1); }
  else if (mode === "shade") { p.setFace("shock"); if (sitting) p.sit(t, { aRx: -2.6, aRz: 0.4, hx: -0.2 }); else p.idle(t, { aRx: -2.6, aRz: 0.4, hx: -0.2 }); }
  else if (mode === "glow") { p.setFace("shock"); if (sitting) p.sit(t); else p.idle(t); }
  else { p.setFace(i % 2 ? "happy" : "neutral"); if (sitting) p.sit(t, { aRx: -0.9 + Math.sin(t * 2 + i) * 0.3 }); else p.idle(t, { aRx: -1.2 }); } }); }

// ---------- Effekte (zeitabhängig) ----------
function updateFire(t) { const k = t < T.feuer ? 1 : clamp(1 - (t - T.feuer) / 0.35); flames.forEach((f, i) => { f.visible = k > 0.02; f.scale.set(k * (0.8 + Math.sin(t * 17 + i) * 0.2), k * (0.9 + Math.sin(t * 23 + i * 2) * 0.3), k); f.position.y = 2.9 + Math.sin(t * 11 + i) * 0.08; }); flameLight.intensity = 30 * k;
  smokes.forEach((s, i) => { const tau = ((t - T.feuer) * 0.8 + i * 0.12); s.visible = t > T.feuer && tau < 2.4; if (!s.visible) return; s.position.set(grill.position.x + Math.sin(i) * 0.3, 3.2 + tau * 2.2, grill.position.z + Math.cos(i) * 0.3); s.scale.setScalar(0.8 + tau * 1.2); s.material.opacity = 0.6 * (1 - tau / 2.4); }); }
function updateDebris(t) {
  const t0 = T.zerfall; let n = 0;
  if (t >= t0 && t < T.wasser + 2) { buildings.forEach((b, k) => { if (b.glass) return; const r0 = mulberry32(700 + k); const start = t0 + r0() * 1.2; const tau = t - start; if (tau < 0) return;
      for (let i = 0; i < 18 && n < DEB; i++, n++) { const r = mulberry32(k * 100 + i); const y0 = b.h * (0.3 + r() * 0.7); const tt = Math.max(0, tau - r() * 1.5); const y = Math.max(0.3, y0 - 0.5 * 9.8 * tt * tt * 0.35);
        dummy.position.set(b.x + (r() - 0.5) * b.d * 1.2 + (r() - 0.5) * tt * 2, y, b.z + (r() - 0.5) * b.w * 1.2 + (r() - 0.5) * tt * 2); dummy.rotation.set(tt * 2 + i, tt + i, 0); dummy.scale.setScalar((0.2 + r() * 0.6) * clamp(1.6 - tt * 0.25)); dummy.updateMatrix(); debris.setMatrixAt(n, dummy.matrix); } }); }
  for (let i = n; i < DEB; i++) { dummy.position.set(0, -500, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); debris.setMatrixAt(i, dummy.matrix); } debris.instanceMatrix.needsUpdate = true;
  // Gebäude sacken zusammen
  buildings.forEach((b, k) => { if (b.glass) return; const r0 = mulberry32(700 + k); const tau = t - (t0 + r0() * 1.2); const k2 = tau > 0 ? clamp(1 - tau / 3.5, 0.06, 1) : 1; b.g.scale.y = t >= T.rueck ? 0.06 : k2; if (b.tower) b.g.position.y = (b.h / 2) * b.g.scale.y; });
  // Glasturm: Splitter
  const gt = T.glas; const tg = t - gt;
  for (let i = 0; i < SH; i++) { const r = mulberry32(3000 + i); if (tg < 0 || t > T.wasser + 2) { dummy.position.set(0, -500, 0); dummy.scale.setScalar(0.0001); } else { const side = Math.floor(r() * 4), a = side * Math.PI / 2; const nx = Math.cos(a), nz = Math.sin(a); const y0 = 4 + r() * 54, tt = Math.max(0, tg - r() * 0.4); dummy.position.set(glassTower.position.x + nx * (7.2 + tt * (3 + r() * 5)) + (side % 2 ? (r() - 0.5) * 14 : 0), Math.max(0.2, y0 - 4.9 * tt * tt), glassTower.position.z + nz * (7.2 + tt * (3 + r() * 5)) + (side % 2 ? 0 : (r() - 0.5) * 14)); dummy.rotation.set(tt * (3 + r() * 4), tt * 5 + i, r()); dummy.scale.setScalar(0.35 + r() * 0.5); } dummy.updateMatrix(); shards.setMatrixAt(i, dummy.matrix); } shards.instanceMatrix.needsUpdate = true;
  gtSkin.visible = t < gt + 0.1 || t >= T.rueck; glassTower.scale.y = t >= T.rueck ? 0.35 : t > gt + 0.8 ? clamp(1 - (t - gt - 0.8) / 3, 0.35, 1) : 1;
}
function updateGas(t) { const t0 = T.wasser + 0.8; const tt = t - t0;
  for (let i = 0; i < GB; i++) { const r = mulberry32(5000 + i); if (tt < 0 || t > T.koerper + 3) { dummy.position.set(0, -500, 0); dummy.scale.setScalar(0.0001); } else { const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 8.6; const start = r() * 3.5; const k = Math.max(0, tt - start); dummy.position.set(pond.position.x + Math.cos(a) * rad + Math.sin(k * 3 + i) * 0.3, 0.3 + k * (3 + r() * 4), pond.position.z + Math.sin(a) * rad); dummy.scale.setScalar(k > 0 ? 0.4 + r() * 0.7 : 0.0001); } dummy.updateMatrix(); gas.setMatrixAt(i, dummy.matrix); } gas.instanceMatrix.needsUpdate = true;
  const level = clamp(1 - Math.max(0, tt) / 4.5); waterGlow.material.opacity = 0.6 * level; water.scale.setScalar(Math.max(0.01, level)); waterGlow.scale.setScalar(Math.max(0.01, level)); }
function updateEnergy(t, on) { let n = 0; if (on) { const list = [du, ...people]; list.forEach((a, k) => { if (!a.root.visible) return; for (let i = 0; i < 70 && n < EN; i++, n++) { const r = mulberry32(k * 300 + i); const ang = r() * 6.28 + t * (0.5 + r()); const rad = 1.4 + r() * 1.2 + Math.sin(t * 3 + i) * 0.2; dummy.position.set(a.root.position.x + Math.cos(ang) * rad, (a.root.userData.sitting ? 0.5 : 0.8) + r() * 5.4, a.root.position.z + Math.sin(ang) * rad); dummy.scale.setScalar(0.3 + r() * 0.6); dummy.updateMatrix(); energy.setMatrixAt(n, dummy.matrix); } }); }
  for (let i = n; i < EN; i++) { dummy.position.set(0, -500, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); energy.setMatrixAt(i, dummy.matrix); } energy.instanceMatrix.needsUpdate = true; }
// POV-Hände
const povHands = new THREE.Group(); const orange = M("#ff7a1a", { roughness: 0.85 });
const povParts = []; for (const s of [-1, 1]) { const g = new THREE.Group(); const sl = box(0.92, 0.94, 2.6, orange, 0.14, "p"); const hd = box(0.84, 0.86, 0.6, M(SKIN[1]), 0.14, "p"); hd.position.z = -1.55; g.add(sl, hd); g.position.set(s * 0.75, -1.15, -2.2); g.rotation.set(0.55, s * 0.18, 0); povHands.add(g); povParts.push(g); }
povHands.scale.setScalar(0.62); scene.add(povHands);

// ---------- Kamera ----------
function camSpline(lt, d, pts, tgts, e = ease.sine, fov0 = 55, fov1 = fov0) { const u = e(clamp(lt / d)); const P = new THREE.CatmullRomCurve3(pts, false, "centripetal"); const Tt = tgts.length > 1 ? new THREE.CatmullRomCurve3(tgts, false, "centripetal") : null; camera.position.copy(P.getPoint(u)); camera.up.set(0, 1, 0); camera.lookAt(Tt ? Tt.getPoint(u) : tgts[0]); camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix(); }
const toW = (x, y, z) => V(x, y, z).applyQuaternion(camera.quaternion).add(camera.position);

// ---------- Shots ----------
const P = PARK, D = DU;
const SHOTS = [
  { s: 0, e: T.du, env: "day", f(lt, t, d) { // Hook: von oben über die Stadt in den Park
      sunFocus(P.x, P.z, 50); placePeople(t); du.place(D.x, 0, D.z, -2.4); du.idle(t);
      camSpline(lt, d, [V(-30, 140, 120), V(0, 110, 50), V(30, 60, 10)], [V(20, 20, -220), V(35, 0, -60), V(P.x, 0, P.z)], ease.sine, 60, 56); } },
  { s: T.du, e: T.event, env: "day", f(lt, t, d) { // „Du stehst mitten in der Stadt“ – über die Schulter
      sunFocus(P.x, P.z, 40); placePeople(t); du.place(D.x, 0, D.z, -2.4); du.idle(t, { hx: -0.05 });
      camSpline(lt, d, [V(30, 40, 10), V(D.x - 4, 9, D.z + 8), V(D.x - 2.2, 6.4, D.z + 4.2)], [V(P.x, 0, P.z), V(P.x, 2, P.z), V(P.x + 2, 3, P.z - 2)], ease.out, 56, 52); } },
  { s: T.event, e: T.druck2, env: "dumpf", f(lt, t, d) { // Druckabfall: Nah auf dich, Hände an die Ohren
      sunFocus(P.x, P.z, 30); placePeople(t, "ears"); du.place(D.x, 0, D.z, -2.4); du.setFace("pain"); du.ears(t, ease.out(clamp(lt / 0.5)));
      const k = lt / d; ring.visible = true; ring.position.set(D.x, 4, D.z); ring.scale.setScalar(2 + k * 60); ringM.opacity = 0.5 * (1 - k);
      camSpline(lt, d, [V(D.x - 3.9, 5.5, D.z - 4.3), V(D.x - 3.1, 5.4, D.z - 3.5)], [V(D.x, 5.0, D.z)], ease.sine, 48, 40); camera.position.add(shake(t, 0.06, 2)); } },
  { s: T.druck2, e: T.feuerShot, env: "dumpf", f(lt, t, d) { // Totale: alle halten sich die Ohren, Druckblase
      sunFocus(P.x, P.z, 40); placePeople(t, "ears"); du.place(D.x, 0, D.z, -2.4); du.setFace("pain"); du.ears(t);
      bubble.visible = true; bubble.position.set(P.x, 0, P.z); bubble.scale.setScalar(20 + lt * 18); bubble.material.opacity = 0.12 * (1 - lt / d);
      camSpline(lt, d, [V(P.x - 24, 16, P.z + 26), V(P.x - 20, 18, P.z + 22)], [V(P.x, 1, P.z)], ease.sine, 54, 52); } },
  { s: T.feuerShot, e: T.autoShot, env: "dumpf", f(lt, t, d) { // Grillfeuer erlischt
      sunFocus(P.x, P.z, 20); placePeople(t, "ears"); du.place(D.x, 0, D.z, -2.4); du.ears(t);
      camSpline(lt, d, [V(grill.position.x + 4.2, 4.4, grill.position.z + 3.0), V(grill.position.x + 3.4, 4.1, grill.position.z + 2.4)], [V(grill.position.x, 2.8, grill.position.z)], ease.sine, 46, 40); } },
  { s: T.autoShot, e: T.flugShot, env: "dumpf", f(lt, t, d) { // Motoren sterben: Autos rollen aus
      sunFocus(0, 0, 40); const roll = (v0, tt) => { const tm = Math.max(0, tt); const a = v0 / 1.6; return tm < 1.6 ? v0 * tm - 0.5 * a * tm * tm : v0 * 0.8; }; const tt = t - T.motor;
      cars[0].position.set(-4.3, 0, -2 + lt * 0 - roll(12, tt + 0.6) + 7); cars[0].rotation.y = Math.PI; cars[1].position.set(4.3, 0, -30 + roll(10, tt + 0.6)); cars[1].rotation.y = 0;
      camSpline(lt, d, [V(9.5, 3.0, 8), V(9.5, 3.4, 5)], [V(0, 1.5, -12), V(-1, 1.5, -16)], ease.sine, 54, 52); } },
  { s: T.flugShot, e: T.uv, env: "dumpf", f(lt, t, d) { // Flugzeug verliert Schub
      sunFocus(P.x, P.z, 40); camSpline(lt, d, [V(P.x, 3, P.z + 20), V(P.x + 2, 3.5, P.z + 18)], [V(plane3.position.x, plane3.position.y, plane3.position.z)], ease.sine, 42, 38); } },
  { s: T.uv, e: T.beton, env: "uv", f(lt, t, d) { // Ozon weg: grelle UV-Sonne, alle schirmen die Augen ab
      sunFocus(P.x, P.z, 40); placePeople(t, "shade"); du.place(D.x, 0, D.z, -2.4); du.setFace("shock"); du.idle(t, { aRx: -2.6, aRz: 0.4, hx: -0.25 }); uvSun.visible = true; rays.visible = true; uvSun.scale.setScalar(150 + Math.sin(t * 6) * 8 + lt * 10);
      camSpline(lt, d, [V(D.x + 4.5, 2.4, D.z + 6.5), V(D.x + 5.0, 2.2, D.z + 7.5)], [uvSun.position.clone().multiplyScalar(0.35).add(V(D.x * 0.65, 0, D.z * 0.65))], ease.sine, 64, 62); } },
  { s: T.beton, e: T.glasShot, env: "wire", wire: true, f(lt, t, d) { // Drahtgitter-Skyline: Beton & Glas
      placePeople(t, "glow"); du.place(D.x, 0, D.z, -2.4); du.setFace("shock"); du.idle(t);
      camSpline(lt, d, [V(P.x - 6, 8, P.z + 44), V(P.x - 14, 14, P.z + 38)], [V(P.x + 10, 9, P.z - 20), V(P.x + 14, 12, P.z - 22)], ease.sine, 62, 60); } },
  { s: T.glasShot, e: T.zerfallShot, env: "wire", wire: true, f(lt, t, d) { // Glasturm zerspringt
      placePeople(t, "glow"); camSpline(lt, d, [V(P.x + 8, 4, P.z + 22), V(P.x + 6, 6, P.z + 20)], [V(glassTower.position.x, 30, glassTower.position.z), V(glassTower.position.x, 22, glassTower.position.z)], ease.sine, 62, 60); } },
  { s: T.zerfallShot, e: T.wasser, env: "wire", wire: true, f(lt, t, d) { // Straße: Häuser zerfallen
      camSpline(lt, d, [V(0, 6, 30), V(0, 9, 14)], [V(0, 10, -40), V(0, 6, -50)], ease.sine, 60, 58); } },
  { s: T.wasser, e: T.koerper, env: "wire", wire: true, f(lt, t, d) { // Teich: Wasser wird zu Gas
      placePeople(t, "glow"); camSpline(lt, d, [V(pond.position.x - 14, 4, pond.position.z + 12), V(pond.position.x - 10, 6, pond.position.z + 9)], [V(pond.position.x, 1, pond.position.z), V(pond.position.x, 5, pond.position.z)], ease.sine, 56, 54); } },
  { s: T.koerper, e: T.koerper2, env: "wire", wire: true, f(lt, t, d) { // Über die Schulter: deine leuchtenden Hände
      du.place(D.x, 0, D.z, -2.4); du.setFace("shock"); du.pose({ aLx: -1.7, aRx: -1.75, aLz: 0.25, aRz: -0.25, hx: 0.35 });
      const fx = Math.sin(-2.4), fz = Math.cos(-2.4), rx = fz, rz = -fx;
      camSpline(lt, d, [V(D.x - fx * 2.6 + rx * 1.1, 6.6, D.z - fz * 2.6 + rz * 1.1), V(D.x - fx * 2.2 + rx * 0.9, 6.4, D.z - fz * 2.2 + rz * 0.9)], [V(D.x + fx * 2.4, 3.2, D.z + fz * 2.4)], ease.sine, 54, 48);
      du.root.updateMatrixWorld(true); const hp = [new THREE.Vector3(), new THREE.Vector3()]; du.arms[0].children[1].getWorldPosition(hp[0]); du.arms[1].children[1].getWorldPosition(hp[1]);
      let n = 0; for (let i = 0; i < 120; i++, n++) { const r = mulberry32(9000 + i); const h = hp[i % 2]; const ang = r() * 6.28 + t * (1 + r()); const rad = 0.3 + r() * 0.9; dummy.position.set(h.x + Math.cos(ang) * rad, h.y + (r() - 0.3) * 1.4, h.z + Math.sin(ang) * rad); dummy.scale.setScalar(0.25 + r() * 0.45); dummy.updateMatrix(); energy.setMatrixAt(n, dummy.matrix); }
      for (let i = n; i < EN; i++) { dummy.position.set(0, -500, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); energy.setMatrixAt(i, dummy.matrix); } energy.instanceMatrix.needsUpdate = true; return "pov"; } },
  { s: T.koerper2, e: T.rueck, env: "wire", wire: true, f(lt, t, d) { // Silhouetten mit Energiefeldern, Countdown läuft aus
      placePeople(t, "glow"); du.place(D.x, 0, D.z, -2.4); du.setFace("shock"); du.idle(t); updateEnergy(t, true);
      camSpline(lt, d, [V(P.x - 18, 8, P.z + 22), V(P.x - 12, 7, P.z + 16)], [V(P.x - 2, 2.5, P.z + 3)], ease.sine, 52, 46); return "energy"; } },
  { s: T.rueck, e: T.dunkel, env: "ruine", f(lt, t, d) { // Rückkehr: gezeichnete Welt, Drohne steigt
      sunFocus(P.x, P.z, 50); rubble.visible = true; crater.visible = true; water.visible = false; du.place(D.x, 0, D.z, -2.4); du.setFace("shock"); du.idle(t, { hx: 0.15 });
      people.forEach((p, i) => { const [x, z, ry, sitting] = SPOTS[i]; p.place(x, 0, z, ry); p.root.userData.sitting = !!sitting; p.setFace("shock"); if (sitting) p.sit(t); else p.idle(t); });
      const k = lt / d; ring.visible = lt < 1.2; ring.position.set(P.x, 3, P.z); ring.scale.setScalar(80 * (1 - clamp(lt / 1.2))); ringM.opacity = 0.6;
      camSpline(lt, d, [V(D.x - 3, 6, D.z + 6), V(D.x - 10, 20, D.z + 18), V(D.x - 20, 55, D.z + 40)], [V(D.x, 4, D.z), V(P.x, 0, P.z), V(P.x + 10, 0, P.z - 20)], ease.sine, 50, 58); camera.position.add(shake(t, Math.max(0, 0.3 - lt * 0.2), 9)); } },
  { s: T.dunkel, e: T.ende, env: "ruine", f(lt, t, d) { // Ausblenden in die Dunkelheit
      sunFocus(P.x, P.z, 50); rubble.visible = true; crater.visible = true; water.visible = false;
      camSpline(lt, d, [V(D.x - 20, 55, D.z + 40), V(D.x - 30, 120, D.z + 60)], [V(P.x + 10, 0, P.z - 20), V(P.x + 40, 60, P.z - 200)], ease.sine, 58, 60); grade.uniforms.dark.value = clamp(lt / 2.5) * 0.88; } },
];

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const shot = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1]; const lt = t - shot.s, d = shot.e - shot.s;
  for (const a of actors) { a.root.visible = false; a.pose({}); a.setFace("neutral"); }
  ring.visible = false; bubble.visible = false; uvSun.visible = false; rays.visible = false; povHands.visible = false; rubble.visible = false; crater.visible = false; water.visible = true;
  grade.uniforms.flash.value = 0; grade.uniforms.dark.value = 0; stars.visible = !!shot.wire;
  setEnv(shot.env); setLook(!!shot.wire); lamps.forEach((l) => (l.material.emissiveIntensity = shot.env === "ruine" ? 1.5 : 0));
  updateCars(t); updatePlane(t); updateBirds(t); birds.forEach((b) => (b.visible = t < T.event)); updateFire(t); updateDebris(t); updateGas(t); updateEnergy(t, false);
  const mode = shot.f(lt, t, d);
  if (mode !== "pov" && mode !== "energy") updateEnergy(t, false);
  for (const a of actors) if (a.root.visible) a.applyFace(t);
  composer.render();
}
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { hideInst(debris, DEB); hideInst(shards, SH); hideInst(gas, GB); hideInst(energy, EN); renderer.compile(scene, camera); ready = true; renderAt(pending); })();
