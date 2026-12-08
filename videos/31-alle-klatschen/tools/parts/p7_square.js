// ===== Video 31: Leuchtreklame-Kreuzung (nachts): Werbetafeln, Laufschriften, Bildschirm-Turm statt Fernsehturm =====
{ FTURM.visible = false; CITY.children.forEach((o) => { const p = o.position; if ((Math.abs(p.x + 49.6) < 0.5 && Math.abs(p.y - 26) < 0.5) || (Math.abs(p.x - CLK[0]) < 0.1 && Math.abs(p.z - CLK[1]) < 0.1)) o.visible = false; }); }
const ADS = [["NOVA COLA", "Eiskalt. Immer.", "#d8202a", "#ff5a4a", "#ffffff", 0], ["ZAPP!", "ENERGY DRINK", "#0a2a12", "#2aff6a", "#d8ff3a", 1], ["PIXEL X", "Das neue Handy", "#0a0a14", "#3a6aff", "#ffffff", 2], ["MEGA BURGER", "Doppelt so groß", "#ffb21a", "#ff6a1a", "#2a1206", 3],
  ["STARLIGHT", "DAS MUSICAL", "#1a0628", "#b04aff", "#ffd21a", 4], ["TURBO", "SNEAKERS", "#f4f4f4", "#ff3a6a", "#141414", 5], ["BLIX TV", "Jetzt streamen", "#06122a", "#1ad0ff", "#ffffff", 2], ["LUNA", "PARFUM", "#2a0a1a", "#ff7ab0", "#ffe0f0", 4],
  ["FUNKY PIZZA", "24/7 geöffnet", "#1a8a3a", "#ffd21a", "#ffffff", 3], ["ROCKET GAMES", "Level up!", "#14062a", "#ff3ad8", "#3affff", 1], ["MEGA SALE", "-70 %", "#ffe11a", "#ff2a2a", "#141414", 0], ["CHOCO BOOM", "Knusper-Riegel", "#3a1a0a", "#ff9a3a", "#ffe0b0", 5],
  ["AQUA", "fresh water", "#e8f8ff", "#2ab0ff", "#0a3a6a", 2], ["GALAXY BANK", "Dein Geld. Sicher.", "#0a1a3a", "#ffd21a", "#ffffff", 4], ["00:00", "UM MITTERNACHT KLATSCHT DIE WELT", "#0a0a0a", "#ffd21a", "#ffffff", 6], ["FLASH", "Kamera 200 MP", "#141414", "#ff5a1a", "#ffffff", 1]];
function adTex(k, aspect) { const A = ADS[k % ADS.length], W = 512, H = Math.max(128, Math.round(512 / aspect)); return ctex(W, H, (c, w, h) => { const [brand, sub, bg, acc, fg, st] = A;
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(1, st === 0 || st === 3 ? acc : bg); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.globalAlpha = 0.85; c.fillStyle = acc; if (st === 1) { for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w * (i / 6), 0); c.lineTo(w * (i / 6 + 0.08), 0); c.lineTo(w * (i / 6 - 0.1), h); c.lineTo(w * (i / 6 - 0.18), h); c.fill(); } }
  else if (st === 2) { c.beginPath(); c.arc(w * 0.78, h * 0.5, Math.min(w, h) * 0.38, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(w * 0.78, h * 0.5, Math.min(w, h) * 0.26, 0, 7); c.fill(); }
  else if (st === 4) { for (let i = 0; i < 40; i++) { c.globalAlpha = 0.3 + 0.7 * rnd(i + k * 50, 3); c.beginPath(); c.arc(rnd(i + k * 50, 1) * w, rnd(i + k * 50, 2) * h, 2 + rnd(i, 4) * 5, 0, 7); c.fill(); } }
  else if (st === 5) { c.beginPath(); c.ellipse(w * 0.72, h * 0.62, w * 0.3, h * 0.2, -0.3, 0, 7); c.fill(); }
  else if (st === 6) { c.fillRect(0, h * 0.72, w, h * 0.06); } else { c.globalAlpha = 0.35; c.beginPath(); c.arc(w * 0.85, h * 0.2, h * 0.6, 0, 7); c.fill(); } c.restore();
  const big = Math.min(h * 0.42, (w * 0.86) / Math.max(4, brand.length * 0.62)); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${big}px Nunito`; c.lineJoin = "round"; c.lineWidth = big * 0.12; c.strokeStyle = "#00000080"; c.strokeText(brand, w / 2, h * 0.42); c.fillStyle = fg; c.fillText(brand, w / 2, h * 0.42);
  const sm = Math.min(h * 0.16, (w * 0.9) / Math.max(6, sub.length * 0.55)); c.font = `900 ${sm}px Nunito`; c.fillStyle = acc === bg ? fg : (st === 6 ? acc : fg); c.globalAlpha = 0.95; c.fillText(sub, w / 2, h * 0.78); c.globalAlpha = 1;
  c.strokeStyle = acc; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); }); }
const NEONC = ["#ff3ad8", "#1ad0ff", "#ffd21a", "#3aff6a", "#ff5a3a", "#b04aff"];
const ADM = []; let ADK = 0;
function billboard(par, w, h, k) { const t = adTex(k, w / h); const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); m.color.setScalar(0.92); ADM.push(m); const g = new THREE.Group(); par.add(g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.add(p); const nc = NEONC[k % NEONC.length], fm = new THREE.MeshBasicMaterial({ color: nc, toneMapped: false });
  for (const [x, y, sx, sy] of [[0, h / 2 + 0.12, w + 0.5, 0.24], [0, -h / 2 - 0.12, w + 0.5, 0.24], [w / 2 + 0.12, 0, 0.24, h], [-w / 2 - 0.12, 0, 0.24, h]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.2), fm); b.position.set(x, y, 0.05); g.add(b); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.4), MAT("#141418")); back.position.z = -0.25; g.add(back); return g; }
// Laufschrift
const TICKT = ctex(2048, 64, (c, w, h) => { c.fillStyle = "#050505"; c.fillRect(0, 0, w, h); c.font = "900 44px Nunito"; c.textBaseline = "middle"; const s = "+++ UM MITTERNACHT KLATSCHT DIE GANZE WELT +++ NOVA COLA +++ STARLIGHT – DAS MUSICAL +++ MEGA SALE -70 % +++ "; let x = 10; for (let i = 0; i < 3; i++) { c.fillStyle = ["#ffd21a", "#1ad0ff", "#ff3ad8"][i]; c.fillText(s, x, h / 2 + 2); x += c.measureText(s).width; } });
TICKT.wrapS = THREE.RepeatWrapping; const TICKM = [];
function ticker(par, len) { const t = TICKT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 40, 1); const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); TICKM.push(m); const p = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.3), m); par.add(p); return p; }
// Fassaden mit Werbetafeln belegen (Seite zum Platz)
function dressFacade(cx, cz, ry, len, h, seed) { const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; CITY.add(g);
  const tk = ticker(g, len - 1); tk.position.set(0, 5.4, 0.5);
  let x = -len / 2 + 1; while (x < len / 2 - 4) { const w = Math.min(len / 2 - 1 - x, 7 + rnd(x + seed, 61) * 9); let y = 7.5; while (y < h - 4) { const hh = Math.min(h - 2 - y, 5 + rnd(x * 3 + y + seed, 62) * 8); if (hh > 3.5 && rnd(x + y * 7 + seed, 63) < 0.8) { const b = billboard(g, w - 0.8, hh - 0.8, ADK++); b.position.set(x + w / 2, y + hh / 2, 0.7); } y += hh + 0.4; } x += w + 0.3; } }
for (const B of BLDS) { const len = (B.x1 - B.x0), dep = (B.z0 - B.z1);
  if (B.x1 <= -50 + 0.1 && B.x0 < -60) dressFacade(B.x1, (B.z0 + B.z1) / 2, Math.PI / 2, dep, B.h, B.z0);
  else if (B.z1 >= 49.9 && B.z1 <= 50.1) dressFacade((B.x0 + B.x1) / 2, B.z1, Math.PI, len, B.h, B.x0);
  else if (B.z0 <= -75.9 && B.z0 >= -76.1) dressFacade((B.x0 + B.x1) / 2, B.z0, 0, len, B.h, B.x0 + 7);
  else if (B.x0 >= 78.9 && B.x0 <= 79.1) dressFacade(B.x0, (B.z0 + B.z1) / 2, -Math.PI / 2, dep, B.h, B.z0 + 3); }
// Bildschirm-Turm am Platzende (statt Fernsehturm)
const TOWER = new THREE.Group(); TOWER.position.set(FTC[0], 0, FTC[1]); CITY.add(TOWER);
{ const TW = 13, TH = 96; const b = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, TW), facMat(4, TW / 8, TH / 16)); b.position.y = TH / 2; b.castShadow = true; TOWER.add(b); BOX(TW + 1, 1, TW + 1, MAT("#e8e2d6"), 0, TH + 0.5, 0, TOWER); BOX(0.4, 14, 0.4, MAT("#c8c8d0"), 0, TH + 7, 0, TOWER);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), new THREE.MeshBasicMaterial({ color: "#ff3a3a", toneMapped: false })); tip.position.y = TH + 14.5; TOWER.add(tip);
  for (let s = 0; s < 4; s++) { const f = new THREE.Group(); f.rotation.y = s * Math.PI / 2; TOWER.add(f); let y = 6; for (let j = 0; j < 6; j++) { const hh = 6 + rnd(s * 9 + j, 71) * 5; const bb = billboard(f, TW - 1.4, hh - 0.6, ADK++); bb.position.set(0, y + hh / 2, TW / 2 + 0.55); y += hh + 0.3; } const tk = ticker(f, TW); tk.position.set(0, 4.2, TW / 2 + 0.6); } }
// farbige Lichter vom Reklame-Leuchten
const NEONL = []; for (const [x, y, z, c] of [[-46, 18, -10, "#ff3ad8"], [-30, 18, 46, "#1ad0ff"], [-10, 18, -70, "#ffd21a"], [10, 18, 46, "#b04aff"], [-20, 30, -20, "#ffffff"], [18, 16, -20, "#ff5a3a"]]) { const l = new THREE.PointLight(c, 0, 0, 1.2); l.position.set(x, y, z); SC.add(l); NEONL.push(l); }
function squareUpdate(t, on) { TICKM.forEach((m, k) => { m.map.offset.x = (t * 0.25 + k * 0.13) % 1; }); NEONL.forEach((l, k) => (l.intensity = on ? 260 * (0.85 + 0.15 * Math.sin(t * 2.3 + k)) : 0)); }
GROUND.material.color.set("#5e5866"); FACMS.forEach((m) => m.color.set("#7e7890")); BGM.forEach((m) => m.color.set("#6a6680"));
