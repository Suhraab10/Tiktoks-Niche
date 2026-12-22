// =====================================================================
// ZONE (Video 126 „Zeh vs. Lego“): Sets je 200 m auseinander
//   Wohnzimmer x 0 · Körper-Innen (Riesenfuß, Nerv, Gehirn) x 200 · Lego-Makro x 400 · Arena (Duell) x 600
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
// Legosteine auf dem Teppich
const LEGOS = [["#d8262b", -1.0, 1.55, 0.4], ["#f1c40f", -1.6, 0.8, 1.2], ["#2e86c1", -0.7, 0.5, 2.1], ["#27ae60", -2.0, 1.4, 0.9], ["#f4f2ee", -1.3, 1.9, 2.6]].map(([c, x, z, r]) => { const l = makeLego(c); l.scale.setScalar(0.065); l.position.set(x, 0.01, z); l.rotation.y = r; ZONE.add(l); return l; });
const LSTEP = V(-1.0, 0, 1.55);   // der Stein, auf den du trittst
const ICE = box(0.3, 0.12, 0.22, M("#9ad8ff", { roughness: 0.2, transparent: true, opacity: 0.85 }), 0.05); ICE.visible = false; ZONE.add(ICE);
// ---------- Körper-Innen (dunkelblau, Riesenfuß, Nervenbahn, Gehirn) ----------
const BODY = V(200, 0, 0);
{ const g = mesh(new THREE.CircleGeometry(40, 64).rotateX(-PI / 2), M("#141a3a", { roughness: 0.9 }), BODY.x, 0, BODY.z); g.receiveShadow = true; ZONE.add(g);
  const r = mulberry32(12); for (let i = 0; i < 60; i++) { const s = glow(["#6a8aff", "#ff6aa8", "#8affe0"][i % 3], 0.3 + r() * 0.8, 0.25 + r() * 0.3); s.position.set(BODY.x + (r() - 0.5) * 40, 1 + r() * 14, BODY.z - 4 - r() * 24); ZONE.add(s); } }
const BFOOT = makeFoot("#e8b896", 0.7); BFOOT.g.scale.setScalar(2.6); BFOOT.g.position.set(BODY.x, 0, BODY.z); ZONE.add(BFOOT.g);
const BLEG = plain(0.6, 3.2, 0.6, M("#7a4a2a", { roughness: 0.45 }), BODY.x + 0.95, 1.6, BODY.z + 3.2);   // Riesen-Tischbein
const littleToe = () => { BFOOT.g.updateMatrixWorld(true); return BFOOT.toes[4].localToWorld(V(0, 0, 0)); };
const GHOST = sph(0.085, new THREE.MeshBasicMaterial({ color: "#6ae0ff", transparent: true, opacity: 0.5, depthWrite: false }), 20); GHOST.scale.set(1, 0.9, 1.25); BFOOT.g.add(GHOST); GHOST.visible = false;
// Nervenbahn vom kleinen Zeh hoch zum Gehirn
const BRN = makeBrain(); BRN.g.scale.setScalar(2.2); BRN.g.position.set(BODY.x - 3, 10.5, BODY.z - 9); ZONE.add(BRN.g);
const NERVE = (() => { const a = littleToe(); return new THREE.CatmullRomCurve3([a.clone().add(V(0, 0.2, 0)), V(BODY.x + 0.6, 1.6, BODY.z - 1.2), V(BODY.x - 0.2, 3.5, BODY.z - 2.6), V(BODY.x - 1.6, 6.5, BODY.z - 5.5), V(BODY.x - 2.7, 9.2, BODY.z - 8.2)]); })();
ZONE.add(mesh(new THREE.TubeGeometry(NERVE, 120, 0.07, 10), new THREE.MeshStandardMaterial({ color: "#f2d070", emissive: "#a07a20", emissiveIntensity: 0.6, roughness: 0.4 })));
const SIG1 = glow("#fff2a0", 1.6, 0), SIG1c = sph(0.16, NEON("#fff6c0", 2.5), 16); const SIG2 = glow("#ff4a3a", 2.4, 0), SIG2c = sph(0.22, NEON("#ff5a4a", 2.0), 16); ZONE.add(SIG1, SIG1c, SIG2, SIG2c);
const bodyL = new THREE.PointLight("#9ab0ff", 30, 30, 1.4); bodyL.position.set(BODY.x + 3, 7, BODY.z + 6); ZONE.add(bodyL);
// Querschnitt-Zeh (Haut durchsichtig, Knochen innen)
const XT = V(BODY.x + 14, 0, BODY.z);
const XSKIN = sph(1.1, new THREE.MeshStandardMaterial({ color: "#f0b898", roughness: 0.35, transparent: true, opacity: 0.32, depthWrite: false }), 40); XSKIN.scale.set(1, 0.85, 1.5); XSKIN.position.set(XT.x, 1.1, XT.z); ZONE.add(XSKIN);
const XBONE = mesh(new THREE.CapsuleGeometry(0.42, 1.2, 8, 20), M("#f4efe2", { roughness: 0.35 })); XBONE.rotation.x = PI / 2; XBONE.position.set(XT.x, 1.1, XT.z - 0.1); ZONE.add(XBONE);
const XNAIL = sph(0.62, M("#f6d8cc", { roughness: 0.15 }), 24); XNAIL.scale.set(1, 0.3, 0.9); XNAIL.position.set(XT.x, 1.95, XT.z + 0.7); ZONE.add(XNAIL);
const XEDGE = plain(3.0, 1.2, 1.2, M("#7a4a2a", { roughness: 0.45 }), XT.x + 3.2, 1.2, XT.z + 1.8);
// ---------- Lego-Makro (Teppich, Riesenstein, Riesenfuß von oben) ----------
const LG = V(400, 0, 0);
{ const carpet = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(8); c.fillStyle = "#3a6a9a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `hsl(210,${35 + r() * 20}%,${30 + r() * 18}%)`; c.fillRect(r() * w, r() * h, 2, 2); } }, [12, 12]);
  ground(LG.x, LG.z, 60, 60, new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 })); }
const BLEGO = makeLego("#d8262b"); BLEGO.scale.setScalar(2.4); BLEGO.position.set(LG.x, 0, LG.z); BLEGO.rotation.y = 0.4; ZONE.add(BLEGO);
for (const [c, x, z, r] of [["#f1c40f", -5, -4, 0.3], ["#2e86c1", 4.5, -6, 1.2], ["#27ae60", -7, 3, 2]]) { const l = makeLego(c); l.scale.setScalar(2.4); l.position.set(LG.x + x, 0, LG.z + z); l.rotation.y = r; ZONE.add(l); }
const LFOOT = makeFoot("#e8b896"); LFOOT.g.scale.setScalar(3.2); ZONE.add(LFOOT.g);
const PLATES = Array.from({ length: 5 }, (_, i) => { const p = cyl(1.0 - i * 0.06, 1.0 - i * 0.06, 0.22, M("#1c1c20", { roughness: 0.35, metalness: 0.4 }), 32); ZONE.add(p); return p; });
const PLTXT = signMesh("430 kg", 2.2, 0.8, "#00000000", "#ffe14a", 220, { transparent: true, stroke: "#111" }); ZONE.add(PLTXT);
const NDOTS = Array.from({ length: 40 }, () => { const g = glow("#ff5a4a", 0.35, 0); ZONE.add(g); return g; });
const SPINE = new THREE.Group(); for (let i = 0; i < 12; i++) { const v = box(0.5, 0.3, 0.4, M("#f4efe2", { roughness: 0.4 }), 0.08); v.position.y = i * 0.42; SPINE.add(v); } SPINE.position.set(LG.x - 6, 1.0, LG.z - 3); ZONE.add(SPINE);
const RFX = new THREE.CatmullRomCurve3([V(LG.x, 1.2, LG.z), V(LG.x - 3, 1.4, LG.z - 1.5), V(LG.x - 5.6, 2.0, LG.z - 2.8)]);
const RFXT = mesh(new THREE.TubeGeometry(RFX, 40, 0.08, 8), NEON("#ffe14a", 2.4)); ZONE.add(RFXT);
const lgL = new THREE.PointLight("#fff0d8", 40, 30, 1.4); lgL.position.set(LG.x + 4, 9, LG.z + 6); ZONE.add(lgL);
// ---------- Arena (Duell) ----------
const AR = V(600, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(30, 64).rotateX(-PI / 2), M("#16121e", { roughness: 0.5, metalness: 0.2 }), AR.x, 0, AR.z); fl.receiveShadow = true; ZONE.add(fl);
  for (const s of [-1, 1]) { const p = cyl(1.4, 1.6, 0.8, M(s < 0 ? "#2e6ad8" : "#d8262b", { roughness: 0.4 }), 40); p.position.set(AR.x + s * 2.4, 0.4, AR.z); p.castShadow = p.receiveShadow = true; ZONE.add(p);
    const rr = mesh(new THREE.TorusGeometry(1.5, 0.05, 8, 48), NEON(s < 0 ? "#6ab0ff" : "#ff6a6a", 2.4)); rr.rotation.x = PI / 2; rr.position.set(AR.x + s * 2.4, 0.82, AR.z); ZONE.add(rr); }
  const vs = signMesh("VS", 2, 1.2, "#00000000", "#ffe14a", 400, { transparent: true, stroke: "#2a1a00" }); vs.position.set(AR.x, 2.6, AR.z - 1); ZONE.add(vs);
  const r = mulberry32(21); for (let i = 0; i < 70; i++) { const a = PI * 0.15 + r() * PI * 0.7, R = 11 + r() * 5; const h = mesh(new THREE.CapsuleGeometry(0.28, 0.5, 4, 8), M(["#2a2a3a", "#3a2a3a", "#2a3a4a"][i % 3])); h.position.set(AR.x + Math.cos(a + PI) * R, 0.6 + (R - 11) * 0.35, AR.z - Math.sin(a) * R); ZONE.add(h); } }
const ATOE = makeFoot("#e8b896", 0.3); ATOE.g.scale.setScalar(1.3); ATOE.g.position.set(AR.x - 2.4, 0.8, AR.z); ATOE.g.rotation.y = 0.5; ZONE.add(ATOE.g);
const BANDAGE = cyl(0.12, 0.12, 0.1, M("#f4f2ee", { roughness: 0.9 }), 16); BANDAGE.rotation.x = PI / 2; ATOE.toes[4].add(BANDAGE); BANDAGE.visible = false;
const ALEGO = makeLego("#d8262b"); ALEGO.scale.setScalar(1.5); ALEGO.position.set(AR.x + 2.4, 0.8, AR.z); ALEGO.rotation.y = -0.5; ZONE.add(ALEGO);
const BARS = [-1, 1].map((s) => { const bg = box(0.5, 3, 0.2, M("#222230"), 0.05); bg.position.set(AR.x + s * 4.4, 2.2, AR.z - 0.5); ZONE.add(bg); const f = box(0.38, 1, 0.24, NEON(s < 0 ? "#ff6a3a" : "#ff3a5a", 1.8), 0.04); f.geometry.translate(0, 0.5, 0); f.position.set(AR.x + s * 4.4, 0.8, AR.z - 0.42); ZONE.add(f); return f; });
const CROWN = (() => { const g = new THREE.Group(); const m = M("#f2c418", { metalness: 0.8, roughness: 0.25 }); const b = cyl(0.42, 0.42, 0.25, m, 32); g.add(b); for (let i = 0; i < 6; i++) { const c = mesh(new THREE.ConeGeometry(0.1, 0.32, 10), m); const a = i * PI / 3; c.position.set(Math.cos(a) * 0.38, 0.27, Math.sin(a) * 0.38); g.add(c); const j = sph(0.05, NEON("#ff3a5a", 1.5), 8); j.position.set(Math.cos(a) * 0.42, 0.02, Math.sin(a) * 0.42); g.add(j); } ZONE.add(g); return g; })();
const spots = [-1, 1].map((s) => { const l = new THREE.SpotLight("#ffffff", 60, 30, 0.45, 0.5, 1.2); l.position.set(AR.x + s * 3, 10, AR.z + 4); l.target.position.set(AR.x + s * 2.4, 0.8, AR.z); l.castShadow = false; ZONE.add(l, l.target); return l; });
// ---------- Schilder ----------
mk("q", "?", "#ffe14a", 2, 400, 2); mk("eins", "1. GEHIRN-KARTE", "#9ad8ff", 5.4, 140); mk("zwei", "2. ÜBERRASCHUNG", "#ffe14a", 5.4, 140); mk("drei", "3. KEIN POLSTER", "#ff9a6a", 5.4, 140);
mk("bumm", "BUMM!", "#ff4a4a", 4, 240); mk("stich", "STICH!", "#fff2a0", 4, 230); mk("poch", "POCH … POCH …", "#ff5a4a", 5, 160); mk("kilo", "430 kg", "#ffe14a", 4, 230);
mk("reflex", "REFLEX!", "#ffe14a", 4, 220); mk("bricht", "kann BRECHEN", "#ff4a4a", 5, 160); mk("kurz", "kurz, aber heftig", "#ffffff", 5, 140); mk("sieger", "SIEGER: ZEH", "#ffe14a", 5, 160);
mk("ok", "danach okay", "#7aff9a", 4.4, 160); mk("min", "Minuten Pochen", "#ff6a5a", 5, 150);
const SKNOCHEN = signMesh("Knochen", 2, 0.6, "#00000000", "#ffffff", 150, { transparent: true, stroke: "#111" }); ZONE.add(SKNOCHEN); SKNOCHEN.visible = false;
const SHAUT = signMesh("Haut", 1.6, 0.6, "#00000000", "#ffd0b0", 150, { transparent: true, stroke: "#111" }); ZONE.add(SHAUT); SHAUT.visible = false;
const SZEH = signMesh("ZEH", 2, 0.8, "#00000000", "#6ab0ff", 240, { transparent: true, stroke: "#0a1430" }); SZEH.position.set(AR.x - 2.4, 0.4, AR.z + 1.75); ZONE.add(SZEH);
const SLEGO = signMesh("LEGO", 2, 0.8, "#00000000", "#ff6a6a", 240, { transparent: true, stroke: "#300a0a" }); SLEGO.position.set(AR.x + 2.4, 0.4, AR.z + 1.75); ZONE.add(SLEGO);
const STAMP = stampSign("SIEGER!", "#f2c418");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 401, top: "#e74c3c", pants: "#2c3446", shoe: "#e0b090", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
