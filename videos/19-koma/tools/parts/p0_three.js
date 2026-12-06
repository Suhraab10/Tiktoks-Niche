// ===== Video 19: Low-Poly-3D (Three.js) – Koma: Dachparty, Intensivstation, MRT, Tennis-Traum =====
// Stil wie Video 18: flach schattierte Low-Poly-Formen, Klötzchen-Menschen mit einfachem Gesicht, Tilt-Shift + Grading in 2D.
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
// ---------- Bett (Ich-Perspektive: Decke, Hände, Fußteil mit Lämpchen) ----------
function makeBed(par, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  BOX(1.1, 0.5, 2.3, MAT("#d8dde2"), 0, 0.35, 0, g); BOX(1.2, 0.08, 2.4, MAT("#9aa4ae"), 0, 0.62, 0, g);
  // Decke mit Falten
  const dg = new THREE.PlaneGeometry(1.25, 1.9, 14, 18); dg.rotateX(-Math.PI / 2); const p = dg.attributes.position;
  for (let i = 0; i < p.count; i++) { const xx = p.getX(i), zz = p.getZ(i); let y = 0.16 * Math.exp(-Math.pow(xx / 0.32, 2)) + 0.05 * Math.sin(zz * 9 + xx * 4) * (rnd(i, 3) * 0.5 + 0.5) + (rnd(i, 4) - 0.5) * 0.025; if (Math.abs(xx) > 0.55) y -= (Math.abs(xx) - 0.55) * 1.6; p.setY(i, y); } dg.computeVertexNormals();
  const dk = new THREE.Mesh(dg, MAT("#a9c3e2")); dk.position.set(0, 0.74, 0.12); dk.castShadow = dk.receiveShadow = true; g.add(dk);
  BOX(1.0, 0.18, 0.5, MAT("#f2f4f6"), 0, 0.82, -1.0, g);
  // Hände auf der Decke
  for (const sx of [-0.32, 0.3]) { const h = BOX(0.13, 0.07, 0.2, MAT("#c98f68"), sx, 0.92, 0.12, g); h.rotation.y = sx * 0.6; BOX(0.15, 0.08, 0.18, MAT("#a9c3e2"), sx * 1.05, 0.9, -0.05, g); }
  // Fußteil + Lämpchen
  BOX(1.1, 0.42, 0.08, MAT("#e6e9ec"), 0, 0.84, 1.18, g); BOX(0.5, 0.12, 0.02, MAT("#1a2228"), 0, 0.95, 1.135, g);
  for (let k = 0; k < 4; k++) BOX(0.08, 0.06, 0.02, EMI("#7dffb0", 1.4), -0.15 + k * 0.1, 0.95, 1.125, g);
  // Seitengitter
  for (const sx of [0.62]) { BOX(0.04, 0.04, 1.1, MAT("#c8ced4"), sx, 1.05, -0.3, g); for (let k = 1; k < 4; k++) BOX(0.03, 0.3, 0.03, MAT("#c8ced4"), sx, 0.9, -0.8 + k * 0.33, g); }
  return g; }
// Monitor mit EKG (Canvas wird pro Frame neu gezeichnet)
const ECG = ctex(320, 240, () => {});
function drawECG(t, bpm = 78, red = 0) { redraw(ECG, (c, w, h) => { c.fillStyle = "#06120e"; c.fillRect(0, 0, w, h); c.lineWidth = 3;
  const rows = [["#4dff7a", bpm, 0.8], ["#3ad6ff", 97, 0.4], ["#ffe14a", 14, 0.25]];
  rows.forEach(([col, val, amp], r) => { const y0 = 40 + r * 70; c.strokeStyle = col; c.beginPath();
    for (let x = 0; x < 220; x += 2) { const ph = ((x / 220) * 3 + t * (bpm / 60)) % 1; let y = 0; if (r === 0) y = ph > 0.42 && ph < 0.46 ? -1 : ph > 0.46 && ph < 0.5 ? 0.5 : Math.sin(ph * 30) * 0.03; else y = Math.sin(ph * 6.283) * 0.6; x ? c.lineTo(x + 6, y0 - y * 26 * amp * 2) : c.moveTo(x + 6, y0 - y * 26 * amp * 2); }
    c.stroke(); c.fillStyle = col; c.font = "900 44px Nunito"; c.textAlign = "right"; c.fillText(String(Math.round(val)), w - 10, y0 + 16); });
  if (red > 0) { c.fillStyle = `rgba(255,40,40,${red * 0.5})`; c.fillRect(0, 0, w, h); } }); }
function makeMonitor(par, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g);
  BOX(0.06, y, 0.06, MAT("#b8c0c8"), 0, y / 2, 0, g); BOX(0.6, 0.48, 0.12, MAT("#d8dde2"), 0, y + 0.2, 0, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.39), new THREE.MeshBasicMaterial({ map: ECG, toneMapped: false })); s.position.set(0, y + 0.2, 0.065); g.add(s); return g; }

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
// Balkon (Startpunkt): Plattform 6 m hoch hinter dem Pool, Glasreling
const BALC = new THREE.Group(); ROOF.add(BALC);
BOX(8, 0.3, 4, MAT("#e8e4dc"), 0, 5.85, 5.2, BALC); BOX(8, 6, 0.4, MAT("#d6d0c4"), 0, 3, 7.4, BALC);
for (const px of [-3.8, 3.8]) BOX(0.3, 5.9, 0.3, MAT("#e8e4dc"), px, 2.95, 3.4, BALC);
BOX(8, 0.08, 0.08, MAT("#f4f2ee"), 0, 7.0, 3.3, BALC); { const gl = new THREE.Mesh(new THREE.BoxGeometry(8, 1.0, 0.04), new THREE.MeshStandardMaterial({ color: "#cfe9ee", transparent: true, opacity: 0.18, roughness: 0.1 })); gl.position.set(0, 6.5, 3.3); BALC.add(gl); }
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
// Kumpel auf dem Balkon (Bart, grinst)
const BRO = person(3, { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true }); BRO.g.position.set(-1.1, 6.0, 4.6); BRO.g.rotation.y = 0.9; ROOF.add(BRO.g);
const BRO2 = person(7, { top: "#d94a3a" }); BRO2.g.position.set(1.4, 6.0, 4.9); BRO2.g.rotation.y = -0.7; ROOF.add(BRO2.g);
// Gesichter, die von oben auf dich schauen (nach dem Sturz)
const LOOKERS = []; for (let i = 0; i < 4; i++) { const p = person(30 + i, i === 0 ? { top: "#f4f2ee", hair: "#1d1410", skin: "#b07a52", beard: true } : {}); p.g.visible = false; ROOF.add(p.g); LOOKERS.push(p); }
const ROOFSKY = skyline(ROOF, 0, -20, 650, 1500, 80, true, 11);
// Traum-Bett am Pool
const DBED = makeBed(ROOF, -5.6, 2.5, Math.PI); const DMON = makeMonitor(ROOF, -4.6, 1.3, 1.6, Math.PI + 0.5);

// ==================== SET 2: Intensivstation (x = 1000) ====================
const HOSP = new THREE.Group(); HOSP.position.set(1000, 0, 0); SC.add(HOSP);
{ const flo = ctex(256, 256, (c, w, h) => { c.fillStyle = "#c4c9cc"; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(120,130,140,${0.08 + rnd(k, 2) * 0.08})`; c.fillRect(rnd(k, 3) * w, rnd(k, 4) * h, 4 + rnd(k, 5) * 20, 3); } c.fillStyle = "#b0b6ba"; c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, h); }); flo.wrapS = flo.wrapT = THREE.RepeatWrapping; flo.repeat.set(5, 5);
  PLANE(8, 9, new THREE.MeshStandardMaterial({ map: flo, roughness: 0.5 }), HOSP, 0, 0, 0, 0, -Math.PI / 2);
  const ceil = ctex(256, 256, (c, w, h) => { c.fillStyle = "#eceef0"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8ccd0"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } for (let k = 0; k < 300; k++) { c.fillStyle = "#d8dce0"; c.fillRect(rnd(k, 1) * w, rnd(k, 2) * h, 2, 2); } }); ceil.wrapS = ceil.wrapT = THREE.RepeatWrapping; ceil.repeat.set(4, 4);
  PLANE(8, 9, new THREE.MeshStandardMaterial({ map: ceil, roughness: 0.9 }), HOSP, 0, 3.0, 0, 0, Math.PI / 2);
  const wm = MAT("#c9d4de"); PLANE(8, 3, wm, HOSP, 0, 1.5, -4.5); PLANE(8, 3, wm, HOSP, 0, 1.5, 4.5, Math.PI); PLANE(9, 3, wm, HOSP, -4, 1.5, 0, Math.PI / 2); PLANE(9, 3, wm, HOSP, 4, 1.5, 0, -Math.PI / 2);
  BOX(8, 0.15, 0.04, MAT("#8a98a8"), 0, 0.08, -4.48, HOSP); BOX(0.04, 0.15, 9, MAT("#8a98a8"), -3.98, 0.08, 0, HOSP); BOX(0.04, 0.15, 9, MAT("#8a98a8"), 3.98, 0.08, 0, HOSP); }
// Deckenlicht
const CEIL_L = BOX(1.2, 0.04, 0.6, EMI("#ffffff", 1.2), 0, 2.97, -0.6, HOSP); const ROOML = new THREE.PointLight("#f4f8ff", 22, 14, 1.4); ROOML.position.set(0, 2.6, 0); HOSP.add(ROOML);
// Fenster mit Skyline (vor dem Bett)
const WINSKY = new THREE.Group(); HOSP.add(WINSKY);
BOX(3.2, 0.12, 0.2, MAT("#e8ecf0"), 0.4, 0.95, -4.42, HOSP); BOX(3.2, 0.12, 0.2, MAT("#e8ecf0"), 0.4, 2.65, -4.42, HOSP); for (const x of [-1.2, 0.4, 2.0]) BOX(0.1, 1.8, 0.16, MAT("#e8ecf0"), x, 1.8, -4.42, HOSP);
const WINHOLE = PLANE(3.0, 1.6, new THREE.MeshBasicMaterial({ color: "#000000" }), HOSP, 0.4, 1.8, -4.49); WINHOLE.visible = false;
// Fenster: die Wand bekommt ein Loch durch eine eigene Wandstückelung
{ HOSP.children.filter((o) => o.geometry && o.geometry.type === "PlaneGeometry" && Math.abs(o.position.z + 4.5) < 0.01 && o.position.y === 1.5).forEach((o) => HOSP.remove(o));
  const wm = MAT("#c9d4de"); PLANE(2.9, 3, wm, HOSP, -2.55, 1.5, -4.5); PLANE(1.6, 3, wm, HOSP, 3.2, 1.5, -4.5); PLANE(3.2, 1.0, wm, HOSP, 0.4, 0.5, -4.5); PLANE(3.2, 0.35, wm, HOSP, 0.4, 2.82, -4.5); }
const HSKY_N = skyline(HOSP, 0, -4.5, 400, 1000, 60, true, 21), HSKY_D = skyline(HOSP, 0, -4.5, 400, 1000, 60, false, 21);
// Uhr, Tafel
{ const ck = ctex(128, 128, () => {}); HOSP.userData.clock = ck; const cm = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ map: ck })); cm.position.set(-2.2, 2.4, -4.47); HOSP.add(cm);
  const bd = ctex(512, 320, (c, w, h) => { c.fillStyle = "#f6f8fa"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a5aa8"; c.fillRect(0, 0, w, 54); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("INTENSIV · ZIMMER 4", 18, 38); c.fillStyle = "#3a4a5a"; c.font = "700 26px Nunito"; ["Pflege: Sandra", "Arzt: Dr. Kaya", "Besuch: 14–18 Uhr", "Ziel: Atmung stabil"].forEach((s, k) => c.fillText(s, 20, 100 + k * 50)); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.75), new THREE.MeshBasicMaterial({ map: bd })); b.position.set(-3.95, 1.7, -1.6); b.rotation.y = Math.PI / 2; HOSP.add(b); }
const HBED = makeBed(HOSP, 0, 0.6, Math.PI); const HMON = makeMonitor(HOSP, 1.15, 1.4, -0.1, Math.PI + 0.6);
// Infusionsständer
{ BOX(0.04, 2.0, 0.04, MAT("#c0c6cc"), -0.8, 1.0, 1.8, HOSP); const bag = BOX(0.18, 0.28, 0.06, MAT("#dff0ff", { transparent: true, opacity: 0.8 }), -0.8, 1.9, 1.8, HOSP); }
// Nachttisch + Handy
BOX(0.55, 0.7, 0.45, MAT("#8a6a4a"), 1.05, 0.35, 0.85, HOSP); BOX(0.6, 0.05, 0.5, MAT("#6a4e36"), 1.05, 0.72, 0.85, HOSP);
const PHONETEX = ctex(360, 720, () => {});
const PHONE = new THREE.Group(); PHONE.position.set(1.02, 0.76, 0.85); PHONE.rotation.set(-Math.PI / 2, 0, -1.0); HOSP.add(PHONE);
BOX(0.16, 0.32, 0.015, MAT("#111"), 0, 0, 0, PHONE); { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.3), new THREE.MeshBasicMaterial({ map: PHONETEX, toneMapped: false })); s.position.z = 0.009; PHONE.add(s); }
// Stuhl
{ BOX(0.5, 0.08, 0.5, MAT("#3a6a8a"), -1.25, 0.48, 0.3, HOSP); BOX(0.5, 0.55, 0.08, MAT("#3a6a8a"), -1.25, 0.8, 0.55, HOSP); for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) BOX(0.04, 0.46, 0.04, MAT("#8a9098"), -1.25 + dx, 0.23, 0.3 + dz, HOSP); }
// Figuren: Mama, Arzt, Kumpel
const MOM = person(40, { top: "#e8c8e8", pants: "#4a4a5a", hair: "#2a1d18", skin: "#e3b08a", bun: true, tears: true }); HOSP.add(MOM.g);
const DOC = person(41, { coat: true, top: "#5a8ab0", pants: "#3a4a6a", hair: "#3a2a20", skin: "#c98f68" }); HOSP.add(DOC.g);
const BROH = person(3, { top: "#1d1d24", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true, tears: true }); HOSP.add(BROH.g);
const PEN = new THREE.PointLight("#fff6e0", 0, 3, 1.5); HOSP.add(PEN);
const PENTIP = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); HOSP.add(PENTIP);

// ==================== SET 3: MRT (x = 2000) ====================
const MRI = new THREE.Group(); MRI.position.set(2000, 0, 0); SC.add(MRI);
{ const wm = MAT("#dfe3e8"); PLANE(10, 10, MAT("#b8bec4"), MRI, 0, 0, 0, 0, -Math.PI / 2); PLANE(10, 3.2, wm, MRI, 0, 1.6, -5); PLANE(10, 3.2, wm, MRI, 0, 1.6, 5, Math.PI); PLANE(10, 3.2, wm, MRI, -5, 1.6, 0, Math.PI / 2); PLANE(10, 3.2, wm, MRI, 5, 1.6, 0, -Math.PI / 2); PLANE(10, 10, MAT("#f0f2f4"), MRI, 0, 3.2, 0, 0, Math.PI / 2); }
// Röhre: Ring entlang z, Patient liegt auf der Liege, Kopf in der Röhre
const TUBE = new THREE.Group(); TUBE.position.set(0, 1.2, -1.5); MRI.add(TUBE);
{ const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 40, 1, true), MAT("#f4f6f8", { side: THREE.DoubleSide })); outer.rotation.x = Math.PI / 2; TUBE.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.82, 40, 1, true), MAT("#aab2bc", { side: THREE.BackSide, emissive: "#6a7a8a", emissiveIntensity: 0.1 })); inner.rotation.x = Math.PI / 2; TUBE.add(inner);
  for (const z of [-0.9, 0.9]) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 1.4, 40), MAT("#eef0f2", { side: THREE.DoubleSide })); ring.position.z = z; TUBE.add(ring); const led = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.012, 6, 40), new THREE.MeshBasicMaterial({ color: "#6ad8ff" })); led.position.z = z * 1.002; TUBE.add(led); }
  BOX(0.7, 0.1, 3.2, MAT("#d8dde2"), 0, 0.72, 1.0, MRI); BOX(0.6, 0.7, 1.6, MAT("#c8ced4"), 0, 0.35, 1.8, MRI); }
const TUBEL = new THREE.PointLight("#e8f4ff", 1.2, 3, 1.6); TUBEL.position.set(0, 1.45, -1.5); MRI.add(TUBEL);
// Kontrollraum hinter Glas (z = -5 Wand → dahinter Raum)
const CTRL = new THREE.Group(); CTRL.position.set(0, 0, -8.5); MRI.add(CTRL);
{ PLANE(10, 7, MAT("#9aa2aa"), CTRL, 0, 0, 0, 0, -Math.PI / 2); PLANE(10, 3.2, MAT("#5a646e"), CTRL, 0, 1.6, -3.4); PLANE(10, 7, MAT("#6a747e"), CTRL, 0, 3.2, 0, 0, Math.PI / 2);
  BOX(5, 0.9, 1.0, MAT("#cdd2d8"), 0, 0.45, -1.4, CTRL); }
const BRAIN = ctex(512, 320, () => {});
function drawBrain(act, t) { redraw(BRAIN, (c, w, h) => { c.fillStyle = "#050608"; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 2; k++) { const cx = 128 + k * 256, cy = 150; c.save(); c.translate(cx, cy);
    c.fillStyle = "#3a3e44"; c.beginPath(); c.ellipse(0, 0, 92, 118, 0, 0, 7); c.fill(); c.fillStyle = "#5a5e66"; c.beginPath(); c.ellipse(0, 0, 80, 104, 0, 0, 7); c.fill();
    c.strokeStyle = "#2a2e34"; c.lineWidth = 4; for (let q = 0; q < 9; q++) { c.beginPath(); c.moveTo(-70 + q * 17, -90 + (q % 3) * 10); c.bezierCurveTo(-60 + q * 17, -30, -80 + q * 17, 30, -66 + q * 17, 90 - (q % 2) * 15); c.stroke(); }
    c.fillStyle = "#1a1c20"; c.beginPath(); c.ellipse(0, 0, 10, 40, 0, 0, 7); c.fill();
    if (act > 0) { const pulse = 0.85 + 0.15 * Math.sin(t * 8); for (const [bx, by, br] of [[-34, -56, 30], [30, -60, 26], [-8, -78, 22]]) { const g = c.createRadialGradient(bx, by, 0, bx, by, br * 1.6 * act); g.addColorStop(0, `rgba(255,240,120,${act * pulse})`); g.addColorStop(0.4, `rgba(255,140,30,${act * 0.9 * pulse})`); g.addColorStop(1, "rgba(255,60,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(bx, by, br * 1.6 * act + 1, 0, 7); c.fill(); } }
    c.restore(); }
  c.fillStyle = "#7a8a9a"; c.font = "700 18px Nunito"; c.fillText("fMRT · MOTORISCHE VORSTELLUNG", 14, 304); }); }
const SCREENS = []; for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(-1.6 + k * 1.6, 1.45, -1.55); g.rotation.x = -0.08; CTRL.add(g); BOX(1.4, 0.88, 0.06, MAT("#22262c"), 0, 0, 0, g); BOX(0.08, 0.5, 0.08, MAT("#3a3e44"), 0, -0.6, 0, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.8), new THREE.MeshBasicMaterial({ map: k === 1 ? BRAIN : ECG, toneMapped: false })); s.position.z = 0.035; g.add(s); SCREENS.push(s); }
const CTRLL = new THREE.PointLight("#bcd8ff", 10, 10, 1.4); CTRLL.position.set(0, 2.6, 0); CTRL.add(CTRLL);
const DOC2 = person(41, { coat: true, top: "#5a8ab0", pants: "#3a4a6a", hair: "#3a2a20", skin: "#c98f68" }); DOC2.g.position.set(-0.6, 0, -0.6); CTRL.add(DOC2.g);
const MOM2 = person(40, { top: "#e8c8e8", pants: "#4a4a5a", hair: "#2a1d18", skin: "#e3b08a", bun: true, tears: true }); MOM2.g.position.set(0.9, 0, -0.2); CTRL.add(MOM2.g);
// Glasscheibe (Wand mit Fenster)
{ const wm = MAT("#dfe3e8"); PLANE(3, 3.2, wm, MRI, -3.5, 1.6, -5.02); PLANE(3, 3.2, wm, MRI, 3.5, 1.6, -5.02); PLANE(4, 1.0, wm, MRI, 0, 0.5, -5.02); PLANE(4, 0.7, wm, MRI, 0, 2.85, -5.02);
  MRI.children.filter((o) => o.geometry && o.geometry.type === "PlaneGeometry" && Math.abs(o.position.z + 5) < 0.001 && o.position.y === 1.6).forEach((o) => MRI.remove(o));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.5), new THREE.MeshStandardMaterial({ color: "#bcd8e8", transparent: true, opacity: 0.12, roughness: 0.05 })); gl.position.set(0, 1.75, -5.0); MRI.add(gl); }

// ==================== SET 4: Tennis-Traum (x = 3000) ====================
const TEN = new THREE.Group(); TEN.position.set(3000, 0, 0); SC.add(TEN);
{ const ct = ctex(512, 1024, (c, w, h) => { c.fillStyle = "#3f9a5a"; c.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? "#3a9054" : "#44a260"; c.fillRect(0, k * 64, w, 64); } c.strokeStyle = "#f4f6f2"; c.lineWidth = 8; const L = 80, R = w - 80, T0 = 60, B = h - 60; c.strokeRect(L, T0, R - L, B - T0); c.beginPath(); c.moveTo(L + 60, T0); c.lineTo(L + 60, B); c.moveTo(R - 60, T0); c.lineTo(R - 60, B); const s1 = T0 + (B - T0) * 0.25, s2 = T0 + (B - T0) * 0.75; c.moveTo(L + 60, s1); c.lineTo(R - 60, s1); c.moveTo(L + 60, s2); c.lineTo(R - 60, s2); c.moveTo(w / 2, s1); c.lineTo(w / 2, s2); c.stroke(); });
  PLANE(60, 90, MAT("#3a8a50"), TEN, 0, -0.01, 0, 0, -Math.PI / 2); PLANE(11, 24, new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 }), TEN, 0, 0, 0, 0, -Math.PI / 2);
  BOX(12.8, 0.9, 0.04, MAT("#f4f6f2", { transparent: true, opacity: 0.85 }), 0, 0.45, 0, TEN); BOX(12.8, 0.08, 0.06, MAT("#ffffff"), 0, 0.92, 0, TEN); for (const x of [-6.4, 6.4]) BOX(0.1, 1.07, 0.1, MAT("#2a3a2a"), x, 0.53, 0, TEN); }
// Tribünen + Zuschauer (instanziert)
{ const n = 2600, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.75, 0.4), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), n), m = new THREE.Matrix4(), col = new THREE.Color(); let k = 0;
  const stand = (cx, cz, ry, len, rows) => { const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; TEN.add(g); for (let r = 0; r < rows; r++) BOX(len, 0.6, 1.0, MAT(r % 2 ? "#5a6a7a" : "#4a5a6a"), 0, 1.4 + r * 0.6, -r * 1.0, g);
    BOX(len, 1.4, 0.3, MAT("#1f4a32"), 0, 0.7, 0.6, g); g.updateMatrixWorld(true);
    for (let r = 0; r < rows; r++) for (let x = -len / 2 + 0.4; x < len / 2 - 0.3 && k < n; x += 0.62) { if (rnd(k, 9) < 0.08) { k++; continue; } const p = V3(x, 1.4 + r * 0.6 + 0.65, -r * 1.0); p.applyMatrix4(g.matrix); m.makeRotationY(ry); m.setPosition(p.x, p.y, p.z); im.setMatrixAt(k, m); col.set(CLO[Math.floor(rnd(k, 3) * 10)]); im.setColorAt(k, col); k++; } };
  stand(0, -22, 0, 30, 14); stand(-14, 0, Math.PI / 2, 40, 12); stand(14, 0, -Math.PI / 2, 40, 12); stand(0, 22, Math.PI, 30, 14); im.count = k; im.castShadow = false; TEN.add(im);
  const sb = ctex(512, 200, (c, w, h) => { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.font = "900 46px Nunito"; c.fillText("DU", 30, 80); c.fillText("GEGNER", 30, 160); c.fillStyle = "#ffffff"; c.textAlign = "right"; c.fillText("6  4  5", w - 30, 80); c.fillText("3  6  5", w - 30, 160); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.3), new THREE.MeshBasicMaterial({ map: sb, toneMapped: false })); s.position.set(0, 13, -30.5); TEN.add(s); BOX(6.4, 2.6, 0.3, MAT("#22262c"), 0, 13, -30.7, TEN); }
const OPP = person(55, { top: "#2e7fc2", pants: "#f4f2ee" }); OPP.g.position.set(1.5, 0, -11); TEN.add(OPP.g);
const BALL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), MAT("#e8ff3a", { emissive: "#a8c020", emissiveIntensity: 0.5 })); TEN.add(BALL);
// Schläger + Arm an der Kamera
const RACK = new THREE.Group(); CAM.add(RACK); RACK.scale.setScalar(0.8); { const arm = BOX(0.1, 0.1, 0.55, MAT("#c98f68"), 0, 0, 0.15, RACK); BOX(0.11, 0.11, 0.2, MAT("#f4f2ee"), 0, 0, 0.42, RACK); BOX(0.035, 0.035, 0.35, MAT("#1a1a1a"), 0, 0, -0.25, RACK);
  const fr = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 6, 20), MAT("#e8452a")); fr.scale.set(1, 1.3, 1); fr.position.set(0, 0, -0.6); fr.rotation.x = Math.PI / 2; RACK.add(fr);
  const net = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), MAT("#f4f2ee", { transparent: true, opacity: 0.35, side: THREE.DoubleSide })); net.scale.set(1, 1.3, 1); net.position.copy(fr.position); net.rotation.x = Math.PI / 2; RACK.add(net); }
RACK.visible = false;
const TENSUN = new THREE.DirectionalLight("#fff2dc", 0); TENSUN.position.set(3010, 30, 12); TENSUN.target.position.set(3000, 0, 0); SC.add(TENSUN); SC.add(TENSUN.target);
const SETS = { ROOF, HOSP, MRI, TEN };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
