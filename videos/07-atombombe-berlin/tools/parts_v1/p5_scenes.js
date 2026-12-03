
// =====================================================================
// MAP: Neon-Karte Berlin (1 Einheit = 1 km, Alex im Ursprung, x Ost, z Süd)
// =====================================================================
const MAP = new THREE.Scene(); MAP.background = new THREE.Color("#03040a");
const BERLIN = [[-17, -13], [-9, -19], [-1, -18], [6, -15], [10, -11], [16, -8], [20, -2], [21, 6], [24, 12], [18, 17], [10, 14], [4, 17], [-2, 19], [-8, 13], [-12, 13], [-19, 15], [-21, 8], [-24, 2], [-22, -5], [-19, -9]];
const SPREE = [[22, 9], [17, 8.5], [12, 8], [7, 4], [4, 2], [1.5, 0.8], [0.2, 0.3], [-2, 0.2], [-4, 0.8], [-6, 0], [-8, -1.5], [-11, -1], [-14, -0.5]];
const HAVEL = [[-14, -12], [-14.5, -6], [-14, -0.5], [-15, 4], [-16, 8], [-17, 12], [-18, 16]];
const DIST = [["MITTE", 0.6, 2.2], ["KREUZBERG", 2.4, 4.4], ["NEUKÖLLN", 4.5, 7.5], ["PRENZLAUER BERG", 1.5, -3.2], ["PANKOW", 0, -10], ["CHARLOTTENBURG", -7.5, 1.8], ["LICHTENBERG", 7, -0.8], ["MARZAHN", 13, -5], ["KÖPENICK", 14, 10.5], ["TEMPELHOF", 0.5, 9], ["STEGLITZ", -6.5, 10], ["REINICKENDORF", -8, -10.5], ["WEDDING", -2.5, -5]];
const mapTex = canvasTex(2048, 2048, (c, w, h) => {
  const S = 2048 / 60, X = (x) => w / 2 + x * S, Y = (z) => h / 2 + z * S;
  c.fillStyle = "#04050d"; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(80,110,255,.12)"; c.lineWidth = 2; for (let i = -30; i <= 30; i += 2) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), h); c.stroke(); c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(w, Y(i)); c.stroke(); }
  // Stadtfläche
  c.beginPath(); BERLIN.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); c.fillStyle = "#0b0d22"; c.fill();
  const r = mulberry32(8); c.fillStyle = "rgba(255,190,120,.5)"; for (let i = 0; i < 9000; i++) { const x = (r() - 0.5) * 48, z = (r() - 0.5) * 40; if (Math.hypot(x, z) > 22 && r() > 0.3) continue; c.globalAlpha = 0.15 + r() * 0.5 * Math.max(0, 1 - Math.hypot(x, z) / 22); c.fillRect(X(x), Y(z), 2 + r() * 3, 2 + r() * 3); } c.globalAlpha = 1;
  c.save(); c.shadowColor = "#00e5ff"; c.shadowBlur = 24; c.strokeStyle = "#00e5ff"; c.lineWidth = 6; c.beginPath(); BERLIN.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); c.stroke(); c.restore();
  for (const [L, wd] of [[SPREE, 14], [HAVEL, 18]]) { c.save(); c.shadowColor = "#3d8bff"; c.shadowBlur = 20; c.strokeStyle = "#3d8bff"; c.lineWidth = wd; c.lineJoin = c.lineCap = "round"; c.beginPath(); L.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.stroke(); c.restore(); }
  c.save(); c.setLineDash([22, 14]); c.shadowColor = "#ff2bd6"; c.shadowBlur = 16; c.strokeStyle = "#ff2bd6"; c.lineWidth = 5; c.beginPath(); c.ellipse(X(-1), Y(1), 6.5 * S, 5 * S, 0, 0, 7); c.stroke(); c.restore();
  c.font = "700 36px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = "rgba(200,210,255,.55)"; for (const [n, x, z] of DIST) c.fillText(n, X(x), Y(z));
  c.font = "700 70px 'Lilita One'"; c.fillStyle = "#ffffff"; c.fillText("SPANDAU", X(-15.5), Y(-2.2));
  c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(X(-2.3), Y(0.15), 12, 0, 7); c.fill(); c.font = "700 34px 'Lilita One'"; c.fillText("BRANDENBURGER TOR", X(-2.6), Y(-0.6));
});
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: mapTex })); p.rotation.x = -Math.PI / 2; MAP.add(p); }
const mapRings = {};
function mapRing(key, km, col) { const g = new THREE.Group(); const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, depthWrite: false })); fill.rotation.x = -Math.PI / 2; fill.position.y = 0.02; g.add(fill);
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), toneMapped: false, transparent: true, depthWrite: false })); edge.rotation.x = -Math.PI / 2; edge.position.y = 0.04; g.add(edge);
  const lt = canvasTex(256, 96, (c) => { c.font = "700 70px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText(km + " KM", 128, 50); c.fillStyle = col; c.fillText(km + " KM", 128, 50); });
  const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, toneMapped: false, depthTest: false })); lab.scale.set(4.2, 1.6, 1); g.add(lab); g.userData = { km, fill, edge, lab }; g.visible = false; MAP.add(g); mapRings[key] = g; return g; }
mapRing("fb", 0.95, "#ffffff"); mapRings.fb.userData.lab.visible = false; mapRing("d5", 5, "#ff3355"); mapRing("h11", 11, "#ff8a00"); mapRing("f15", 15, "#00e5ff");
const alexDot = glow("#ffffff", 3); alexDot.position.y = 0.3; MAP.add(alexDot);
function setRing(key, u, t) { const g = mapRings[key]; if (u <= 0) { g.visible = false; return; } g.visible = true; const R = g.userData.km * ease.out(clamp(u)); g.userData.fill.scale.setScalar(R); g.userData.edge.scale.setScalar(R); g.userData.edge.material.opacity = 0.75 + 0.25 * Math.sin(t * 8); g.userData.lab.position.set(R * 0.71 + 0.4, 0.5, -R * 0.71 - 0.4); g.userData.lab.material.opacity = smooth(0.5, 0.9, u); }

// =====================================================================
// DE: Deutschlandkarte (1 Einheit = 10 km, Berlin im Ursprung, x Ost, z Süd)
// =====================================================================
const DE = new THREE.Scene(); DE.background = new THREE.Color("#020309");
const GER = [[8.6, 54.9], [9.9, 54.8], [10.9, 54.4], [10.9, 54.0], [11.9, 54.2], [12.5, 54.5], [13.4, 54.6], [14.2, 53.9], [14.4, 53.3], [14.1, 52.8], [14.6, 52.6], [14.7, 52.1], [14.8, 51.6], [15.0, 51.1], [14.3, 50.9], [13.5, 50.6], [12.9, 50.4], [12.2, 50.3], [12.1, 49.9], [12.5, 49.6], [13.0, 49.3], [13.8, 48.8], [13.4, 48.5], [13.0, 48.2], [12.9, 47.7], [13.0, 47.5], [12.2, 47.7], [11.1, 47.4], [10.5, 47.5], [9.6, 47.6], [8.6, 47.7], [7.6, 47.6], [7.6, 48.1], [7.8, 48.6], [8.2, 49.0], [7.4, 49.2], [6.4, 49.5], [6.1, 50.1], [6.1, 50.6], [5.9, 51.0], [6.2, 51.4], [5.95, 51.8], [6.8, 51.95], [7.0, 52.4], [7.0, 53.3], [7.2, 53.7], [8.0, 53.6], [8.6, 53.9], [8.9, 54.1], [8.6, 54.5]];
const geo = (lon, lat) => [(lon - 13.4) * Math.cos(52.5 * Math.PI / 180) * 11.13, -(lat - 52.52) * 11.13];
const CITIES = [["BERLIN", 13.4, 52.52], ["HAMBURG", 10.0, 53.55], ["MÜNCHEN", 11.58, 48.14], ["KÖLN", 6.96, 50.94], ["FRANKFURT", 8.68, 50.11], ["LEIPZIG", 12.37, 51.34], ["DRESDEN", 13.74, 51.05], ["HANNOVER", 9.73, 52.37], ["STUTTGART", 9.18, 48.78]];
const deTex = canvasTex(2048, 2048, (c, w, h) => {
  const S = 2048 / 110, cx = -18, cz = 22, X = (x) => w / 2 + (x - cx) * S, Y = (z) => h / 2 + (z - cz) * S;
  c.fillStyle = "#03040c"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(80,110,255,.08)"; c.lineWidth = 2; for (let i = -60; i <= 60; i += 5) { c.beginPath(); c.moveTo(X(i + cx), 0); c.lineTo(X(i + cx), h); c.stroke(); c.beginPath(); c.moveTo(0, Y(i + cz)); c.lineTo(w, Y(i + cz)); c.stroke(); }
  const P = GER.map(([lo, la]) => geo(lo, la));
  c.beginPath(); P.forEach(([x, z], i) => (i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)))); c.closePath(); c.fillStyle = "#0b0e26"; c.fill();
  c.save(); c.shadowColor = "#00e5ff"; c.shadowBlur = 30; c.strokeStyle = "#00e5ff"; c.lineWidth = 7; c.stroke(); c.restore();
  c.font = "700 120px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,.22)"; c.fillText("POLEN", X(geo(17.2, 52.3)[0]), Y(geo(17.2, 52.3)[1])); c.font = "700 70px 'Lilita One'"; c.fillText("TSCHECHIEN", X(geo(15.2, 49.9)[0]), Y(geo(15.2, 49.9)[1]));
  c.fillStyle = "rgba(255,255,255,.12)"; c.fillText("OSTSEE", X(geo(13.0, 55.2)[0]), Y(geo(13.0, 55.2)[1]));
  for (const [n, lo, la] of CITIES) { const [x, z] = geo(lo, la); c.fillStyle = n === "LEIPZIG" ? "#ffe14a" : "#ffffff"; c.beginPath(); c.arc(X(x), Y(z), n === "BERLIN" ? 16 : 11, 0, 7); c.fill(); c.font = `700 ${n === "BERLIN" || n === "LEIPZIG" ? 64 : 46}px 'Lilita One'`; c.fillText(n, X(x), Y(z) - 26); }
});
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), new THREE.MeshBasicMaterial({ map: deTex })); p.rotation.x = -Math.PI / 2; p.position.set(-18, 0, 22); DE.add(p); }
const deFlash = new THREE.Group(); DE.add(deFlash);
for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe9b0").multiplyScalar(2.5), toneMapped: false, transparent: true, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.05; deFlash.add(r); }
const deBerlin = glow("#ffd9a0", 6); deBerlin.position.y = 0.3; DE.add(deBerlin);
const LEIPZIG = geo(12.37, 51.34);
const leipGlow = glow("#ffe14a", 5); leipGlow.position.set(LEIPZIG[0], 0.3, LEIPZIG[1]); DE.add(leipGlow);
const flashLine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe14a").multiplyScalar(2.2), toneMapped: false })); DE.add(flashLine);
const kmLab = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(320, 96, (c) => { c.font = "700 64px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText("150 KM", 160, 50); c.fillStyle = "#ffe14a"; c.fillText("150 KM", 160, 50); }), toneMapped: false, depthTest: false })); kmLab.scale.set(7, 2.1, 1); DE.add(kmLab);
// Fallout-Fahne (wächst nach Osten)
const plumeTex = canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(140,255,90,.95)"); g.addColorStop(0.5, "rgba(200,255,60,.55)"); g.addColorStop(1, "rgba(255,200,40,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, h / 2); c.bezierCurveTo(w * 0.15, h * 0.05, w * 0.7, h * 0.02, w, h * 0.3); c.lineTo(w, h * 0.7); c.bezierCurveTo(w * 0.7, h * 0.98, w * 0.15, h * 0.95, 0, h / 2); c.fill();
  const r = mulberry32(4); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(30,60,10,${r() * 0.25})`; c.beginPath(); c.arc(r() * w, h * 0.2 + r() * h * 0.6, 3 + r() * 10, 0, 7); c.fill(); } });
const plume = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: plumeTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) })); plume.rotation.x = -Math.PI / 2; plume.position.y = 0.08; DE.add(plume);
const arrows = []; { const at = canvasTex(128, 128, (c) => { c.strokeStyle = "#ffffff"; c.lineWidth = 16; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(30, 20); c.lineTo(98, 64); c.lineTo(30, 108); c.stroke(); });
  for (let i = 0; i < 14; i++) { const a = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: at, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) })); a.rotation.x = -Math.PI / 2; a.position.y = 0.12; DE.add(a); arrows.push(a); } }
const windLab = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(320, 96, (c) => { c.font = "700 60px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 10; c.strokeStyle = "#000"; c.strokeText("WIND →", 160, 50); c.fillStyle = "#ffffff"; c.fillText("WIND →", 160, 50); }), toneMapped: false, depthTest: false })); windLab.scale.set(8, 2.4, 1); DE.add(windLab);
function deState(t) {
  // Lichtblitz-Ringe bis Leipzig
  const u = clamp((t - T.leipzig - 0.1) / 1.4);
  deFlash.children.forEach((r, i) => { const k = clamp(u * 1.3 - i * 0.15); r.visible = k > 0 && k < 1; r.scale.setScalar(0.5 + k * 17); r.material.opacity = 1 - k; });
  deBerlin.material.opacity = t < T.leipzig + 1.2 ? 1 : 0.7; deBerlin.scale.setScalar(t < T.leipzig + 0.4 ? 12 : 6);
  const lu = smooth(T.leipzig + 0.5, T.leipzig + 1.3, t); leipGlow.material.opacity = lu * (0.7 + 0.3 * Math.sin(t * 10)); leipGlow.scale.setScalar(4 + lu * 2);
  const L = Math.hypot(LEIPZIG[0], LEIPZIG[1]) * smooth(T.leipzig + 0.3, T.leipzig + 1.2, t); const ang = Math.atan2(LEIPZIG[1], LEIPZIG[0]);
  flashLine.visible = L > 0.05 && t < T.weiter + 0.6; flashLine.scale.set(L, 1, 1); flashLine.position.set(Math.cos(ang) * L / 2, 0.1, Math.sin(ang) * L / 2); flashLine.rotation.y = -ang;
  kmLab.visible = flashLine.visible && L > 6; kmLab.position.set(Math.cos(ang) * 8 - 1.5, 1, Math.sin(ang) * 8 - 2.2);
  // Fallout
  const pu = smooth(T.wind - 0.1, T.merk - 0.3, t); plume.visible = pu > 0; const len = 2 + 38 * pu; plume.scale.set(len, 4 + 6 * pu, 1); plume.position.set(len / 2 - 0.5, 0.08, 1.2 * pu);
  plume.rotation.z = 0; plume.rotation.set(-Math.PI / 2, 0, 0.06);
  arrows.forEach((a, i) => { const lane = (i % 3) - 1, ph = ((t * 0.35 + i / 14 * 3) % 1); a.visible = t > T.wind - 0.2; a.position.set(-6 + ph * 46, 0.12, lane * 6 + 1); a.material.opacity = Math.sin(ph * Math.PI) * smooth(T.wind - 0.2, T.wind + 0.4, t); });
  windLab.visible = t > T.wind; windLab.position.set(6, 1.2, -6); windLab.material.opacity = smooth(T.wind, T.wind + 0.4, t);
}

// =====================================================================
// FLAT: Wohnung in Spandau (15 km), Fenster nach Osten (−z)
// =====================================================================
const FLAT = new THREE.Scene(); FLAT.environment = ENV; FLAT.environmentIntensity = 0.3; FLAT.background = new THREE.Color("#000000");
const fAmb = new THREE.HemisphereLight("#8a7aff", "#201018", 0.35); FLAT.add(fAmb);
const lamp = new THREE.PointLight("#ffc98a", 4, 9, 1.4); lamp.position.set(1.6, 1.9, 0.6); FLAT.add(lamp);
const ledL = new THREE.PointLight("#ff2bd6", 2.5, 7, 1.5); ledL.position.set(0, 2.4, 0.5); FLAT.add(ledL);
const winL = new THREE.SpotLight("#fff1d8", 0, 30, 0.8, 0.5, 1); winL.position.set(0.3, 1.7, -6); winL.target.position.set(0, 0.6, 1.5); winL.castShadow = true; winL.shadow.mapSize.set(1024, 1024); winL.shadow.bias = -0.0005; FLAT.add(winL, winL.target);
const RW = 2.3, RD = 2.6, RH = 2.6, WX = 0.25, WY0 = 0.85, WY1 = 2.25, WW = 1.8;
const roomWallM = M("#2a2540", { roughness: 0.9 }), floorM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#6a4a32"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#5e4029" : "#71503a"; c.fillRect(0, i * 32, 256, 31); } }, [4, 4]), roughness: 0.6 });
function fbox(w, h, d, m, x, y, z, cast = true) { const b = box(w, h, d, m); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; FLAT.add(b); return b; }
fbox(RW * 2, 0.1, RD * 2, floorM, 0, -0.05, 0, false); fbox(RW * 2, 0.1, RD * 2, M("#1d1a2a"), 0, RH + 0.05, 0, false);
fbox(0.1, RH, RD * 2, roomWallM, -RW, RH / 2, 0, false); fbox(0.1, RH, RD * 2, roomWallM, RW, RH / 2, 0, false); fbox(RW * 2, RH, 0.1, roomWallM, 0, RH / 2, RD, false);
// Fensterwand mit Öffnung
fbox(RW + WX - WW / 2, RH, 0.2, roomWallM, (-RW + WX - WW / 2) / 2, RH / 2, -RD); fbox(RW - WX - WW / 2, RH, 0.2, roomWallM, (RW + WX + WW / 2) / 2, RH / 2, -RD);
fbox(WW, WY0, 0.2, roomWallM, WX, WY0 / 2, -RD); fbox(WW, RH - WY1, 0.2, roomWallM, WX, (RH + WY1) / 2, -RD);
const frameM = M("#e8e6f0", { roughness: 0.5 }); fbox(WW, 0.06, 0.24, frameM, WX, WY0, -RD); fbox(WW, 0.06, 0.24, frameM, WX, WY1, -RD); fbox(0.06, WY1 - WY0, 0.24, frameM, WX - WW / 2, (WY0 + WY1) / 2, -RD); fbox(0.06, WY1 - WY0, 0.24, frameM, WX + WW / 2, (WY0 + WY1) / 2, -RD); fbox(0.05, WY1 - WY0, 0.22, frameM, WX, (WY0 + WY1) / 2, -RD);
fbox(WW + 0.2, 0.05, 0.36, frameM, WX, WY0 - 0.03, -RD + 0.12); // Fensterbank
// Möbel
const deskM = M("#3a3a46", { roughness: 0.5 }); fbox(0.75, 0.05, 1.5, deskM, RW - 0.42, 0.75, 0.4); fbox(0.05, 0.75, 0.05, deskM, RW - 0.1, 0.37, -0.3); fbox(0.05, 0.75, 0.05, deskM, RW - 0.75, 0.37, -0.3); fbox(0.05, 0.75, 0.05, deskM, RW - 0.75, 0.37, 1.1); fbox(0.05, 0.75, 0.05, deskM, RW - 0.1, 0.37, 1.1);
const mon = fbox(0.06, 0.45, 0.8, M("#111"), RW - 0.15, 1.1, 0.4); { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.42), NEON("#7a5cff", 0.8)); s.rotation.y = -Math.PI / 2; s.position.set(RW - 0.19, 1.1, 0.4); FLAT.add(s); }
fbox(0.25, 0.03, 0.6, NEON("#00e5ff", 0.9), RW - 0.45, 0.79, 0.4);
const lampG = new THREE.Group(); { const b = cyl(0.08, 0.1, 0.03, M("#222"), 12); b.position.set(RW - 0.3, 0.79, 1.0); FLAT.add(b); const a = cyl(0.015, 0.015, 0.45, M("#222"), 6); a.position.set(RW - 0.3, 1.0, 1.0); FLAT.add(a); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 16, 1, true), M("#ffcf8a", { emissive: "#ffcf8a", emissiveIntensity: 1.5, side: THREE.DoubleSide })); sh.position.set(RW - 0.32, 1.25, 1.0); FLAT.add(sh); }
const chair = new THREE.Group(); { const s = box(0.5, 0.07, 0.5, M("#1a1a1a")); s.position.y = 0.48; chair.add(s); const b = box(0.07, 0.6, 0.5, M("#1a1a1a")); b.position.set(-0.24, 0.8, 0); chair.add(b); const p = cyl(0.03, 0.03, 0.45, M("#333"), 8); p.position.y = 0.23; chair.add(p); const f = cyl(0.25, 0.25, 0.03, M("#333"), 5); f.position.y = 0.03; chair.add(f); } chair.position.set(RW - 1.25, 0, 0.45); FLAT.add(chair);
// Bett links
fbox(1.0, 0.35, 2.0, M("#3a2a24"), -RW + 0.52, 0.18, 1.3); fbox(0.96, 0.18, 1.96, M("#d8d4e8", { roughness: 0.9 }), -RW + 0.52, 0.43, 1.3); fbox(0.9, 0.08, 1.2, M("#ff6fa8", { roughness: 0.95 }), -RW + 0.52, 0.55, 1.65); fbox(0.6, 0.14, 0.35, M("#f4f2ee"), -RW + 0.52, 0.58, 0.48);
// Regal, Poster, Pflanze, LED-Leiste
fbox(0.3, 1.8, 0.9, M("#2e2a3a"), -RW + 0.17, 0.9, -1.6); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) fbox(0.2, 0.25 + hash(i, k) * 0.08, 0.1, M(TOPC[(i * 5 + k) % TOPC.length]), -RW + 0.18, 0.35 + i * 0.42, -1.95 + k * 0.17);
{ const pt = canvasTex(256, 360, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ff2bd6"); g.addColorStop(1, "#3d1a7a"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(128, 150, 70, 0, 7); c.fill(); c.fillStyle = "#1a0a2a"; for (let i = 0; i < 6; i++) c.fillRect(0, 150 + i * 14, w, 6); c.font = "700 54px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText("BERLIN", 128, 320); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.84), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.6 })); p.rotation.y = Math.PI / 2; p.position.set(-RW + 0.06, 1.6, 0.7); FLAT.add(p); }
{ const pot = cyl(0.14, 0.11, 0.26, M("#c8673e"), 12); pot.position.set(-RW + 0.3, 0.13, -0.6); FLAT.add(pot); for (let i = 0; i < 7; i++) { const l = box(0.06, 0.5, 0.18, M("#2e7a3a"), 0.02); l.position.set(-RW + 0.3, 0.5, -0.6); l.rotation.set((hash(i, 2) - 0.5) * 0.8, i * 0.9, (hash(i, 3) - 0.5) * 0.8); FLAT.add(l); } }
for (const [x, z, w, d] of [[0, -RD + 0.1, RW * 2, 0.04], [0, RD - 0.1, RW * 2, 0.04], [-RW + 0.1, 0, 0.04, RD * 2], [RW - 0.1, 0, 0.04, RD * 2]]) { const s = box(w, 0.03, d, NEON("#ff2bd6", 1.6)); s.position.set(x, RH - 0.05, z); FLAT.add(s); }
// Vorhänge
const curtains = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(WX + s * (WW / 2 + 0.2), 0, -RD + 0.16); const c = box(0.42, 1.95, 0.04, M("#5a3a8a", { roughness: 0.95 })); c.position.y = 1.4; g.add(c); FLAT.add(g); return g; });
// Außen: Skyline + Himmel + ferner Feuerball
const outU = { white: { value: 0 }, fire: { value: 0 } };
const outSky = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.ShaderMaterial(LD({ uniforms: outU, toneMapped: false, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: "uniform float white, fire; varying vec2 vUv; void main(){ vec3 c=mix(vec3(0.3,0.12,0.32), vec3(0.015,0.015,0.06), smoothstep(0.45,0.9,vUv.y)); float d=distance(vUv, vec2(0.42,0.5)); c+=fire*vec3(1.6,0.6,0.15)*exp(-d*5.); c=mix(c, vec3(4.,3.8,3.4), white); gl_FragColor=vec4(c,1.); }" })));
outSky.position.set(0, 60, -200); FLAT.add(outSky);
const skyline = new THREE.Mesh(new THREE.PlaneGeometry(320, 60), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 192, (c, w, h) => { c.clearRect(0, 0, w, h); const r = mulberry32(12); let x = 0; while (x < w) { const bw = 20 + r() * 50, bh = 30 + r() * 120; c.fillStyle = "#06060e"; c.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 6; y < h - 4; y += 9) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (r() > 0.6) { c.fillStyle = r() > 0.5 ? "#ffcf8a" : "#9fd8ff"; c.fillRect(xx, y, 4, 4); } x += bw + 2; } }), transparent: true, toneMapped: false }));
skyline.position.set(0, 18, -120); FLAT.add(skyline);
const farFire = sph(3.2, NEON("#ffd9a0", 3.5), 24); farFire.position.set(-14, 26, -190); FLAT.add(farFire); const farGlow = glow("#ffb060", 60, 0.9); farGlow.position.copy(farFire.position); FLAT.add(farGlow);
// Glas + Splitter
const glassM = new THREE.MeshStandardMaterial({ color: "#cfe4ff", emissive: "#5a7aa0", emissiveIntensity: 0.6, transparent: true, opacity: 0.4, roughness: 0.05, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false });
const shards = []; { const nx = 7, ny = 6, gw = WW - 0.08, gh = WY1 - WY0 - 0.06, r = mulberry32(55); const P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const jx = i > 0 && i < nx ? (r() - 0.5) * 0.6 : 0, jy = j > 0 && j < ny ? (r() - 0.5) * 0.6 : 0; P.push([(i + jx) / nx * gw - gw / 2, (j + jy) / ny * gh - gh / 2]); }
  const tri = (a, b, c) => { const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3; const s = new THREE.Shape(); s.moveTo(a[0] - cx, a[1] - cy); s.lineTo(b[0] - cx, b[1] - cy); s.lineTo(c[0] - cx, c[1] - cy); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), glassM); const p0 = V(WX + cx, (WY0 + WY1) / 2 + cy, -RD + 0.02); m.position.copy(p0); FLAT.add(m); shards.push({ m, p0, v: V((cx) * 2 + (r() - 0.5) * 1.6, (r() - 0.35) * 1.4, 6 + r() * 7), w: V(r() * 14, r() * 14, r() * 14), d: r() * 0.08 }); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P[j * (nx + 1) + i], b = P[j * (nx + 1) + i + 1], c = P[(j + 1) * (nx + 1) + i], d = P[(j + 1) * (nx + 1) + i + 1]; tri(a, b, d); tri(a, d, c); } }
function shatter(dt) { // dt Sekunden seit dem Aufprall (Zeitlupe vorher anwenden)
  for (const s of shards) { const tt = Math.max(0, dt - s.d); if (tt <= 0) { s.m.position.copy(s.p0); s.m.rotation.set(0, 0, 0); continue; }
    const y = s.p0.y + s.v.y * tt - 4.9 * tt * tt; s.m.position.set(s.p0.x + s.v.x * tt, Math.max(0.02, y), Math.min(RD - 0.1, s.p0.z + s.v.z * tt)); s.m.rotation.set(s.w.x * tt, s.w.y * tt, s.w.z * tt); }
  const k = clamp(dt * 4); curtains.forEach((g, i) => { g.rotation.x = -k * 0.9 * (0.8 + 0.2 * Math.sin(dt * 20 + i)); g.rotation.y = (i ? -1 : 1) * k * 0.5; });
}
// Person in der Wohnung
const FP = makeBlock({ seed: 501, scale: 0.62, skin: "#e8b896", hair: "#1a1410", hairStyle: "curls", top: "#111114", print: "txt:030", printCol: "#00e5ff", pants: "#3a4a5a", shoe: "#f4f2ee", sole: "#ff2bd6", soleGlow: true, neon: "#ff2bd6", headphones: "#f4f2ee", chain: "#d0d4da" }, FLAT);
// Partikel-Staub im Raum (nach dem Aufprall)
const roomDust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => (hash(i, i % 3 + 1) - 0.5) * (i % 3 === 0 ? RW * 2 : i % 3 === 1 ? RH * 2 : RD * 2)), 3)), new THREE.PointsMaterial({ color: "#c8a080", size: 0.012, transparent: true, opacity: 0 })); roomDust.position.y = RH / 2; FLAT.add(roomDust);
