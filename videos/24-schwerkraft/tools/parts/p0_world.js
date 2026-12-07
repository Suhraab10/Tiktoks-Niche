// ==================== Welt 24: Alexanderplatz – Fernsehturm, Straße, Spree, schwebende Objekte ====================
const CITY = new THREE.Group(); SC.add(CITY);
const FACMS = [];
function facade2(base, seed) { const win = (c, x, y) => { const r = rnd(x * 7 + y + seed, 9); c.fillStyle = r < 0.15 ? "#5a6a80" : r < 0.6 ? "#9ec2e6" : "#cfe2f4"; c.fillRect(x, y, 24, 22); c.fillStyle = "#ffffff55"; c.fillRect(x + 2, y + 2, 6, 18); c.fillStyle = "#f4f2ee"; c.fillRect(x - 3, y + 22, 30, 4); };
  const map = ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#00000010" : "#ffffff12"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 10, 4); } for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y); });
  map.wrapS = map.wrapT = THREE.RepeatWrapping; return { map }; }
const FAC2 = ["#e8c07a", "#9ec6a8", "#e89a86", "#a8b8e0", "#f0e0b0", "#c8a0d0", "#f2f0ea", "#8ad0d0"].map((b, i) => facade2(b, i * 131));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(); m.needsUpdate = true; m.repeat.set(r1, r2); const M = new THREE.MeshStandardMaterial({ map: m, roughness: 0.85 }); FACMS.push(M); return M; }
const ROOFM = MAT("#6a6a72");
function blk(x0, x1, z0, z1, h, k, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, ROOFM, ROOFM, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
function bld(x0, x1, z0, z1, h, k) { blk(x0, x1, z0, z1, h, k); BOX(x1 - x0 + 0.5, 0.6, z0 - z1 + 0.5, MAT("#4a4650"), (x0 + x1) / 2, h + 0.3, (z0 + z1) / 2, CITY); if (rnd(k, 44) < 0.6) BOX(3, 2.5, 3, MAT("#8a8a92"), lerp(x0 + 3, x1 - 3, rnd(k, 45)), h + 1.6, lerp(z1 + 3, z0 - 3, rnd(k, 46)), CITY); }
const BGM = FAC2.map((F) => { const m = F.map.clone(); m.needsUpdate = true; m.repeat.set(3, 4); return new THREE.MeshStandardMaterial({ map: m, roughness: 0.85 }); });
function bgb(x, z, w, d, h, k) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [BGM[k % 8], BGM[k % 8], ROOFM, ROOFM, BGM[(k + 3) % 8], BGM[(k + 3) % 8]]); b.position.set(x, h / 2, z); CITY.add(b); }
// ---------- Boden: Platz (Steinplatten), Straße, Kai, Spree ----------
const PAVE = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8f8a82"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = rnd(x + y * 9, 3) < 0.5 ? "#aaa49a" : "#9a948a"; c.fillRect(x + 1, y + 1, 30, 30); } });
PAVE.wrapS = PAVE.wrapT = THREE.RepeatWrapping; PAVE.repeat.set(60, 60);
const GROUND = PLANE(600, 600, new THREE.MeshStandardMaterial({ map: PAVE, roughness: 0.8 }), CITY, -40, 0, -20, 0, -Math.PI / 2);
{ const t = ctex(256, 512, (c, w, h) => { c.fillStyle = "#3c3c44"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#44444c" : "#36363e"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#f4f2ea"; for (const x of [0.25, 0.75]) for (let y = 0; y < h; y += 64) c.fillRect(x * w - 3, y, 6, 36); c.fillStyle = "#f2c230"; c.fillRect(w / 2 - 5, 0, 4, h); c.fillRect(w / 2 + 2, 0, 4, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 25); const r = PLANE(14, 500, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), CITY, 32, 0.02, 0, 0, -Math.PI / 2); }
BOX(5, 0.18, 500, MAT("#b8b4ac"), 41.5, 0.09, 0, CITY); BOX(4, 0.4, 500, MAT("#8a8478"), 46, 0.2, 0, CITY);
// Spree: Kanal mit Mauern, Wasser sinkt, wenn das Wasser abhebt
BOX(24, 0.2, 500, MAT("#4a4438"), 60, -5, 0, CITY); for (const x of [48, 72]) BOX(0.8, 5.4, 500, MAT("#7a746a"), x, -2.5, 0, CITY);
BOX(6, 0.4, 500, MAT("#8a8478"), 75, 0.2, 0, CITY);
const WATERM = new THREE.MeshStandardMaterial({ color: "#2f6f9a", roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.92 });
const WATER = PLANE(23.2, 500, WATERM, CITY, 60, -1.2, 0, 0, -Math.PI / 2);
// Gebäude
for (let z = 60; z > -110; ) { const d = 14 + rnd(z, 3) * 10; bld(-92, -50, z, z - d, 28 + rnd(z, 4) * 26, Math.abs(Math.round(z))); z -= d; }
for (let x = -50; x < 22; ) { const w = 14 + rnd(x, 5) * 10; bld(x, Math.min(22, x + w), 82, 50, 26 + rnd(x, 6) * 22, Math.abs(Math.round(x)) + 2); x += w; }
for (let x = -50; x < 22; ) { const w = 16 + rnd(x, 7) * 10; bld(x, Math.min(22, x + w), -76, -110, 30 + rnd(x, 8) * 30, Math.abs(Math.round(x)) + 5); x += w; }
for (let z = 90; z > -150; ) { const d = 16 + rnd(z, 9) * 10; bld(79, 104, z, z - d, 24 + rnd(z, 10) * 24, Math.abs(Math.round(z)) + 1); z -= d; }
bld(-40, 22, -110, -150, 70, 7); bld(-46, -12, 120, 82, 64, 3);
{ let k = 0; for (let gx = -340; gx <= 420; gx += 30) for (let gz = -360; gz <= 320; gz += 30) { if (gx > -100 && gx < 112 && gz > -160 && gz < 130) continue; k++; const w = 16 + rnd(k, 1) * 9, d = 16 + rnd(k, 2) * 9, h = 14 + rnd(k, 3) * 30 + (rnd(k, 4) < 0.08 ? 45 : 0); bgb(gx + rnd(k, 5) * 4, gz + rnd(k, 6) * 4, w, d, h, k); } }
// ---------- Fernsehturm ----------
const FTC = [-20, -32]; const FTR = (y) => 7.8 - 3.6 * clamp(y / 200);
const FTURM = new THREE.Group(); FTURM.position.set(FTC[0], 0, FTC[1]); CITY.add(FTURM);
{ const ft = ctex(256, 256, (c, w, h) => { c.fillStyle = "#cfc9bd"; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = rnd(i, 61) < 0.5 ? "#00000010" : "#ffffff14"; c.fillRect(rnd(i, 62) * w, rnd(i, 63) * h, 6, 3); } c.fillStyle = "#9a948a"; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 3); for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 2, h); c.fillStyle = "#b8b2a6"; c.fillRect(0, 120, w, 14); }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(6, 60);
  const cm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.75 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 7.8, 200, 40), cm); sh.position.y = 100; sh.castShadow = sh.receiveShadow = true; FTURM.add(sh);
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(FTR(40 + k * 50) + 0.15, FTR(40 + k * 50) + 0.15, 0.6, 28), MAT("#c8c4bc", { flatShading: false })); r.position.y = 40 + k * 50; FTURM.add(r); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 40, 24), MAT("#b8bcc8", { metalness: 0.65, roughness: 0.28, flatShading: false })); ball.position.y = 212; FTURM.add(ball);
  for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283; BOX(3.0, 2.4, 0.3, MAT("#2a3040", { roughness: 0.1, metalness: 0.6 }), Math.sin(a) * 15.5, 215, Math.cos(a) * 15.5, FTURM).rotation.y = a; }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 14, 20), MAT("#d8d4cc", { flatShading: false })); top.position.y = 234; FTURM.add(top);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 110, 10), MAT("#e8e4dc", { flatShading: false })); ant.position.y = 295; FTURM.add(ant);
  for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.2 - k * 0.2, 2.2 - k * 0.2, 4, 10), MAT(k % 2 ? "#f4f2ee" : "#d8302a", { flatShading: false })); r.position.y = 250 + k * 8; FTURM.add(r); }
  // Pavillon mit Faltdach
  const pv = new THREE.Mesh(new THREE.CylinderGeometry(17, 18, 6, 12, 1, true), MAT("#7aa8c8", { roughness: 0.15, metalness: 0.5, side: THREE.DoubleSide })); pv.position.y = 3; FTURM.add(pv);
  for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, f = new THREE.Mesh(new THREE.ConeGeometry(4.6, 4.5, 3), MAT("#f2f0ea")); f.position.set(Math.sin(a) * 15.5, 7.6, Math.cos(a) * 15.5); f.rotation.y = a; FTURM.add(f); }
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(15, 17.5, 0.6, 12), MAT("#e8e4dc")); rf.position.y = 6.2; FTURM.add(rf); }
// ---------- Weltzeituhr, Brunnen, Laternen, Bäume, Kioske ----------
{ const g = new THREE.Group(); g.position.set(12, 0, -8); CITY.add(g); BOX(3.2, 0.5, 3.2, MAT("#8a8a92"), 0, 0.25, 0, g); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5, 12), MAT("#b8b8c0", { metalness: 0.6, roughness: 0.3, flatShading: false })); c.position.y = 2.7; g.add(c);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.4, 24, 1, true), new THREE.MeshStandardMaterial({ map: ctex(512, 64, (cx, w, h) => { const C = ["#e8b23a", "#2e7fc2", "#d94a3a", "#2aa36b", "#f4f2ee", "#8a5ab0"]; for (let i = 0; i < 24; i++) { cx.fillStyle = C[i % 6]; cx.fillRect(i * w / 24, 0, w / 24 + 1, h); cx.fillStyle = "#1a1a1a"; cx.font = "900 20px Nunito"; cx.fillText(String((i + 1) % 24), i * w / 24 + 4, 40); } }), side: THREE.DoubleSide })); ring.position.y = 5.6; g.add(ring);
  const sp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), MAT("#d8d8e0", { metalness: 0.7, flatShading: false })); sp.position.y = 7.6; g.add(sp); for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.9 + k * 0.35, 0.03, 6, 24), MAT("#d8d8e0", { metalness: 0.7 })); o.position.y = 7.6; o.rotation.set(k * 0.9, k, 0); g.add(o); } }
const FOUNT = [-4, 22]; { const g = new THREE.Group(); g.position.set(FOUNT[0], 0, FOUNT[1]); CITY.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.3, 0.7, 28), MAT("#a89a8a")); b.position.y = 0.35; g.add(b);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.1, 28), WATERM); w.position.y = 0.6; g.add(w); g.userData.w = w; const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.4, 3.2, 12), MAT("#9a7a5a", { metalness: 0.5 })); col.position.y = 1.9; g.add(col); var FOUNTW = w; }
const LAMPS = []; for (const [x, z] of [[7.6, 5.6], [-8, 6], [-14, -10], [4, -14], [18, 14], [18, -20], [-24, 18], [-36, -6], [10, 30], [-16, 36], [22, 40], [22, -42]]) { BOX(0.16, 6, 0.16, MAT("#2a2a30"), x, 3, z, CITY); BOX(0.8, 0.3, 0.8, MAT("#2a2a30"), x, 6.05, z, CITY); LAMPS.push(BOX(0.6, 0.2, 0.6, EMI("#fff4d8", 0.6), x, 5.85, z, CITY)); }
const L0 = [7.6, 5.6];
function treeR(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); CITY.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3, 8), MAT("#6a4a32")); tr.position.y = 1.5; tr.castShadow = true; g.add(tr); for (const [dx, dy, dz, r] of [[0, 4.2, 0, 1.9], [0.9, 3.6, 0.4, 1.3], [-0.8, 3.7, -0.3, 1.4], [0.2, 5.2, -0.2, 1.2]]) { const c = new THREE.Mesh(PG.sph, MATS("#4f9a4a")); c.scale.setScalar(r); c.position.set(dx, dy, dz); c.castShadow = true; g.add(c); } return g; }
for (let z = -66; z < 60; z += 12) treeR(23.2, z, 0.95 + rnd(z, 1) * 0.2); for (let z = -120; z < 120; z += 14) treeR(76.5, z, 0.9);
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#f2ece0"), 0, 1.3, 0, g); BOX(4.4, 0.3, 3.4, MAT(col), 0, 2.75, 0.3, g); BOX(3.4, 0.9, 0.05, MAT("#9ec2e6", { roughness: 0.1 }), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t }), 0, 3.4, 1.2, g); return g; }
kiosk(-12, 30, Math.PI, "CURRYWURST", "#d33a2a"); kiosk(16, 22, -Math.PI / 2, "SPÄTI", "#2a6ad3"); kiosk(-30, 8, Math.PI / 2, "DÖNER", "#e8a02a");
// ---------- Großbildschirm (Eilmeldung) an der Westfassade ----------
function newsDraw(c, w, h, mode, flash) { const s = w / 512; c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 0) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a5aa8"); g.addColorStop(1, "#06122a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = `900 ${100 * s}px Nunito`; c.fillText("GUTEN MORGEN", w / 2, h * 0.42); c.fillStyle = "#ffd21a"; c.font = `900 ${44 * s}px Nunito`; c.fillText("BERLIN · 08:14 · 21°C", w / 2, h * 0.68); return; }
  c.fillStyle = flash ? "#3a0608" : "#14060a"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 96 * s); c.fillStyle = "#fff"; c.font = `900 ${66 * s}px Nunito`; c.fillText("EILMELDUNG", w / 2, 52 * s);
  c.font = `900 ${70 * s}px Nunito`; c.fillText("SCHWERKRAFT", w / 2, h * 0.42); c.fillText("AUSGEFALLEN", w / 2, h * 0.42 + 76 * s); c.fillStyle = "#ffd21a"; c.font = `900 ${40 * s}px Nunito`; c.fillText("HALTEN SIE SICH FEST!", w / 2, h - 50 * s); c.strokeStyle = "#e3262b"; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, w - 14 * s, h - 14 * s); }
const NEWS = (() => { const w = 26, h = 15, tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => newsDraw(c, cw, ch, 0, 0)); const g = new THREE.Group(); g.position.set(-49.6, 26, 2); g.rotation.y = Math.PI / 2; CITY.add(g); BOX(w + 0.8, h + 0.8, 0.4, MAT("#121218"), 0, 0, -0.22, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))); return { tex, g, state: -1 }; })();
function setNews(mode, flash) { const st = mode * 2 + (flash ? 1 : 0); if (NEWS.state === st) return; NEWS.state = st; redraw(NEWS.tex, (c, w, h) => newsDraw(c, w, h, mode, flash)); }
// ---------- Schwebende Objekte ----------
const ALL = [], FLO = [];
// gemeinsame Schwebe-Bahn: steigt ab tl mit vy, dreht sich, fällt ab TF zurück (Landung mit Staubwolke)
function floater(g, x, y, z, o = {}) { const i = FLO.length; const f = { g, x, y, z, ry: o.ry ?? 0, tl: o.tl ?? 6.4 + rnd(i, 1) * 1.6, vy: o.vy ?? 0.3 + rnd(i, 2) * 0.9, cap: o.cap ?? 60, dx: o.dx ?? (rnd(i, 3) - 0.5) * 0.4, dz: o.dz ?? (rnd(i, 4) - 0.5) * 0.4, w: o.w ?? [(rnd(i, 5) - 0.5) * 0.5, (rnd(i, 6) - 0.5) * 0.5, (rnd(i, 7) - 0.5) * 0.5], drive: o.drive ?? 0, kind: o.kind || "obj", land: o.land ?? [0, 0], big: o.big ?? 1, i }; FLO.push(f); return f; }
// Autos (rundliche Karosserie) + Busse
const CARC = ["#d94a3a", "#2e7fc2", "#f4f2ee", "#1d1d24", "#e6b23a", "#2aa36b", "#8a8a92", "#e86a9a", "#f08a3a"];
function carR(col) { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.35, metalness: 0.3 }), gl = MATS("#1e2a3a", { roughness: 0.08, metalness: 0.6 });
  PM(PG.cap, body, 0.95, 0.75, 0.55, 0, 0.62, 0, g, Math.PI / 2); PM(PG.sph, gl, 0.78, 0.5, 1.15, 0, 1.08, -0.15, g); PM(PG.sph, body, 0.8, 0.38, 1.2, 0, 1.12, -0.15, g).scale.set(0.82, 0.42, 1.05);
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) PM(PG.cyl, MATS("#141418"), 0.36, 0.26, 0.36, wx, 0.36, wz, g, 0, Math.PI / 2);
  for (const sx of [-0.55, 0.55]) { PM(PG.sph, MATS("#fff6d8", { emissive: "#fff6d8", emissiveIntensity: 0.6 }), 0.16, 0.1, 0.05, sx, 0.72, -2.18, g); PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2a1a", emissiveIntensity: 0.5 }), 0.15, 0.09, 0.05, sx, 0.78, 2.18, g); } return g; }
function busR(col = "#f2c230", label = "M48") { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.4, metalness: 0.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.0, 11.5), body); b.position.y = 1.85; b.castShadow = true; g.add(b); for (const sx of [-1, 1]) { const w = BOX(0.05, 1.1, 10.2, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), sx * 1.29, 2.4, 0.2, g); }
  BOX(2.3, 1.2, 0.05, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), 0, 2.3, -5.76, g); BOX(2.58, 0.25, 11.55, MATS("#2a2a30"), 0, 0.42, 0, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffb02a"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label + " ALEX", w / 2, h / 2 + 2); }); BOX(1.8, 0.4, 0.05, new THREE.MeshBasicMaterial({ map: t }), 0, 3.05, -5.78, g);
  for (const z of [-3.8, 3.6]) for (const sx of [-1.1, 1.1]) PM(PG.cyl, MATS("#141418"), 0.5, 0.32, 0.5, sx, 0.5, z, g, 0, Math.PI / 2); return g; }
const CARS = [];
for (const [lx, dir] of [[27.5, 1], [30.5, 1], [33.5, -1], [36.5, -1]]) for (let z = -100; z < 100; z += 11 + rnd(lx * 9 + z, 1) * 9) { const g = carR(CARC[Math.floor(rnd(lx + z * 3, 2) * 9)]); const f = floater(g, lx, 0, z, { ry: dir > 0 ? Math.PI : 0, drive: dir * (9 + rnd(z, 3) * 3), vy: 0.35 + rnd(lx + z, 4) * 1.0, kind: "car", land: [rnd(z, 5) < 0.3 ? Math.PI : 0, (rnd(z, 6) - 0.5) * 0.3] }); CARS.push(f); }
const BUSES = [[30.5, 30, 1, "M48"], [33.5, -24, -1, "TXL"], [27.5, -60, 1, "200"]].map(([x, z, d, l]) => floater(busR("#f2c230", l), x, 0, z, { ry: d > 0 ? Math.PI : 0, drive: d * 8, vy: 0.5 + rnd(z, 7) * 0.4, kind: "bus", w: [0.06, 0.12, -0.05] }));
// Kleinkram auf dem Platz: Bänke, Mülleimer, Fahrräder, Roller, Blumenkübel
function benchR() { const g = new THREE.Group(); CITY.add(g); BOX(1.8, 0.08, 0.5, MAT("#8a5a3a"), 0, 0.45, 0, g); BOX(1.8, 0.4, 0.06, MAT("#8a5a3a"), 0, 0.75, -0.24, g); for (const sx of [-0.8, 0.8]) BOX(0.08, 0.45, 0.5, MAT("#2a2a30"), sx, 0.22, 0, g); return g; }
function bin() { const g = new THREE.Group(); CITY.add(g); PM(PG.cyl, MATS("#e8762a"), 0.3, 0.9, 0.3, 0, 0.45, 0, g); return g; }
function bike() { const g = new THREE.Group(); CITY.add(g); for (const z of [-0.5, 0.5]) PM(PG.tor, MATS("#1a1a1e"), 0.33, 0.33, 0.33, 0, 0.36, z, g, 0, 0).rotation.y = Math.PI / 2; BOX(0.05, 0.05, 1.0, MAT(CARC[FLO.length % 9]), 0, 0.6, 0, g).rotation.x = 0.3; BOX(0.05, 0.5, 0.05, MAT("#1a1a1e"), 0, 0.75, -0.4, g); BOX(0.5, 0.04, 0.04, MAT("#1a1a1e"), 0, 1.0, -0.4, g); return g; }
function planterR() { const g = new THREE.Group(); CITY.add(g); BOX(1, 0.7, 1, MAT("#9a8a7a"), 0, 0.35, 0, g); PM(PG.sph, MATS("#4f9a4a"), 0.6, 0.5, 0.6, 0, 0.9, 0, g); return g; }
const SMALL = []; for (let k = 0; k < 46; k++) { const x = -44 + rnd(k, 11) * 66, z = -64 + rnd(k, 12) * 106; if (Math.hypot(x - FTC[0], z - FTC[1]) < 20 || Math.hypot(x - 6, z - 8) < 8) continue; const t = k % 4, g = [benchR, bin, bike, planterR][t](); SMALL.push(floater(g, x, 0, z, { ry: rnd(k, 13) * 6, vy: 0.4 + rnd(k, 14) * 1.1, w: [(rnd(k, 15) - 0.5) * 1.2, (rnd(k, 16) - 0.5) * 1.2, (rnd(k, 17) - 0.5) * 1.2] })); }
// Wasserblasen: Brunnen (nah) + Spree (weit)
const BLOBM = new THREE.MeshStandardMaterial({ color: "#4aa6e0", roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.62, emissive: "#1a4a7a", emissiveIntensity: 0.25, flatShading: false });
const BLOBG = new THREE.SphereGeometry(1, 20, 14);
const BLOBS = []; function blob(x, y, z, r, t0, vy, o = {}) { const m = new THREE.Mesh(BLOBG, BLOBM); m.visible = false; SC.add(m); const b = { m, x, y, z, r, t0, vy, dx: o.dx ?? 0, dz: o.dz ?? 0, cap: o.cap ?? 50, i: BLOBS.length }; BLOBS.push(b); return b; }
for (let k = 0; k < 10; k++) blob(FOUNT[0] + (rnd(k, 21) - 0.5) * 8, 0.6, FOUNT[1] + (rnd(k, 22) - 0.5) * 8, 0.35 + rnd(k, 23) * 0.6, 6.5 + rnd(k, 24) * 1.5, 0.6 + rnd(k, 25) * 1.6, { dx: -0.25 + rnd(k, 26) * 0.2, dz: -0.9 - rnd(k, 27) * 0.6 });
for (let k = 0; k < 46; k++) blob(50 + rnd(k, 31) * 20, -1.5, -110 + rnd(k, 32) * 200, 1.6 + rnd(k, 33) * 4.5, 24.85 + rnd(k, 34) * 2.2, 3 + rnd(k, 35) * 5, { cap: 26 + rnd(k, 36) * 30, dx: -0.05 - rnd(k, 37) * 0.2 });
for (let k = 0; k < 14; k++) blob(4 + rnd(k, 41) * 16, 14 + rnd(k, 42) * 12, -2 + rnd(k, 43) * 20, 0.4 + rnd(k, 44) * 1.1, 24.9 + rnd(k, 45) * 1.6, 0, { dx: (rnd(k, 46) - 0.5) * 0.6, dz: (rnd(k, 47) - 0.5) * 0.6 });
// Staub-/Spritz-Wolken (Landungen)
const PUFFT = ctex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(240,240,240,0.55)"); g.addColorStop(1, "rgba(240,240,240,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const PUFFS = []; for (let k = 0; k < 70; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, color: "#d8d0c4" })); s.visible = false; SC.add(s); PUFFS.push(s); }
// ---------- Menschen (Sommer) ----------
const mk = (i, o = {}, sc = 1) => { const p = person2(i, { boots: ["#2a2a30", "#f4f2ee", "#8a3a2a"][i % 3], ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
const PEOPLE = []; { let n = 0, i = 0; while (n < 64) { i++; const x = -40 + rnd(i, 21) * 62, z = -60 + rnd(i, 22) * 104; if (Math.hypot(x - FTC[0], z - FTC[1]) < 20 || Math.hypot(x - 6, z - 8) < 3 || Math.hypot(x - FOUNT[0], z - FOUNT[1]) < 7) continue; const kid = rnd(i, 23) < 0.2; const p = mk(800 + i, { top: CLO[i % 10], hat: rnd(i, 24) < 0.15 ? CLO[(i + 4) % 10] : undefined }, kid ? 0.7 : 0.95 + rnd(i, 25) * 0.1); p.f = floater(p.g, x, 0, z, { ry: rnd(i, 26) * 6, vy: 0.08 + rnd(i, 27) * 0.22, cap: 3 + rnd(i, 28) * 5, kind: "person", w: [(rnd(i, 29) - 0.5) * 0.5, (rnd(i, 30) - 0.5) * 0.6, (rnd(i, 31) - 0.5) * 0.5] }); p.walk = rnd(i, 32) < 0.5; p.seed = 800 + i; PEOPLE.push(p); n++; } }
const KUMPEL = mk(77, { top: "#e6b23a", hat: "#2e7fc2", hat2: "#f4f2ee" }); KUMPEL.seed = 77;
const THIEF = mk(92, GUENTHER_OPT, 1.05); THIEF.seed = 92;
// ---------- Nachrichtenstudio (unter der Erde, y = -200) ----------
const STU = new THREE.Group(); STU.position.set(0, -200, 0); SC.add(STU);
BOX(40, 0.2, 40, MAT("#1a2440", { roughness: 0.35 }), 0, -0.1, 0, STU);
{ const tex = ctex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b3a8a"); g.addColorStop(1, "#06183f"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(140,200,255,0.25)"; c.lineWidth = 3; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190, 190 * (1 - k / 7), 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(w * 0.22, h * 0.5, 190 * (1 - k / 7), 190, 0, 0, Math.PI * 2); c.stroke(); }
    for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(120,190,255,${0.05 + 0.05 * (k % 3)})`; c.fillRect(w * 0.55 + k * 30, 0, 12, h); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(0, 6, -7); STU.add(m); }
const NRT = new THREE.WebGLRenderTarget(640, 360); NRT.texture.colorSpace = THREE.SRGBColorSpace;
const NCAM = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 2000);
BOX(6.4, 3.8, 0.2, MAT("#0c0c12"), 0, 2.75, -5.9, STU);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.375), new THREE.MeshBasicMaterial({ map: NRT.texture, toneMapped: false })); m.position.set(0, 2.75, -5.78); STU.add(m); }
// Tisch
BOX(3.4, 0.08, 1.2, MAT("#f4f6fa", { roughness: 0.3 }), 0, 0.82, 0.15, STU); BOX(3.2, 0.78, 0.12, MAT("#0b3a8a"), 0, 0.4, 0.7, STU); BOX(3.2, 0.07, 0.13, MAT("#6ab8ff", { emissive: "#6ab8ff", emissiveIntensity: 1.2 }), 0, 0.62, 0.71, STU);
{ const L = new THREE.PointLight("#fff4e8", 40, 30, 1.6); L.position.set(0.5, 4.5, 5); STU.add(L); const L2 = new THREE.PointLight("#9fc8ff", 18, 20, 1.6); L2.position.set(-3, 3, -2); STU.add(L2); }
const ANCHOR = person2(305, { top: "#2c3e66", pants: "#2a2a30", hair: "#7a4228", skin: "#f2c9a8", long: true, boots: "#1a1a1a" }); ANCHOR.g.position.set(0, -0.3, -0.8); ANCHOR.legs.forEach((l) => (l.visible = false)); STU.add(ANCHOR.g);
PM(PG.sph, MATS("#f4f2ee"), 0.09, 0.12, 0.05, 0, 1.4, 0.13, ANCHOR.g); // Bluse
const MEFULL = person2(1, { ...ME_OPT, hat: "#c0392b", hat2: "#f4f2ee" }); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false;
// Spezial-Objekte entlang deines Wegs
const HC = [0, 1, 2, 3].map((k) => carR(["#2e7fc2", "#e86a9a", "#f4f2ee", "#d94a3a"][k]));
const BUSR = busR("#f2c230", "100"), BUS2 = busR("#f2c230", "M41");
// Handy (Bildschirm als Canvas)
const PHONET = ctex(256, 512, () => {}); let PHONES = -1;
function phoneDraw(mode, n) { const st = mode * 100 + n; if (PHONES === st) return; PHONES = st; redraw(PHONET, (c, w, h) => { c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 0) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#3a2a8a"); g.addColorStop(1, "#e86a9a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 96px Nunito"; c.fillText("08:14", w / 2, h * 0.3); c.font = "900 26px Nunito"; c.fillText("Montag, 7. Juni", w / 2, h * 0.4); return; }
  c.fillStyle = n % 2 ? "#3a0608" : "#1a0406"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 90); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("⚠ WARNUNG", w / 2, 46); c.font = "900 28px Nunito"; c.fillText("SCHWERKRAFT", w / 2, 150); c.fillText("ZURÜCK IN", w / 2, 186); c.fillStyle = "#ffd21a"; c.font = "900 170px Nunito"; c.fillText(String(n), w / 2, 330); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("SEKUNDEN", w / 2, 440); }); }
phoneDraw(0, 0);
function phoneMesh() { const g = new THREE.Group(); const b = BOX(0.075, 0.155, 0.009, MATS("#141418"), 0, 0, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.142), new THREE.MeshBasicMaterial({ map: PHONET, toneMapped: false })); s.position.z = 0.0052; g.add(s); return g; }
const PHONE = phoneMesh(); SC.add(PHONE); PHONE.scale.setScalar(1.6);
// ---------- Hände (blauer Hoodie, Hautfarbe) ----------
const HANDS = new THREE.Group(); HANDS.scale.setScalar(0.85); CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); const sl = new THREE.Mesh(capGeo(0.055, 0.34), MATS(ME_OPT.top)); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 0.26); g.add(sl); PM(PG.tor, MATS("#24489a"), 0.056, 0.056, 0.07, 0, 0, 0.05, g); PM(PG.sph, MATS(ME_OPT.skin), 0.046, 0.026, 0.07, 0, -0.004, -0.04, g); for (let f = 0; f < 4; f++) PM(PG.cap, MATS(ME_OPT.skin), 0.011, 0.016, 0.011, (f - 1.5) * 0.02 * -sd, -0.002, -0.115, g, Math.PI / 2); PM(PG.cap, MATS(ME_OPT.skin), 0.013, 0.016, 0.013, sd * -0.05, 0.004, -0.06, g, Math.PI / 2, sd * 0.6); return { g, sd }; });
const HPHONE = phoneMesh(); HAND[1].g.add(HPHONE); HPHONE.position.set(0, 0.02, -0.1); HPHONE.rotation.set(-1.2, 0, 0); HPHONE.scale.setScalar(1.1);
function render3D() { R3.render(SC, CAM); return glc; }
