// ===== Video 35: Everest – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
// ===== Video 35: Everest – Welt, Figuren, Effekte =====
const SK = "#f0c8a6", HOOD = { sleeve: "#8a8f9a", skin: SK };
CAST.ich = { skin: SK, hair: "#6b3b22", style: "short", top: "#8a8f9a", topStyle: "hoodie", pants: "#5a5e68", shoes: "#d8735a", bw: 1.05, hw: 70 };
const KUMPEL = CAST.tim;
const CLIMB = [0, 1, 2].map((i) => ({ ...EXTRA[i + 3], top: ["#ff7a1a", "#e8c21a", "#d83a4a"][i], topStyle: "jacket", pants: ["#2a3a6a", "#3a3a3a", "#2a2a3a"][i], shoes: "#3a2a2a", style: "cap", cap: ["#3a6ad8", "#d83a4a", "#2a9a6a"][i], bw: 1.25 }));
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function heartIcon(x, y, s, col = "#ff3a4a", a = 1) { screen(); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-90, -30, -40, -100, 0, -50); ctx.bezierCurveTo(40, -100, 90, -30, 0, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#1a0a0a"; ctx.stroke(); ctx.restore(); }
function sit(c) { c.noShadow = true; }
// Chipstüte
function chips(x, y, s, rot = 0, open = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape([[-70, -100], [70, -100], [80, 100], [-80, 100]], "#e83a3a", { lw: 6 }); rect(-70, -110, 140, 22, "#f4d03a", { lw: 4 });
  ell(0, 10, 46, 40, "#f4d03a", { lw: 4 }); text("CHIPS", 0, 12, 30, { font: "Nunito", weight: "900", fill: "#c8323a" }); if (open) for (let k = 0; k < 3; k++) ell(-30 + k * 30, -112 - (k % 2) * 10, 22, 14, "#f0c060", { lw: 3, rot: k }); ctx.restore(); }
// Wohnzimmer (Seitenansicht, Welt)
function livingRoom(t, o = {}) { ctx.fillStyle = "#d9c7a6"; ctx.fillRect(-3000, -3000, 6000, 3000); for (let k = 0; k < 30; k++) rect(-3000 + k * 200, -3000, 8, 3000, "#cdb995", { lw: 0 });
  windowBox(-1150, -1450, 420, 520, o.night ? "#2a3550" : "#bcd7e0", "#f4efe4"); if (o.night) flatEll(-1000, -1300, 30, 30, "#fff6c8", 0.9);
  rect(500, -1480, 360, 460, "#f4efe4", { lw: 6 }); shape([[520, -1040], [640, -1300], [700, -1220], [760, -1360], [840, -1040]], "#7a8aa8", { lw: 4 }); shape([[738, -1310], [760, -1360], [782, -1310]], "#ffffff", { lw: 3 }); text("EVEREST 8.849 m", 680, -1440, 30, { font: "Nunito", weight: "900", fill: "#3a3a4a" });
  ground("#9a7a5a", 0); rect(-3000, -30, 6000, 30, "#7a5a3a", { lw: 4 });
  rrect(-760, -560, 1520, 260, 60, "#4a6a9a", { lw: 7 }); rrect(-860, -520, 200, 520, 50, "#3e5a86", { lw: 7 }); rrect(660, -520, 200, 520, 50, "#3e5a86", { lw: 7 }); ell(-560, -420, 80, 64, "#e8c23a", { lw: 5, rot: -0.3 }); }
function sofaFront(seats) { rrect(-700, -330, 1400, 230, 40, "#56789f", { lw: 7 }); rect(-680, -110, 1360, 110, "#3e5a86", { lw: 6 });
  for (const [x, sp] of seats) { for (const d of [-1, 1]) { tube([[x + d * 42, -300], [x + d * 48, -30]], 62, 54, sp.pants, { lw: 5.5 }); ell(x + d * 42, -320, 58, 44, sp.pants, { lw: 5.5 }); ell(x + d * 56, -14, 50, 26, sp.shoes, { lw: 5 }); } } }
// POV vom Sofa: Fernseher, Beine, Couchtisch
function sofaPOV(t, o = {}) { screen(); ctx.fillStyle = "#d9c7a6"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 7; k++) rect(k * 170, 0, 8, 1100, "#cdb995", { lw: 0 });
  rect(0, 1000, W, 920, "#9a7a5a", { lw: 0 }); line([[0, 1000], [W, 1000]], { lw: 6 });
  rect(240, 300, 600, 360, "#1a1c24", { lw: 8 }); rect(270, 330, 540, 300, o.tv || "#2a5a8a", { lw: 3 }); if (!o.tv) { shape([[300, 600], [460, 400], [520, 470], [600, 380], [780, 600]], "#e8eef4", { lw: 3 }); text("DOKU: EVEREST", 540, 360, 30, { font: "Nunito", weight: "900", fill: "#fff" }); }
  rect(460, 660, 160, 30, "#2a2a30", { lw: 5 }); rect(380, 690, 320, 330, "#8a5a3a", { lw: 6 });
  rrect(120, 1080, 840, 160, 30, "#a8784e", { lw: 6 }); ell(780, 1110, 60, 22, "#f4f4f0", { lw: 4 });
  for (const d of [-1, 1]) { tube([[540 + d * 170, 2100], [540 + d * 140, 1560], [540 + d * 120, 1300]], 200, 150, "#5a5e68", { lw: 7 }); ell(540 + d * 118, 1270, 80, 55, "#d8735a", { lw: 6 }); }
  rrect(-40, 1650, 1160, 400, 60, "#4a6a9a", { lw: 7 }); }
// Gipfel: Panorama-POV (Bildschirmraum)
function peaks(hz, t, dark = 0) { const P = [[-100, 0], [60, -260], [160, -150], [300, -420], [420, -230], [520, -300], [640, -120], [780, -380], [900, -200], [1020, -330], [1180, 0]];
  shape([[-100, hz + 80], ...P.map(([x, y]) => [x, hz + y * 0.9]), [1180, hz + 80]], mixc("#8a96ac", "#3a4258", dark), { lw: 6 });
  for (const [x, y] of P) if (y < -200) shape([[x - 70, hz + y * 0.9 + 110], [x, hz + y * 0.9], [x + 60, hz + y * 0.9 + 100], [x + 20, hz + y * 0.9 + 80]], "#f6f8fc", { lw: 4 }); }
function seaClouds(y, t, col = "#f2f4f8") { for (let k = 0; k < 12; k++) flatEll(((k * 140 + t * 25) % 1500) - 200, y + (k % 3) * 40, 170, 60, col, 0.95); ctx.fillStyle = col; ctx.fillRect(-200, y + 40, W + 400, 2000); }
function summitPOV(t, o = {}) { screen(); const hz = o.hz ?? 900, g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, "#0e2a6a"); g.addColorStop(1, "#6aa6e0"); ctx.fillStyle = g; ctx.fillRect(-200, -400, W + 400, hz + 500);
  flatEll(860, hz - 650, 70, 70, "#fffbe6", 1); peaks(hz, t); seaClouds(hz + 40, t);
  shape([[-200, H + 100], [-200, hz + 520], [300, hz + 330], [540, hz + 300], [780, hz + 340], [1280, hz + 560], [1280, H + 100]], "#f4f6fa", { lw: 7 }); flat([[540, hz + 300], [780, hz + 340], [1280, hz + 560], [1280, H + 100], [700, H + 100]], "#c8d2e4", 0.6);
  flags(t, [[-60, hz + 100], [620, hz + 180]]); if (o.feet !== false) for (const d of [-1, 1]) { tube([[540 + d * 170, H + 300], [540 + d * 150, H - 60]], 200, 180, "#5a5e68", { lw: 7 }); ell(540 + d * 150, H - 150, 110, 75, "#d8735a", { lw: 7 }); } }
function flags(t, [[x0, y0], [x1, y1]], n = 10, wind = 1) { line([[x0, y0], [x1, y1]], { lw: 3, stroke: "#3a2a2a" }); const cols = ["#3a6ad8", "#f4f4f0", "#d83a3a", "#2a9a5a", "#f0c23a"];
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + 6, f = Math.sin(t * 14 * wind + k) * 10 * wind; shape([[x - 18, y], [x + 18, y], [x + 22 + f, y + 50], [x - 14 + f, y + 50]], cols[k % 5], { lw: 3.5 }); } }
// Gipfel Seitenansicht (Welt): Figur steht auf y=220
function summitSide(t, o = {}) { sky("#0e2a6a", "#6aa6e0", -2400, 400); ctx.fillStyle = "#6aa6e0"; ctx.fillRect(-4000, 400, 8000, 2000); flatEll(900, -1500, 90, 90, "#fffbe6", 1); ctx.save(); ctx.translate(-540, 700); peaks(0, t); ctx.restore(); ctx.save(); ctx.translate(0, 0); seaClouds(720, t); ctx.restore();
  shape([[-2400, 1600], [-1000, 900], [-250, 228], [250, 228], [1100, 1000], [2400, 1600]], "#f4f6fa", { lw: 8 }); flat([[250, 228], [1100, 1000], [2400, 1600], [600, 1600]], "#c8d2e4", 0.6);
  rect(-310, -260, 14, 490, "#6a4a3a", { lw: 4 }); flags(t, [[-303, -250], [700, 200]], 14, o.wind ?? 1); }
function snowWind(t, a = 1, sp = 1) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha = 0.8 * a; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
  for (let k = 0; k < 90; k++) { const x = ((hash(k, 1, 4) * 1500 + t * (1400 + hash(k, 2, 4) * 900) * sp) % 1500) - 200, y = hash(k, 3, 4) * 1920 + Math.sin(t * 3 + k) * 30, l = 30 + hash(k, 4, 4) * 60; ctx.lineWidth = 3 + hash(k, 5, 4) * 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + 6); ctx.stroke(); } ctx.restore(); }
function breath(x, y, t, t0, s = 1) { const u = (t - t0) % 1.6 / 1.6; if (t < t0) return; for (let k = 0; k < 4; k++) flatEll(x + u * 160 * s + k * 26 * s, y - k * 12 * s - u * 30, (24 + u * 50) * s, (18 + u * 34) * s, "#f4f8ff", 0.6 * (1 - u)); }
function ich(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0, blinkSeed: 5, look: o.look || [0, 0], smile: o.smile ?? 0.2, brow: o.brow || 0, browUp: o.browUp || 0, mo: o.mo || 0, open: o.open ?? 1, hairWind: o.wind || 0, sweat: o.sweat || 0, blush: o.blush || 0 }); idle(c, t, 5); if (o.pose) o.pose(c); drawChar(c, o.sp || CAST.ich); return c; }
function kumpel(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? -0.4, blinkSeed: 12, look: o.look || [-0.4, 0], mo: talk("K", t), smile: o.smile ?? 0.7, brow: o.brow ?? 0, teeth: o.teeth || 0 }); idle(c, t, 12); if (o.pose) o.pose(c); drawChar(c, KUMPEL); return c; }
// Sauerstoff-Vergleich
function o2Jar(x, y, lab, n, t, col) { rrect(x - 190, y - 260, 380, 520, 60, "#e8f2ffcc", { lw: 7 }); text(lab, x, y + 320, 56, { font: "Nunito", weight: "900", fill: "#fff", stroke: "#000", sw: 10 });
  for (let k = 0; k < n; k++) { const px = x - 130 + hash(k, 1, 2) * 260 + Math.sin(t * 2 + k) * 14, py = y - 200 + hash(k, 2, 2) * 400 + Math.cos(t * 1.7 + k) * 14; ell(px, py, 26, 26, col, { lw: 4 }); text("O₂", px, py + 2, 22, { font: "Nunito", weight: "900", fill: "#fff" }); } }
// Berg-Profil mit Todeszone
function profile(t, z) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0e1a3a"); g.addColorStop(1, "#3a6aa0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const Y = (m) => 1750 - m * 0.16; shape([[-50, 1800], [120, Y(5300)], [300, Y(6400)], [430, Y(7200)], [540, Y(8849)], [700, Y(7900)], [880, Y(6000)], [1130, 1800]], "#6a7488", { lw: 7 }); shape([[470, Y(8000)], [540, Y(8849)], [610, Y(8000)]], "#f4f6fa", { lw: 5 });
  ctx.save(); ctx.globalAlpha = 0.45 * z; ctx.fillStyle = "#ff2a3a"; ctx.fillRect(0, Y(8849) - 120, W, Y(8000) - Y(8849) + 120); ctx.restore(); ctx.setLineDash([22, 16]); line([[0, Y(8000)], [W, Y(8000)]], { lw: 6, stroke: "#ff5a6a" }); ctx.setLineDash([]);
  text("8.000 m", 140, Y(8000) + 40, 44, { font: "Nunito", weight: "900", fill: "#ff8a8a", stroke: "#000", sw: 8 }); if (z > 0.05) text("☠ TODESZONE", 540, Y(8849) - 180, 84 * back(clamp(z * 1.5)), { font: "Nunito", weight: "900", fill: "#ff4a5a", stroke: "#000", sw: 14 });
  ell(540, Y(8849) - 10, 22, 22, "#ffe14a", { lw: 5 }); text("5.300 m Basislager", 230, Y(5300) - 60, 34, { font: "Nunito", weight: "900", fill: "#fff", stroke: "#000", sw: 7 }); }
function bloodCells(t, t0, n) { screen(); for (let k = 0; k < n; k++) { const a = pop(t, t0 + k * 0.08); if (a <= 0) continue; const x = 120 + hash(k, 1, 12) * 840, y = 420 + hash(k, 2, 12) * 500 + Math.sin(t * 2 + k) * 12; ctx.save(); ctx.translate(x, y); ctx.scale(a, a * 0.85); ell(0, 0, 50, 50, "#d8323a", { lw: 5 }); flatEll(0, 0, 24, 22, "#9a1a24", 0.8); ctx.restore(); } }
function hud(t) { if (t < T.s1 + 0.2 || t > T.s16) return;
  if (t > T.ruck + 0.25 && t < T.s3) hudBox("HÖHE", fmt(lerp(0, 8849, eout(ramp(t, T.gipfel - 0.2, T.hoehe + 1.2)))) + " m", "#ffffff");
  else if (t > T.s3 && t < T.s4) t < T.wind ? hudBox("TEMPERATUR", "−30 °C", "#9fd8ff") : hudBox("WIND", "über 100 km/h", "#9fd8ff");
  else if (t > T.s5 && t < T.s6) hudBox("SAUERSTOFF PRO ATEMZUG", Math.round(lerp(100, 33, eout(ramp(t, T.s5 + 0.3, T.drittel + 0.4)))) + " %", "#ffb03a");
  else if (t > T.s6 && t < T.s8) hudBox("PULS", String(Math.round(lerp(72, 150, ramp(t, T.herz, T.minute)))), "#ff4a5a");
  else if (t > T.s9 && t < T.s11) hudBox("SAUERSTOFF IM BLUT", Math.round(lerp(80, 50, ramp(t, T.s9, T.schwarz + 0.4))) + " %", "#ff4a5a");
  if (t > T.ruck + 0.3 && t < T.s11) { const s = t < T.minute ? lerp(0, 60, ramp(t, T.ruck + 0.3, T.minute)) : lerp(60, 150, ramp(t, T.minute, T.schwarz)); screen(); text("⏱ " + Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"), 900, 400, 46, { font: "Nunito", weight: "900", fill: "#fff", stroke: "#000", sw: 9 }); }
  factCard(t); }
const FACTS = () => [[T.s4 + 0.2, T.s5 - 0.15, "🍵", "Auf dem Gipfel kocht Wasser", "schon bei etwa 70 °C."], [T.wochen - 0.3, T.s13 - 0.15, "🧗", "1978 standen Messner & Habeler als Erste", "ohne Flaschen-Sauerstoff auf dem Gipfel."]];
