// =====================================================================
// ZONE (Video 124 „Zeit stoppen“): Klassenzimmer (x/z −5…5, Tafel bei z = −4.9, Tür rechts bei x = 5, z 2.2…3.6)
// + Flur (x 5…22, z 1…5.4) mit Pausenverkauf am Ende (Theke bei x = 19.6).
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.5;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#dfe8f0"), 0.006); ZONE.background = new THREE.Color("#bcd8f0");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const q3 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), blobM); b.position.y = 0.006; b.renderOrder = 1; ZONE.add(b); c.blob = b; return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const hemi = new THREE.HemisphereLight("#dfeaff", "#5a4a3a", 0.45); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#ffe6c0", 3.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4;
const rim = new THREE.DirectionalLight("#9ac8ff", 1.4); ZONE.add(rim, rim.target);   // Kantenlicht von hinten/oben
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 10) { sun.target.position.set(x, y, z); sun.position.set(x - 20, y + 14, z + 4); rim.target.position.set(x, y, z); rim.position.set(x + 10, y + 12, z - 14); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Klassenzimmer ----------
const woodTex = canvasTex(256, 256, (c, w, h) => { const r = mulberry32(5); for (let y = 0; y < h; y += 32) { c.fillStyle = `hsl(30,${42 + r() * 10}%,${46 + r() * 8}%)`; c.fillRect(0, y, w, 30); c.fillStyle = "rgba(60,30,10,0.35)"; c.fillRect(0, y + 30, w, 2); } }, [5, 5]);
const wallM = M("#efe6d2", { roughness: 0.9 }), trimM = M("#5a7a8a", { roughness: 0.7 });
{ const fl = mesh(new THREE.PlaneGeometry(10.4, 10.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 })); fl.receiveShadow = true; ZONE.add(fl);
  plain(10.4, 3.6, 0.2, wallM, 0, 1.8, -5.1); plain(10.4, 3.6, 0.2, wallM, 0, 1.8, 5.1);
  // Fensterwand links (x = −5.1): Brüstung + Pfeiler + Sturz, Fenster mit Himmel
  plain(0.2, 1.0, 10.4, wallM, -5.1, 0.5, 0); plain(0.2, 0.7, 10.4, wallM, -5.1, 3.25, 0);
  for (const z of [-4.6, -1.6, 1.4, 4.6]) plain(0.2, 1.9, 0.8, wallM, -5.1, 1.95, z);
  const sky = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#7ab8ee"); g.addColorStop(1, "#cfe6f8"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#4a9a4a"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(i * 32, h - 10, 30, 0, 7); c.fill(); } });
  for (const z of [-3.1, -0.1, 2.9]) { const p = mesh(new THREE.PlaneGeometry(2.2, 1.9), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }), -5.25, 1.95, z); p.rotation.y = Math.PI / 2; ZONE.add(p); plain(0.06, 1.9, 0.06, trimM, -5.0, 1.95, z); }
  // rechte Wand mit Tür (z 2.2…3.6)
  plain(0.2, 3.6, 7.3, wallM, 5.1, 1.8, -1.45); plain(0.2, 3.6, 1.5, wallM, 5.1, 1.8, 4.35); plain(0.2, 1.2, 1.4, wallM, 5.1, 3.0, 2.9);
  plain(10.4, 0.2, 10.4, M("#f6f2ea"), 0, 3.7, 0);
  for (const z of [-2.5, 1.5]) for (const x of [-2.5, 2.5]) { const l = box(1.6, 0.06, 0.3, NEON("#fffaf0", 1.2)); l.position.set(x, 3.58, z); ZONE.add(l); }
  plain(10.4, 0.12, 0.06, trimM, 0, 0.06, -5.0); }
// Tafel mit Aufgaben + Uhr
const boardTex = canvasTex(1024, 400, (c, w, h) => { c.fillStyle = "#1f3a2e"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a6a3a"; c.lineWidth = 22; c.strokeRect(0, 0, w, h);
  c.fillStyle = "#f4f2ee"; c.font = "64px 'Lilita One'"; c.fillText("MATHE-TEST", 60, 90); c.font = "44px 'Lilita One'"; ["1) 3x + 7 = 22", "2) √144 = ?", "3) 15 % von 80", "4) x² − 9 = 0"].forEach((s, i) => c.fillText(s, 80 + (i % 2) * 470, 190 + Math.floor(i / 2) * 110));
  c.strokeStyle = "#f4f2ee"; c.lineWidth = 4; c.beginPath(); c.moveTo(60, 110); c.lineTo(420, 110); c.stroke(); });
{ const b = mesh(new THREE.PlaneGeometry(5.6, 2.2), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.9 }), 0.4, 1.95, -4.98); ZONE.add(b); plain(5.6, 0.08, 0.2, M("#8a6a3a"), 0.4, 0.82, -4.92); }
const CLOCK = new THREE.Group(); { const f = cyl(0.36, 0.36, 0.06, M("#f4f2ee"), 32); f.rotation.x = Math.PI / 2; CLOCK.add(f); const rim = mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 32), M("#222")); CLOCK.add(rim);
  for (let i = 0; i < 12; i++) { const d = box(0.03, 0.07, 0.01, M("#222")); const a = i / 12 * Math.PI * 2; d.position.set(Math.sin(a) * 0.29, Math.cos(a) * 0.29, 0.035); d.rotation.z = -a; CLOCK.add(d); }
  const hand = (l, w, c) => { const g = new THREE.Group(); const b = box(w, l, 0.01, M(c)); b.position.y = l / 2 - 0.03; g.add(b); g.position.z = 0.045; CLOCK.add(g); return g; };
  CLOCK.userData = { h: hand(0.17, 0.03, "#222"), m: hand(0.25, 0.022, "#222"), s: hand(0.28, 0.01, "#c0392b") }; CLOCK.position.set(3.9, 3.0, -4.95); ZONE.add(CLOCK); }
// Pulte (je 2 Plätze) + Stühle
const ROWS = [-2.2, -0.6, 1.0, 2.6], TX = [-2.0, 2.0], SEATX = [-2.55, -1.45, 1.45, 2.55];
const deskM = M("#d8b888", { roughness: 0.5 }), legM = M("#4a5a6a", { roughness: 0.4, metalness: 0.5 }), chairM = M("#2e86c1", { roughness: 0.45 });
for (const z of ROWS) for (const x of TX) { plain(2.2, 0.06, 0.7, deskM, x, 0.76, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.025, 0.025, 0.74, legM, 8); l.position.set(x + sx * 1.0, 0.37, z + sz * 0.28); ZONE.add(l); } }
for (const z of ROWS) for (const x of SEATX) { plain(0.46, 0.05, 0.42, chairM, x, 0.47, z + 0.62); plain(0.46, 0.42, 0.05, chairM, x, 0.78, z + 0.85); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.02, 0.02, 0.46, legM, 6); l.position.set(x + sx * 0.2, 0.23, z + 0.62 + sz * 0.18); ZONE.add(l); } }
plain(1.8, 0.08, 0.8, M("#8a5a3a"), -2.6, 0.8, -4.0); plain(1.7, 0.75, 0.7, M("#7a4a2a"), -2.6, 0.38, -4.0);
// Poster + Pflanze + Mülleimer
{ const p = (txt, col, x, y, z, ry) => { const s = signMesh(txt, 1.0, 1.3, col, "#ffffff", 120, { border: "#ffffff" }); s.position.set(x, y, z); s.rotation.y = ry; ZONE.add(s); };
  p("π", "#c0392b", 5.0, 1.9, -3.4, -Math.PI / 2); p("E=mc²", "#2e86c1", 5.0, 1.9, -1.6, -Math.PI / 2); p("1+1", "#27ae60", -1.5, 2.1, 5.0, Math.PI);
  const pot = cyl(0.22, 0.18, 0.4, M("#c87a4a"), 16); pot.position.set(-4.5, 0.2, -4.5); ZONE.add(pot); const r = mulberry32(9); for (let i = 0; i < 8; i++) { const l = sph(0.2, M(["#2f8a3a", "#3aa04a"][i % 2]), 10); l.scale.set(0.6, 1.5, 0.3); l.position.set(-4.5 + (r() - 0.5) * 0.4, 0.75 + r() * 0.4, -4.5 + (r() - 0.5) * 0.4); l.rotation.set(r() - 0.5, r() * 6, r() - 0.5); ZONE.add(l); } }
// Test-Blatt (Aufgaben füllen sich), Stift, Mäppchen + Zettel
const paperC = document.createElement("canvas"); paperC.width = 360; paperC.height = 500; const paperT = new THREE.CanvasTexture(paperC); paperT.colorSpace = THREE.SRGBColorSpace; let paperLast = -1;
function paperDraw(u) { const q = Math.round(u * 40) / 40; if (q === paperLast) return; paperLast = q; const c = paperC.getContext("2d"); c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, 360, 500);
  c.strokeStyle = "#b8d0ee"; c.lineWidth = 2; for (let y = 60; y < 500; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(360, y); c.stroke(); }
  c.fillStyle = "#222"; c.font = "34px 'Lilita One'"; c.fillText("MATHE-TEST", 20, 44); c.font = "26px 'Lilita One'"; const tasks = ["1) 3x + 7 = 22", "2) √144 = ?", "3) 15 % von 80", "4) x² − 9 = 0"], ans = ["x = 5", "12", "12", "x = ±3"];
  tasks.forEach((s, i) => { const y = 110 + i * 96; c.fillStyle = "#222"; c.fillText(s, 20, y); const k = clamp(q * 4 - i); if (k > 0) { c.save(); c.beginPath(); c.rect(30, y + 8, 300 * k, 44); c.clip(); c.fillStyle = "#1f4ac0"; c.font = "34px 'Lilita One'"; c.fillText(ans[i], 40, y + 44); c.restore(); } });
  if (q < 0.01) { c.strokeStyle = "#555"; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(40 + i * 9, 150 + (i % 2) * 8); c.lineTo(52 + i * 9, 140); } c.stroke(); } paperT.needsUpdate = true; }
const PAPER = mesh(new THREE.PlaneGeometry(0.36, 0.5).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: paperT, roughness: 0.8 }), 1.45, 0.795, 2.62); ZONE.add(PAPER); paperDraw(0);
const PAPER2 = mesh(new THREE.PlaneGeometry(0.36, 0.5).rotateX(-Math.PI / 2), M("#fbfaf4"), 2.55, 0.795, 2.62); ZONE.add(PAPER2);
const PEN = new THREE.Group(); { const b = cyl(0.012, 0.012, 0.18, M("#f1c40f"), 8); PEN.add(b); const tip = mesh(new THREE.ConeGeometry(0.012, 0.03, 8).rotateX(Math.PI), M("#222")); tip.position.y = -0.1; PEN.add(tip); ZONE.add(PEN); }
const CASE = new THREE.Group(); { const b = box(0.36, 0.08, 0.13, M("#ff7aa8"), 0.03); CASE.add(b); const z = box(0.34, 0.015, 0.02, M("#c0d0e0")); z.position.y = 0.04; CASE.add(z); CASE.position.set(1.15, 0.82, -0.75); CASE.rotation.y = 0.2; ZONE.add(CASE); }
const NOTE = new THREE.Group(); { const n = mesh(new THREE.PlaneGeometry(0.16, 0.11), new THREE.MeshStandardMaterial({ color: "#fff6a8", roughness: 0.8, side: THREE.DoubleSide })); n.rotation.x = -Math.PI / 2; NOTE.add(n); NOTE.visible = false; ZONE.add(NOTE); }
// Eingefrorene Dinge: Kreide, Fliege, Papierflieger, Nies-Tröpfchen, Staub
const CHALK = box(0.1, 0.03, 0.03, M("#f4f2ee")); ZONE.add(CHALK);
const FLY = new THREE.Group(); { const b = sph(0.035, M("#111"), 10); FLY.add(b); for (const s of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(0.06, 0.035), new THREE.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.6, side: THREE.DoubleSide })); w.position.set(s * 0.035, 0.02, 0); w.rotation.z = s * 0.4; FLY.add(w); } ZONE.add(FLY); }
const PLANE = new THREE.Group(); { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.25, -0.16, 0, -0.15, 0, 0.03, -0.12, 0, 0, 0.25, 0, 0.03, -0.12, 0.16, 0, -0.15], 3)); g.computeVertexNormals(); PLANE.add(mesh(g, new THREE.MeshStandardMaterial({ color: "#f8f8f8", side: THREE.DoubleSide, roughness: 0.8 }))); ZONE.add(PLANE); }
const DROPS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: "#cfeaff", roughness: 0.1, transparent: true, opacity: 0.8 }), 40); DROPS.frustumCulled = false; ZONE.add(DROPS);
const DUSTP = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: "#fff6dc", transparent: true, opacity: 0.6 }), 160); DUSTP.frustumCulled = false; ZONE.add(DUSTP);
{ const r = mulberry32(31), m4 = new THREE.Matrix4(); for (let i = 0; i < 160; i++) { m4.compose(V(-4.5 + r() * 9, 0.4 + r() * 2.8, -4.5 + r() * 9), new THREE.Quaternion(), V(0.008, 0.008, 0.008)); DUSTP.setMatrixAt(i, m4); } }
// ---------- Flur + Pausenverkauf ----------
{ const tile = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? "#c8ccd0" : "#e4e6e8"; c.fillRect(x * 64, y * 64, 64, 64); } }, [8, 2]);
  const f = mesh(new THREE.PlaneGeometry(17, 4.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35 }), 13.6, 0.001, 3.2); f.receiveShadow = true; ZONE.add(f);
  const hw = M("#f2ead8", { roughness: 0.9 }); plain(17, 3.6, 0.2, hw, 13.6, 1.8, 5.5); plain(17, 3.6, 0.2, hw, 13.6, 1.8, 0.9); plain(17, 0.2, 4.6, M("#f6f2ea"), 13.6, 3.7, 3.2); plain(0.2, 3.6, 4.6, hw, 22.2, 1.8, 3.2);
  for (let i = 0; i < 12; i++) { const x = 6.2 + i * 0.7; plain(0.66, 1.9, 0.4, M(["#2e86c1", "#2a74a8"][i % 2], { roughness: 0.4, metalness: 0.3 }), x, 0.95, 5.2); plain(0.1, 0.25, 0.02, M("#ccc"), x + 0.2, 1.1, 4.99); }
  for (let i = 0; i < 4; i++) { const l = box(1.4, 0.06, 0.3, NEON("#fffaf0", 1.2)); l.position.set(7.5 + i * 4, 3.58, 3.2); ZONE.add(l); }
  // Theke + Auslage
  plain(0.7, 1.0, 3.6, M("#c0392b", { roughness: 0.5 }), 19.6, 0.5, 3.2); plain(0.9, 0.06, 3.8, M("#f4f2ee"), 19.6, 1.03, 3.2); plain(1.8, 3.4, 4.4, M("#f6e8d0"), 21.5, 1.7, 3.2);
  const sg = signMesh("PAUSENVERKAUF", 3.6, 0.7, "#c0392b", "#ffffff", 150, { border: "#ffffff" }); sg.position.set(20.55, 2.7, 3.2); sg.rotation.y = -Math.PI / 2; ZONE.add(sg); }
const pkL = new THREE.PointLight("#fff0d8", 4, 10, 1.3); pkL.position.set(18.5, 2.8, 3.2); ZONE.add(pkL);
const DON = []; { const kinds = [["#5a3020", 0], ["#ff8ab8", 1], ["#f4e8c8", 0]]; const r = mulberry32(44);
  for (let i = 0; i < 15; i++) { const g = new THREE.Group(); const k = kinds[i % 3]; const d = mesh(new THREE.TorusGeometry(0.09, 0.05, 12, 24).rotateX(Math.PI / 2), M("#d89a50", { roughness: 0.6 })); g.add(d);
    const ic = mesh(new THREE.TorusGeometry(0.09, 0.045, 10, 24, Math.PI * 2).rotateX(Math.PI / 2), M(k[0], { roughness: 0.3 })); ic.position.y = 0.022; ic.scale.y = 0.6; g.add(ic);
    if (k[1]) for (let s = 0; s < 10; s++) { const sp = box(0.025, 0.008, 0.008, M(["#f1c40f", "#2e86c1", "#27ae60", "#fff"][s % 4])); const a = r() * 6.28; sp.position.set(Math.cos(a) * 0.09, 0.05, Math.sin(a) * 0.09); sp.rotation.y = r() * 3; g.add(sp); }
    g.position.set(19.45 + (i % 3) * 0.22 - 0.22, 1.11, 1.9 + Math.floor(i / 3) * 0.6); g.userData.home = g.position.clone(); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); ZONE.add(g); DON.push(g); } }
const COINS = Array.from({ length: 6 }, (_, i) => { const c = cyl(0.04, 0.04, 0.012, M("#e8c040", { metalness: 0.9, roughness: 0.3 }), 16); c.position.set(19.35 + (i % 3) * 0.05, 1.07 + Math.floor(i / 3) * 0.013, 4.6 + (i % 2) * 0.03); c.visible = false; ZONE.add(c); return c; });
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
mk("stop", "ZEIT GESTOPPT", "#9ad8ff", 5, 150); mk("crush", "CRUSH ♥", "#ff8ad8", 4, 200); mk("note1", "1+", "#7aff9a", 3, 260); mk("sek", "10 Sek.", "#ffe14a", 3.6, 200);
mk("crash", "KRISE!", "#ff4a4a", 4, 210); mk("nie", "NIE EINGEFROREN", "#ff4a4a", 5, 112); mk("nein", "NEIN!", "#ff4a4a", 3.4, 240); mk("jungs", "Jungs …", "#ffffff", 4, 200); mk("later", "Lösungen? Später.", "#ffe14a", 5, 130);
{ const s = signMesh("Pause?\n– Reihe 4", 3.2, 2.0, "#fff6a8", "#2a2a44", 140, { border: "#e8d870" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS.zettel = s; }
// Schnipp-Effekt: Lichtring an der Hand + Zeitwelle durch den Raum
const SNAPRING = mesh(new THREE.TorusGeometry(1, 0.06, 10, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe8ff").multiplyScalar(2.2), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); ZONE.add(SNAPRING);
const WAVE = mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: "#9ad0ff", transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })); ZONE.add(WAVE);
const SPARK = Array.from({ length: 10 }, () => { const g = glow("#dff4ff", 0.12, 0); ZONE.add(g); return g; });
// ---------- Kontaktschatten ----------
const blobT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });
function blob(x, z, sx, sz, y = 0.004) { const b = mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobM, x, y, z); b.scale.set(sx, 1, sz); b.renderOrder = 1; ZONE.add(b); return b; }
for (const z of ROWS) for (const x of TX) blob(x, z, 2.6, 1.1);
for (const z of ROWS) for (const x of SEATX) blob(x, z + 0.65, 0.7, 0.7);
blob(19.6, 3.2, 1.3, 4.0); blob(-2.6, -4.0, 2.2, 1.1);
// ---------- Figuren ----------
const DU = tagShadow(makeBlock({ seed: 201, top: "#e74c3c", pants: "#2c3446", shoe: "#f4f2ee", skin: "#e0b090", hair: "#4a2c1a", hairStyle: "short", scale: 0.4 }, ZONE));
const NB = tagShadow(makeBlock({ seed: 202, top: "#27ae60", pants: "#1f2a44", shoe: "#1c1c20", skin: "#c99772", hair: "#1a1410", hairStyle: "curls", glasses: true, scale: 0.39 }, ZONE));
const LEHRER = tagShadow(makeBlock({ seed: 203, top: "#8a6a4a", pants: "#3a3228", shoe: "#3a2a1a", skin: "#e8b898", hair: "#9a9a9a", hairStyle: "bald", mustache: true, glasses: true, scale: 0.47 }, ZONE));
const MARIE = tagShadow(makeBlock({ seed: 204, female: true, top: "#ff7aa8", pants: "#2e4a7a", shoe: "#f4f2ee", skin: "#f0c8a8", hair: "#6a3a1a", hairStyle: "long", scale: 0.38 }, ZONE));
const VERK = tagShadow(makeBlock({ seed: 205, female: true, top: "#f4f2ee", pants: "#3a3a44", shoe: "#111", skin: "#d9a582", hair: "#c8a060", hairStyle: "bun", scale: 0.45 }, ZONE));
const EXTRA = [206, 207, 208, 209, 210, 211, 212, 213, 214].map((s) => tagShadow(makeBlock({ ...randomLook(s), scale: 0.37 + (s % 3) * 0.015 }, ZONE)));
