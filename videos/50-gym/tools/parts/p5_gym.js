// =====================================================================
// Video 50 „In dieser Stadt geht keiner ins Gym“ – Sofa-Stadt (alle dick), volles Gym, ich wachse bis ich wegfliege
// =====================================================================
NOMEN.visible = false; BOARDM.visible = false; VBAN.visible = false; ITIE.visible = false;
const BAECKER = mk({ seed: 910, top: "#f4f2ee", pants: "#3a3a42", skin: "#e8b890", hair: "#3a2416", hairStyle: "short", beard: true, scale: 0.64 }); apron(BAECKER, "#ffffff");
const NACHBAR = mk({ seed: 920, top: "#8a5a2b", pants: "#4a4a52", skin: "#d9a57c", hair: "#9a9a9a", hairStyle: "short", scale: 0.63 });
const LAZY = Array.from({ length: 16 }, (_, i) => mk(randomLook(950 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// ---------- Requisiten ----------
function sofa(col, x, z, ry) { const g = new THREE.Group(); const m = M(col, { roughness: 0.9 }); g.position.set(x, 0, z); g.rotation.y = ry;
  const s = box(2.0, 0.45, 0.9, m, 0.12); s.position.y = 0.35; g.add(s); const b = box(2.0, 0.85, 0.28, m, 0.1); b.position.set(0, 0.78, -0.4); g.add(b);
  for (const k of [-1, 1]) { const a = box(0.28, 0.62, 0.9, m, 0.1); a.position.set(k * 1.0, 0.52, 0); g.add(a); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); return g; }
const SEAT = 0.58;
function doener() { const g = new THREE.Group(); const w = cyl(0.1, 0.045, 0.32, M("#efd8a0", { roughness: 0.8 }), 14); g.add(w);
  const f = sph(0.085, M("#8a4a26", { roughness: 0.8 }), 12); f.position.y = 0.15; f.scale.set(1, 0.6, 1); g.add(f); const s = sph(0.06, M("#4caf50"), 10); s.position.set(0.03, 0.18, 0.02); g.add(s); g.rotation.x = -0.4; return g; }
const croissant = () => { const c = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.06, 10, 18, Math.PI * 1.25), M("#d8903a", { roughness: 0.6 })); c.rotation.z = 0.6; return c; };
// Sofas entlang der Straße, auf jedem einer mit Döner
const SOFAS = []; const SOFC = ["#c0392b", "#2e86c1", "#8e44ad", "#16a085", "#e67e22", "#7a6a4a", "#30336b", "#e84393"];
for (let i = 0; i < 8; i++) SOFAS.push({ g: sofa(SOFC[i], -38 + i * 6.5, 13.9, Math.PI), c: LAZY[i] });
for (let i = 0; i < 8; i++) SOFAS.push({ g: sofa(SOFC[(i + 3) % 8], -41 + i * 6.5 + (i > 5 ? 4 : 0), 1.0, 0), c: LAZY[8 + i] });
SOFAS.forEach((s) => handProp(s.c, 1, doener(), 0, -1.08, 0.14));
const BAEP = V(-6.5, 0, 13.9), NACP = V(9.5, 0, 13.9);
sofa("#f4d6a0", BAEP.x, BAEP.z, Math.PI); const NSOFA = sofa("#6a7a4a", NACP.x, NACP.z, Math.PI);
const CROI = handProp(BAECKER, 1, croissant(), 0, -1.1, 0.16);
// Wurzeln: Nachbar ist mit dem Sofa verwachsen
{ const r = mulberry32(5); for (let i = 0; i < 9; i++) { const l = 0.7 + r() * 0.8; const c = cyl(0.05, 0.09, l, M("#6a4a26", { roughness: 0.95 }), 8); const a = r() * Math.PI * 2;
  c.position.set(Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.45); c.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); NSOFA.add(c); } }
// Sporttasche
const BAG = new THREE.Group(); { const b = box(0.75, 0.36, 0.36, M("#1d1f26", { roughness: 0.6 }), 0.12); BAG.add(b); const s = box(0.77, 0.08, 0.38, M("#39ff88", { roughness: 0.5 }), 0.03); BAG.add(s); const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16, Math.PI), M("#111")); h.position.y = 0.17; BAG.add(h); }
handProp(ICH, 0, BAG, 0, -1.3, 0);
// Gym-Eingang (vor der Bibliothek): Schild, Digitaluhr 05:00, Sonnenaufgang dahinter
{ const s = signMesh("GYM 24/7", 7.2, 1.3, "#111318", "#39ff88", 120, { neon: true, glow: "#39ff88", border: "#39ff88" }); s.position.set(22, 4.6, 0.12); TOWN.add(s);
  const c = signMesh("05:00", 2.0, 0.62, "#0a0a0c", "#ff3030", 150, { neon: true, glow: "#ff2020" }); c.position.set(22, 3.62, 0.14); TOWN.add(c); }
const SUNRISE = glow("#ffb347", 34, 1); SUNRISE.position.set(22, 30, -6); SUNRISE.scale.setScalar(16); TOWN.add(SUNRISE); SUNRISE.visible = false;
// ---------- Gym-Halle (unter der Erde, x = 600) ----------
const GX = 600, G3 = (x, y, z) => V(GX + x, UGY + y, z);
const rubTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#2b2e35"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.06})`; c.fillRect(r() * w, r() * h, 2, 2); } c.strokeStyle = "#1c1e24"; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, [12, 18]);
const HALL = room(GX, 26, 40, 9, new THREE.MeshStandardMaterial({ map: rubTex, roughness: 0.85 }), M("#dfe3ea", { roughness: 0.9, side: THREE.DoubleSide }));
for (let i = 0; i < 6; i++) for (const x of [-6, 6]) { const p = box(3.2, 0.12, 1.0, NEON("#ffffff", 1.4)); p.position.set(x, 8.9, -16 + i * 6.5); HALL.add(p); }
for (const [x, z] of [[-6, -12], [6, -12], [-6, 4], [6, 4]]) { const L = new THREE.PointLight("#f2f6ff", 26, 22, 1.2); L.position.set(x, 8.2, z); HALL.add(L); }
{ const s = signMesh("NO PAIN NO GAIN", 12, 1.6, "#111318", "#ffe14a", 110); s.position.set(0, 6.2, -19.9); HALL.add(s);
  for (let i = 0; i < 5; i++) { const st = box(26, 0.04, 0.12, M("#ffe14a"), 0); st.position.set(0, 0.02, -18 + i * 9); HALL.add(st); } }
// ---------- Dick machen (alle außer mir) ----------
function fatten(c, k) { c.root.children.forEach((o) => { if (!o.isMesh) return; if (Math.abs(o.position.y - 1.58) < 0.01) o.scale.set(k, 1.04, k * 1.05); if (Math.abs(o.position.y - 1.08) < 0.01) o.scale.set(k * 0.95, 1.1, k); });
  c.arms.forEach((a) => (a.position.x *= 0.62 + 0.4 * k)); c.legs.forEach((l) => { l.position.x *= 0.7 + 0.35 * k; l.scale.set(1.35, 1, 1.35); });
  const b = sph(0.5, M(c.o.top, { roughness: 0.8 })); b.position.set(0, 1.35, 0.28); b.scale.set(k * 0.85, 0.9, 0.85); c.root.add(b);
  const ch = sph(0.3, M(c.o.skin, { roughness: 0.6 })); ch.position.set(0, -0.5, 0.18); ch.scale.set(1.5, 0.55, 1); c.HG.add(ch); }
[BAECKER, NACHBAR, ...LAZY].forEach((c, i) => fatten(c, 1.55 + (i % 3) * 0.15));
// ---------- Muskeln (ich) ----------
const MUS = (() => { const c = ICH, o = {}; o.torso = c.root.children.find((q) => q.isMesh && Math.abs(q.position.y - 1.58) < 0.01); o.hip = c.root.children.find((q) => q.isMesh && Math.abs(q.position.y - 1.08) < 0.01);
  o.ax = c.arms.map((a) => a.position.x); o.lx = c.legs.map((l) => l.position.x); o.ny = c.neck.position.y;
  o.shirt = o.torso.material.clone(); o.torso.material = o.shirt; o.skin = new THREE.MeshStandardMaterial({ color: c.o.skin, roughness: 0.5 });
  o.sleeves = c.arms.map((a) => a.children.slice(0, 2)); o.sleeves.flat().forEach((m) => (m.material = o.shirt));
  // Muskelberge: Bizeps, Schultern, Brust, Bauch (Haut) – wachsen mit m
  o.bi = c.arms.map((a) => { const b = sph(0.2, o.skin); b.position.set(0, -0.42, 0.12); a.add(b); return b; });
  o.delt = c.arms.map((a) => { const b = sph(0.24, o.skin); b.position.set(0, 0.02, 0); a.add(b); return b; });
  o.pec = [-1, 1].map((s) => { const b = sph(0.26, o.skin); b.position.set(s * 0.22, 1.78, 0.3); c.root.add(b); return b; });
  o.abs = []; for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { const b = box(0.17, 0.13, 0.08, o.skin, 0.05); b.position.set(s * 0.1, 1.5 - r * 0.16, 0.42); c.root.add(b); o.abs.push(b); }
  return o; })();
function muscle(m, bare) { const c = ICH, o = MUS; const w = 1 + 0.55 * m;
  o.torso.scale.set(w, 1 + 0.1 * m, 1 + 0.45 * m); o.hip.scale.set(1 + 0.25 * m, 1, 1 + 0.25 * m);
  c.arms.forEach((a, i) => { a.position.x = o.ax[i] * (1 + 0.62 * m); a.position.y = 2.0 + 0.12 * m; a.children[1].scale.set(1 + 0.8 * m, 1, 1 + 0.8 * m); a.children[2].scale.setScalar(1 + 0.35 * m); });
  o.bi.forEach((b) => { b.visible = m > 0.15; b.scale.set(0.6 + 1.0 * m, 0.6 + 0.8 * m, 0.6 + 1.0 * m); b.material = bare ? o.skin : o.shirt; });
  o.delt.forEach((b) => { b.visible = m > 0.15; b.scale.setScalar(0.6 + 0.95 * m); b.material = bare ? o.skin : o.shirt; });
  o.pec.forEach((b, i) => { b.visible = m > 0.15; b.position.set((i ? 1 : -1) * 0.22 * w, 1.8 + 0.08 * m, 0.3 + 0.2 * m); b.scale.set(1 + 0.5 * m, 0.7 + 0.25 * m, 0.5 + 0.35 * m); b.material = bare ? o.skin : o.shirt; });
  o.abs.forEach((b, k) => { b.visible = bare; b.position.z = 0.42 + 0.21 * m; b.scale.set(1 + 0.3 * m, 1, 1); });
  c.legs.forEach((l, i) => { l.position.x = o.lx[i] * (1 + 0.45 * m); l.scale.set(1 + 0.55 * m, 1, 1 + 0.55 * m); });
  c.neck.position.y = o.ny + 0.12 * m; o.shirt.color.set(bare ? c.o.skin : c.o.top); o.sleeves.flat().forEach((q) => (q.material = bare ? o.skin : o.shirt)); }
// T-Shirt-Fetzen
const RAGS = Array.from({ length: 14 }, (_, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshStandardMaterial({ color: ICH.o.top, side: THREE.DoubleSide, roughness: 0.8 })); p.visible = false; TOWN.add(p); return p; });
// ---------- Volles Gym ----------
const IRON = M("#2a2d33", { roughness: 0.5, metalness: 0.4 }), STEEL = M("#c8ccd4", { metalness: 0.8, roughness: 0.3 }), RED = M("#c0262d", { roughness: 0.5 }), PLT = M("#16171b", { roughness: 0.55 });
function dumb(s = 0.12, len = 0.42) { const g = new THREE.Group(); const h = cyl(0.03, 0.03, len, STEEL, 8); h.rotation.z = Math.PI / 2; g.add(h);
  for (const k of [-1, 1]) { const p = cyl(s, s, s * 0.9, PLT, 16); p.rotation.z = Math.PI / 2; p.position.x = k * len * 0.45; g.add(p); } return g; }
function benchPress(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); plain(0.55, 0.14, 1.7, RED, 0, 0.5, 0, g); for (const zz of [-0.6, 0.6]) plain(0.3, 0.45, 0.3, IRON, 0, 0.22, zz, g);
  for (const xx of [-0.75, 0.75]) plain(0.1, 1.6, 0.1, IRON, xx, 0.8, -0.65, g); const b = cyl(0.035, 0.035, 2.2, STEEL, 8); b.rotation.z = Math.PI / 2; b.position.set(0, 1.35, -0.65); g.add(b);
  for (const k of [-1, 1]) { const p = cyl(0.3, 0.3, 0.08, PLT, 20); p.rotation.z = Math.PI / 2; p.position.set(k * 0.9, 1.35, -0.65); g.add(p); } return g; }
function rack(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); for (const xx of [-0.8, 0.8]) for (const zz of [-0.6, 0.6]) plain(0.1, 2.6, 0.1, IRON, xx, 1.3, zz, g);
  plain(1.7, 0.1, 0.1, IRON, 0, 2.6, -0.6, g); plain(1.7, 0.1, 0.1, IRON, 0, 2.6, 0.6, g); const b = cyl(0.035, 0.035, 2.3, STEEL, 8); b.rotation.z = Math.PI / 2; b.position.set(0, 1.55, 0); g.add(b);
  for (const k of [-1, 1]) for (const [d, r] of [[0.95, 0.34], [1.05, 0.28]]) { const p = cyl(r, r, 0.08, PLT, 20); p.rotation.z = Math.PI / 2; p.position.set(k * d, 1.55, 0); g.add(p); } return g; }
function cable(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); plain(0.5, 2.6, 0.5, IRON, 0, 1.3, 0, g); for (let i = 0; i < 10; i++) plain(0.36, 0.1, 0.3, PLT, 0, 0.2 + i * 0.12, 0.3, g);
  plain(0.08, 0.08, 1.4, STEEL, 0, 2.5, 0.7, g); const s = signMesh("POWER", 0.46, 0.18, "#111318", "#39ff88", 90); s.position.set(0, 2.2, 0.26); g.add(s); return g; }
function tread(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); plain(0.9, 0.25, 2.2, IRON, 0, 0.13, 0, g); plain(0.76, 0.04, 2.1, M("#111214"), 0, 0.27, 0, g);
  for (const xx of [-0.42, 0.42]) plain(0.06, 1.3, 0.06, IRON, xx, 0.9, -0.95, g); plain(0.9, 0.4, 0.12, IRON, 0, 1.55, -1.0, g); const s = signMesh("RUN 12 km/h", 0.8, 0.25, "#0b2a14", "#39ff88", 70, { neon: true }); s.position.set(0, 1.56, -0.93); g.add(s); return g; }
function dbRack(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; HALL.add(g); for (const y of [0.55, 1.0]) plain(4.2, 0.08, 0.7, IRON, 0, y, 0, g); for (const xx of [-2.05, 2.05]) plain(0.08, 1.1, 0.7, IRON, xx, 0.55, 0, g);
  for (let i = 0; i < 9; i++) for (const y of [0.7, 1.15]) { const d = dumb(0.09 + (i % 4) * 0.02, 0.36); d.rotation.y = Math.PI / 2; d.position.set(-1.8 + i * 0.45, y, 0); g.add(d); } return g; }
function plateTree(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); HALL.add(g); plain(0.08, 1.6, 0.08, IRON, 0, 0.8, 0, g); for (let i = 0; i < 6; i++) { const p = cyl(0.36 - i * 0.03, 0.36 - i * 0.03, 0.07, i % 2 ? RED : PLT, 20); p.rotation.x = Math.PI / 2; p.position.set(0, 0.5 + (i >> 1) * 0.45, (i % 2 ? 0.09 : -0.09)); g.add(p); } }
function bag(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); HALL.add(g); const b = cyl(0.3, 0.3, 1.3, M("#b0262d", { roughness: 0.6 }), 16); b.position.y = 2.6; g.add(b); plain(0.04, 5.2, 0.04, STEEL, 0, 6.3, 0, g); }
// Linke Wand: Hantelregale + Spiegel; rechts: Laufbänder; Mitte: Bänke, Racks, Kabelzüge
for (const z of [-15, -9, -3, 3, 9]) dbRack(-11.8, z, Math.PI / 2);
{ const mir = box(0.05, 2.6, 30, M("#bfe3ff", { roughness: 0.05, metalness: 0.9 })); mir.position.set(-12.9, 2.6, -3); HALL.add(mir); }
for (let i = 0; i < 6; i++) tread(10.8, -16 + i * 3.0, -Math.PI / 2);
for (const [x, z] of [[-7.5, -14], [-4, -14], [-0.5, -14], [3, -14], [-7.5, -9.5], [3, -9.5]]) rack(x, z);
for (const [x, z] of [[-6, -4.5], [-3, -4.5], [3, -4.5], [6, -4.5], [-6, 5], [5.5, 5]]) benchPress(x, z);
for (const [x, z] of [[-8.5, 9], [-6.5, 9], [-4.5, 9], [7.5, -9.5], [7.5, -12.5],]) cable(x, z, x > 0 ? -Math.PI / 2 : 0);
for (const [x, z] of [[-9, -1.5], [8.5, 0.5], [-9.2, 3.5], [8.5, 3], [0, -18.6]]) plateTree(x, z);
for (const x of [-1.5, 1.5]) bag(x, -9.5);
{ for (const [t, x, c] of [["BEAST MODE", -6, "#ff3b4a"], ["NO EXCUSES", 6, "#39ff88"]]) { const s = signMesh(t, 6, 1.1, "#111318", c, 110, { neon: true, glow: c, border: c }); s.position.set(x, 7.3, -19.9); HALL.add(s); } }
// Hauptbank (meine), Hantel für Curls
const BENCHG = new THREE.Group(); HALL.add(BENCHG); { plain(0.55, 0.14, 1.7, RED, 0, 0.5, 0, BENCHG); for (const z of [-0.6, 0.6]) plain(0.3, 0.45, 0.3, IRON, 0, 0.22, z, BENCHG);
  for (const x of [-0.75, 0.75]) plain(0.1, 1.6, 0.1, IRON, x, 0.8, -0.65, BENCHG); }
const BAR = new THREE.Group(); { const b = cyl(0.035, 0.035, 2.2, STEEL, 10); b.rotation.z = Math.PI / 2; BAR.add(b);
  for (const k of [-1, 1]) for (const [x, r] of [[0.85, 0.34], [0.95, 0.26]]) { const p = cyl(r, r, 0.07, PLT, 24); p.rotation.z = Math.PI / 2; p.position.x = k * x; BAR.add(p); } }
ICH.root.add(BAR); BAR.visible = false;
const DB = [0, 1].map((i) => { const d = dumb(0.13, 0.4); d.rotation.y = Math.PI / 2; handProp(ICH, i, d, 0, -1.02, 0.05); d.visible = false; return d; });
// Umkleide-Wand mit Tür (Kniebeugen-Gag), rechts vorne
const DOORX = 8.5, DOORZ = 14;
{ const wm = M("#dfe3ea", { roughness: 0.9 }); plain(DOORX - 0.75 - 3.5, 4, 0.3, wm, (3.5 + DOORX - 0.75) / 2, 2, DOORZ, HALL); plain(13 - DOORX - 0.75, 4, 0.3, wm, (DOORX + 0.75 + 13) / 2, 2, DOORZ, HALL);
  plain(1.5, 1.4, 0.3, wm, DOORX, 3.3, DOORZ, HALL); for (const k of [-1, 1]) plain(0.12, 2.6, 0.36, M("#8a5a2b"), DOORX + k * 0.75, 1.3, DOORZ, HALL);
  const s = signMesh("UMKLEIDE", 2.2, 0.5, "#1d5fbf", "#ffffff", 100); s.position.set(DOORX, 3.1, DOORZ - 0.16); s.rotation.y = Math.PI; HALL.add(s); }
// Bus in der Stadt
const BUS = new THREE.Group(); TOWN.add(BUS); { const y = M("#ffcf1f", { roughness: 0.45 }); plain(11, 2.9, 2.6, y, 0, 1.85, 0, BUS); plain(10.6, 0.9, 2.64, M("#203040", { roughness: 0.1, metalness: 0.3 }), 0, 2.45, 0, BUS);
  for (const x of [-3.6, 3.6]) for (const z of [-1.2, 1.2]) { const w = cyl(0.5, 0.5, 0.3, PLT, 20); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); BUS.add(w); }
  const s = signMesh("LINIE 5", 2.4, 0.5, "#111", "#ffb020", 100, { neon: true }); s.position.set(5.52, 3.0, 0); s.rotation.y = Math.PI / 2; BUS.add(s); }
BUS.visible = false;
