// ===== Video 20: Low-Poly-3D (Three.js) – Nie wieder duschen: Zimmer, Bad mit Spiegel, Dachparty =====
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.2; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.05, 20000); SC.add(CAM);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
const EMI = (col, k = 1) => MAT(col, { emissive: col, emissiveIntensity: k });
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.c = c; return t; }
function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; }
const PLANE = (w, h, m, par, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; if (par) par.add(o); return o; };
// ---------- Licht ----------
const HEMI = new THREE.HemisphereLight("#cfe2ff", "#a07a58", 1.0); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#ffe0b0", 2.0); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 300 }); SUNL.shadow.bias = -0.0006; SUNL.shadow.normalBias = 0.03; SC.add(SUNL); SC.add(SUNL.target);
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#0b1433") }, hor: { value: new THREE.Color("#6a4a8a") }, dark: { value: 0 } };
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.5)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" }));
SC.add(SKY);
const STARS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 4, 3), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), 260);
{ const m = new THREE.Matrix4(); for (let i = 0; i < 260; i++) { const a = rnd(i, 1) * 6.283, e = 0.12 + rnd(i, 2) * 1.3; m.compose(V3(Math.cos(a) * Math.cos(e) * 8000, Math.sin(e) * 8000, Math.sin(a) * Math.cos(e) * 8000), new THREE.Quaternion(), V3(1, 1, 1).multiplyScalar(6 + rnd(i, 3) * 10)); STARS.setMatrixAt(i, m); } }
SC.add(STARS);
const FOG = new THREE.Fog("#2a2450", 120, 1600); SC.fog = FOG;
// ---------- Skyline (Fenster-Textur) ----------
function skyTex(night) { return ctex(256, 512, (c, w, h) => { c.fillStyle = night ? "#1c2238" : "#a9b6c6"; c.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 18) for (let x = 6; x < w; x += 14) { const on = night ? rnd(x * 31 + y, 5) < 0.42 : rnd(x * 31 + y, 5) < 0.9; c.fillStyle = night ? (on ? (rnd(x + y, 6) < 0.7 ? "#ffd58a" : "#bfe2ff") : "#141a2c") : on ? "#7e93ab" : "#c8d2de"; c.fillRect(x, y, 8, 10); } }); }
const TEXN = skyTex(true), TEXD = skyTex(false); TEXN.wrapS = TEXN.wrapT = TEXD.wrapS = TEXD.wrapT = THREE.RepeatWrapping;
function skyline(par, cx, cz, r0, r1, n, night, seed) { const g = new THREE.Group(); g.position.set(cx, 0, cz); par.add(g);
  for (let i = 0; i < n; i++) { const a = -Math.PI * 0.95 + (i / n) * Math.PI * 0.9 + rnd(i, seed) * 0.03, d = r0 + rnd(i, seed + 1) * (r1 - r0), hh = 60 + Math.pow(rnd(i, seed + 2), 2) * 320, ww = 30 + rnd(i, seed + 3) * 50;
    const t = (night ? TEXN : TEXD).clone(); t.needsUpdate = true; t.repeat.set(ww / 70, hh / 140);
    const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, ww), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: night ? "#ffffff" : "#000000", emissiveMap: night ? t : null, emissiveIntensity: night ? 0.55 : 0 }));
    b.position.set(Math.cos(a) * d, hh / 2 - 4, Math.sin(a) * d); g.add(b); if (rnd(i, seed + 4) < 0.2 && night) { const l = new THREE.Mesh(new THREE.SphereGeometry(1.4, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030" })); l.position.set(b.position.x, hh - 2, b.position.z); g.add(l); } }
  return g; }
// ---------- Menschen (Low-Poly mit einfachem Gesicht) ----------
const SKINS = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], CLO = ["#d94a3a", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#f4f2ee", "#e86a9a", "#2b8a80", "#f08a3a", "#1d1d24"], PANTS = ["#2a3a5a", "#3a3a40", "#c8b89a", "#4a6a8a", "#5a4a3a"], HAIR = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580"];
function person(i, o = {}) { const g = new THREE.Group(), sk = MAT(o.skin || SKINS[i % 6]), top = MAT(o.top || CLO[Math.floor(rnd(i, 2) * 10)]), pa = MAT(o.pants || PANTS[Math.floor(rnd(i, 3) * 5)]), hc = MAT(o.hair || HAIR[Math.floor(rnd(i, 4) * 5)]);
  const legs = [-0.11, 0.11].map((x) => { const p = new THREE.Group(); p.position.set(x, 0.85, 0); BOX(0.17, 0.85, 0.2, pa, 0, -0.42, 0, p); g.add(p); return p; });
  BOX(0.48, 0.62, 0.26, top, 0, 1.16, 0, g); if (o.coat) { BOX(0.52, 0.95, 0.3, MAT("#f4f6f8"), 0, 1.0, 0, g); BOX(0.08, 0.3, 0.02, MAT("#3a4a5a"), 0.12, 1.25, 0.16, g); }
  const arms = [-0.31, 0.31].map((x) => { const p = new THREE.Group(); p.position.set(x, 1.42, 0); BOX(0.13, 0.42, 0.14, o.coat ? MAT("#f4f6f8") : top, 0, -0.2, 0, p); BOX(0.12, 0.2, 0.13, sk, 0, -0.5, 0, p); g.add(p); return p; });
  const head = new THREE.Group(); head.position.set(0, 1.66, 0); g.add(head);
  BOX(0.3, 0.3, 0.3, sk, 0, 0, 0, head);
  const eyes = []; for (const ex of [-0.07, 0.07]) { const e = new THREE.Group(); e.position.set(ex, 0.04, 0.152); head.add(e); BOX(0.08, 0.08, 0.02, MAT("#ffffff"), 0, 0, 0, e); BOX(0.04, 0.05, 0.02, MAT("#1a1414"), 0, -0.005, 0.011, e); eyes.push(e); BOX(0.09, 0.02, 0.02, hc, ex, 0.11, 0.155, head); }
  const mouth = BOX(0.1, 0.025, 0.02, MAT("#6a2a2a"), 0, -0.08, 0.152, head);
  BOX(0.32, 0.1, 0.32, hc, 0, 0.18, 0, head); BOX(0.32, 0.18, 0.06, hc, 0, 0.06, -0.14, head);
  if (o.bun) BOX(0.14, 0.14, 0.14, hc, 0, 0.28, -0.06, head);
  if (o.long) BOX(0.34, 0.36, 0.08, hc, 0, -0.08, -0.15, head);
  if (o.beard) { BOX(0.31, 0.12, 0.04, hc, 0, -0.1, 0.145, head); BOX(0.31, 0.06, 0.04, hc, 0, -0.17, 0.14, head); }
  const tears = []; if (o.tears) for (const ex of [-0.07, 0.07]) { const tr = BOX(0.025, 0.08, 0.01, MAT("#9fd8ff", { emissive: "#6ab8ff", emissiveIntensity: 0.6 }), ex, -0.04, 0.162, head); tr.visible = false; tears.push(tr); }
  return { g, legs, arms, head, eyes, mouth, tears, i }; }
function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.x = g.rotation.z = 0; p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0)); p.head.rotation.set(0, 0, 0);
  const ph = t * 6 + p.i * 1.7;
  if (mode === "dance") { const b = Math.abs(Math.sin(ph * 0.7)); g.position.y = b * 0.12; p.arms[0].rotation.x = -2.6 - Math.sin(ph) * 0.4; p.arms[1].rotation.x = -2.6 + Math.sin(ph) * 0.4; p.arms[0].rotation.z = -0.3; p.arms[1].rotation.z = 0.3; p.legs[0].rotation.x = b * 0.3; p.head.rotation.x = Math.sin(ph * 0.7) * 0.15; return; }
  if (mode === "swim") { g.position.y = -1.25 + Math.sin(ph * 0.5) * 0.05; p.arms[0].rotation.x = -1.4 + Math.sin(ph) * 0.6; p.arms[1].rotation.x = -1.4 - Math.sin(ph) * 0.6; return; }
  if (mode === "walk" || mode === "run") { const f = mode === "run" ? 1.8 : 1, a = Math.sin(ph * f) * (mode === "run" ? 0.9 : 0.45) * k; p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph * f)) * 0.05; return; }
  if (mode === "sit") { p.legs.forEach((l) => (l.rotation.x = -1.5)); g.position.y = -0.4; return; }
  g.position.y = 0; p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.04; p.arms[1].rotation.z = 0.08;
}
// ==================== SET 1: Dachparty (Nacht) ====================
const ROOF = new THREE.Group(); SC.add(ROOF);
{ const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = "#cfc6b6"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8ae9c"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(16, 16);
  const fm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.7 }); PLANE(70, 32, fm, ROOF, 0, 0, 13, 0, -Math.PI / 2); PLANE(70, 20, fm, ROOF, 0, 0, -31, 0, -Math.PI / 2); PLANE(31, 18, fm, ROOF, -19.5, 0, -12, 0, -Math.PI / 2); PLANE(31, 18, fm, ROOF, 19.5, 0, -12, 0, -Math.PI / 2);
  PLANE(8, 18, MAT("#2a8aa8"), ROOF, 0, -1.8, -12, 0, -Math.PI / 2); BOX(0.1, 1.8, 18, MAT("#3ab8d0"), -4, -0.9, -12, ROOF); BOX(0.1, 1.8, 18, MAT("#3ab8d0"), 4, -0.9, -12, ROOF); }
// Pool (Wasser leicht unter dem Rand)
const POOLW = PLANE(8, 18, new THREE.MeshStandardMaterial({ color: "#2fd2e6", roughness: 0.1, emissive: "#18a8c8", emissiveIntensity: 0.45, flatShading: true }), ROOF, 0, -0.25, -12, 0, -Math.PI / 2);
{ const pg = POOLW.geometry; const n = pg.attributes.position.count; POOLW.userData.n = n; }
BOX(9, 0.18, 0.5, MAT("#f2efe8"), 0, 0.02, -2.75, ROOF); BOX(9, 0.18, 0.5, MAT("#f2efe8"), 0, 0.02, -21.25, ROOF); BOX(0.5, 0.18, 19, MAT("#f2efe8"), -4.25, 0.02, -12, ROOF); BOX(0.5, 0.18, 19, MAT("#f2efe8"), 4.25, 0.02, -12, ROOF);
BOX(8, 1.6, 0.1, MAT("#3ab8d0"), 0, -1, -3.0, ROOF); BOX(8, 1.6, 0.1, MAT("#3ab8d0"), 0, -1, -21, ROOF);
// Pool-Licht von unten
const POOLLIGHT = new THREE.PointLight("#3ad6ff", 18, 30, 1.6); const GROUNDL = new THREE.PointLight("#ffd8b0", 0, 8, 1.4); GROUNDL.position.set(0.3, 2.6, -1.4); ROOF.add(GROUNDL); POOLLIGHT.position.set(0, 0.5, -12); ROOF.add(POOLLIGHT);
// Flamingo + Ring
{ const fl = new THREE.Group(); fl.position.set(2, -0.15, -9); const r = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.25, 6, 14), MAT("#ff7ab8")); r.rotation.x = Math.PI / 2; fl.add(r); BOX(0.18, 1.0, 0.18, MAT("#ff7ab8"), 0.5, 0.5, 0, fl); BOX(0.4, 0.2, 0.2, MAT("#ff7ab8"), 0.65, 1.0, 0, fl); ROOF.add(fl); ROOF.userData.fl = fl;
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 6, 14), MAT("#ffe14a")); r2.rotation.x = Math.PI / 2; r2.position.set(-2, -0.15, -15); ROOF.add(r2); }
// Palmen
function palm(par, x, z, h, s) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); let px = 0, py = 0; for (let k = 0; k < 7; k++) { const sg = BOX(0.32 - k * 0.02, h / 7, 0.32 - k * 0.02, MAT(k % 2 ? "#7a5a3a" : "#8a6a48"), px, py + h / 14, 0, g); sg.rotation.z = -k * 0.03; px += Math.sin(k * 0.03) * h / 7 * 0.5; py += h / 7; }
  for (let k = 0; k < 8; k++) { const l = new THREE.Group(); l.position.set(px, py, 0); l.rotation.y = k / 8 * 6.283 + s; const lf = BOX(2.6, 0.04, 0.5, MAT(k % 2 ? "#2f7a46" : "#3a8a52"), 1.3, -0.3, 0, l); lf.rotation.z = -0.35; g.add(l); } return g; }
[[-8, -6, 7], [8, -8, 8], [-9, -18, 6.5], [9, -20, 7.5], [-7, 2, 6], [7.5, 1, 6.8]].forEach(([x, z, h], i) => palm(ROOF, x, z, h, i));
// Lichterketten
const BULBS = []; { const m = new THREE.MeshBasicMaterial({ color: "#ffe0a0" }); const lines = [[[-9, 5, -4], [9, 5, -4]], [[-9, 5.2, -12], [9, 5.2, -12]], [[-9, 5, -20], [9, 5, -20]], [[-8, 5.5, -4], [-8, 5.5, -22]], [[8, 5.5, -4], [8, 5.5, -22]]];
  lines.forEach(([a, b], li) => { for (let k = 0; k <= 24; k++) { const u = k / 24, s = Math.sin(u * Math.PI); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), m); bl.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - s * 0.8, lerp(a[2], b[2], u)); ROOF.add(bl); BULBS.push(bl); } });
  for (const [x, z] of [[-9, -4], [9, -4], [-9, -12], [9, -12], [-9, -20], [9, -20]]) BOX(0.12, 5.6, 0.12, MAT("#3a3a44"), x, 2.8, z, ROOF);
  for (const [x, z] of [[-4, -8], [4, -16], [0, -4]]) { const l = new THREE.PointLight("#ffc880", 14, 16, 1.6); l.position.set(x, 4.5, z); ROOF.add(l); } }
// DJ-Pult + Laser + Lounge
{ BOX(3, 1.1, 1, MAT("#1a1a22"), 0, 0.55, -24, ROOF); BOX(3.1, 0.12, 1.1, EMI("#ff3aa0", 1.6), 0, 1.12, -24, ROOF); BOX(4, 3, 0.2, EMI("#ff5ab4", 0.6), 0, 2.4, -25.2, ROOF); }
const LASERS = []; for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 60, 0.08), new THREE.MeshBasicMaterial({ color: k % 2 ? "#7a6aff" : "#ff5ab4", transparent: true, opacity: 0.55, fog: false })); l.geometry.translate(0, 30, 0); l.position.set(-1.5 + k, 1.2, -24.5); ROOF.add(l); LASERS.push(l); }
for (let k = 0; k < 6; k++) { const x = k < 3 ? -6.5 : 6.5, z = -6 - (k % 3) * 5; BOX(0.9, 0.35, 1.9, MAT("#f2efe8"), x, 0.3, z, ROOF); BOX(0.85, 0.12, 1.3, MAT(k % 2 ? "#2c4b8c" : "#e86a9a"), x, 0.53, z + 0.2, ROOF); }
// Partyvolk
const CROWD = []; for (let i = 0; i < 46; i++) { const p = person(i + 10); let x, z, mode;
  if (i < 9) { x = -3 + rnd(i, 1) * 6; z = -5 - rnd(i, 2) * 14; mode = "swim"; } else { const side = i % 2 ? 1 : -1; x = side * (5.2 + rnd(i, 3) * 3.5); z = -3 - rnd(i, 4) * 20; mode = rnd(i, 5) < 0.75 ? "dance" : "stand"; if (i > 38) { x = -4 + rnd(i, 6) * 8; z = -22.5 - rnd(i, 7) * 1.2; mode = "dance"; } }
  p.g.position.set(x, 0, z); p.g.rotation.y = Math.atan2(-x, 4 - z) + (rnd(i, 8) - 0.5); p.mode = mode; ROOF.add(p.g); CROWD.push(p); }
POOLW.material.side = THREE.DoubleSide;
// ---------- Hilfen: Gestank-Wolken, Fliegen, Dreck ----------
const FUMES = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: "#9adf3a", transparent: true, opacity: 0.2, depthWrite: false, fog: false }), 90); FUMES.frustumCulled = false; SC.add(FUMES);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3(), _e = new THREE.Euler();
// srcs: [[x,y,z,stärke,radius]] in Weltkoordinaten
function fumes(t, srcs, col = "#9adf3a") { FUMES.material.color.set(col); let k = 0; for (const [x, y, z, a, r] of srcs) { const n = Math.round(30 * a); for (let i = 0; i < n && k < 90; i++, k++) { const u = (t * (0.25 + rnd(i, 3) * 0.2) + rnd(i, 4)) % 1;
  _p.set(x + (rnd(i, 1) - 0.5) * r + Math.sin(t * 1.3 + i) * 0.1 * r, y + u * r * 1.4, z + (rnd(i, 2) - 0.5) * r + Math.cos(t * 1.1 + i) * 0.1 * r); _s.setScalar(r * (0.12 + u * 0.3) * Math.sin(u * Math.PI)); _q.identity(); _m4.compose(_p, _q, _s); FUMES.setMatrixAt(k, _m4); } }
  for (; k < 90; k++) { _m4.makeScale(0, 0, 0); FUMES.setMatrixAt(k, _m4); } FUMES.instanceMatrix.needsUpdate = true; }
const FLIES = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); BOX(0.03, 0.025, 0.045, MAT("#111"), 0, 0, 0, g); const wl = BOX(0.04, 0.004, 0.025, MAT("#dfe8ee", { transparent: true, opacity: 0.7 }), -0.025, 0.012, 0, g), wr = BOX(0.04, 0.004, 0.025, MAT("#dfe8ee", { transparent: true, opacity: 0.7 }), 0.025, 0.012, 0, g); g.userData = { wl, wr }; g.visible = false; SC.add(g); FLIES.push(g); }
function flies(t, c, n, r = 0.45) { FLIES.forEach((f, i) => { f.visible = i < n; if (!f.visible) return; const a = t * (2 + rnd(i, 1) * 2) * (i % 2 ? 1 : -1) + i, rr = r * (0.6 + rnd(i, 2) * 0.6);
  f.position.set(c.x + Math.cos(a) * rr, c.y + Math.sin(t * 3 + i) * 0.15 * r + (rnd(i, 3) - 0.5) * r * 0.6, c.z + Math.sin(a) * rr); f.rotation.y = -a; const fl = Math.sin(t * 90 + i) * 0.6; f.userData.wl.rotation.z = fl; f.userData.wr.rotation.z = -fl; }); }
// Dreck-Flecken (Krusten) + Pilz-Punkte auf einer Figur
function dirtify(p, seed) { const crust = [], fung = []; const add = (par, n, w, h, z0, list, col, s) => { for (let i = 0; i < n; i++) { const b = BOX(w * (0.5 + rnd(i, s) * 0.8), h * (0.5 + rnd(i, s + 1) * 0.8), 0.012, MAT(col), (rnd(i, s + 2) - 0.5) * 0.24, (rnd(i, s + 3) - 0.5) * 0.26, z0, par); b.visible = false; list.push(b); } };
  add(p.head, 6, 0.06, 0.05, 0.156, crust, "#6a4a2a", seed); p.arms.forEach((a, k) => { for (let i = 0; i < 4; i++) { const b = BOX(0.135, 0.05 + rnd(i, seed + k) * 0.05, 0.145, MAT(i % 2 ? "#5a3e22" : "#7a5a34"), 0, -0.45 + rnd(i, seed + 7 + k) * 0.25, 0, a); b.scale.set(1.02, 1, 1.02); b.visible = false; crust.push(b); } });
  add(p.head, 5, 0.025, 0.025, 0.158, fung, "#c8d84a", seed + 30); p.dirt = { crust, fung }; return p; }
function dirtLevel(p, c, f) { p.dirt.crust.forEach((b, i) => (b.visible = i / p.dirt.crust.length < c)); p.dirt.fung.forEach((b, i) => (b.visible = i / p.dirt.fung.length < f)); }
// Hauptfigur (du): oranger Hoodie
const MEOPT = { top: "#f08a3a", pants: "#2a3a5a", hair: "#5a3a22", skin: "#e3b08a" };
// Murat (wie Video 19)
const MUROPT = { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true };
// Hände an der Kamera (Ich-Perspektive)
const HANDS = new THREE.Group(); CAM.add(HANDS); HANDS.visible = false;
const HAND = [-1, 1].map((sd, k) => { const g = new THREE.Group(); g.position.set(sd * 0.17, -0.2, -0.38); HANDS.add(g); BOX(0.1, 0.09, 0.32, MAT(MEOPT.top), 0, 0, 0.22, g); const fa = BOX(0.085, 0.075, 0.26, MAT(MEOPT.skin), 0, 0, -0.06, g); BOX(0.09, 0.04, 0.1, MAT(MEOPT.skin), 0, -0.005, -0.23, g);
  const cr = []; for (let i = 0; i < 6; i++) { const b = BOX(0.03 + rnd(i, k + 3) * 0.035, 0.004, 0.03 + rnd(i, k + 5) * 0.04, MAT(i % 2 ? "#5a3e22" : "#7a5a34"), (rnd(i, k + 1) - 0.5) * 0.06, 0.04, -0.2 + rnd(i, k + 2) * 0.24, g); b.visible = false; cr.push(b); }
  const fg = []; for (let i = 0; i < 5; i++) { const b = BOX(0.014, 0.004, 0.014, MAT("#c8d84a"), (rnd(i, k + 8) - 0.5) * 0.06, 0.041, -0.15 + rnd(i, k + 9) * 0.2, g); b.visible = false; fg.push(b); }
  return { g, cr, fg }; });

// ==================== Party (ROOF): Murat + Mädchen ====================
const MURP = person(3, MUROPT); ROOF.add(MURP.g); const GIRL = person(60, { top: "#e86a9a", pants: "#2a3a5a", hair: "#c4562a", skin: "#f2c9a8", long: true }); ROOF.add(GIRL.g);
const UFOG = new THREE.Fog("#3a6a3a", 0.5, 9);

// ==================== SET 2: Zimmer (x = 1000) ====================
const ROOM = new THREE.Group(); ROOM.position.set(1000, 0, 0); SC.add(ROOM);
{ const wood = ctex(256, 256, (c, w, h) => { c.fillStyle = "#b8895a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = `hsl(30, 40%, ${40 + (y / 32 % 3) * 4}%)`; c.fillRect(0, y + 1, w, 30); c.fillStyle = "#6a4a2a"; c.fillRect(0, y, w, 2); c.fillRect((y * 7) % w, y, 2, 32); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(3, 3);
  PLANE(6, 6, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }), ROOM, 0, 0, 0, 0, -Math.PI / 2); PLANE(6, 6, MAT("#f2f0ea"), ROOM, 0, 2.7, 0, 0, Math.PI / 2);
  const wm = MAT("#a8c4b8"); PLANE(6, 2.7, wm, ROOM, 0, 1.35, 3, Math.PI); PLANE(6, 2.7, wm, ROOM, -3, 1.35, 0, Math.PI / 2); PLANE(6, 2.7, wm, ROOM, 3, 1.35, 0, -Math.PI / 2);
  // Rückwand mit Fenster (x -1.9..-0.3) und Tür (x 1.2..2.2)
  PLANE(1.1, 2.7, wm, ROOM, -2.45, 1.35, -3); PLANE(1.5, 2.7, wm, ROOM, 0.45, 1.35, -3); PLANE(0.8, 2.7, wm, ROOM, 2.6, 1.35, -3); PLANE(1.6, 0.9, wm, ROOM, -1.1, 0.45, -3); PLANE(1.6, 0.5, wm, ROOM, -1.1, 2.45, -3); PLANE(1.0, 0.5, wm, ROOM, 1.7, 2.45, -3);
  for (const [x, y, w, h] of [[-1.1, 0.92, 1.7, 0.08], [-1.1, 2.18, 1.7, 0.08], [-1.9, 1.55, 0.08, 1.3], [-0.3, 1.55, 0.08, 1.3], [-1.1, 1.55, 0.06, 1.3]]) BOX(w, h, 0.12, MAT("#f4f4f0"), x, y, -3, ROOM);
  for (const [x, y, w, h] of [[1.2, 1.1, 0.08, 2.2], [2.2, 1.1, 0.08, 2.2], [1.7, 2.2, 1.08, 0.08]]) BOX(w, h, 0.14, MAT("#f4f4f0"), x, y, -3, ROOM);
  PLANE(1.0, 2.2, MAT("#6a7078"), ROOM, 1.7, 1.1, -4.2); PLANE(1.0, 2.6, MAT("#c8c0b0"), ROOM, 1.7, 1.3, -5.2); PLANE(1.0, 2.6, MAT("#c8c0b0"), ROOM, 1.2, 1.3, -4.1, Math.PI / 2); PLANE(1.0, 2.6, MAT("#c8c0b0"), ROOM, 2.2, 1.3, -4.1, -Math.PI / 2);
  // Bett, Schreibtisch, Poster, Klamottenhaufen
  BOX(1.0, 0.45, 2.1, MAT("#f2efe8"), -2.4, 0.22, 1.6, ROOM); BOX(1.0, 0.12, 1.6, MAT("#3a6aa8"), -2.4, 0.5, 1.85, ROOM); BOX(0.7, 0.14, 0.4, MAT("#f4f4f0"), -2.4, 0.52, 0.75, ROOM);
  BOX(0.7, 0.05, 1.6, MAT("#8a6a4a"), 2.6, 0.75, 1.0, ROOM); for (const z of [0.3, 1.7]) BOX(0.6, 0.73, 0.05, MAT("#6a4e36"), 2.6, 0.37, z, ROOM);
  BOX(0.05, 0.4, 0.65, MAT("#1a1a22"), 2.85, 1.05, 1.0, ROOM); BOX(0.02, 0.34, 0.58, EMI("#3a8aff", 0.6), 2.82, 1.05, 1.0, ROOM);
  const pst = (txt, col, x, y, z, ry) => { const tx = ctex(256, 360, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 54px Nunito"; c.textAlign = "center"; txt.split("|").forEach((s, k) => c.fillText(s, w / 2, 150 + k * 60)); }); PLANE(0.6, 0.84, new THREE.MeshStandardMaterial({ map: tx }), ROOM, x, y, z, ry); };
  pst("GYM|MODE", "#c0392b", -2.98, 1.7, 0.2, Math.PI / 2); pst("NO|PAIN", "#2a3a5a", 2.98, 1.75, -0.6, -Math.PI / 2); pst("HAMBURG", "#2b8a80", -2.98, 1.7, 2.2, Math.PI / 2);
  for (let i = 0; i < 9; i++) BOX(0.3 + rnd(i, 1) * 0.3, 0.06, 0.25 + rnd(i, 2) * 0.2, MAT(CLO[i % 10]), -1.4 + rnd(i, 3) * 0.8, 0.03 + i * 0.04, 2.3 + rnd(i, 4) * 0.4, ROOM).rotation.y = rnd(i, 5) * 3; }
const RSKY = skyline(ROOM, -1, -3, 300, 800, 50, false, 33);
const ROOML = new THREE.PointLight("#fff2dc", 16, 10, 1.4); ROOML.position.set(0, 2.4, 0.5); ROOM.add(ROOML);
const MURR = person(3, MUROPT); ROOM.add(MURR.g); const MOM = person(40, { top: "#e8c8e8", pants: "#4a4a5a", hair: "#2a1d18", skin: "#e3b08a", bun: true }); ROOM.add(MOM.g);
// dein Körper (ohne Kopf) zum Runterschauen auf die Füße
const MEBODY = person(1, MEOPT); MEBODY.head.visible = false; ROOM.add(MEBODY.g); const SOCKS = [-0.13, 0.13].map((x) => BOX(0.18, 0.1, 0.34, MAT("#e8e0a0"), x, 0.05, 0.14, MEBODY.g));

// ==================== SET 3: Bad (x = 2000) ====================
const BATH = new THREE.Group(); BATH.position.set(2000, 0, 0); SC.add(BATH);
const TILE = ctex(256, 256, (c, w, h) => { c.fillStyle = "#e8f0f2"; c.fillRect(0, 0, w, h); c.fillStyle = "#b8c8cc"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } }); TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping; TILE.repeat.set(4, 3);
{ const tm = new THREE.MeshStandardMaterial({ map: TILE, roughness: 0.4 }); const fl = ctex(256, 256, (c, w, h) => { c.fillStyle = "#5a6a78"; c.fillRect(0, 0, w, h); c.fillStyle = "#4a5866"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3);
  for (const zz of [0, -3.0]) { PLANE(3, 3, new THREE.MeshStandardMaterial({ map: fl, roughness: 0.5 }), BATH, 0, 0, zz, 0, -Math.PI / 2); PLANE(3, 3, MAT("#f4f6f8"), BATH, 0, 2.6, zz, 0, Math.PI / 2); PLANE(3, 2.6, tm, BATH, -1.5, 1.3, zz, Math.PI / 2); PLANE(3, 2.6, tm, BATH, 1.5, 1.3, zz, -Math.PI / 2); }
  PLANE(3, 2.6, tm, BATH, 0, 1.3, 1.5, Math.PI); PLANE(3, 2.6, tm, BATH, 0, 1.3, -4.5);
  // Spiegelwand bei z = -1.5 mit Loch (Spiegel x -1.05..-0.15, y 1.0..2.1)
  for (const [x, y, w, h] of [[-1.275, 1.3, 0.45, 2.6], [0.675, 1.3, 1.65, 2.6], [-0.6, 0.5, 0.9, 1.0], [-0.6, 2.35, 0.9, 0.5]]) for (const ry of [0, Math.PI]) PLANE(w, h, tm, BATH, x, y, -1.5 + (ry ? -0.01 : 0.01), ry);
  BOX(0.98, 0.05, 0.05, MAT("#c8ccd0"), -0.6, 2.1, -1.49, BATH); BOX(0.98, 0.05, 0.05, MAT("#c8ccd0"), -0.6, 1.0, -1.49, BATH); BOX(0.05, 1.15, 0.05, MAT("#c8ccd0"), -1.07, 1.55, -1.49, BATH); BOX(0.05, 1.15, 0.05, MAT("#c8ccd0"), -0.13, 1.55, -1.49, BATH);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.4 })); gl.position.set(-0.6, 1.55, -1.5); BATH.add(gl);
  // Waschbecken (vorne + gespiegelt)
  for (const s of [1, -1]) { BOX(0.7, 0.15, 0.45, MAT("#f8f8f8"), -0.6, 0.85, -1.5 + s * 0.25, BATH); BOX(0.08, 0.2, 0.08, MAT("#c8ccd0"), -0.6, 1.0, -1.5 + s * 0.42, BATH); BOX(0.2, 0.8, 0.2, MAT("#f0f0f0"), -0.6, 0.4, -1.5 + s * 0.2, BATH); }
  // Dusche vorne rechts (x 0.5..1.5, z -1.45..-0.4): Wanne, Brause, Glastür (dreht sich zu)
  BOX(1.0, 0.08, 1.05, MAT("#f4f6f8"), 1.0, 0.04, -0.92, BATH); BOX(0.04, 0.9, 0.04, MAT("#c8ccd0"), 1.4, 1.75, -1.35, BATH); BOX(0.2, 0.03, 0.2, MAT("#c8ccd0"), 1.32, 2.2, -1.28, BATH);
  for (const [x, z, w, d] of [[0.5, -0.92, 0.04, 1.05]]) BOX(w, 2.0, d, MAT("#d8eef4", { transparent: true, opacity: 0.25, roughness: 0.05 }), x, 1.04, z, BATH);
  BATH.userData.door = new THREE.Group(); BATH.userData.door.position.set(0.5, 0, -0.4); BATH.add(BATH.userData.door); BOX(1.0, 2.0, 0.03, MAT("#d8eef4", { transparent: true, opacity: 0.3, roughness: 0.05 }), 0.5, 1.04, 0, BATH.userData.door); BOX(0.04, 0.3, 0.06, MAT("#c8ccd0"), 0.9, 1.1, 0.03, BATH.userData.door); for (const [x, y, w, h] of [[0.02, 1.04, 0.04, 2.0], [0.98, 1.04, 0.04, 2.0], [0.5, 2.03, 1.0, 0.04], [0.5, 0.05, 1.0, 0.04]]) BOX(w, h, 0.05, MAT("#b8c0c8", { metalness: 0.5, roughness: 0.3 }), x, y, 0, BATH.userData.door);
  BOX(0.3, 0.06, 0.15, MAT("#f4c430"), 1.25, 1.2, -1.42, BATH); BOX(0.1, 0.22, 0.08, MAT("#3a8acc"), 1.2, 1.34, -1.42, BATH); }
const BATHL = new THREE.PointLight("#fff8ee", 10, 8, 1.4); BATHL.position.set(-0.3, 2.3, 0); BATH.add(BATHL); const BATHL2 = new THREE.PointLight("#fff8ee", 8, 8, 1.4); BATHL2.position.set(-0.6, 2.3, -3); BATH.add(BATHL2);
// Spiegelbild (du)
const ME = dirtify(person(1, MEOPT), 5); ME.g.position.set(-0.6, 0, -2.3); BATH.add(ME.g);
const SETS = { ROOF, ROOM, BATH };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
