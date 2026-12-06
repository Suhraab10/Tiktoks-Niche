// ===== Video 22: Low-Poly-3D (Three.js) – 1 Milliarde Kopfgeld: Berlin, U-Bahn, Autobahn, Telefonzelle, Wald, Garage =====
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
// ---------- Hilfen ----------
const ENV = SC.environment;
const ME_OPT = { top: "#2f5fd0", pants: "#24242c", hair: "#5a3a22", skin: "#e3b08a", boots: "#f4f4f4" };
const MUROPT = { top: "#f4f2ee", pants: "#2a3a5a", hair: "#1d1410", skin: "#b07a52", beard: true, boots: "#1a1a1a" };
const HUNTC = ["#3a3a40", "#5a3a2a", "#2a3a2a", "#4a2a2a", "#1d1d24", "#6a5a3a", "#2a3a5a", "#8a2a2a"];
function withPhone(p, k = 1, glow = "#bfe6ff") { const ph = BOX(0.06, 0.11, 0.015, MAT("#141418"), 0, -0.6, 0.06, p.arms[k]); const sc = BOX(0.05, 0.095, 0.004, MAT(glow, { emissive: glow, emissiveIntensity: 1.3 }), 0, 0, 0.009, ph); p.phone = ph; p.phoneScr = sc; return p; }
// Gesucht-Plakat (Canvas): dein Gesicht + Summe
function wantedDraw(c, w, h, amount = "1.000.000.000 €", flash = 0) {
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); const s = w / 512;
  c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 92 * s); c.fillStyle = "#fff"; c.font = `900 ${70 * s}px Nunito`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GESUCHT", w / 2, 50 * s);
  // Gesicht
  c.save(); c.translate(w / 2, h * 0.46); const f = 150 * s; c.fillStyle = "#e3b08a"; c.fillRect(-f, -f, 2 * f, 2 * f); c.fillStyle = "#5a3a22"; c.fillRect(-f * 1.04, -f * 1.08, 2.08 * f, f * 0.55); c.fillRect(-f * 1.04, -f * 0.6, f * 0.22, f * 0.6);
  for (const ex of [-0.45, 0.45]) { c.fillStyle = "#fff"; c.fillRect(ex * f - f * 0.25, -f * 0.12, f * 0.5, f * 0.45); c.fillStyle = "#1a1414"; c.fillRect(ex * f - f * 0.12, -f * 0.02, f * 0.24, f * 0.3); c.fillStyle = "#5a3a22"; c.fillRect(ex * f - f * 0.3, -f * 0.32, f * 0.6, f * 0.12); }
  c.fillStyle = "#6a2a2a"; c.fillRect(-f * 0.3, f * 0.55, f * 0.6, f * 0.12); c.restore();
  c.fillStyle = "#ffd21a"; c.font = `900 ${58 * s}px Nunito`; c.fillText(amount, w / 2, h - 105 * s); c.fillStyle = "#ffffffd0"; c.font = `900 ${34 * s}px Nunito`; c.fillText("TOT ODER LEBENDIG", w / 2, h - 50 * s);
  c.strokeStyle = flash ? "#ff3a3a" : "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
function adDraw(c, w, h, i) { const A = [["SALE", "-70%", "#ff3a8a", "#2a0a3a"], ["KINO", "HEUTE 20 UHR", "#3ad6ff", "#0a1a3a"], ["BURGER", "2 FÜR 1", "#ffd21a", "#3a1a0a"]][i % 3]; const s = w / 512;
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, A[3]); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = A[2]; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${120 * s}px Nunito`; c.fillText(A[0], w / 2, h * 0.42); c.fillStyle = "#fff"; c.font = `900 ${50 * s}px Nunito`; c.fillText(A[1], w / 2, h * 0.62); }
const SCREENS = [];
function screenAt(par, w, h, x, y, z, ry, i) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => adDraw(c, cw, ch, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); BOX(w + 0.6, h + 0.6, 0.4, MAT("#16161c"), 0, 0, -0.25, g); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.add(pl);
  const L = new THREE.PointLight("#ffffff", 0, 30, 1.6); L.position.set(0, 0, 4); g.add(L); const S = { tex, i, state: -1, L, g }; SCREENS.push(S); return S; }
function setScreens(mode, flash) { for (const S of SCREENS) { const st = mode * 2 + (flash ? 1 : 0); if (S.state === st) continue; S.state = st; redraw(S.tex, (c, w, h) => (mode === 0 ? adDraw(c, w, h, S.i) : wantedDraw(c, w, h, mode === 2 ? "2.000.000.000 €" : "1.000.000.000 €", flash))); S.L.color.set(mode ? "#ff4a3a" : ["#ff3a8a", "#3ad6ff", "#ffd21a"][S.i % 3]); } }
// Fassaden-Textur
function facadeTex(base, lit) { return ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) { const on = rnd(x * 7 + y, 9) < lit; c.fillStyle = on ? (rnd(x + y, 3) < 0.6 ? "#ffcf7a" : "#ffe9c0") : "#2a3040"; c.fillRect(x, y, 24, 22); c.fillStyle = "#00000030"; c.fillRect(x, y + 22, 24, 3); } }); }
const FAC = ["#b8846a", "#8a9ab0", "#c8b89a", "#9a6a5a", "#7a8a7a", "#a89aba", "#c8a07a"].map((b) => { const t = facadeTex(b, 0.55); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
function bldg(par, x, z, w, d, h, k, ry = 0) { const t = FAC[k % FAC.length].clone(); t.needsUpdate = true; t.repeat.set(w / 8, h / 16); const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; par.add(b); BOX(w + 0.4, 0.5, d + 0.4, MAT("#4a4a52"), x, h + 0.25, z, par); return b; }
function lampPost(par, x, z, side) { BOX(0.12, 5, 0.12, MAT("#2a2a30"), x, 2.5, z, par); BOX(1.0, 0.1, 0.1, MAT("#2a2a30"), x - side * 0.5, 5, z, par); const b = BOX(0.4, 0.12, 0.25, EMI("#ffe0a0", 2), x - side * 0.95, 4.92, z, par); const l = new THREE.PointLight("#ffcf8a", 6, 14, 1.8); l.position.set(x - side * 0.95, 4.6, z); par.add(l); return l; }
function car(par, x, z, col, ry = 0, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); par.add(g); BOX(1.8, 0.7, 4.2, MAT(col, { roughness: 0.4, metalness: 0.3 }), 0, 0.55, 0, g); BOX(1.6, 0.6, 2.2, MAT("#1a2230", { roughness: 0.1, metalness: 0.5 }), 0, 1.15, -0.2, g);
  for (const [wx, wz] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) BOX(0.25, 0.6, 0.6, MAT("#111"), wx, 0.3, wz, g); BOX(1.5, 0.15, 0.05, EMI("#fff4d0", 2), 0, 0.65, -2.11, g); BOX(1.5, 0.12, 0.05, EMI("#ff2a2a", 1.5), 0, 0.7, 2.11, g); return g; }
const pineGeo = new THREE.ConeGeometry(1, 1, 7);
function pines(par, list, col = "#1f4a38", snow = null) { const n = list.length, trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 6), MAT("#4a3424"), n), tiers = new THREE.InstancedMesh(pineGeo, MAT(col), n * 3), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  list.forEach(([x, z, h, s], i) => { m.compose(V3(x, h * 0.12, z), q, V3(1, h * 0.24, 1)); trunk.setMatrixAt(i, m); for (let j = 0; j < 3; j++) { const w = h * (0.32 - j * 0.08), y = h * (0.22 + j * 0.24), th = h * 0.38; q.setFromAxisAngle(V3(0, 1, 0), s * 6 + j); m.compose(V3(x, y + th / 2, z), q, V3(w, th, w)); tiers.setMatrixAt(i * 3 + j, m); } });
  for (const im of [trunk, tiers]) { im.castShadow = true; im.receiveShadow = true; par.add(im); } return { trunk, tiers }; }
// ==================== SET 1: Berlin, Abenddämmerung ====================
const CITY = new THREE.Group(); SC.add(CITY);
{ const asph = ctex(512, 512, (c, w, h) => { c.fillStyle = "#3a3a42"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#44444c" : "#303036"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#e8e0c0"; c.fillRect(w / 2 - 6, 0, 12, h / 2); }); asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(1, 30);
  PLANE(12, 400, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.35, metalness: 0.1 }), CITY, 0, 0, -150, 0, -Math.PI / 2);
  const pave = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8a8478"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a665e"; for (let k = 0; k < w; k += 32) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(2, 100);
  for (const sx of [-1, 1]) { const pv = PLANE(11, 400, new THREE.MeshStandardMaterial({ map: pave, roughness: 0.6 }), CITY, sx * 11.6, 0.12, -150, 0, -Math.PI / 2); BOX(0.25, 0.14, 400, MAT("#9a948a"), sx * 6.1, 0.07, -150, CITY); }
  // Gebäude
  for (const sx of [-1, 1]) { let z = 30; let k = sx > 0 ? 3 : 0; while (z > -260) { const d = 14 + rnd(k, 3) * 12, h = 20 + rnd(k, 4) * 26, w = 14; bldg(CITY, sx * (17 + w / 2), z - d / 2, w, d - 0.6, h, k); z -= d; k++; } }
  bldg(CITY, 0, -275, 60, 20, 40, 5);
  // Fernsehturm
  const ft = new THREE.Group(); ft.position.set(-60, 0, -480); CITY.add(ft); const cm = MAT("#d8d4cc", { flatShading: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 210, 16), cm); sh.position.y = 105; ft.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), MAT("#b8bcc8", { metalness: 0.6, roughness: 0.3, flatShading: false })); ball.position.y = 215; ft.add(ball); BOX(34, 3, 34, MAT("#9a9aa4"), 0, 205, 0, ft).scale.set(0.9, 1, 0.9);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 80, 8), MAT("#e8e4dc")); ant.position.y = 270; ft.add(ant); for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.6, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030", fog: false })); r.position.set(0, 240 + k * 18, 2); ft.add(r); } }
// Bildschirme
screenAt(CITY, 14, 8, 16.7, 13, -26, -Math.PI / 2, 0); screenAt(CITY, 12, 7, -16.7, 16, -48, Math.PI / 2, 1); screenAt(CITY, 22, 12, 0, 24, -264.5, 0, 2); screenAt(CITY, 10, 6, 16.7, 10, -64, -Math.PI / 2, 1); screenAt(CITY, 8, 10, -16.7, 9, -12, Math.PI / 2, 0);
const CLAMPS = []; for (let z = 10; z > -200; z -= 16) for (const sx of [-1, 1]) CLAMPS.push(lampPost(CITY, sx * 6.6, z + (sx > 0 ? 8 : 0), sx));
// U-Bahn-Eingang
{ const g = new THREE.Group(); g.position.set(-9.5, 0.12, -12); CITY.add(g); PLANE(1.8, 4.5, MAT("#0a0a0e"), g, 0, 0.01, 0, 0, -Math.PI / 2); for (const sx of [-1, 1]) BOX(0.06, 1.0, 4.5, MAT("#3a6a4a"), sx * 0.95, 0.5, 0, g); BOX(1.95, 1.0, 0.06, MAT("#3a6a4a"), 0, 0.5, -2.25, g);
  BOX(0.12, 3.2, 0.12, MAT("#2a2a30"), 1.3, 1.6, 2.4, g); const u = ctex(128, 128, (c, w, h) => { c.fillStyle = "#1a5ab8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 100px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("U", w / 2, h / 2 + 6); });
  const um = new THREE.MeshBasicMaterial({ map: u, toneMapped: false }); BOX(0.8, 0.8, 0.12, um, 1.3, 3.5, 2.4, g); }
// Autos + Leute
const CCARS = []; for (let i = 0; i < 14; i++) { const lane = i % 2 ? 2.8 : -2.8; const c = car(CITY, lane, -10 - i * 13, CLO[i % 10], lane > 0 ? Math.PI : 0); c.userData = { lane, z0: -10 - i * 13 + rnd(i, 1) * 5, sp: 6 + rnd(i, 2) * 4 }; CCARS.push(c); }
const CROWD = []; for (let i = 0; i < 64; i++) { const p = withPhone(person2(i + 20, { top: CLO[i % 10] })); const sx = i % 2 ? 1 : -1; let x = sx * (7 + rnd(i, 1) * 9), z = 8 - rnd(i, 2) * 50; if (i < 14) { x = -14 + rnd(i, 4) * 8; z = 3 - rnd(i, 5) * 9; } if (Math.hypot(x + 9, z) < 1.6) x -= 2.5; if (x < -9 && x > -11 && z < -9 && z > -15) x -= 3; if (Math.abs(x + 9.5) < 1.6 && z < 1 && z > -14) x += x > -9.5 ? 2 : -2.5; if (x > -9 && Math.hypot(x + 9, z) < 4) x += 3;
  p.home = V3(x, 0.12, z); p.g.position.copy(p.home); p.walk = rnd(i, 3) < 0.45 ? (rnd(i, 6) < 0.5 ? 1 : -1) : 0; p.phone.visible = false; CITY.add(p.g); CROWD.push(p); }
const SHOUTER = withPhone(person2(7, { top: "#8a2a2a", hair: "#2a1d18", skin: "#c98f68", pants: "#3a3a40" })); CITY.add(SHOUTER.g);
const MEFULL = person2(1, ME_OPT); SC.add(MEFULL.g); MEFULL.g.visible = false; // du (Außensicht)
const COFFEE = new THREE.Group(); { BOX(0.07, 0.11, 0.07, MAT("#f4f2ee"), 0, 0, 0, COFFEE); BOX(0.075, 0.03, 0.075, MAT("#5a3a22"), 0, 0.01, 0, COFFEE); BOX(0.08, 0.012, 0.08, MAT("#f4f2ee"), 0, 0.062, 0, COFFEE); }
// ==================== SET 2: U-Bahn (x = 1000) ====================
const UB = new THREE.Group(); UB.position.set(1000, 0, 0); SC.add(UB);
const PLAT = new THREE.Group(); UB.add(PLAT); // Bahnsteig bewegt sich (Zug fährt)
{ const fl = MAT("#d8d2c8"); PLANE(2.8, 14, MAT("#6a6a70"), UB, 0, 0, 0, 0, -Math.PI / 2); PLANE(2.8, 14, MAT("#f2f0ea"), UB, 0, 2.3, 0, 0, Math.PI / 2);
  const wall = MAT("#f2d23a"); PLANE(14, 2.3, MAT("#e8e2d0"), UB, 1.4, 1.15, 0, -Math.PI / 2); for (const z of [-6, 6]) PLANE(2.8, 2.3, MAT("#e8e2d0"), UB, 0, 1.15, z, z > 0 ? Math.PI : 0);
  // linke Wand mit Türöffnung (z -0.7..0.7) und Fenstern
  for (const [z0, z1] of [[-7, -0.7], [0.7, 7]]) { const zc = (z0 + z1) / 2, L = z1 - z0; PLANE(L, 0.9, MAT("#e8e2d0"), UB, -1.4, 0.45, zc, Math.PI / 2); PLANE(L, 0.35, MAT("#e8e2d0"), UB, -1.4, 2.12, zc, Math.PI / 2); }
  for (let k = 0; k < 6; k++) { const z = -6 + k * 2.4; if (Math.abs(z) < 1.2) continue; BOX(0.08, 0.85, 0.12, MAT("#d8d2c0"), -1.4, 1.35, z, UB); }
  PLANE(1.4, 0.2, MAT("#e8e2d0"), UB, -1.4, 2.2, 0, Math.PI / 2);
  for (let k = -2; k <= 2; k++) { if (k === 0) continue; const z = k * 2.4; BOX(0.5, 0.45, 1.6, MAT("#2a4a9a"), 1.1, 0.45, z, UB); BOX(0.12, 0.5, 1.6, MAT("#2a4a9a"), 1.32, 0.9, z, UB); }
  for (const z of [-3.6, 3.6]) BOX(0.05, 2.3, 0.05, MAT("#f2d23a", { metalness: 0.4, roughness: 0.3 }), 0.2, 1.15, z, UB);
  for (let k = -2; k <= 2; k++) BOX(0.4, 0.04, 1.6, EMI("#fff8e8", 1.4), 0, 2.28, k * 2.6, UB);
  // Bahnsteig
  const tile = ctex(256, 256, (c, w, h) => { c.fillStyle = "#c8c0b0"; c.fillRect(0, 0, w, h); c.fillStyle = "#a8a090"; for (let k = 0; k < w; k += 64) { c.fillRect(k, 0, 3, h); c.fillRect(0, k, w, 3); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(2, 40);
  PLANE(6, 200, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.6 }), PLAT, -4.6, 0.05, 0, 0, -Math.PI / 2); PLANE(0.4, 200, MAT("#f2d23a"), PLAT, -1.75, 0.06, 0, 0, -Math.PI / 2);
  const wt = ctex(256, 256, (c, w, h) => { c.fillStyle = "#3a8a6a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a6a50"; for (let k = 0; k < w; k += 32) { c.fillRect(k, 0, 2, h); c.fillRect(0, k, w, 2); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(40, 2);
  PLANE(200, 4, new THREE.MeshStandardMaterial({ map: wt }), PLAT, -7.6, 2, 0, Math.PI / 2); for (let z = -92; z < 100; z += 8) { BOX(0.5, 4, 0.5, MAT("#5a6a70"), -5.2, 2, z, PLAT); BOX(1.6, 0.04, 0.3, EMI("#f8f4e8", 1.5), -4.6, 3.6, z + 4, PLAT); }
  const nm = ctex(512, 128, (c, w, h) => { c.fillStyle = "#1a5ab8"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 72px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Alexanderplatz", w / 2, h / 2 + 4); });
  for (const z of [-20, 4, 28]) PLANE(3, 0.75, new THREE.MeshBasicMaterial({ map: nm, toneMapped: false }), PLAT, -7.55, 2.6, z, Math.PI / 2);
  PLAT.add(new THREE.AmbientLight("#ffffff", 0)); }
const DOORS = [-1, 1].map((sd) => { const g = new THREE.Group(); UB.add(g); const ym = MAT("#f2d23a"); BOX(0.06, 0.8, 0.7, ym, 0, 0.4, 0, g); BOX(0.06, 0.25, 0.7, ym, 0, 1.88, 0, g); BOX(0.06, 1.0, 0.1, ym, 0, 1.3, -0.3, g); BOX(0.06, 1.0, 0.1, ym, 0, 1.3, 0.3, g); BOX(0.02, 1.0, 0.5, MAT("#9ac4d8", { transparent: true, opacity: 0.18, roughness: 0.05 }), 0, 1.3, 0, g); BOX(0.08, 0.08, 0.04, MAT("#1a1a1a"), 0, 1.0, -sd * 0.34, g); g.userData.sd = sd; return g; });
const UBL = new THREE.PointLight("#fff4e0", 10, 10, 1.5); UBL.position.set(0, 2.1, 0); UB.add(UBL); const UBL2 = new THREE.PointLight("#f8f4ff", 14, 20, 1.5); UBL2.position.set(-4.5, 3.2, 0); PLAT.add(UBL2);
const UBH = []; for (let i = 0; i < 8; i++) { const p = person2(i + 100, { top: HUNTC[i % 8] }); PLAT.add(p.g); UBH.push(p); }
// ==================== SET 3: Autobahn, Morgen (x = 2000) ====================
const HWY = new THREE.Group(); HWY.position.set(2000, 0, 0); SC.add(HWY);
{ const asph = ctex(512, 512, (c, w, h) => { c.fillStyle = "#4a4a50"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#52525a" : "#404046"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#f4f4f0"; for (const x of [0.02, 0.98]) c.fillRect(x * w - 4, 0, 8, h); for (const x of [0.34, 0.66]) c.fillRect(x * w - 3, 0, 6, h / 2); }); asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(1, 60);
  for (const sx of [-1, 1]) PLANE(11, 1200, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.6 }), HWY, sx * 6.5, 0.02, -300, 0, -Math.PI / 2);
  BOX(0.6, 0.8, 1200, MAT("#c8c8c0"), 0, 0.4, -300, HWY);
  const grass = ctex(512, 512, (c, w, h) => { c.fillStyle = "#6a9a3a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#7aaa48" : "#5a8a32"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 4, 4); } }); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(60, 60);
  PLANE(1600, 1600, new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 }), HWY, 0, 0, -300, 0, -Math.PI / 2);
  // Felder (Streifen)
  for (let i = 0; i < 16; i++) { const sx = i % 2 ? 1 : -1; PLANE(60 + rnd(i, 1) * 60, 70, MAT(["#c8b04a", "#8aa83a", "#b89a5a", "#6a8a30"][i % 4]), HWY, sx * (60 + rnd(i, 2) * 80), 0.03, -60 - (i >> 1) * 80, rnd(i, 3) * 0.3, -Math.PI / 2); }
  // Brücke
  BOX(4, 0.7, 36, MAT("#b8b4aa"), 0, 6, 0, HWY).rotation.y = Math.PI / 2; for (const sx of [-1, 1]) { BOX(36, 1.0, 0.15, MAT("#9a9a96"), 0, 6.85, sx * 1.9, HWY); for (const px of [-13, 0, 13]) BOX(1.2, 6, 1.2, MAT("#a8a49a"), px, 3, 0, HWY); }
  const tr = []; for (let i = 0; i < 160; i++) { const sx = i % 2 ? 1 : -1; tr.push([sx * (16 + rnd(i, 1) * 60), 40 - rnd(i, 2) * 500, 6 + rnd(i, 3) * 6, rnd(i, 4)]); } pines(HWY, tr, "#2f5a30");
  for (let i = 0; i < 4; i++) { const w = new THREE.Group(); w.position.set((i % 2 ? 1 : -1) * (120 + i * 30), 0, -200 - i * 90); HWY.add(w); BOX(2, 60, 2, MAT("#f4f4f4"), 0, 30, 0, w); const r = new THREE.Group(); r.position.set(0, 60, 1.5); w.add(r); for (let k = 0; k < 3; k++) { const b = BOX(1.2, 22, 0.4, MAT("#f4f4f4"), 0, 11, 0, new THREE.Group()); const a = new THREE.Group(); a.rotation.z = k * 2.094; a.add(b.parent); r.add(a); } w.userData.r = r; HWY.userData["w" + i] = r; } }
const TRUCK = new THREE.Group(); { BOX(2.5, 3.2, 9, MAT("#e8e4dc"), 0, 2.2, 1.2, TRUCK); BOX(2.5, 2.4, 2.4, MAT("#c0392b"), 0, 1.8, -4.6, TRUCK); BOX(2.2, 1.0, 0.05, MAT("#1a2230", { roughness: 0.1 }), 0, 2.4, -5.81, TRUCK); for (const z of [-4.5, 0, 3.5]) for (const sx of [-1, 1]) BOX(0.4, 1.0, 1.0, MAT("#111"), sx * 1.15, 0.5, z, TRUCK);
  const lg = ctex(512, 128, (c, w, h) => { c.fillStyle = "#e8e4dc"; c.fillRect(0, 0, w, h); c.fillStyle = "#c0392b"; c.font = "900 70px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SPEDITION", w / 2, h / 2); }); for (const sx of [-1, 1]) PLANE(7, 1.6, new THREE.MeshStandardMaterial({ map: lg }), TRUCK, sx * 1.26, 2.4, 1.2, sx * Math.PI / 2); }
HWY.add(TRUCK);
const HCARS = []; for (let i = 0; i < 46; i++) { const c = car(HWY, -2.2 - (i % 3) * 3.1 + 2 * 0, 0, HUNTC[i % 8], 0); c.position.x = -1.6 - (i % 3) * 3.4; c.userData = { i, off: 30 + i * 7 + rnd(i, 1) * 5 }; HCARS.push(c); }
const PHONE = new THREE.Group(); { BOX(0.075, 0.15, 0.012, MAT("#141418"), 0, 0, 0, PHONE); } const PHSCR = ctex(256, 512, () => {}); { const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.138), new THREE.MeshBasicMaterial({ map: PHSCR, toneMapped: false })); sc.position.z = 0.007; PHONE.add(sc); } SC.add(PHONE); PHONE.visible = false; const PHONEH = PHONE.clone(); PHONEH.visible = false;
function phoneDraw(mode, t) { redraw(PHSCR, (c, w, h) => { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === "map") { c.fillStyle = "#dfe6d8"; c.fillRect(0, 60, w, h - 60); c.strokeStyle = "#ffffff"; c.lineWidth = 14; for (const [x0, y0, x1, y1] of [[0, 200, w, 260], [80, 60, w - 60, h], [0, 400, w, 330]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.fillStyle = "#9ac46a"; c.fillRect(150, 100, 70, 70);
    const r = 14 + (t * 2 % 1) * 30; c.fillStyle = `rgba(255,60,60,${0.5 - (t * 2 % 1) * 0.5})`; c.beginPath(); c.arc(w / 2, 290, r, 0, 7); c.fill(); c.fillStyle = "#ff3a3a"; c.beginPath(); c.arc(w / 2, 290, 14, 0, 7); c.fill();
    c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 60); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("STANDORT WIRD GETEILT", w / 2, 32); }
  if (mode === "count") { c.fillStyle = "#e3262b"; c.font = "900 30px Nunito"; c.fillText("TAG 30", w / 2, 140); c.fillStyle = "#fff"; c.font = "900 64px Nunito"; const L = countLeft(t); c.fillText(L <= 0 ? "00:00:00" : "23:59:" + String(clamp(60 - Math.ceil(L), 50, 59)).padStart(2, "0"), w / 2, 250); }
  if (mode === "alert") { c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 36px Nunito"; c.fillText("EILMELDUNG", w / 2, 120); c.font = "900 30px Nunito"; c.fillText("KOPFGELD", w / 2, 220); c.fillStyle = "#ffd21a"; c.font = "900 34px Nunito"; c.fillText("2 MRD €", w / 2, 280); } }); }
// ==================== SET 4: Telefonzelle, Regen-Nacht (x = 3000) ====================
const BOOTH = new THREE.Group(); BOOTH.position.set(3000, 0, 0); SC.add(BOOTH);
{ const wet = new THREE.MeshStandardMaterial({ color: "#2a2a32", roughness: 0.12, metalness: 0.4 }); PLANE(60, 200, wet, BOOTH, 0, 0, -60, 0, -Math.PI / 2); PLANE(10, 200, new THREE.MeshStandardMaterial({ color: "#4a4a50", roughness: 0.2, metalness: 0.3 }), BOOTH, -6, 0.12, -60, 0, -Math.PI / 2);
  for (const sx of [-1, 1]) { let z = 20, k = sx > 0 ? 2 : 5; while (z > -160) { const d = 12 + rnd(k, 3) * 10, h = 14 + rnd(k, 4) * 14; bldg(BOOTH, sx * (sx < 0 ? 18 : 15), z - d / 2, 14, d - 0.5, h, k); z -= d; k++; } }
  const bg = new THREE.Group(); bg.position.set(-8, 0.12, -6); BOOTH.add(bg); BOOTH.userData.b = bg; const fr = MAT("#8a8f96", { metalness: 0.5, roughness: 0.4 });
  for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) BOX(0.08, 2.4, 0.08, fr, x, 1.2, z, bg); BOX(1.2, 0.12, 1.2, fr, 0, 2.42, 0, bg); for (const [x, z, ry] of [[0, -0.55, 0], [-0.55, 0, Math.PI / 2]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), new THREE.MeshStandardMaterial({ color: "#bfd8e8", transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide })); gl.position.set(x, 1.25, z); gl.rotation.y = ry; bg.add(gl); }
  const sg = ctex(256, 64, (c, w, h) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a2a30"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TELEFON", w / 2, h / 2 + 2); }); for (const r of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const p = PLANE(1.1, 0.26, new THREE.MeshBasicMaterial({ map: sg }), bg, Math.sin(r) * 0.61, 2.25, Math.cos(r) * 0.61, r); }
  BOX(0.4, 0.6, 0.2, MAT("#3a3a40"), 0.2, 1.35, -0.44, bg); BOX(0.28, 0.16, 0.02, EMI("#9fe8ff", 0.25), 0.2, 1.5, -0.33, bg); const bl = new THREE.PointLight("#dff0ff", 5, 6, 1.5); bl.position.set(0, 2.2, 0); bg.add(bl);
  for (let z = 10; z > -120; z -= 14) lampPost(BOOTH, -10.2, z, -1); }
const RECEIVER = new THREE.Group(); { BOX(0.07, 0.07, 0.24, MAT("#1a1a1e"), 0, 0, 0, RECEIVER); BOX(0.08, 0.09, 0.07, MAT("#1a1a1e"), 0, -0.03, -0.12, RECEIVER); BOX(0.08, 0.09, 0.07, MAT("#1a1a1e"), 0, -0.03, 0.12, RECEIVER); } BOOTH.userData.b.add(RECEIVER);
const RAINN = 1800, RAING = new THREE.BufferGeometry(); RAING.setAttribute("position", new THREE.BufferAttribute(new Float32Array(RAINN * 6), 3));
const RAIN = new THREE.LineSegments(RAING, new THREE.LineBasicMaterial({ color: "#a8c0d8", transparent: true, opacity: 0.45 })); RAIN.frustumCulled = false; SC.add(RAIN); RAIN.visible = false;
function rainfall(t, c, R = 8) { const P = RAING.attributes.position.array; for (let i = 0; i < RAINN; i++) { let x = c.x + ((rnd(i, 1) * 2 * R - (c.x % (2 * R)) + 4 * R) % (2 * R)) - R, z = c.z + ((rnd(i, 2) * 2 * R - (c.z % (2 * R)) + 4 * R) % (2 * R)) - R, y = (((rnd(i, 3) * 10 - t * 14) % 10) + 10) % 10 - 1;
  P[i * 6] = x; P[i * 6 + 1] = y; P[i * 6 + 2] = z; P[i * 6 + 3] = x + 0.02; P[i * 6 + 4] = y + 0.35; P[i * 6 + 5] = z; } RAING.attributes.position.needsUpdate = true; }
// ==================== SET 5: Wald bei Nacht (x = 4000) ====================
const FOR = new THREE.Group(); FOR.position.set(4000, 0, 0); SC.add(FOR);
const FTREES = []; { const L = []; for (let i = 0; i < 520; i++) { const x = (rnd(i, 1) - 0.5) * 120, z = (rnd(i, 2) - 0.5) * 120; if (Math.hypot(x, z) < 4.5) continue; L.push([x, z, 7 + rnd(i, 3) * 7, rnd(i, 4)]); } FTREES.push(pines(FOR, L, "#1a3a2a")); }
const FGROUND = PLANE(400, 400, MAT("#2a3a24"), FOR, 0, 0, 0, 0, -Math.PI / 2);
for (let i = 0; i < 40; i++) BOX(0.6 + rnd(i, 1), 0.3, 0.6 + rnd(i, 2), MAT("#3a3a34"), (rnd(i, 3) - 0.5) * 30, 0.1, (rnd(i, 4) - 0.5) * 30, FOR);
const DRONE = new THREE.Group(); { BOX(0.5, 0.15, 0.5, MAT("#1a1a1e"), 0, 0, 0, DRONE); for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) { BOX(0.5, 0.04, 0.06, MAT("#2a2a2e"), x / 2, 0, z / 2, DRONE).rotation.y = Math.atan2(z, x); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.01, 12), MAT("#6a6a70", { transparent: true, opacity: 0.5 })); r.position.set(x, 0.05, z); DRONE.add(r); }
  BOX(0.06, 0.06, 0.06, EMI("#ff2a2a", 3), 0.25, -0.05, 0.25, DRONE); BOX(0.06, 0.06, 0.06, EMI("#3aff6a", 3), -0.25, -0.05, 0.25, DRONE); const sl = new THREE.SpotLight("#e8f4ff", 60, 30, 0.35, 0.5, 1.2); sl.position.set(0, -0.1, 0); DRONE.add(sl); sl.target.position.set(0, -10, 0); DRONE.add(sl.target);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 10, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#dff0ff", transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.y = -5; DRONE.add(cone); DRONE.userData.cone = cone; }
FOR.add(DRONE);
const FHUNT = []; for (let i = 0; i < 9; i++) { const p = person2(i + 200, { top: HUNTC[i % 8] }); FOR.add(p.g); BOX(0.08, 0.08, 0.25, EMI("#fff8e0", 2), 0, -0.55, 0.12, p.arms[1]); FHUNT.push(p); }
const MEFOR = person2(1, ME_OPT); FOR.add(MEFOR.g);
const FOIL = ctex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#f8d870"); g.addColorStop(0.5, "#b8862a"); g.addColorStop(1, "#ffe9a0"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { c.strokeStyle = rnd(i, 1) < 0.5 ? "rgba(255,255,220,0.6)" : "rgba(90,60,10,0.45)"; c.lineWidth = 1 + rnd(i, 2) * 3; c.beginPath(); c.moveTo(rnd(i, 3) * w, rnd(i, 4) * h); c.lineTo(rnd(i, 5) * w, rnd(i, 6) * h); c.stroke(); } });
const BLANKET = new THREE.Group(); CAM.add(BLANKET); BLANKET.visible = false; { const fm = new THREE.MeshStandardMaterial({ map: FOIL, metalness: 0.2, roughness: 0.35, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: FOIL, emissiveIntensity: 0.75 });
  for (let k = 0; k < 12; k++) { const g = new THREE.PlaneGeometry(0.16, 0.16, 6, 6), P = g.attributes.position.array; for (let i = 0; i < P.length; i += 3) P[i + 2] = (rnd(i + k * 100, 7) - 0.5) * 0.03; g.computeVertexNormals(); const m = new THREE.Mesh(g, fm); const a = k / 12 * 6.283; m.position.set(Math.cos(a) * (0.17 + rnd(k, 3) * 0.03), Math.sin(a) * (0.3 + rnd(k, 4) * 0.04), -0.3); m.lookAt(0, 0, 0.3); m.rotateZ(rnd(k, 8)); BLANKET.add(m); } }
// ==================== SET 6: Murats Garage (x = 5000) ====================
const GAR = new THREE.Group(); GAR.position.set(5000, 0, 0); SC.add(GAR);
{ const con = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8a8880"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#7a7870" : "#9a988e"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } }); con.wrapS = con.wrapT = THREE.RepeatWrapping; con.repeat.set(3, 3);
  const cm = new THREE.MeshStandardMaterial({ map: con, roughness: 0.85 }); PLANE(8, 10, cm, GAR, 0, 0, 0, 0, -Math.PI / 2); PLANE(8, 10, MAT("#6a6862"), GAR, 0, 3, 0, 0, Math.PI / 2);
  const brick = ctex(256, 256, (c, w, h) => { c.fillStyle = "#9a5a42"; c.fillRect(0, 0, w, h); c.fillStyle = "#7a4632"; for (let y = 0; y < h; y += 24) { c.fillRect(0, y, w, 3); for (let x = (y / 24 % 2) * 24; x < w; x += 48) c.fillRect(x, y, 3, 24); } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 1.2);
  const bm = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 }); PLANE(10, 3, bm, GAR, -4, 1.5, 0, Math.PI / 2); PLANE(10, 3, bm, GAR, 4, 1.5, 0, -Math.PI / 2); PLANE(8, 3, bm, GAR, 0, 1.5, 5, Math.PI);
  PLANE(2, 3, bm, GAR, -3, 1.5, -5); PLANE(2, 3, bm, GAR, 3, 1.5, -5); PLANE(4, 0.5, bm, GAR, 0, 2.75, -5);
  // Sofa, Werkbank, Regal, Matratze
  BOX(2.2, 0.45, 0.9, MAT("#5a3a5a"), -2.6, 0.25, 2.5, GAR).rotation.y = Math.PI / 2; BOX(0.25, 0.6, 2.2, MAT("#5a3a5a"), -3.75, 0.6, 2.5, GAR);
  BOX(2.4, 0.08, 0.7, MAT("#8a6a4a"), 2.6, 0.9, 3.0, GAR).rotation.y = Math.PI / 2; for (let i = 0; i < 8; i++) BOX(0.2 + rnd(i, 1) * 0.3, 0.15 + rnd(i, 2) * 0.3, 0.2 + rnd(i, 3) * 0.2, MAT(CLO[i % 10]), 2.7 + (rnd(i, 4) - 0.5) * 0.4, 1.0 + rnd(i, 5) * 0.1, 2.0 + i * 0.25, GAR);
  BOX(1.4, 0.2, 2.0, MAT("#c8c0b0"), -2.9, 0.1, -1.6, GAR); for (let i = 0; i < 12; i++) BOX(0.3, 0.4, 0.3, MAT(i % 2 ? "#b8a078" : "#a89068"), 3.3, 0.2 + (i % 3) * 0.42, -3.5 + Math.floor(i / 3) * 0.4, GAR); }
const GARTV = ctex(512, 288, (c, w, h) => { c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); }); { BOX(1.7, 1.0, 0.08, MAT("#111"), 0, 1.9, 4.95, GAR); const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: GARTV, toneMapped: false })); tv.position.set(0, 1.9, 4.9); tv.rotation.y = Math.PI; GAR.add(tv); }
const ROLL = new THREE.Group(); ROLL.position.set(0, 0, -5); GAR.add(ROLL); { for (let k = 0; k < 14; k++) BOX(4, 0.2, 0.06, MAT(k % 2 ? "#7a8088" : "#6a7078", { metalness: 0.5, roughness: 0.5 }), 0, 0.1 + k * 0.2, 0, ROLL); }
const BULB = new THREE.PointLight("#ffd8a0", 14, 14, 1.4); BULB.position.set(0, 2.7, 1); GAR.add(BULB); BOX(0.12, 0.16, 0.12, EMI("#ffe0a0", 3), 0, 2.82, 1, GAR);
const OUTL = new THREE.SpotLight("#dfe8ff", 0, 25, 0.6, 0.5, 1.2); OUTL.position.set(0, 2.5, -9); OUTL.target.position.set(0, 0.5, 2); GAR.add(OUTL); GAR.add(OUTL.target);
const GHUNT = []; for (let i = 0; i < 10; i++) { const p = withPhone(person2(i + 300, { top: HUNTC[i % 8] })); p.phone.visible = false; GAR.add(p.g); GHUNT.push(p); }
const MURG = withPhone(person2(3, MUROPT), 1, "#9fe8ff"); GAR.add(MURG.g); MURG.phone.visible = false;
const MUROLD = withPhone(person2(3, MUROPT)); SC.add(MUROLD.g); MUROLD.g.visible = false; // Murat am Telefon (Garage, Tag 7)
const RECV2 = RECEIVER.clone(); SC.add(RECV2); RECV2.visible = false;
// Hände an der Kamera (blauer Hoodie)
const HANDS = new THREE.Group(); CAM.add(HANDS); HANDS.visible = false;
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.09, -0.17, -0.45); HANDS.add(g); BOX(0.1, 0.09, 0.34, MAT(ME_OPT.top), 0, 0, 0.2, g); BOX(0.085, 0.05, 0.12, MAT(ME_OPT.skin), 0, -0.005, -0.06, g); for (let f = 0; f < 4; f++) BOX(0.018, 0.022, 0.07, MAT(ME_OPT.skin), -0.03 + f * 0.02, -0.01, -0.15, g); BOX(0.02, 0.022, 0.06, MAT(ME_OPT.skin), sd * -0.05, -0.01, -0.08, g).rotation.y = sd * 0.5; return { g }; });
const SETS = { CITY, UB, HWY, BOOTH, FOR, GAR };
function showSet(n) { for (const k in SETS) SETS[k].visible = k === n; }
function render3D() { R3.render(SC, CAM); return glc; }
HAND[1].g.add(COFFEE); COFFEE.position.set(0, 0.05, -0.1); COFFEE.visible = false; HAND[1].g.add(PHONEH); PHONEH.position.set(0, 0.03, -0.12); PHONEH.rotation.x = -1.2; HAND[1].g.add(RECV2); RECV2.position.set(0, 0.05, -0.1);
// Wärmebild: Menschen im Wald auf Ebene 1 (heiß)
const TCOLD = new THREE.MeshLambertMaterial({ color: "#1c0a3c" }), TTREE = new THREE.MeshLambertMaterial({ color: "#4a1a6a" }), THOT = new THREE.MeshBasicMaterial({ color: "#ffe27a" });
FHUNT.forEach((p) => p.g.traverse((o) => o.layers.enable(1))); MEFOR.g.traverse((o) => o.layers.enable(1));
function thermalRender(meHot) { MEFOR.g.traverse((o) => (meHot ? o.layers.enable(1) : o.layers.disable(1))); const bg = SC.background, fog = SC.fog; SC.background = new THREE.Color("#12062a"); SC.fog = null; const sw = []; FOR.traverse((o) => { if (o.isMesh && !o.layers.isEnabled(1) && o !== DRONE.userData.cone) { sw.push([o, o.material]); o.material = o.isInstancedMesh ? TTREE : TCOLD; } }); DRONE.userData.cone.visible = false; R3.render(SC, CAM); sw.forEach(([o, m]) => (o.material = m));
  R3.autoClear = false; R3.clearDepth(); SC.background = null; SC.overrideMaterial = THOT; CAM.layers.set(1); R3.render(SC, CAM); CAM.layers.set(0); R3.autoClear = true; SC.overrideMaterial = null; SC.background = bg; SC.fog = fog; return glc; }
