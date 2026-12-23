// =====================================================================
// ZONE (Video 134 „Fortnite-Rang“): Stadt x 0 (Rang-Viertel entlang der Straße) · Schule x -40 · Spielinsel x 400
// =====================================================================
// ---------- Rang-Abzeichen (aus der Rang-Übersicht des Creators ausgeschnitten) ----------
const RANKS = ["bronze", "silber", "gold", "platin", "diamant", "elite", "champion", "unreal"];
const RIMG = await Promise.all(RANKS.map((n) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL(`./ranks/${n}.png`, import.meta.url).href; })));
const rTex = (img, grey) => canvasTex(256, 256, (c, w, h) => { if (!img) return; if (grey) c.filter = "grayscale(1) brightness(0.8)"; const s = Math.min(w / img.width, h / img.height); c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s); });
const RTEX = RIMG.map((i) => rTex(i, false)), RGREY = RIMG.map((i) => rTex(i, true));
const badge = (r, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: RTEX[r], transparent: true, depthWrite: false })); s.scale.setScalar(size); s.userData.r = r; ZONE.add(s); return s; };
const BADGES = [];   // alle Abzeichen der Stadt (werden beim Rang-Reset grau)
// großes Abzeichen für Rang-Aufstiege (Kamera-Schild)
const BIGB = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: RTEX[0], transparent: true, depthTest: false, toneMapped: false })); BIGB.renderOrder = 11; BIGB.visible = false; ZONE.add(BIGB);

// ---------- Stadt ----------
const CITY = V(0, 0, 0);
const LOTX = (i) => -4 + i * 10;            // Grundstück i (0 = Bronze … 7 = Unreal)
{ const g = mesh(new THREE.PlaneGeometry(260, 120).rotateX(-PI / 2), M("#6aa84f", { roughness: 0.95 }), 20, -0.01, -10); g.receiveShadow = true; ZONE.add(g);
  const road = mesh(new THREE.PlaneGeometry(260, 6).rotateX(-PI / 2), M("#3a3d44", { roughness: 0.85 }), 20, 0.01, 4.2); road.receiveShadow = true; ZONE.add(road);
  for (let i = 0; i < 40; i++) plain(2.2, 0.02, 0.25, M("#f4f2ee"), -60 + i * 6.5, 0.02, 4.2);
  const walk = mesh(new THREE.PlaneGeometry(260, 2.4).rotateX(-PI / 2), M("#c8c0b0", { roughness: 0.9 }), 20, 0.015, 0.4); walk.receiveShadow = true; ZONE.add(walk);
  // Hügel + Skyline hinten
  for (let i = 0; i < 9; i++) { const h = sph(18 + (i % 3) * 6, M("#5a9a48", { roughness: 1 }), 16); h.scale.y = 0.35; h.position.set(-60 + i * 22, -2, -60 - (i % 2) * 12); ZONE.add(h); } }
// Wellblech-Textur
const tinTex = canvasTex(256, 256, (c, w, h) => { for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 16, 0); g.addColorStop(0, "#7a6a5a"); g.addColorStop(0.5, "#b8a890"); g.addColorStop(1, "#6a5a4a"); c.fillStyle = g; c.fillRect(x, 0, 16, h); }
  const r = mulberry32(4); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${140 + r() * 60},${70 + r() * 30},30,${0.25 + r() * 0.3})`; c.beginPath(); c.arc(r() * w, r() * h, 4 + r() * 18, 0, 7); c.fill(); } });
const TIN = new THREE.MeshStandardMaterial({ map: tinTex, roughness: 0.6, metalness: 0.4 });
const winM = new THREE.MeshStandardMaterial({ color: "#9ad0ff", roughness: 0.1, metalness: 0.5, emissive: "#2a5a8a", emissiveIntensity: 0.3 });
function windowRow(g, w, y, z, n, s = 0.9) { for (let i = 0; i < n; i++) plain(s, s * 1.1, 0.06, winM, -w / 2 + (i + 0.5) * w / n, y, z, g); }
// Gebäude je Rang (Ursprung = Mitte der Vorderkante, Front zeigt nach +z)
const BUILD = {
  0: (g) => { plain(3.2, 2.2, 2.8, TIN, 0, 1.1, -1.4, g); const rf = plain(3.6, 0.08, 3.3, TIN, 0, 2.35, -1.4, g); rf.rotation.x = 0.12; plain(0.9, 1.6, 0.06, M("#4a3a2a"), -0.6, 0.8, 0.02, g); plain(0.7, 0.5, 0.06, M("#2a2a30"), 0.8, 1.4, 0.02, g); return 2.5; },
  1: (g) => { plain(3.4, 2.6, 3.2, M("#a8adb8"), 0, 1.3, -1.6, g); plain(3.7, 0.25, 3.5, M("#6a6e78"), 0, 2.7, -1.6, g); plain(0.9, 1.8, 0.06, M("#5a4030"), -0.8, 0.9, 0.02, g); windowRow(g, 1.4, 1.5, 0.03, 1, 1.0); return 3; },
  2: (g) => { plain(5, 6, 4, M("#f2c94c"), 0, 3, -2, g); for (const y of [2.2, 4.4]) { plain(4.2, 0.12, 0.9, M("#ffffff"), 0, y - 0.7, 0.45, g); windowRow(g, 4, y, 0.03, 3); } plain(1, 1.8, 0.06, M("#6a4a2a"), 0, 0.9, 0.02, g); return 6.3; },
  3: (g) => { plain(5, 4.6, 4, M("#7fd8c8"), 0, 2.3, -2, g); const rf = box(5.4, 1.6, 4.4, M("#3a6a8a")); rf.position.set(0, 5.4, -2); rf.scale.set(1, 1, 1); g.add(rf); windowRow(g, 4, 1.6, 0.03, 3); windowRow(g, 4, 3.5, 0.03, 3);
    const sc = new THREE.Group(); plain(0.12, 1.1, 0.12, M("#222"), 0, 0.6, 0, sc); plain(0.9, 0.08, 0.2, M("#222"), 0.3, 0.1, 0, sc); for (const x of [-0.1, 0.7]) { const w = cyl(0.12, 0.12, 0.06, M("#111"), 12); w.rotation.x = PI / 2; w.position.set(x, 0.12, 0); sc.add(w); } sc.position.set(2.6, 0, 1.2); g.add(sc); g.userData.scooter = sc; return 6.4; },
  4: (g) => { ["#e8a0a0", "#a0c8e8", "#e8e0a0"].forEach((c, i) => { plain(2.6, 5, 4, M(c), -2.7 + i * 2.7, 2.5, -2, g); const r = box(2.7, 0.2, 4.3, M("#8a3a2a")); r.position.set(-2.7 + i * 2.7, 5.1, -2); g.add(r); windowRow(g, 2, 1.6, 0.03, 2, 0.8); plain(0.8, 1.6, 0.06, M("#5a3a2a"), -2.7 + i * 2.7, 0.8, 0.03, g); });
    for (let i = 0; i < 9; i++) { const h = sph(0.4, M("#3a8a3a"), 10); h.position.set(-3.8 + i * 0.95, 0.35, 1.0); g.add(h); } return 5.4; },
  5: (g) => { plain(8, 3.6, 5, M("#f6f4ef"), 0, 1.8, -2.5, g); plain(5, 3, 4, M("#f6f4ef"), 1.2, 5.1, -2.8, g); plain(8.4, 0.2, 5.4, M("#3a3a40"), 0, 3.7, -2.5, g); windowRow(g, 7, 1.8, 0.03, 4, 1.3); windowRow(g, 4.4, 5.1, -0.77, 3, 1.1);
    const pool = mesh(new THREE.PlaneGeometry(5, 2.2).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: "#3ab8f0", roughness: 0.05, metalness: 0.2, emissive: "#0a4a7a", emissiveIntensity: 0.4 }), 0, 0.06, 1.6); g.add(pool); plain(5.4, 0.1, 2.6, M("#e8e0d0"), 0, 0.03, 1.6, g); return 6.8; },
  6: (g) => { plain(9, 4, 5.5, M("#2a2a32"), 0, 2, -2.7, g); plain(6, 3.4, 4.5, M("#f4f2ee"), -1, 5.7, -3, g); windowRow(g, 8, 2, 0.03, 4, 1.5); windowRow(g, 5, 5.7, -0.72, 3, 1.3);
    const pool = mesh(new THREE.PlaneGeometry(4.2, 2).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: "#3ab8f0", roughness: 0.05, emissive: "#0a4a7a", emissiveIntensity: 0.4 }), -2.2, 0.06, 1.6); g.add(pool);
    const car = new THREE.Group(); const red = M("#e3262b", { metalness: 0.5, roughness: 0.25 }); const b = box(2.6, 0.5, 1.2, red, 0.15); b.position.y = 0.45; car.add(b); const cab = box(1.3, 0.4, 1.0, M("#222", { metalness: 0.4 }), 0.12); cab.position.set(-0.1, 0.85, 0); car.add(cab);
    for (const [x, z] of [[-0.85, 0.6], [0.85, 0.6], [-0.85, -0.6], [0.85, -0.6]]) { const w = cyl(0.26, 0.26, 0.2, M("#111"), 14); w.rotation.x = PI / 2; w.position.set(x, 0.26, z); car.add(w); } car.position.set(2.6, 0, 1.6); g.add(car); return 7.6; },
  7: (g) => { const tw = box(7, 24, 7, new THREE.MeshStandardMaterial({ color: "#7ab0e0", roughness: 0.08, metalness: 0.7, emissive: "#1a3a6a", emissiveIntensity: 0.3 })); tw.position.set(0, 12, -3.5); tw.castShadow = true; g.add(tw);
    for (let y = 2; y < 24; y += 2) plain(7.1, 0.12, 7.1, M("#e8e8ec", { metalness: 0.6 }), 0, y, -3.5, g);
    const ph = box(5.2, 3, 5.2, new THREE.MeshStandardMaterial({ color: "#ffd86a", roughness: 0.1, metalness: 0.6, emissive: "#a87a10", emissiveIntensity: 0.6 })); ph.position.set(0, 25.5, -3.5); g.add(ph);
    plain(2.2, 2.6, 0.06, M("#1a1a20", { metalness: 0.6 }), 0, 1.3, 0.03, g); plain(2.6, 0.3, 0.3, M("#f2c418", { metalness: 0.8, roughness: 0.25 }), 0, 2.75, 0.1, g);
    const carpet = mesh(new THREE.PlaneGeometry(1.6, 4.2).rotateX(-PI / 2), M("#c8102e", { roughness: 0.8 }), 0, 0.03, 2.1); carpet.receiveShadow = true; g.add(carpet);
    for (const x of [-1.1, 1.1]) for (const z of [0.6, 3.6]) { const p = cyl(0.05, 0.05, 0.9, M("#f2c418", { metalness: 0.8 }), 8); p.position.set(x, 0.45, z); g.add(p); }
    return 27.5; } };
// Privatjet neben dem Turm
const JET = new THREE.Group(); { const wh = M("#f4f4f8", { roughness: 0.3, metalness: 0.3 }); const f = cyl(0.9, 0.7, 9, wh, 18); f.rotation.z = PI / 2; f.position.y = 1.6; JET.add(f); const n = sph(0.9, wh, 16); n.scale.set(1.6, 1, 1); n.position.set(4.5, 1.6, 0); JET.add(n);
  const wg = box(2.6, 0.12, 9, wh); wg.position.set(-0.4, 1.3, 0); JET.add(wg); const tl = box(1.8, 2, 0.12, M("#f2c418", { metalness: 0.7 })); tl.position.set(-4.0, 2.8, 0); JET.add(tl); for (let i = 0; i < 5; i++) plain(0.35, 0.3, 0.05, winM, 2.6 - i * 0.9, 1.9, 0.86, JET);
  JET.position.set(LOTX(7) + 9, 0, -6); JET.rotation.y = -0.4; JET.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(JET); }
// Grundstücke 1–7 (0 = deine Hütte, eigene Varianten)
const LOTH = []; for (let i = 1; i < 8; i++) { const g = new THREE.Group(); g.position.set(LOTX(i), 0, -2); ZONE.add(g); LOTH[i] = BUILD[i](g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); if (i === 3) var SCOOTER = g.userData.scooter;
  const pole = cyl(0.06, 0.06, 1.8, M("#d0d4da", { metalness: 0.6 }), 8); pole.position.set(LOTX(i) + (i === 7 ? 4.6 : 3.4), 0.9, -0.2); ZONE.add(pole); const b = badge(i, 1.7); b.position.set(LOTX(i) + (i === 7 ? 4.6 : 3.4), 2.6, -0.2); BADGES.push(b); }
// Bronze-Nachbarhütten (Slum)
for (const [x, z, ry] of [[-13, -3.5, 0.2], [-20, -2.2, -0.15], [-27, -3.2, 0.1]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; BUILD[0](g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); ZONE.add(g); }
const BUCKET = new THREE.Group(); { const b = cyl(0.25, 0.2, 0.35, M("#8a8a90", { metalness: 0.6 }), 14); BUCKET.add(b); const r = cyl(0.008, 0.008, 1.0, M("#444"), 4); r.position.y = 0.6; BUCKET.add(r); BUCKET.position.set(-13 + 2.0, 2.4, -1.2); ZONE.add(BUCKET); }
const DROPS = Array.from({ length: 16 }, () => { const d = sph(0.035, new THREE.MeshStandardMaterial({ color: "#9ad8ff", roughness: 0.05, transparent: true, opacity: 0.8 }), 6); d.visible = false; ZONE.add(d); return d; });
const bp = cyl(0.06, 0.06, 1.8, M("#d0d4da", { metalness: 0.6 }), 8); bp.position.set(-13 + 3.2, 0.9, -0.6); ZONE.add(bp); { const b = badge(0, 1.7); b.position.set(-13 + 3.2, 2.6, -0.6); BADGES.push(b); }
// Deine Hütte: Varianten Bronze → Dach → Reihenhaus → Villa → Penthouse
const HOMEX = LOTX(0); const HOMES = [0, 1, 4, 6, 7].map((r, i) => { const g = new THREE.Group(); g.position.set(HOMEX, 0, -2); BUILD[r](g); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.visible = i === 0; ZONE.add(g); return g; });
HOMES[1].children.forEach((o) => { if (o.material === TIN) o.material = M("#b88a5a", { roughness: 0.7 }); }); { const rf = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.4, 4), M("#a83a2a")); rf.rotation.y = PI / 4; rf.position.set(0, 3.5, -1.6); HOMES[1].add(rf); }
// Schule mit Plakat
const SCHOOL = V(-40, 0, 0);
{ const g = new THREE.Group(); g.position.set(SCHOOL.x, 0, -3); ZONE.add(g); plain(16, 7, 6, M("#e8d8b8"), 0, 3.5, -3, g); plain(16.6, 0.4, 6.6, M("#8a4a3a"), 0, 7.2, -3, g); windowRow(g, 14, 2, 0.03, 6, 1.2); windowRow(g, 14, 5, 0.03, 6, 1.2);
  const s = signMesh("SCHULE", 4, 0.9, "#2e6ad8", "#ffffff", 150); s.position.set(0, 6.4, 0.06); g.add(s); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); }
const POSTER = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(440, 600, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a1a8a"); g.addColorStop(1, "#8a3ad8"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.textAlign = "center"; c.fillStyle = "#ffe14a"; c.font = "62px 'Lilita One'"; c.fillText("FORTNITE", w / 2, 92); c.fillText("SCHULTURNIER", w / 2, 160); c.font = "110px 'Emoji'"; c.fillText("🏆", w / 2, 290);
  if (RIMG[7]) c.drawImage(RIMG[7], w / 2 - 80, 320, 160, 160); c.fillStyle = "#ffffff"; c.font = "44px 'Lilita One'"; c.fillText("Gewinner: 1 Tag", w / 2, 530); c.fillStyle = "#c8a8ff"; c.fillText("UNREAL", w / 2, 580); }) }));
POSTER.position.set(SCHOOL.x - 3, 1.9, -2.86); ZONE.add(POSTER);

// ---------- Spielinsel (Turnier) ----------
const GAME = V(400, 0, 0);
{ const g = mesh(new THREE.PlaneGeometry(200, 200, 60, 60).rotateX(-PI / 2), M("#7ac84a", { roughness: 0.9 }), GAME.x, 0, GAME.z); const p = g.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, d > 22 ? Math.sin(x * 0.08) * Math.cos(z * 0.07) * 3 * clamp((d - 22) / 20) : 0); } g.geometry.computeVertexNormals(); g.receiveShadow = true; ZONE.add(g);
  const r = mulberry32(12); for (let i = 0; i < 26; i++) { const a = r() * 2 * PI, d = 16 + r() * 30, x = GAME.x + Math.cos(a) * d, z = GAME.z + Math.sin(a) * d - 6; const t = cyl(0.25, 0.35, 2, M("#6a4a2a"), 8); t.position.set(x, 1, z); ZONE.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.6, 10), M("#2f8a3a")); c.position.set(x, 3.6, z); c.castShadow = true; ZONE.add(c); }
  for (let i = 0; i < 10; i++) { const s = sph(0.6 + r() * 0.8, M("#9a9aa2", { flatShading: true }), 6); s.position.set(GAME.x - 14 + r() * 28, 0.2, GAME.z - 18 + r() * 8); ZONE.add(s); } }
// Sturm: lila Wand, die sich zusammenzieht
const STORM = mesh(new THREE.CylinderGeometry(1, 1, 80, 64, 1, true), new THREE.MeshBasicMaterial({ color: "#9a3aff", transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, fog: false }), GAME.x, 20, GAME.z); ZONE.add(STORM);
// Bauteile (Holz)
const plankTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c8924a"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 42) { c.fillStyle = "#8a5a2a"; c.fillRect(0, y, w, 5); } c.strokeStyle = "#6a4020"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); });
const WOOD = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.75 });
const piece = (w, h, d) => { const m = box(w, h, d, WOOD); m.castShadow = m.receiveShadow = true; m.visible = false; ZONE.add(m); return m; };
// DU-Bauten: [0] Wand, [1–2] Fensterwand (Rahmen links/rechts), [3..6] Treppen-Rampen, [7..8] Doppelrampe
const DUW = [piece(2.4, 2.4, 0.15), piece(0.7, 2.4, 0.15), piece(0.7, 2.4, 0.15), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4), piece(2.4, 0.15, 3.4)];
const DUW2 = [piece(1.0, 0.5, 0.15), piece(1.0, 0.5, 0.15)];   // Fenster: oben/unten
const ENW = Array.from({ length: 8 }, () => piece(2.4, 2.4, 0.15));   // Gegner baut einen Turm
const TRACER = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: "#fff2a0", toneMapped: false }), 0, 0, 0); TRACER.visible = false; ZONE.add(TRACER);
const MUZZ = glow("#ffd060", 1.4, 1); MUZZ.visible = false; ZONE.add(MUZZ);
const gun = () => { const g = new THREE.Group(); plain(0.16, 0.2, 1.0, M("#3a3a42", { metalness: 0.6 }), 0, 0, 0.3, g); plain(0.14, 0.32, 0.22, M("#8a5a2a"), 0, -0.18, -0.12, g); return g; };
const GUN = gun(), EGUN = gun();
// Konfetti beim Sieg
const CONF = Array.from({ length: 60 }, (_, i) => { const m = plain(0.12, 0.02, 0.18, M(["#ffe14a", "#ff4a8a", "#4ad8ff", "#7aff6a", "#c88aff"][i % 5], { emissive: "#222" }), 0, 0, 0); m.castShadow = false; m.visible = false; return m; });
// ---------- Schilder ----------
mk("eimer", "Dusche = Eimer 🪣", "#ffffff", 5, 130); mk("zimmer", "1 Zimmer", "#d8dce4", 4, 150); mk("balkon", "Wohnung mit Balkon", "#ffe14a", 5, 120); mk("scooter", "E-Scooter 🛴", "#7fffe0", 4.4, 140);
mk("reihe", "Reihenhaus + Garten", "#a8d8ff", 5.2, 120); mk("pool", "Pool + Sportwagen 🏎️", "#ffffff", 5.4, 115); mk("unreal", "UNREAL 👑", "#d8b8ff", 4.4, 170); mk("rez", "RezonAy 👑", "#ffe14a", 4.6, 160);
mk("r1", "RUNDE 1", "#ffffff", 4, 180); mk("r2", "RUNDE 2", "#ffffff", 4, 180); mk("halb", "HALBFINALE", "#ffe14a", 4.6, 160); mk("fin", "FINALE", "#ff6a6a", 4, 190); mk("sieg", "SIEG! 🏆", "#ffe14a", 4.4, 190);
mk("sturm", "Sturm! 🌀", "#d8a8ff", 4, 160); mk("grau", "Rang-Reset", "#c8c8c8", 4.4, 160);
card("phone", "📱 Neue Saison!\nRang-Reset", "#16162a", "#ffffff", 4, 2.2, 120, "#7a5cff");
inst.flush();
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 731, top: "#ff8a1a", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e8b890", hair: "#2a1a10", hairStyle: "short", scale: 0.4 }, ZONE));
const DUB = badge(0, 0.8); BADGES.push(DUB);
const REZ = tagShadow(makeBlock({ seed: 732, top: "#16161c", pants: "#16161c", shoe: "#f4f2ee", skin: "#e8b890", hair: "#3a2414", hairStyle: "short", headphones: true, chain: "#f2c418", glasses: true, scale: 0.42 }, ZONE));
const ENEMY = tagShadow(makeBlock({ seed: 733, top: "#7a3ad8", pants: "#2a1a4a", shoe: "#111", skin: "#c89070", hair: "#111", hairStyle: "mohawk", scale: 0.4 }, ZONE));
const ENB = badge(7, 0.8); BADGES.push(ENB);
DU.arms[1].add(GUN); GUN.position.set(0, -1.0, 0.2); ENEMY.arms[1].add(EGUN); EGUN.position.set(0, -1.0, 0.2);
// Bewohner der Viertel (je eins mit Abzeichen über dem Kopf)
const RES = [1, 2, 3, 4, 5, 6].map((i) => { const c = tagShadow(makeBlock({ ...randomLook(740 + i), scale: 0.4 }, ZONE)); const b = badge(i, 0.6); BADGES.push(b); return { c, b, i }; });
const SLUM = [0, 1].map((i) => { const c = tagShadow(makeBlock({ ...randomLook(760 + i), scale: 0.4 }, ZONE)); const b = badge(0, 0.6); BADGES.push(b); return { c, b }; });
const FANS = Array.from({ length: 7 }, (_, i) => tagShadow(makeBlock({ ...randomLook(770 + i), scale: 0.38 + (i % 3) * 0.01 }, ZONE)));
