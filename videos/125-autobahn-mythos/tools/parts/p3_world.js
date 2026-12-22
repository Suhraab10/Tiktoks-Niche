// =====================================================================
// ZONE (Video 125 „Autobahn-Mythos“): sechs Sets, je 200 m auseinander (Nebel trennt sie)
//   Garten x 0 · Karte x 200 · Straße 1933 x 400 · Auto-Ausstellung x 600 · Autobahn x 800 (entlang z) · Gedenken x 1000
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.5;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#dfe8f0"), 0.01); ZONE.background = new THREE.Color("#bcd8f0");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), blobM); b.position.y = 0.006; b.renderOrder = 1; ZONE.add(b); c.blob = b; return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const hemi = new THREE.HemisphereLight("#dfeaff", "#5a4a3a", 0.5); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe0b0", 3.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4;
const rim = new THREE.DirectionalLight("#9ac8ff", 1.4); ZONE.add(rim, rim.target);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 10) { sun.target.position.set(x, y, z); sun.position.set(x - 20, y + 16, z + 8); rim.target.position.set(x, y, z); rim.position.set(x + 10, y + 12, z - 14); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
const PI = Math.PI;
// ---------- Kontaktschatten ----------
const blobT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
var blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });
function blob(x, z, sx, sz, y = 0.004) { const b = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobM, x, y, z); b.scale.set(sx, 1, sz); b.renderOrder = 1; ZONE.add(b); return b; }
const grassTex = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(3); c.fillStyle = "#5aa040"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `hsl(${95 + r() * 20},${45 + r() * 15}%,${32 + r() * 16}%)`; c.fillRect(r() * w, r() * h, 2, 5); } }, [40, 40]);
const grassM = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 });
function ground(x, z, w, d, m = grassM) { const g = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, x, 0, z); g.receiveShadow = true; ZONE.add(g); return g; }
const inst = instancer(ZONE);
function tree(x, z, s = 1, seed = 1) { const r = mulberry32(seed); inst.add("trunk", new THREE.CylinderGeometry(0.12, 0.18, 1, 8), M("#6a4a2a"), V(x, 0.9 * s, z), null, V(s, 1.8 * s, s));
  for (let i = 0; i < 4; i++) inst.add("crown", new THREE.IcosahedronGeometry(1, 1), M("#3f8a36", { roughness: 0.9, flatShading: true }), V(x + (r() - 0.5) * 0.9 * s, (2.3 + r() * 0.9) * s, z + (r() - 0.5) * 0.9 * s), null, V(s * (0.8 + r() * 0.4), s * (0.8 + r() * 0.4), s * (0.8 + r() * 0.4)), ["#3f8a36", "#4a9a3e", "#357a30"][i % 3]); }
function poplar(x, z, s = 1) { inst.add("trunk", new THREE.CylinderGeometry(0.12, 0.18, 1, 8), M("#6a4a2a"), V(x, 0.8 * s, z), null, V(s, 1.6 * s, s)); inst.add("pop", new THREE.SphereGeometry(1, 12, 10), M("#4a8a3a", { roughness: 0.9 }), V(x, 3.6 * s, z), null, V(0.9 * s, 3 * s, 0.9 * s)); }
// ---------- Autos ----------
const wheelG = new THREE.CylinderGeometry(1, 1, 1, 20).rotateZ(Math.PI / 2), tyreM = M("#151515", { roughness: 0.8 }), hubM = M("#d8d8d8", { metalness: 0.9, roughness: 0.3 }), glassM = M("#22303e", { roughness: 0.1, metalness: 0.6 });
function wheels(g, xs, zs, r, w = 0.24) { const W = []; for (const x of xs) for (const z of zs) { const wh = new THREE.Group(); wh.add(mesh(wheelG, tyreM)); wh.children[0].scale.set(w, r, r); const h = mesh(wheelG, hubM); h.scale.set(w + 0.02, r * 0.5, r * 0.5); wh.add(h); wh.position.set(x, r, z); g.add(wh); W.push(wh); } g.userData.wheels = W; }
function makeCar(kind, col) { const g = new THREE.Group(); const m = M(col, { roughness: 0.3, metalness: 0.35 });
  if (kind === "volk") { const b = sph(1, m, 32); b.scale.set(0.8, 0.5, 1.75); b.position.y = 0.72; g.add(b); const c = sph(1, glassM, 28); c.scale.set(0.66, 0.5, 0.95); c.position.set(0, 1.08, -0.2); g.add(c); const rf = sph(1, m, 28); rf.scale.set(0.67, 0.46, 0.9); rf.position.set(0, 1.14, -0.26); g.add(rf);
    for (const s of [-1, 1]) { const f = sph(1, m, 20); f.scale.set(0.24, 0.3, 0.55); f.position.set(s * 0.72, 0.55, 1.0); g.add(f); const f2 = f.clone(); f2.position.z = -1.0; g.add(f2); const hl = sph(0.1, NEON("#fff6d0", 1.4), 12); hl.position.set(s * 0.72, 0.82, 1.42); g.add(hl); plain(0.12, 0.05, 1.4, M("#222"), s * 0.85, 0.36, 0, g); }
    wheels(g, [-0.72, 0.72], [-1.0, 1.0], 0.32); }
  if (kind === "jeep") { plain(1.6, 0.55, 3.0, m, 0, 0.85, 0, g); plain(1.5, 0.35, 1.0, m, 0, 1.25, 0.9, g); const ws = plain(1.5, 0.6, 0.06, glassM, 0, 1.5, 0.35, g); ws.rotation.x = -0.3; plain(1.5, 0.12, 0.9, M("#3a3a30"), 0, 1.15, -0.8, g); const sp = mesh(wheelG, tyreM, 0, 1.0, -1.6); sp.scale.set(0.2, 0.4, 0.4); sp.rotation.y = Math.PI / 2; g.add(sp); wheels(g, [-0.8, 0.8], [-1.0, 1.0], 0.42, 0.3); }
  if (kind === "race") { const b = cyl(0.45, 0.45, 3.2, m, 24); b.rotation.x = Math.PI / 2; b.position.y = 0.6; g.add(b); for (const z of [-1.6, 1.6]) { const e = sph(0.45, m, 20); e.scale.z = z > 0 ? 1.8 : 1.2; e.position.set(0, 0.6, z); g.add(e); } const ck = sph(0.32, M("#111"), 16); ck.scale.set(1, 0.5, 1.4); ck.position.set(0, 1.0, -0.4); g.add(ck);
    const n = cyl(0.3, 0.3, 0.02, M("#f4f2ee"), 20); n.rotation.z = Math.PI / 2; n.position.set(0.46, 0.65, 0.3); g.add(n); wheels(g, [-0.72, 0.72], [-1.1, 1.2], 0.38, 0.22); }
  if (kind === "sedan") { plain(1.7, 0.55, 3.8, m, 0, 0.75, 0, g).geometry = new RoundedBoxGeometry(1.7, 0.55, 3.8, 3, 0.18); plain(1.5, 0.6, 1.9, glassM, 0, 1.35, -0.3, g); plain(1.56, 0.1, 2.0, m, 0, 1.7, -0.3, g); for (const s of [-1, 1]) { const hl = sph(0.12, NEON("#fff6d0", 1.4), 12); hl.position.set(s * 0.6, 0.85, 1.9); g.add(hl); } wheels(g, [-0.82, 0.82], [-1.2, 1.25], 0.36); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ZONE.add(g); return g; }
// =====================================================================
// 1) GARTEN (x 0): Haus hinten (z −7), Tisch in der Mitte, Grill rechts vorne, Lichterkette
// =====================================================================
ground(0, 0, 80, 80);
{ const wall = M("#f0e2c8", { roughness: 0.9 }); plain(16, 6, 0.4, wall, 0, 3, -7.2); const roof = box(17, 0.4, 5, M("#a8442e", { roughness: 0.8 })); roof.position.set(0, 6.9, -8.4); roof.rotation.x = 0.55; ZONE.add(roof);
  const win = canvasTex(128, 128, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#8ab8d8"; c.fillRect(10, 10, 50, 50); c.fillRect(68, 10, 50, 50); c.fillRect(10, 68, 50, 50); c.fillRect(68, 68, 50, 50); });
  for (const x of [-5.5, -2.2, 3.5, 6]) { const p = mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: win, roughness: 0.3 }), x, 3.4, -6.98); ZONE.add(p); }
  plain(1.4, 2.4, 0.1, M("#5a3a2a"), 0.8, 1.2, -6.98); plain(6, 0.12, 3, M("#b8a890"), 0.5, 0.06, -5.4);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) plain(1.4, 1.3, 1.0, M(["#3a7a30", "#357028"][i % 2], { roughness: 1 }), s * 8.5, 0.65, -6.5 + i * 1.5);
  for (const [x, z, s] of [[-10, -3, 1.3], [11, -1, 1.5], [-12, 5, 1.2], [12, 7, 1.4], [-6, 12, 1.1], [7, 13, 1.3], [-16, -9, 1.6], [17, -10, 1.6]]) tree(x, z, s, x * 7 + z); }
// Tisch + Bänke + Essen
const TABLE = V(-0.6, 0, 0.6);
{ const wood = M("#b07a4a", { roughness: 0.6 }); plain(3.4, 0.08, 1.1, wood, TABLE.x, 0.78, TABLE.z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) plain(0.08, 0.76, 0.08, wood, TABLE.x + sx * 1.55, 0.38, TABLE.z + sz * 0.45);
  const cloth = plain(3.5, 0.02, 1.2, M("#f4f4f4", { roughness: 0.9 }), TABLE.x, 0.83, TABLE.z); cloth.material = new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(128, 128, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? "#ffffff" : "#d84a4a"; c.fillRect(x * 16, y * 16, 16, 16); } }, [6, 2]) });
  for (const sz of [-1, 1]) plain(3.2, 0.06, 0.36, wood, TABLE.x, 0.46, TABLE.z + sz * 0.95);
  for (let i = 0; i < 6; i++) { const x = TABLE.x - 1.3 + (i % 3) * 1.3, z = TABLE.z + (i < 3 ? -0.3 : 0.3); const p = cyl(0.14, 0.12, 0.02, M("#ffffff", { roughness: 0.3 }), 20); p.position.set(x, 0.85, z); ZONE.add(p); }
  const bowl = sph(0.2, M("#e8e0c0"), 20); bowl.scale.y = 0.5; bowl.position.set(TABLE.x, 0.9, TABLE.z); ZONE.add(bowl); const sal = sph(0.17, M("#5aa040"), 12); sal.scale.y = 0.4; sal.position.set(TABLE.x, 0.95, TABLE.z); ZONE.add(sal);
  for (const [x, c] of [[0.5, "#3a7a3a"], [0.65, "#8a3a2a"], [-1.0, "#d8a020"]]) { const b = cyl(0.04, 0.045, 0.3, M(c, { roughness: 0.15, metalness: 0.2 }), 12); b.position.set(TABLE.x + x, 0.99, TABLE.z + 0.05); ZONE.add(b); } }
// Grill mit Würstchen + Rauch
const GRILL = V(2.4, 0, 2.2);
{ const g = M("#222", { roughness: 0.35, metalness: 0.6 }); const bw = sph(0.5, g, 24); bw.scale.y = 0.55; bw.position.set(GRILL.x, 0.85, GRILL.z); ZONE.add(bw); for (let i = 0; i < 3; i++) { const l = cyl(0.025, 0.025, 0.85, g, 6); const a = i * 2.1; l.position.set(GRILL.x + Math.cos(a) * 0.32, 0.42, GRILL.z + Math.sin(a) * 0.32); l.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); ZONE.add(l); }
  const rost = cyl(0.48, 0.48, 0.02, M("#888", { metalness: 0.8, roughness: 0.4 }), 24); rost.position.set(GRILL.x, 1.1, GRILL.z); ZONE.add(rost); const glw = cyl(0.42, 0.42, 0.02, NEON("#ff6a20", 1.3), 24); glw.position.set(GRILL.x, 1.04, GRILL.z); ZONE.add(glw); }
const WURST = Array.from({ length: 5 }, (_, i) => { const w = mesh(new THREE.CapsuleGeometry(0.04, 0.22, 6, 10).rotateZ(Math.PI / 2), M("#b8603a", { roughness: 0.4 })); w.position.set(GRILL.x - 0.15 + (i % 3) * 0.15, 1.14, GRILL.z - 0.2 + i * 0.1); w.castShadow = true; ZONE.add(w); return w; });
const SMOKE = Array.from({ length: 14 }, () => { const s = glow("#d8d8d8", 0.6, 0.35); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
const grillL = new THREE.PointLight("#ff8a3a", 2.5, 4, 1.5); grillL.position.set(GRILL.x, 1.3, GRILL.z); ZONE.add(grillL);
// Lichterkette
for (let i = 0; i <= 16; i++) { const u = i / 16; const x = lerp(-5, 5, u), y = 3.2 - Math.sin(u * PI) * 0.6; const b = glow("#ffd890", 0.35, 0.9); b.position.set(x, y, -1.2 + u * 0.4); ZONE.add(b); const bb = sph(0.05, NEON("#ffe0a0", 1.6), 8); bb.position.copy(b.position); ZONE.add(bb); }
blob(TABLE.x, TABLE.z, 4.2, 2.0); blob(GRILL.x, GRILL.z, 1.3, 1.3);
// =====================================================================
// 2) KARTE (x 200): riesige Deutschland-Karte (18 × 22 m) im Archiv-Look, Linien wachsen
// =====================================================================
const MAPC = V(200, 0, 0);
const GEO2 = (lon, lat) => V(MAPC.x + (lon - 10.5) * 1.6, 0.03, MAPC.z - (lat - 51.2) * 2.54);
const DE = [[8.66, 54.91], [9.4, 54.84], [10.0, 54.6], [10.9, 54.4], [11.1, 54.0], [12.0, 54.18], [12.5, 54.47], [13.4, 54.6], [14.2, 53.9], [14.4, 53.3], [14.1, 52.8], [14.6, 52.6], [14.7, 52.1], [14.9, 51.5], [15.0, 51.1], [14.3, 51.0], [13.6, 50.7], [12.5, 50.3], [12.1, 50.3], [12.5, 49.9], [12.6, 49.5], [13.4, 48.9], [13.8, 48.6], [13.0, 48.3], [12.8, 47.7], [13.0, 47.5], [12.2, 47.6], [11.3, 47.4], [10.5, 47.5], [10.2, 47.3], [9.6, 47.5], [8.6, 47.6], [7.6, 47.6], [7.5, 48.1], [8.0, 49.0], [6.4, 49.2], [6.4, 49.5], [6.1, 50.1], [6.0, 50.8], [5.9, 51.0], [6.2, 51.4], [5.95, 51.8], [6.7, 51.9], [7.0, 52.2], [7.0, 52.6], [7.1, 53.3], [7.3, 53.7], [8.0, 53.7], [8.6, 53.9], [8.9, 54.3]];
const CITY = { Hamburg: [10.0, 53.55], Berlin: [13.4, 52.52], Frankfurt: [8.68, 50.11], Köln: [6.96, 50.94], Bonn: [7.1, 50.73], Basel: [7.59, 47.56], München: [11.58, 48.14], Hannover: [9.73, 52.37], Kassel: [9.48, 51.31], Karlsruhe: [8.4, 49.0] };
const HAFRABA = ["Hamburg", "Hannover", "Kassel", "Frankfurt", "Karlsruhe", "Basel"];
const MW = 18, MD = 22, mapC = document.createElement("canvas"); mapC.width = 2048; mapC.height = 2504; const mapT = new THREE.CanvasTexture(mapC); mapT.colorSpace = THREE.SRGBColorSpace; mapT.anisotropy = 8;
const mpx = (lon, lat) => { const p = GEO2(lon, lat); return [(p.x - MAPC.x + MW / 2) / MW * 2048, (p.z - MAPC.z + MD / 2) / MD * 2504]; };
let mapKey = "";
function mapDraw(o) { const k = JSON.stringify(o); if (k === mapKey) return; mapKey = k; const c = mapC.getContext("2d"), w = 2048, h = 2504;
  const g = c.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, 1500); g.addColorStop(0, "#efe2c2"); g.addColorStop(1, "#cdb58a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(120,90,50,0.18)"; c.lineWidth = 2; for (let x = 0; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.beginPath(); DE.forEach(([lo, la], i) => { const [x, y] = mpx(lo, la); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = "#e4cf9a"; c.fill(); c.lineWidth = 12; c.strokeStyle = "#6a4a2a"; c.setLineDash([]); c.stroke();
  const route = (names, u, col, dash, lw) => { const P = names.map((n) => mpx(...CITY[n])); let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; } let rem = u * L; c.beginPath(); c.moveTo(...P[0]);
    for (let i = 1; i < P.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); c.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f); rem -= seg[i - 1]; } c.setLineDash(dash); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.stroke(); c.setLineDash([]); };
  if (o.hb > 0) route(HAFRABA, o.hb, "#c0392b", [40, 26], 22);
  if (o.kb > 0) route(["Köln", "Bonn"], o.kb, "#1f5fbf", [], 34);
  if (o.avus > 0) { const [x, y] = mpx(...CITY.Berlin); c.lineWidth = 18; c.strokeStyle = "#1f5fbf"; c.beginPath(); c.arc(x - 30, y + 10, 34 * o.avus, 0, 6.3); c.stroke(); }
  for (const n in CITY) { const [x, y] = mpx(...CITY[n]); c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); c.font = "64px 'Lilita One'"; c.fillStyle = "#3a2a1a"; c.textAlign = n === "Bonn" ? "left" : "center"; c.fillText(n, n === "Bonn" ? x + 26 : x, n === "Bonn" ? y + 40 : y - 30); }
  c.font = "120px 'Lilita One'"; c.textAlign = "left"; c.fillStyle = "rgba(90,60,30,0.55)"; c.fillText(o.year || "", 80, 180); mapT.needsUpdate = true; }
{ const m = mesh(new THREE.PlaneGeometry(MW, MD).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: mapT, roughness: 0.85 }), MAPC.x, 0.02, MAPC.z); m.receiveShadow = true; ZONE.add(m); mapDraw({ hb: 0, kb: 0, avus: 0 });
  ground(MAPC.x, MAPC.z, 90, 90, M("#3a2a20", { roughness: 0.9 })); plain(MW + 0.6, 0.15, MD + 0.6, M("#5a3a22", { roughness: 0.6 }), MAPC.x, -0.06, MAPC.z);
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) { const l = new THREE.PointLight("#ffd8a0", 18, 30, 1.6); l.position.set(MAPC.x + x * 0.6, 7, MAPC.z + z * 0.6); ZONE.add(l); } }
const PINS = {}; for (const n of ["Hamburg", "Frankfurt", "Basel", "Köln", "Bonn", "Berlin"]) { const g = new THREE.Group(); const s = sph(0.22, M(n === "Köln" || n === "Bonn" || n === "Berlin" ? "#1f5fbf" : "#c0392b", { roughness: 0.3 }), 16); s.position.y = 0.9; g.add(s); const st = cyl(0.03, 0.03, 0.9, M("#ccc", { metalness: 0.8, roughness: 0.3 }), 8); st.position.y = 0.45; g.add(st); g.position.copy(GEO2(...CITY[n])); g.traverse((o) => (o.castShadow = true)); ZONE.add(g); PINS[n] = g; }
// =====================================================================
// 3) STRASSE 1933 (x 400): Kopfstein, Häuser links/rechts, ARBEITSAMT links (Tür bei z −2), Schuldenberg hinten
// =====================================================================
const STC = V(400, 0, 0);
{ const cob = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#6a6058"; c.fillRect(0, 0, w, h); const r = mulberry32(12); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = `hsl(25,${8 + r() * 8}%,${34 + r() * 14}%)`; c.beginPath(); c.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6.5, 0, 0, 7); c.fill(); } }, [6, 30]);
  ground(STC.x, STC.z, 8, 70, new THREE.MeshStandardMaterial({ map: cob, roughness: 0.75 })); for (const s of [-1, 1]) plain(3, 0.16, 70, M("#8a8278", { roughness: 0.9 }), STC.x + s * 5.5, 0.08, STC.z);
  ground(STC.x, STC.z, 120, 120, M("#4a4038"));
  const fac = (seed, col) => canvasTex(256, 512, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); const r = mulberry32(seed); c.fillStyle = "rgba(0,0,0,0.08)"; for (let y = 0; y < h; y += 8) for (let x = (y / 8) % 2 * 10; x < w; x += 20) c.fillRect(x, y, 18, 6);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { c.fillStyle = "#f0e8d8"; c.fillRect(24 + x * 80, 40 + y * 110, 56, 80); c.fillStyle = r() > 0.6 ? "#e8c070" : "#3a4a5a"; c.fillRect(30 + x * 80, 46 + y * 110, 44, 68); c.fillStyle = "#f0e8d8"; c.fillRect(50 + x * 80, 46 + y * 110, 4, 68); } });
  const cols = ["#a8604a", "#c8a070", "#8a6a5a", "#b8b0a0", "#9a5040", "#c0a888"];
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const hgt = 9 + (i * 3 % 4); const m = new THREE.MeshStandardMaterial({ map: fac(i * 7 + (s > 0 ? 3 : 0), cols[(i + (s > 0 ? 2 : 0)) % 6]), roughness: 0.85 }); const b = plain(4, hgt, 8, m, STC.x + s * 9, hgt / 2, STC.z - 28 + i * 8); b.material = [M("#7a6a5a"), M("#7a6a5a"), M("#5a4a3a"), M("#5a4a3a"), m, m]; b.material = m; plain(4.4, 0.4, 8.2, M("#5a4a3a"), STC.x + s * 9, hgt, STC.z - 28 + i * 8); }
  const am = signMesh("ARBEITSAMT", 4.6, 0.9, "#2a2a2a", "#f0e0b0", 150, { border: "#c8a860" }); am.position.set(STC.x - 6.95, 3.6, STC.z - 2); am.rotation.y = PI / 2; ZONE.add(am); plain(0.1, 2.6, 1.6, M("#3a2a1a"), STC.x - 6.98, 1.3, STC.z - 2);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = STC.x + s * 6.6, z = STC.z - 24 + i * 9; plain(0.12, 4, 0.12, M("#2a2a2a", { metalness: 0.6 }), x, 2, z); const l = sph(0.2, NEON("#ffe0a0", 1.3), 12); l.position.set(x, 4.1, z); ZONE.add(l); } }
// Schuldenberg (Geldbündel), wächst mit „Pump“
const BILLS = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.12, 0.24), new THREE.MeshStandardMaterial({ color: "#8aa070", roughness: 0.7 }), 360); BILLS.castShadow = true; BILLS.frustumCulled = false; ZONE.add(BILLS);
const BILLP = []; { const r = mulberry32(77); for (let i = 0; i < 360; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 2.6 * (1 - i / 460); BILLP.push([V(STC.x + 1.2 + Math.cos(a) * rr, 0.06 + i * 0.012, STC.z - 16 + Math.sin(a) * rr), r() * 3]); } }
const PUMP = signMesh("AUF PUMP", 3, 1, "#ffffff", "#c0392b", 220, { border: "#c0392b" }); PUMP.position.set(STC.x + 1.2, 5.6, STC.z - 16); ZONE.add(PUMP);
const TRUCKS = [0, 1, 2].map(() => { const g = makeCar("jeep", "#5a6250"); g.scale.setScalar(1.2); return g; });
// =====================================================================
// 4) AUTO-AUSSTELLUNG (x 600): Drehbühne, Plakat, Münzberg
// =====================================================================
const CARC = V(600, 0, 0);
{ ground(CARC.x, CARC.z, 60, 60, M("#2a2630", { roughness: 0.35, metalness: 0.2 })); plain(20, 9, 0.3, M("#3a3040", { roughness: 0.9 }), CARC.x, 4.5, CARC.z - 7);
  const pl = signMesh("DEIN EIGENES AUTO!\n5 Mark die Woche", 7, 3.2, "#f0e2c0", "#8a2020", 120, { border: "#8a2020" }); pl.position.set(CARC.x - 5.5, 2.4, CARC.z - 6.8); ZONE.add(pl);
  const pod = cyl(3, 3.1, 0.3, M("#d8d0c0", { roughness: 0.25, metalness: 0.3 }), 48); pod.position.set(CARC.x, 0.15, CARC.z); pod.receiveShadow = pod.castShadow = true; ZONE.add(pod);
  const sp = new THREE.SpotLight("#fff0d8", 120, 30, 0.45, 0.5, 1.4); sp.position.set(CARC.x + 2, 9, CARC.z + 5); sp.target.position.set(CARC.x, 0.5, CARC.z); ZONE.add(sp, sp.target);
  const sp2 = new THREE.SpotLight("#c8d8ff", 60, 30, 0.5, 0.6, 1.4); sp2.position.set(CARC.x - 5, 8, CARC.z - 2); sp2.target.position.set(CARC.x, 0.5, CARC.z); ZONE.add(sp2, sp2.target); }
const VCAR = makeCar("volk", "#3a4a6a"); VCAR.position.set(CARC.x, 0.3, CARC.z);
const JEEP = makeCar("jeep", "#5a6250"); JEEP.position.set(CARC.x, 0.3, CARC.z);
const COINS = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), new THREE.MeshStandardMaterial({ color: "#d8b040", metalness: 0.9, roughness: 0.3 }), 300); COINS.castShadow = true; COINS.frustumCulled = false; ZONE.add(COINS);
const COINP = []; { const r = mulberry32(88); for (let i = 0; i < 300; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 1.2 * (1 - i / 360); COINP.push([V(CARC.x + 4.2 + Math.cos(a) * rr, 0.02 + i * 0.006, CARC.z + 1.5 + Math.sin(a) * rr), r() * 0.6, r() * 6]); } }
const POOF = Array.from({ length: 18 }, () => { const s = glow("#ffffff", 1, 0.0); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
// =====================================================================
// 5) AUTOBAHN (x 800): Beton, Mittelstreifen, Felder. Band bei z 0 (Köln–Bonn), AVUS-Bogen bei z −120, Baustelle ab z 60
// =====================================================================
const RDC = V(800, 0, 0);
{ const fields = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(21); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = ["#7aa848", "#a8b850", "#c8b060", "#5a9a40", "#8ab048"][Math.floor(r() * 5)]; c.fillRect(x * 64, y * 64, 64, 64); c.fillStyle = "rgba(0,0,0,0.08)"; for (let k = 0; k < 64; k += 6) c.fillRect(x * 64, y * 64 + k, 64, 2); } }, [6, 6]);
  ground(RDC.x, RDC.z, 300, 500, new THREE.MeshStandardMaterial({ map: fields, roughness: 0.95 }));
  const con = canvasTex(256, 1024, (c, w, h) => { c.fillStyle = "#c8c4b8"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${r() > 0.5 ? 255 : 60},${r() > 0.5 ? 255 : 60},${r() > 0.5 ? 255 : 60},0.05)`; c.fillRect(r() * w, r() * h, 3, 3); } c.fillStyle = "rgba(60,50,40,0.35)"; for (let y = 0; y < h; y += 128) c.fillRect(0, y, w, 3); c.fillStyle = "#f4f2ee"; c.fillRect(w / 2 - 4, 0, 8, h / 2); }, [1, 30]);
  for (const s of [-1, 1]) { const r = mesh(new THREE.PlaneGeometry(7.5, 420).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: con, roughness: 0.8 }), RDC.x + s * 4.75, 0.02, RDC.z - 60); r.receiveShadow = true; ZONE.add(r); }
  const med = mesh(new THREE.PlaneGeometry(2, 420).rotateX(-Math.PI / 2), grassM, RDC.x, 0.03, RDC.z - 60); ZONE.add(med);
  for (let z = -260; z < 150; z += 9) { poplar(RDC.x - 12, z, 1 + hash(z, 2) * 0.3); poplar(RDC.x + 12, z + 4, 1 + hash(z, 3) * 0.3); }
  for (let i = 0; i < 30; i++) tree(RDC.x + (hash(i, 5) - 0.5) * 300 + (hash(i, 6) > 0.5 ? 60 : -60), RDC.z + (hash(i, 7) - 0.5) * 300, 1.4 + hash(i, 8), i);
  for (let i = 0; i < 12; i++) { const h = sph(1, M("#5a8a44", { roughness: 1 }), 20); h.scale.set(40 + hash(i, 1) * 30, 10 + hash(i, 2) * 12, 30); h.position.set(RDC.x + (i % 2 ? 1 : -1) * (120 + hash(i, 3) * 60), 0, RDC.z - 220 + i * 40); ZONE.add(h); } }
// Baustelle (z 60…120): Erde statt Beton, Erdhaufen, Schubkarren
{ for (const s of [-1, 1]) { const d = mesh(new THREE.PlaneGeometry(7.6, 70).rotateX(-Math.PI / 2), M("#8a6a48", { roughness: 1 }), RDC.x + s * 4.75, 0.035, RDC.z + 95); d.receiveShadow = true; ZONE.add(d); }
  for (let i = 0; i < 14; i++) { const h = sph(1, M("#7a5a3a", { roughness: 1 }), 14); h.scale.set(1.2 + hash(i, 1), 0.6 + hash(i, 2) * 0.5, 1.2); h.position.set(RDC.x + (i % 2 ? 9.5 : -9.5) + (hash(i, 3) - 0.5) * 1.5, 0, RDC.z + 64 + i * 4); h.castShadow = true; ZONE.add(h); }
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); plain(0.7, 0.3, 1.1, M("#5a6a7a", { metalness: 0.5 }), 0, 0.55, 0, g); const w = mesh(wheelG, tyreM, 0, 0.2, 0.6); w.scale.set(0.08, 0.2, 0.2); g.add(w); g.position.set(RDC.x + (i % 2 ? 2.5 : -6), 0, RDC.z + 70 + i * 6); g.rotation.y = i; ZONE.add(g); } }
// Band + Pfosten + schwarz-rot-goldene Wimpel (Weimarer Republik)
const RIB = [0, 1].map((i) => { const r = box(3.75, 0.12, 0.02, M("#d82020", { roughness: 0.5 })); r.geometry = new THREE.BoxGeometry(3.75, 0.12, 0.02).translate(i ? -1.875 : 1.875, 0, 0); r.position.set(RDC.x + (i ? 8.5 : 1.0), 1.1, RDC.z); r.castShadow = true; ZONE.add(r); return r; });
for (const x of [1.0, 8.5]) plain(0.1, 1.2, 0.1, M("#f4f2ee"), RDC.x + x, 0.6, RDC.z);
for (let i = 0; i < 12; i++) { const c = ["#151515", "#d82020", "#e8b820"][i % 3]; const f = mesh(new THREE.ConeGeometry(0.18, 0.4, 3).rotateX(Math.PI), M(c, { roughness: 0.7 })); f.position.set(RDC.x + 0.8 + i * 0.68, 2.6 - Math.sin(i / 11 * PI) * 0.4, RDC.z - 2.5); ZONE.add(f); }
plain(0.12, 3, 0.12, M("#8a6a4a"), RDC.x + 0.6, 1.5, RDC.z - 2.5); plain(0.12, 3, 0.12, M("#8a6a4a"), RDC.x + 8.9, 1.5, RDC.z - 2.5);
// Schild: AUTOBAHN (blau) → LANDSTRASSE (gelb)
const SIGNA = signMesh("AUTOBAHN\nKöln – Bonn", 4.4, 2.2, "#1f5fbf", "#ffffff", 150, { border: "#ffffff" }); SIGNA.position.set(RDC.x + 10.2, 3.6, RDC.z + 6); SIGNA.rotation.y = PI; ZONE.add(SIGNA);
const SIGNL = signMesh("LANDSTRASSE\nKöln – Bonn", 4.4, 2.2, "#f2c418", "#111111", 130, { border: "#111111" }); SIGNL.position.copy(SIGNA.position); SIGNL.rotation.y = PI; ZONE.add(SIGNL);
for (const dx of [-1.8, 1.8]) plain(0.14, 4.6, 0.14, M("#6a6a6a", { metalness: 0.6 }), RDC.x + 10.2 + dx, 2.3, RDC.z + 6.05);
// AVUS-Bogen
{ const a = signMesh("AVUS · BERLIN · 1921", 12, 1.6, "#f4f2ee", "#1a1a2a", 150, { border: "#1a1a2a" }); a.position.set(RDC.x + 4.75, 5.2, RDC.z - 120); ZONE.add(a); for (const dx of [-1.2, 10.7]) plain(0.4, 6, 0.4, M("#f4f2ee"), RDC.x + dx, 3, RDC.z - 120); }
const RACE = makeCar("race", "#c8ccd0");
const TRAFFIC = ["#2a2a30", "#5a2a2a", "#2a3a5a", "#3a4a3a", "#4a3a2a", "#1a1a1a"].map((c) => makeCar("sedan", c));
// =====================================================================
// 6) GEDENKEN (x 1000): Nacht, Kerzenmeer, Steinblock „NIE WIEDER“
// =====================================================================
const MEMC = V(1000, 0, 0);
ground(MEMC.x, MEMC.z, 120, 120, M("#1a1a20", { roughness: 0.6, metalness: 0.2 }));
const NCAND = 700, CAND = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 10), M("#efe8d8", { roughness: 0.5 }), NCAND), FLAME = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), NEON("#ffb040", 2.4), NCAND);
CAND.frustumCulled = FLAME.frustumCulled = false; ZONE.add(CAND, FLAME);
const CANDP = []; { const r = mulberry32(55), m4 = new THREE.Matrix4(); for (let i = 0; i < NCAND; i++) { const a = r() * 6.28, rr = 2.2 + Math.sqrt(r()) * 22; const h = 0.12 + r() * 0.2; const p = V(MEMC.x + Math.cos(a) * rr, h / 2, MEMC.z + Math.sin(a) * rr); CANDP.push([p, h, r() * 9]); m4.compose(p, new THREE.Quaternion(), V(1, h, 1)); CAND.setMatrixAt(i, m4); } }
{ const st = plain(3.2, 1.6, 1.0, M("#6a6a70", { roughness: 0.9 }), MEMC.x, 0.8, MEMC.z); const tx = signMesh("NIE WIEDER", 3.0, 0.9, "#6a6a70", "#e8e4dc", 170); tx.position.set(MEMC.x, 0.95, MEMC.z + 0.51); ZONE.add(tx); }
const memL = [0, 1, 2].map((i) => { const l = new THREE.PointLight("#ffa040", 0, 26, 1.6); l.position.set(MEMC.x + Math.cos(i * 2.1) * 8, 1.2, MEMC.z + Math.sin(i * 2.1) * 8); ZONE.add(l); return l; });
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
const card = (k, txt, bg, fg, w, h, font, border) => { const s = signMesh(txt, w, h, bg, fg, font, { border }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
mk("check", "FAKTENCHECK", "#ffe14a", 5, 150); mk("drei", "3 MYTHEN", "#ffffff", 4, 190); mk("q", "?", "#ffe14a", 2, 400, 2);
mk("m1", "MYTHOS 1: JOBS", "#ffe14a", 5, 130); mk("m2", "MYTHOS 2: AUTO", "#ffe14a", 5, 130); mk("m3", "MYTHOS 3: AUTOBAHN", "#ffe14a", 5.6, 115);
mk("sechs", "6 Mio. ohne Job", "#ff6a5a", 5, 150); mk("y38", "1938: fast 0", "#7aff9a", 5, 160); mk("punkt", "+1 Onkel?", "#7aff9a", 4, 180); mk("warte", "WARTE!", "#ff4a4a", 4, 220);
mk("welt", "Weltwirtschaft ↑", "#9ad8ff", 5, 150); mk("prog", "Programme schon vorher", "#ffffff", 6, 120);
mk("frauen", "Frauen raus", "#ff9ad8", 4.4, 170); mk("statistik", "aus der Statistik", "#ffffff", 5, 150); mk("wehr", "Wehrpflicht", "#c8d0a8", 4.4, 170);
mk("sparer", "300.000 Sparer", "#ffe14a", 5, 160); mk("null", "0 Autos", "#ff4a4a", 4, 230); mk("weg", "Geld weg", "#ff4a4a", 4, 210);
mk("y1926", "1926", "#ffffff", 3, 260); mk("dagegen", "DAGEGEN", "#ff4a4a", 4.4, 220); mk("y1932", "1932", "#ffffff", 3, 260);
mk("aden", "Konrad Adenauer", "#ffe14a", 5, 118); mk("vorher", "1 Jahr vor Hitler", "#ffffff", 5, 140); mk("dreist", "DREIST", "#ff4a4a", 4, 230); mk("geklaut", "GEKLAUT", "#ff4a4a", 4.4, 230);
mk("lohn", "wenig Lohn", "#ffffff", 4.4, 170); mk("zwang", "Zwangsarbeit", "#ff6a5a", 4.6, 160); mk("propa", "PROPAGANDA", "#ff4a4a", 5, 190); mk("mythos", "MYTHOS ✗", "#ff4a4a", 4.4, 200);
mk("sechzig", "über 60 Mio. Tote", "#f4f2ee", 5.4, 140); mk("juden", "6 Mio. Juden ermordet", "#f4f2ee", 6, 124);
card("karte", "SPARKARTE\n● ● ● ● ●\n● ● ● ●", "#f0e2c0", "#8a2020", 3.4, 2.2, 120, "#8a2020");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 301, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const ONKEL = tagShadow(makeBlock({ seed: 302, top: "#3a6a9a", pants: "#4a4a40", shoe: "#3a2a1a", skin: "#e8b090", hair: "#5a4a3a", hairStyle: "bald", beard: true, scale: 0.47 }, ZONE));
{ const ap = signMesh("GRILL\nKÖNIG", 0.8, 0.95, "#f4f2ee", "#c0392b", 230, { border: "#c0392b" }); ap.position.set(0, 1.5, 0.5); ONKEL.root.add(ap); ap.castShadow = true; }
const TANTE = tagShadow(makeBlock({ seed: 303, female: true, top: "#e8a03a", pants: "#3a3a54", shoe: "#8a3a2a", skin: "#f0c8a8", hair: "#8a4a2a", hairStyle: "bun", scale: 0.43 }, ZONE));
const OMA = tagShadow(makeBlock({ seed: 304, female: true, top: "#8a5a9a", pants: "#4a4a54", shoe: "#2a2a2a", skin: "#f0caa8", hair: "#dcdcdc", hairStyle: "bun", glasses: true, scale: 0.4 }, ZONE));
const COUSIN = tagShadow(makeBlock({ seed: 305, top: "#2e86c1", pants: "#1f2a44", shoe: "#f4f2ee", skin: "#c99772", hair: "#1a1410", hairStyle: "curls", scale: 0.32 }, ZONE));
const ADEN = tagShadow(makeBlock({ seed: 310, top: "#1e1e26", pants: "#1e1e26", shoe: "#111", skin: "#e8c0a0", hair: "#d8d8d8", hairStyle: "bald", suit: true, tie: "#5a5a64", coatLen: 0.7, stubble: false, scale: 0.5 }, ZONE));
{ const sc = new THREE.Group(); for (const s of [-1, 1]) { const b = box(0.06, 0.5, 0.02, M("#d8d8d8", { metalness: 0.9, roughness: 0.2 })); b.position.y = -0.25; b.rotation.z = s * 0.12; sc.add(b); } sc.position.set(0, -1.15, 0.1); ADEN.arms[1].add(sc); ADEN.sc2 = sc; }
const WOMAN = tagShadow(makeBlock({ seed: 311, female: true, top: "#7a5a4a", pants: "#3a3028", shoe: "#2a1a10", skin: "#f0c8a8", hair: "#5a3a1a", hairStyle: "bun", coatLen: 0.6, scale: 0.42 }, ZONE));
{ const bx = box(0.7, 0.5, 0.5, M("#b08a5a", { roughness: 0.9 })); bx.position.set(0, 1.45, 0.65); WOMAN.root.add(bx); }
const HCOL = ["#4a4a44", "#5a4a3a", "#3a3a44", "#6a5a4a", "#4a3a30", "#5a5a5a", "#3a4038", "#6a6050"];
const HIST = Array.from({ length: 16 }, (_, i) => tagShadow(makeBlock({ seed: 320 + i, top: HCOL[i % 8], pants: HCOL[(i + 3) % 8], shoe: "#2a1a10", skin: SKINS[i % 5], hair: HAIRS[i % 4], hairStyle: "short", flatCap: i % 3 !== 2 ? HCOL[(i + 5) % 8] : undefined, coatLen: i % 2 ? 0.5 : 0, scale: 0.42 + (i % 4) * 0.012 }, ZONE)));
HIST.forEach((c, i) => { const k = box(0.5, 0.34, 0.03, M("#f0e2c0")); k.position.set(0, -1.15, 0.2); k.rotation.x = -0.5; c.arms[1].add(k); c.cardM = k; const sh = new THREE.Group(); const st = cyl(0.03, 0.03, 1.3, M("#8a6a4a"), 6); st.position.y = -0.6; sh.add(st); const bl = box(0.26, 0.32, 0.03, M("#6a6a6a", { metalness: 0.6 })); bl.position.y = -1.35; sh.add(bl); sh.position.set(0, -1.0, 0.1); c.arms[1].add(sh); c.shovel = sh; });
const SOLD = Array.from({ length: 8 }, (_, i) => tagShadow(makeBlock({ seed: 340 + i, top: "#5a6250", pants: "#4a5040", shoe: "#1a1a1a", skin: SKINS[i % 4], hair: "#3a2a1a", armyHelmet: "#4e5646", belt: true, stubble: false, scale: 0.43 }, ZONE)));
