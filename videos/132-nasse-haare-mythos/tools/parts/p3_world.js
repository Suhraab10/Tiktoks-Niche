// =====================================================================
// ZONE (Video 132 „Nasse Haare“): Flur+Wohnzimmer x 0 · Nase/Viren x 200 · Antarktis x 400 · Versuch x 600
// =====================================================================
// ---------- Flur mit Haustür (draußen Schnee) + Wohnzimmer rechts ----------
const HOME = V(0, 0, 0);
{ const wood = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(4); for (let i = 0; i < 8; i++) { c.fillStyle = `hsl(28,${40 + r() * 10}%,${42 + r() * 10}%)`; c.fillRect(0, i * 32, w, 32); c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(0, i * 32, w, 2); } }, [6, 6]);
  const fl = mesh(new THREE.PlaneGeometry(24, 14).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6 }), 3, 0.005, 1); fl.receiveShadow = true; ZONE.add(fl);
  const wl = M("#e8d8c0", { roughness: 0.85 }); plain(4.2, 3.4, 0.2, wl, -3.3, 1.7, -3); plain(4.2, 3.4, 0.2, wl, 3.3, 1.7, -3); plain(2.4, 0.9, 0.2, wl, 0, 2.95, -3); plain(0.2, 3.4, 10, wl, -5.3, 1.7, 2);
  plain(10, 3.4, 0.2, M("#d8e8d0", { roughness: 0.85 }), 10.3, 1.7, -3); plain(0.2, 3.4, 10, M("#d8e8d0"), 15.3, 1.7, 2);
  const fr = M("#f4f2ee", { roughness: 0.5 }); for (const x of [-1.25, 1.25]) plain(0.12, 2.6, 0.3, fr, x, 1.3, -3); plain(2.6, 0.14, 0.3, fr, 0, 2.55, -3);
  const door = new THREE.Group(); door.position.set(-1.2, 0, -3.05); ZONE.add(door); const dd = box(1.2, 2.5, 0.08, M("#7a3a2a", { roughness: 0.5 })); dd.position.set(0.6, 1.25, 0); door.add(dd); door.rotation.y = 1.9;
  const hook = box(1.2, 0.08, 0.1, M("#6a4a2a")); hook.position.set(-3.2, 1.9, -2.85); ZONE.add(hook); for (let i = 0; i < 3; i++) { const j = box(0.4, 0.8, 0.12, M(["#2e6ad8", "#e74c3c", "#39a85a"][i], { roughness: 0.7 })); j.position.set(-3.6 + i * 0.4, 1.5, -2.8); ZONE.add(j); }
  const mat = box(1.4, 0.02, 0.8, M("#8a2a3a")); mat.position.set(0, 0.01, -2.3); ZONE.add(mat);
  // draußen: Schnee
  const sn = mesh(new THREE.PlaneGeometry(60, 30).rotateX(-PI / 2), M("#f4f8ff", { roughness: 0.9 }), 0, 0, -18); sn.receiveShadow = true; ZONE.add(sn);
  for (let i = 0; i < 7; i++) { const x = -12 + i * 4; const hs = box(3, 3 + (i % 3), 3, M(["#c87a5a", "#6a8ab8", "#d8b860"][i % 3])); hs.position.set(x, 1.5 + (i % 3) / 2, -14); ZONE.add(hs); const rf = box(3.3, 0.4, 3.3, M("#f4f8ff")); rf.position.set(x, 3.2 + (i % 3), -14); ZONE.add(rf); }
  // Wohnzimmer: Sofa
  const so = M("#5a6ab8", { roughness: 0.8 }); plain(4.4, 0.45, 1.1, so, 10, 0.25, -1.6); plain(4.4, 0.9, 0.3, so, 10, 0.75, -2.2); for (const x of [7.7, 12.3]) plain(0.3, 0.7, 1.1, so, x, 0.45, -1.6);
  const lamp = cyl(0.3, 0.2, 0.4, M("#ffe8a0", { emissive: "#ffd070", emissiveIntensity: 0.8 }), 16); lamp.position.set(13.6, 1.8, -2.3); ZONE.add(lamp); const tv = box(1.6, 0.9, 0.08, M("#111")); tv.position.set(10, 1.6, 2.8); ZONE.add(tv);
  const win = signMesh("", 1.4, 1.2, "#cfe4ff", "#000", 10, { glow: 0.6 }); win.position.set(13, 1.9, -2.88); ZONE.add(win); }
const SNOW = Array.from({ length: 70 }, () => { const s = glow("#ffffff", 0.08, 0.9); s.material.blending = THREE.NormalBlending; ZONE.add(s); return s; });
const homeL = [new THREE.PointLight("#ffe0b0", 12, 12, 1.4), new THREE.PointLight("#ffe0b0", 10, 12, 1.4)]; homeL[0].position.set(0, 3.0, 1.5); homeL[1].position.set(10, 3.0, 0.5); ZONE.add(...homeL);
// ---------- Viren ----------
function makeVirus(s = 1) { const g = new THREE.Group(); const m = clay("#5ac84a", 0.5); const b = sph(0.22, m, 16); g.add(b); const tip = clay("#ff6aa8", 0.4);
  for (let i = 0; i < 14; i++) { const d = V(Math.sin(i * 2.4) * Math.cos(i * 1.1), Math.cos(i * 2.4), Math.sin(i * 2.4) * Math.sin(i * 1.1)).normalize(); const sp = cyl(0.02, 0.02, 0.12, m, 6); sp.position.copy(d.clone().multiplyScalar(0.26)); sp.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(sp); const k = sph(0.04, tip, 8); k.position.copy(d.clone().multiplyScalar(0.33)); g.add(k); }
  for (const x of [-0.07, 0.07]) { const e = sph(0.045, M("#ffffff"), 10); e.position.set(x, 0.05, 0.19); g.add(e); const p = sph(0.022, M("#111"), 8); p.position.set(x, 0.05, 0.235); g.add(p); }
  const mo = box(0.1, 0.02, 0.02, M("#2a1010")); mo.position.set(0, -0.06, 0.21); g.add(mo); g.scale.setScalar(s); g.visible = false; ZONE.add(g); return g; }
const VIR = Array.from({ length: 14 }, (_, i) => makeVirus(0.9 + (i % 3) * 0.15));
// Abwehrzellen (weiß, mit Gesicht)
const DEF = Array.from({ length: 4 }, () => { const g = new THREE.Group(); const b = sph(0.28, clay("#f4f4f8", 0.5), 16); g.add(b); for (const x of [-0.09, 0.09]) { const e = sph(0.05, M("#111"), 8); e.position.set(x, 0.06, 0.25); g.add(e); } g.visible = false; ZONE.add(g); return g; });
// ---------- Nase (Riesenkopf) ----------
const NOSE = V(200, 0, 0);
{ const fl = mesh(new THREE.CircleGeometry(30, 48).rotateX(-PI / 2), M("#1a2a3a", { roughness: 0.5 }), NOSE.x, 0, NOSE.z); fl.receiveShadow = true; ZONE.add(fl); const r = mulberry32(6); for (let i = 0; i < 50; i++) { const g = glow(["#5ac84a", "#6ad8ff", "#ffffff"][i % 3], 0.2 + r() * 0.4, 0.3); g.position.set(NOSE.x + (r() - 0.5) * 16, r() * 8, NOSE.z - 6 + r() * 4); ZONE.add(g); } }
const noseL = new THREE.PointLight("#d8f0ff", 14, 14, 1.4); noseL.position.set(NOSE.x + 2, 6, NOSE.z + 5); ZONE.add(noseL);
// ---------- Antarktis-Station ----------
const ANT = V(400, 0, 0);
{ const geo = new THREE.PlaneGeometry(200, 200, 60, 60).rotateX(-PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.max(0, Math.hypot(x, z) - 12) * 0.03 * (1 + Math.sin(x * 0.2) * Math.cos(z * 0.15))); } geo.computeVertexNormals();
  const g = mesh(geo, M("#f4f8ff", { roughness: 0.85 }), ANT.x, 0, ANT.z); g.receiveShadow = true; ZONE.add(g);
  for (const [x, z, c] of [[-3, -3, "#e8502a"], [1.5, -3.5, "#e8502a"], [5, -2, "#2e6ad8"]]) { const h = box(3.2, 2.2, 2.4, M(c, { roughness: 0.5 })); h.position.set(ANT.x + x, 1.35, ANT.z + z); h.castShadow = true; ZONE.add(h); for (const s of [-1, 1]) plain(0.2, 0.25, 0.2, M("#555"), ANT.x + x + s * 1.2, 0.12, ANT.z + z); const w = signMesh("", 0.6, 0.4, "#ffe8a0", "#000", 10, { glow: 0.8 }); w.position.set(ANT.x + x, 1.6, ANT.z + z + 1.21); ZONE.add(w); }
  const sg2 = signMesh("ANTARKTIS-STATION", 3, 0.5, "#ffffff", "#e8502a", 120, { border: "#e8502a" }); sg2.position.set(ANT.x - 3, 2.9, ANT.z - 1.79); ZONE.add(sg2);
  const ant = cyl(0.04, 0.04, 4, M("#888", { metalness: 0.6 }), 8); ant.position.set(ANT.x + 6.5, 2, ANT.z - 3); ZONE.add(ant); for (let i = 0; i < 8; i++) { const pg = new THREE.Group(); const b = sph(0.25, clay("#1a1a24"), 12); b.scale.set(0.8, 1.2, 0.8); b.position.y = 0.3; pg.add(b); const f = sph(0.18, clay("#ffffff"), 12); f.scale.set(0.8, 1.1, 0.5); f.position.set(0, 0.28, 0.14); pg.add(f); const bk = mesh(new THREE.ConeGeometry(0.04, 0.12, 6), clay("#ff9a2a")); bk.rotation.x = PI / 2; bk.position.set(0, 0.48, 0.2); pg.add(bk); pg.position.set(ANT.x - 8 + i * 0.6, 0, ANT.z + 3 + Math.sin(i) * 0.6); pg.rotation.y = 0.5; ZONE.add(pg); } }
const PLANE = new THREE.Group(); { const wh = M("#f4f4f6", { roughness: 0.5 }), rd = M("#e8502a"); const f = cyl(0.6, 0.45, 6, wh, 16); f.rotation.z = PI / 2; PLANE.add(f); const w = box(1.4, 0.1, 8, rd); PLANE.add(w); const tl = box(0.8, 1.2, 0.1, rd); tl.position.set(-2.8, 0.8, 0); PLANE.add(tl); const n = sph(0.6, wh, 14); n.scale.set(0.8, 0.75, 0.75); n.position.x = 3; PLANE.add(n); PLANE.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(PLANE); }
const antL = new THREE.PointLight("#ffffff", 0, 14, 1.4); antL.position.set(ANT.x, 5, ANT.z + 6); ZONE.add(antL);
// ---------- Versuch: Füße im Eiswasser ----------
const EXP = V(600, 0, 0);
{ const fl = mesh(new THREE.PlaneGeometry(30, 30).rotateX(-PI / 2), M("#d8dce4", { roughness: 0.6 }), EXP.x, 0, EXP.z); fl.receiveShadow = true; ZONE.add(fl); plain(30, 6, 0.3, M("#b8c8d8"), EXP.x, 3, EXP.z - 3.5);
  for (let i = 0; i < 6; i++) { const x = EXP.x - 3.75 + i * 1.5; plain(0.8, 0.45, 0.7, M("#4a5a7a"), x, 0.225, EXP.z - 1.3); plain(0.8, 0.7, 0.12, M("#4a5a7a"), x, 0.8, EXP.z - 1.62); if (i < 3) { const b = cyl(0.3, 0.26, 0.4, new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.6, roughness: 0.1 }), 20); b.position.set(x, 0.2, EXP.z - 0.65); ZONE.add(b); const ice = box(0.12, 0.08, 0.12, M("#ffffff", { roughness: 0.1 })); ice.position.set(x + 0.1, 0.36, EXP.z - 0.6); ZONE.add(ice); } }
  const s1 = signMesh("❄️ Eiswasser", 2.6, 0.5, "#2e6ad8", "#ffffff", 120); s1.position.set(EXP.x - 2.25, 2.3, EXP.z - 3.3); ZONE.add(s1); const s2 = signMesh("ohne", 2.6, 0.5, "#6a7a8a", "#ffffff", 120); s2.position.set(EXP.x + 2.25, 2.3, EXP.z - 3.3); ZONE.add(s2); }
const expL = new THREE.PointLight("#ffffff", 0, 14, 1.4); expL.position.set(EXP.x, 4, EXP.z + 4); ZONE.add(expL);
const TISS = Array.from({ length: 6 }, () => { const s = sph(0.12, clay("#ffffff", 0.7), 8); s.scale.set(1, 0.7, 0.4); s.visible = false; ZONE.add(s); return s; });
// ---------- Schilder ----------
mk("mama", "Mama sagt …", "#ff8ac8", 4, 150); mk("nicht", "nicht das Wasser!", "#ffe14a", 5, 130); mk("viren", "VIREN 🦠", "#7aff6a", 4.4, 170); mk("kein", "kein Virus = keine Erkältung", "#ffffff", 5.8, 92);
mk("kalt", "eiskalt ❄️ – kaum Schnupfen", "#6ad8ff", 5.8, 96); mk("neu", "neue Leute = neue Viren", "#ff6a6a", 5.6, 100); mk("aber", "ABER …", "#ffe14a", 4, 190);
mk("min20", "20 Minuten", "#6ad8ff", 4.4, 160); mk("drittel", "1 von 3 erkältet", "#ff6a6a", 5, 130); mk("zehntel", "ohne: 1 von 10", "#ffffff", 5, 130);
mk("langsam", "Abwehr: langsamer 🐌", "#ffe14a", 5.4, 110); mk("eng", "eng zusammen = Viren springen", "#ffffff", 5.8, 88);
const STAMP = stampSign("HALB WAHR", "#f2a418");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 731, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#3a2214", hairStyle: "short", scale: 0.4 }, ZONE));
const MAMA = tagShadow(makeBlock({ seed: 732, female: true, top: "#ff7aa8", pants: "#2e4a7a", shoe: "#f4f2ee", skin: "#f0c8a8", hair: "#6a3a1a", hairStyle: "bun", scale: 0.42 }, ZONE));
const TOWEL = mesh(new THREE.TorusGeometry(0.42, 0.13, 10, 24).rotateX(PI / 2), clay("#6ad8ff", 0.8)); TOWEL.position.set(0, 3.05, 0); DU.root.add(TOWEL);
const DRIPS = Array.from({ length: 10 }, () => { const s = sph(0.025, new THREE.MeshStandardMaterial({ color: "#6ab0ff", roughness: 0.1, metalness: 0.2 }), 8); s.scale.y = 1.4; s.visible = false; ZONE.add(s); return s; });
const BIG = tagShadow(makeBlock({ seed: 731, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#3a2214", hairStyle: "short", scale: 1.6 }, ZONE));
{ const n = sph(0.13, clay("#e0a880", 0.5), 14); n.scale.set(1, 0.9, 1.1); n.position.set(0, HC - 0.06, HR + 0.02); BIG.neck.add(n); }
const P = [733, 734, 735, 736, 737, 738].map((s, i) => tagShadow(makeBlock({ seed: s, female: i % 2 === 1, top: ["#e8502a", "#2e6ad8", "#39a85a", "#ffb02a", "#8a5ad8", "#e74c3c"][i], pants: "#2c3446", shoe: "#1c1c20", skin: ["#f0c8a0", "#c89060", "#8a5a3a", "#e8b088", "#f0c8a8", "#d9a582"][i], hair: ["#2a1a10", "#6a3a1a", "#111", "#c8a060", "#3a2214", "#5a3a1a"][i], hairStyle: i % 2 ? "long" : "short", scale: 0.38 }, ZONE)));
