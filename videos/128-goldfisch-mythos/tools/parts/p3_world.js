// =====================================================================
// ZONE (Video 128 „Goldfisch-Mythos“): Wohnzimmer x 0 · Forschungs-Aquarium x 200 · Großes Becken x 400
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
// ---------- Goldfisch-Modell ----------
function makeFish(col = "#ff8a1a", s = 1) { const g = new THREE.Group(); const m = M(col, { roughness: 0.28, metalness: 0.05 }), fin = new THREE.MeshStandardMaterial({ color: "#ffb04a", roughness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const b = sph(0.5, m, 32); b.scale.set(0.55, 0.7, 1.0); g.add(b); const head = sph(0.36, m, 24); head.position.set(0, 0.02, 0.32); head.scale.set(0.8, 0.85, 0.8); g.add(head);
  for (const sd of [-1, 1]) { const e = sph(0.13, M("#ffffff", { roughness: 0.2 }), 16); e.position.set(sd * 0.2, 0.1, 0.48); g.add(e); const p = sph(0.075, M("#111", { roughness: 0.1 }), 12); p.position.set(sd * 0.25, 0.11, 0.56); g.add(p); const h = sph(0.025, new THREE.MeshBasicMaterial({ color: "#fff" }), 8); h.position.set(sd * 0.25 + 0.02, 0.15, 0.62); g.add(h);
    const pf = sph(0.16, fin, 12); pf.scale.set(0.15, 0.6, 1); pf.position.set(sd * 0.28, -0.15, 0.1); pf.rotation.y = sd * 0.5; g.add(pf); }
  const mouth = sph(0.06, M("#c04a10"), 10); mouth.scale.set(1.2, 0.8, 0.5); mouth.position.set(0, -0.04, 0.62); g.add(mouth);
  const tail = new THREE.Group(); tail.position.set(0, 0, -0.45); g.add(tail); for (const sd of [-1, 1]) { const f = sph(0.4, fin, 16); f.scale.set(0.06, 0.5, 0.75); f.position.set(0, sd * 0.2, -0.3); f.rotation.x = sd * 0.5; tail.add(f); }
  const dor = sph(0.3, fin, 14); dor.scale.set(0.06, 0.55, 0.8); dor.position.set(0, 0.4, -0.05); g.add(dor);
  g.scale.setScalar(s); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return { g, tail }; }
function swim(F, t, P, dir, seed = 0) { F.g.position.copy(P); F.g.rotation.set(0, Math.atan2(dir.x, dir.z), Math.sin(t * 3 + seed) * 0.08); F.tail.rotation.y = Math.sin(t * 9 + seed) * 0.5; }
// Kleines Glas auf dem Couchtisch
const BOWLP = V(TABLE.x - 0.2, 0.5, TABLE.z + 0.05);
const BOWL = sph(0.22, new THREE.MeshPhysicalMaterial({ color: "#dff4ff", roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.35, depthWrite: false }), 32); BOWL.scale.set(1, 0.9, 1); BOWL.position.copy(BOWLP).add(V(0, 0.2, 0)); ZONE.add(BOWL);
const BOWLW = sph(0.2, new THREE.MeshStandardMaterial({ color: "#5ab8e8", roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }), 32); BOWLW.scale.set(1, 0.75, 1); BOWLW.position.copy(BOWLP).add(V(0, 0.17, 0)); ZONE.add(BOWLW);
const BFISH = makeFish("#ff8a1a", 0.13); ZONE.add(BFISH.g);
// ---------- Forschungs-Aquarium ----------
const AQ = V(200, 0, 0), AW = 6, AH = 3.2, AD = 3.2;
{ ground(AQ.x, AQ.z, 60, 60, M("#3a4a5a", { roughness: 0.6 })); plain(AW + 0.6, 1.1, AD + 0.6, M("#2a2a34", { roughness: 0.5 }), AQ.x, 0.55, AQ.z);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#e8f8ff", roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }); const gb = box(AW, AH, AD, glass); gb.position.set(AQ.x, 1.1 + AH / 2, AQ.z); ZONE.add(gb);
  const water = box(AW - 0.05, AH - 0.3, AD - 0.05, new THREE.MeshStandardMaterial({ color: "#3aa0d8", roughness: 0.1, transparent: true, opacity: 0.18, depthWrite: false })); water.position.set(AQ.x, 1.1 + (AH - 0.3) / 2, AQ.z); ZONE.add(water);
  const sand = box(AW - 0.06, 0.25, AD - 0.06, M("#e8d0a0", { roughness: 1 })); sand.position.set(AQ.x, 1.22, AQ.z); ZONE.add(sand);
  const r = mulberry32(41); for (let i = 0; i < 18; i++) { const x = AQ.x + (r() - 0.5) * (AW - 0.6), z = AQ.z - AD / 2 + 0.3 + r() * 0.9; const h = 0.8 + r() * 1.4; const p = mesh(new THREE.CapsuleGeometry(0.06, h, 4, 8), M(["#3f9a46", "#5ab04a", "#2f7a3a"][i % 3], { roughness: 0.7 })); p.position.set(x, 1.3 + h / 2, z); p.rotation.z = Math.sin(i) * 0.2; ZONE.add(p); }
  for (let i = 0; i < 8; i++) { const s2 = sph(0.15 + r() * 0.2, M("#8a8a90", { roughness: 0.9 }), 10); s2.scale.y = 0.6; s2.position.set(AQ.x + (r() - 0.5) * (AW - 0.8), 1.36, AQ.z + (r() - 0.5) * (AD - 0.8)); ZONE.add(s2); } }
const SPK = new THREE.Group(); SPK.position.set(AQ.x - AW / 2 - 0.7, 1.9, AQ.z + 0.6); ZONE.add(SPK); { const b = box(0.7, 1.0, 0.6, M("#1a1a22", { roughness: 0.5 }), 0.05); SPK.add(b); const c = cyl(0.25, 0.25, 0.05, M("#444"), 24); c.rotation.z = PI / 2; c.position.set(0.36, 0.1, 0); SPK.add(c); }
const RINGS = Array.from({ length: 4 }, () => { const r = mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), NEON("#ffe14a", 2)); r.rotation.y = PI / 2; r.material = r.material.clone(); r.material.transparent = true; ZONE.add(r); return r; });
const FEED = V(AQ.x + 1.8, 1.1 + AH - 0.4, AQ.z + 0.3);
const PELLETS = Array.from({ length: 14 }, () => { const p = sph(0.04, M("#a0602a"), 8); ZONE.add(p); return p; });
const FISHES = [["#ff8a1a", 0.55], ["#ffb02a", 0.5], ["#ff6a1a", 0.6], ["#f4f2ee", 0.48]].map(([c, s]) => { const f = makeFish(c, s); ZONE.add(f.g); return f; });
const HOOP = mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 40), M("#e8262b", { roughness: 0.3 })); HOOP.position.set(AQ.x, 2.6, AQ.z); ZONE.add(HOOP);
const GOAL = new THREE.Group(); GOAL.position.set(AQ.x + 2.2, 1.35, AQ.z); ZONE.add(GOAL); { const m = M("#f4f2ee", { roughness: 0.4 }); for (const z of [-0.5, 0.5]) { const p = cyl(0.03, 0.03, 0.8, m, 8); p.position.set(0, 0.4, z); GOAL.add(p); } const tb = cyl(0.03, 0.03, 1.0, m, 8); tb.rotation.x = PI / 2; tb.position.set(0, 0.8, 0); GOAL.add(tb); const net = box(0.02, 0.78, 0.98, new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.3 })); net.position.set(0.25, 0.4, 0); GOAL.add(net); }
const BALL = sph(0.16, M("#f4f2ee", { roughness: 0.4 }), 20); ZONE.add(BALL); const BALLs = sph(0.165, M("#111", { roughness: 0.4, transparent: true, opacity: 0.7 }), 6); BALL.add(BALLs); BALLs.scale.setScalar(0.995);
const aqL = new THREE.PointLight("#bfe8ff", 30, 14, 1.4); aqL.position.set(AQ.x, 6, AQ.z + 2); ZONE.add(aqL);
const CLOCKS = signMesh("🕗", 1.2, 1.2, "#00000000", "#ffffff", 600, { transparent: true, font: "Emoji" }); ZONE.add(CLOCKS); CLOCKS.visible = false;
// ---------- Großes, schönes Becken ----------
const BIG = V(400, 0, 0);
{ ground(BIG.x, BIG.z, 80, 80, M("#1a3a5a", { roughness: 0.9 })); const w = mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: "#1a6aa8", side: THREE.BackSide, fog: false })); w.position.set(BIG.x, 0, BIG.z); ZONE.add(w);
  const sand = mesh(new THREE.CircleGeometry(18, 48).rotateX(-PI / 2), M("#e8d0a0", { roughness: 1 }), BIG.x, 0.01, BIG.z); ZONE.add(sand);
  const r = mulberry32(55); for (let i = 0; i < 70; i++) { const a = r() * 6.28, R = 3 + r() * 12; const h = 1 + r() * 3; const p = mesh(new THREE.CapsuleGeometry(0.1 + r() * 0.08, h, 4, 8), M(["#3f9a46", "#5ab04a", "#2f7a3a", "#8ac04a"][i % 4], { roughness: 0.7 })); p.position.set(BIG.x + Math.cos(a) * R, h / 2, BIG.z + Math.sin(a) * R); p.rotation.set(Math.sin(i) * 0.15, 0, Math.cos(i) * 0.15); ZONE.add(p); }
  for (let i = 0; i < 25; i++) { const a = r() * 6.28, R = 2 + r() * 10; const s2 = sph(0.3 + r() * 0.6, M("#8a8a90", { roughness: 0.9 }), 12); s2.scale.y = 0.55; s2.position.set(BIG.x + Math.cos(a) * R, 0.1, BIG.z + Math.sin(a) * R); ZONE.add(s2); }
  const rr = mulberry32(57); for (let i = 0; i < 50; i++) { const g = glow("#bfe8ff", 0.15 + rr() * 0.2, 0.5); g.position.set(BIG.x + (rr() - 0.5) * 20, rr() * 8, BIG.z + (rr() - 0.5) * 20); ZONE.add(g); } }
const BIGF = [["#ff8a1a", 1.0], ["#ffb02a", 0.8], ["#ff6a1a", 0.9], ["#f4f2ee", 0.75], ["#ff8a1a", 0.7], ["#ffd04a", 0.85]].map(([c, s]) => { const f = makeFish(c, s); ZONE.add(f.g); return f; });
const RULER = new THREE.Group(); { const b = box(2.4, 0.3, 0.05, M("#f2d07a", { roughness: 0.5 })); RULER.add(b); for (let i = 0; i <= 20; i++) { const tk = box(0.02, i % 5 ? 0.08 : 0.16, 0.06, M("#3a2a10")); tk.position.set(-1.1 + i * 0.11, 0.1 - (i % 5 ? 0.04 : 0), 0); RULER.add(tk); } const tx = signMesh("20 cm", 1.0, 0.4, "#00000000", "#3a2a10", 200, { transparent: true }); tx.position.set(0, -0.05, 0.04); RULER.add(tx); } ZONE.add(RULER);
const bigL = new THREE.PointLight("#cfefff", 40, 30, 1.3); bigL.position.set(BIG.x, 8, BIG.z + 3); ZONE.add(bigL);
// ---------- Schilder ----------
mk("drei", "3 Sekunden?", "#ffe14a", 4.4, 190); mk("q", "?", "#ffe14a", 2, 400, 2); mk("check", "MYTHOS-CHECK", "#ffe14a", 5, 150); mk("ton", "TON = FUTTER", "#ffe14a", 5, 160);
mk("tage", "nach ein paar Tagen", "#ffffff", 5, 140); mk("wochen", "WOCHEN SPÄTER", "#9ad8ff", 5, 150); mk("immer", "erinnern sich!", "#7aff9a", 5, 160); mk("uhr", "Uhrzeit gelernt", "#ffffff", 5, 150);
mk("reifen", "Trick: Reifen", "#ffffff", 5, 160); mk("tor", "TOOOR!", "#7aff9a", 4, 230); mk("monate", "MONATE statt Sekunden", "#ffe14a", 6, 120); mk("tier", "Tierquälerei", "#ff6a5a", 5, 160);
mk("gift", "ohne Filter: giftig", "#9aff6a", 5, 150); mk("jahre", "über 20 Jahre", "#ffe14a", 4.6, 170); mk("freunde", "Platz + Pflanzen + Freunde", "#7aff9a", 6, 112);
const STAMP = stampSign("DURCHGEFALLEN");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 601, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const BRUDER = tagShadow(makeBlock({ seed: 602, top: "#27ae60", pants: "#2e4a6a", shoe: "#c0392b", skin: "#e8b896", hair: "#6a3e1e", hairStyle: "curls", scale: 0.3 }, ZONE));
