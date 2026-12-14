// =====================================================================
// Video 50 „In dieser Stadt geht keiner ins Gym“ – Sofa-Stadt, Gym-Halle (eigentlich Umzugslager), Koloss, Chef
// =====================================================================
NOMEN.visible = false; BOARDM.visible = false; VBAN.visible = false; ITIE.visible = false;
const BAECKER = mk({ seed: 910, top: "#f4f2ee", pants: "#3a3a42", skin: "#e8b890", hair: "#3a2416", hairStyle: "short", beard: true, scale: 0.64 }); apron(BAECKER, "#ffffff");
const NACHBAR = mk({ seed: 920, top: "#8a5a2b", pants: "#4a4a52", skin: "#d9a57c", hair: "#9a9a9a", hairStyle: "short", scale: 0.63 });
const LAZY = Array.from({ length: 16 }, (_, i) => mk(randomLook(950 + i, { scale: 0.56 + (i % 4) * 0.02 })));
// ---------- Requisiten ----------
function sofa(col, x, z, ry) { const g = new THREE.Group(); const m = M(col, { roughness: 0.9 }); g.position.set(x, 0, z); g.rotation.y = ry;
  const s = box(2.0, 0.45, 0.9, m, 0.12); s.position.y = 0.35; g.add(s); const b = box(2.0, 0.85, 0.28, m, 0.1); b.position.set(0, 0.78, -0.4); g.add(b);
  for (const k of [-1, 1]) { const a = box(0.28, 0.62, 0.9, m, 0.1); a.position.set(k * 1.0, 0.52, 0); g.add(a); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); TOWN.add(g); return g; }
const SEAT = 0.58;
function doener() { const g = new THREE.Group(); const w = cyl(0.1, 0.045, 0.32, M("#efd8a0", { roughness: 0.8 }), 14); g.add(w);
  const f = sph(0.085, M("#8a4a26", { roughness: 0.8 }), 12); f.position.y = 0.15; f.scale.set(1, 0.6, 1); g.add(f); const s = sph(0.06, M("#4caf50"), 10); s.position.set(0.03, 0.18, 0.02); g.add(s); g.rotation.x = -0.4; return g; }
const croissant = () => { const c = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.06, 10, 18, Math.PI * 1.25), M("#d8903a", { roughness: 0.6 })); c.rotation.z = 0.6; return c; };
// Sofas entlang der Straße, auf jedem einer mit Döner
const SOFAS = []; const SOFC = ["#c0392b", "#2e86c1", "#8e44ad", "#16a085", "#e67e22", "#7a6a4a", "#30336b", "#e84393"];
for (let i = 0; i < 8; i++) SOFAS.push({ g: sofa(SOFC[i], -38 + i * 6.5, 13.9, Math.PI), c: LAZY[i] });
for (let i = 0; i < 8; i++) SOFAS.push({ g: sofa(SOFC[(i + 3) % 8], -41 + i * 6.5 + (i > 5 ? 4 : 0), 1.0, 0), c: LAZY[8 + i] });
SOFAS.forEach((s) => handProp(s.c, 1, doener(), 0, -1.08, 0.14));
const BAEP = V(-6.5, 0, 13.9), NACP = V(9.5, 0, 13.9);
sofa("#f4d6a0", BAEP.x, BAEP.z, Math.PI); const NSOFA = sofa("#6a7a4a", NACP.x, NACP.z, Math.PI);
handProp(BAECKER, 1, croissant(), 0, -1.1, 0.16);
// Wurzeln: Nachbar ist mit dem Sofa verwachsen
{ const r = mulberry32(5); for (let i = 0; i < 9; i++) { const l = 0.7 + r() * 0.8; const c = cyl(0.05, 0.09, l, M("#6a4a26", { roughness: 0.95 }), 8); const a = r() * Math.PI * 2;
  c.position.set(Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.45); c.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); NSOFA.add(c); } }
// Sporttasche
const BAG = new THREE.Group(); { const b = box(0.75, 0.36, 0.36, M("#1d1f26", { roughness: 0.6 }), 0.12); BAG.add(b); const s = box(0.77, 0.08, 0.38, M("#39ff88", { roughness: 0.5 }), 0.03); BAG.add(s); const h = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 16, Math.PI), M("#111")); h.position.y = 0.17; BAG.add(h); }
handProp(ICH, 0, BAG, 0, -1.3, 0);
// Gym-Eingang (vor der Bibliothek): Schild, Digitaluhr 05:00, Sonnenaufgang dahinter
{ const s = signMesh("GYM 24/7", 7.2, 1.3, "#111318", "#39ff88", 120, { neon: true, glow: "#39ff88", border: "#39ff88" }); s.position.set(22, 4.6, 0.12); TOWN.add(s);
  const c = signMesh("05:00", 2.0, 0.62, "#0a0a0c", "#ff3030", 150, { neon: true, glow: "#ff2020" }); c.position.set(22, 3.62, 0.14); TOWN.add(c); }
const SUNRISE = glow("#ffb347", 34, 1); SUNRISE.position.set(22, 30, -6); SUNRISE.scale.setScalar(16); TOWN.add(SUNRISE); SUNRISE.visible = false;
// ---------- Gym-Halle (unter der Erde, x = 600) ----------
const GX = 600, G3 = (x, y, z) => V(GX + x, UGY + y, z);
const rubTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#2b2e35"; c.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.06})`; c.fillRect(r() * w, r() * h, 2, 2); } c.strokeStyle = "#1c1e24"; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, [12, 18]);
const HALL = room(GX, 26, 40, 9, new THREE.MeshStandardMaterial({ map: rubTex, roughness: 0.85 }), M("#dfe3ea", { roughness: 0.9, side: THREE.DoubleSide }));
for (let i = 0; i < 6; i++) for (const x of [-6, 6]) { const p = box(3.2, 0.12, 1.0, NEON("#ffffff", 1.4)); p.position.set(x, 8.9, -16 + i * 6.5); HALL.add(p); }
for (const [x, z] of [[-6, -12], [6, -12], [-6, 4], [6, 4]]) { const L = new THREE.PointLight("#f2f6ff", 26, 22, 1.2); L.position.set(x, 8.2, z); HALL.add(L); }
{ const s = signMesh("NO PAIN NO GAIN", 12, 1.6, "#111318", "#ffe14a", 110); s.position.set(0, 6.2, -19.9); HALL.add(s);
  const l = signMesh("LAGER 3", 3.2, 0.9, "#f4f2ee", "#555", 110); l.position.set(-12.9, 5.4, -6); l.rotation.y = Math.PI / 2; HALL.add(l);
  for (let i = 0; i < 5; i++) { const st = box(26, 0.04, 0.12, M("#ffe14a"), 0); st.position.set(0, 0.02, -18 + i * 9); HALL.add(st); } }
// Kartons (Etikett „ZERBRECHLICH – KÜCHE“)
const cardTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c99a5e"; c.fillRect(0, 0, w, h); c.fillStyle = "#e0c08a"; c.fillRect(0, h * 0.44, w, h * 0.12);
  c.fillStyle = "#b02020"; c.font = "700 44px 'Lilita One'"; c.textAlign = "center"; c.fillText("ZERBRECHLICH", w / 2, 80); c.fillStyle = "#1a1a1a"; c.font = "700 54px 'Lilita One'"; c.fillText("– KÜCHE –", w / 2, 210);
  c.strokeStyle = "#b02020"; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 98); c.lineTo(196, 98); c.stroke(); });
const cardM = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.9 });
const carton = (s) => { const b = box(s, s, s, cardM, 0.01); b.castShadow = true; return b; };
// „Hantel“ = zwei Kartons an einer Stange
function hantel(s = 0.32) { const g = new THREE.Group(); const h = cyl(0.04, 0.04, s * 2.6, M("#8a8f98", { metalness: 0.7, roughness: 0.35 }), 10); h.rotation.z = Math.PI / 2; g.add(h);
  for (const k of [-1, 1]) { const b = carton(s); b.position.x = k * s * 1.05; g.add(b); } return g; }
{ const rack = new THREE.Group(); rack.position.set(-8, 0, -8); HALL.add(rack); plain(5.2, 0.1, 0.9, M("#3a3e46"), 0, 0.55, 0, rack); plain(5.2, 0.1, 0.9, M("#3a3e46"), 0, 1.15, 0, rack);
  for (const x of [-2.5, 2.5]) plain(0.1, 1.3, 0.9, M("#3a3e46"), x, 0.65, 0, rack);
  for (let i = 0; i < 5; i++) for (const y of [0.78, 1.38]) { const h = hantel(0.22 + (i % 3) * 0.03); h.position.set(-2 + i * 1.0, y, 0); rack.add(h); } }
const HERO_H = hantel(0.42); HERO_H.position.set(1.8, 0.21, 1.4); HERO_H.rotation.y = 0.35; HALL.add(HERO_H);
// Bankdrücken
const BENCHG = new THREE.Group(); HALL.add(BENCHG); { plain(0.55, 0.14, 1.7, M("#c0262d", { roughness: 0.5 }), 0, 0.5, 0, BENCHG); for (const z of [-0.6, 0.6]) plain(0.3, 0.45, 0.3, M("#3a3e46"), 0, 0.22, z, BENCHG);
  for (const x of [-0.75, 0.75]) plain(0.1, 1.6, 0.1, M("#3a3e46"), x, 0.8, -0.65, BENCHG); }
const BAR = new THREE.Group(); { const b = cyl(0.035, 0.035, 2.2, M("#c8ccd4", { metalness: 0.8, roughness: 0.3 }), 10); b.rotation.z = Math.PI / 2; BAR.add(b);
  for (const k of [-1, 1]) for (const [x, r] of [[0.85, 0.34], [0.95, 0.26]]) { const p = cyl(r, r, 0.07, M("#1a1a1e", { roughness: 0.5 }), 24); p.rotation.z = Math.PI / 2; p.position.x = k * x; BAR.add(p); } }
ICH.root.add(BAR); BAR.visible = false;
// Laufbänder = Förderbänder mit Kartons
const BELTS = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set(6 + i * 1.9, 0, -6); HALL.add(g);
  plain(1.0, 0.3, 3.2, M("#3a3e46"), 0, 0.15, 0, g); plain(0.86, 0.04, 3.1, M("#15161a", { roughness: 0.9 }), 0, 0.32, 0, g);
  for (const x of [-0.45, 0.45]) plain(0.07, 1.3, 0.07, M("#3a3e46"), x, 0.95, -1.4, g); plain(1.0, 0.35, 0.12, M("#2a2d33"), 0, 1.55, -1.45, g);
  const scr = signMesh("FÖRDERN", 0.8, 0.25, "#0b2a14", "#39ff88", 90, { neon: true }); scr.position.set(0, 1.56, -1.38); g.add(scr);
  const bx = [0, 1, 2].map(() => { const b = carton(0.42); g.add(b); return b; }); BELTS.push(bx); }
// Waschmaschinen
function wama() { const g = new THREE.Group(); const b = box(0.85, 0.85, 0.8, M("#f4f4f6", { roughness: 0.35 }), 0.06); g.add(b); const d = cyl(0.27, 0.27, 0.04, M("#7a8aa0", { roughness: 0.1, metalness: 0.4 }), 24); d.rotation.x = Math.PI / 2; d.position.set(0, -0.05, 0.41); g.add(d);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 8, 24), M("#c8ccd4", { metalness: 0.6 })); r.position.set(0, -0.05, 0.42); g.add(r); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
const WAMAS = [0, 1, 2].map(() => wama());
// ---------- Der Koloss ----------
const KOLOSS = mk({ seed: 970, top: "#f4f2ee", pants: "#2a2a30", shoe: "#111", skin: "#c99772", hair: "#1a1410", hairStyle: "bald", sleeve: false, print: 0, scale: 0.9 });
{ const k = KOLOSS; k.root.children.forEach((o) => { if (!o.isMesh) return; if (Math.abs(o.position.y - 1.58) < 0.01) o.scale.set(2.2, 1.25, 1.6); if (Math.abs(o.position.y - 1.08) < 0.01) o.scale.set(1.75, 1.1, 1.45); });
  k.arms.forEach((a) => { a.position.x *= 2.15; a.position.y = 2.2; a.scale.set(2.0, 1.1, 2.0); }); k.legs.forEach((l) => { l.position.x *= 1.7; l.scale.set(1.8, 1, 1.8); });
  k.neck.position.y = 2.42; k.neck.scale.setScalar(0.5);
  const ch = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 28), M("#e0b04a", { metalness: 0.9, roughness: 0.25 })); ch.position.set(0, 2.12, 0.42); ch.rotation.x = -1.0; k.root.add(ch); }
function shades(c) { const f = c.mouth.parent; const m = M("#0b0b0e", { roughness: 0.15, metalness: 0.4 });
  for (const s of [-1, 1]) { const l = mm(ell(0.11, 0.075, 0.03), m, s * 0.17, 0.05, fz(s * 0.17, 0.05, -0.02)); f.add(l); } const b = mm(ell(0.07, 0.015, 0.02), m, 0, 0.09, fz(0, 0.09, -0.02)); f.add(b); }
shades(KOLOSS);
const bucketTex = canvasTex(512, 160, (c, w, h) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a1a1a"; c.font = "700 92px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("EIWEISS", w / 4, h / 2 + 6); c.fillText("EIWEISS", w * 3 / 4, h / 2 + 6); });
const BUCKET = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.46, 24), new THREE.MeshStandardMaterial({ map: bucketTex, roughness: 0.5 })); BUCKET.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 20, Math.PI), M("#888")); h.position.y = 0.22; BUCKET.add(h); }
handProp(KOLOSS, 1, BUCKET, 0, -1.25, 0.22);
// Gigachad-Kinn (nur im Edit)
const CHINS = [ICH, KOLOSS].map((c) => { const j = box(1.25, 0.55, 0.75, M(c.o.skin, { roughness: 0.55 }), 0.08); j.position.set(0, -0.72, 0.38); c.HG.add(j); j.visible = false; return j; });
// ---------- Chef / Trainer mit Umzugs-Weste ----------
const CHEF = mk({ seed: 980, top: "#ff8a1e", pants: "#2c3446", skin: "#e8b896", hair: "#6a3e1e", hairStyle: "short", mustache: true, scale: 0.62 });
{ const t = canvasTex(400, 220, (c, w, h) => { c.fillStyle = "#ff8a1e"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.font = "700 74px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MÜLLER", w / 2, 70); c.fillText("UMZÜGE", w / 2, 155); });
  for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.43), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); p.position.set(0, 1.66, s * (TZ + 0.03)); if (s < 0) p.rotation.y = Math.PI; CHEF.root.add(p); } }
const MONEY = new THREE.Group(); { for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: 0.7 })); b.rotation.set(-1.2, 0, -0.5 + i * 0.25); b.position.set(0, 0.01 * i, 0); MONEY.add(b); } }
handProp(CHEF, 1, MONEY, 0, -1.14, 0.18);
for (const z of [-4]) { const p = box(3.2, 0.12, 1.4, NEON("#ffffff", 1.6)); p.position.set(0, 8.9, z); HALL.add(p); }
