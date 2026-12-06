// ==================== Welt: Platz → Trichter → Gasse → Dach 1 → Lücke → Dach 2 → Hochbahn (eine durchgehende Strecke) ====================
const CITY = new THREE.Group(); SC.add(CITY);
const R1H = 10, R2H = 8.5, TRH = 7.5, TZ = -122.2; // Dachhöhen, Zugdach, Gleismitte
const GRAVEL = (() => { const t = ctex(256, 256, (c, w, h) => { c.fillStyle = "#77716a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = ["#8a847a", "#66605a", "#9a9488", "#55504a"][i % 4]; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 2 + rnd(i, 3) * 3, 2 + rnd(i, 4) * 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); })();
const ROOFM = MAT("#4e4a52");
function facade2(base, seed) { const win = (c, x, y, emiOnly) => { const on = rnd(x * 7 + y + seed, 9) < 0.5, warm = rnd(x + y + seed, 3) < 0.6; if (emiOnly) { if (on) { c.fillStyle = warm ? "#ffae5a" : "#ffd8a0"; c.fillRect(x, y, 24, 22); } return; } c.fillStyle = on ? (warm ? "#ffc070" : "#ffe2b0") : "#1c1e26"; c.fillRect(x, y, 24, 22); c.fillStyle = "#0000004a"; c.fillRect(x - 2, y + 22, 28, 4); c.fillStyle = "#ffffff1c"; c.fillRect(x - 2, y - 3, 28, 3); };
  const map = ctex(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i + seed, 1) < 0.5 ? "#00000016" : "#ffffff0d"; c.fillRect(rnd(i + seed, 2) * w, rnd(i + seed, 3) * h, 10, 4); } for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, false); });
  const emi = ctex(256, 512, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); for (let y = 14; y < h; y += 34) for (let x = 12; x < w; x += 40) win(c, x, y, true); });
  for (const t of [map, emi]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, emi }; }
const FAC2 = ["#8a4e3c", "#a0664a", "#6e4a3e", "#94704f", "#7a5a52", "#5e4a4a", "#b07a56", "#86563e"].map((b, i) => facade2(b, i * 131));
function facMat(k, r1, r2) { const F = FAC2[k % FAC2.length], m = F.map.clone(), e = F.emi.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(r1, r2); e.repeat.set(r1, r2); return new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: "#ffffff", emissiveIntensity: 0.85, roughness: 0.85 }); }
// Block: x0<x1, z0>z1 (z0 = Vorderseite Richtung Platz)
function blk(x0, x1, z0, z1, h, k, top = ROOFM, par = CITY) { const w = x1 - x0, d = z0 - z1; const mw = facMat(k, w / 8, h / 16), md = facMat(k + 3, d / 8, h / 16);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, top, top, mw, mw]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; par.add(b); return b; }
const cornice = (x0, x1, z0, z1, h) => BOX(x1 - x0 + 0.5, 0.5, z0 - z1 + 0.5, MAT("#3e3a42"), (x0 + x1) / 2, h + 0.25, (z0 + z1) / 2, CITY);
function bld(x0, x1, z0, z1, h, k) { blk(x0, x1, z0, z1, h, k); cornice(x0, x1, z0, z1, h); }
function parapet(x0, x1, z0, z1, h, hh = 0.8) { const m = MAT("#6a5e5a"); BOX(x1 - x0, hh, 0.3, m, (x0 + x1) / 2, h + hh / 2, z0 - 0.15, CITY); BOX(x1 - x0, hh, 0.3, m, (x0 + x1) / 2, h + hh / 2, z1 + 0.15, CITY); BOX(0.3, hh, z0 - z1, m, x0 + 0.15, h + hh / 2, (z0 + z1) / 2, CITY); BOX(0.3, hh, z0 - z1, m, x1 - 0.15, h + hh / 2, (z0 + z1) / 2, CITY); }
// ---------- Boden ----------
{ const asph = ctex(512, 512, (c, w, h) => { c.fillStyle = "#3a3840"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = rnd(i, 1) < 0.5 ? "#46444c" : "#2e2c34"; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 3, 3); } }); asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(120, 120);
  PLANE(1600, 1600, new THREE.MeshStandardMaterial({ map: asph, roughness: 0.4, metalness: 0.1 }), CITY, 200, 0, -150, 0, -Math.PI / 2);
  const pave = ctex(256, 256, (c, w, h) => { c.fillStyle = "#9a8676"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = rnd(x + y * 9, 5) < 0.5 ? "#a8927f" : "#8e7a6c"; c.fillRect(x + 1, y + 1, 30, 30); } }); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(22, 32);
  PLANE(44, 64, new THREE.MeshStandardMaterial({ map: pave, roughness: 0.5, metalness: 0.05 }), CITY, 0, 0.01, -2, 0, -Math.PI / 2);
  // Pfützen (Spiegelungen)
  for (const [x, z, s] of [[3, -6, 2.2], [-5, -14, 3], [-1.5, -24, 2.5], [6, 6, 2.8], [0.5, -52, 1.6], [-0.6, -63, 1.4]]) PLANE(s, s * 0.6, MAT("#1a1a22", { roughness: 0.05, metalness: 0.9 }), CITY, x, 0.02, z, 0, -Math.PI / 2); }
// ---------- Platz: Gebäude ringsum ----------
for (const sx of [-1, 1]) { let z = 34, k = sx > 0 ? 2 : 0; while (z > -30) { const d = Math.min(z + 30, 12 + rnd(k, 3) * 8), h = 34 + rnd(k, 4) * 26; bld(sx > 0 ? 22 : -42, sx > 0 ? 42 : -22, z, z - d, h, k); z -= d; k++; } }
bld(-42, 42, 50, 34, 46, 4);
// Trichter (z -30 … -44) und Straßenblöcke bis zur Gasse
bld(-36, -8, -30, -70, 34, 1); bld(8, 36, -30, -70, 40, 5);
bld(-8, -2.5, -44, -70, 20, 2); bld(2.5, 8, -44, -70, 18, 6);
// Dach 1 (Kletterhaus) + Nachbarn
blk(-15, 15, -70, -96, R1H, 3, GRAVEL); parapet(-15, 15, -70, -96, R1H, 0.75);
bld(-40, -15, -70, -96, 22, 0); bld(15, 40, -70, -96, 26, 4);
// Dach 2 + Nachbarn
blk(-15, 15, -102, -118, R2H, 6, GRAVEL); parapet(-15, 15, -102, -118, R2H, 0.6);
bld(-40, -15, -102, -118, 14, 2); bld(15, 40, -102, -118, 12, 5);
// Häuser entlang der Hochbahn (Nord- und Südseite) + Straße zwischen den Dächern
{ let x = 40, k = 7; while (x < 560) { const w = 16 + rnd(k, 1) * 16, h = 9 + rnd(k, 2) * 16; bld(x, x + w - 0.5, -100, -118, h, k); x += w; k++; } x = -300; while (x < -40) { const w = 16 + rnd(k, 1) * 16; bld(x, x + w - 0.5, -100, -118, 10 + rnd(k, 2) * 14, k); x += w; k++; } }
{ let x = -300, k = 30; while (x < 560) { const w = 18 + rnd(k, 1) * 18, h = Math.abs(x) < 20 ? 40 : x > 45 && x < 100 ? 26 + rnd(k, 2) * 8 : 12 + rnd(k, 2) * 22; if (x < -12 && x + w > -12) { bld(x, -12.5, -129.5, -150, 16 + rnd(k, 2) * 10, k); bld(-12, 12, -129.5, -150, 40, k + 1); x = 12.5; k += 2; continue; } bld(x, x + w - 0.5, -129.5, -150, h, k); x += w; k++; } }
for (const sx of [-1, 1]) for (let z = 30; z > -40; z -= 16) bld(Math.min(sx * 60, sx * 90), Math.max(sx * 60, sx * 90), z, z - 15, 30 + rnd(z + sx * 9, 2) * 30, Math.abs(z) + (sx > 0 ? 3 : 0));
// Fernsehturm (in Fahrtrichtung der S-Bahn)
{ const ft = new THREE.Group(); ft.position.set(330, 0, -230); CITY.add(ft); const cm = MAT("#d8d4cc", { flatShading: false }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 210, 16), cm); sh.position.y = 105; ft.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 16), MAT("#b8bcc8", { metalness: 0.6, roughness: 0.3, flatShading: false })); ball.position.y = 215; ft.add(ball);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2, 80, 8), MAT("#e8e4dc")); ant.position.y = 270; ft.add(ant); for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.SphereGeometry(1.6, 6, 4), new THREE.MeshBasicMaterial({ color: "#ff3030", fog: false })); r.position.set(0, 240 + k * 18, 2); ft.add(r); } }
// ---------- Riesige Bildschirme ----------
function scr(w, h, x, y, z, ry, i, light = 0) { const tex = ctex(512, Math.round(512 * h / w), (c, cw, ch) => adDraw(c, cw, ch, i)); const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; CITY.add(g); BOX(w + 0.7, h + 0.7, 0.4, MAT("#121218"), 0, 0, -0.22, g); g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)); for (let k = 0; k < 4; k++) BOX(0.25, 0.25, 0.25, EMI("#ff3a3a", 2), -w / 2 + k * w / 3, -h / 2 - 0.6, 0.1, g);
  const L = light ? new THREE.PointLight("#ffffff", 0, light, 1.4) : null; if (L) { L.position.set(0, 0, 5); g.add(L); } const S = { tex, i, state: -1, L, g, w, h }; SCREENS.push(S); return S; }
for (const [sx, list] of [[-1, [[16, 9, 14, 12, 40], [10, 16, 31, -10, 0], [12, 7, 9, -20, 0], [9, 6, 24, 22, 0], [14, 8, 45, 4, 0]]], [1, [[18, 10, 16, 2, 40], [10, 7, 10, -20, 0], [12, 15, 34, 18, 0], [9, 6, 9, 22, 0], [14, 8, 44, -16, 0]]]]) list.forEach(([w, h, y, z, li], k) => scr(w, h, sx * 21.7, y, z, -sx * Math.PI / 2, k + (sx > 0 ? 1 : 0), li));
scr(8, 5, -7.7, 10, -37, Math.PI / 2, 2); scr(8, 5, 7.7, 13, -36, -Math.PI / 2, 0); scr(12, 7, -7.7, 24, -52, Math.PI / 2, 1); scr(12, 7, 7.7, 22, -50, -Math.PI / 2, 2);
const MAINS = scr(22, 13, 0, 27, -129.2, 0, 1, 0);
const VERD = scr(14, 8, 74, 13, -129.2, 0, 0, 0); // Bildschirm an der Bahnstrecke (Verdopplung)
// Laufband (Ticker) an der linken Fassade
const TICK = [0, 1].map((k) => { const t = ctex(2048, 64, (c, w, h) => { c.fillStyle = k ? "#2a0406" : "#06121e"; c.fillRect(0, 0, w, h); c.fillStyle = k ? "#ff4a3a" : "#7ad8ff"; c.font = "900 44px Nunito"; c.textBaseline = "middle"; const s = k ? "+++ EILMELDUNG +++ 1.000.000.000 € KOPFGELD +++ TOT ODER LEBENDIG " : "+++ BERLIN 18:42 · 14°C +++ S-BAHN: ALLE LINIEN PÜNKTLICH +++ HEUTE: KINO-NACHT "; let x = 0; while (x < w) { c.fillText(s, x, h / 2 + 2); x += c.measureText(s).width; } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2.2, 1); return t; });
const TICKM = new THREE.MeshBasicMaterial({ map: TICK[0], toneMapped: false }); { const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), TICKM); p.position.set(-21.6, 6.2, 2); p.rotation.y = Math.PI / 2; CITY.add(p); const p2 = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.5), TICKM); p2.position.set(21.6, 6.8, 2); p2.rotation.y = -Math.PI / 2; CITY.add(p2); }
// ---------- Platz-Möbel ----------
for (const [x, z] of [[-12, 18], [12, 18], [-12, -8], [12, -8], [-12, -26], [12, -26], [-6, -42], [6, -42]]) { BOX(0.14, 5.5, 0.14, MAT("#26262c"), x, 2.75, z, CITY); BOX(0.6, 0.25, 0.6, EMI("#ffe0a0", 2.2), x, 5.5, z, CITY); }
function kiosk(x, z, ry, label, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; CITY.add(g); BOX(4, 2.6, 2.6, MAT("#e8e0d0"), 0, 1.3, 0, g); BOX(4.4, 0.25, 3.2, MAT(col), 0, 2.75, 0.2, g); BOX(3.4, 0.9, 0.05, EMI("#ffe9c0", 0.8), 0, 1.6, 1.31, g);
  const t = ctex(256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 40px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 2); }); BOX(4, 0.9, 0.08, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 3.3, 1.2, g); }
kiosk(-15, 12, Math.PI / 2, "CURRYWURST", "#d33a2a"); kiosk(15, -14, -Math.PI / 2, "SPÄTI", "#2a6ad3");
for (const [x, z] of [[-17, -2], [17, 8], [-17, 24]]) { BOX(2.2, 0.45, 0.6, MAT("#6a4a32"), x, 0.45, z, CITY); BOX(0.1, 0.45, 0.5, MAT("#2a2a30"), x - 1, 0.22, z, CITY); BOX(0.1, 0.45, 0.5, MAT("#2a2a30"), x + 1, 0.22, z, CITY); }
// Autos: Taxis am Rand, Querauto zum Drüberspringen, Polizei
const TAXI = "#efe6c8";
for (const [x, z, r] of [[-19, 28, 0], [19, -27, Math.PI], [-19, 4, 0.1], [18.5, 14, Math.PI], [-12.5, -36, 0.5]]) car(CITY, x, z, TAXI, r);
const VCAR = car(CITY, 1.7, -35.2, "#c0392b", Math.PI / 2); // Motorhaube bei x≈0
const PBL = [MAT("#3a6aff", { emissive: "#3a6aff", emissiveIntensity: 3 }), MAT("#3a6aff", { emissive: "#3a6aff", emissiveIntensity: 3 })];
function police(x, z, ry) { const g = car(CITY, x, z, "#f2f4f6", ry); BOX(1.82, 0.18, 4.22, MAT("#2a4aa8"), 0, 0.62, 0, g); BOX(0.55, 0.16, 0.3, PBL[0], -0.3, 1.52, -0.2, g); BOX(0.55, 0.16, 0.3, PBL[1], 0.3, 1.52, -0.2, g); return g; }
police(5.5, -40.5, 0.5); police(-5.8, -99, Math.PI / 2); police(7.2, -98.6, -Math.PI / 2 + 0.2); police(-24, -99.5, Math.PI / 2);
const PL1 = new THREE.PointLight("#3a6aff", 0, 18, 1.6); PL1.position.set(5.5, 2.5, -40.5); CITY.add(PL1); const PL2 = new THREE.PointLight("#3a6aff", 0, 22, 1.5); PL2.position.set(0, 3, -99); CITY.add(PL2);
// ---------- Gasse ----------
{ const dm = MAT("#2f6a3e", { roughness: 0.5 }); for (const [x, z] of [[-1.9, -52], [1.95, -59.5]]) { BOX(1.0, 1.3, 2.0, dm, x, 0.65, z, CITY); BOX(1.06, 0.12, 2.06, MAT("#24502e"), x, 1.36, z, CITY); }
  for (const [x, z, s] of [[2.1, -48, 0.7], [-2.1, -61, 0.8], [-2.0, -62.2, 0.6], [2.0, -66, 0.7]]) BOX(s, s, s, MAT("#8a6a42"), x, s / 2, z, CITY);
  for (const [x, z] of [[-2.2, -55], [2.2, -63], [-2.1, -66.5]]) BOX(0.6, 0.5, 0.6, MAT("#141418", { roughness: 0.3 }), x, 0.25, z, CITY);
  const gr = (seed) => ctex(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const cols = ["#ff3a8a", "#3ad6ff", "#ffd21a", "#5dff8a", "#ff8a3a", "#b07aff"]; for (let k = 0; k < 7; k++) { c.fillStyle = cols[(seed + k) % 6]; c.font = `900 ${60 + rnd(seed + k, 1) * 70}px Nunito`; c.save(); c.translate(rnd(seed + k, 2) * w * 0.8, 60 + rnd(seed + k, 3) * h * 0.7); c.rotate((rnd(seed + k, 4) - 0.5) * 0.5); c.fillText(["BLN", "KIEZ", "030", "YO", "LOVE", "RAW", "SPREE"][(seed + k) % 7], 0, 0); c.restore(); } });
  for (const [x, z, ry, sd] of [[-2.48, -54, Math.PI / 2, 1], [2.48, -50, -Math.PI / 2, 2], [-2.48, -64, Math.PI / 2, 3], [2.48, -62, -Math.PI / 2, 4]]) { const p = PLANE(6, 3, new THREE.MeshStandardMaterial({ map: gr(sd), transparent: true, roughness: 0.7 }), CITY, x, 1.6, z, ry); p.renderOrder = 1; }
  const neon = ctex(256, 96, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.fillStyle = "#ff3a8a"; c.font = "900 70px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BAR", w / 2, h / 2 + 4); }); BOX(2.0, 0.75, 0.1, new THREE.MeshBasicMaterial({ map: neon, toneMapped: false }), -2.4, 3.6, -57, CITY).rotation.y = Math.PI / 2;
  const al = new THREE.PointLight("#ff6aa8", 5, 9, 1.6); al.position.set(-1.6, 3.4, -57); CITY.add(al);
  BOX(0.5, 0.18, 0.5, EMI("#ffe0a0", 2.5), 0, 4.2, -68.8, CITY); const al2 = new THREE.PointLight("#ffd8a0", 7, 12, 1.5); al2.position.set(0, 3.8, -68); CITY.add(al2);
  // CCTV-Kamera über dem Eingang
  BOX(0.06, 1.2, 0.06, MAT("#2a2a30"), 0, 8.6, -44.4, CITY); BOX(0.3, 0.22, 0.5, MAT("#e8e8ec"), 0, 8.0, -44.6, CITY); }
// Feuerleiter am Dach-1-Haus (Stirnwand z = -70)
const LAD = { x: 1.3, z: -69.86 };
{ const lm = MAT("#2a2a2e", { metalness: 0.6, roughness: 0.4 }); for (const sx of [-1, 1]) BOX(0.06, R1H + 1.4, 0.06, lm, LAD.x + sx * 0.26, (R1H + 1.4) / 2, LAD.z, CITY); for (let y = 0.3; y < R1H + 1.2; y += 0.32) BOX(0.52, 0.04, 0.05, lm, LAD.x, y, LAD.z, CITY); for (let y = 2.4; y < R1H; y += 0.9) BOX(0.06, 0.06, 0.4, lm, LAD.x - 0.26, y, LAD.z + 0.2, CITY); }
// Dach 1: Aufbauten + Tür
const DOOR = new THREE.Group(); DOOR.position.set(-4.6, R1H, -82.78); CITY.add(DOOR);
{ BOX(2.6, 2.8, 2.4, MAT("#8a7a6e"), -4, R1H + 1.4, -84, CITY); BOX(2.9, 0.18, 2.7, MAT("#4a4048"), -4, R1H + 2.85, -84, CITY); BOX(1.0, 2.1, 0.06, MAT("#5a6a7a", { metalness: 0.5, roughness: 0.4 }), 0.5, 1.05, 0, DOOR); BOX(0.08, 0.08, 0.1, MAT("#c8c8cc"), 0.88, 1.0, 0.04, DOOR);
  BOX(0.3, 0.15, 0.2, EMI("#ffe0a0", 3), -4, R1H + 2.5, -82.7, CITY); BOX(1.05, 2.15, 0.05, MAT("#0a0a0e"), -4, R1H + 1.07, -82.81, CITY);
  for (const [x, z] of [[6, -78], [-9, -89], [8.5, -91]]) { BOX(1.8, 1.1, 1.3, MAT("#b8bcc4", { metalness: 0.4, roughness: 0.5 }), x, R1H + 0.55, z, CITY); BOX(1.2, 0.08, 1.0, MAT("#3a3a40"), x, R1H + 1.14, z, CITY); }
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.4, 14), MAT("#6a4a3a")); tk.position.set(10, R1H + 2.2, -84); CITY.add(tk); for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) BOX(0.12, 1.0, 0.12, MAT("#2a2a30"), 10 + a, R1H + 0.5, -84 + b, CITY);
  BOX(0.1, 5, 0.1, MAT("#3a3a40"), -11, R1H + 2.5, -75, CITY); BOX(1.6, 0.06, 0.06, MAT("#3a3a40"), -11, R1H + 4.5, -75, CITY); BOX(0.2, 0.2, 0.2, EMI("#ff3030", 3), -11, R1H + 5.05, -75, CITY);
  for (const [x, z] of [[-7, -108], [8, -112], [-2, -113]]) BOX(1.6, 1.0, 1.2, MAT("#b8bcc4", { metalness: 0.4, roughness: 0.5 }), x, R2H + 0.5, z, CITY);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 6, 0, Math.PI * 2, 0, 1.0), MAT("#e8e8ec", { side: THREE.DoubleSide })); dish.position.set(11, R2H + 1, -106); dish.rotation.x = -1.2; CITY.add(dish); }
// ---------- Hochbahn-Viadukt + S-Bahn ----------
{ const vm = MAT("#8a5a44"); BOX(1100, 0.9, 8, vm, 200, 3.55, -124, CITY); for (let x = -300; x < 700; x += 16) { BOX(1.6, 3.2, 7, vm, x, 1.6, -124, CITY); } BOX(1100, 0.6, 0.3, MAT("#6a4434"), 200, 4.3, -120.1, CITY); BOX(1100, 0.6, 0.3, MAT("#6a4434"), 200, 4.3, -127.9, CITY);
  for (const z of [TZ - 0.72, TZ + 0.72, -125.1, -126.5]) BOX(1100, 0.12, 0.1, MAT("#9aa0a8", { metalness: 0.8, roughness: 0.3 }), 200, 4.06, z, CITY); }
const TRAIN = new THREE.Group(); CITY.add(TRAIN);
{ const red = MAT("#a3282a", { roughness: 0.5 }), och = MAT("#e0a83a", { roughness: 0.5 }), roof = MAT("#7a7a82", { roughness: 0.6 }), win = MAT("#1a2430", { roughness: 0.1, metalness: 0.5 }), lit = EMI("#ffe9c0", 1.0);
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.x = (1 - k) * 17.8; TRAIN.add(g);
    BOX(17, 1.7, 3.0, red, 0, 5.15, 0, g); BOX(17, 1.4, 3.0, och, 0, 6.7, 0, g); BOX(16.8, 0.2, 2.6, roof, 0, 7.4, 0, g); BOX(17, 0.5, 2.8, MAT("#2a2a2e"), 0, 4.15, 0, g);
    for (const sz of [-1, 1]) { BOX(15.6, 0.75, 0.05, win, 0, 6.55, sz * 1.51, g); for (let w = -7; w <= 7; w += 2.3) BOX(1.6, 0.55, 0.06, lit, w, 6.55, sz * 1.52, g); for (const dx of [-4.5, 4.5]) BOX(1.3, 2.4, 0.06, MAT("#c8902a"), dx, 5.5, sz * 1.52, g); }
    for (const vx of [-5, 0, 5]) BOX(1.4, 0.3, 1.0, MAT("#5a5a62"), vx, 7.62, 0, g);
    if (k === 0) { BOX(0.1, 1.0, 2.4, win, 8.52, 6.6, 0, g); for (const sz of [-0.9, 0.9]) BOX(0.1, 0.25, 0.4, EMI("#fff4d0", 4), 8.53, 4.9, sz, g); } }
  TRAIN.position.set(-200, 0, TZ); }
const trainX = (t) => (t - 48.6) * 11;
// ---------- Hubschrauber ----------
const HELI = new THREE.Group(); SC.add(HELI);
{ const hb = MAT("#1d2a4a", { roughness: 0.4, metalness: 0.3 }); BOX(2.3, 1.9, 4.4, hb, 0, 0, 0, HELI); BOX(2.0, 1.2, 1.4, MAT("#2a3a50", { roughness: 0.05, metalness: 0.7 }), 0, 0.2, -2.6, HELI); BOX(0.5, 0.5, 5.2, hb, 0, 0.3, 4.6, HELI); BOX(0.1, 1.4, 1.0, hb, 0, 0.9, 7.0, HELI);
  for (const sx of [-1, 1]) { BOX(0.1, 0.1, 3.6, MAT("#1a1a1e"), sx * 0.9, -1.35, 0, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, -1, HELI); BOX(0.08, 0.5, 0.08, MAT("#1a1a1e"), sx * 0.9, -1.1, 1, HELI); }
  const pt = ctex(256, 64, (c, w, h) => { c.fillStyle = "#1d2a4a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 42px Nunito"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POLIZEI", w / 2, h / 2 + 2); }); for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: pt })); p.position.set(sx * 1.16, -0.2, 0.6); p.rotation.y = sx * Math.PI / 2; HELI.add(p); }
  const rot = new THREE.Group(); rot.position.y = 1.15; HELI.add(rot); BOX(11, 0.05, 0.32, MAT("#111114"), 0, 0, 0, rot); BOX(0.32, 0.05, 11, MAT("#111114"), 0, 0, 0, rot); HELI.userData.rot = rot;
  const tr = new THREE.Group(); tr.position.set(0.3, 0.9, 7.0); HELI.add(tr); BOX(0.04, 1.6, 0.15, MAT("#111114"), 0, 0, 0, tr); HELI.userData.tr = tr;
  BOX(0.2, 0.2, 0.2, EMI("#ff3030", 3), 0, -0.9, 2.2, HELI); BOX(0.35, 0.35, 0.35, EMI("#f4f8ff", 4), 0, -1.1, -1.8, HELI); }
const HSPOT = new THREE.SpotLight("#eef4ff", 0, 70, 0.2, 0.45, 1.0); SC.add(HSPOT); SC.add(HSPOT.target);
const BEAM = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 4.2, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#dfe8ff", transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); SC.add(BEAM);
function aimHeli(pos, tgt, on = 1) { HELI.position.copy(pos); HSPOT.position.set(pos.x, pos.y - 1.2, pos.z - 1.6); HSPOT.target.position.copy(tgt); HSPOT.intensity = on * 900; const d = tgt.clone().sub(HSPOT.position), L = d.length(); BEAM.visible = on > 0; BEAM.scale.set(1, L, 1); BEAM.position.copy(HSPOT.position).addScaledVector(d, 0.5); BEAM.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); HELI.lookAt(V3(tgt.x, pos.y, tgt.z)); HELI.rotateY(Math.PI); HELI.rotation.x += 0.0; }
// ---------- Tauben ----------
const PIGS = []; for (let i = 0; i < 28; i++) { const g = new THREE.Group(); BOX(0.16, 0.13, 0.26, MAT("#8a8c96"), 0, 0, 0, g); BOX(0.1, 0.1, 0.1, MAT("#5a6a72"), 0, 0.08, -0.15, g); const wl = BOX(0.28, 0.03, 0.16, MAT("#7a7c86"), -0.18, 0.03, 0, g), wr = BOX(0.28, 0.03, 0.16, MAT("#7a7c86"), 0.18, 0.03, 0, g); g.userData = { wl, wr, a: rnd(i, 1) * 6.28, r: 2.5 + rnd(i, 2) * 8, z0: -2 - rnd(i, 3) * 12 }; CITY.add(g); PIGS.push(g); }
// ---------- Menschen ----------
const ALL = [];
const mk = (i, o = {}, sc = 1) => { const p = withPhone(person2(i, o)); p.g.rotation.order = "YXZ"; p.g.scale.setScalar(sc); CITY.add(p.g); ALL.push(p); return p; };
const CROWD = []; { let n = 0, i = 0; while (n < 185) { i++; const rr = Math.sqrt(rnd(i, 1)), aa = rnd(i, 2) * 6.283; const x = clamp(Math.cos(aa) * rr * 19, -19, 19), z = clamp(-3 + Math.sin(aa) * rr * 27, -28, 25); if (Math.hypot(x, z) < 2.6) continue; if (Math.abs(x) < 1.5 && z < 1 && z > -34) continue; if (Math.abs(x + 15) < 3 && Math.abs(z - 12) < 2.5) continue; if (Math.abs(x - 15) < 3 && Math.abs(z + 14) < 2.5) continue;
  const p = mk(i + 20, { top: CLO[i % 10] }); p.home = V3(x, 0, z); p.walk = rnd(i, 3) < 0.5 ? (rnd(i, 6) < 0.5 ? 1 : -1) : 0; p.wax = rnd(i, 7) < 0.5; p.d0 = Math.hypot(x, z); CROWD.push(p); n++; } }
const BLOCK = []; for (let k = 0; k < 14; k++) { const side = k % 2 ? 1 : -1, p = mk(400 + k, { top: CLO[(k * 3) % 10] }); p.side = side; p.zk = -4.2 - k * 2.1; p.home = V3(side * (1.6 + rnd(k, 2) * 0.8), 0, p.zk); BLOCK.push(p); }
const POINTER = mk(7, { top: "#8a2a2a", hair: "#2a1d18", skin: "#c98f68", pants: "#3a3a40" }); POINTER.home = V3(-1.6, 0, -3.4);
const GRAB = mk(91, { top: "#c0392b", pants: "#1d1d24", hair: "#1d1410", skin: "#a8714a", beard: true, boots: "#1a1a1a" }, 1.1); GRAB.home = V3(1.7, 0, -2.8);
const ROOFG = mk(92, { top: "#1d1d24", pants: "#2a2a30", hair: "#1d1410", skin: "#e3b08a", beard: true, hat: "#1d1d24", hat2: "#1d1d24", boots: "#1a1a1a" }, 1.12);
CROWD.forEach((p, i) => { p.seed = i; p.isPanic = p.chase === undefined && rnd(i, 30) < 0.22; p.panic = rnd(i, 31) * 6.283; }); POINTER.seed = 999; BLOCK.forEach((p, k) => (p.seed = 300 + k));
const STREETC = []; for (let k = 0; k < 22; k++) { const p = mk(500 + k, { top: CLO[(k * 7) % 10] }); p.home = V3(-16 + k * 1.5 + rnd(k, 1) * 0.8, 0, -97.2 - rnd(k, 2) * 3.6); STREETC.push(p); }
const MEFULL = person2(1, ME_OPT); MEFULL.g.rotation.order = "YXZ"; SC.add(MEFULL.g); MEFULL.g.visible = false; // du (Außensicht)
// Verfolger = die 46 nächsten Leute + Zeiger
const CHASE = [POINTER, ...CROWD.slice().sort((a, b) => a.d0 - b.d0).slice(0, 46)]; CHASE.forEach((p, j) => { p.chase = j; p.lag = 0.9 + j * 0.08 + rnd(j, 9) * 0.2; p.lat = (rnd(j, 8) - 0.5) * 2.6; });
// ---------- Hände (blauer Hoodie) ----------
const HANDS = new THREE.Group(); CAM.add(HANDS);
const HAND = [-1, 1].map((sd) => { const g = new THREE.Group(); HANDS.add(g); BOX(0.11, 0.1, 0.42, MAT(ME_OPT.top), 0, 0, 0.24, g); BOX(0.12, 0.11, 0.06, MAT("#25499e"), 0, 0, 0.04, g); BOX(0.09, 0.06, 0.12, MAT(ME_OPT.skin), 0, -0.005, -0.06, g); for (let f = 0; f < 4; f++) BOX(0.019, 0.024, 0.075, MAT(ME_OPT.skin), -0.03 + f * 0.02, -0.012, -0.15, g); BOX(0.022, 0.024, 0.065, MAT(ME_OPT.skin), sd * -0.055, -0.01, -0.08, g).rotation.y = sd * 0.5; return { g, sd }; });
function render3D() { R3.render(SC, CAM); return glc; }
