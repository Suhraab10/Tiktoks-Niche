// =====================================================================
// ZONE (Video 127 „10 % Gehirn“): Wohnzimmer x 0 · Labor (Hologramm-Gehirn) x 200 · Energie-Studio x 400
// =====================================================================
// ---------- Wohnzimmer ----------
const ROOM = V(0, 0, 0);
{ const wood = canvasTex(512, 512, (c, w, h) => { const r = mulberry32(4); for (let y = 0; y < 8; y++) { c.fillStyle = `hsl(${28 + r() * 6},${42 + r() * 10}%,${46 + r() * 8}%)`; c.fillRect(0, y * 64, w, 62); c.fillStyle = "rgba(60,30,10,0.18)"; for (let i = 0; i < 30; i++) c.fillRect(r() * w, y * 64 + r() * 60, 40 + r() * 80, 2); c.fillStyle = "#5a3a20"; c.fillRect(0, y * 64 + 62, w, 2); c.fillRect((r() * w) | 0, y * 64, 2, 64); } }, [4, 4]);
  ground(0, 0, 12, 12, new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55 }));
  const wall = M("#e8dcc8", { roughness: 0.9 }); plain(12, 4, 0.2, wall, 0, 2, -4.5); plain(0.2, 4, 12, wall, -4.5, 2, 0); plain(0.2, 4, 12, wall, 4.6, 2, 0);
  plain(12, 0.12, 0.06, M("#f4f2ee"), 0, 0.06, -4.38); plain(0.06, 0.12, 12, M("#f4f2ee"), -4.38, 0.06, 0);
  const rug = mesh(new THREE.CircleGeometry(1.7, 48).rotateX(-PI / 2), M("#3a6a9a", { roughness: 1 }), -1.3, 0.008, 1.1); rug.receiveShadow = true; ZONE.add(rug);
  const rug2 = mesh(new THREE.RingGeometry(1.45, 1.6, 48).rotateX(-PI / 2), M("#f2d07a", { roughness: 1 }), -1.3, 0.01, 1.1); ZONE.add(rug2);
  // Sofa hinten
  const sof = M("#c0533a", { roughness: 0.8 }); plain(3.4, 0.45, 1.0, sof, 0.2, 0.42, -3.6); plain(3.4, 0.8, 0.3, sof, 0.2, 0.9, -4.05); for (const s of [-1, 1]) plain(0.3, 0.65, 1.0, sof, 0.2 + s * 1.75, 0.6, -3.6);
  for (const s of [-1, 1]) { const k = box(0.5, 0.5, 0.18, M(s > 0 ? "#f2d07a" : "#6ab0d0"), 0.08); k.position.set(0.2 + s * 1.0, 0.85, -3.75); k.rotation.z = s * 0.2; ZONE.add(k); }
  // Fenster mit Abendlicht, Pflanze, Stehlampe, Regal, TV
  const win = signMesh("", 2.2, 1.6, "#ffb870", "#000", 10, { glow: 0.9 }); win.position.set(-4.38, 2.2, -1.2); win.rotation.y = PI / 2; ZONE.add(win); plain(0.08, 1.7, 0.08, M("#f4f2ee"), -4.34, 2.2, -1.2); plain(0.08, 0.08, 2.3, M("#f4f2ee"), -4.34, 2.2, -1.2);
  const pot = cyl(0.25, 0.2, 0.45, M("#d8d0c0"), 20); pot.position.set(-3.8, 0.22, -3.8); ZONE.add(pot); for (let i = 0; i < 7; i++) { const l = sph(0.32, M("#3f8a36", { roughness: 0.8 }), 12); l.scale.set(0.5, 1.2, 0.3); l.position.set(-3.8 + Math.cos(i) * 0.2, 0.9 + (i % 3) * 0.15, -3.8 + Math.sin(i) * 0.2); l.rotation.set(Math.sin(i) * 0.5, i, Math.cos(i) * 0.5); ZONE.add(l); }
  plain(0.04, 1.7, 0.04, M("#222"), 3.8, 0.85, -3.8); const sh = cyl(0.12, 0.3, 0.35, M("#f8e8c8", { emissive: "#ffcf88", emissiveIntensity: 0.8 }), 20); sh.position.set(3.8, 1.8, -3.8); ZONE.add(sh);
  plain(1.6, 1.0, 0.08, M("#111"), 2.0, 1.7, 4.45); plain(1.8, 0.5, 0.4, M("#8a6a4a"), 2.0, 0.25, 4.25);
  for (let i = 0; i < 3; i++) { plain(1.4, 0.05, 0.3, M("#8a6a4a"), 4.35, 1.2 + i * 0.5, 1.5); for (let j = 0; j < 5; j++) plain(0.08, 0.34, 0.22, M(["#c0392b", "#2e86c1", "#f1c40f", "#27ae60", "#8e44ad"][(i + j) % 5]), 4.35, 1.4 + i * 0.5, 1.0 + j * 0.2 + i * 0.05); } }
const lampL = new THREE.PointLight("#ffc888", 6, 9, 1.5); lampL.position.set(3.6, 1.9, -3.4); ZONE.add(lampL);
// Couchtisch mit gemeiner Ecke (Bein vorne links bei TLEG)
const TABLE = V(0.9, 0, -0.6), TLEG = V(TABLE.x - 0.62, 0, TABLE.z + 0.32);
{ const wm = M("#7a4a2a", { roughness: 0.45 }); plain(1.4, 0.08, 0.8, wm, TABLE.x, 0.46, TABLE.z); for (const [dx, dz] of [[-0.62, 0.32], [0.62, 0.32], [-0.62, -0.32], [0.62, -0.32]]) plain(0.09, 0.44, 0.09, wm, TABLE.x + dx, 0.22, TABLE.z + dz);
  const mug = cyl(0.06, 0.06, 0.12, M("#f4f2ee"), 16); mug.position.set(TABLE.x + 0.3, 0.56, TABLE.z); ZONE.add(mug); plain(0.4, 0.03, 0.28, M("#2e86c1"), TABLE.x - 0.2, 0.515, TABLE.z + 0.1); }
const TV = signMesh("10 %", 1.5, 0.9, "#0a1a3a", "#6ad8ff", 260, { glow: 1.2 }); TV.position.set(2.0, 1.7, 4.4); TV.rotation.y = PI; ZONE.add(TV);
// ---------- Labor (Hologramm-Gehirn) ----------
const LAB = V(200, 0, 0);
{ const fl = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#0c1222"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(90,180,255,0.35)"; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, [16, 16]);
  ground(LAB.x, LAB.z, 60, 60, new THREE.MeshStandardMaterial({ map: fl, roughness: 0.35, metalness: 0.3 }));
  const ped = cyl(1.6, 1.9, 0.6, M("#1e2a44", { roughness: 0.3, metalness: 0.6 }), 48); ped.position.set(LAB.x, 0.3, LAB.z); ped.receiveShadow = true; ZONE.add(ped);
  for (const [r, y] of [[1.75, 0.62], [2.2, 0.05]]) { const ring = mesh(new THREE.TorusGeometry(r, 0.035, 8, 64), NEON("#5ac8ff", 2.2)); ring.rotation.x = PI / 2; ring.position.set(LAB.x, y, LAB.z); ZONE.add(ring); }
  for (let i = 0; i < 6; i++) { const a = -PI * 0.9 + i * PI * 0.36; const sc = signMesh("", 1.6, 1.0, "#0a2440", "#000", 10, { glow: 0.8 }); sc.position.set(LAB.x + Math.sin(a) * 7, 2.2 + (i % 2) * 0.6, LAB.z + Math.cos(a) * 7); sc.lookAt(LAB.x, 2.2, LAB.z); ZONE.add(sc); }
  const r = mulberry32(31); for (let i = 0; i < 40; i++) { const g = glow("#5ac8ff", 0.2 + r() * 0.3, 0.4); g.position.set(LAB.x + (r() - 0.5) * 16, 0.5 + r() * 5, LAB.z + (r() - 0.5) * 16); ZONE.add(g); } }
const BR = makeBrain(); BR.g.scale.setScalar(1.2); BR.g.position.set(LAB.x, 2.4, LAB.z); BR.g.rotation.y = -PI / 2; ZONE.add(BR.g);
// Regionen (lokal im Gehirn, Blick nach +z vor der Drehung): Bewegung oben, Hören seitlich, Sehen hinten, Sprache links vorne
const REG = { hand: V(0.0, 0.55, 0.15), musik: V(0.5, 0.0, 0.1), musik2: V(-0.5, 0.0, 0.1), sehen: V(0.0, 0.1, -0.78), sprache: V(-0.42, 0.15, 0.45), stirn: V(0.0, 0.35, 0.7), r1: V(0.4, 0.4, -0.3), r2: V(-0.35, 0.45, -0.25), r3: V(0.45, -0.2, 0.5), r4: V(-0.2, -0.3, -0.5) };
const PATCH = {}; for (const k in REG) { const g = glow("#3ae0ff", 0.75, 0); BR.g.add(g); g.position.copy(REG[k]).multiplyScalar(1.3); PATCH[k] = g; }
const labL = new THREE.PointLight("#7ab8ff", 25, 18, 1.4); labL.position.set(LAB.x + 3, 6, LAB.z + 4); ZONE.add(labL);
const MOON = sph(0.6, NEON("#e8eeff", 1.2), 24); MOON.position.set(LAB.x - 3.5, 6, LAB.z - 4); ZONE.add(MOON);
const MEM = Array.from({ length: 14 }, (_, i) => { const b = box(0.28, 0.28, 0.28, NEON(NEONC[i % 8], 1.6), 0.05); ZONE.add(b); return b; });
const BOOKS = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(); const b = box(0.9, 1.2, 0.18, M(["#c0392b", "#2e86c1", "#f1c40f", "#8e44ad"][i % 4], { roughness: 0.6 }), 0.03); g.add(b); const t = signMesh("10 %", 0.8, 0.5, "#00000000", "#ffffff", 200, { transparent: true }); t.position.z = 0.1; g.add(t); ZONE.add(g); return g; });
const HURT = glow("#ff3a3a", 0.45, 0); BR.g.add(HURT); HURT.position.copy(REG.r1).multiplyScalar(1.05);
// ---------- Energie-Studio (Waage, Akku) ----------
const EN = V(400, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(30, 64).rotateX(-PI / 2), M("#f2e8d8", { roughness: 0.8 }), EN.x, 0, EN.z); fl.receiveShadow = true; ZONE.add(fl);
  const wall = mesh(new THREE.CylinderGeometry(14, 14, 12, 64, 1, true, PI * 0.6, PI * 0.8), M("#f8c8a8", { roughness: 0.9, side: THREE.BackSide }), EN.x, 6, EN.z); ZONE.add(wall); }
const BATT = new THREE.Group(); BATT.position.set(EN.x + 2.4, 0, EN.z - 0.5); ZONE.add(BATT);
{ const sh = mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.4, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#cfe8ff", roughness: 0.1, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); sh.position.y = 1.9; BATT.add(sh);
  const cap = cyl(0.4, 0.4, 0.25, M("#c8c8d0", { metalness: 0.8, roughness: 0.3 }), 24); cap.position.y = 3.72; BATT.add(cap); const base = cyl(0.92, 0.92, 0.2, M("#2a2a34"), 40); base.position.y = 0.1; BATT.add(base); }
const CELLS = Array.from({ length: 10 }, (_, i) => { const c = cyl(0.8, 0.8, 0.28, NEON(i < 2 ? "#ff6ad8" : "#5aff8a", 1.4), 32); c.position.set(BATT.position.x, 0.38 + i * 0.32, BATT.position.z); ZONE.add(c); return c; });
const SCALE = new THREE.Group(); SCALE.position.set(EN.x - 2.2, 0, EN.z - 0.5); ZONE.add(SCALE);
{ const m = M("#c8a050", { metalness: 0.8, roughness: 0.3 }); const p = cyl(0.08, 0.12, 2.6, m, 16); p.position.y = 1.3; SCALE.add(p); const b = cyl(0.7, 0.8, 0.15, m, 32); b.position.y = 0.08; SCALE.add(b); }
const BEAM = new THREE.Group(); BEAM.position.y = 2.6; SCALE.add(BEAM); { const m = M("#c8a050", { metalness: 0.8, roughness: 0.3 }); const b = box(3.2, 0.1, 0.12, m); BEAM.add(b); }
const PANS = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 1.5, 0, 0); BEAM.add(g); const m = M("#c8a050", { metalness: 0.8, roughness: 0.3 }); const d = cyl(0.6, 0.45, 0.1, m, 32); d.position.y = -1.0; g.add(d); for (let i = 0; i < 3; i++) { const a = i * 2.09; const c = cyl(0.01, 0.01, 1.0, m, 4); c.position.set(Math.cos(a) * 0.4, -0.5, Math.sin(a) * 0.4); c.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(c); } return g; });
const SBR = makeBrain(); SBR.g.scale.setScalar(0.45); SBR.g.position.set(0, -0.75, 0); PANS[0].add(SBR.g);
const BODYW = new THREE.Group(); PANS[1].add(BODYW); { const m = M("#e0b090", { roughness: 0.5 }); const b = mesh(new THREE.CapsuleGeometry(0.3, 0.5, 6, 16), m); b.position.y = -0.4; BODYW.add(b); const h = sph(0.2, m, 16); h.position.y = 0.05; BODYW.add(h); }
const ZAP = Array.from({ length: 6 }, () => { const g = glow("#ff8ae0", 0.5, 0); ZONE.add(g); return g; });
const enL = new THREE.PointLight("#fff0e0", 30, 20, 1.4); enL.position.set(EN.x, 6, EN.z + 5); ZONE.add(enL);
// ---------- Schilder ----------
mk("hundert0", "10 %", "#ff4a4a", 3, 280); mk("q", "?", "#ffe14a", 2, 400, 2); mk("check", "MYTHOS-CHECK", "#ffe14a", 5, 150); mk("scan", "GEHIRNSCAN", "#6ad8ff", 4.6, 160);
mk("hand", "Hand ✋", "#ffffff", 4, 180); mk("musik", "Musik 🎵", "#ffffff", 4, 180); mk("lesen", "Lesen 📖", "#ffffff", 4, 180); mk("alles", "fast ALLES aktiv", "#7aff9a", 5, 150);
mk("schlaf", "Schlaf: sortieren", "#c8d0ff", 5, 150); mk("zwei", "2 % Gewicht", "#ffffff", 4.6, 170); mk("zwanzig", "20 % Energie", "#ff8ae0", 4.6, 170); mk("teuer", "viel zu teuer!", "#ff6a5a", 4.6, 170);
mk("jede", "jede Stelle zählt", "#ffffff", 5, 150); mk("ratgeber", "falsche Zitate + Ratgeber", "#ffe14a", 6, 112); mk("hundert", "100 %", "#7aff9a", 3, 280); mk("nicht", "nicht gleichzeitig", "#ffffff", 5, 150); mk("krampf", "= Krampfanfall", "#ff6a5a", 5, 150);
const STAMP = stampSign("DURCHGEFALLEN");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 501, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const KUMPEL = tagShadow(makeBlock({ seed: 502, top: "#2e86c1", pants: "#3a3a44", shoe: "#111", skin: "#c99772", hair: "#1a1410", hairStyle: "curls", beanie: true, hatCol: "#f1c40f", chain: "#d8c070", scale: 0.42 }, ZONE));
