// =====================================================================
// ZONE (Video 133 „Haare nach dem Tod“): Friedhof + Grab-Querschnitt x 0 · Zellen/Blut x 200 · Finger + Kinn x 400
// =====================================================================
// ---------- Friedhof (nachts) ----------
const CEM = V(0, 0, 0);
{ const gr = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(2); c.fillStyle = "#2a4a2a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = `hsl(${100 + r() * 30},${30 + r() * 15}%,${18 + r() * 14}%)`; c.fillRect(r() * w, r() * h, 2, 5); } }, [20, 20]);
  const g = mesh(new THREE.PlaneGeometry(60, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: gr, roughness: 0.95 }), 0, 0, -20); g.receiveShadow = true; ZONE.add(g);
  const gm = mesh(new THREE.PlaneGeometry(60, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: gr, roughness: 0.95 }), 0, 0, 20); gm.receiveShadow = true; ZONE.add(gm);
  const stone = M("#8a8a94", { roughness: 0.8 }); const r = mulberry32(14);
  for (let i = 0; i < 16; i++) { const x = -9 + (i % 8) * 2.6 + (r() - 0.5) * 0.6, z = -4 - Math.floor(i / 8) * 3.2; if (Math.abs(x) < 2 && z > -5) continue; const s = box(0.9, 1.1 + r() * 0.5, 0.2, stone, 0.08); s.position.set(x, 0.6, z); s.rotation.z = (r() - 0.5) * 0.15; s.castShadow = true; ZONE.add(s); }
  const gs = box(1.3, 1.6, 0.25, stone, 0.1); gs.position.set(0, 0.8, -2.3); gs.castShadow = true; ZONE.add(gs); const ins = signMesh("R.I.P.\nOPA HEINZ", 1.1, 0.9, "#00000000", "#2a2a30", 120, { transparent: true }); ins.position.set(0, 0.95, -2.17); ZONE.add(ins);
  const fl = mulberry32(3); for (let i = 0; i < 7; i++) { const f = sph(0.08, M(["#ff6a8a", "#ffe14a", "#ffffff"][i % 3], { emissive: "#331a10" }), 8); f.position.set(-0.5 + i * 0.16, 0.08, -1.95 + fl() * 0.15); ZONE.add(f); }
  // Erdhügel über dem Grab
  const mound = sph(1, M("#4a3424", { roughness: 0.95 }), 16); mound.scale.set(1.3, 0.2, 0.9); mound.position.set(0, 0, -1.1); ZONE.add(mound);
  // toter Baum + Zaun
  const bark = M("#2a2026", { roughness: 0.9 }); const tr = cyl(0.18, 0.3, 4, bark, 8); tr.position.set(5.5, 2, -6); ZONE.add(tr); for (let i = 0; i < 5; i++) { const b = cyl(0.04, 0.1, 2, bark, 6); b.position.set(5.5 + Math.sin(i * 1.7) * 0.7, 3.4 + i * 0.15, -6 + Math.cos(i * 1.7) * 0.4); b.rotation.set(Math.cos(i * 1.7) * 0.8, 0, -Math.sin(i * 1.7) * 0.8); ZONE.add(b); }
  for (let i = 0; i < 30; i++) plain(0.06, 1.2, 0.06, M("#1a1a20", { metalness: 0.5 }), -12 + i * 0.8, 0.6, -11); plain(24, 0.06, 0.06, M("#1a1a20"), 0, 1.05, -11);
  const moon = glow("#fff4d0", 6, 0.9); moon.position.set(-7, 10, -25); ZONE.add(moon); const mc = sph(1.4, new THREE.MeshBasicMaterial({ color: "#fff4d8", fog: false, toneMapped: false }), 24); mc.position.set(-7, 10, -25.5); ZONE.add(mc); }
const FOG = Array.from({ length: 18 }, (_, i) => { const s = glow("#a8b8d8", 3, 0.12); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
// Grab-Querschnitt: Erdblöcke um einen offenen Hohlraum (Kamera schaut von vorn hinein)
{ const soil = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(8); const L = ["#5a3e2a", "#4a3222", "#5e4430", "#3e2a1c"]; for (let i = 0; i < 4; i++) { c.fillStyle = L[i]; c.fillRect(0, i * 128, w, 128); } for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "30,20,14" : "120,100,80"},${0.3 + r() * 0.4})`; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 8, 0, 7); c.fill(); } });
  const sm = new THREE.MeshStandardMaterial({ map: soil, roughness: 0.95 }); const B = (w, h, d, x, y, z) => { const b = mesh(new THREE.BoxGeometry(w, h, d), sm, x, y, z); b.receiveShadow = true; ZONE.add(b); };
  B(12, 1.2, 3, 0, -0.6, -1.0); B(4.5, 2.2, 3, -3.8, -2.3, -1.0); B(4.5, 2.2, 3, 3.8, -2.3, -1.0); B(12, 2, 3, 0, -4.4, -1.0); B(3.1, 2.2, 0.4, 0, -2.3, -2.3);
  const wood = M("#6a3a22", { roughness: 0.6 }), sat = M("#c8b8c8", { roughness: 0.8 }); plain(2.6, 0.1, 0.95, wood, 0, -3.15, -1.2); plain(2.6, 0.5, 0.06, wood, 0, -2.9, -1.67); plain(2.6, 0.14, 0.06, wood, 0, -3.08, -0.73);  // vordere Sargwand niedrig: Opa bleibt sichtbar for (const x of [-1.3, 1.3]) plain(0.06, 0.5, 0.95, wood, x, -2.9, -1.2); plain(2.45, 0.06, 0.85, sat, 0, -3.07, -1.2);
  const pil = sph(0.22, sat, 12); pil.scale.set(1, 0.4, 1.4); pil.position.set(-1.0, -2.98, -1.2); ZONE.add(pil); const lid = box(2.6, 0.08, 0.95, wood); lid.position.set(0, -2.0, -2.0); lid.rotation.x = 1.2; ZONE.add(lid); }
const graveL = new THREE.PointLight("#9ab8ff", 0, 6, 1.4); graveL.position.set(0.6, -1.6, 1.4); ZONE.add(graveL);
const cemL = new THREE.PointLight("#b8c8ff", 0, 20, 1.4); cemL.position.set(-3, 5, 4); ZONE.add(cemL);
// ---------- Zellen + Blut ----------
const CELL = V(200, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(30, 48).rotateX(-PI / 2), M("#2a1420", { roughness: 0.5 }), CELL.x, 0, CELL.z); ZONE.add(fl); const r = mulberry32(6); for (let i = 0; i < 50; i++) { const g = glow(["#ff6a8a", "#ffb0c0", "#ffffff"][i % 3], 0.2 + r() * 0.4, 0.25); g.position.set(CELL.x + (r() - 0.5) * 16, r() * 8, CELL.z - 6 + r() * 4); ZONE.add(g); } }
const SKIN = box(8, 1.2, 3, clay("#f0b8a0", 0.6)); SKIN.position.set(CELL.x, 2.4, CELL.z); ZONE.add(SKIN); const DERM = box(8, 1.6, 3, clay("#e89a90", 0.6)); DERM.position.set(CELL.x, 1.0, CELL.z); ZONE.add(DERM);
const FOLL = cyl(0.32, 0.22, 2.0, clay("#c86a70", 0.5), 16); FOLL.position.set(CELL.x - 1.2, 1.9, CELL.z + 1.2); ZONE.add(FOLL);
const HAIR1 = cyl(0.12, 0.12, 1, clay("#3a2214", 0.4), 12); HAIR1.position.set(CELL.x - 1.2, 3.0, CELL.z + 1.35); ZONE.add(HAIR1);
const CELLS = Array.from({ length: 10 }, () => { const s = sph(0.13, clay("#ffd0d8", 0.5), 12); ZONE.add(s); return s; });
const VESSEL = cyl(0.5, 0.5, 9, new THREE.MeshStandardMaterial({ color: "#ff4a5a", transparent: true, opacity: 0.35, roughness: 0.2 }), 24); VESSEL.rotation.z = PI / 2; VESSEL.position.set(CELL.x, 0.7, CELL.z + 1.6); ZONE.add(VESSEL);
const RBC = Array.from({ length: 14 }, () => { const s = sph(0.17, clay("#d8202a", 0.4), 14); s.scale.set(1, 0.5, 1); ZONE.add(s); return s; });
const O2 = Array.from({ length: 14 }, (_, i) => { const s = glow(i % 2 ? "#6ad8ff" : "#ffe14a", 0.22, 0.9); ZONE.add(s); return s; });
const HEART = new THREE.Group(); { const m = clay("#e3262b", 0.35); for (const s of [-1, 1]) { const b = sph(0.5, m, 20); b.position.set(s * 0.34, 0.2, 0); HEART.add(b); } const c = mesh(new THREE.ConeGeometry(0.72, 1.1, 24), m); c.rotation.z = PI; c.position.y = -0.42; HEART.add(c);
  for (const x of [-0.18, 0.18]) { const e = sph(0.08, M("#111"), 8); e.position.set(x, 0.25, 0.48); HEART.add(e); } HEART.position.set(CELL.x + 2.6, 4.6, CELL.z + 1.0); ZONE.add(HEART); }
const EKG = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: null })); EKG.position.set(CELL.x + 2.6, 3.4, CELL.z + 1.3); ZONE.add(EKG);
const ekgC = document.createElement("canvas"); ekgC.width = 512; ekgC.height = 180; const ekgT = new THREE.CanvasTexture(ekgC); EKG.material.map = ekgT; let ekgK = "";
function ekgDraw(t, flat) { const key = (flat ? "f" : "b") + Math.floor(t * 15); if (key === ekgK) return; ekgK = key; const c = ekgC.getContext("2d"); c.fillStyle = "#06120a"; c.fillRect(0, 0, 512, 180); c.strokeStyle = "#39ff88"; c.lineWidth = 6; c.beginPath();
  for (let x = 0; x <= 512; x += 4) { const ph = ((x / 512) * 2 + t * 1.2) % 1; let y = 90; if (!flat && ph > 0.4 && ph < 0.5) y = 90 - Math.sin((ph - 0.4) / 0.1 * PI * 2) * 70; if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); ekgT.needsUpdate = true; }
const cellL = new THREE.PointLight("#ffd8e0", 0, 16, 1.4); cellL.position.set(CELL.x, 7, CELL.z + 6); ZONE.add(cellL);
// ---------- Riesen-Finger + Kinn ----------
const HND = V(400, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(30, 48).rotateX(-PI / 2), M("#1e2430", { roughness: 0.5 }), HND.x, 0, HND.z); ZONE.add(fl); }
const skinM = clay("#f0c0a0", 0.55);
const FING = cyl(0.55, 0.55, 4, skinM, 24); FING.rotation.z = PI / 2; FING.position.set(HND.x - 2.0, 1.6, HND.z); ZONE.add(FING);
const TIP = sph(0.55, skinM, 24); TIP.position.set(HND.x, 1.6, HND.z); ZONE.add(TIP);
const NAIL = box(1.05, 0.06, 0.62, M("#f8e8e0", { roughness: 0.2 }), 0.03); NAIL.position.set(HND.x + 0.0, 2.17, HND.z); ZONE.add(NAIL);
const CUT = box(0.5, 0.14, 0.7, skinM, 0.06); CUT.position.set(HND.x - 0.55, 2.13, HND.z); ZONE.add(CUT);
const CHIN = box(3, 1.4, 2, skinM, 0.15); CHIN.position.set(HND.x, 0.7, HND.z - 6); ZONE.add(CHIN);
const STUB = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), M("#3a2214", { roughness: 0.6 }), 60); { const m4 = new THREE.Matrix4(), r = mulberry32(4); for (let i = 0; i < 60; i++) { m4.makeTranslation(HND.x - 1.3 + r() * 2.6, 1.2, HND.z - 6.9 + r() * 1.8); STUB.setMatrixAt(i, m4); } } ZONE.add(STUB);
const RULER = signMesh("0 1 2 3 cm", 1.6, 0.3, "#ffe14a", "#111", 110, { border: "#111" }); RULER.visible = false; ZONE.add(RULER);
const hndL = new THREE.PointLight("#ffffff", 0, 14, 1.4); hndL.position.set(HND.x + 2, 5, HND.z + 4); ZONE.add(hndL);
// ---------- Schilder ----------
mk("waechst", "Haare wachsen weiter?! 😱", "#ffe14a", 5.6, 100); mk("trick", "ein Trick 👀", "#ffe14a", 4.4, 160); mk("zellen", "neue Zellen 🧱", "#ffffff", 4.6, 150);
mk("energie", "Energie ⚡ + Sauerstoff 💨", "#ffe14a", 5.8, 92); mk("herz", "Herz stoppt", "#ff4a4a", 4.4, 160); mk("null", "0 mm Wachstum", "#ffffff", 4.6, 150);
mk("warum", "Warum länger? 🤔", "#ffe14a", 4.8, 140); mk("trocken", "Haut trocknet aus", "#ff8a6a", 4.8, 140); mk("stoppeln", "Stoppeln stehen raus", "#ffffff", 5.2, 120);
mk("nagel", "Nagel wirkt länger", "#ffffff", 5, 130); mk("geschrumpft", "Haut geschrumpft ↓", "#6ad8ff", 5, 130);
const STAMP = stampSign("FALSCH");
inst.flush();
// ---------- Figuren ----------
const OPA = tagShadow(makeBlock({ seed: 741, top: "#2a2a34", pants: "#2a2a34", shoe: "#111", skin: "#c9a894", hair: "#8e8e96", hairStyle: "short", scale: 0.4 }, ZONE));
{ const tie = box(0.14, 0.5, 0.05, M("#8a1a2a")); tie.position.set(0, 2.55, 0.42); OPA.root.add(tie); }
const HL = sph(HR, clay("#8e8e96", 0.7), 18); HL.position.set(0, HC + 0.2, -0.3); OPA.neck.add(HL);            // wachsende Haare
const BEARD = sph(0.4, clay("#8e8e96", 0.7), 16); BEARD.position.set(0, HC - 0.6, 0.35); OPA.neck.add(BEARD); HL.visible = BEARD.visible = false;
// wachsende Haar- und Bartsträhnen (Länge per scale.y, Ursprung am Kopf)
const STR = (n, y0, dir, spread) => Array.from({ length: n }, (_, i) => { const g = new THREE.Group(); const a = (i / n - 0.5) * spread, b = Math.sin(i * 2.7) * 0.5; g.position.set(Math.sin(a) * HR * 0.8, y0, Math.cos(a) * HR * 0.5 * b); g.rotation.set(b * 0.4, 0, -a * 0.6 + (dir < 0 ? PI : 0)); const c = mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 5), clay("#9a9aa2", 0.7)); c.position.y = 0.5; g.add(c); OPA.neck.add(g); return g; });
const OHAIR = STR(16, HC + HR * 0.85, 1, 2.6), OBEARD = STR(10, HC - HR * 0.75, -1, 1.6);
const NAILS = OPA.arms.map((a) => { const g = new THREE.Group(); g.position.set(0, -1.08, 0.05); a.add(g); for (let i = 0; i < 4; i++) { const n = mesh(new THREE.ConeGeometry(0.035, 1, 6), M("#f4e4d8", { roughness: 0.3 })); n.position.set(-0.12 + i * 0.08, -0.5, 0.1); n.rotation.x = PI; g.add(n); } return g; });
const DU = tagShadow(makeBlock({ seed: 742, top: "#8a6a3a", pants: "#4a5a3a", shoe: "#2a1a10", skin: "#e8b890", hair: "#3a2214", hairStyle: "short", beanie: "#3a5a8a", scale: 0.4 }, ZONE));
const SHOVEL = new THREE.Group(); { const h = cyl(0.04, 0.04, 2.4, M("#8a6a3a"), 8); h.position.y = -0.2; SHOVEL.add(h); const b = box(0.5, 0.6, 0.06, M("#8a8a94", { metalness: 0.7, roughness: 0.3 })); b.position.y = -1.6; SHOVEL.add(b); SHOVEL.position.set(0, -1.0, 0.1); DU.arms[1].add(SHOVEL); }
