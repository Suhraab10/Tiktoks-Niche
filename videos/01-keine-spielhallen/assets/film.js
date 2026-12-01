// "In dieser Stadt wurden Spielhallen nie erfunden" – 3D-Film (Three.js), deterministisch aus der Timeline-Zeit.
import * as THREE from "./lib/three.module.min.js";
import { RoundedBoxGeometry } from "./lib/addons/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/addons/EffectComposer.js";
import { RenderPass } from "./lib/addons/RenderPass.js";
import { UnrealBloomPass } from "./lib/addons/UnrealBloomPass.js";
import { ShaderPass } from "./lib/addons/ShaderPass.js";
import { OutputPass } from "./lib/addons/OutputPass.js";

const W = 1080, H = 1920, DURATION = 46;
const canvas = document.getElementById("film-canvas");

// ---------- Hilfen ----------
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (i, s = 1) => mulberry32(i * 9301 + s * 49297)();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = { io: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2), out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u, lin: (u) => u, back: (u) => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); } };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const vl = (a, b, u) => a.clone().lerp(b, u);
function shake(t, amp, seed = 1) { return V(Math.sin(t * 7.1 + seed) * 0.6 + Math.sin(t * 13.3 + seed * 2) * 0.4, Math.sin(t * 8.7 + seed * 3) * 0.6 + Math.sin(t * 15.1 + seed) * 0.4, 0).multiplyScalar(amp); }

const FONT = "Lilita One";
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const ctx = c.getContext("2d"); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 900);

// Himmel
const skyU = { top: { value: new THREE.Color("#3d8ef0") }, hor: { value: new THREE.Color("#cfeaff") } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h=clamp(p.y*1.6,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.7)),1.); }",
}));
scene.add(sky);
scene.fog = new THREE.FogExp2("#d6ecff", 0.0042);
const hemi = new THREE.HemisphereLight("#cfe8ff", "#86a565", 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff1d6", 2.7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
scene.add(sun, sun.target);
function sunFocus(x, z, r = 40) { sun.target.position.set(x, 0, z); sun.position.set(x - 45, 85, z + 35); const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }

const ENV = {
  day: { top: "#3d8ef0", hor: "#cfeaff", fog: "#d6ecff", fd: 0.0042, hs: "#cfe8ff", hg: "#86a565", hi: 1.15, sc: "#fff1d6", si: 2.7, exp: 1.05 },
  dawn: { top: "#2b3d7a", hor: "#ff9f7e", fog: "#e9a48c", fd: 0.0065, hs: "#ffbfa3", hg: "#3c3552", hi: 0.75, sc: "#ff9455", si: 1.7, exp: 1.0 },
};
let curEnv = null;
function setEnv(k) {
  if (curEnv === k) return; curEnv = k; const e = ENV[k];
  skyU.top.value.set(e.top); skyU.hor.value.set(e.hor); scene.fog.color.set(e.fog); scene.fog.density = e.fd;
  hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; sun.color.set(e.sc); sun.intensity = e.si;
  renderer.toneMappingExposure = e.exp; lamps.forEach((l) => (l.material.emissiveIntensity = k === "dawn" ? 2.2 : 0.0));
}

// Post: Bloom + Sepia/Vignette
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.5, 0.88); composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, sepia: { value: 0 }, vig: { value: 0.35 }, flash: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sepia; uniform float vig; uniform float flash; varying vec2 vUv;
    void main(){ vec4 c=texture2D(tDiffuse,vUv); float g=dot(c.rgb,vec3(.299,.587,.114));
      vec3 s=vec3(g*1.07+.06,g*.9+.03,g*.68); c.rgb=mix(c.rgb,s,sepia);
      vec2 d=vUv-.5; d.x*=.62; float v=smoothstep(.75,.25,length(d)); c.rgb*=mix(1.,v,vig+sepia*.35);
      c.rgb=mix(c.rgb,vec3(1.),flash); gl_FragColor=c; }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

// ---------- Materialien ----------
const matCache = new Map();
function M(color, o = {}) { const k = color + JSON.stringify(o); if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o })); return matCache.get(k); }
const GOLD = new THREE.MeshStandardMaterial({ color: "#f2b81e", metalness: 0.85, roughness: 0.28, emissive: "#6b4500", emissiveIntensity: 0.35 });
function box(w, h, d, mat, r = 0) { const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function cyl(rt, rb, h, mat, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function sph(r, mat, s = 20) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, s, s), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function at(o, x, y, z) { o.position.set(x, y, z); return o; }

// ---------- Gesichter ----------
const faceCache = new Map();
function faceTex(expr) {
  if (faceCache.has(expr)) return faceCache.get(expr);
  const t = canvasTex(256, 256, (c) => {
    const ink = "#1d1a1a"; c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = "round"; c.lineJoin = "round";
    const eyeY = 108, dx = 46;
    const shock = expr === "shock" || expr === "tempted";
    // Augen
    for (const s of [-1, 1]) {
      const x = 128 + s * dx;
      if (expr === "grin" || expr === "happy") { c.lineWidth = 11; c.beginPath(); c.arc(x, eyeY + 10, 17, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      else {
        const ry = shock ? 27 : 21; c.beginPath(); c.ellipse(x, eyeY, shock ? 19 : 16, ry, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 5, eyeY - 9, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = ink;
      }
    }
    // Brauen
    c.lineWidth = 10;
    const brow = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    if (shock) { brow(64, 62, 102, 56); brow(154, 56, 192, 62); }
    else if (expr === "sad") { brow(66, 76, 100, 68); brow(156, 68, 190, 76); }
    else if (expr === "smug") { brow(66, 76, 102, 74); brow(154, 62, 190, 70); }
    else if (expr === "angry") { brow(66, 68, 104, 80); brow(152, 80, 190, 68); }
    else { brow(68, 74, 100, 70); brow(156, 70, 188, 74); }
    // Mund
    c.lineWidth = 9;
    if (expr === "neutral") { c.beginPath(); c.arc(128, 160, 24, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
    else if (expr === "happy") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.moveTo(88, 158); c.quadraticCurveTo(128, 224, 168, 158); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#ff7d8c"; c.beginPath(); c.ellipse(128, 190, 18, 9, 0, 0, Math.PI * 2); c.fill(); }
    else if (expr === "grin") { c.fillStyle = "#fff"; rr(c, 76, 150, 104, 44, 20); c.fill(); c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(80, 172); c.lineTo(176, 172); c.stroke(); }
    else if (expr === "shock") { c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(128, 176, 17, 24, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.stroke(); }
    else if (expr === "tempted") { c.lineWidth = 8; c.beginPath(); c.moveTo(96, 170); c.bezierCurveTo(112, 160, 124, 182, 140, 168); c.bezierCurveTo(150, 160, 158, 166, 164, 172); c.stroke(); }
    else if (expr === "sad") { c.beginPath(); c.arc(128, 194, 26, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (expr === "smug") { c.beginPath(); c.moveTo(96, 166); c.quadraticCurveTo(140, 186, 168, 154); c.stroke(); }
    else if (expr === "angry") { c.beginPath(); c.moveTo(100, 176); c.lineTo(156, 176); c.stroke(); }
  });
  faceCache.set(expr, t); return t;
}

// ---------- Figuren ----------
const SKIN = ["#f5cfa6", "#e3ad7f", "#c98b5b", "#8f5b3b", "#f9dcc0"];
const actors = [];
function makeChar(o) {
  const skin = M(o.skin || SKIN[0]);
  const shirt = o.shirtMat || M(o.shirt || "#3a7bd5", { roughness: 0.8 });
  const pants = o.pantsMat || M(o.pants || "#2b3b5c", { roughness: 0.85 });
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const legs = [-0.52, 0.52].map((x) => { const p = new THREE.Group(); p.position.set(x, 2.2, 0); const l = box(0.98, 2.2, 1.0, pants, 0.12); l.position.y = -1.1; p.add(l); const sh = box(1.02, 0.32, 1.12, M(o.shoes || "#2a2a2a"), 0.1); sh.position.set(0, -2.08, 0.06); p.add(sh); body.add(p); return p; });
  const torso = box(2.08, 2.25, 1.05, shirt, 0.16); torso.position.y = 3.32; body.add(torso);
  const arms = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 1.52, 4.3, 0); const a = box(0.92, 1.75, 0.94, shirt, 0.14); a.position.y = -0.82; p.add(a); const hd = box(0.84, 0.5, 0.86, skin, 0.14); hd.position.y = -1.9; p.add(hd); body.add(p); return p; });
  const head = new THREE.Group(); head.position.y = 4.5; body.add(head);
  const hm = box(1.55, 1.5, 1.5, skin, 0.3); hm.position.y = 0.8; head.add(hm);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex(o.face || "neutral"), transparent: true, roughness: 0.9, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), faceMat); face.position.set(0, 0.8, 0.765); head.add(face);
  const hairMat = M(o.hair || "#4a3020", { roughness: 0.9 });
  const hs = o.hairStyle || "short";
  if (hs === "short") { const h1 = box(1.66, 0.42, 1.62, hairMat, 0.16); h1.position.set(0, 1.62, -0.02); head.add(h1); const h2 = box(1.66, 0.9, 0.3, hairMat, 0.1); h2.position.set(0, 1.18, -0.72); head.add(h2); }
  if (hs === "spiky") { for (let i = 0; i < 6; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 6), hairMat); cn.position.set(-0.55 + (i % 3) * 0.55, 1.72, (i < 3 ? 0.3 : -0.35)); cn.rotation.z = (i % 3 - 1) * 0.35; cn.castShadow = true; head.add(cn); } const b = box(1.62, 0.3, 1.58, hairMat, 0.12); b.position.y = 1.6; head.add(b); }
  if (hs === "bun") { const b = box(1.64, 0.4, 1.6, hairMat, 0.16); b.position.set(0, 1.6, -0.03); head.add(b); head.add(at(sph(0.42, hairMat), 0, 1.95, -0.45)); }
  if (hs === "beanie") { const b = box(1.72, 0.75, 1.7, M(o.beanie || "#2f5d3a"), 0.28); b.position.set(0, 1.62, 0); head.add(b); head.add(at(box(1.78, 0.25, 1.76, M(o.beanie || "#2f5d3a"), 0.1), 0, 1.3, 0)); }
  if (hs === "bald") { const s1 = box(0.18, 0.55, 1.0, hairMat, 0.06); s1.position.set(-0.8, 1.05, -0.15); head.add(s1); const s2 = s1.clone(); s2.position.x = 0.8; head.add(s2); }
  if (o.mustache) { const m = box(0.7, 0.16, 0.12, hairMat, 0.06); m.position.set(0, 0.48, 0.8); head.add(m); }
  if (o.beard) { const bm = M(o.beard, { roughness: 1 }); const b = box(1.5, 0.62, 0.34, bm, 0.14); b.position.set(0, 0.1, 0.66); head.add(b); const b2 = box(1.56, 0.8, 0.5, bm, 0.14); b2.position.set(0, 0.15, 0.4); head.add(b2); }
  if (o.glasses) { const gm = M("#222"); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20), gm); r.position.set(s * 0.255, 0.92, 0.8); head.add(r); } }
  if (o.sunglasses) { const gm = new THREE.MeshStandardMaterial({ color: "#0b0b12", metalness: 0.6, roughness: 0.15 }); const g = box(1.4, 0.34, 0.12, gm, 0.08); g.position.set(0, 0.93, 0.82); head.add(g); }
  if (o.tophat) { const hm2 = M("#141414"); head.add(at(cyl(0.95, 0.95, 0.12, hm2), 0, 1.6, 0)); head.add(at(cyl(0.62, 0.62, 1.25, hm2), 0, 2.25, 0)); head.add(at(cyl(0.64, 0.64, 0.22, GOLD), 0, 1.78, 0)); }
  if (o.headMirror) { const d = cyl(0.3, 0.3, 0.06, new THREE.MeshStandardMaterial({ color: "#dfe8f2", metalness: 0.2, roughness: 0.2, emissive: "#8899aa", emissiveIntensity: 0.3 })); d.rotation.x = Math.PI / 2; d.position.set(0.25, 1.48, 0.8); head.add(d); }
  if (o.chain) { const ch = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 30, Math.PI), GOLD); ch.rotation.z = Math.PI; ch.position.set(0, 4.25, 0.56); body.add(ch); }
  if (o.tie) { const t = box(0.3, 1.4, 0.08, M(o.tie)); t.position.set(0, 3.55, 0.56); body.add(t); }
  if (o.hood) { const hd = box(1.7, 0.8, 0.5, shirt, 0.2); hd.position.set(0, 4.35, -0.62); body.add(hd); const st = M("#fff"); for (const s of [-0.35, 0.35]) body.add(at(cyl(0.05, 0.05, 0.8, st, 6), s, 3.85, 0.56)); }
  if (o.coat) { const cm = M(o.coat); const c1 = box(2.18, 2.6, 1.12, cm, 0.14); c1.position.y = 3.1; body.add(c1); torso.visible = false; arms.forEach((a) => a.children[0].material = cm); }
  root.scale.setScalar(o.scale || 1);
  const a = { root, body, legs, arms, head, face, faceMat, expr: o.face || "neutral" };
  a.setFace = (e) => { if (a.expr !== e) { a.expr = e; faceMat.map = faceTex(e); faceMat.needsUpdate = true; } };
  a.pose = (p = {}) => { // alle Winkel in Radiant
    legs[0].rotation.x = p.lL || 0; legs[1].rotation.x = p.lR || 0;
    arms[0].rotation.set(p.aLx || 0, 0, p.aLz || 0); arms[1].rotation.set(p.aRx || 0, 0, p.aRz || 0);
    head.rotation.set(p.hx || 0, p.hy || 0, p.hz || 0); body.position.y = p.by || 0; body.rotation.set(p.bx || 0, 0, p.bz || 0);
  };
  a.walk = (ph, amt = 1, extra = {}) => { const s = Math.sin(ph) * 0.62 * amt; a.pose({ lL: s, lR: -s, aLx: -s * 0.9, aRx: s * 0.9, by: Math.abs(Math.cos(ph)) * 0.12 * amt, ...extra }); };
  a.idle = (t, extra = {}) => { const b = Math.sin(t * 2.2 + (o.seed || 0)) * 0.04; a.pose({ aLz: 0.05, aRz: -0.05, hz: b * 0.6, hx: b * 0.5, ...extra }); };
  a.place = (x, y, z, ry = 0) => { root.position.set(x, y, z); root.rotation.y = ry; root.visible = true; };
  root.visible = false; scene.add(root); actors.push(a); return a;
}

// ---------- Welt ----------
const lamps = [];
const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), M("#7fcf5a", { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
function plane(w, d, mat, x, y, z) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); return p; }
// Straße
plane(14, 200, M("#5b5f6b", { roughness: 0.9 }), 0, 0.02, -40);
for (const s of [-1, 1]) plane(4.2, 200, M("#d9d2c5", { roughness: 0.95 }), s * 9.1, 0.05, -40);
for (let z = 55; z > -140; z -= 8) plane(0.45, 3.6, M("#fff6d0"), 0, 0.04, z);
// Häuser
const PAL = ["#ff9fc2", "#7fe0d6", "#ffd65c", "#b9a2ff", "#9be38b", "#ff9b6b", "#8fc8ff", "#fff0b3"];
const ROOF = ["#e2544f", "#3d5a99", "#7a3fa0", "#d97b29", "#2f8f6d"];
const winGlass = new THREE.MeshStandardMaterial({ color: "#2b4d8c", roughness: 0.15, metalness: 0.3, emissive: "#0a1a40", emissiveIntensity: 0.4 });
const white = M("#ffffff");
function prism(w, h, d, mat) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function house(x, z, face, w, h, d, seed) {
  // face: +1 Fassade zeigt nach +x, -1 nach -x, "z+" nach +z
  const g = new THREE.Group(); const r = mulberry32(seed);
  const col = PAL[Math.floor(r() * PAL.length)];
  g.add(at(box(d, h, w, M(col), 0.25), 0, h / 2, 0));
  const roof = prism(d + 1.2, 4.5 + r() * 2, w + 0.8, M(ROOF[Math.floor(r() * ROOF.length)])); roof.position.y = h; g.add(roof);
  const rows = Math.max(2, Math.floor((h - 3) / 3.6)), cols = Math.max(2, Math.floor(w / 4));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    if (i === 0 && j === Math.floor(cols / 2)) continue;
    const zz = -w / 2 + (j + 0.5) * (w / cols), yy = 3.2 + i * 3.6;
    g.add(at(box(0.3, 2.3, 1.9, white), d / 2 + 0.1, yy, zz)); g.add(at(box(0.3, 1.9, 1.5, winGlass), d / 2 + 0.2, yy, zz));
  }
  g.add(at(box(0.3, 3.4, 2.2, M("#6b3f24")), d / 2 + 0.12, 1.7, 0));
  g.position.set(x, 0, z); g.rotation.y = face === 1 ? 0 : face === -1 ? Math.PI : face === "z+" ? -Math.PI / 2 : Math.PI / 2;
  scene.add(g); return g;
}
function tree(x, z, s = 1) { const g = new THREE.Group(); g.add(at(cyl(0.35, 0.5, 3.4, M("#7a5230")), 0, 1.7, 0)); const lm = M("#43b043", { roughness: 0.85 }); g.add(at(sph(2.1, lm, 14), 0, 4.6, 0)); g.add(at(sph(1.5, lm, 12), 1.2, 5.6, 0.3)); g.add(at(sph(1.4, lm, 12), -1.1, 5.4, -0.4)); g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g); }
function lamp(x, z) { const g = new THREE.Group(); g.add(at(cyl(0.15, 0.2, 7, M("#2d2d38")), 0, 3.5, 0)); const b = sph(0.5, new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffcf6b", emissiveIntensity: 0 })); b.position.y = 7.2; g.add(b); lamps.push(b); g.position.set(x, 0, z); scene.add(g); }
let seed = 11;
for (let z = 40; z > -125; z -= 15) {
  if (Math.abs(z + 30) > 9) house(17, z, -1, 13, 11 + hash(seed) * 6, 11, seed++); else seed++;
  if (Math.abs(z + 2) > 8) house(-17, z, 1, 13, 11 + hash(seed) * 6, 11, seed++); else seed++;
  tree(8.5, z + 7, 0.75); tree(-8.5, z - 5, 0.75); lamp(-7.6, z + 2); lamp(7.6, z - 6);
}
// Bäckerei (ehemals Spielhalle) – Fassade bei x=11 zeigt nach -x
const bakery = new THREE.Group(); scene.add(bakery);
bakery.add(at(box(12, 13, 16, M("#ffe8c2"), 0.3), 17, 6.5, -30));
bakery.add(at(prism(13, 5, 17, M("#c0563f")), 17, 13, -30)); bakery.children[1].rotation.y = 0;
for (const zz of [-35, -25]) { bakery.add(at(box(0.3, 3.6, 4.2, white), 10.95, 3.2, zz)); bakery.add(at(box(0.3, 3.2, 3.8, winGlass), 10.85, 3.2, zz)); }
bakery.add(at(box(0.3, 3.8, 2.6, M("#7b4a2a")), 10.95, 1.9, -30));
const awning = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 15), new THREE.MeshStandardMaterial({ map: canvasTex(64, 512, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#fff" : "#e8454f"; c.fillRect(0, i * 32, 64, 32); } }) }));
awning.position.set(10, 5.6, -30); awning.rotation.z = -0.35; awning.castShadow = true; bakery.add(awning);
const signSpiel = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = "#1a0b2e"; rr(c, 0, 0, w, h, 40); c.fill(); c.strokeStyle = "#ff2bd6"; c.lineWidth = 14; rr(c, 14, 14, w - 28, h - 28, 32); c.stroke(); c.font = `150px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#ff2bd6"; c.shadowBlur = 30; c.fillStyle = "#ffe14a"; c.fillText("SPIELHALLE", w / 2, h / 2 + 8); });
const signBack = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = "#fff6e3"; rr(c, 0, 0, w, h, 40); c.fill(); c.strokeStyle = "#8a4b22"; c.lineWidth = 14; rr(c, 14, 14, w - 28, h - 28, 32); c.stroke(); c.font = `150px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#8a4b22"; c.fillText("BÄCKEREI", w / 2, h / 2 + 8); });
const signMat = new THREE.MeshStandardMaterial({ map: signSpiel, emissive: "#ffffff", emissiveMap: signSpiel, emissiveIntensity: 1.2, roughness: 0.6 });
const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.75), signMat); sign.position.set(10.75, 8.6, -30); sign.rotation.y = -Math.PI / 2; bakery.add(sign);
// Zahnarzt – Fassade bei x=-11 nach +x
house(-17, -2, 1, 13, 12, 11, 777);
const signZahn = canvasTex(1024, 320, (c, w, h) => { c.fillStyle = "#ffffff"; rr(c, 0, 0, w, h, 40); c.fill(); c.strokeStyle = "#2a9df4"; c.lineWidth = 16; rr(c, 14, 14, w - 28, h - 28, 30); c.stroke(); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#2a9df4"; c.font = `140px "${FONT}"`; c.fillText("ZAHNARZT", w / 2, 120); c.fillStyle = "#334"; c.font = `84px "${FONT}"`; c.fillText("Dr. Ralf", w / 2, 235); });
const zSign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.0), new THREE.MeshStandardMaterial({ map: signZahn, roughness: 0.5 })); zSign.position.set(-11.25, 5.3, -2); zSign.rotation.y = Math.PI / 2; scene.add(zSign);
// Garten mit Pool
const yardX = -70, yardZ = 40;
plane(46, 40, M("#6cc84a", { roughness: 1 }), yardX, 0.03, yardZ);
house(yardX, 20, "z+", 22, 12, 10, 4242);
const rimM = M("#f4f4f4", { roughness: 0.5 });
for (const [w, d, x, z] of [[16, 1, 0, -5.5], [16, 1, 0, 5.5], [1, 12, -8, 0], [1, 12, 8, 0]]) scene.add(at(box(w, 0.5, d, rimM), yardX + x, 0.25, yardZ + z));
const water = new THREE.Mesh(new THREE.PlaneGeometry(15, 10), new THREE.MeshStandardMaterial({ color: "#2fc4ff", roughness: 0.08, metalness: 0.1, emissive: "#0b6aa0", emissiveIntensity: 0.35 }));
water.rotation.x = -Math.PI / 2; water.position.set(yardX, 0.18, yardZ); scene.add(water);
for (let i = 0; i < 9; i++) scene.add(at(box(0.3, 2.2, 4, M("#fff8ea")), yardX + 22, 1.1, yardZ - 16 + i * 4));
tree(yardX - 15, yardZ + 8, 1.1); tree(yardX + 15, yardZ + 12, 1.0);
const flamingo = new THREE.Group(); const pink = M("#ff6fae", { roughness: 0.4 });
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.75, 14, 28), pink); ring.rotation.x = Math.PI / 2; flamingo.add(ring);
flamingo.add(at(cyl(0.35, 0.4, 3.2, pink), 0, 1.4, -2.0)); flamingo.add(at(sph(0.6, pink), 0, 3.1, -1.75)); const beak = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.8, 8), M("#222")); beak.rotation.x = Math.PI / 2; beak.position.set(0, 3.0, -1.1); flamingo.add(beak);
scene.add(flamingo);

// Bahnhof
const stone = M("#e9dcc5", { roughness: 0.9 }), dark = M("#3b3f4a", { roughness: 0.8 });
plane(40, 70, M("#c9c3b8", { roughness: 0.95 }), 34, 0.04, -30); // Bahnhofsvorplatz
scene.add(at(box(16, 16, 46, stone, 0.3), 58, 8, -30));
scene.add(at(box(14, 6, 18, M("#d8c6a8"), 0.3), 58, 19, -30));
const hbf = canvasTex(1536, 256, (c, w, h) => { c.fillStyle = "#1f3b73"; rr(c, 0, 0, w, h, 30); c.fill(); c.font = `170px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffffff"; c.fillText("HAUPTBAHNHOF", w / 2, h / 2 + 10); });
const hbfSign = new THREE.Mesh(new THREE.PlaneGeometry(17, 2.8), new THREE.MeshStandardMaterial({ map: hbf, roughness: 0.6 })); hbfSign.position.set(49.85, 12.6, -30); hbfSign.rotation.y = -Math.PI / 2; scene.add(hbfSign);
const banner = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffe27a"); g.addColorStop(1, "#d99a00"); c.fillStyle = g; rr(c, 0, 0, w, h, 26); c.fill(); c.font = `112px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#3a2400"; c.fillText("INHABER: GÜNTHER", w / 2, h / 2 + 8); });
const bannerM = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshStandardMaterial({ map: banner, roughness: 0.35, metalness: 0.3, emissive: "#ffffff", emissiveMap: banner, emissiveIntensity: 0.25 })); bannerM.position.set(49.8, 9.0, -30); bannerM.rotation.y = -Math.PI / 2; scene.add(bannerM);
for (let i = 0; i < 5; i++) { const zz = -45 + i * 7.5; scene.add(at(box(0.4, 5.5, 3.4, i === 2 ? M("#7b4a2a") : winGlass), 49.9, 2.75, zz)); scene.add(at(box(0.5, 0.6, 4.2, white), 49.9, 5.8, zz)); }
// Uhr am Turm
const clockTex = canvasTex(256, 256, (c) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = "#222"; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = 8; c.beginPath(); c.moveTo(128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95); c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.stroke(); } c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.beginPath(); c.moveTo(128, 128); c.lineTo(190, 128); c.stroke(); });
const clk = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ map: clockTex })); clk.position.set(50.9, 19, -30); clk.rotation.y = -Math.PI / 2; scene.add(clk);
for (const zz of [-62, -40, -20, 2]) tree(38, zz, 0.9);
// Bahnsteige hinter dem Gebäude
plane(9, 90, M("#bdb7ad", { roughness: 0.95 }), 70, 0.05, -30); // Halle/Vorbereich hinten (Boden)
const rail = M("#8a8f99", { metalness: 0.7, roughness: 0.35 });
for (const tx of [78, 94]) { plane(5.5, 140, M("#7a6a5a", { roughness: 1 }), tx, 0.03, -30); for (const s of [-1.05, 1.05]) scene.add(at(box(0.25, 0.3, 140, rail), tx + s, 0.2, -30)); for (let z = -100; z < 40; z += 2.4) scene.add(at(box(3.2, 0.14, 0.6, M("#5a4334")), tx, 0.08, z)); }
scene.add(at(box(8, 1.2, 80, M("#cfc8bb", { roughness: 0.9 }), 0.1), 86, 0.6, -30));
scene.add(at(box(0.3, 0.05, 80, M("#ffffff")), 82.2, 1.22, -30)); scene.add(at(box(0.3, 0.05, 80, M("#ffffff")), 89.8, 1.22, -30));
scene.add(at(box(12, 0.5, 52, M("#e35d3a", { roughness: 0.6 }), 0.1), 86, 10.2, -22));
for (let z = -44; z <= 2; z += 9.2) scene.add(at(cyl(0.3, 0.3, 9, M("#2f3a4a")), 89.4, 5.6, z));
const gleisTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = "#16357a"; rr(c, 0, 0, w, h, 24); c.fill(); c.fillStyle = "#fff"; c.font = `92px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Gleis", w / 2, 82); c.font = `120px "${FONT}"`; c.fillText("3", w / 2, 180); });
const gleis = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.5), new THREE.MeshStandardMaterial({ map: gleisTex, side: THREE.DoubleSide })); gleis.position.set(82.6, 8.4, -44); gleis.rotation.y = -Math.PI / 2; scene.add(gleis);
const gleis2 = gleis.clone(); gleis2.position.set(82.6, 8.4, -8); scene.add(gleis2);
const boardTex = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = "#0d1f4d"; rr(c, 0, 0, w, h, 22); c.fill(); c.fillStyle = "#ffffff"; c.font = `64px "${FONT}"`; c.textAlign = "left"; c.fillText("Abfahrt", 40, 80); const rows = [["08:00", "ICE 42", "München"], ["08:04", "RE 7", "Köln"], ["08:11", "S 3", "Flughafen"]]; rows.forEach((r, i) => { const y = 180 + i * 110; c.fillStyle = "#ffd84a"; c.font = `58px "${FONT}"`; c.fillText(r[0], 40, y); c.fillStyle = "#fff"; c.fillText(r[1], 230, y); c.fillText(r[2], 440, y); c.fillStyle = "#47e36b"; c.fillText("pünktlich", 740, y); }); });
const board = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.4), [dark, dark, dark, dark, new THREE.MeshStandardMaterial({ map: boardTex, emissive: "#ffffff", emissiveMap: boardTex, emissiveIntensity: 0.55 }), dark]);
board.position.set(86, 7.2, -21); board.rotation.y = Math.PI; scene.add(board);
// Bahnhofsuhr auf dem Bahnsteig
const pclk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.3, 32), [dark, new THREE.MeshStandardMaterial({ map: clockTex }), new THREE.MeshStandardMaterial({ map: clockTex })]); pclk.rotation.x = Math.PI / 2; pclk.position.set(86, 8.2, -12); scene.add(pclk);
// Zug (ICE)
const train = new THREE.Group(); const tw = M("#f6f7f9", { roughness: 0.35, metalness: 0.2 }), tr = M("#e2231a"), tg = new THREE.MeshStandardMaterial({ color: "#1a2433", roughness: 0.1, metalness: 0.5 });
for (let i = 0; i < 3; i++) { const z = i * 27; train.add(at(box(4.4, 4.6, 26, tw, 0.8), 0, 3.0, z)); train.add(at(box(4.5, 1.1, 24, tg, 0.3), 0, 3.6, z)); train.add(at(box(4.5, 0.35, 26, tr), 0, 2.4, z)); }
const nose = sph(2.3, tw, 24); nose.scale.set(0.97, 1.0, 2.6); nose.position.set(0, 2.9, -13.5); train.add(nose); train.add(at(box(4.0, 1.0, 2.6, tg, 0.4), 0, 3.9, -16.5));
train.position.set(94, 0, -200); scene.add(train);
// Hubschrauber (gold)
const heli = new THREE.Group(); const hb = sph(2.6, GOLD, 32); hb.scale.set(1.05, 0.95, 1.55); hb.position.y = 3; heli.add(hb);
const wind = sph(2.0, new THREE.MeshStandardMaterial({ color: "#16233b", roughness: 0.05, metalness: 0.6 }), 24); wind.scale.set(1, 0.8, 1); wind.position.set(0, 3.5, 2.2); heli.add(wind);
const boom = cyl(0.45, 0.8, 7, GOLD); boom.rotation.x = Math.PI / 2; boom.position.set(0, 3.5, -6.5); heli.add(boom);
heli.add(at(box(0.25, 2.2, 1.2, GOLD), 0, 4.4, -9.8));
const rotor = new THREE.Group(); rotor.position.y = 5.9; heli.add(rotor); heli.add(at(cyl(0.3, 0.3, 1, dark), 0, 5.5, 0));
for (let i = 0; i < 2; i++) { const b = box(15, 0.12, 0.7, dark); b.rotation.y = i * Math.PI / 2; rotor.add(b); }
const trot = new THREE.Group(); trot.position.set(0.3, 4.6, -9.8); heli.add(trot); trot.add(box(0.1, 2.6, 0.35, dark));
for (const s of [-1.6, 1.6]) { heli.add(at(box(0.25, 0.25, 7, dark), s, 0.25, 0)); heli.add(at(box(0.2, 1.2, 0.2, dark), s, 0.8, 1.5)); heli.add(at(box(0.2, 1.2, 0.2, dark), s, 0.8, -1.5)); }
scene.add(heli); heli.visible = false;
// Spielautomat
const slot = new THREE.Group(); const red = M("#c8102e", { roughness: 0.35, metalness: 0.25 });
slot.add(at(box(2.6, 5.4, 2.0, red, 0.2), 0, 2.7, 0)); slot.add(at(box(2.8, 0.4, 2.2, GOLD, 0.1), 0, 5.5, 0)); slot.add(at(box(2.8, 0.4, 2.2, GOLD, 0.1), 0, 1.6, 0));
const top = cyl(1.3, 1.3, 2.2, red, 32); top.rotation.z = Math.PI / 2; top.position.set(0, 5.6, 0); top.scale.set(1, 1, 1); slot.add(top);
const jack = canvasTex(512, 160, (c, w, h) => { c.fillStyle = "#1b0630"; rr(c, 0, 0, w, h, 30); c.fill(); c.font = `110px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#ff2bd6"; c.shadowBlur = 24; c.fillStyle = "#ffe14a"; c.fillText("JACKPOT", w / 2, h / 2 + 6); });
const jackM = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.72), new THREE.MeshStandardMaterial({ map: jack, emissive: "#fff", emissiveMap: jack, emissiveIntensity: 0.8 })); jackM.position.set(0, 6.0, 1.12); slot.add(jackM);
const cherry = (c, x, y, s) => { c.strokeStyle = "#2f8a2f"; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(x - 22 * s, y - 10 * s); c.quadraticCurveTo(x, y - 70 * s, x + 10 * s, y - 80 * s); c.moveTo(x + 22 * s, y - 6 * s); c.quadraticCurveTo(x + 14 * s, y - 50 * s, x + 10 * s, y - 80 * s); c.stroke(); c.fillStyle = "#e0102a"; for (const dx of [-22, 22]) { c.beginPath(); c.arc(x + dx * s, y + (dx > 0 ? 4 : 0) * s, 26 * s, 0, 7); c.fill(); } c.fillStyle = "#ffffffaa"; for (const dx of [-30, 14]) { c.beginPath(); c.arc(x + dx * s, y - 8 * s, 7 * s, 0, 7); c.fill(); } };
const reels = canvasTex(768, 320, (c, w, h) => { c.fillStyle = "#2a0a12"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { c.fillStyle = "#fffdf5"; rr(c, 24 + i * 248, 24, 224, 272, 24); c.fill(); cherry(c, 136 + i * 248, 190, 1.4); } c.strokeStyle = "#ffcc00"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
const reelM = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.92), new THREE.MeshStandardMaterial({ map: reels, emissive: "#fff", emissiveMap: reels, emissiveIntensity: 0.45 })); reelM.position.set(0, 3.95, 1.02); slot.add(reelM);
const bulbs = []; for (let i = 0; i < 14; i++) { const ang = i / 14; const pos = ang < 0.5 ? [-1.25, 2.3 + ang * 2 * 3.0] : [1.25, 2.3 + (ang - 0.5) * 2 * 3.0]; const b = sph(0.13, new THREE.MeshStandardMaterial({ color: "#fff", emissive: i % 2 ? "#ffd400" : "#ff2b6e", emissiveIntensity: 1.5 }), 10); b.position.set(pos[0], pos[1], 1.05); slot.add(b); bulbs.push(b); }
const lever = new THREE.Group(); lever.position.set(1.45, 3.6, 0.2); lever.add(at(cyl(0.1, 0.1, 2.2, M("#ccc", { metalness: 0.9, roughness: 0.2 })), 0, 1.1, 0)); lever.add(at(sph(0.32, M("#e0102a", { roughness: 0.2 })), 0, 2.25, 0)); slot.add(lever);
const slotLight = new THREE.PointLight("#ff4d6d", 0, 14, 2); slotLight.position.set(0, 4.5, 2.6); slot.add(slotLight);
slot.position.set(67.6, 0, -14); slot.rotation.y = Math.PI / 2; scene.add(slot); slot.visible = false;
// Hinterwand der Halle (Rückseite Bahnhofsgebäude) – Plakat
const poster = canvasTex(256, 384, (c, w, h) => { c.fillStyle = "#2a9df4"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = `64px "${FONT}"`; c.textAlign = "center"; c.fillText("Gute", w / 2, 120); c.fillText("Reise!", w / 2, 200); });
const posterM = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.9), new THREE.MeshStandardMaterial({ map: poster })); posterM.position.set(66.05, 4.6, -24); posterM.rotation.y = Math.PI / 2; scene.add(posterM);

// Props
const envelope = new THREE.Group(); const envT = canvasTex(256, 160, (c, w, h) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d7c9a8"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.55); c.lineTo(w, 0); c.stroke(); c.fillStyle = "#1c6b2b"; c.font = `58px "${FONT}"`; c.textAlign = "center"; c.fillText("GEHALT", w / 2, h - 28); });
const envBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, 0.45), [white, white, white, white, new THREE.MeshStandardMaterial({ map: envT }), white]); envelope.add(envBody);
for (let i = 0; i < 4; i++) { const n = box(1.5, 0.08, 0.6, M("#3fae5a")); n.position.set(0, 0.65 + i * 0.06, 0); n.rotation.z = (i - 1.5) * 0.08; envelope.add(n); }
scene.add(envelope); envelope.visible = false;
const brush = new THREE.Group(); brush.add(at(cyl(0.22, 0.22, 4.2, M("#5ec3ff", { roughness: 0.3 })), 0, 0, 0)); brush.add(at(box(0.6, 1.1, 0.5, M("#5ec3ff")), 0, 2.4, 0)); brush.add(at(box(0.8, 1.0, 0.7, white), 0, 2.4, 0.5)); scene.add(brush); brush.visible = false;
const cup = new THREE.Group(); cup.add(at(cyl(0.55, 0.42, 1.1, M("#c9a271", { roughness: 1 }), 20), 0, 0.55, 0)); cup.add(at(cyl(0.5, 0.5, 0.02, M("#3a2a1a")), 0, 1.0, 0)); const cupCoin = cyl(0.3, 0.3, 0.06, GOLD); cupCoin.position.set(0.1, 1.02, 0); cupCoin.rotation.z = 0.15; cup.add(cupCoin); scene.add(cup); cup.visible = false;
const handCoin = cyl(0.36, 0.36, 0.07, GOLD, 32); handCoin.rotation.x = Math.PI / 2; scene.add(handCoin); handCoin.visible = false;
const euroTex = canvasTex(128, 128, (c) => { c.fillStyle = "#f5c22b"; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = "#9a6a00"; c.font = `86px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("€", 64, 70); });
const coinFace = new THREE.Mesh(new THREE.CircleGeometry(0.35, 32), new THREE.MeshStandardMaterial({ map: euroTex, metalness: 0.5, roughness: 0.3, emissive: "#fff", emissiveMap: euroTex, emissiveIntensity: 0.25 })); coinFace.position.y = 0.04; coinFace.rotation.x = -Math.PI / 2; handCoin.add(coinFace);
// POV-Hände
const povHands = new THREE.Group(); const orange = M("#ff7a1a", { roughness: 0.85 });
for (const s of [-1, 1]) { const g = new THREE.Group(); g.add(at(box(0.92, 0.94, 2.6, orange, 0.14), 0, 0, 0)); g.add(at(box(0.84, 0.86, 0.6, M(SKIN[1]), 0.14), 0, 0, -1.55)); g.position.set(s * 0.7, -1.6, -2.3); g.rotation.set(0.25, s * 0.25, 0); povHands.add(g); }
scene.add(povHands); povHands.visible = false;
const gHand = new THREE.Group(); gHand.add(at(box(0.92, 0.94, 3.0, GOLD, 0.14), 0, 0, 1.5)); gHand.add(at(box(0.84, 0.86, 0.6, M(SKIN[0]), 0.14), 0, 0, 0)); scene.add(gHand); gHand.visible = false;

// Münz-Partikel
const COINS = 160;
const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.09, 20);
const coins = new THREE.InstancedMesh(coinGeo, GOLD, COINS); coins.castShadow = true; coins.frustumCulled = false; scene.add(coins);
const splashI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: "#e9fbff", roughness: 0.2, emissive: "#9fe6ff", emissiveIntensity: 0.4 }), 60); splashI.frustumCulled = false; scene.add(splashI);
const dummy = new THREE.Object3D();
// "+1 €"-Sprites
const plusTex = canvasTex(256, 128, (c, w, h) => { c.font = `96px "${FONT}"`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 12; c.strokeStyle = "#5a3600"; c.strokeText("+1 €", w / 2, h / 2); c.fillStyle = "#ffd84a"; c.fillText("+1 €", w / 2, h / 2); });
const plus = []; for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: plusTex, transparent: true, depthWrite: false })); s.scale.set(4, 2, 1); scene.add(s); s.visible = false; plus.push(s); }

// ---------- Figuren-Besetzung ----------
const kid = makeChar({ shirt: "#ff7a1a", pants: "#2f4d8a", hair: "#3a2414", hairStyle: "spiky", skin: SKIN[1], face: "happy", hood: true, scale: 0.78, seed: 1 });
const papa = makeChar({ shirt: "#2f6fdd", pants: "#c8b38a", hair: "#3b2a1c", hairStyle: "short", mustache: true, skin: SKIN[1], face: "smug", seed: 2 });
const ralf = makeChar({ coat: "#ffffff", pants: "#7fc6ff", hair: "#6b4b33", hairStyle: "bald", glasses: true, headMirror: true, skin: SKIN[0], face: "smug", seed: 3 });
const gPoor = makeChar({ shirt: "#6b4a2b", pants: "#5a5a5a", hairStyle: "beanie", beanie: "#2f5d3a", beard: "#6e5a48", skin: SKIN[0], face: "sad", seed: 4, shoes: "#3a2a1a" });
const gRich = makeChar({ shirtMat: GOLD, pantsMat: GOLD, hair: "#6e5a48", hairStyle: "short", beard: "#7a6450", tophat: true, sunglasses: true, chain: true, skin: SKIN[0], face: "grin", seed: 5, shoes: "#111" });
const oma = makeChar({ shirt: "#b58ad6", pants: "#5a4a6a", hair: "#d9d9d9", hairStyle: "bun", glasses: true, skin: SKIN[4], face: "shock", seed: 6 });
const biz = makeChar({ shirt: "#4a4f5c", pants: "#3a3e48", hair: "#1c1c1c", hairStyle: "short", tie: "#d62839", skin: SKIN[3], face: "shock", seed: 7 });
const crowd = [];
const CP = ["#e63946", "#2a9d8f", "#f4a261", "#8338ec", "#3a86ff", "#ffbe0b", "#fb5607", "#06d6a0", "#ef476f", "#118ab2"];
for (let i = 0; i < 26; i++) { const r = mulberry32(500 + i); crowd.push(makeChar({ shirt: CP[Math.floor(r() * CP.length)], pants: ["#2b3b5c", "#3d3d3d", "#6b4f3a", "#2f6f4f"][Math.floor(r() * 4)], hair: ["#2a1a10", "#6b4b33", "#d9b26b", "#111", "#a33"][Math.floor(r() * 5)], hairStyle: ["short", "spiky", "bun", "short"][Math.floor(r() * 4)], skin: SKIN[Math.floor(r() * SKIN.length)], face: ["happy", "grin", "happy", "neutral"][Math.floor(r() * 4)], seed: i + 10, scale: 0.85 + r() * 0.2 })); }

// ---------- Effekte (rein zeitabhängig) ----------
function coinBurst(list, t) {
  let n = 0; const g = -16;
  for (const b of list) {
    const tau = t - b.t0; if (tau < 0 || tau > b.dur) continue;
    for (let i = 0; i < b.count && n < COINS; i++, n++) {
      const r = mulberry32(b.seed * 1000 + i); const a = r() * Math.PI * 2, sp = b.speed * (0.5 + r() * 0.7);
      const vx = b.dir.x * sp + Math.cos(a) * b.spread * r(), vz = b.dir.z * sp + Math.sin(a) * b.spread * r(), vy = b.up * (0.6 + r() * 0.6);
      const tt = Math.max(0, tau - r() * 0.15);
      dummy.position.set(b.o.x + vx * tt, Math.max(0.1, b.o.y + vy * tt + 0.5 * g * tt * tt), b.o.z + vz * tt);
      dummy.rotation.set(tt * (6 + r() * 8), r() * 6, tt * (4 + r() * 6)); dummy.scale.setScalar(clamp(tau * 8));
      dummy.updateMatrix(); coins.setMatrixAt(n, dummy.matrix);
    }
  }
  return n;
}
function coinVortex(center, t, t0, n0) {
  let n = n0; const tau = t - t0; if (tau < 0) return n;
  for (let i = 0; i < 70 && n < COINS; i++, n++) {
    const r = mulberry32(9000 + i); const rad = 2.5 + r() * 4.5 - Math.max(0, tau - 2.6) * 2.2; const ang = r() * 6.28 + tau * (1.8 + r());
    const y = 1 + ((r() * 9 + tau * (1 + r())) % 9);
    dummy.position.set(center.x + Math.cos(ang) * Math.max(0.4, rad), center.y + y, center.z + Math.sin(ang) * Math.max(0.4, rad));
    dummy.rotation.set(tau * 5 + i, tau * 3, i); dummy.scale.setScalar(clamp(tau * 3 - r()));
    dummy.updateMatrix(); coins.setMatrixAt(n, dummy.matrix);
  }
  return n;
}
function finishCoins(n) { for (let i = n; i < COINS; i++) { dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.001); dummy.updateMatrix(); coins.setMatrixAt(i, dummy.matrix); } coins.instanceMatrix.needsUpdate = true; }
function splash(t, t0, o) {
  const tau = t - t0;
  for (let i = 0; i < 60; i++) { const r = mulberry32(7000 + i); if (tau < 0 || tau > 1.4) { dummy.position.set(0, -50, 0); dummy.scale.setScalar(0.001); } else { const a = r() * 6.28, sp = 2 + r() * 5; dummy.position.set(o.x + Math.cos(a) * sp * tau, Math.max(0, o.y + (6 + r() * 8) * tau - 9.8 * tau * tau), o.z + Math.sin(a) * sp * tau); dummy.scale.setScalar((0.6 + r()) * (1 - tau / 1.4)); } dummy.updateMatrix(); splashI.setMatrixAt(i, dummy.matrix); }
  splashI.instanceMatrix.needsUpdate = true;
}

// ---------- Kamera ----------
function camPath(lt, d, p0, t0, p1, t1, e = ease.io, fov = 55, fov1 = fov) { const u = e(clamp(lt / d)); camera.position.copy(vl(p0, p1, u)); camera.lookAt(vl(t0, t1, u)); camera.fov = lerp(fov, fov1, u); camera.updateProjectionMatrix(); }

// ---------- Shots ----------
// Zeiten aus assets/voice/words.json (Voiceover nach Pausen-Kürzung)
const crowdSpots = crowd.map((_, i) => { const r = mulberry32(300 + i); return { x: (r() - 0.5) * 22, z: -48 + r() * 34, ry: r() * 6.28, ph: r() * 6.28, walk: r() < 0.5 }; });
function placeCrowd(t, region = "street") {
  crowd.forEach((c, i) => {
    const s = crowdSpots[i];
    if (region === "street") {
      const z = s.walk ? s.z + Math.sin(s.ry) * t * 2.2 : s.z;
      const x = s.walk ? s.x + Math.cos(s.ry) * t * 2.2 : s.x;
      c.place(clamp(x, -10, 10), 0, z, s.walk ? Math.atan2(Math.cos(s.ry), Math.sin(s.ry)) : s.ry);
      if (s.walk) c.walk(t * 7 + s.ph); else c.idle(t, { aRz: Math.sin(t * 3 + i) > 0.6 ? -2.4 : -0.05 });
    }
  });
}
const SHOTS = [
  { s: 0.0, e: 2.55, name: "Drohne Straße / Schild-Wechsel", env: "day", f(lt, t) {
      sunFocus(0, -30); placeCrowd(t);
      camPath(lt, 2.55, V(-2, 24, 40), V(6, 9, -30), V(1, 11, -6), V(10.5, 8.6, -30), ease.out, 58, 52);
    } },
  { s: 2.55, e: 4.6, name: "Vogelperspektive Menge +1 €", env: "day", f(lt, t) {
      sunFocus(0, -30); placeCrowd(t);
      const a = lt * 0.18; camera.position.set(Math.sin(a) * 2, 62 - lt * 6, -30 + Math.cos(a) * 2); camera.up.set(Math.sin(a + 1.2), 0, -Math.cos(a + 1.2)); camera.lookAt(0, 0, -30); camera.fov = 60; camera.updateProjectionMatrix();
      plus.forEach((p, i) => { const c = crowd[i]; const tau = lt - (i % 12) * 0.13 - 0.1; if (tau < 0 || tau > 1.4) return; p.visible = true; p.position.set(c.root.position.x, 7.5 + tau * 3, c.root.position.z); p.material.opacity = clamp(3 - tau * 2.1); p.scale.set(5, 2.5, 1); });
    } },
  { s: 4.6, e: 6.7, name: "Froschperspektive Papa mit Gehalt", env: "day", f(lt, t) {
      sunFocus(8, -20); const z = -12 + lt * 2.3; papa.place(8.6, 0, z, 0); papa.walk(t * 6.5, 0.8, { aRx: -1.75 + Math.sin(t * 9) * 0.25, aRz: -0.1 }); papa.setFace("smug");
      envelope.visible = true; const hp = new THREE.Vector3(); papa.arms[1].children[1].getWorldPosition(hp); envelope.scale.setScalar(1.5); envelope.position.set(hp.x, hp.y + 0.6, hp.z + 0.4); envelope.rotation.set(0, 0.35, Math.sin(t * 9) * 0.15);
      crowd.slice(0, 4).forEach((c, i) => { c.place(5 - i * 2.4, 0, -22 - i * 3, 0.4); c.walk(t * 6 + i, 0.7); });
      camPath(lt, 2.1, V(5.4, 0.6, z + 10.5), V(8.6, 6.4, z), V(5.0, 0.7, z + 9.6 + 2.3), V(8.6, 6.9, z + 2.3), ease.io, 58, 56);
    } },
  { s: 6.7, e: 8.2, name: "Hohe Schräge Pool + Sprung", env: "day", f(lt, t) {
      sunFocus(yardX, yardZ, 30); flamingo.visible = true; flamingo.position.set(yardX - 2, 0.25 + Math.sin(t * 2) * 0.12, yardZ + 0.5); flamingo.rotation.y = 0.6 + Math.sin(t) * 0.1;
      papa.place(yardX - 2, -0.9, yardZ + 0.5, 0.6 + Math.PI); papa.pose({ aLz: 1.2, aRz: -1.2, lL: -1.2, lR: -1.2, bx: -0.3 }); papa.setFace("happy");
      const jt = clamp((lt - 0.15) / 0.65); kid.place(lerp(yardX + 9, yardX + 2.5, jt), Math.max(-1.5, 0.4 + Math.sin(jt * Math.PI) * 5 - (lt > 0.8 ? 3 : 0)), yardZ - 1, -Math.PI / 2); kid.pose({ aLz: 2.6, aRz: -2.6, lL: -0.6, lR: 0.4, bz: jt * 0.4 }); kid.setFace("happy");
      kid.root.visible = lt < 0.85; splash(t, 7.45, V(yardX + 2.5, 0.2, yardZ - 1));
      camPath(lt, 1.5, V(yardX + 16, 17, yardZ + 18), V(yardX, 0, yardZ), V(yardX + 13, 14, yardZ + 15), V(yardX + 0.5, 0, yardZ), ease.out, 50);
    } },
  { s: 8.2, e: 10.95, name: "Nah: Onkel Ralf schüttelt den Kopf", env: "day", f(lt, t) {
      sunFocus(-8, 1, 25); ralf.place(-9.0, 0, 1.2, Math.PI / 2 - 0.25); ralf.setFace(lt > 0.7 && lt < 2.0 ? "angry" : "smug");
      const no = lt > 0.75 && lt < 2.2 ? Math.sin((lt - 0.75) * 14) * 0.38 : 0; const wag = lt > 0.85 && lt < 2.3 ? Math.sin((lt - 0.85) * 16) * 0.35 : 0;
      ralf.pose({ hy: no, aRx: -1.9, aRz: -0.3 + wag, aLz: 0.08 });
      crowd.slice(4, 8).forEach((c, i) => { c.place(2 + i * 3, 0, -12 - i * 4, -0.8); c.walk(t * 6 + i, 0.6); });
      camPath(lt, 2.75, V(-0.8, 5.0, 4.6), V(-9.0, 4.6, 1.2), V(-2.4, 5.0, 3.8), V(-9.0, 4.8, 1.2), ease.io, 44, 40);
      camera.position.add(shake(t, 0.03));
    } },
  { s: 10.95, e: 12.6, name: "Detail Schild -> Ralf mit Zahnbürste", env: "day", f(lt, t) {
      sunFocus(-8, 0, 25); ralf.place(-9.0, 0, 1.2, Math.PI / 2); ralf.setFace(lt > 0.55 ? "grin" : "smug"); ralf.pose({ aRx: -0.5, aRz: -0.95, aLz: 0.1, hz: lt > 0.55 ? 0.08 : 0 });
      brush.visible = true; const hp = new THREE.Vector3(); ralf.arms[1].children[1].getWorldPosition(hp); brush.position.set(hp.x, hp.y + 1.7, hp.z); brush.rotation.set(0, Math.PI / 2, -0.25);
      camPath(lt, 1.65, V(-6.0, 5.3, -1.0), V(-11.25, 5.3, -2), V(2.0, 4.0, 3.6), V(-9.0, 4.2, 0.2), ease.io, 40, 50);
    } },
  { s: 12.6, e: 14.6, name: "Drohne steigt: Hauptbahnhof", env: "day", f(lt, t) {
      sunFocus(40, -30, 45); crowd.slice(8, 20).forEach((c, i) => { const r = mulberry32(80 + i); c.place(26 + r() * 18, 0, -50 + r() * 40, r() * 6); c.walk(t * 6 + i, 0.7); c.root.position.z += Math.sin(r() * 6) * t; });
      camPath(lt, 2.0, V(24, 3, -10), V(44, 6, -28), V(22, 24, -16), V(50, 11, -30), ease.io, 56, 52);
    } },
  { s: 14.6, e: 16.8, name: "Bodenkamera Rückblende: Günther am Bahnhof", env: "day", sepia: 1, f(lt, t) {
      sunFocus(70, -28, 25); gPoor.place(67.4, 0, -29, Math.PI / 2); gPoor.pose({ lL: -1.55, lR: -1.45, by: -2.05, aLx: -0.6, aRx: -0.9, hx: 0.25 }); gPoor.setFace("sad");
      cup.visible = true; cup.position.set(68.7, 0, -26.9);
      [oma, biz].forEach((c, i) => { c.place(72 + i * 1.6, 0, -16 - lt * 4 - i * 6, Math.PI); c.walk(t * 7 + i * 2, 0.9); c.setFace("neutral"); });
      camPath(lt, 2.2, V(74.5, 0.6, -19), V(68, 2.2, -29), V(72.8, 0.55, -23.4), V(67.8, 2.6, -29), ease.out, 52, 46);
    } },
  { s: 16.8, e: 17.95, name: "Detail Pappbecher", env: "day", sepia: 1, f(lt, t) {
      sunFocus(70, -28, 25); gPoor.place(67.4, 0, -29, Math.PI / 2); gPoor.pose({ lL: -1.55, lR: -1.45, by: -2.05, aLx: -0.6, aRx: -0.9, hx: 0.3 }); gPoor.setFace("sad");
      cup.visible = true; cup.position.set(68.7, 0, -26.9);
      camPath(lt, 1.15, V(74.2, 2.4, -23.2), V(68.2, 1.6, -27.9), V(73.2, 2.2, -23.8), V(68.3, 1.3, -27.7), ease.out, 44, 38);
    } },
  { s: 17.95, e: 19.75, name: "Froschperspektive: Günther reich vor seinem Bahnhof", env: "day", f(lt, t) {
      sunFocus(44, -30, 30); gRich.place(44, 0, -30, -Math.PI / 2); gRich.setFace("grin");
      const op = ease.back(clamp(lt / 0.5)); gRich.pose({ aLz: lerp(0.1, 2.3, op), aRz: lerp(-0.1, -2.3, op), hx: -0.12 });
      camPath(lt, 1.8, V(33.0, 0.8, -27.4), V(44, 2.6, -30), V(34.2, 0.7, -27.9), V(45, 4.6, -30), ease.out, 58, 56);
    } },
  { s: 19.75, e: 22.75, name: "POV Pendler: Hubschrauber landet auf Gleis 3", env: "day", f(lt, t) {
      sunFocus(82, -50, 40); heli.visible = true; const hy = Math.max(0, 22 * (1 - ease.out(clamp(lt / 2.6)))); heli.position.set(78, hy, -76); heli.rotation.set(Math.sin(lt * 2) * 0.05, 0.5 - lt * 0.15, 0); rotor.rotation.y = t * 31; trot.rotation.x = t * 40;
      oma.place(83.0, 1.2, -48.5, Math.PI - 0.3); oma.idle(t, { hx: -0.45 }); oma.setFace("shock"); biz.place(88.7, 1.2, -46, Math.PI + 0.2); biz.idle(t, { hx: -0.45 }); biz.setFace("shock");
      camPath(lt, 3.0, V(87.2, 5.6, -41.5), V(79, 13, -76), V(87.0, 5.4, -42.3), V(78.5, 5, -76), ease.io, 56, 50);
      camera.position.add(shake(t, 0.06, 4));
    } },
  { s: 22.75, e: 24.7, name: "Detail Anzeigetafel + Zug fährt ein", env: "day", f(lt, t) {
      sunFocus(88, -25, 30); train.position.set(94, 0, lerp(70, -12, ease.out(clamp(lt / 1.9)))); train.rotation.y = 0;
      camPath(lt, 1.95, V(83.6, 4.6, -31.5), V(88, 6.2, -21), V(84.2, 4.9, -29.8), V(88, 6.6, -21), ease.out, 56, 50);
    } },
  { s: 24.7, e: 26.75, name: "Nah Gruppe: Pendler fassungslos", env: "day", f(lt, t) {
      sunFocus(88, -12, 25); train.position.set(94, 0, -12); train.rotation.y = 0;
      oma.place(85, 1.2, -12, 0.3); biz.place(87.6, 1.2, -12.5, -0.3); oma.setFace("shock"); biz.setFace("shock");
      oma.pose({ aLx: -1.3, aRx: -1.3, aLz: -0.35, aRz: 0.35, hx: Math.sin(t * 9) * 0.04 }); biz.pose({ aRx: lt > 0.9 ? -2.2 : -0.2, hz: 0.1, by: lt > 1.0 ? -0.08 : 0 });
      const z = lt > 0.88 ? 1 : 0; camPath(lt, 2.05, V(86.3, 6.3, z ? -3.6 : -2.4), V(86.3, 6.0, -12.3), V(86.3, 6.2, z ? -5.2 : -3.1), V(86.3, 6.0, -12.3), ease.out, z ? 38 : 50);
      camera.position.add(shake(t, 0.04, 9));
    } },
  { s: 26.75, e: 29.0, name: "Over-the-Shoulder: Kind fragt Günther", env: "day", f(lt, t) {
      sunFocus(86, -32, 25); kid.place(86.2, 1.2, -29.6, Math.PI); kid.setFace("neutral"); kid.idle(t, { hx: -0.3, aRx: lt > 0.5 ? -0.6 : 0, aRz: -0.3 });
      gRich.place(86, 1.2, -36, 0); gRich.idle(t, { aLz: 0.3, aRz: -0.3 }); gRich.setFace("smug");
      camPath(lt, 2.25, V(87.6, 5.2, -26.2), V(86, 6.2, -36), V(87.2, 5.3, -27.0), V(86, 6.3, -36), ease.io, 44, 40);
    } },
  { s: 29.0, e: 31.5, name: "Nah: Günther grinst", env: "day", f(lt, t) {
      sunFocus(86, -32, 25); gRich.place(86, 1.2, -36, 0); gRich.setFace("grin"); gRich.idle(t, { hz: 0.1, aLz: 0.2, aRz: -0.2 });
      camPath(lt, 2.5, V(87.2, 6.4, -29.0), V(86, 6.1, -36), V(86.8, 6.4, -30.2), V(86, 6.2, -36), ease.io, 42, 38);
    } },
  { s: 31.5, e: 35.0, name: "Orbit: Münzwirbel um Günther", env: "day", f(lt, t) {
      sunFocus(86, -33, 25); gRich.place(86, 1.2, -35.5, 0.2); gRich.setFace("grin"); gRich.pose({ aLz: 1.0 + Math.sin(t * 2) * 0.1, aRz: -1.0, hx: -0.05 });
      kid.place(86.4, 1.2, -30.6, Math.PI + 0.2); kid.setFace("shock"); kid.idle(t, { hx: -0.35 });
      const a = -0.6 + lt * 0.55, r = 13 - lt * 1.2; camera.position.set(86 + Math.sin(a) * r, 5.0 + lt * 0.9, -33 + Math.cos(a) * r); camera.up.set(0, 1, 0); camera.lookAt(86, 5.2, -33.4); camera.fov = 48; camera.updateProjectionMatrix();
    } },
  { s: 35.0, e: 37.2, name: "POV Kind: Euro in die Hand", env: "day", f(lt, t) {
      sunFocus(86, -33, 25); gRich.place(86, 1.2, -35.5, 0); gRich.setFace("grin"); gRich.idle(t, { aRx: -1.4 });
      const eye = V(86.3, 4.7, -30.4); const look = V(86.1, 3.9, -35.5); camera.position.copy(eye).add(shake(t, 0.015, 2)); camera.up.set(0, 1, 0); camera.lookAt(look); camera.fov = 60; camera.updateProjectionMatrix();
      const Q = camera.quaternion, C = camera.position; const toW = (x, y, z) => V(x, y, z).applyQuaternion(Q).add(C);
      povHands.visible = true; povHands.scale.setScalar(0.48); povHands.position.copy(toW(0, 0.55, 0.05)); povHands.quaternion.copy(Q);
      gHand.visible = true; const gh = ease.io(clamp(lt / 0.9)); gHand.position.copy(toW(0.12, lerp(1.4, 0.62, gh), -3.4)); gHand.quaternion.copy(Q); gHand.rotateY(Math.PI); gHand.rotateX(0.5);
      handCoin.visible = true; const dropT = clamp((lt - 1.05) / 0.35); handCoin.position.copy(toW(lerp(0.1, 0.0, dropT), lerp(0.32, -0.26, ease.in(dropT)), lerp(-3.05, -2.2, dropT))); handCoin.quaternion.copy(Q); handCoin.rotateX(Math.PI / 2 - 0.35 - dropT * 0.6); handCoin.rotateY(lt * 1.5); handCoin.scale.setScalar(0.8);
      grade.uniforms.flash.value = lt > 1.4 && lt < 1.6 ? (1 - Math.abs(lt - 1.5) * 10) * 0.25 : 0;
    } },
  { s: 37.2, e: 40.0, name: "Drohne Morgengrauen: etwas Neues am Bahnhof", env: "dawn", f(lt, t) {
      sunFocus(66, -16, 30); slot.visible = true;
      camPath(lt, 2.8, V(104, 30, 12), V(70, 4, -14), V(79, 8.5, -7), V(67.6, 3.4, -14), ease.io, 54, 46);
    } },
  { s: 40.0, e: 42.2, name: "Detail: blinkender Kasten, drei Kirschen", env: "dawn", f(lt, t) {
      sunFocus(66, -16, 30); slot.visible = true;
      camPath(lt, 2.2, V(76.5, 4.4, -12.4), V(67.6, 4.0, -14), V(73.6, 4.3, -13.2), V(67.6, 4.0, -14), ease.out, 46, 40);
    } },
  { s: 42.2, e: 46.0, name: "POV Automat: Günther steht davor", env: "dawn", f(lt, t) {
      sunFocus(68, -14, 25); slot.visible = true; gRich.place(75.5, 0, -14, -Math.PI / 2); gRich.setFace(lt > 1.0 ? "tempted" : "smug");
      const lift = ease.io(clamp((lt - 1.1) / 1.6)); gRich.pose({ aRx: lerp(-0.2, -1.7, lift), aRz: -0.1, hx: 0.12 });
      handCoin.visible = true; const hp = new THREE.Vector3(); gRich.arms[1].children[1].getWorldPosition(hp); handCoin.position.set(hp.x - 0.5, hp.y + 0.2, hp.z); handCoin.rotation.set(0, 0, Math.PI / 2); handCoin.rotateY(t * 0.5);
      camPath(lt, 3.8, V(68.7, 3.4, -14.3), V(75.5, 4.6, -14), V(69.6, 3.7, -14.2), V(75.5, 5.0, -14), ease.io, 52, 44);
      camera.position.add(shake(t, 0.015, 5));
    } },
];

// ---------- renderAt ----------
function renderAt(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const shot = SHOTS.find((s) => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  const lt = t - shot.s;
  for (const a of actors) { a.root.visible = false; a.pose({}); }
  for (const o of [envelope, brush, cup, handCoin, povHands, gHand, flamingo, heli]) o.visible = false;
  plus.forEach((p) => (p.visible = false)); handCoin.scale.setScalar(1); handCoin.rotation.set(Math.PI / 2, 0, 0);
  camera.up.set(0, 1, 0); grade.uniforms.flash.value = 0;
  setEnv(shot.env); grade.uniforms.sepia.value = shot.sepia || 0;
  // Schild: Spielhalle flackert, ab "nie" (1.56 s) Bäckerei
  if (t < 1.56) { const fl = hash(Math.floor(t * 14), 3) > 0.25 ? 1.4 : 0.25; signMat.map = signSpiel; signMat.emissiveMap = signSpiel; signMat.emissiveIntensity = fl; }
  else { signMat.map = signBack; signMat.emissiveMap = signBack; signMat.emissiveIntensity = 0.05 + 1.5 * Math.max(0, 1 - (t - 1.56) * 3); }
  signMat.needsUpdate = true;
  sign.scale.setScalar(t >= 1.56 && t < 1.9 ? 1 + Math.sin((t - 1.56) / 0.34 * Math.PI) * 0.18 : 1);
  // Zug standardmäßig weit weg
  train.position.set(94, 0, -200); train.rotation.y = Math.PI;
  // Automat blinkt
  bulbs.forEach((b, i) => (b.material.emissiveIntensity = (Math.floor(t * 6) + i) % 2 ? 1.6 : 0.15));
  slotLight.intensity = slot.visible || shot.env === "dawn" ? 0 : 0;
  shot.f(lt, t);
  if (slot.visible) { slotLight.intensity = (Math.floor(t * 6) % 2 ? 9 : 4); slotLight.color.set(Math.floor(t * 3) % 2 ? "#ff3d6e" : "#ffcc33"); }
  // Münzen
  let n = coinBurst([
    { t0: 1.56, dur: 2.4, count: 70, seed: 1, o: V(10.5, 8.8, -30), dir: V(-1, 0, 0), speed: 9, spread: 6, up: 11 },
    { t0: 18.25, dur: 2.0, count: 60, seed: 2, o: V(44, 9, -30), dir: V(-0.6, 0, 0), speed: 4, spread: 7, up: 12 },
  ], t);
  if (t >= 31.5 && t < 35.0) n = coinVortex(V(86, 1.2, -35.5), t, 31.6, n);
  finishCoins(n);
  if (!(t >= 6.7 && t < 8.2)) splash(-10, 0, V(0, 0, 0));
  composer.render();
}

// ---------- Start ----------
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let ready = false, pending = 0;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
window.__filmRenderAt = (t) => renderAt(t);
export const ready$ = (async () => {
  renderer.compile(scene, camera);
  ready = true; renderAt(pending);
})();
window.__hf.buildReady.film = ready$;
