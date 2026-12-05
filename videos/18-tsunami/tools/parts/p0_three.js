// ===== Video 18: Low-Poly-3D (Three.js) – Kreuzfahrt-Deck, Tsunami =====
// Stil: flach schattierte Low-Poly-Formen, warmes tiefes Sonnenlicht mit langen weichen Schatten, Pastell-Himmel, Dunst, Tilt-Shift (2D-Nachbearbeitung).
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.25; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.1, 30000);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const SEA_Y = -22;
// ---------- Licht ----------
const HEMI = new THREE.HemisphereLight("#cfe2ff", "#a07a58", 1.0); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#ffe0b0", 2.8); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 400 }); SUNL.shadow.bias = -0.0006; SUNL.shadow.normalBias = 0.03; SC.add(SUNL); SC.add(SUNL.target);
const SUNDIR = V3(-0.55, 0.32, 0.77).normalize();
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#4f9ae8") }, hor: { value: new THREE.Color("#fff3dc") }, dark: { value: 0 } };
const SKY = new THREE.Mesh(new THREE.SphereGeometry(20000, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.55)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" }));
SC.add(SKY);
const SC_FOG = new THREE.Fog("#e9e2d4", 400, 14000); SC.fog = SC_FOG;
const CLOUDS = new THREE.Group(); SC.add(CLOUDS);
for (let i = 0; i < 16; i++) { const a = rnd(i, 1) * 6.28, d = 5000 + rnd(i, 2) * 6000; const g = new THREE.Group(); for (let q = 0; q < 5; q++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#fbf6ee", transparent: true, opacity: 0.75, fog: false })); m.scale.set(500 + rnd(i * 7 + q, 3) * 500, 160 + rnd(i * 7 + q, 4) * 120, 300 + rnd(i * 7 + q, 5) * 300); m.position.set((q - 2) * 450, rnd(i * 7 + q, 6) * 120, rnd(i * 7 + q, 8) * 200); g.add(m); }
  g.position.set(Math.cos(a) * d, 900 + rnd(i, 3) * 1200, Math.sin(a) * d); g.lookAt(0, g.position.y, 0); CLOUDS.add(g); }
// ---------- Meer (Low-Poly, bewegt) ----------
const SEAG = new THREE.PlaneGeometry(2400, 2400, 70, 70); SEAG.rotateX(-Math.PI / 2);
const SEA0 = SEAG.attributes.position.array.slice();
const SEAM = new THREE.Mesh(SEAG, new THREE.MeshStandardMaterial({ color: "#2f7894", roughness: 0.35, metalness: 0.05, flatShading: true })); SEAM.position.y = SEA_Y; SEAM.receiveShadow = true; SC.add(SEAM);
const SEAFAR = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2), MAT("#3a7f98", { roughness: 0.5 })); SEAFAR.position.y = SEA_Y - 0.6; SC.add(SEAFAR);
function updateSea(t) { const p = SEAG.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = SEA0[i], z = SEA0[i + 2]; let y = Math.sin(x * 0.045 + t * 0.9) * 0.9 + Math.sin(z * 0.06 - t * 1.1 + x * 0.02) * 0.7 + (rnd(i, 9) - 0.5) * 0.5; if (WAVE_STATE.hw > 0) { const d = (x + SEAM.position.x - WAVE_STATE.xw) / (WAVE_STATE.hw * 0.7); y -= WAVE_STATE.hw * 0.07 * Math.exp(-(d + 0.6) * (d + 0.6)) ; y += Math.sin(z * 0.08 + t * 3) * Math.exp(-(d + 0.4) * (d + 0.4)) * 1.5; } p[i + 1] = y; } SEAG.attributes.position.needsUpdate = true; SEAG.computeVertexNormals(); }
// ---------- Schiff ----------
const SHIP = new THREE.Group(); SC.add(SHIP);
// Rumpf (sieht man über die Reling nach unten)
BOX(34, 21, 260, MAT("#f2efe8"), 0, -11, -50, SHIP); BOX(34.4, 2.2, 260.4, MAT("#24426a"), 0, -21.2, -50, SHIP);
for (let k = 0; k < 40; k++) BOX(0.2, 1.1, 2.4, MAT("#2a3644"), 17.05, -4 - (k % 4) * 4, -170 + Math.floor(k / 4) * 24, SHIP), BOX(0.2, 1.1, 2.4, MAT("#2a3644"), -17.05, -4 - (k % 4) * 4, -170 + Math.floor(k / 4) * 24, SHIP);
// Deck: grau + Holzsteg
const plank = ctex(256, 1024, (c, w, h) => { c.fillStyle = "#a8774c"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = `hsl(28, 38%, ${36 + (x / 32 % 3) * 3}%)`; c.fillRect(x + 1, 0, 30, h); c.fillStyle = "#5a3a22"; c.fillRect(x, 0, 2, h); } for (let y = 0; y < h; y += 170) { c.fillStyle = "#5a3a2280"; c.fillRect(0, y, w, 2); } });
plank.wrapS = plank.wrapT = THREE.RepeatWrapping; plank.repeat.set(1, 40);
const greyDeck = ctex(256, 256, (c, w, h) => { c.fillStyle = "#bdb7ad"; c.fillRect(0, 0, w, h); c.fillStyle = "#a49e94"; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 2); });
greyDeck.wrapS = greyDeck.wrapT = THREE.RepeatWrapping; greyDeck.repeat.set(8, 60);
{ const d = new THREE.Mesh(new THREE.PlaneGeometry(32, 250).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: greyDeck, roughness: 0.9 })); d.position.set(0, 0, -50); d.receiveShadow = true; SHIP.add(d);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(5, 250).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: plank, roughness: 0.8 })); w.position.set(1, 0.02, -50); w.receiveShadow = true; SHIP.add(w); }
// Reling (Glas)
for (const sd of [-1, 1]) { BOX(0.12, 0.12, 250, MAT("#f4f2ee"), sd * 16, 1.15, -50, SHIP); const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 250), new THREE.MeshStandardMaterial({ color: "#cfe9ee", transparent: true, opacity: 0.22, roughness: 0.1 })); gl.position.set(sd * 16, 0.55, -50); SHIP.add(gl);
  for (let z = -170; z < 75; z += 3) BOX(0.08, 1.15, 0.08, MAT("#e8e6e0"), sd * 16, 0.58, z, SHIP); }
// Liegen + Schirme (instanziert)
const CAMPTS = [[1, 34], [1, 26], [6, 22], [12.6, 20], [8, 14], [8, 13], [7, 10], [7, 9], [10, 6], [11, 4], [11, 2], [3, 0], [3, -6], [8, -8], [11, -9], [12, -10], [12.5, -10], [9, -12], [6, -16], [5, -20], [6, -22], [7, -22], [6, -24], [4, -28], [1, -40], [0, -44], [0, -45]];
const LOUNGE = []; { for (let z = -120; z < 60; z += 3.2) for (const x of [-14.2, -12.4, -10.6, -8.8, 5.6, 7.4, 9.2, 11.0, 12.8, 14.4]) { if (x < 0 && z > -27 && z < -3) continue; if (x > 0 && z > -64 && z < -52) continue; if (rnd(Math.round(z * 10 + x * 3), 4) < 0.16) continue; if (CAMPTS.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 2.0)) continue; if (x > 4 && z > 6 && z < 25) continue; LOUNGE.push([x, z, (rnd(Math.round(z * 7 + x), 5) - 0.5) * 0.25]); } }
const iFrame = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.12, 1.9), MAT("#eeece6"), LOUNGE.length), iCush = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.12, 1.25), MAT("#2c4b8c"), LOUNGE.length), iBack = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.1, 0.75), MAT("#2c4b8c"), LOUNGE.length), iLeg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.32, 0.08), MAT("#dedcd6"), LOUNGE.length * 2);
{ const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(1, 1, 1), e = new THREE.Euler();
  LOUNGE.forEach(([x, z, r], i) => { const base = new THREE.Matrix4().compose(V3(x, 0, z), q.setFromEuler(e.set(0, r, 0)), s);
    iFrame.setMatrixAt(i, base.clone().multiply(m.makeTranslation(0, 0.36, 0))); iCush.setMatrixAt(i, base.clone().multiply(m.makeTranslation(0, 0.46, 0.3)));
    iBack.setMatrixAt(i, base.clone().multiply(new THREE.Matrix4().compose(V3(0, 0.66, -0.62), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.75, 0, 0)), s)));
    iLeg.setMatrixAt(i * 2, base.clone().multiply(m.makeTranslation(0, 0.16, 0.8))); iLeg.setMatrixAt(i * 2 + 1, base.clone().multiply(m.makeTranslation(0, 0.16, -0.8))); }); }
for (const o of [iFrame, iCush, iBack, iLeg]) { o.castShadow = o.receiveShadow = true; SHIP.add(o); }
for (let z = -116, k = 0; z < 60; z += 9.6, k++) for (const x of [-11.5, 9.6]) { if (x < 0 && z > -30 && z < -2) continue; if (CAMPTS.some(([cx, cz]) => Math.hypot(cx - x - (k % 2) * 1.5, cz - z) < 4.5)) continue; const g = new THREE.Group(); g.position.set(x + (k % 2) * 1.5, 0, z); BOX(0.1, 2.6, 0.1, MAT("#e8e6e0"), 0, 1.3, 0, g);
  const c = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.75, 8), MAT(k % 3 === 0 ? "#2b8a80" : "#263e7a")); c.position.y = 2.75; c.castShadow = true; g.add(c); SHIP.add(g); }
// Pool + Rutsche
BOX(9.4, 0.25, 22.4, MAT("#f4f2ee"), -9, 0.05, -15, SHIP);
const POOLW = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 21.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#46d0dc", roughness: 0.15, emissive: "#1a8a96", emissiveIntensity: 0.35, flatShading: true })); POOLW.position.set(-9, 0.2, -15); SHIP.add(POOLW);
{ const tw = new THREE.Group(); tw.position.set(-12, 0, -33); for (let k = 0; k < 4; k++) BOX(2.2, 0.4, 2.2, MAT(k % 2 ? "#2b8a80" : "#f4f2ee"), 0, 2 + k * 3.2, 0, tw); for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) BOX(0.18, 13, 0.18, MAT("#e8e6e0"), dx, 6.5, dz, tw);
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.4, 6), MAT("#2b8a80")); c.position.y = 14; tw.add(c);
  const pts = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 5.2; pts.push(V3(Math.cos(a) * 3.2, 12.5 - k / 60 * 12, Math.sin(a) * 3.2)); }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.55, 8), MAT("#33b5aa")); tube.castShadow = true; tw.add(tube); SHIP.add(tw); }
// Bar-Häuschen
function hut(x, z, label) { const g = new THREE.Group(); g.position.set(x, 0, z); BOX(7, 3, 4.5, MAT("#f1ede4"), 0, 1.5, 0, g); BOX(8.2, 0.35, 5.6, MAT("#2b8a80"), 0, 3.15, 0, g); BOX(5.6, 1.0, 0.1, MAT("#2a3644"), 0, 1.9, 2.27, g); BOX(7.2, 0.9, 1.2, MAT("#c8a070"), 0, 0.45, 2.9, g);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: ctex(256, 64, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#2b8a80"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }) })); sg.position.set(0, 3.7, 2.3); g.add(sg); SHIP.add(g); return g; }
hut(-10, -42, "BAR"); hut(-10, 30, "BUFFET"); hut(10, -88, "EIS");
// Aufbauten vorne (Hotel-Block)
{ const wt = ctex(512, 512, (c, w, h) => { c.fillStyle = "#f3f0e8"; c.fillRect(0, 0, w, h); for (let y = 30; y < h; y += 64) { c.fillStyle = "#2a3e54"; c.fillRect(0, y, w, 24); c.fillStyle = "#e3ddd0"; for (let x = 0; x < w; x += 64) c.fillRect(x, y, 4, 24); } });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 1.5); const b = new THREE.Mesh(new THREE.BoxGeometry(30, 26, 26), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.8 })); b.position.set(0, 13, -150); b.castShadow = b.receiveShadow = true; SHIP.add(b);
  BOX(10, 9, 12, MAT("#f3f0e8"), 0, 30, -150, SHIP); BOX(6, 10, 8, MAT("#c0392b"), 0, 39, -152, SHIP); BOX(6.2, 1.5, 8.2, MAT("#1f2a3a"), 0, 44, -152, SHIP); }
// Mast mit Lautsprecher (Kapitän)
const MAST = new THREE.Group(); MAST.position.set(2.5, 0, -6); SHIP.add(MAST);
BOX(0.25, 8, 0.25, MAT("#e8e6e0"), 0, 4, 0, MAST); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.12, 1.0, 10, 1, true), MAT("#8a9098", { side: THREE.DoubleSide })); h.rotation.x = Math.PI / 2 + 0.35; h.position.set(0, 7.4, 0.5); h.castShadow = true; MAST.add(h);
  const h2 = h.clone(); h2.rotation.y = 0; h2.position.set(0, 6.6, -0.5); h2.rotation.x = -Math.PI / 2 - 0.35; MAST.add(h2); }
const MASTLAMP = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff4040" })); MASTLAMP.position.set(0, 8.15, 0); MAST.add(MASTLAMP);
// ---------- Menschen (Low-Poly) ----------
const SKINS = ["#f2c9a8", "#e3b08a", "#c98f68", "#a8714a", "#7a4e33", "#f6d6be"], CLO = ["#d94a3a", "#2e7fc2", "#2aa36b", "#e6b23a", "#8a5ab0", "#f4f2ee", "#e86a9a", "#2b8a80", "#f08a3a"], PANTS = ["#2a3a5a", "#3a3a40", "#c8b89a", "#4a6a8a", "#5a4a3a"], HAIR = ["#2a1d18", "#6b3b22", "#c4562a", "#d8a85a", "#8a8580"];
function person(i) { const g = new THREE.Group(), sk = MAT(SKINS[i % 6]), top = MAT(CLO[Math.floor(rnd(i, 2) * 9)]), pa = MAT(PANTS[Math.floor(rnd(i, 3) * 5)]);
  const legs = [-0.11, 0.11].map((x) => { const p = new THREE.Group(); p.position.set(x, 0.85, 0); BOX(0.17, 0.85, 0.2, pa, 0, -0.42, 0, p); g.add(p); return p; });
  BOX(0.48, 0.62, 0.26, top, 0, 1.16, 0, g); const arms = [-0.31, 0.31].map((x) => { const p = new THREE.Group(); p.position.set(x, 1.42, 0); BOX(0.13, 0.6, 0.14, sk, 0, -0.3, 0, p); g.add(p); return p; });
  BOX(0.3, 0.3, 0.3, sk, 0, 1.66, 0, g); for (const ex of [-0.07, 0.07]) { BOX(0.08, 0.08, 0.02, MAT("#ffffff"), ex, 1.7, 0.152, g); BOX(0.04, 0.05, 0.02, MAT("#1a1414"), ex, 1.695, 0.163, g); BOX(0.09, 0.02, 0.02, MAT("#3a2a20"), ex, 1.77, 0.155, g); } const mouth = BOX(0.1, 0.025, 0.02, MAT("#6a2a2a"), 0, 1.58, 0.152, g); BOX(0.32, 0.1, 0.32, MAT(HAIR[Math.floor(rnd(i, 4) * 5)]), 0, 1.84, 0, g); g.scale.setScalar(0.92 + rnd(i, 5) * 0.16); SHIP.add(g); return { g, legs, arms, i, mouth }; }
const PEOPLE = [];
for (let i = 0; i < 64; i++) { const p = person(i); const lie = i < 22 && LOUNGE[i * 7 % LOUNGE.length]; if (lie) { const [x, z] = LOUNGE[i * 7 % LOUNGE.length]; p.mode = "lie"; p.x = x; p.z = z; }
  else { p.mode = rnd(i, 6) < 0.45 ? "walk" : "stand"; p.x = (rnd(i, 7) - 0.5) * 26; p.z = -110 + rnd(i, 8) * 160; if (Math.abs(p.x + 9) < 5 && p.z > -27 && p.z < -3) p.x = 2; }
  p.dir = rnd(i, 9) < 0.5 ? 1 : -1; p.sp = 0.9 + rnd(i, 10) * 0.6; PEOPLE.push(p); }
// Arschbomben-Typ + Buffet-Typ mit Teller
const BOMBER = person(101); const PLATE = person(102); { const pl = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.04, 12), MAT("#f8f8f4")); pl.add(d); for (let k = 0; k < 5; k++) BOX(0.1, 0.08, 0.1, MAT(["#e8a040", "#c0392b", "#6aa84f", "#f0d060", "#8a5a3a"][k]), Math.cos(k) * 0.12, 0.06, Math.sin(k * 2) * 0.12, pl); pl.position.set(0, 1.2, 0.42); PLATE.g.add(pl); }
function posePerson(p, t, mode, k = 1) {
  const g = p.g; g.rotation.set(0, 0, 0); p.legs.forEach((l) => l.rotation.set(0, 0, 0)); p.arms.forEach((a) => a.rotation.set(0, 0, 0));
  if (mode === "lie") { g.rotation.x = -Math.PI / 2 + 0.25; g.position.y = 0.62; return; }
  g.position.y = 0;
  const f = mode === "run" ? 11 : mode === "walk" ? 6 : 0, ph = t * f * p.sp + p.i, a = Math.sin(ph) * (mode === "run" ? 0.9 : 0.45) * k;
  if (f) { p.legs[0].rotation.x = a; p.legs[1].rotation.x = -a; p.arms[0].rotation.x = -a; p.arms[1].rotation.x = a; g.position.y = Math.abs(Math.cos(ph)) * (mode === "run" ? 0.12 : 0.04); }
  else { p.arms[0].rotation.z = -0.08 + Math.sin(t * 1.3 + p.i) * 0.05; p.arms[1].rotation.z = 0.08; g.rotation.y = Math.sin(t * 0.4 + p.i) * 0.3; }
}
// ---------- Möwen + Flugzeug ----------
const GULLS = []; for (let i = 0; i < 12; i++) { const g = new THREE.Group(); BOX(0.25, 0.2, 0.6, MAT("#f4f2ee"), 0, 0, 0, g); const wl = BOX(1.1, 0.05, 0.35, MAT("#d8dce0"), -0.6, 0, 0, g), wr = BOX(1.1, 0.05, 0.35, MAT("#d8dce0"), 0.6, 0, 0, g); g.userData = { wl, wr, r: 20 + rnd(i, 1) * 40, h: 14 + rnd(i, 2) * 14, s: 0.2 + rnd(i, 3) * 0.2, o: rnd(i, 4) * 6.28, cx: (rnd(i, 5) - 0.5) * 30, cz: -40 + rnd(i, 6) * 60 }; SC.add(g); GULLS.push(g); }
const PLANE = new THREE.Group(); { const m = MAT("#f4f2ee"); const f = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 40, 8), m); f.rotation.z = Math.PI / 2; PLANE.add(f); BOX(10, 0.6, 46, m, 2, 0, 0, PLANE); BOX(4, 7, 0.6, MAT("#c0392b"), -18, 4, 0, PLANE);
  const trail = new THREE.Mesh(new THREE.BoxGeometry(900, 2, 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, fog: false })); trail.position.x = -470; PLANE.add(trail); } PLANE.scale.setScalar(3); SC.add(PLANE);
// ---------- Spritzer (Arschbombe) + Blasen + Trümmer ----------
const SPL = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.18, 0), MAT("#e8fbff", { emissive: "#7ac8d8", emissiveIntensity: 0.4 }), 60); SPL.visible = false; SHIP.add(SPL);
const BUB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#d8fbff", transparent: true, opacity: 0.55, fog: false }), 220); BUB.visible = false; BUB.frustumCulled = false; SC.add(BUB);
const DEB = []; for (let i = 0; i < 14; i++) { const g = new THREE.Group(); if (i % 3 === 0) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 6, 12), MAT("#f07030")); g.add(r); } else if (i % 3 === 1) { BOX(0.72, 0.12, 1.9, MAT("#eeece6"), 0, 0, 0, g); BOX(0.66, 0.12, 1.25, MAT("#2c4b8c"), 0, 0.1, 0.3, g); } else { const c = new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.7, 8), MAT(i % 2 ? "#2b8a80" : "#263e7a")); g.add(c); }
  g.visible = false; SC.add(g); DEB.push(g); }
// ---------- Die Welle (dynamisch: rollt sich ein, bricht ungleichmäßig, Textur fließt die Front hoch) ----------
// Profil quer zur Welle: u = hinter der Front (+) / überhängend (-), v = Höhe (0..1). Zwei Zustände: steile Wand → eingerollte Lippe
const PA = [[1.9, 0], [1.1, 0.33], [0.55, 0.7], [0.24, 0.92], [0.04, 1.0], [-0.08, 0.96], [-0.12, 0.87], [-0.1, 0.77], [-0.06, 0.68], [-0.03, 0.55], [0.0, 0.36], [-0.05, 0.16], [-0.14, 0]];
const PB = [[1.9, 0], [1.1, 0.35], [0.55, 0.76], [0.2, 0.97], [-0.2, 1.03], [-0.55, 0.92], [-0.66, 0.72], [-0.52, 0.58], [-0.28, 0.6], [-0.08, 0.54], [0.0, 0.36], [-0.05, 0.16], [-0.14, 0]];
const NP = 44, NZ = 150, WL = 7000;
function profAt(c) { return new THREE.SplineCurve(PA.map((a, i) => new THREE.Vector2(lerp(a[0], PB[i][0], c), lerp(a[1], PB[i][1], c)))).getSpacedPoints(NP - 1); }
const PROFS = Array.from({ length: 11 }, (_, k) => profAt(k / 10));
const noise1 = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(i, s), rnd(i + 1, s), u); };
const WAVEG = new THREE.BufferGeometry(); const WPOS = new Float32Array((NZ + 1) * NP * 3);
{ const uv = [], col = [], idx = []; const cBack = new THREE.Color("#10606a"), cDeep = new THREE.Color("#0e5560"), cMid = new THREE.Color("#22b3a2"), cHi = new THREE.Color("#96f2e2"), cFoam = new THREE.Color("#f1fbf8");
  for (let j = 0; j <= NZ; j++) for (let i = 0; i < NP; i++) { const sp = i / (NP - 1); uv.push(j / NZ * 22, sp * 2.2);
    let c; if (sp < 0.3) c = cBack.clone().lerp(cMid, sp / 0.3 * 0.5); else if (sp < 0.42) c = cMid.clone().lerp(cFoam, (sp - 0.3) / 0.12); else if (sp < 0.52) c = cFoam.clone().lerp(cHi, (sp - 0.42) / 0.1); else if (sp < 0.75) c = cHi.clone().lerp(cMid, (sp - 0.52) / 0.23); else c = cMid.clone().lerp(cDeep, (sp - 0.75) / 0.25);
    col.push(c.r, c.g, c.b); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NP - 1; i++) { const a = j * NP + i, b = a + 1, c = a + NP, d = c + 1; idx.push(a, c, b, b, c, d); }
  WAVEG.setAttribute("position", new THREE.BufferAttribute(WPOS, 3)); WAVEG.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); WAVEG.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); WAVEG.setIndex(idx); }
const WTEX = ctex(512, 1024, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 12; k++) { const y = rnd(k, 31) * h, bh = 40 + rnd(k, 32) * 90; const g = c.createLinearGradient(0, y - bh, 0, y + bh); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, `rgba(255,255,255,${0.18 + rnd(k, 33) * 0.2})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, y - bh, w, bh * 2); }
  for (let k = 0; k < 110; k++) { const x = rnd(k, 1) * w, y = rnd(k, 2) * h, L = 120 + rnd(k, 3) * 420, wd = 6 + rnd(k, 4) * 24; const light = rnd(k, 5) < 0.6; c.fillStyle = light ? `rgba(255,255,255,${0.12 + rnd(k, 6) * 0.22})` : `rgba(0,40,50,${0.08 + rnd(k, 6) * 0.14})`; for (const dy of [0, -h]) { c.beginPath(); c.ellipse(x, y + dy + L / 2, wd / 2, L / 2, 0, 0, 7); c.fill(); } }
  for (let k = 0; k < 40; k++) { const x = rnd(k, 7) * w, y = rnd(k, 8) * h; c.fillStyle = `rgba(255,255,255,${0.3 + rnd(k, 9) * 0.3})`; c.beginPath(); c.ellipse(x, y, 10 + rnd(k, 10) * 30, 4 + rnd(k, 11) * 8, 0, 0, 7); c.fill(); }
  const g = c.getImageData(0, 0, w, h); for (let i = 0; i < g.data.length; i += 4) { const v = Math.max(195, g.data[i]); g.data[i] = g.data[i + 1] = g.data[i + 2] = v; } c.putImageData(g, 0, 0); });
WTEX.wrapS = WTEX.wrapT = THREE.RepeatWrapping;
const WAVE = new THREE.Mesh(WAVEG, new THREE.MeshStandardMaterial({ vertexColors: true, map: WTEX, flatShading: true, roughness: 0.22, metalness: 0.12, emissive: "#14807a", emissiveIntensity: 0.4, side: THREE.DoubleSide })); WAVE.visible = false; WAVE.frustumCulled = false; SC.add(WAVE);
function buildWave(t, curl) {
  for (let j = 0; j <= NZ; j++) { const z = -WL / 2 + (j / NZ) * WL, n1 = noise1(z / 260 + t * 0.15, 3), n2 = noise1(z / 90 - t * 0.4, 4);
    const cj = clamp(curl + (n1 - 0.5) * 0.7 + Math.sin(z / 400 + t * 0.6) * 0.12), hj = 1 + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.05;
    const P = PROFS[Math.round(cj * 10)];
    for (let i = 0; i < NP; i++) { const k = (j * NP + i) * 3, sp = i / (NP - 1); const rip = sp > 0.45 ? (Math.sin(sp * 34 - t * 6 + z * 0.015) * 0.025 + Math.sin(sp * 90 - t * 11 + z * 0.05) * 0.006) * (1.2 - sp) : 0;
      WPOS[k] = P[i].x + rip + (n2 - 0.5) * 0.04 * P[i].y; WPOS[k + 1] = P[i].y * hj + (sp < 0.5 && sp > 0.3 ? (n2 - 0.5) * 0.05 : 0); WPOS[k + 2] = z; } }
  WAVEG.attributes.position.needsUpdate = true; WAVEG.computeBoundingSphere();
}
// Gischt an der Lippe, Sprühnebel, Schaum am Fuß
const SPRAY = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: "#f4fbfa" }), 420); SPRAY.frustumCulled = false; SC.add(SPRAY);
const MIST = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#eaf7f4", transparent: true, opacity: 0.28, depthWrite: false }), 70); MIST.frustumCulled = false; SC.add(MIST);
const FOAM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#eef8f5", flatShading: true, roughness: 0.6, emissive: "#8ab8b0", emissiveIntensity: 0.4 }), 360); FOAM.frustumCulled = false; SC.add(FOAM);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3(), _e = new THREE.Euler();
let WAVE_STATE = { xw: 99999, hw: 0 };
function updateWave(t, xw, hw, curl = 0.3) {
  WAVE_STATE = { xw, hw }; WAVE.visible = SPRAY.visible = MIST.visible = FOAM.visible = hw > 0; if (!hw) return;
  buildWave(t, curl); WAVE.position.set(xw, SEA_Y - 1, -50); WAVE.scale.set(hw * 0.85, hw, 1); WTEX.offset.set(t * 0.05, -t * 0.35);
  const lipX = (z) => xw + hw * 0.85 * lerp(-0.08, -0.45, curl), lipY = SEA_Y + hw * 0.95;
  for (let i = 0; i < 420; i++) { const z = -50 + (rnd(i, 1) - 0.5) * 3200, u = ((t * (0.5 + rnd(i, 2) * 0.5) + rnd(i, 3)) % 1);
    _p.set(lipX(z) - u * hw * (0.15 + rnd(i, 4) * 0.25), lipY + u * hw * (0.12 + rnd(i, 5) * 0.12) - u * u * hw * 0.3, z + (rnd(i, 6) - 0.5) * 30); _s.setScalar(hw * (0.006 + rnd(i, 7) * 0.012) * (1 - u * 0.6)); _q.setFromEuler(_e.set(u * 5 + i, i, 0)); _m4.compose(_p, _q, _s); SPRAY.setMatrixAt(i, _m4); }
  for (let i = 0; i < 70; i++) { const z = -50 + (rnd(i, 11) - 0.5) * 3200, u = ((t * 0.18 + rnd(i, 12)) % 1); _p.set(lipX(z) + hw * (0.1 - u * 0.3), lipY + hw * (0.05 + u * 0.15), z); _s.set(hw * (0.12 + u * 0.15), hw * (0.06 + u * 0.08), hw * (0.2 + rnd(i, 13) * 0.2)); _q.identity(); _m4.compose(_p, _q, _s); MIST.setMatrixAt(i, _m4); }
  for (let i = 0; i < 360; i++) { const z = -50 + (rnd(i, 21) - 0.5) * 3200, ch = Math.sin(t * 3 + i) * 0.5 + 0.5; _p.set(xw - hw * (0.12 + rnd(i, 22) * 0.12), SEA_Y + hw * (0.01 + ch * 0.03), z); { const k = hw * (0.03 + rnd(i, 23) * 0.04) * (0.7 + ch * 0.5); _s.set(k * 1.8, k * 0.45, k * 1.8); } _q.setFromEuler(_e.set(0, i, 0)); _m4.compose(_p, _q, _s); FOAM.setMatrixAt(i, _m4); }
  _s.set(1, 1, 1); SPRAY.instanceMatrix.needsUpdate = MIST.instanceMatrix.needsUpdate = FOAM.instanceMatrix.needsUpdate = true;
}
function render3D() { R3.render(SC, CAM); return glc; }
