// =====================================================================
// ZONE (Video 123): Tattoostudio (Ursprung, Raum x/z −4…4, Tür vorn bei z = 4) + Haut-Querschnitt (Knete-Makrowelt) bei x = SKX.
// =====================================================================
const ZONE = new THREE.Scene(); ZONE.environment = ENV; ZONE.environmentIntensity = 0.35;
ZONE.fog = new THREE.FogExp2(new THREE.Color("#1a1420"), 0.012); ZONE.background = new THREE.Color("#120e18");
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const SKX = 300;
const q3 = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const tagShadow = (c) => { c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return c; };
function plain(w, h, d, m, x, y, z, parent = ZONE) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; }
function signMesh(text, w, h, bg, fg, font = 110, o = {}) { const t = canvasTex(1024, Math.round(1024 * h / w), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(9, 9, W2 - 18, H2 - 18); } c.font = `${font}px 'Lilita One'`; c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = text.split("\n"); lines.forEach((ln, i) => { const y = H2 / 2 + (i - (lines.length - 1) / 2) * font * 1.05 + font * 0.05; if (o.stroke) { c.lineWidth = font * 0.16; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(ln, W2 / 2, y); } c.fillText(ln, W2 / 2, y); }); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.DoubleSide, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow || 0 })); }
const hemi = new THREE.HemisphereLight("#ffe8f0", "#2a1a24", 0.7); ZONE.add(hemi);
const sun = new THREE.DirectionalLight("#fff0e0", 1.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; ZONE.add(sun, sun.target);
function sunAt(x, y, z, r = 10) { sun.target.position.set(x, y, z); sun.position.set(x + 6, y + 30, z + 18); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
sunAt(0, 0, 0);
const camFill = new THREE.PointLight("#fff2dc", 0, 14, 1.3); ZONE.add(camFill);
// ---------- Studio ----------
const tileTex = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? "#1c1c22" : "#e8e4dc"; c.fillRect(x * 64, y * 64, 64, 64); } }, [4, 4]);
const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#24363e"; c.fillRect(0, 0, w, h); const r = mulberry32(3); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { c.fillStyle = `hsl(195,${20 + r() * 8}%,${16 + r() * 5}%)`; c.fillRect(x + 2, y + 2, 60, 28); } }, [3, 2]);
{ const fl = mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.35, metalness: 0.05 })); fl.receiveShadow = true; ZONE.add(fl);
  const wm = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });
  plain(8, 3.4, 0.2, wm, 0, 1.7, -4.1); plain(0.2, 3.4, 8, wm, -4.1, 1.7, 0); plain(0.2, 3.4, 8, wm, 4.1, 1.7, 0);
  plain(3.3, 3.4, 0.2, wm, -2.35, 1.7, 4.1); plain(3.3, 3.4, 0.2, wm, 2.35, 1.7, 4.1); plain(1.4, 1.1, 0.2, wm, 0, 2.85, 4.1);   // Vorderwand mit Tür (x −0.7…0.7, Höhe 2.3)
  plain(8.4, 0.2, 8.4, M("#1a1a20"), 0, 3.5, 0);
  // Außenfassade + Straße
  const fac = M("#3a2a36", { roughness: 0.9 }); plain(9, 4.2, 0.1, fac, -5.2, 2.1, 4.26); plain(9, 4.2, 0.1, fac, 5.2, 2.1, 4.26); plain(1.4, 1.9, 0.1, fac, 0, 3.25, 4.26);
  const st = mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), M("#2a2a30", { roughness: 0.4, metalness: 0.2 }), 0, -0.01, 19); st.receiveShadow = true; ZONE.add(st);
  const sg = signMesh("INK STUDIO", 3.2, 0.8, "#00000000", "#ff2bd6", 300, { transparent: true, glow: 2.4 }); sg.position.set(0, 3.0, 4.34); ZONE.add(sg); }
const neonIn = signMesh("TATTOO", 2.6, 0.7, "#00000000", "#00e5ff", 250, { transparent: true, glow: 2.6 }); neonIn.position.set(0, 2.55, -3.98); ZONE.add(neonIn);
const pinkL = new THREE.PointLight("#ff4fd8", 6, 9, 1.4); pinkL.position.set(-2.8, 2.6, -2.5); ZONE.add(pinkL);
const cyanL = new THREE.PointLight("#3ae0ff", 6, 9, 1.4); cyanL.position.set(2.6, 2.6, -3.0); ZONE.add(cyanL);
const ringL = new THREE.PointLight("#fff4e6", 10, 6, 1.2); ringL.position.set(0.8, 2.7, -1.2); ZONE.add(ringL);
const streetL = new THREE.PointLight("#ff6ad8", 12, 14, 1.2); streetL.position.set(0, 3.2, 6.5); ZONE.add(streetL);
// Flash-Bilder an den Wänden
{ const kinds = ["heart", "star", "bolt", "flame", "smile", "ghost"]; kinds.forEach((k, i) => { const t = printTex(k, "#f4ecd8", ["#c0392b", "#111", "#2e86c1", "#e67e22", "#16a085", "#8e44ad"][i]); const f = new THREE.Group(); f.add(box(0.62, 0.72, 0.04, M("#111"))); const p = mesh(new THREE.PlaneGeometry(0.52, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0, 0.025); f.add(p);
    if (i < 3) { f.position.set(-4.0, 1.9 + (i % 2) * 0.35, -2.2 + i * 1.1); f.rotation.y = Math.PI / 2; } else { f.position.set(4.0, 1.9 + (i % 2) * 0.35, -2.2 + (i - 3) * 1.1); f.rotation.y = -Math.PI / 2; } ZONE.add(f); }); }
// Regal mit Farbflaschen (rechts hinten)
const BOTTLES = []; { plain(1.8, 0.06, 0.4, M("#3a2a20"), 2.6, 1.25, -3.75); plain(1.8, 0.06, 0.4, M("#3a2a20"), 2.6, 1.75, -3.75);
  const cols = ["#c0392b", "#111114", "#2e86c1", "#27ae60", "#f1c40f", "#8e44ad", "#e67e22", "#ff6fa8", "#111114", "#c0392b"];
  cols.forEach((c, i) => { const b = new THREE.Group(); b.add(cyl(0.07, 0.07, 0.24, M(c, { roughness: 0.25 }), 16)); const cp = cyl(0.035, 0.035, 0.06, M("#222"), 10); cp.position.y = 0.15; b.add(cp); const lab = cyl(0.072, 0.072, 0.09, M("#f4f2ee"), 16); b.add(lab);
    b.position.set(1.85 + (i % 5) * 0.36, (i < 5 ? 1.28 : 1.78) + 0.12, -3.72); ZONE.add(b); BOTTLES.push(b); }); }
// Tattoo-Stuhl
const CH = new THREE.Group(); { const lm = M("#121216", { roughness: 0.35 }), cr = M("#c8ccd2", { roughness: 0.2, metalness: 0.9 });
  const seat = box(0.9, 0.18, 0.95, lm, 0.06); seat.position.set(0, 0.2, 0.25); CH.add(seat); const back = box(0.9, 1.9, 0.2, lm, 0.08); back.position.set(0, 0.46, -0.8); back.rotation.x = -1.0; CH.add(back);
  const foot = box(0.8, 0.14, 0.8, lm, 0.04); foot.position.set(0, 0.26, 1.05); foot.rotation.x = 0.35; CH.add(foot);
  const base = cyl(0.12, 0.12, 0.4, cr, 16); base.position.y = 0.06; base.scale.y = 0.3; CH.add(base); const disk = cyl(0.45, 0.45, 0.04, cr, 28); disk.position.y = 0.02; CH.add(disk);
  for (const s of [-1, 1]) { const ar = box(0.12, 0.08, 0.7, lm, 0.03); ar.position.set(s * 0.52, 0.78, 0.02); CH.add(ar); }
  CH.position.set(0, 0, -1.2); CH.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); ZONE.add(CH); }
// Ringlampe + Beistelltisch mit Farbnäpfchen
{ const arm = cyl(0.025, 0.025, 2.6, M("#222"), 8); arm.position.set(1.9, 1.45, -3.0); ZONE.add(arm); const ring = mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 36), NEON("#fff4e0", 1.8)); ring.position.set(1.6, 2.9, -2.6); ring.rotation.set(-0.9, 0.5, 0); ZONE.add(ring);
  plain(0.7, 0.05, 0.5, M("#c8ccd2", { metalness: 0.8, roughness: 0.25 }), 1.15, 0.95, -0.55); const leg = cyl(0.03, 0.03, 0.95, M("#c8ccd2", { metalness: 0.8 }), 8); leg.position.set(1.15, 0.47, -0.55); ZONE.add(leg);
  ["#111114", "#c0392b", "#2e86c1", "#111114"].forEach((c, i) => { const cp = cyl(0.05, 0.04, 0.06, M("#f4f2ee"), 12); cp.position.set(0.95 + i * 0.13, 1.0, -0.5); ZONE.add(cp); const ink = cyl(0.042, 0.042, 0.01, M(c, { roughness: 0.15 }), 12); ink.position.set(0.95 + i * 0.13, 1.03, -0.5); ZONE.add(ink); }); }
// Pflanze + Hocker
{ const pot = cyl(0.25, 0.2, 0.4, M("#d8d4cc"), 16); pot.position.set(-3.3, 0.2, -3.3); ZONE.add(pot); const r = mulberry32(7); for (let i = 0; i < 9; i++) { const l = sph(0.22, M(["#2f8a3a", "#3aa04a", "#267a30"][i % 3]), 10); l.scale.set(0.6, 1.6, 0.3); l.position.set(-3.3 + (r() - 0.5) * 0.4, 0.75 + r() * 0.5, -3.3 + (r() - 0.5) * 0.4); l.rotation.set(r() - 0.5, r() * 6, r() - 0.5); ZONE.add(l); } }
// Tätowiermaschine (wird an die Hand gesetzt)
const MACH = new THREE.Group(); { const body = cyl(0.05, 0.042, 0.36, M("#2a2a30", { metalness: 0.6, roughness: 0.3 }), 16); body.rotation.x = Math.PI / 2; body.position.z = 0.18; MACH.add(body); const grip = cyl(0.054, 0.054, 0.1, M("#c0392b", { roughness: 0.5 }), 16); grip.rotation.x = Math.PI / 2; grip.position.z = 0.3; MACH.add(grip);
  const nd = cyl(0.006, 0.002, 0.16, M("#e8eaee", { metalness: 1, roughness: 0.15 }), 6); nd.rotation.x = Math.PI / 2; nd.position.z = 0.44; MACH.add(nd); MACH.userData.needle = nd;
  const cable = cyl(0.012, 0.012, 0.6, M("#111"), 6); cable.rotation.x = Math.PI / 2; cable.position.set(0, 0, -0.3); MACH.add(cable); MACH.userData.cable = cable;
  const lg = glow("#7aff9a", 0.0, 0); lg.position.z = 0.54; MACH.add(lg); MACH.userData.laser = lg; ZONE.add(MACH); }
const LASERB = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color("#5aff7a").multiplyScalar(2.5), toneMapped: false, transparent: true, opacity: 0.9 })); LASERB.visible = false; ZONE.add(LASERB);
// ---------- Haut-Querschnitt (x um SKX, Schnittfläche z = 0, Oberfläche y = 0) ----------
const SK = new THREE.Group(); SK.position.set(SKX, 0, 0); ZONE.add(SK);
const DERM = M("#e98a8c", { roughness: 0.55 }); const FAT = M("#f2cf72", { roughness: 0.45 });
{ const I = instancer(SK); const r = mulberry32(123); const RBG = new RoundedBoxGeometry(1, 1, 1, 2, 0.18); const SPH = new THREE.SphereGeometry(1, 16, 12); const CAPG = new THREE.CapsuleGeometry(1, 1, 4, 10);
  const mCell = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.4 }), mNuc = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 });
  // Hornschicht-Schuppen
  for (let x = -6; x <= 6; x += 0.42) for (let z = -3; z <= 0; z += 0.42) I.add("flake", RBG, mCell, V(x + (r() - 0.5) * 0.08, -0.04, z + (r() - 0.5) * 0.08), q3(0, r() * 0.4, 0), V(0.4, 0.08, 0.4), ["#f0cba8", "#e8c09c", "#f4d4b4"][Math.floor(r() * 3)]);
  // Oberhaut-Zellen (4 Lagen, nach unten runder/dunkler) mit Zellkern
  for (let k = 0; k < 4; k++) { const y = -0.22 - k * 0.2; for (let x = -6; x <= 6; x += 0.3) for (let z = -3; z <= 0.01; z += 0.3) { const s = 0.27 - k * 0.012; I.add("cell", RBG, mCell, V(x + (k % 2) * 0.15 + (r() - 0.5) * 0.04, y, z), q3(0, r() * 0.3, 0), V(s, 0.18 + k * 0.012, s), ["#f5c0a6", "#f0b49a", "#eaa890", "#e29a86"][k]);
      if (z > -0.35) I.add("nuc", SPH, mNuc, V(x + (k % 2) * 0.15, y, z + 0.06), null, V(0.05, 0.05, 0.05), "#b05a6a"); } }
  // Lederhaut: Kollagenfasern (wellige Kapseln) an der Schnittfläche
  for (let i = 0; i < 420; i++) { const x = -6 + r() * 12, y = -1.05 - r() * 3.3, z = -0.15 + r() * 0.22; I.add("fib", CAPG, mCell, V(x, y, z), q3((r() - 0.5) * 0.5, (r() - 0.5) * 0.6, Math.PI / 2 + (r() - 0.5) * 0.9), V(0.045, 0.35 + r() * 0.3, 0.045), ["#f8d0c8", "#f4c0b8", "#fbe0d8"][i % 3]); }
  // Fettgewebe
  for (let x = -6; x <= 6; x += 0.5) for (let k = 0; k < 3; k++) I.add("fat", SPH, mCell, V(x + (k % 2) * 0.25 + (r() - 0.5) * 0.1, -4.75 - k * 0.42, -0.1 + (r() - 0.5) * 0.1), null, V(0.26, 0.22, 0.22), ["#f6d67e", "#f2c866", "#f8de92"][k]);
  Object.values(I.flush()).forEach((m) => { m.castShadow = m.receiveShadow = true; });
  const slab = (h, y, m) => { const b = box(12.2, h, 3, m); b.position.set(0, y, -1.52); b.receiveShadow = true; SK.add(b); };
  slab(0.85, -0.5, M("#eab09a", { roughness: 0.6 })); slab(3.6, -2.75, DERM); slab(1.5, -5.3, FAT);
  const basal = box(12.2, 0.05, 0.02, M("#b86a6a")); basal.position.set(0, -0.93, 0.02); SK.add(basal);
  // Haare
  for (let i = 0; i < 5; i++) { const hcyl = cyl(0.025, 0.02, 1.4, M("#3a2a20"), 6); hcyl.position.set(-5 + i * 2.6, 0.35, -0.6 - (i % 2) * 0.8); hcyl.rotation.z = 0.35; SK.add(hcyl); }
  // Hintergrund-Wand (rosa) + Glanz
  const bg = mesh(new THREE.PlaneGeometry(80, 40), M("#4a1622", { roughness: 1 }), 0, -2, -12); SK.add(bg); }
// Blutgefäß + Blutkörperchen, Lymphgefäß + Lymphknoten
const VESS = cyl(0.26, 0.26, 12, M("#c22a3a", { roughness: 0.3, transparent: true, opacity: 0.75 }), 20); VESS.rotation.z = Math.PI / 2; VESS.position.set(0, -2.5, 0.02); SK.add(VESS);
const RBC = Array.from({ length: 16 }, () => { const d = cyl(0.12, 0.12, 0.05, M("#e0303e", { roughness: 0.35 }), 14); d.rotation.set(0.3, 0, Math.PI / 2); SK.add(d); return d; });
const LYMV = cyl(0.17, 0.17, 7, M("#d8ec90", { roughness: 0.25, transparent: true, opacity: 0.7 }), 18); LYMV.rotation.z = Math.PI / 2; LYMV.position.set(1.2, -3.55, 0.02); SK.add(LYMV);
const NODE = sph(0.75, M("#b8dc6a", { roughness: 0.35 }), 28); NODE.scale.set(1.35, 0.85, 0.8); NODE.position.set(5.1, -3.55, 0.0); SK.add(NODE);
const LYMINK = Array.from({ length: 10 }, () => { const s = sph(0.05, M("#1a1c34", { roughness: 0.3 }), 10); SK.add(s); return s; });
// Farbkörner (in der Lederhaut, erscheinen mit den Stichen) + rote Körner + Laser-Staub
const INKN = 170; const INK = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25 }), INKN); INK.frustumCulled = false; SK.add(INK);
const INKP = []; { const r = mulberry32(55); for (let i = 0; i < INKN; i++) { const a = r() * 6.28, rr = Math.sqrt(r()); INKP.push({ p: V(Math.cos(a) * 1.5 * rr, -1.1 - r() * 0.9, 0.05 + r() * 0.22), s: 0.045 + r() * 0.045, red: i % 3 === 0, ph: r() * 6 }); INK.setColorAt(i, new THREE.Color("#15172c")); } }
const DUST = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ color: "#2a2c44", roughness: 0.4 }), 400); DUST.frustumCulled = false; SK.add(DUST);
// Riesen-Nadel
const NEEDLE = new THREE.Group(); { const nm = M("#e4e8ee", { metalness: 1, roughness: 0.12 }); const shaft = cyl(0.09, 0.09, 4, nm, 20); shaft.position.y = 2.2; NEEDLE.add(shaft); const tip = mesh(new THREE.ConeGeometry(0.09, 0.4, 20).rotateX(Math.PI), nm); tip.position.y = 0; NEEDLE.add(tip);
  const tube = cyl(0.28, 0.24, 2.2, M("#2a2a30", { metalness: 0.5, roughness: 0.35 }), 24); tube.position.y = 4.4; NEEDLE.add(tube); const drop = sph(0.08, M("#15172c", { roughness: 0.1 }), 12); drop.position.y = 0.1; NEEDLE.add(drop); NEEDLE.position.set(0, 0, 0.1); SK.add(NEEDLE); }
const SKGLOW = [-1.5, 0, 1.5].map((x) => { const g = glow("#ff2030", 2.4, 0); g.position.set(x, -1.4, 0.4); SK.add(g); return g; });
// Fresszellen (Knete-Blobs mit Augen)
const eyeWM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.25 }), eyePM = new THREE.MeshStandardMaterial({ color: "#0b0b0e", roughness: 0.15 }), eyeHM = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const MACS = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); const body = sph(0.42, new THREE.MeshStandardMaterial({ color: ["#eef0ff", "#f2eaff", "#e8f4ff", "#f4f0f8"][i], roughness: 0.25, transparent: true, opacity: 0.88 }), 28); g.add(body);
  const r = mulberry32(80 + i); for (let k = 0; k < 6; k++) { const b = sph(0.16, body.material, 14); const a = r() * 6.28, e = (r() - 0.5) * 1.2; b.position.set(Math.cos(a) * 0.38, Math.sin(e) * 0.3, Math.sin(a) * 0.3); g.add(b); }
  const nuc = sph(0.16, M("#9a7ad8", { roughness: 0.4 }), 14); nuc.position.set(0.08, -0.12, -0.05); g.add(nuc);
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.13, 0.1, 0.36); const w = sph(0.1, eyeWM, 16); w.scale.set(1, 1.15, 0.6); e.add(w); const p = sph(0.075, eyePM, 14); p.scale.set(1, 1.15, 0.5); p.position.z = 0.03; e.add(p); const h = sph(0.025, eyeHM, 8); h.position.set(-0.03, 0.04, 0.08); e.add(h); g.add(e); return e; });
  const mouth = sph(0.05, M("#4a1a2a"), 10); mouth.scale.set(1.2, 0.5, 0.4); mouth.position.set(0, -0.1, 0.4); g.add(mouth);
  const eaten = Array.from({ length: 7 }, (_, k) => { const s = sph(0.07, M("#15172c", { roughness: 0.3 }), 10); s.position.set((r() - 0.5) * 0.4, (r() - 0.5) * 0.35, (r() - 0.5) * 0.3); g.add(s); s.visible = false; return s; });
  g.userData = { eyes, mouth, eaten, nuc }; g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); SK.add(g); return g; });
// ---------- Schilder (kamerafest eingeblendet) ----------
function camSign(s, nx, ny, frac, pop = 1) { camera.updateMatrixWorld(true); const d = 6; const p = V(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
  const fwd = V(0, 0, -1).applyQuaternion(camera.quaternion); const dist = d / p.dot(fwd); s.position.copy(camera.position).addScaledVector(p, dist); s.quaternion.copy(camera.quaternion);
  const visW = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; const w = s.geometry.parameters.width; const k = 1 + 0.25 * Math.sin(Math.PI * clamp(pop)) * (pop < 1 ? 1 : 0); s.scale.setScalar(frac * visW / w * Math.min(1, pop * 1.4) * k); s.visible = pop > 0; }
const SIGNS = {}; const mk = (k, txt, col, w = 4, font = 150, h = 1) => { const s = signMesh(txt, w, h, "#00000000", col, font, { transparent: true, stroke: "#14080c" }); s.material.depthTest = false; s.renderOrder = 10; s.visible = false; ZONE.add(s); SIGNS[k] = s; };
mk("name", "Konygebony", "#ffe14a", 5, 170); mk("k3000", "3000×\npro Minute", "#ffffff", 5, 150, 1.8); mk("ober", "Oberhaut", "#ffe14a", 4, 170); mk("leder", "Lederhaut\n1–2 mm", "#ffe14a", 5, 150, 1.8);
mk("fress", "Fresszellen", "#9ad8ff", 4.4, 160); mk("lymph", "Lymphknoten", "#c8f070", 4.6, 160); mk("rot", "Rot = häufigste\nAllergie", "#ff5a5a", 5, 130, 1.6); mk("eu", "EU 2022:\nviele Stoffe verboten", "#ffe14a", 5, 96, 1.2); mk("laser", "Weglasern:\nviele Sitzungen", "#7aff9a", 5, 120, 1.5);
mk("lost", "💀 lost", "#ffffff", 3.4, 180);
// Stirn-Tattoo (Schrift wächst mit dem Stechen)
const tatC = document.createElement("canvas"); tatC.width = 512; tatC.height = 160; const tatT = new THREE.CanvasTexture(tatC); tatT.colorSpace = THREE.SRGBColorSpace; let tatLast = -1;
// Stirn-Tattoo: Kony selbst, liegend im Stuhl, Tinte mit Schraffur-Schattierung
const tatFull = document.createElement("canvas"); tatFull.width = 512; tatFull.height = 160;
{ const c = tatFull.getContext("2d"), ink = "#16182e"; c.strokeStyle = ink; c.fillStyle = ink; c.lineCap = c.lineJoin = "round";
  const hatch = (clip, step, ang) => { c.save(); clip(); c.clip(); c.lineWidth = 2.2; c.beginPath(); for (let k = -300; k < 800; k += step) { c.moveTo(k, 0); c.lineTo(k + Math.tan(ang) * 160, 160); } c.stroke(); c.restore(); };
  // Liegestuhl
  c.lineWidth = 7; c.beginPath(); c.moveTo(70, 70); c.lineTo(150, 112); c.lineTo(330, 112); c.lineTo(440, 96); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(200, 112); c.lineTo(185, 150); c.moveTo(310, 112); c.lineTo(325, 150); c.moveTo(160, 150); c.lineTo(350, 150); c.stroke();
  // Beine
  const legs = () => { c.beginPath(); c.moveTo(300, 84); c.lineTo(430, 72); c.lineTo(432, 94); c.lineTo(300, 106); c.closePath(); };
  legs(); c.lineWidth = 5; c.stroke(); hatch(() => { c.beginPath(); c.rect(300, 90, 140, 20); }, 7, 0.5);
  c.beginPath(); c.ellipse(445, 78, 12, 16, 0.2, 0, 7); c.fill();
  // Oberkörper
  const body = () => { c.beginPath(); c.moveTo(150, 60); c.quadraticCurveTo(230, 52, 305, 80); c.lineTo(305, 108); c.quadraticCurveTo(220, 106, 140, 100); c.closePath(); };
  body(); c.lineWidth = 5; c.stroke(); hatch(() => { c.beginPath(); c.rect(140, 88, 170, 22); }, 6, 0.6);
  // Arm + Kette
  c.lineWidth = 9; c.beginPath(); c.moveTo(185, 74); c.quadraticCurveTo(225, 96, 262, 86); c.stroke();
  c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.arc(150, 72, 26, 0.4, 1.6); c.stroke(); c.setLineDash([]);
  // Kopf (Glatze) mit Schattenseite
  const head = () => { c.beginPath(); c.arc(112, 52, 40, 0, Math.PI * 2); };
  head(); c.lineWidth = 5; c.stroke(); hatch(() => { c.beginPath(); c.arc(112, 52, 40, Math.PI * 0.15, Math.PI * 1.05); c.closePath(); }, 6, -0.5);
  c.lineWidth = 2; c.beginPath(); c.arc(98, 36, 9, 3.6, 5.2); c.stroke(); // Glanz
  // Gesicht: zu, entspannt, leichtes Grinsen
  c.lineWidth = 4; c.beginPath(); c.arc(95, 46, 6, 0.2, Math.PI - 0.2); c.moveTo(121, 40); c.arc(115, 40, 6, 0.2, Math.PI - 0.2); c.stroke();
  c.beginPath(); c.arc(100, 64, 12, 0.1, 1.4); c.stroke();
  c.lineWidth = 3; c.setLineDash([2, 5]); c.beginPath(); c.arc(105, 68, 18, 0.2, 2.2); c.stroke(); c.setLineDash([]); // Stoppeln
  // Zzz
  c.font = "bold 30px 'Lilita One'"; c.fillText("z", 158, 30); c.font = "bold 22px 'Lilita One'"; c.fillText("z", 180, 14); }
const lupC = document.createElement("canvas"); lupC.width = 600; lupC.height = 240; const lupT = new THREE.CanvasTexture(lupC); lupT.colorSpace = THREE.SRGBColorSpace;
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.6), new THREE.MeshBasicMaterial({ map: lupT, transparent: true, depthTest: false, toneMapped: false })); s.renderOrder = 11; s.visible = false; ZONE.add(s); SIGNS.tat = s; }
function lupDraw() { const c = lupC.getContext("2d"); c.clearRect(0, 0, 600, 240); c.fillStyle = "#14080c"; c.beginPath(); c.roundRect(4, 4, 592, 232, 40); c.fill(); c.fillStyle = "#c99772"; c.beginPath(); c.roundRect(14, 14, 572, 212, 32); c.fill(); c.drawImage(tatC, 44, 40, 512, 160); lupT.needsUpdate = true; }
function tatDraw(u) { const q = Math.round(u * 60) / 60; if (q === tatLast) return; tatLast = q; const c = tatC.getContext("2d"); c.clearRect(0, 0, 512, 160); c.save(); c.beginPath(); c.rect(0, 0, 512 * q, 160); c.clip(); c.drawImage(tatFull, 0, 0); c.restore(); tatT.needsUpdate = true; lupDraw(); }
// ---------- Figuren ----------
const KONY = tagShadow(makeBlock({ seed: 123, top: "#f1c40f", pants: "#2c3446", shoe: "#f4f2ee", skin: "#c99772", hair: "#1a1410", hairStyle: "bald", chain: "#d8c070", scale: 0.6 }, ZONE));
const AMINA = tagShadow(makeBlock({ seed: 124, top: "#111114", sleeve: false, pants: "#1c1c22", shoe: "#111", skin: "#d9a582", hair: "#1a1410", hairStyle: "short", beard: true, brow: "#1a1410", scale: 0.62 }, ZONE));
{ const HRF = 0.7 / 1.35, y0 = 0.33, th0 = Math.acos(Math.min(1, (y0 + 0.12) / HRF)); const g = new THREE.SphereGeometry(HRF + 0.004, 32, 12, Math.PI / 2 - 0.62, 1.24, th0 - 0.12, 0.34);
  const TAT = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tatT, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); KONY.neck.children.find((o) => o.isGroup && o.scale.x > 1.2 && o.position.y > 0.5)?.add(TAT); KONY.tat = TAT; }
