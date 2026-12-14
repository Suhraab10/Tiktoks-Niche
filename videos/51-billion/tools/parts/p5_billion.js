// =====================================================================
// Video 51 „1 Billion an einem Tag“ – Stickman-3D-Figuren, Autohaus, Hypercars, Jets, Yachten, Vereine, Apple
// =====================================================================
NOMEN.visible = false; BOARDM.visible = false; VBAN.visible = false; ITIE.visible = false;
// ---------- Stickman: Körper als schwarze Striche, weißer Kugelkopf mit schwarzem Rand ----------
const INK = M("#141418", { roughness: 0.6 }), HEADM = M("#ffffff", { roughness: 0.45 }), RIM = new THREE.MeshBasicMaterial({ color: "#141418", side: THREE.BackSide });
const SR = 0.085;   // Strichstärke
function stickify(c, acc) {
  c.root.traverse((o) => { if (o.isMesh && !c.HG.children.includes(o)) { let p = o.parent, inHead = false; while (p) { if (p === c.neck) inHead = true; p = p.parent; } if (!inHead) o.visible = false; } });
  c.HG.children.forEach((o) => (o.visible = false));
  c.neck.children.forEach((o) => { if (o.isMesh && o !== c.head) o.visible = false; });   // Ohren
  c.head.material = HEADM; const rim = new THREE.Mesh(c.head.geometry, RIM); rim.position.copy(c.head.position); rim.scale.setScalar(1.07); c.neck.add(rim);
  c.mouth.parent.children.forEach((o) => { if (o.material && o.material.color && o.material.color.getHexString() === new THREE.Color(c.o.skin || "#f2c9a0").getHexString()) o.material = HEADM; });
  c.brows.forEach((b) => (b.material = INK));
  c.root.add(mm(cap(SR, 1.0), INK, 0, 1.58, 0));                              // Rumpf
  c.legs.forEach((l, i) => { l.position.x = i ? 0.06 : -0.06; l.add(mm(cap(SR, 0.86), INK, 0, -0.5, 0)); });
  c.arms.forEach((a, i) => { a.position.set(i ? 0.06 : -0.06, 1.98, 0); a.add(mm(cap(SR, 0.86), INK, 0, -0.5, 0)); a.add(mm(ell(0.12, 0.12, 0.12, 12), INK, 0, -1.0, 0)); });
  if (acc) { const s = box(0.5, 0.06, 0.5, M(acc, { roughness: 0.5 }), 0.02); s.position.set(0, 0.62, 0); c.HG.add(s); s.visible = true; c.acc = s; }   // Erkennungsfarbe (Kappe)
  c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); c.stick = true; return c;
}
stickify(ICH, "#ffd23a");   // ich: gelbe Kappe
const CROWD = Array.from({ length: 24 }, (_, i) => stickify(mk(randomLook(950 + i, { scale: 0.5 + (i % 4) * 0.02 }))));
// ---------- Requisiten ----------
const textTex2 = (w, h, bg, lines, fg = "#ffffff", font = 90) => canvasTex(w, h, (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 ${font}px 'Lilita One'`; lines.forEach((s, i) => c.fillText(s, W2 / 2, H2 * (i + 0.5) / lines.length + 4)); });
function car(col, gold = false) { const g = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ color: col, metalness: gold ? 0.9 : 0.5, roughness: gold ? 0.2 : 0.3 });
  const b = box(2.1, 0.5, 1.0, pm, 0.18); b.position.y = 0.45; g.add(b); const cb = box(1.0, 0.38, 0.86, pm, 0.16); cb.position.set(-0.15, 0.82, 0); g.add(cb);
  const gl = box(0.96, 0.3, 0.88, M("#1a2a3a", { roughness: 0.1, metalness: 0.4 }), 0.12); gl.position.set(-0.15, 0.83, 0); gl.scale.set(1.02, 0.85, 1.01); g.add(gl);
  for (const x of [-0.65, 0.65]) for (const z of [-0.5, 0.5]) { const w = cyl(0.22, 0.22, 0.16, M("#111", { roughness: 0.7 }), 18); w.rotation.x = Math.PI / 2; w.position.set(x, 0.22, z); g.add(w); }
  for (const z of [-0.33, 0.33]) { const l = box(0.04, 0.08, 0.18, NEON("#fff6d0", 1.5)); l.position.set(1.06, 0.5, z); g.add(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); return g; }
function stamp(text, col = "#e2232b") { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshBasicMaterial({ map: textTex2(512, 176, "rgba(0,0,0,0)", [text], col, 120), transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6; TOWN.add(m); m.visible = false; return m; }
// Autohaus (hinter der Stadt, x 60 / z -80)
const AUT = V(60, 0, -80); ground(46, 34, AUT.x, AUT.z, null, concTex);
{ const b = building(AUT.x - 14, AUT.x + 14, AUT.z - 22, AUT.z - 16, 7, "#f4f2ee", { skipGround: true, roof: "#2e86c1" }); const s = signMesh("AUTOHAUS PREMIUM", 12, 1.6, "#1f2a44", "#ffffff", 100, { border: "#ffd23a" }); s.position.set(AUT.x, 5.4, AUT.z - 15.9); TOWN.add(s);
  for (let i = 0; i < 6; i++) { const f = cyl(0.05, 0.05, 6, M("#ddd"), 6); f.position.set(AUT.x - 20 + i * 8, 3, AUT.z + 14); TOWN.add(f); const fl = box(1.4, 0.8, 0.02, M(["#e2232b", "#ffd23a", "#2e86c1"][i % 3])); fl.position.set(AUT.x - 19.3 + i * 8, 5.5, AUT.z + 14); TOWN.add(fl); } }
const LOT = []; { const C = ["#e2232b", "#ffd23a", "#2e86c1", "#111114", "#f4f2ee", "#39c06a", "#ff8a1e", "#7a3cff"]; for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { const c = car(C[(r * 3 + k) % 8]); c.position.set(AUT.x - 17.5 + k * 5, 0, AUT.z - 10 + r * 6); c.rotation.y = Math.PI / 2; LOT.push(c); } }
const SOLD = stamp("VERKAUFT!");
// Hypercar-Showroom (Halle x 700)
const SHOW = room(700, 22, 22, 7, new THREE.MeshStandardMaterial({ color: "#f4f4f6", roughness: 0.15, metalness: 0.1 }), M("#1a1c22", { roughness: 0.9, side: THREE.DoubleSide }));
const HYPER = [["#d4a531", true], ["#111114", false], ["#c0c4cc", true], ["#e2232b", false], ["#2e86c1", false]].map(([c, g], i) => { const car0 = car(c, g); TOWN.remove(car0); SHOW.add(car0); const a = (i / 5) * Math.PI * 2; car0.position.set(Math.sin(a) * 6, 0.12, Math.cos(a) * 6 - 2); car0.rotation.y = a + Math.PI / 2;
  const t = cyl(1.6, 1.6, 0.12, M("#2a2d33", { roughness: 0.3, metalness: 0.5 }), 40); t.position.set(car0.position.x, 0.06, car0.position.z); SHOW.add(t); const L = new THREE.SpotLight("#ffffff", 60, 14, 0.45, 0.5); L.position.set(car0.position.x, 6.5, car0.position.z); L.target = car0; SHOW.add(L); return car0; });
// Privatjets (Flugfeld x -60 / z -85)
const AIR = V(-60, 0, -85); ground(70, 40, AIR.x, AIR.z, "#5a5e66");
for (let i = 0; i < 6; i++) { const l = box(0.3, 0.02, 4, M("#ffffff")); l.position.set(AIR.x - 30 + i * 12, 0.02, AIR.z + 16); TOWN.add(l); }
function jet() { const g = new THREE.Group(); const w = M("#f4f4f6", { roughness: 0.3, metalness: 0.2 }), gd = M("#d4a531", { metalness: 0.9, roughness: 0.25 });
  const f = cyl(0.8, 0.8, 10, w, 24); f.rotation.z = Math.PI / 2; f.position.y = 1.6; g.add(f); const n = sph(0.8, w, 20); n.scale.set(1.8, 1, 1); n.position.set(5, 1.6, 0); g.add(n); const tl = cyl(0.8, 0.25, 2.2, w, 20); tl.rotation.z = -Math.PI / 2; tl.position.set(-6, 1.75, 0); g.add(tl);
  const wing = box(2.4, 0.12, 11, w, 0.05); wing.position.set(0.2, 1.3, 0); g.add(wing); const fin = box(1.6, 2.2, 0.12, gd, 0.05); fin.position.set(-6.4, 2.9, 0); g.add(fin); const st = box(10, 0.2, 0.02, gd); st.position.set(0, 1.9, 0.81); g.add(st);
  for (let k = 0; k < 8; k++) for (const z of [-0.79, 0.79]) { const wi = box(0.22, 0.26, 0.02, M("#1a2a3a", { roughness: 0.1 })); wi.position.set(3.5 - k * 0.9, 1.85, z); g.add(wi); }
  for (const [x, z] of [[3.8, 0], [-0.3, -1.6], [-0.3, 1.6]]) { const ge = cyl(0.04, 0.04, 0.9, M("#333"), 6); ge.position.set(x, 0.55, z); g.add(ge); const wh = cyl(0.22, 0.22, 0.18, M("#111"), 14); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.22, z); g.add(wh); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); return g; }
const JETS = Array.from({ length: 6 }, (_, i) => { const j = jet(); j.position.set(AIR.x - 25 + (i % 3) * 22, 0, AIR.z - 8 + Math.floor(i / 3) * 16); j.rotation.y = Math.PI / 2 + 0.25; return j; });
// Yachthafen (x 0 / z -112)
const SEA = V(0, 0, -112); const WATER = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshStandardMaterial({ color: "#1f7fc8", roughness: 0.15, metalness: 0.3 })); WATER.rotation.x = -Math.PI / 2; WATER.position.set(SEA.x, 0.05, SEA.z); TOWN.add(WATER);
ground(90, 6, SEA.x, SEA.z + 23, "#d8d2c6");
function yacht(s = 1) { const g = new THREE.Group(); const w = M("#f8f8fa", { roughness: 0.25 }), dk = M("#1a2a3a", { roughness: 0.1, metalness: 0.4 });
  const h = box(14, 1.6, 3.6, w, 0.6); h.position.y = 0.6; g.add(h); const bow = cyl(0.01, 1.8, 3.2, w, 4); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.position.set(8.4, 0.75, 0); bow.scale.set(1, 1, 0.75); g.add(bow);
  for (const [y, l, x] of [[1.9, 10, -0.8], [3.1, 7, -1.6], [4.2, 4.5, -2.2]]) { const d = box(l, 1.0, 3.0, w, 0.25); d.position.set(x, y, 0); g.add(d); const gl = box(l * 0.92, 0.4, 3.04, dk, 0.1); gl.position.set(x, y + 0.1, 0); g.add(gl); }
  const hp = cyl(1.3, 1.3, 0.1, M("#2a2d33"), 28); hp.position.set(-5.6, 2.5, 0); g.add(hp); const H = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: textTex2(128, 128, "rgba(0,0,0,0)", ["H"], "#ffd23a", 110), transparent: true })); H.rotation.x = -Math.PI / 2; H.position.set(-5.6, 2.56, 0); g.add(H);
  g.scale.setScalar(s); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); return g; }
const YACHTS = [yacht(1.4), yacht(1.1), yacht(1.0)]; YACHTS[0].position.set(SEA.x - 8, 0, SEA.z + 6); YACHTS[1].position.set(SEA.x + 20, 0, SEA.z - 4); YACHTS[2].position.set(SEA.x - 30, 0, SEA.z - 8); YACHTS.forEach((y) => (y.rotation.y = 0.15));
const HELI = new THREE.Group(); { const b = sph(0.7, M("#e2232b", { roughness: 0.3 }), 18); b.scale.set(1.4, 1, 1); HELI.add(b); const tl = cyl(0.12, 0.08, 2.2, M("#e2232b"), 8); tl.rotation.z = Math.PI / 2; tl.position.x = -1.7; HELI.add(tl);
  const rot = box(4.2, 0.04, 0.2, M("#222")); rot.position.y = 0.8; HELI.add(rot); HELI.userData.rot = rot; HELI.scale.setScalar(1.3); TOWN.add(HELI); }
// Basketball-Arena (Halle x 800) mit Team-Bannern
const ARENA = room(800, 30, 24, 12, new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45 }), M("#141a2a", { roughness: 0.9, side: THREE.DoubleSide }));
{ for (const x of [-12, 12]) { const p = cyl(0.12, 0.12, 3.4, M("#888"), 10); p.position.set(x * 1.05, 1.7, 0); ARENA.add(p); const bb = box(0.08, 1.1, 1.8, M("#ffffff", { roughness: 0.3 })); bb.position.set(x, 3.4, 0); ARENA.add(bb); const r = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 8, 20), M("#ff6a1a")); r.rotation.x = Math.PI / 2; r.position.set(x - Math.sign(x) * 0.45, 3.05, 0); ARENA.add(r); }
  const c = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.8, 40), M("#ffffff")); c.rotation.x = -Math.PI / 2; c.position.y = 0.02; ARENA.add(c);
  for (const [x, z] of [[-8, -6], [8, -6], [-8, 6], [8, 6], [0, 0]]) { const L = new THREE.PointLight("#fff2dc", 30, 22, 1.2); L.position.set(x, 10.5, z); ARENA.add(L); } }
const TEAMS = [["WARRIORS", "#1d428a", "#ffc72c", "11 Mrd"], ["LAKERS", "#552583", "#fdb927", "10 Mrd"], ["CELTICS", "#007a33", "#ffffff", "6,7 Mrd"], ["BULLS", "#ce1141", "#ffffff", "6 Mrd"]];
const BANNERS = TEAMS.map(([n, bg, fg, p], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), new THREE.MeshStandardMaterial({ map: textTex2(320, 440, bg, [n, "", p], fg, 64), roughness: 0.7, emissive: "#ffffff", emissiveIntensity: 0.15, emissiveMap: null }));
  m.position.set(-7.5 + i * 5, 7.0, -11.9); ARENA.add(m); return m; });
const PLAYERS = TEAMS.map(([n, bg], i) => { const c = stickify(mk({ seed: 1200 + i, scale: 0.75 })); const j = box(0.55, 0.75, 0.3, M(bg, { roughness: 0.6 }), 0.1); j.position.set(0, 1.62, 0); c.root.add(j); return c; });
const BALL2 = sph(0.24, M("#e8742a", { roughness: 0.6 }), 20); ARENA.add(BALL2);
// Fußballstadion (z -60) + Wand mit 50 Vereins-Wimpeln
const PITCH = V(0, 0, -62); ground(34, 20, PITCH.x, PITCH.z, "#3fa34d");
{ for (let i = 0; i < 7; i++) { const s = box(34 / 7, 0.01, 20, M(i % 2 ? "#47b356" : "#3a9a47")); s.position.set(PITCH.x - 17 + 34 / 14 + i * 34 / 7, 0.012, PITCH.z); TOWN.add(s); }
  const lm = M("#ffffff"); for (const z of [-10, 10]) plain(34, 0.02, 0.12, lm, PITCH.x, 0.03, PITCH.z + z); for (const x of [-17, 0, 17]) plain(0.12, 0.02, 20, lm, PITCH.x + x, 0.03, PITCH.z);
  for (const x of [-17, 17]) { plain(0.12, 2.4, 0.12, lm, PITCH.x + x, 1.2, PITCH.z - 3.6); plain(0.12, 2.4, 0.12, lm, PITCH.x + x, 1.2, PITCH.z + 3.6); plain(0.12, 0.12, 7.3, lm, PITCH.x + x, 2.4, PITCH.z); }
  for (let k = 0; k < 4; k++) { const tr = box(34, 1.0, 1.4, M(["#c0262d", "#1f2a44"][k % 2], { roughness: 0.8 })); tr.position.set(PITCH.x, 0.5 + k * 1.0, PITCH.z - 11.5 - k * 1.4); TOWN.add(tr); } }
const FCLUBS = [["REAL MADRID", "#ffffff", "#d4a531", "9,5 Mrd"], ["BARCELONA", "#a50044", "#ffd23a", "7,5 Mrd"]].map(([n, bg, fg, p], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshStandardMaterial({ map: textTex2(640, 240, bg, [n, p], fg, 80), roughness: 0.7 })); m.position.set(PITCH.x - 5 + i * 10, 4.5, PITCH.z - 16.6); TOWN.add(m); return m; });
const PENNANTS = new THREE.Group(); TOWN.add(PENNANTS); { const C = ["#e2232b", "#2e86c1", "#ffd23a", "#39c06a", "#7a3cff", "#ff8a1e", "#111114", "#f4f2ee", "#a50044", "#1d428a"];
  for (let i = 0; i < 50; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 3), M(C[i % 10], { roughness: 0.6 })); p.rotation.z = Math.PI; p.scale.z = 0.15; p.position.set(PITCH.x - 15.75 + (i % 10) * 3.5, 9.4 - Math.floor(i / 10) * 1.9, PITCH.z - 17.2); PENNANTS.add(p); } }
// Die teuerste Firma der Welt: Glas-Würfel im Park (x 41 / z -6)
const HQ = new THREE.Group(); HQ.position.set(41, 0, -6); TOWN.add(HQ);
{ const g = box(7, 7, 7, new THREE.MeshStandardMaterial({ color: "#bfe4ff", roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.55 }), 0.05); g.position.y = 3.5; HQ.add(g);
  const s = signMesh("APPLE", 5, 1.2, "#ffffff", "#111114", 120, { neon: true }); s.position.set(0, 5.6, 3.52); HQ.add(s); const L = new THREE.PointLight("#e8f4ff", 0, 14, 1.2); L.position.set(0, 3.5, 0); HQ.add(L); HQ.userData.L = L; }
// Ende: Pappschild
const CARD = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ map: textTex2(360, 240, "#c99a5e", ["SCHULDEN:", "3,8 BILLIONEN €"], "#1a1a1a", 52), side: THREE.DoubleSide, roughness: 0.9 })); TOWN.add(CARD); CARD.visible = false;
// Privatinsel im Hafen
const ISLE = new THREE.Group(); ISLE.position.set(SEA.x + 20, 0, SEA.z - 8); TOWN.add(ISLE);
{ const s = cyl(5, 6, 0.8, M("#f2dca0", { roughness: 0.95 }), 32); s.position.y = 0.2; ISLE.add(s); const g = cyl(3.2, 4, 0.5, M("#4caf50", { roughness: 0.9 }), 28); g.position.y = 0.6; ISLE.add(g);
  for (const [x, z, k] of [[-1.5, 0.5, 1.2], [1.2, -1, 1.0], [2.2, 1.6, 0.8]]) tree(x, z, k, 7 + x, ISLE);
  const h = box(2.2, 1.4, 1.6, M("#ffffff", { roughness: 0.5 }), 0.1); h.position.set(0.5, 1.5, 1.2); ISLE.add(h); const f = signMesh("MEINS", 1.6, 0.45, "#e0b04a", "#111", 100); f.position.set(0.5, 2.6, 2.02); ISLE.add(f); }
