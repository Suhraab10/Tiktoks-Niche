// ===== Video 21: Low-Poly-3D (Three.js) – Eis bricht ein: zugefrorener See mit Eistextur =====
import * as THREE from "./lib/three.module.min.js";
await document.fonts.load("900 40px Nunito");
const glc = document.createElement("canvas"); glc.width = 1080; glc.height = 1920;
const R3 = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
R3.setPixelRatio(1); R3.setSize(1080, 1920, false); R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.0; R3.outputColorSpace = THREE.SRGBColorSpace;
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const SC = new THREE.Scene();
const CAM = new THREE.PerspectiveCamera(62, 1080 / 1920, 0.03, 20000); SC.add(CAM);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i, s = 1) => { let h = Math.imul(i * 374761393 + s * 668265263, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const MC = new Map();
function MAT(col, o = {}) { const k = col + JSON.stringify(o); if (!MC.has(k)) MC.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0, flatShading: true, ...o })); return MC.get(k); }
const EMI = (col, k = 1) => MAT(col, { emissive: col, emissiveIntensity: k });
function BOX(w, h, d, m, x = 0, y = 0, z = 0, par) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.c = c; return t; }
function redraw(tex, draw) { const c = tex.userData.c; draw(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; }
const PLANE = (w, h, m, par, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; if (par) par.add(o); return o; };
// ---------- Licht (bedeckter Wintertag) ----------
const HEMI = new THREE.HemisphereLight("#eef4ff", "#9aa6b4", 1.3); SC.add(HEMI);
const SUNL = new THREE.DirectionalLight("#fff1dc", 1.4); SUNL.castShadow = true; SUNL.shadow.mapSize.set(2048, 2048);
Object.assign(SUNL.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 200 }); SUNL.shadow.bias = -0.0005; SUNL.shadow.normalBias = 0.02; SC.add(SUNL); SC.add(SUNL.target);
// ---------- Himmel ----------
const skyU = { top: { value: new THREE.Color("#8ea6bf") }, hor: { value: new THREE.Color("#e6edf2") }, dark: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: "uniform vec3 top, hor; uniform float dark; varying vec3 vP; void main(){ float h = clamp(vP.y, 0., 1.); vec3 c = mix(hor, top, pow(h, 0.6)); if (vP.y < 0.) c = mix(hor, vec3(0.55,0.6,0.66), clamp(-vP.y*3.,0.,1.)); c *= 1. - dark; gl_FragColor = vec4(c, 1.); }" });
const SKY = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), skyMat); SC.add(SKY);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), skyMat)); const pm = new THREE.PMREMGenerator(R3); SC.environment = pm.fromScene(es, 0, 0.1, 100).texture; }
const FOG = new THREE.Fog("#dfe6ec", 30, 260); SC.fog = FOG;
const UFOG = new THREE.Fog("#0a3a44", 0.2, 6.5);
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
function person2(i, o = {}) { const p = person(i, o);
  if (o.hat) { BOX(0.33, 0.13, 0.33, MAT(o.hat), 0, 0.2, 0, p.head); BOX(0.34, 0.06, 0.34, MAT(o.hat2 || "#f4f2ee"), 0, 0.12, 0, p.head); BOX(0.09, 0.09, 0.09, MAT(o.hat2 || "#f4f2ee"), 0, 0.3, 0, p.head); }
  if (o.boots) p.legs.forEach((l) => BOX(0.19, 0.14, 0.3, MAT(o.boots), 0, -0.8, 0.04, l));
  if (o.scarf) BOX(0.36, 0.1, 0.32, MAT(o.scarf), 0, 1.5, 0, p.g);
  return p; }
// ==================== Eistextur (kachelbar, 2048 px ≙ 16 m) ====================
const TILE_M = 16;
function iceCanvas() { const S = 2048, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), b = document.createElement("canvas"); b.width = b.height = 1024; const bg = b.getContext("2d");
  const W9 = (x, y, r, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -r && x + dx < S + r && y + dy > -r && y + dy < S + r) f(x + dx, y + dy); };
  g.fillStyle = "#7ea3b8"; g.fillRect(0, 0, S, S); bg.fillStyle = "#808080"; bg.fillRect(0, 0, 1024, 1024);
  const blob = (x, y, r, col, a) => W9(x, y, r, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, col.replace(")", `,${a})`).replace("rgb", "rgba")); gr.addColorStop(1, col.replace(")", ",0)").replace("rgb", "rgba")); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); });
  const PAL = ["rgb(86,132,160)", "rgb(160,198,214)", "rgb(58,102,132)", "rgb(190,218,228)", "rgb(40,76,102)", "rgb(120,170,190)"];
  for (let i = 0; i < 90; i++) blob(rnd(i, 11) * S, rnd(i, 12) * S, 120 + rnd(i, 13) * 420, PAL[i % 6], 0.35 + rnd(i, 14) * 0.3);
  // klares, dunkles Schwarzeis
  for (let i = 0; i < 16; i++) blob(rnd(i, 21) * S, rnd(i, 22) * S, 90 + rnd(i, 23) * 260, "rgb(18,44,62)", 0.55);
  // milchige Schlieren
  g.lineCap = "round"; for (let i = 0; i < 40; i++) { let x = rnd(i, 31) * S, y = rnd(i, 32) * S, a = rnd(i, 33) * 6.28; const pts = [[x, y]]; for (let k = 0; k < 14; k++) { a += (rnd(i * 40 + k, 34) - 0.5) * 0.6; x += Math.cos(a) * 40; y += Math.sin(a) * 40; pts.push([x, y]); }
    W9(pts[0][0], pts[0][1], 700, (X, Y) => { const dx = X - pts[0][0], dy = Y - pts[0][1]; g.strokeStyle = `rgba(225,240,248,${0.06 + rnd(i, 35) * 0.08})`; g.lineWidth = 20 + rnd(i, 36) * 50; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy))); g.stroke(); }); }
  // Körnung
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd(i, 41) < 0.5 ? `rgba(255,255,255,${0.04 + rnd(i, 42) * 0.12})` : `rgba(10,40,60,${0.04 + rnd(i, 42) * 0.08})`; const s = 1 + rnd(i, 43) * 3; g.fillRect(rnd(i, 44) * S, rnd(i, 45) * S, s, s); }
  // eingeschlossene Luftblasen
  for (let i = 0; i < 70; i++) { const cx = rnd(i, 51) * S, cy = rnd(i, 52) * S, n = 8 + Math.floor(rnd(i, 53) * 40), rr = 30 + rnd(i, 54) * 90;
    for (let k = 0; k < n; k++) { const a = rnd(i * 99 + k, 55) * 6.28, d = Math.sqrt(rnd(i * 99 + k, 56)) * rr, r = 1.5 + rnd(i * 99 + k, 57) * 6, el = 1 + rnd(i * 99 + k, 58) * 1.6;
      W9(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 10, (X, Y) => { g.fillStyle = `rgba(235,248,255,${0.25 + rnd(k, 59) * 0.3})`; g.beginPath(); g.ellipse(X, Y, r, r * el, 0.3, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.2; g.stroke(); g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(X - r * 0.4, Y - r * 0.5, Math.max(1, r * 0.4), Math.max(1, r * 0.4)); }); } }
  // Risse / Frostadern (+ Bump)
  const crack = (x, y, a, len, w, depth, seed) => { const pts = [[x, y]]; for (let k = 0; k < len; k++) { a += (rnd(seed * 31 + k, 61) - 0.5) * 0.9; x += Math.cos(a) * 18; y += Math.sin(a) * 18; pts.push([x, y]);
      if (depth < 2 && rnd(seed * 31 + k, 62) < 0.08) crack(x, y, a + (rnd(seed + k, 63) - 0.5) * 2.2, len * 0.45, w * 0.6, depth + 1, seed * 7 + k); }
    W9(pts[0][0], pts[0][1], len * 20, (X, Y) => { const dx = X - pts[0][0], dy = Y - pts[0][1], path = () => { g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy))); };
      path(); g.strokeStyle = "rgba(230,246,255,0.16)"; g.lineWidth = w * 5; g.stroke(); path(); g.strokeStyle = "rgba(250,253,255,0.85)"; g.lineWidth = w; g.stroke(); g.save(); g.translate(1.5, 2); path(); g.strokeStyle = "rgba(10,40,60,0.35)"; g.lineWidth = w * 0.6; g.stroke(); g.restore();
      bg.save(); bg.scale(0.5, 0.5); path(); bg.strokeStyle = "#e8e8e8"; bg.lineWidth = w * 2.2; bg.stroke(); bg.restore(); }); };
  for (let i = 0; i < 26; i++) crack(rnd(i, 71) * S, rnd(i, 72) * S, rnd(i, 73) * 6.28, 20 + rnd(i, 74) * 50, 1.4 + rnd(i, 75) * 2.4, 0, i + 1);
  // feine Froststerne
  for (let i = 0; i < 160; i++) { const x = rnd(i, 81) * S, y = rnd(i, 82) * S, r = 6 + rnd(i, 83) * 22; g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const a = k * 1.047 + rnd(i, 84); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } }
  // Schneeflecken (weich, mit Fransen) + raue Bump-Struktur
  for (let i = 0; i < 46; i++) { const cx = rnd(i, 91) * S, cy = rnd(i, 92) * S, rr = 40 + rnd(i, 93) * 170;
    for (let k = 0; k < 60; k++) { const a = rnd(i * 77 + k, 94) * 6.28, d = Math.sqrt(rnd(i * 77 + k, 95)) * rr, r = 8 + rnd(i * 77 + k, 96) * rr * 0.35;
      W9(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, (X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, "rgba(246,250,253,0.5)"); gr.addColorStop(1, "rgba(246,250,253,0)"); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r);
        bg.fillStyle = `rgba(${rnd(k, 97) < 0.5 ? 200 : 150},${rnd(k, 97) < 0.5 ? 200 : 150},${rnd(k, 97) < 0.5 ? 200 : 150},0.25)`; bg.beginPath(); bg.arc(X / 2, Y / 2, r / 2, 0, 7); bg.fill(); }); } }
  return { c, b }; }
const ICEC = iceCanvas();
const ICETEX = new THREE.CanvasTexture(ICEC.c); ICETEX.colorSpace = THREE.SRGBColorSpace; ICETEX.wrapS = ICETEX.wrapT = THREE.RepeatWrapping; ICETEX.repeat.set(1 / TILE_M, 1 / TILE_M); ICETEX.anisotropy = 16;
const ICEBUMP = new THREE.CanvasTexture(ICEC.b); ICEBUMP.wrapS = ICEBUMP.wrapT = THREE.RepeatWrapping; ICEBUMP.repeat.set(1 / TILE_M, 1 / TILE_M);
const ICEMAT = new THREE.MeshPhysicalMaterial({ map: ICETEX, bumpMap: ICEBUMP, bumpScale: 1.2, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1, color: "#ffffff" });
const ICEEDGE = new THREE.MeshPhysicalMaterial({ color: "#bfe4f0", roughness: 0.1, transmission: 0, transparent: true, opacity: 0.92, emissive: "#3a8aa8", emissiveIntensity: 0.25, clearcoat: 1 });
const ICEUNDER = new THREE.MeshStandardMaterial({ color: "#2a6a7a", roughness: 0.6, side: THREE.BackSide });
// Hilfen: Shape (sx, sy) ↔ Welt (x, -z); Eisdicke 6 cm
const ICE_D = 0.06;
const shp = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], k) => (k ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s; };
function iceGeo(shape, d = ICE_D) { const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 48 }); g.rotateX(-Math.PI / 2); g.translate(0, -d, 0); return g; }
// ==================== Welt: See, Ufer, Wald ====================
const LAKE = new THREE.Group(); SC.add(LAKE);
const LC = [-18, -22], LR = 34; // Seemitte (Welt x, z) und Radius
const circ = (cx, cz, r, n = 96, j = 0, s = 1) => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2, rr = r * (1 + (rnd(k, s) - 0.5) * j); return [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]; });
// Einbruchstelle B = (0, 0): Loch-Polygon (12 Ecken), Randstücke vorne (−z) in zwei Ringen
const HN = 12, HR = Array.from({ length: HN }, (_, k) => 0.98 + rnd(k, 5) * 0.22);
const hp = (k, dr = 0) => { const a = -(k / HN) * Math.PI * 2 + Math.PI / 2, r = HR[k % HN] + dr; return [Math.cos(a) * r * 1.05, -Math.sin(a) * r]; }; // k=0 → vorne (−z)
// vorne: Ecken 11, 0, 1 bilden die zwei Randstücke (Richtung −z)
const holeOuter = []; for (let k = 1; k <= 11; k++) holeOuter.push(hp(k)); holeOuter.push(hp(11, 0.36)); holeOuter.push(hp(11, 0.74)); holeOuter.push(hp(0, 0.74)); holeOuter.push(hp(1, 0.74)); holeOuter.push(hp(1, 0.36));
{ const s = shp(circ(LC[0], LC[1], LR + 0.4, 128, 0.03, 7)); s.holes.push(new THREE.Path(holeOuter.map(([x, z]) => new THREE.Vector2(x, -z)).reverse())); const m = new THREE.Mesh(iceGeo(s), [ICEMAT, ICEEDGE]); m.receiveShadow = true; LAKE.add(m); }
// Wasser unter dem Eis (groß) + Wasserfläche im Loch (bewegt)
const WATER_Y = -0.035;
const WDEEP = PLANE(140, 140, new THREE.MeshStandardMaterial({ color: "#1a3a30", roughness: 0.9 }), LAKE, LC[0], -5, LC[1], 0, -Math.PI / 2);
const WHOLEG = new THREE.PlaneGeometry(5, 5, 70, 70); WHOLEG.rotateX(-Math.PI / 2);
const WMAT = new THREE.MeshPhysicalMaterial({ color: "#174a56", transparent: true, opacity: 0.7, roughness: 0.04, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.3, flatShading: false });
const WUND = new THREE.MeshBasicMaterial({ color: "#9ad6df", side: THREE.DoubleSide, fog: false });
const WHOLE = new THREE.Mesh(WHOLEG, WMAT); WHOLE.position.set(0, WATER_Y, -0.2); LAKE.add(WHOLE);
const WP0 = Float32Array.from(WHOLEG.attributes.position.array);
function waves(t, cx, cz, amp) { const P = WHOLEG.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const x = WP0[i] + WHOLE.position.x, z = WP0[i + 2] + WHOLE.position.z, d = Math.hypot(x - cx, z - cz);
    P[i + 1] = amp * 0.035 * (Math.sin(d * 9 - t * 7) * 0.6 / (1 + d * 2) + Math.sin(x * 5 + t * 2.1) * 0.12 + Math.cos(z * 6 - t * 1.7) * 0.1); } WHOLEG.attributes.position.needsUpdate = true; WHOLEG.computeVertexNormals(); }
// Eis-Unterseite (unter Wasser sichtbar): dunkles Blaugrün
// Ufer: Schneebank mit Seeloch
const SNOWTEX = ctex(512, 512, (c, w, h) => { c.fillStyle = "#eef3f7"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = rnd(i, 3) < 0.5 ? "rgba(200,214,228,0.35)" : "rgba(255,255,255,0.6)"; const s = 1 + rnd(i, 4) * 4; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, s, s); } }); SNOWTEX.wrapS = SNOWTEX.wrapT = THREE.RepeatWrapping; SNOWTEX.repeat.set(0.25, 0.25);
const SNOWM = new THREE.MeshStandardMaterial({ map: SNOWTEX, roughness: 0.95, color: "#ffffff" });
{ const s = shp([[-260, 220], [240, 220], [240, -280], [-260, -280]]); s.holes.push(new THREE.Path(circ(LC[0], LC[1], LR, 128, 0.03, 7).map(([x, z]) => new THREE.Vector2(x, -z)).reverse())); const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -0.12, 0); const m = new THREE.Mesh(g, SNOWM); m.receiveShadow = true; LAKE.add(m); }
// Tannen (instanziert): Stamm, 3 Etagen grün + Schneekappen
const TREES = []; { let k = 0; while (TREES.length < 260 && k < 4000) { k++; const a = rnd(k, 1) * 6.283, r = LR + 1.6 + Math.pow(rnd(k, 2), 1.6) * 60, x = LC[0] + Math.cos(a) * r, z = LC[1] + Math.sin(a) * r;
    if (Math.abs(x) < 2.2 && z > 5 && z < 20) continue; TREES.push([x, z, 3.5 + rnd(k, 3) * 4.5, rnd(k, 4)]); } }
{ const n = TREES.length, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1, 6), MAT("#5a3e2a"), n), tiers = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), MAT("#1f4a38"), n * 3), caps = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), MAT("#f4f8fb"), n * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  TREES.forEach(([x, z, h, s], i) => { m.compose(V3(x, 0.2 + h * 0.12, z), q, V3(1, h * 0.24, 1)); trunk.setMatrixAt(i, m);
    for (let j = 0; j < 3; j++) { const w = h * (0.34 - j * 0.08), y = 0.2 + h * (0.28 + j * 0.22), th = h * 0.36; q.setFromAxisAngle(V3(0, 1, 0), s * 6 + j); m.compose(V3(x, y + th / 2, z), q, V3(w, th, w)); tiers.setMatrixAt(i * 3 + j, m); m.compose(V3(x, y + th * 0.72, z), q, V3(w * 0.62, th * 0.5, w * 0.62)); caps.setMatrixAt(i * 3 + j, m); } });
  for (const im of [trunk, tiers, caps]) { im.castShadow = true; im.receiveShadow = true; LAKE.add(im); } }
// Hügel am Horizont
for (let i = 0; i < 18; i++) { const a = -2.6 + (i / 18) * 5.2 + rnd(i, 1) * 0.2, r = 260 + rnd(i, 2) * 200, h = 22 + rnd(i, 3) * 45; const hl = new THREE.Mesh(new THREE.ConeGeometry(h * 3.2, h, 7), MAT(i % 2 ? "#d8e2ea" : "#c9d6e0")); hl.position.set(LC[0] + Math.sin(a) * r, h / 2 - 4, LC[1] - Math.cos(a) * r); LAKE.add(hl); }
// Steg am Ufer (Startpunkt)
{ for (let k = 0; k < 6; k++) BOX(1.2, 0.08, 0.28, MAT("#7a5a3e"), -2.6, 0.3, 7.4 + k * 0.32, LAKE); for (const [x, z] of [[-3.15, 7.4], [-2.05, 7.4], [-3.15, 9.0], [-2.05, 9.0]]) BOX(0.12, 0.7, 0.12, MAT("#5a4030"), x, 0.05, z, LAKE);
  const sign = ctex(512, 256, (c, w, h) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c0392b"; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22); c.fillStyle = "#c0392b"; c.font = "900 62px Nunito"; c.textAlign = "center"; c.fillText("BETRETEN", w / 2, 108); c.fillText("VERBOTEN!", w / 2, 180); });
  const sg = new THREE.Group(); sg.position.set(2.3, 0.2, 7.6); sg.rotation.y = -0.5; LAKE.add(sg); BOX(0.08, 1.6, 0.08, MAT("#5a4030"), 0, 0.8, 0, sg); PLANE(0.9, 0.45, new THREE.MeshStandardMaterial({ map: sign, roughness: 0.8 }), sg, 0, 1.45, 0.05); }
// ---------- Risse um B (dynamische Textur) ----------
const CRK = []; { const add = (x, y, a, len, w, d, seed, d0) => { let dist = d0; for (let k = 0; k < len; k++) { a += (rnd(seed * 13 + k, 3) - 0.5) * 0.7; const nx = x + Math.cos(a) * 0.09, ny = y + Math.sin(a) * 0.09; dist += 0.09; CRK.push([x, y, nx, ny, w, dist]); x = nx; y = ny; if (d < 2 && rnd(seed * 13 + k, 4) < 0.12) add(x, y, a + (rnd(seed + k, 5) < 0.5 ? 1 : -1) * (0.5 + rnd(seed + k, 6)), Math.floor(len * 0.4), w * 0.6, d + 1, seed * 5 + k, dist); } };
  for (let i = 0; i < 9; i++) add(0, 0, i / 9 * 6.283 + rnd(i, 7) * 0.5, 30 + Math.floor(rnd(i, 8) * 12), 5, 0, i + 3, 0);
  // Ring-Riss = spätere Lochkante
  for (let k = 0; k < HN; k++) { const [x0, z0] = hp(k), [x1, z1] = hp(k + 1); CRK.push([x0, -z0, x1, -z1, 4, 2.6 + rnd(k, 9) * 0.3]); } }
const CRKMAX = Math.max(...CRK.map((c) => c[5]));
const CRKTEX = ctex(1024, 1024, () => {}); CRKTEX.colorSpace = THREE.SRGBColorSpace;
const CRKPL = PLANE(7, 7, new THREE.MeshBasicMaterial({ map: CRKTEX, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: true }), LAKE, 0, 0.003, 0, 0, -Math.PI / 2);
let crkP = -1;
function cracks(p, hole = 0) { p = Math.round(clamp(p) * 120) / 120 + hole * 10; if (p === crkP) return; crkP = p; p -= hole * 10; CRKPL.visible = p > 0;
  redraw(CRKTEX, (c, w, h) => { c.clearRect(0, 0, w, h); const S = w / 7, X = (v) => w / 2 + v * S, Y = (v) => h / 2 - v * S, lim = p * CRKMAX; c.lineCap = "round";
    for (const pass of [0, 1, 2]) for (const [x0, y0, x1, y1, wd, d] of CRK) { if (d > lim) continue; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1));
      c.strokeStyle = pass === 0 ? "rgba(220,240,255,0.22)" : pass === 1 ? "rgba(255,255,255,0.95)" : "rgba(8,30,45,0.55)"; c.lineWidth = pass === 0 ? wd * 4.5 : pass === 1 ? wd : wd * 0.35; c.stroke(); }
    if (hole > 0) { c.globalCompositeOperation = "destination-out"; const poly = (pts) => { c.beginPath(); pts.forEach(([x, z], k) => (k ? c.lineTo(X(x), Y(-z)) : c.moveTo(X(x), Y(-z)))); c.closePath(); c.fill(); };
      poly(Array.from({ length: HN }, (_, k) => hp(k, 0.03))); if (hole > 1) poly([hp(11), hp(0), hp(1), hp(1, 0.39), hp(0, 0.39), hp(11, 0.39)]); if (hole > 2) poly([hp(11), hp(0), hp(1), hp(1, 0.77), hp(0, 0.77), hp(11, 0.77)]); c.globalCompositeOperation = "source-over"; } }); }
// ---------- Eisschollen im Loch (vor dem Einbruch geschlossen) ----------
const SLABS = []; { const C = [0.08, 0.05]; for (let k = 0; k < HN; k += 2) { const pts = [C, hp(k), hp(k + 1), hp(k + 2)].map(([x, z]) => [x, z]);
    const s = shp(pts), g = iceGeo(s), e0 = hp(k), e1 = hp(k + 2), mid = V3((e0[0] + e1[0]) / 2, 0, (e0[1] + e1[1]) / 2); g.translate(-mid.x, 0, -mid.z);
    const m = new THREE.Mesh(g, [ICEMAT, ICEEDGE]); m.position.copy(mid); m.castShadow = m.receiveShadow = true; LAKE.add(m);
    const ax = V3(e1[0] - e0[0], 0, e1[1] - e0[1]).normalize(); const toC = V3(C[0] - mid.x, 0, C[1] - mid.z); if (ax.clone().cross(toC).y > 0) ax.negate(); // Drehung: Mitte nach unten
    SLABS.push({ m, mid, ax, k }); } }
// Randstücke (brechen beim Festhalten ab)
const RIMS = [0, 1].map((r) => { const d0 = r ? 0.36 : 0, d1 = r ? 0.74 : 0.36; const pts = [hp(11, d0), hp(0, d0), hp(1, d0), hp(1, d1), hp(0, d1), hp(11, d1)];
  const s = shp(pts), g = iceGeo(s), o0 = hp(11, d1), o1 = hp(1, d1), mid = V3((o0[0] + o1[0]) / 2, 0, (o0[1] + o1[1]) / 2); g.translate(-mid.x, 0, -mid.z);
  const m = new THREE.Mesh(g, [ICEMAT, ICEEDGE]); m.position.copy(mid); m.castShadow = m.receiveShadow = true; LAKE.add(m); const ax = V3(o1[0] - o0[0], 0, o1[1] - o0[1]).normalize(); const toC = V3(-mid.x, 0, -mid.z); if (ax.clone().cross(toC).y > 0) ax.negate();
  return { m, mid, ax }; });
// kleine treibende Eisbrocken
const CHUNKS = Array.from({ length: 9 }, (_, i) => { const n = 5, r = 0.08 + rnd(i, 1) * 0.12; const pts = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283, rr = r * (0.7 + rnd(i * 9 + k, 2) * 0.5); return [Math.cos(a) * rr + rnd(i, 7) * 16, Math.sin(a) * rr + rnd(i, 8) * 16]; });
  const g = iceGeo(shp(pts), 0.05); g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3()); g.translate(-c.x, 0, -c.z); const m = new THREE.Mesh(g, [ICEMAT, ICEEDGE]); m.visible = false; LAKE.add(m); return m; });
// nasser Film auf dem Eis vor der Lochkante
const WETM = new THREE.MeshPhysicalMaterial({ color: "#cdeaf4", transparent: true, opacity: 0.4, roughness: 0.0, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
const WET = new THREE.Mesh(new THREE.CircleGeometry(1, 24), WETM); WET.rotation.x = -Math.PI / 2; WET.scale.set(1.6, 1.0, 1); WET.position.set(0, 0.004, -1.75); WET.visible = false; LAKE.add(WET);
// Fußspuren vom Ufer bis B (leuchten bei „Da hat das Eis dich getragen“)
const STEPM = new THREE.MeshStandardMaterial({ color: "#a9c4d4", transparent: true, opacity: 0.55, roughness: 0.9, emissive: "#ffd24a", emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const STEPS = []; for (let k = 0; k < 18; k++) { const z = 6.7 - k * 0.36; if (z < 1.25) break; const s = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), STEPM); s.scale.set(1, 1.7, 1); s.rotation.x = -Math.PI / 2; s.position.set((k % 2 ? 0.12 : -0.12) + (rnd(k, 3) - 0.5) * 0.04, 0.004, z); LAKE.add(s); STEPS.push(s); }
// Schneefall (Punkte)
const SNOWN = 1400, SNOWG = new THREE.BufferGeometry(); SNOWG.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SNOWN * 3), 3));
const FLAKE = ctex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const SNOW = new THREE.Points(SNOWG, new THREE.PointsMaterial({ size: 0.05, map: FLAKE, transparent: true, depthWrite: false, color: "#ffffff" })); SNOW.frustumCulled = false; SC.add(SNOW);
function snowfall(t, c, R = 9) { const P = SNOWG.attributes.position.array; for (let i = 0; i < SNOWN; i++) { const ox = (rnd(i, 1) - 0.5) * 2 * R, oz = (rnd(i, 2) - 0.5) * 2 * R, sp = 0.5 + rnd(i, 3) * 0.5, y = (((rnd(i, 4) * 12 - t * sp) % 12) + 12) % 12 - 1.5;
    P[i * 3] = Math.floor(c.x / (2 * R)) * 2 * R + ox + Math.sin(t * 0.8 + i) * 0.15; P[i * 3 + 1] = y; P[i * 3 + 2] = Math.floor(c.z / (2 * R)) * 2 * R + oz + Math.cos(t * 0.6 + i) * 0.15;
    for (const k of [0, 2]) { const cc = k ? c.z : c.x; while (P[i * 3 + k] - cc > R) P[i * 3 + k] -= 2 * R; while (P[i * 3 + k] - cc < -R) P[i * 3 + k] += 2 * R; } } SNOWG.attributes.position.needsUpdate = true; }
// Atemwolken + Blasen (instanziert)
const PUFF = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, depthWrite: false }), 40); PUFF.frustumCulled = false; SC.add(PUFF);
const BUB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#cff6ff", transparent: true, opacity: 0.55, fog: false }), 80); BUB.frustumCulled = false; SC.add(BUB);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _p = V3();
function puffs(t, times) { let k = 0; for (const t0 of times) { const u = (t - t0) / 1.1; if (u < 0 || u > 1) continue; for (let i = 0; i < 6 && k < 40; i++, k++) { _p.set(0.02 + (rnd(i, 1) - 0.5) * 0.06 * (1 + u * 3), -0.06 + u * 0.16 + (rnd(i, 2) - 0.5) * 0.04, -0.3 - u * 0.5 - rnd(i, 3) * 0.1); _p.applyMatrix4(CAM.matrixWorld);
    _s.setScalar((0.02 + u * 0.07) * (0.6 + rnd(i, 4) * 0.6) * Math.sin(Math.min(1, u * 1.4) * Math.PI)); _q.identity(); _m4.compose(_p, _q, _s); PUFF.setMatrixAt(k, _m4); } }
  for (; k < 40; k++) { _m4.makeScale(0, 0, 0); PUFF.setMatrixAt(k, _m4); } PUFF.instanceMatrix.needsUpdate = true; }
function bubbles(t, on, burst = 0) { for (let i = 0; i < 80; i++) { if (!on || (i >= 30 + burst * 50)) { _m4.makeScale(0, 0, 0); BUB.setMatrixAt(i, _m4); continue; } const u = ((t * (0.5 + rnd(i, 1) * 0.6) + rnd(i, 2)) % 1);
    _p.set((rnd(i, 3) - 0.5) * 1.6, -1.2 + u * 2.4, -0.4 - rnd(i, 4) * 1.4); _p.applyMatrix4(CAM.matrixWorld); _p.x += Math.sin(t * 3 + i) * 0.03; _s.setScalar(0.006 + rnd(i, 5) * 0.02); _m4.compose(_p, _q.identity(), _s); BUB.setMatrixAt(i, _m4); } BUB.instanceMatrix.needsUpdate = true; }
// Lichtstrahlen vom Loch (unter Wasser)
const RAYS = []; for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15 + rnd(i, 1) * 0.2, 0.5 + rnd(i, 2) * 0.4, 5, 8, 1, true), new THREE.MeshBasicMaterial({ color: "#bdf2ff", transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
  r.position.set((rnd(i, 3) - 0.5) * 1.2, -2.5, (rnd(i, 4) - 0.5) * 1.2); r.rotation.z = (rnd(i, 5) - 0.5) * 0.4; r.rotation.x = (rnd(i, 6) - 0.5) * 0.4; r.visible = false; LAKE.add(r); RAYS.push(r); }
// ---------- Figuren ----------
const MEOPT = { top: "#e8742a", pants: "#2a3a5a", hair: "#5a3a22", skin: "#e3b08a", hat: "#2a3440", hat2: "#e8742a", boots: "#3a2a20", scarf: "#2a3440" };
const MUROPT = { top: "#2e6fb0", pants: "#24242c", hair: "#1d1410", skin: "#b07a52", beard: true, hat: "#d23a3a", boots: "#2a2a2a", scarf: "#f4f2ee" };
const MUR = person2(3, MUROPT); LAKE.add(MUR.g);
const PLAYER = person2(1, MEOPT); LAKE.add(PLAYER.g);
const MEBODY = person2(1, MEOPT); MEBODY.head.visible = false; LAKE.add(MEBODY.g);
const BRANCH = new THREE.Group(); { BOX(0.07, 0.07, 2.6, MAT("#6a4a30"), 0, 0, 0, BRANCH); for (let k = 0; k < 4; k++) { const b = BOX(0.04, 0.04, 0.5, MAT("#6a4a30"), 0, 0, -0.9 + k * 0.5, BRANCH); b.rotation.y = (k % 2 ? 1 : -1) * 0.6; b.position.x = (k % 2 ? 1 : -1) * 0.12; } } BRANCH.visible = false; LAKE.add(BRANCH);
// Hände an der Kamera (Ich-Perspektive): orange Jackenärmel, rote kalte Hände
const HANDS = new THREE.Group(); CAM.add(HANDS); HANDS.visible = false;
const SLEEVE = new THREE.MeshStandardMaterial({ color: MEOPT.top, roughness: 0.8, flatShading: true });
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.09, -0.17, -0.45); HANDS.add(g); BOX(0.1, 0.09, 0.34, SLEEVE, 0, 0, 0.2, g); BOX(0.105, 0.095, 0.05, MAT("#2a3440"), 0, 0, 0.04, g);
  BOX(0.085, 0.05, 0.12, MAT("#e39a86"), 0, -0.005, -0.06, g); for (let f = 0; f < 4; f++) BOX(0.018, 0.022, 0.07, MAT("#e08a78"), -0.03 + f * 0.02, -0.01, -0.15, g); BOX(0.02, 0.022, 0.06, MAT("#e08a78"), sd * -0.05, -0.01, -0.08, g).rotation.y = sd * 0.5; return { g }; });
const SETS = { LAKE };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
