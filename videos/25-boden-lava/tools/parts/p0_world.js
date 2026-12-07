// ==================== Welt 25: Alexanderplatz – Boden wird Lava ====================
const CITY = new THREE.Group(); SC.add(CITY);
const FACMS = [];
// Realistischere Fassaden: Stockwerke mit Gesims, Fenster mit Rahmen, Sprossen, Fensterbank, Spiegelung, teils Vorhänge/Balkone; Emissive-Map = beleuchtete Fenster (Abendstimmung)
// Kachel = 8 m breit × 16 m hoch (5 Etagen à 3,2 m, 3 Fensterachsen)
function facade3(base, seed, style) { const W = 512, Hh = 1024, FH = Hh / 5, lit = [];
  const map = ctex(W, Hh, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#0000000c" : "#ffffff10"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 3 + rnd(i, 4) * 10, 2 + rnd(i, 5) * 4); }
    if (style === 2) { c.strokeStyle = "#00000022"; c.lineWidth = 3; for (let x = 0; x <= w; x += w / 3) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }
    for (let f = 0; f < 5; f++) { const y0 = f * FH;
      if (style !== 2) { c.fillStyle = "#ffffff38"; c.fillRect(0, y0 + FH - 16, w, 10); c.fillStyle = "#00000030"; c.fillRect(0, y0 + FH - 6, w, 6); } else { c.fillStyle = "#00000024"; c.fillRect(0, y0 + FH - 3, w, 3); }
      for (let k = 0; k < 3; k++) { const ww = style === 1 ? 128 : 92, wh = style === 1 ? 136 : 118, cx = w * (k * 2 + 1) / 6, x = cx - ww / 2, y = y0 + (style === 1 ? 26 : 40), r = rnd(seed * 7 + f * 13 + k, 21);
        if (style === 0) { c.fillStyle = "#ffffff30"; c.fillRect(x - 14, y - 22, ww + 28, 12); c.fillStyle = "#00000022"; c.fillRect(x - 14, y - 10, ww + 28, 4); }
        c.fillStyle = "#f2eee6"; c.fillRect(x - 7, y - 7, ww + 14, wh + 14);
        const g = c.createLinearGradient(0, y, 0, y + wh); g.addColorStop(0, "#9fb8d4"); g.addColorStop(0.45, "#5c7290"); g.addColorStop(1, "#2a3446"); c.fillStyle = g; c.fillRect(x, y, ww, wh);
        c.fillStyle = "#ffffff30"; c.beginPath(); c.moveTo(x, y + wh * 0.7); c.lineTo(x + ww * 0.55, y); c.lineTo(x + ww * 0.8, y); c.lineTo(x, y + wh); c.fill();
        if (r < 0.3) { c.fillStyle = ["#e8dcc8", "#c8b8a0", "#d8c8e0"][Math.floor(r * 10) % 3]; c.fillRect(x + 2, y + 2, ww * 0.28, wh - 4); c.fillRect(x + ww * 0.72 - 2, y + 2, ww * 0.28, wh - 4); }
        c.fillStyle = "#f2eee6"; c.fillRect(cx - 3, y, 6, wh); c.fillRect(x, y + wh * 0.32, ww, 5);
        c.fillStyle = "#d8d2c6"; c.fillRect(x - 12, y + wh + 6, ww + 24, 9); c.fillStyle = "#00000035"; c.fillRect(x - 12, y + wh + 15, ww + 24, 5);
        if (style === 1 && f > 0 && rnd(seed + f, 31) < 0.6) { c.fillStyle = "#2a2a30cc"; c.fillRect(x - 16, y + wh - 34, ww + 32, 6); for (let b = x - 16; b < x + ww + 16; b += 10) c.fillRect(b, y + wh - 34, 3, 40); c.fillRect(x - 16, y + wh + 4, ww + 32, 8); }
        if (rnd(seed * 3 + f * 5 + k, 41) < 0.38) lit.push([x, y, ww, wh, rnd(seed + f + k, 51)]); } } });
  const emi = ctex(W, Hh, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); for (const [x, y, ww, wh, r] of lit) { const g = c.createRadialGradient(x + ww / 2, y + wh * 0.6, 4, x + ww / 2, y + wh * 0.6, ww); g.addColorStop(0, r < 0.5 ? "#ffd9a0" : "#ffc070"); g.addColorStop(1, r < 0.5 ? "#a86a30" : "#8a4a20"); c.fillStyle = g; c.fillRect(x, y, ww, wh); c.fillStyle = "#000"; c.fillRect(x + ww / 2 - 3, y, 6, wh); c.fillRect(x, y + wh * 0.32, ww, 5); } });
  for (const t of [map, emi]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, emi }; }
const FAC2 = [["#e2b87a", 0], ["#9ec6a8", 1], ["#d88f7a", 0], ["#a8b8d8", 2], ["#eadcb0", 0], ["#c4a0c8", 1], ["#ece8de", 0], ["#88c4c4", 2], ["#d8c0a0", 0], ["#b8c8a0", 1]].map(([b, st], i) => facade3(b, i * 131 + 7, st));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(), e = F.emi.clone(); for (const x of [m, e]) { x.needsUpdate = true; x.repeat.set(r1, r2); } const M = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.8 }); FACMS.push(M); return M; }
const ROOFM = MAT("#5a5660");
// Erdgeschoss-Läden: Schaufenster, Schilder, beleuchtet
const SHOPT = (() => { const NAMES = ["CAFÉ", "BÄCKER", "APOTHEKE", "MODE", "BUCHLADEN", "BLUMEN", "KIOSK", "FRISEUR", "PIZZA", "ELEKTRO"], C = ["#2a6ad3", "#d33a2a", "#2aa36b", "#1d1d24", "#e8a02a", "#8a5ab0"];
  const draw = (emiss) => ctex(1024, 128, (c, w, h) => { c.fillStyle = emiss ? "#000" : "#5a524a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = i * 256;
      if (!emiss) { c.fillStyle = C[i % 6]; c.fillRect(x + 10, 6, 236, 30); c.fillStyle = "#fff"; c.font = "900 22px Nunito"; c.textAlign = "center"; c.fillText(NAMES[(i * 3) % 10], x + 128, 29); c.fillStyle = "#2a3446"; c.fillRect(x + 18, 44, 220, 80); c.fillStyle = "#ffffff28"; c.fillRect(x + 24, 48, 70, 70); c.fillStyle = "#3a3a40"; c.fillRect(x + 126, 44, 4, 80); }
      else { c.fillStyle = "#ffe2b0"; c.fillRect(x + 18, 44, 220, 80); c.fillStyle = "#fff4e0"; c.fillRect(x + 10, 6, 236, 30); } } }); const a = draw(0), b = draw(1); for (const t of [a, b]) t.wrapS = THREE.RepeatWrapping; return [a, b]; })();
function shopBand(x0, x1, z0, z1) { const w = x1 - x0, d = z0 - z1, mk = (L) => { const m = SHOPT[0].clone(), e = SHOPT[1].clone(); for (const t of [m, e]) { t.needsUpdate = true; t.repeat.set(L / 16, 1); } return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.75, roughness: 0.6 }); };
  const mw = mk(w), md = mk(d), b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 4.2, d + 0.3), [md, md, ROOFM, ROOFM, mw, mw]); b.position.set((x0 + x1) / 2, 2.1, (z0 + z1) / 2); b.receiveShadow = true; CITY.add(b);
  BOX(w + 0.9, 0.35, d + 0.9, MAT("#d8d2c6"), (x0 + x1) / 2, 3.3, (z0 + z1) / 2, CITY); }
function blk(x0, x1, z0, z1, h, k, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, ROOFM, ROOFM, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
function bld(x0, x1, z0, z1, h, k) { h = Math.round(h / 3.2) * 3.2; blk(x0, x1, z0, z1, h, k); shopBand(x0, x1, z0, z1); BOX(x1 - x0 + 0.7, 0.9, z0 - z1 + 0.7, MAT("#e8e2d6"), (x0 + x1) / 2, h + 0.15, (z0 + z1) / 2, CITY); BOX(x1 - x0 + 0.3, 0.5, z0 - z1 + 0.3, MAT("#4a4650"), (x0 + x1) / 2, h + 0.85, (z0 + z1) / 2, CITY);
  for (let j = 0; j < 1 + Math.floor(rnd(k, 47) * 3); j++) BOX(1 + rnd(k + j, 48) * 2.5, 1.5 + rnd(k + j, 49) * 2, 1 + rnd(k + j, 50) * 2.5, MAT(["#8a8a92", "#6a6a72", "#a0a0a8"][j % 3]), lerp(x0 + 3, x1 - 3, rnd(k + j, 45)), h + 1.6, lerp(z1 + 3, z0 - 3, rnd(k + j, 46)), CITY);
  if (rnd(k, 52) < 0.35) { const ax = lerp(x0 + 4, x1 - 4, rnd(k, 53)), az = lerp(z1 + 4, z0 - 4, rnd(k, 54)); BOX(0.12, 6, 0.12, MAT("#3a3a40"), ax, h + 3.5, az, CITY); } }
const BGM = FAC2.map((F) => { const m = F.map.clone(), e = F.emi.clone(); for (const x of [m, e]) { x.needsUpdate = true; x.repeat.set(2.5, 2.5); } return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.85 }); });
function bgb(x, z, w, d, h, k) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [BGM[k % 10], BGM[k % 10], ROOFM, ROOFM, BGM[(k + 3) % 10], BGM[(k + 3) % 10]]); b.position.set(x, h / 2, z); CITY.add(b); BOX(w + 0.4, 0.6, d + 0.4, MAT("#e8e2d6"), x, h + 0.1, z, CITY); }
// ---------- Boden: Platz (Steinplatten), Straße, Kai, Spree ----------
const PAVE = ctex(256, 256, (c, w, h) => { c.fillStyle = "#8f8a82"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = rnd(x + y * 9, 3) < 0.5 ? "#aaa49a" : "#9a948a"; c.fillRect(x + 1, y + 1, 30, 30); } });
PAVE.wrapS = PAVE.wrapT = THREE.RepeatWrapping; PAVE.repeat.set(60, 60);
const GROUND = PLANE(600, 600, new THREE.MeshStandardMaterial({ map: PAVE, roughness: 0.8 }), CITY, -40, 0, -20, 0, -Math.PI / 2);
{ const t = ctex(256, 512, (c, w, h) => { c.fillStyle = "#3c3c44"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#44444c" : "#36363e"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } c.fillStyle = "#f4f2ea"; for (const x of [0.25, 0.75]) for (let y = 0; y < h; y += 64) c.fillRect(x * w - 3, y, 6, 36); c.fillStyle = "#f2c230"; c.fillRect(w / 2 - 5, 0, 4, h); c.fillRect(w / 2 + 2, 0, 4, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 25); const r = PLANE(14, 500, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), CITY, 32, 0.02, 0, 0, -Math.PI / 2); }
BOX(5, 0.18, 500, MAT("#b8b4ac"), 41.5, 0.09, 0, CITY); BOX(4, 0.4, 500, MAT("#8a8478"), 46, 0.2, 0, CITY);
// Spree: Kanal mit Mauern, Wasser sinkt, wenn das Wasser abhebt
BOX(24, 0.2, 500, MAT("#4a4438"), 60, -5, 0, CITY); for (const x of [48, 72]) BOX(0.8, 7.6, 500, MAT("#7a746a"), x, -1.4, 0, CITY);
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
// ---------- Weltzeituhr (neben den Bussen), Brunnen (erhöhtes Becken), Laternen, Bäume, Kioske ----------
const CLK = [11.5, -13.5];
{ const g = new THREE.Group(); g.position.set(CLK[0], 0, CLK[1]); CITY.add(g); BOX(3.2, 0.5, 3.2, MAT("#8a8a92"), 0, 0.25, 0, g); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5.4, 12), MAT("#b8b8c0", { metalness: 0.6, roughness: 0.3, flatShading: false })); c.position.y = 2.7; g.add(c);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.4, 24, 1, true), new THREE.MeshStandardMaterial({ map: ctex(512, 64, (cx, w, h) => { const C = ["#e8b23a", "#2e7fc2", "#d94a3a", "#2aa36b", "#f4f2ee", "#8a5ab0"]; for (let i = 0; i < 24; i++) { cx.fillStyle = C[i % 6]; cx.fillRect(i * w / 24, 0, w / 24 + 1, h); cx.fillStyle = "#1a1a1a"; cx.font = "900 20px Nunito"; cx.fillText(String((i + 1) % 24), i * w / 24 + 4, 40); } }), side: THREE.DoubleSide })); ring.position.y = 6.1; g.add(ring);
  BOX(3.9, 0.12, 3.9, MAT("#8a8a92"), 0, 5.35, 0, g).visible = false;
  const sp = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), MAT("#d8d8e0", { metalness: 0.7, flatShading: false })); sp.position.y = 8.1; g.add(sp); for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.9 + k * 0.35, 0.03, 6, 24), MAT("#d8d8e0", { metalness: 0.7 })); o.position.y = 8.1; o.rotation.set(k * 0.9, k, 0); g.add(o); } }
const FOUNT = [3.5, -22.5]; var FOUNTW;
{ const g = new THREE.Group(); g.position.set(FOUNT[0], 0, FOUNT[1]); CITY.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 1.7, 28, 1, true), MAT("#a89a8a", { side: THREE.DoubleSide })); b.position.y = 0.85; b.castShadow = b.receiveShadow = true; g.add(b); const rim = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.22, 6, 40), MAT("#b8aa98")); rim.rotation.x = Math.PI / 2; rim.position.y = 1.7; g.add(rim);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 4.85, 0.1, 28), new THREE.MeshStandardMaterial({ color: "#3a8ac0", roughness: 0.1, metalness: 0.2 })); w.position.y = 1.5; g.add(w); FOUNTW = w;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.0, 3.6, 12), MAT("#9a7a5a", { metalness: 0.5 })); col.position.set(1.6, 2.6, -1.6); g.add(col); }
const LAMPS = []; for (const [x, z] of [[7.6, 13.6], [-8, 6], [-14, -10], [18, 14], [18, -20], [-24, 18], [-36, -6], [10, 30], [-16, 36], [22, 40], [22, -42], [-6, -4]]) { BOX(0.16, 6, 0.16, MAT("#2a2a30"), x, 3, z, CITY); BOX(0.8, 0.3, 0.8, MAT("#2a2a30"), x, 6.05, z, CITY); LAMPS.push(BOX(0.6, 0.2, 0.6, EMI("#fff4d8", 0.6), x, 5.85, z, CITY)); }
function treeR(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); CITY.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 3, 8), MAT("#6a4a32")); tr.position.y = 1.5; tr.castShadow = true; g.add(tr); for (const [dx, dy, dz, r] of [[0, 4.2, 0, 1.9], [0.9, 3.6, 0.4, 1.3], [-0.8, 3.7, -0.3, 1.4], [0.2, 5.2, -0.2, 1.2]]) { const c = new THREE.Mesh(PG.sph, MATS("#4f9a4a")); c.scale.setScalar(r); c.position.set(dx, dy, dz); c.castShadow = true; g.add(c); } return g; }
for (let z = -66; z < 60; z += 12) treeR(23.2, z, 0.95 + rnd(z, 1) * 0.2); for (let z = -120; z < 120; z += 14) treeR(76.5, z, 0.9);
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#f2ece0"), 0, 1.3, 0, g); BOX(4.4, 0.3, 3.4, MAT(col), 0, 2.75, 0.3, g); BOX(3.4, 0.9, 0.05, MAT("#9ec2e6", { roughness: 0.1 }), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t }), 0, 3.4, 1.2, g); return g; }
const KIOSKS = [[-12, 30, Math.PI, "CURRYWURST", "#d33a2a"], [16, 22, -Math.PI / 2, "SPÄTI", "#2a6ad3"], [-16, 8, Math.PI / 2, "DÖNER", "#e8a02a"]]; KIOSKS.forEach((k) => kiosk(...k));
// Großbildschirm an der Westfassade („Guten Morgen“)
function newsDraw(c, w, h) { const s = w / 512; c.textAlign = "center"; c.textBaseline = "middle"; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1a5aa8"); g.addColorStop(1, "#06122a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = `900 ${100 * s}px Nunito`; c.fillText("GUTEN MORGEN", w / 2, h * 0.42); c.fillStyle = "#ffd21a"; c.font = `900 ${44 * s}px Nunito`; c.fillText("BERLIN · 08:14 · 21°C", w / 2, h * 0.68); }
{ const w = 26, h = 15, tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => newsDraw(c, cw, ch)); const g = new THREE.Group(); g.position.set(-49.6, 26, 2); g.rotation.y = Math.PI / 2; CITY.add(g); BOX(w + 0.8, h + 0.8, 0.4, MAT("#121218"), 0, 0, -0.22, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))); }
// ---------- LAVA ----------
// kachelbare Texturen: glühende Lava (Grund), Kruste (Schollen mit Lücken), erkaltetes Gestein
const VOR = (() => { const n = 34, P = []; for (let k = 0; k < n; k++) P.push([rnd(k, 71), rnd(k, 72)]); return (u, v) => { let d1 = 9, d2 = 9; for (const [px, py] of P) for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const d = Math.hypot(u - px - ox, v - py - oy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return [d1, d2 - d1]; }; })();
const VS = 256, VD = (() => { const a = new Float32Array(VS * VS * 2); for (let y = 0; y < VS; y++) for (let x = 0; x < VS; x++) { const [d1, e] = VOR(x / VS, y / VS); a[(y * VS + x) * 2] = d1; a[(y * VS + x) * 2 + 1] = e; } return a; })();
function vtex(fn) { return ctex(VS, VS, (c, w, h) => { const im = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const r = fn(VD[i * 2], VD[i * 2 + 1], i % w, Math.floor(i / w)); im.data.set(r, i * 4); } c.putImageData(im, 0, 0); }); }
const nz = (x, y) => (Math.sin(x * 0.21 + Math.sin(y * 0.13) * 2) + Math.sin(y * 0.17 + Math.sin(x * 0.11) * 2)) * 0.25 + 0.5;
const LAVAT = vtex((d1, e, x, y) => { const g = clamp(1 - e / 0.09), n = nz(x, y); const r = 255, gg = Math.round(lerp(70, 220, g * 0.8 + n * 0.2)), b = Math.round(lerp(10, 90, g * g)); return [r, gg, b, 255]; });
const CRUSTT = vtex((d1, e, x, y) => { const a = e < 0.03 ? 0 : e < 0.055 ? (e - 0.03) / 0.025 : 1, n = nz(x * 2, y * 2), k = 1 - d1 * 0.9; return [Math.round(60 + 40 * n * k), Math.round(28 + 14 * n), 20, Math.round(255 * a * 0.92)]; });
const ROCKT = vtex((d1, e, x, y) => { const n = nz(x * 3, y * 3), c = e < 0.025 ? 0.45 : 1, v = (70 + 40 * n) * c; return [Math.round(v), Math.round(v * 0.93), Math.round(v * 0.88), 255]; });
for (const t of [LAVAT, CRUSTT, ROCKT]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(110, 110); }
const LAVAM = new THREE.MeshBasicMaterial({ map: LAVAT, transparent: true, opacity: 0, toneMapped: false, fog: true, depthWrite: true });
const CRUSTM = new THREE.MeshStandardMaterial({ map: CRUSTT, transparent: true, opacity: 0, roughness: 0.9, depthWrite: false });
const ROCKM = new THREE.MeshStandardMaterial({ map: ROCKT, transparent: true, opacity: 0, roughness: 0.95 });
const LAVA = new THREE.Group(); CITY.add(LAVA);
for (const [x0, x1] of [[-500, 47.6], [72.4, 500]]) { const w = x1 - x0, cx = (x0 + x1) / 2; for (const [m, dy] of [[LAVAM, 0], [CRUSTM, 0.012], [ROCKM, 0.02]]) { const p = PLANE(w, 1000, m, LAVA, cx, dy, 0, 0, -Math.PI / 2); p.receiveShadow = m !== LAVAM; p.renderOrder = dy ? 2 : 1; } }
// Lava-Front (rollt vom Fernsehturm heran) und Erstarrungs-Front (breitet sich von der Weltzeituhr aus) per Shader
const LU = { uC: { value: new THREE.Vector2(-20, -32) }, uR: { value: 0 }, uC2: { value: new THREE.Vector2(11.5, -13.5) }, uR2: { value: 0 } };
function frontMat(m, kind) { m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, LU); sh.vertexShader = "varying vec3 vWP;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = "varying vec3 vWP; uniform vec2 uC, uC2; uniform float uR, uR2;\n" + sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n float fd = distance(vWP.xz, uC); if (fd > uR) discard; float fe = smoothstep(uR - 3.0, uR, fd); float rd = distance(vWP.xz, uC2); float re = smoothstep(uR2 - 3.5, uR2, rd);" +
      (kind === 0 ? "\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.6, 1.4, 0.8), fe);" : kind === 1 ? "\n diffuseColor.a *= 1.0 - fe;" : "\n if (rd > uR2) discard;"));
    if (kind === 2) sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.38, 0.05) * re * 2.2;"); }; m.customProgramCacheKey = () => "front" + kind; return m; }
LAVA.children.forEach((p) => { const tex = p.material.map.clone(); tex.needsUpdate = true; tex.repeat.set(p.geometry.parameters.width / 5, 1000 / 5); const k = p.material === LAVAM ? 0 : p.material === CRUSTM ? 1 : 2; p.material = frontMat(p.material.clone(), k); p.material.map = tex; if (k !== 1) { p.material.transparent = false; p.material.opacity = 1; } });
const LAVALIGHT = new THREE.PointLight("#ff6a1a", 0, 26, 1.4); SC.add(LAVALIGHT);
// Blasen auf der Lava
const BUBM = new THREE.MeshBasicMaterial({ color: "#ffb030", toneMapped: false }); const BUBS = []; for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(PG.hemi, BUBM); m.visible = false; SC.add(m); BUBS.push(m); }
// Glut-Funken
const EMBT = ctex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, "rgba(255,240,180,1)"); g.addColorStop(0.4, "rgba(255,140,30,0.8)"); g.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
const EMBERS = []; for (let k = 0; k < 70; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: EMBT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; s.renderOrder = 4; SC.add(s); EMBERS.push(s); }
// Dampf / Rauch
const PUFFT = ctex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.5, "rgba(240,240,240,0.55)"); g.addColorStop(1, "rgba(240,240,240,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const PUFFS = []; for (let k = 0; k < 110; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, color: "#d8d0c4" })); s.visible = false; s.renderOrder = 3; SC.add(s); PUFFS.push(s); }
// ---------- Fahrzeuge ----------
const CARC = ["#d94a3a", "#2e7fc2", "#f4f2ee", "#1d1d24", "#e6b23a", "#2aa36b", "#8a8a92", "#e86a9a", "#f08a3a"];
function carR(col) { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.35, metalness: 0.3 }), gl = MATS("#1e2a3a", { roughness: 0.08, metalness: 0.6 });
  PM(PG.cap, body, 0.95, 0.75, 0.55, 0, 0.62, 0, g, Math.PI / 2); PM(PG.sph, gl, 0.78, 0.5, 1.15, 0, 1.08, -0.15, g); PM(PG.sph, body, 0.8, 0.38, 1.2, 0, 1.12, -0.15, g).scale.set(0.82, 0.42, 1.05);
  for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) PM(PG.cyl, MATS("#141418"), 0.36, 0.26, 0.36, wx, 0.36, wz, g, 0, Math.PI / 2);
  for (const sx of [-0.55, 0.55]) { PM(PG.sph, MATS("#fff6d8", { emissive: "#fff6d8", emissiveIntensity: 0.6 }), 0.16, 0.1, 0.05, sx, 0.72, -2.18, g); PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2a1a", emissiveIntensity: 0.5 }), 0.15, 0.09, 0.05, sx, 0.78, 2.18, g); } return g; }
function busR(col = "#f2c230", label = "M48") { const g = new THREE.Group(); CITY.add(g); const body = MATS(col, { roughness: 0.4, metalness: 0.2 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.0, 11.5), body); b.position.y = 1.85; b.castShadow = b.receiveShadow = true; g.add(b); for (const sx of [-1, 1]) BOX(0.05, 1.1, 10.2, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), sx * 1.29, 2.4, 0.2, g);
  BOX(2.3, 1.2, 0.05, MATS("#1e2a3a", { roughness: 0.08, metalness: 0.5 }), 0, 2.3, -5.76, g); BOX(2.58, 0.25, 11.55, MATS("#2a2a30"), 0, 0.42, 0, g); BOX(1.4, 0.25, 2.2, MATS("#d8d4cc"), 0, 3.47, 2.5, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = "#111"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffb02a"; c.font = "900 44px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label + " ALEX", w / 2, h / 2 + 2); }); BOX(1.8, 0.4, 0.05, new THREE.MeshBasicMaterial({ map: t }), 0, 3.05, -5.78, g);
  for (const z of [-3.8, 3.6]) for (const sx of [-1.1, 1.1]) PM(PG.cyl, MATS("#141418"), 0.5, 0.32, 0.5, sx, 0.5, z, g, 0, Math.PI / 2); return g; }
// Straße: Autos fahren bis zum Zischen, bremsen, sinken etwas ein
const ROADV = []; for (const [lx, dir] of [[27.5, 1], [30.5, 1], [33.5, -1], [36.5, -1]]) for (let z = -100; z < 100; z += 11 + rnd(lx * 9 + z, 1) * 9) ROADV.push({ g: carR(CARC[Math.floor(rnd(lx + z * 3, 2) * 9)]), x: lx, z, ry: dir > 0 ? Math.PI : 0, v: dir * (9 + rnd(z, 3) * 3), sink: 0.25 + rnd(z, 4) * 0.25, i: ROADV.length });
for (const [x, z, d, l] of [[30.5, 30, 1, "M48"], [33.5, -24, -1, "TXL"], [27.5, -60, 1, "200"]]) ROADV.push({ g: busR("#f2c230", l), x, z, ry: d > 0 ? Math.PI : 0, v: d * 8, sink: 0.3, i: ROADV.length });
// Platz: Kleinkram, der in der Lava versinkt
function benchR() { const g = new THREE.Group(); CITY.add(g); BOX(1.8, 0.08, 0.5, MAT("#8a5a3a"), 0, 0.45, 0, g); BOX(1.8, 0.4, 0.06, MAT("#8a5a3a"), 0, 0.75, -0.24, g); for (const sx of [-0.8, 0.8]) BOX(0.08, 0.45, 0.5, MAT("#2a2a30"), sx, 0.22, 0, g); return g; }
function bin() { const g = new THREE.Group(); CITY.add(g); PM(PG.cyl, MATS("#e8762a"), 0.3, 0.9, 0.3, 0, 0.45, 0, g); return g; }
function bike() { const g = new THREE.Group(); CITY.add(g); for (const z of [-0.5, 0.5]) PM(PG.tor, MATS("#1a1a1e"), 0.33, 0.33, 0.33, 0, 0.36, z, g, 0, 0).rotation.y = Math.PI / 2; BOX(0.05, 0.05, 1.0, MAT(CARC[g.id % 9]), 0, 0.6, 0, g).rotation.x = 0.3; BOX(0.05, 0.5, 0.05, MAT("#1a1a1e"), 0, 0.75, -0.4, g); BOX(0.5, 0.04, 0.04, MAT("#1a1a1e"), 0, 1.0, -0.4, g); return g; }
function planterR() { const g = new THREE.Group(); CITY.add(g); BOX(1, 0.7, 1, MAT("#9a8a7a"), 0, 0.35, 0, g); PM(PG.sph, MATS("#4f9a4a"), 0.6, 0.5, 0.6, 0, 0.9, 0, g); return g; }
// Sperrzonen (dein Weg, Busse, Brunnen, Uhr)
const KEEP = [[-3, 11, -27, 15], [CLK[0] - 3, CLK[0] + 3, CLK[1] - 3, CLK[1] + 3]], freeAt = (x, z, m = 0) => !KEEP.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m) && Math.hypot(x - FTC[0], z - FTC[1]) > 20;
const SMALL = []; for (let k = 0; k < 60; k++) { const x = -44 + rnd(k, 11) * 66, z = -64 + rnd(k, 12) * 106; if (!freeAt(x, z, 1)) continue; const g = [benchR, bin, bike, planterR][k % 4](); SMALL.push({ g, x, z, ry: rnd(k, 13) * 6, sp: 0.05 + rnd(k, 14) * 0.08, i: k }); }
// Litfaßsäulen (Rettungsinseln)
function litfass(x, z, k) { const g = new THREE.Group(); g.position.set(x, 0, z); CITY.add(g); const tex = ctex(256, 128, (c, w, h) => { const C = ["#e8b23a", "#2e7fc2", "#d94a3a", "#2aa36b", "#8a5ab0", "#f08a3a"]; for (let i = 0; i < 4; i++) { c.fillStyle = C[(i + k) % 6]; c.fillRect(i * w / 4, 0, w / 4, h); c.fillStyle = "#fff"; c.font = "900 22px Nunito"; c.fillText(["KINO", "OPER", "SALE", "ZOO"][(i + k) % 4], i * w / 4 + 8, 70); } });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.8, 18), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); c.position.y = 1.4; c.castShadow = c.receiveShadow = true; g.add(c); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.25, 18), MAT("#2a5a3a")); top.position.y = 2.92; g.add(top); return g; }
// Rettungsplätze für Passanten: [x, z, Höhe, Art]
const PERCH = []; { let k = 0; for (const [x, z] of [[-10, 0], [-22, -8], [14, 2], [-30, 22], [-4, 30], [16, -30], [-26, -24], [8, 40], [-38, 4], [-14, -40]]) { litfass(x, z, k++); PERCH.push([x, z, 3.05, "lit"]); } }
for (const [x, z, ry] of KIOSKS) for (const dx of [-1.1, 1.1]) PERCH.push([x + Math.cos(ry) * dx, z - Math.sin(ry) * dx, 2.9, "kiosk"]);
const PCARS = []; for (const [x, z, ry, c] of [[-6, 16, 0.4, 2], [-18, 14, 1.2, 4], [16, 10, -0.3, 6], [-24, -2, 2.0, 1], [-8, -12, 0.7, 7], [18, -6, 1.6, 5], [-32, 12, 2.8, 8]]) { const g = carR(CARC[c]); g.position.set(x, 0, z); g.rotation.y = ry; PCARS.push(g); PERCH.push([x, z, 1.45, "car"]); }
// ---------- Menschen ----------
const ALL = [];
const mk = (i, o = {}, sc = 1) => { const p = person2(i, { boots: ["#2a2a30", "#f4f2ee", "#8a3a2a"][i % 3], ...o }); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); p.sc = sc; return p; };
const PEOPLE = PERCH.map(([x, z, h, kind], i) => { const kid = rnd(i, 23) < 0.15, p = mk(800 + i, { top: CLO[i % 10], hat: rnd(i, 24) < 0.15 ? CLO[(i + 4) % 10] : undefined }, kid ? 0.72 : 0.95 + rnd(i, 25) * 0.1); const a = rnd(i, 26) * 6.283, r = 2.2 + rnd(i, 27) * 1.5;
  Object.assign(p, { px: x, pz: z, ph: h, sx: x + Math.cos(a) * r, sz: z + Math.sin(a) * r, tj: 0.25 + rnd(i, 28) * 1.6, seed: 800 + i, ry0: rnd(i, 29) * 6.283 }); return p; });
// Passanten an Laternen
const HANGERS = LAMPS.slice(1, 6).map((L, i) => { const p = mk(900 + i, { top: CLO[(i + 3) % 10] }); Object.assign(p, { lx: L.position.x, lz: L.position.z, seed: 900 + i, tj: 0.4 + rnd(i, 31) }); return p; });
const KUMPEL = mk(77, { top: "#e6b23a", hat: "#2e7fc2", hat2: "#f4f2ee" }); KUMPEL.seed = 77;
const THIEF = mk(92, GUENTHER_OPT, 1.05); THIEF.seed = 92;
// Günthers Gehstock (in der linken Hand)
const CANE = new THREE.Group(); { const m = MATS("#6a3a1e", { roughness: 0.6 }); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.85, 8), m); s.position.y = -0.425; CANE.add(s); const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12, Math.PI), m); h.position.set(0.07, 0.0, 0); CANE.add(h); }
THIEF.arms[0].add(CANE); CANE.position.set(0, -0.6, 0.08); CANE.rotation.x = 0;
const HATW = THIEF.hatG.clone(); HATW.scale.setScalar(1.05); CITY.add(HATW); HATW.visible = false;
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
// ---------- Leben: Sonnenuntergangs-Wolken, Vogelschwärme, Tauben, Nachrichten-Hubschrauber, Passanten an den Fassaden ----------
const SUNDIR = new THREE.Vector3(-0.55, 0.2, -0.81).normalize();
LAMPS.forEach((l) => (l.material = MAT("#ffe2a8", { emissive: "#ffd28a", emissiveIntensity: 2.2 })));
const CLOUDS = []; for (let k = 0; k < 22; k++) { const a = rnd(k, 301) * 6.283, r = 420 + rnd(k, 302) * 500, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFFT, transparent: true, depthWrite: false, fog: false, color: "#ffb48a", opacity: 0.85 })); s.position.set(Math.cos(a) * r, 90 + rnd(k, 303) * 110, Math.sin(a) * r); s.scale.set(160 + rnd(k, 304) * 160, 40 + rnd(k, 305) * 35, 1); s.renderOrder = -1; SC.add(s); CLOUDS.push(s); }
const BIRDM = MATS("#2a2228"); const BIRDS = []; for (let f = 0; f < 3; f++) for (let k = 0; k < 9; k++) { const g = new THREE.Group(); PM(PG.sph, BIRDM, 0.12, 0.08, 0.3, 0, 0, 0, g); const w = [-1, 1].map((sd) => { const p = new THREE.Group(); g.add(p); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.22), new THREE.MeshStandardMaterial({ color: "#2a2228", side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.x = sd * 0.3; p.add(m); return p; }); SC.add(g); BIRDS.push({ g, w, f, k }); }
const PIGEONS = []; for (let k = 0; k < 22; k++) { const g = new THREE.Group(); const c = MATS(["#8a8e98", "#6a6e78", "#a8aab2"][k % 3]); PM(PG.sph, c, 0.11, 0.1, 0.17, 0, 0.12, 0, g); PM(PG.sph, c, 0.065, 0.065, 0.065, 0, 0.23, 0.12, g); PM(PG.sph, MATS("#e8a030"), 0.02, 0.015, 0.035, 0, 0.22, 0.19, g); const w = [-1, 1].map((sd) => { const p = new THREE.Group(); p.position.set(sd * 0.08, 0.16, 0); g.add(p); PM(PG.sph, c, 0.16, 0.02, 0.09, sd * 0.14, 0, 0, p); return p; }); CITY.add(g); const x = 0 + rnd(k, 311) * 9, z = 11 + rnd(k, 312) * 8; PIGEONS.push({ g, w, x, z, k }); }
const HELI = new THREE.Group(); { const b = MATS("#e8eaee", { roughness: 0.4, metalness: 0.3 }), r = MATS("#c0392b"); PM(PG.cap, b, 0.9, 1.1, 0.9, 0, 0, 0, HELI, Math.PI / 2); PM(PG.sph, MATS("#1e2a3a", { roughness: 0.1, metalness: 0.6 }), 0.8, 0.7, 0.9, 0, 0.1, 1.0, HELI); PM(PG.cyl, b, 0.18, 4.2, 0.18, 0, 0.3, -2.8, HELI, Math.PI / 2); PM(PG.cyl, r, 0.9, 0.12, 0.9, 0, 0, 0, HELI).scale.set(0.92, 0.12, 0.92);
  const rot = new THREE.Group(); rot.position.y = 1.05; HELI.add(rot); for (let k = 0; k < 2; k++) BOX(9, 0.06, 0.32, MATS("#2a2a30"), 0, 0, 0, rot).rotation.y = k * Math.PI / 2; HELI.userData.rot = rot; const tr = new THREE.Group(); tr.position.set(0.25, 0.6, -4.8); HELI.add(tr); BOX(0.05, 1.6, 0.18, MATS("#2a2a30"), 0, 0, 0, tr); HELI.userData.tr = tr;
  for (const sx of [-0.7, 0.7]) BOX(0.08, 0.08, 2.6, MATS("#2a2a30"), sx, -1.0, 0.2, HELI); HELI.userData.blink = PM(PG.sph, MATS("#ff3a2a", { emissive: "#ff2010", emissiveIntensity: 3 }), 0.12, 0.12, 0.12, 0, -0.5, -4.2, HELI); } SC.add(HELI);
const WALKERS = []; for (let k = 0; k < 16; k++) { const row = k % 2, p = mk(950 + k, { top: CLO[(k * 3) % 10] }, 0.95 + rnd(k, 321) * 0.1); Object.assign(p, row ? { fx: -50, x0: -46.5, z0: -60 + rnd(k, 322) * 110, dir: rnd(k, 323) < 0.5 ? 1 : -1 } : { fz: 50, x0: -46 + rnd(k, 324) * 66, z0: 47, dir: rnd(k, 325) < 0.5 ? 1 : -1 }, { seed: 950 + k, row }); WALKERS.push(p); }
// Spezial-Objekte entlang deines Wegs: Bank, 3 Autos, 2 Busse, Kumpel-Auto
const MEB = benchR(); MEB.position.set(5.6, 0, 9.6); MEB.rotation.y = 0.15;
const HCP = [[5.0, 5.2, 0.5], [3.6, 1.2, -0.3], [2.6, -2.8, 0.25]]; const HC = HCP.map(([x, z, ry], k) => { const g = carR(["#2e7fc2", "#e86a9a", "#f4f2ee"][k]); g.position.set(x, 0, z); g.rotation.y = ry; return g; });
const HCK = carR("#d94a3a"); HCK.position.set(9.2, 0, 7.4); HCK.rotation.y = -0.2;
const BUSA = busR("#f2c230", "100"), BUSB = busR("#f2c230", "M41"); for (const [b, z] of [[BUSA, -8.0], [BUSB, -13.0]]) { b.position.set(3.5, 0, z); b.rotation.y = Math.PI / 2; }
const PHONET = ctex(256, 512, () => {}); let PHONES = -1;
function phoneDraw(mode, n) { const st = mode * 100 + n; if (PHONES === st) return; PHONES = st; redraw(PHONET, (c, w, h) => { c.textAlign = "center"; c.textBaseline = "middle";
  if (mode === 0) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#3a2a8a"); g.addColorStop(1, "#e86a9a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 96px Nunito"; c.fillText("08:14", w / 2, h * 0.3); c.font = "900 26px Nunito"; c.fillText("Montag, 7. Juni", w / 2, h * 0.4); return; }
  c.fillStyle = n % 2 ? "#3a0608" : "#1a0406"; c.fillRect(0, 0, w, h); c.fillStyle = "#e3262b"; c.fillRect(0, 0, w, 90); c.fillStyle = "#fff"; c.font = "900 30px Nunito"; c.fillText("⚠ WARNUNG", w / 2, 46); c.font = "900 28px Nunito"; c.fillText("LAVA WIRD", w / 2, 150); c.fillText("STEIN IN", w / 2, 186); c.fillStyle = "#ffd21a"; c.font = "900 170px Nunito"; c.fillText(String(n), w / 2, 330); c.fillStyle = "#fff"; c.font = "900 26px Nunito"; c.fillText("SEKUNDEN", w / 2, 440); }); }
phoneDraw(0, 0);
function phoneMesh() { const g = new THREE.Group(); const b = BOX(0.075, 0.155, 0.009, MATS("#141418"), 0, 0, 0, g); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.142), new THREE.MeshBasicMaterial({ map: PHONET, toneMapped: false })); s.position.z = 0.0052; g.add(s); return g; }
const PHONE = phoneMesh(); SC.add(PHONE); PHONE.scale.setScalar(1.6);
// ---------- Hände (blauer Hoodie, Hautfarbe) ----------
const HANDS = new THREE.Group(); HANDS.scale.setScalar(0.85); HANDS.position.y = 0.065; CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); const sl = new THREE.Mesh(capGeo(0.055, 0.34), MATS(ME_OPT.top)); sl.rotation.x = Math.PI / 2; sl.position.set(0, 0, 0.26); g.add(sl); PM(PG.tor, MATS("#24489a"), 0.056, 0.056, 0.07, 0, 0, 0.05, g); PM(PG.sph, MATS(ME_OPT.skin), 0.046, 0.026, 0.07, 0, -0.004, -0.04, g); for (let f = 0; f < 4; f++) PM(PG.cap, MATS(ME_OPT.skin), 0.011, 0.016, 0.011, (f - 1.5) * 0.02 * -sd, -0.002, -0.115, g, Math.PI / 2); PM(PG.cap, MATS(ME_OPT.skin), 0.013, 0.016, 0.013, sd * -0.05, 0.004, -0.06, g, Math.PI / 2, sd * 0.6); return { g, sd }; });
const HPHONE = phoneMesh(); HAND[1].g.add(HPHONE); HPHONE.position.set(0, 0.02, -0.1); HPHONE.rotation.set(-1.2, 0, 0); HPHONE.scale.setScalar(1.1);
function render3D() { R3.render(SC, CAM); return glc; }
