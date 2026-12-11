// =====================================================================
// Video 45 „Kony vs. Tätowierer“: Stirn-Tattoo, Studio, Zimmer, Gym, Boxarena
// =====================================================================
[MYPL, MYSTAT.root, MEDAL, HAMMER, PAD, CHECK, FLOWERS, PLATE, STACK, BOOK, OPENBOOK, CRIB, RAIN, DINO].forEach((o) => { if (o) o.visible = false; });
CHUNKS.forEach((k) => (k.m.visible = false)); BILLS.forEach((b) => (b.visible = false));
const OLD = blocks.filter((c) => c !== LADY);
const mk = (o) => tagShadow(makeBlock(o, TOWN));
// ---------- Stirn-Tattoo: er selbst, liegend, mit Schattierung als Haaransatz ----------
const TATTEX = canvasTex(1024, 360, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(20,20,26,0.98)"); g.addColorStop(0.5, "rgba(26,26,32,0.9)"); g.addColorStop(0.78, "rgba(34,34,40,0.55)"); g.addColorStop(1, "rgba(40,40,48,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const r = mulberry32(9); for (let i = 0; i < 3000; i++) { const x = r() * w, y = h * (0.7 + r() * 0.3); c.fillStyle = `rgba(30,30,36,${0.5 * (1 - (y / h - 0.7) / 0.3)})`; c.fillRect(x, y, 3, 3); }
  c.save(); c.translate(w / 2, h * 0.45); c.scale(1.15, 1.15); c.lineJoin = "round"; c.lineWidth = 7; c.strokeStyle = "#d8d8dc"; const sk = "#e2c2a4";
  c.fillStyle = "#3a3a44"; c.beginPath(); c.ellipse(40, 8, 170, 36, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(190, -14, 170, 40, 18); c.fill(); c.stroke();
  c.fillStyle = "#f4f4f6"; c.beginPath(); c.ellipse(372, 6, 22, 26, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = sk; c.beginPath(); c.arc(-190, -2, 64, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = "#f2e0a0"; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-250 + i * 4, -32 + i * 12); c.lineTo(-296 - (i % 2) * 14, -42 + i * 15); c.lineTo(-244 + i * 3, -6 + i * 12); c.fill(); }
  c.fillStyle = "#101014"; c.beginPath(); c.arc(-172, -18, 8, 0, 7); c.arc(-172, 18, 8, 0, 7); c.fill(); c.strokeStyle = "#101014"; c.lineWidth = 6; c.beginPath(); c.arc(-150, 2, 15, -1.2, 1.2); c.stroke();
  c.fillStyle = sk; c.strokeStyle = "#d8d8dc"; c.lineWidth = 6; c.beginPath(); c.ellipse(-40, 46, 70, 16, 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = "#ffffff"; c.font = "700 34px 'Lilita One'"; c.fillText("z", -110, -70); c.font = "700 44px 'Lilita One'"; c.fillText("Z", -76, -102);
  c.restore();
  c.globalCompositeOperation = "destination-in"; const m = c.createLinearGradient(0, 0, w, 0); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(0.1, "rgba(0,0,0,1)"); m.addColorStop(0.9, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = m; c.fillRect(0, 0, w, h);
});
function foreheadTattoo(c) { const g = new THREE.SphereGeometry(HR * 1.012, 48, 16, Math.PI * 0.5 - 0.95, 1.9, Math.PI * 0.15, Math.PI * 0.23);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TATTEX, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = HC; c.neck.add(m); return m; }
// ---------- Kony: blonde Stachelhaare, Bärtchen, Ohrstecker, schwarzer Longsleeve ----------
const BLOND = M("#ecd88e", { roughness: 0.7 }), ROOT = M("#7a6848", { roughness: 0.9 });
function konyLook(c) {
  const n = c.neck; const hg = new THREE.Group(); hg.position.y = HC; n.add(hg);
  const capG = new THREE.SphereGeometry(HR * 1.03, 36, 14, 0, Math.PI * 2, 0, Math.PI * 0.3); const cp = new THREE.Mesh(capG, BLOND); cp.rotation.x = -0.6; hg.add(cp);
  const side = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.008, 36, 14, Math.PI * 0.9, Math.PI * 1.2, Math.PI * 0.2, Math.PI * 0.28), ROOT); hg.add(side);   // dunkel rasierte Seiten/hinten
  const r = mulberry32(77); for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, el = 0.95 + r() * 0.6; const d = V(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)); d.applyAxisAngle(V(1, 0, 0), -0.6);
    if (d.z > 0.45) continue; const k = new THREE.Mesh(new THREE.ConeGeometry(0.09 + r() * 0.04, 0.3 + r() * 0.16, 7), BLOND); k.position.copy(d.clone().multiplyScalar(HR * 0.98)); k.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V(0, 0.6, 0)).normalize()); hg.add(k); }
  const face = c.mouth.parent; const bm = M("#b8925a", { roughness: 0.9 });
  const mu = mm(ell(0.085, 0.01, 0.012), bm, 0, -0.145, fz(0, -0.145, -0.004)); face.add(mu);          // dünner Schnurrbart
  const go = mm(ell(0.07, 0.06, 0.05), M("#6a5034", { roughness: 0.9 }), 0, -0.36, fz(0, -0.36, 0.03)); face.add(go);   // Kinnbart
  for (const s of [-1, 1]) n.add(mm(ell(0.035, 0.035, 0.035), M("#e8eaee", { metalness: 0.9, roughness: 0.15 }), s * HR * 0.99, HC - 0.13, 0.03));   // Ohrstecker
  n.add(mm(ell(0.2, 0.14, 0.05), M("#3a3a44", { roughness: 0.9, transparent: true, opacity: 0.55 }), 0.12, 0.02, 0.27));   // Halstattoo
  c.tat = foreheadTattoo(c);
}
function sleevePrint(c, col = "#efe2c0") { c.arms.forEach((a) => { for (let k = 0; k < 4; k++) { const b = mm(ell(0.158, 0.035, 0.158), M(col, { roughness: 0.6 }), 0, -0.22 - k * 0.15, 0); b.rotation.z = (k % 2 ? 0.3 : -0.25); a.add(b); } }); }
function goldChain(c, col = "#e0b840") { const m = M(col, { metalness: 0.95, roughness: 0.2 }); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const fr = Math.cos(a) > 0 ? Math.cos(a) : 0; c.root.add(mm(ell(0.04, 0.04, 0.04, 8), m, Math.sin(a) * 0.36, 2.06 - fr * 0.34, Math.cos(a) * 0.3 + fr * 0.08)); } }
function gloves(c, col) { const gm = M(col, { roughness: 0.3 }); c.gl = c.arms.map((a) => { const g = new THREE.Group(); g.position.set(0, -0.98, 0.04); g.add(mm(ell(0.27, 0.3, 0.3), gm, 0, -0.05, 0.03)); g.add(mm(ell(0.17, 0.06, 0.17), M("#f4f2ee"), 0, 0.2, 0)); a.add(g); return g; }); }
function belly(c, col) { c.root.add(mm(ell(0.5, 0.46, 0.42), M(col, { roughness: 0.75 }), 0, 1.45, 0.06)); }
const KONY_O = { seed: 700, skin: "#f0c8a8", top: "#141418", pants: "#1c1c22", shoe: "#e8e8ea", hair: "#ecd88e", brow: "#a88a5a", hairStyle: "none", scale: 0.62 };
const KONY = mk(KONY_O); konyLook(KONY); sleevePrint(KONY);
{ const t = canvasTex(256, 64, (c, w, h) => { c.fillStyle = "#efe2c0"; c.font = "700 40px 'Lilita One'"; c.textAlign = "center"; c.fillText("DON'T PANIC", w / 2, 46); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.125), new THREE.MeshStandardMaterial({ map: t, transparent: true })); p.position.set(0, 1.42, TZ + 0.02); KONY.root.add(p); }
const KONYR = mk({ ...KONY_O, top: "#f0c8a8", sleeve: false, pants: "#d01c2a", shoe: "#f4f2ee" }); konyLook(KONYR); gloves(KONYR, "#d81e2c");
// ---------- Der Tätowierer: Glatze, roter Vollbart, Goldkette, weißes Skull-Shirt, kräftig ----------
const TATT_O = { seed: 710, skin: "#eab394", top: "#ecebe6", pants: "#2a2e36", shoe: "#111", hair: "#9a4a22", brow: "#8a4a22", hairStyle: "none", beard: true, mustache: true, scale: 0.68 };
const TATT = mk(TATT_O); TATT.wide = 1.14; belly(TATT, "#ecebe6"); goldChain(TATT);
{ const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3a3a40"; c.beginPath(); c.arc(128, 110, 70, Math.PI, 0); c.lineTo(198, 150); c.lineTo(170, 170); c.lineTo(170, 200); c.lineTo(86, 200); c.lineTo(86, 170); c.lineTo(58, 150); c.closePath(); c.fill();
    c.fillStyle = "#ecebe6"; c.beginPath(); c.arc(100, 122, 18, 0, 7); c.arc(156, 122, 18, 0, 7); c.fill(); c.beginPath(); c.moveTo(128, 140); c.lineTo(118, 160); c.lineTo(138, 160); c.fill(); c.fillStyle = "#3a3a40"; c.font = "700 40px 'Lilita One'"; c.textAlign = "center"; c.fillText("INK", 128, 52); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ map: t, transparent: true })); p.position.set(0.12, 1.45, TZ + 0.12); TATT.root.add(p); }
const TATTR = mk({ ...TATT_O, top: "#eab394", sleeve: false, pants: "#1f4ad8", shoe: "#111" }); TATTR.wide = 1.14; belly(TATTR, "#eab394"); goldChain(TATTR); gloves(TATTR, "#2350e0");
for (const c of [TATT, TATTR]) for (const a of c.arms) for (let k = 0; k < 3; k++) { if (c === TATT && k < 1) continue; a.add(mm(ell(0.153, 0.05, 0.153), M("#4a5060", { roughness: 0.8, transparent: true, opacity: 0.6 }), 0, -0.3 - k * 0.17, 0)); }   // Arm-Tattoos
// Ringrichter + Fans
const REF = mk({ seed: 720, top: "#f4f2ee", pants: "#111114", bowtie: "#111114", skin: "#e8b896", hair: "#9a9a9a", hairStyle: "short", mustache: true, scale: 0.6 });
const FANS = Array.from({ length: 40 }, (_, i) => mk(randomLook(760 + i, { scale: 0.56 + (i % 3) * 0.02 })));
// ---------- Räume unter der Welt ----------
// Tattoo-Studio (x 80)
const STUDIO = room(80, 7, 6, 3.2, M("#3a3c42", { roughness: 0.8 }), M("#6a6d74", { roughness: 0.9, side: THREE.DoubleSide }));
{ const lm = M("#151518", { roughness: 0.35 }); plain(0.8, 0.12, 2.0, lm, 1.6, 0.75, -0.5, STUDIO); plain(0.1, 0.75, 0.1, M("#888"), 1.6, 0.37, -0.5, STUDIO); plain(0.8, 0.6, 0.12, lm, 1.6, 1.05, -1.45, STUDIO);   // Liege
  const sg = signMesh("TATTOO", 2.2, 0.6, "#111", "#ff3d9a", 120); sg.position.set(-1.2, 2.3, -2.97); STUDIO.add(sg); const gl2 = glow("#ff3d9a", 3.0, 0.35); gl2.position.set(-1.2, 2.3, -2.7); STUDIO.add(gl2);
  const mi = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), new THREE.MeshStandardMaterial({ color: "#c8d8e4", metalness: 0.9, roughness: 0.06 })); mi.position.set(-3.47, 1.55, 0.6); mi.rotation.y = Math.PI / 2; STUDIO.add(mi);
  plain(0.7, 0.8, 0.5, M("#f4f2ee", { roughness: 0.3 }), -3.1, 0.4, 2.0, STUDIO);
  for (const [x, txt] of [[0.6, "NO LUCK"], [2.3, "INK"]]) { const p = signMesh(txt, 0.9, 1.15, "#f4f2ee", "#151515", 110, { border: "#151515" }); p.position.set(x, 1.8, -2.97); STUDIO.add(p); } }
// Tattoomaschine (für die Hand des Tätowierers)
const TMACH = new THREE.Group(); { const mm2 = M("#2a2a30", { metalness: 0.8, roughness: 0.3 }); const a = box(0.08, 0.3, 0.08, mm2, 0.02); TMACH.add(a); const b = box(0.12, 0.1, 0.14, M("#c0392b", { metalness: 0.5, roughness: 0.3 }), 0.03); b.position.y = 0.1; TMACH.add(b); const n = cyl(0.008, 0.008, 0.12, M("#ddd", { metalness: 1 }), 6); n.position.y = -0.2; TMACH.add(n); TOWN.add(TMACH); }
// Konys Zimmer (x 120): LED, Ringlicht, Handy auf Stativ
const KROOM = room(120, 6, 6, 3.0, M("#4a3a5a", { roughness: 0.9 }), M("#2a2440", { roughness: 0.9, side: THREE.DoubleSide }));
{ const led = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.05, 0.05), NEON("#b04bff", 2.4)); led.position.set(0, 2.95, -2.95); KROOM.add(led); const led2 = led.clone(); led2.rotation.y = Math.PI / 2; led2.position.set(-2.95, 2.95, 0); KROOM.add(led2);
  plain(2.0, 0.5, 1.4, M("#e8e2f4"), -1.6, 0.25, -2.2, KROOM); const pst = signMesh("SHEESH", 1.6, 0.9, "#ff2bd6", "#ffffff", 120); pst.position.set(1.2, 1.9, -2.97); KROOM.add(pst);
  const rl = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 40), NEON("#fff6e8", 1.6)); rl.position.set(0, 1.55, 1.3); rl.rotation.y = Math.PI; KROOM.add(rl); plain(0.04, 1.5, 0.04, M("#222"), 0, 0.75, 1.3, KROOM);
  const ph = box(0.12, 0.22, 0.02, M("#111"), 0.02); ph.position.set(0, 1.55, 1.3); KROOM.add(ph); const kl = new THREE.PointLight("#ffe8d0", 0.6, 6, 1.5); kl.position.set(0, 1.6, 1.1); KROOM.add(kl); }
// Gym (x 160): Sandsack mit Konys Gesicht
const GYM = room(160, 8, 7, 3.6, M("#3a4a3a", { roughness: 0.9 }), M("#8a8f86", { roughness: 0.9, side: THREE.DoubleSide }));
const BAGFACE = canvasTex(512, 512, (c, w, h) => { c.fillStyle = "#8a1a22"; c.fillRect(0, 0, w, h); c.strokeStyle = "#151515"; c.lineWidth = 14; c.fillStyle = "#f0c8a8"; c.beginPath(); c.arc(256, 260, 150, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#ecd88e"; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(130 + i * 40, 150); c.lineTo(150 + i * 40, 60); c.lineTo(175 + i * 40, 150); c.fill(); c.stroke(); }
  c.fillStyle = "#222"; c.fillRect(150, 150, 212, 50); c.fillStyle = "#151515"; c.beginPath(); c.arc(205, 255, 16, 0, 7); c.arc(307, 255, 16, 0, 7); c.fill(); c.beginPath(); c.arc(256, 330, 50, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = "#ffffff"; c.font = "700 70px 'Lilita One'"; c.textAlign = "center"; c.fillText("KONY", 256, 480); });
const BAG = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.6, 28), [new THREE.MeshStandardMaterial({ map: BAGFACE, roughness: 0.6 }), M("#8a1a22"), M("#8a1a22")]); b.rotation.y = Math.PI; b.position.y = -0.95; BAG.add(b); BAG.add(cyl(0.015, 0.015, 0.9, M("#888", { metalness: 0.9 }), 6)); BAG.position.set(0, 2.6, -0.6); GYM.add(BAG); }
BAG.face = BAG.children[0].material[0]; BAG.facemap = BAGFACE;
{ const s = signMesh("NO PAIN NO GAIN", 3.4, 0.6, "#151515", "#ffe14a", 90); s.position.set(0, 2.6, -3.47); GYM.add(s); plain(4, 0.05, 3, M("#2a5ad8", { roughness: 0.9 }), 0, 0.03, 0.4, GYM, false); }
[STUDIO, KROOM, GYM].forEach((g) => g.children.forEach((o) => { if (o.isPointLight && o.intensity > 10) { o.intensity = 9; o.position.z = 0.6; } }));
// ---------- Boxarena (x 300, unter der Welt) ----------
const AX = 300, AY = -200, RH = 1.1;
const SROWS = 18, sD = (row) => 7.2 + row * 1.05, sH = (row) => row * 0.6;   // Tribünenreihe: Abstand, Sitzhöhe über 0.5   // Ringboden-Höhe
const ARENA = new THREE.Group(); ARENA.position.set(AX, AY, 0); TOWN.add(ARENA);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M("#121218", { roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; ARENA.add(fl);
  const wm = M("#0b0b12", { roughness: 1, side: THREE.DoubleSide }); for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 22), wm); w.position.set(Math.sin(k * Math.PI / 2) * 30, 11, Math.cos(k * Math.PI / 2) * 30); w.rotation.y = k * Math.PI / 2 + Math.PI; ARENA.add(w); }
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), wm); ce.rotation.x = Math.PI / 2; ce.position.y = 22; ARENA.add(ce);
  // Ring
  const canvasT = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = "#1d3fb8"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.arc(w / 2, h / 2, 300, 0, 7); c.fill(); c.textAlign = "center"; c.font = "700 120px 'Lilita One'";
    c.fillStyle = "#ff3a4a"; c.fillText("KONY", w / 2, h / 2 - 40); c.fillStyle = "#ffffff"; c.font = "700 80px 'Lilita One'"; c.fillText("VS", w / 2, h / 2 + 50); c.fillStyle = "#7fb0ff"; c.font = "700 110px 'Lilita One'"; c.fillText("TÄTOWIERER", w / 2, h / 2 + 160); });
  const top = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 6.4), [M("#111"), M("#111"), new THREE.MeshStandardMaterial({ map: canvasT, roughness: 0.8 }), M("#111"), M("#111"), M("#111")]); top.position.y = RH - 0.06; top.receiveShadow = true; ARENA.add(top);
  const apron = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.font = "700 84px 'Lilita One'"; c.textAlign = "center"; c.fillText("BOX-ABEND  ★  BOX-ABEND", w / 2, 95); });
  for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, RH - 0.12), new THREE.MeshStandardMaterial({ map: apron })); p.position.set(Math.sin(k * Math.PI / 2) * 3.2, (RH - 0.12) / 2, Math.cos(k * Math.PI / 2) * 3.2); p.rotation.y = k * Math.PI / 2; ARENA.add(p); }
  const postC = ["#d81e2c", "#f4f2ee", "#2350e0", "#f4f2ee"]; const P = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
  P.forEach(([x, z], i) => { const p = cyl(0.09, 0.09, 1.6, M("#c8ccd2", { metalness: 0.8, roughness: 0.3 }), 10); p.position.set(x, RH + 0.8, z); ARENA.add(p); const pad = box(0.26, 1.3, 0.26, M(postC[(i + 1) % 4], { roughness: 0.5 }), 0.05); pad.position.set(x, RH + 0.75, z); ARENA.add(pad); });
  const ropeC = ["#d81e2c", "#f4f2ee", "#2350e0"]; for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const a = P[k], b = P[(k + 1) % 4]; const r = cyl(0.035, 0.035, 6, M(ropeC[j], { roughness: 0.4 }), 8); r.position.set((a[0] + b[0]) / 2, RH + 0.42 + j * 0.42, (a[1] + b[1]) / 2); if (a[1] === b[1]) r.rotation.z = Math.PI / 2; else r.rotation.x = Math.PI / 2; ARENA.add(r); }
  // Tribünen
  // Riesentribüne: 18 Reihen pro Seite, stufenweise ansteigend
  for (let k = 0; k < 4; k++) for (let row = 0; row < SROWS; row++) { const d = sD(row); const s = box(2 * d + 1.2, sH(row) + 0.5, 1.1, M(row % 2 ? "#1c1c26" : "#22222e"), 0.02); s.position.set(Math.sin(k * Math.PI / 2) * d, (sH(row) + 0.5) / 2, Math.cos(k * Math.PI / 2) * d); s.rotation.y = k * Math.PI / 2; ARENA.add(s); }
  for (let k = 0; k < 4; k++) { const L = new THREE.PointLight("#ffd0a8", 40, 30, 1.2); L.position.set(Math.sin(k * Math.PI / 2) * 17, 13, Math.cos(k * Math.PI / 2) * 17); ARENA.add(L); }
  // Licht-Traverse + Scheinwerfer
  const tr = box(8, 0.3, 8, M("#2a2a30", { metalness: 0.7 })); tr.position.y = 7.5; ARENA.add(tr);
  for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [3.6, 3.6], [-3.6, 3.6]]) { const g = glow("#fff4dc", 2.2, 0.9); g.position.set(x, 7.2, z); ARENA.add(g); const sl = new THREE.SpotLight("#fff2dc", 14, 20, 0.55, 0.5, 1.2); sl.position.set(x, 7.2, z); sl.target.position.set(0, RH, 0); ARENA.add(sl); ARENA.add(sl.target); }
  const ringL = new THREE.PointLight("#fff2dc", 6, 12, 1.2); ringL.position.set(0, 5, 0); ARENA.add(ringL); for (let k = 0; k < 4; k++) { const L = new THREE.PointLight("#ffd8b0", 14, 18, 1.2); L.position.set(Math.sin(k * Math.PI / 2) * 9, 5, Math.cos(k * Math.PI / 2) * 8); ARENA.add(L); }
  // Leinwand
  const scr = signMesh("KONY  VS  TÄTOWIERER", 12, 2.2, "#0b0b18", "#ffe14a", 64, { border: "#ff2bd6" }); scr.position.set(0, 10, -29.8); ARENA.add(scr);
  const scr2 = scr.clone(); scr2.position.set(0, 10, 29.8); scr2.rotation.y = Math.PI; ARENA.add(scr2);
  // Handylichter im Publikum
  const r = mulberry32(5); for (let i = 0; i < 320; i++) { const k = Math.floor(r() * 4), row = Math.floor(r() * SROWS), d = sD(row) + 0.2, off = (r() - 0.5) * 2 * d * 0.9; const g = glow(r() > 0.5 ? "#ffffff" : "#bfe0ff", 0.18, 0.9); const a = k * Math.PI / 2;
    g.position.set(Math.sin(a) * d + Math.cos(a) * off, 1.9 + sH(row), Math.cos(a) * d - Math.sin(a) * off); ARENA.add(g); } }
const RINGC = V(AX, AY + RH, 0);
// Gong / Glocke
const BELL = new THREE.Group(); { const b = cyl(0.22, 0.22, 0.08, M("#d8b040", { metalness: 0.9, roughness: 0.2 }), 24); b.rotation.x = Math.PI / 2; BELL.add(b); BELL.position.set(AX + 4.2, AY + 1.6, 3.6); TOWN.add(BELL); }
// Treffer-Sterne
const STAR = []; { const t = canvasTex(256, 256, (c, w, h) => { c.translate(128, 128); c.fillStyle = "#fff6a0"; c.strokeStyle = "#ff8a00"; c.lineWidth = 10; c.beginPath(); for (let i = 0; i < 16; i++) { const r2 = i % 2 ? 50 : 120, a = (i / 16) * Math.PI * 2; c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } c.closePath(); c.fill(); c.stroke(); });
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.visible = false; TOWN.add(s); STAR.push(s); } }
// Schweiß-/Spucke-Tropfen
const SWEATD = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshStandardMaterial({ color: "#cfeaff", roughness: 0.05, transparent: true, opacity: 0.85 })); d.visible = false; TOWN.add(d); SWEATD.push(d); }
// POV-Handschuhe (vor der Kamera)
const POVG = [0, 1].map(() => { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#d81e2c", roughness: 0.3 }); g.add(mesh(new THREE.SphereGeometry(0.13, 24, 18).scale(1, 1.05, 1.2), m)); const cf = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 16), M("#f4f2ee")); cf.rotation.x = Math.PI / 2; cf.position.z = 0.17; g.add(cf); g.mat = m; g.visible = false; TOWN.add(g); return g; });
// großes Handy (Insert) mit LIVE-Bildschirm
const LIVETEX = (views) => canvasTex(360, 640, (c, w, h) => { c.fillStyle = "#1b1530"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a2a5a"; c.beginPath(); c.arc(w / 2, 300, 110, 0, 7); c.fill(); c.fillStyle = "#ecd88e"; c.beginPath(); c.arc(w / 2, 240, 90, Math.PI, 0); c.fill();
  c.fillStyle = "#f0c8a8"; c.beginPath(); c.arc(w / 2, 300, 90, 0, 7); c.fill(); c.fillStyle = "#222"; c.fillRect(w / 2 - 70, 230, 140, 30); c.fillStyle = "#141418"; c.fillRect(w / 2 - 130, 400, 260, 240);
  c.fillStyle = "#e2232b"; c.beginPath(); c.roundRect(20, 20, 110, 48, 10); c.fill(); c.fillStyle = "#fff"; c.font = "700 36px 'Lilita One'"; c.fillText("LIVE", 38, 57); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(140, 20, 200, 48, 10); c.fill(); c.fillStyle = "#fff"; c.font = "700 32px 'Lilita One'"; c.fillText("👁 " + views, 152, 55);
  c.font = "700 26px 'Lilita One'"; ["W Kony 🔥", "bro ist cooked 💀", "wallah billah", "SCHIEF?? 😂"].forEach((m2, i) => { c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(16, 470 + i * 40, 300, 34); c.fillStyle = "#fff"; c.fillText(m2, 24, 496 + i * 40); }); });
const PHONEB = new THREE.Group(); { PHONEB.add(box(0.36, 0.66, 0.03, M("#111", { roughness: 0.3 }), 0.04)); PHONEB.scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.6), new THREE.MeshBasicMaterial({ map: LIVETEX("2.000.000") })); PHONEB.scr.position.z = 0.017; PHONEB.add(PHONEB.scr); TOWN.add(PHONEB); PHONEB.visible = false; }

// ---------- Ausverkauft: Publikum als Instanzen (Körper, Kopf, hochgerissener Arm) ----------
const CROWD = (() => { const r = mulberry32(77), P = [];
  for (let k = 0; k < 4; k++) for (let row = 0; row < SROWS; row++) { const d = sD(row), n = Math.floor((2 * d) / 0.62); for (let j = 0; j < n; j++) { const off = -d + (j + 0.5) * (2 * d / n) + (r() - 0.5) * 0.12;
    if (row < 3 && Math.abs(off) < 5.4) continue; if (r() < 0.04) continue; P.push({ k, row, off, d: d + 0.1, ph: r() * 6.28, arm: r() < 0.45, s: 0.85 + r() * 0.25 }); } }
  const N = P.length, cols = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#e67e22", "#f1c40f", "#e84393", "#f4f2ee", "#111114", "#ff6b81", "#00a8cc", "#d81e2c", "#2350e0"], skins = ["#f2c9a0", "#e0ac84", "#c68a62", "#8d5a3c", "#f5d5b8"];
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, 0.3, 4, 10), new THREE.MeshStandardMaterial({ roughness: 0.8 }), N);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.6 }), N);
  const arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 0.36, 3, 6), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N);
  const c = new THREE.Color(); P.forEach((p, i) => { body.setColorAt(i, c.set(cols[Math.floor(r() * cols.length)])); const sk = skins[Math.floor(r() * skins.length)]; head.setColorAt(i, c.set(sk)); arm.setColorAt(i, c.set(sk)); });
  [body, head, arm].forEach((m) => { m.frustumCulled = false; ARENA.add(m); });
  const o = new THREE.Object3D();
  function update(t, hype) { P.forEach((p, i) => { const a = p.k * Math.PI / 2, x = Math.sin(a) * p.d + Math.cos(a) * p.off, z = Math.cos(a) * p.d - Math.sin(a) * p.off, y0 = 0.5 + sH(p.row);
      const j = Math.abs(Math.sin(t * (hype ? 7 : 2.2) + p.ph)) * (hype ? 0.16 : 0.03);
      o.rotation.set(0, a + Math.PI, 0); o.scale.setScalar(p.s); o.position.set(x, y0 + 0.36 * p.s + j, z); o.updateMatrix(); body.setMatrixAt(i, o.matrix);
      o.position.set(x, y0 + 0.78 * p.s + j, z); o.updateMatrix(); head.setMatrixAt(i, o.matrix);
      const up = hype || p.arm; o.position.set(x + Math.cos(a) * 0.2 * p.s, y0 + (up ? 0.86 : 0.4) * p.s + j, z - Math.sin(a) * 0.2 * p.s); o.rotation.set(0, a + Math.PI, up ? Math.sin(t * 6 + p.ph) * 0.3 : 0.2); o.updateMatrix(); arm.setMatrixAt(i, o.matrix); });
    [body, head, arm].forEach((m) => (m.instanceMatrix.needsUpdate = true)); }
  return { update, N }; })();
// ---------- Ringgirl mit RUNDE-2-Schild ----------
const RGIRL = mk({ seed: 730, skin: "#eebc98", top: "#ff3d7f", pants: "#14141a", shoe: "#f4f2ee", hair: "#3a2216", brow: "#3a2216", hairStyle: "long", scale: 0.6 });
for (const s of [-1, 1]) { const e = mm(ell(0.05, 0.05, 0.05), M("#ffd760", { metalness: 0.9, roughness: 0.2 }), s * HR * 0.99, HC - 0.2, 0); RGIRL.neck.add(e); }
{ const lips = mm(ell(0.085, 0.03, 0.02), M("#d81e5a", { roughness: 0.4 }), 0, -0.2, fz(0, -0.2, 0.0)); RGIRL.mouth.parent.add(lips); RGIRL.lips = lips; }
const SIGN = new THREE.Group(); { const t = canvasTex(512, 300, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ff3d7f"; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = "#111"; c.font = "700 70px 'Lilita One'"; c.textAlign = "center"; c.fillText("RUNDE", w / 2, 120); c.fillStyle = "#e2232b"; c.font = "700 150px 'Lilita One'"; c.fillText("2", w / 2, 262); });
  SIGN.add(box(0.95, 0.56, 0.03, M("#f4f2ee"), 0.02)); for (const z of [0.017, -0.017]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.52), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); p.position.z = z; if (z < 0) p.rotation.y = Math.PI; SIGN.add(p); } SIGN.visible = false; TOWN.add(SIGN); }
// ---------- Konys Handy für den Gimble Walk (Bildschirm zeigt Aufnahme) ----------
const KPHONE = new THREE.Group(); { KPHONE.add(box(0.2, 0.38, 0.03, M("#111", { roughness: 0.3 }), 0.03)); const t = canvasTex(128, 240, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a4a6a"); g.addColorStop(1, "#1a1a2a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ff2b3a"; c.beginPath(); c.arc(24, 24, 11, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 22px 'Lilita One'"; c.fillText("REC", 42, 32); c.fillStyle = "#f0c8a8"; c.beginPath(); c.arc(64, 140, 40, 0, 7); c.fill(); c.fillStyle = "#ecd88e"; c.fillRect(30, 92, 68, 18); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.35), new THREE.MeshBasicMaterial({ map: t })); sc.position.z = 0.017; KPHONE.add(sc); const lens = mm(ell(0.025, 0.025, 0.01), M("#333", { metalness: 0.8 }), 0.05, 0.14, -0.018); KPHONE.add(lens); KPHONE.visible = false; TOWN.add(KPHONE); }
