// ===== Video 68: Zu viel Wasser – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const mixc = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#0a0c1aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
function emoji(ch, x, y, size, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px "Noto Color Emoji"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, 0, 0); ctx.restore(); }
// Abo-Pause-Overlay
function aboCard(t, t0) { screen(); const a = pop(t, t0 + 0.4), b = pop(t, t0 + 0.8); ctx.save(); ctx.translate(540, 1500); ctx.scale(a, a); rrect(-360, -80, 720, 160, 40, "#e3262b", { lw: 8 }); text("🔔 ABONNIEREN", 0, 4, 76, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1690); ctx.scale(b, b); rrect(-220, -70, 440, 140, 40, "#ffffff", { lw: 8 }); text("❤️ LIKE", 0, 4, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }

// ===== Küche (Welt: Boden y=0) =====
CAST.ich = { ...CAST.max, top: "#3f86d8", topStyle: "hoodie", pattern: null, pants: "#3a4a6a" };
CAST.arzt = { ...CAST.lehrer, top: "#f4f6f8", topStyle: "jacket" };
CAST.laeufer = { ...CAST.tim, top: "#f2c94a", topStyle: "tee", pants: "#2a3a5a" };
function kitchen(t) { ctx.fillStyle = "#bfe3f5"; ctx.fillRect(-3000, -3000, 6000, 3200);
  for (let x = -1500; x < 1500; x += 110) for (let y = -1100; y < -600; y += 110) rect(x + 4, y + 4, 102, 102, (Math.floor(x / 110) + Math.floor(y / 110)) % 2 ? "#e9f6fb" : "#d6eef8", { lw: 2.5 });
  windowBox(-640, -1650, 420, 480, "#9fd8f0", "#ffffff"); ell(-430, -1560, 60, 60, "#ffe27a", { lw: 0 }); cloud(-520, -1400, 0.5, "#ffffff");
  rrect(380, -1500, 340, 1500, 30, "#f4f7fa", { lw: 6 }); line([[400, -900], [700, -900]], { lw: 5 }); rect(660, -1250, 20, 160, "#9aa6b2", { lw: 3 }); rect(660, -820, 20, 160, "#9aa6b2", { lw: 3 });
  ground("#e8c99a", 0); }
function table(x, w = 900) { rect(x - w / 2, -340, w, 44, "#b8784a", { lw: 6 }); rect(x - w / 2 + 30, -296, 40, 296, "#9a6038", { lw: 5 }); rect(x + w / 2 - 70, -296, 40, 296, "#9a6038", { lw: 5 }); }
function bottle(x, y, s = 1, lvl = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(-42, -230, 84, 230, 26, "#dff3ff", { lw: 5 }); ctx.save(); ctx.beginPath(); ctx.rect(-40, -230 * lvl, 80, 230 * lvl); ctx.clip(); rrect(-40, -228, 80, 226, 24, "#5ab8f0", { lw: 0 }); ctx.restore();
  rect(-44, -150, 88, 56, "#3a8ad8", { lw: 4 }); text("💧", 0, -122, 34, {}); rect(-18, -268, 36, 40, "#2a6ab8", { lw: 4 }); ctx.restore(); }
function glass(x, y, s = 1, lvl = 0.7) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[-50, -140], [50, -140], [40, 0], [-40, 0]], "#e8f6ff", { lw: 5 });
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -140 * lvl, 120, 140 * lvl); ctx.clip(); shape([[-48, -138], [48, -138], [39, -2], [-39, -2]], "#5ab8f0", { lw: 0 }); ctx.restore(); ctx.restore(); }
// Kind; o.drink 0..1 = Flasche am Mund, o.dizzy = Schwindel
function kid(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.25, blinkSeed: 3, look: o.look || [0.2, 0], smile: o.smile ?? 0.4, brow: o.brow || 0, browUp: o.browUp || 0, open: o.open ?? 1, mo: o.mo || 0, teeth: o.teeth || 0, sweat: o.sweat || 0, blush: o.blush || 0 });
  idle(c, t, 3); if (o.drink) { const d = o.drink; c.armR = { a: lerp(0.3, 2.3, d), b: lerp(0.2, 1.9, d), h: "fist" }; c.tilt -= 0.25 * d; c.look = [0.3, -0.6 * d]; c.mo = 0.5; }
  if (o.dizzy) { c.tilt += Math.sin(t * 5) * 0.12 * o.dizzy; c.lean += Math.sin(t * 3.3) * 0.08 * o.dizzy; }
  if (o.pose) o.pose(c);
  c.extra = (R, AL, AR, hx, hy) => { if (o.drink || o.hold) bottle(AR.w[0], AR.w[1] + 40, 0.55, o.lvl ?? 0.6, o.drink ? lerp(0, 2.3, o.drink) : 0);
    if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2.1; emoji("💫", hx + Math.cos(a) * 150, hy - 150 + Math.sin(a) * 40, 60, o.dizzy); }
    if (o.green) { ctx.save(); ctx.globalAlpha = 0.35 * o.green; ell(hx, hy + 10, 95, 105, "#7ac85a", { lw: 0 }); ctx.restore(); }
    if (o.lamp) { const on = Math.sin(t * 14) > 0; ell(hx, hy - 175, 34, 34, on ? "#ff4a3a" : "#7a2a2a", { lw: 5 }); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ell(hx, hy - 175, 70, 70, "#ff4a3a", { lw: 0 }); ctx.restore(); } }
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } };
  drawChar(c, CAST.ich); return c; }

// ===== Körper-Innenwelt (Bildschirmraum) =====
function kidney(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s * (o.flip ? -1 : 1), s);
  shape([[-60, -150], [40, -160], [100, -90], [95, 40], [50, 150], [-50, 150], [-100, 60], [-40, 10], [-40, -30], [-100, -70]], "#c8504a", { lw: 7 });
  ctx.scale(o.flip ? -1 : 1, 1); const sw = o.sweat || 0;
  for (const d of [-1, 1]) { ell(d * 30, -40, 20, 24, "#fff", { lw: 4 }); ell(d * 30 + 4, -36, 9, 11, "#1a0f10", { lw: 0 }); line([[d * 50, -80 - sw * 10], [d * 12, -72 + sw * 12 * (d)]], { lw: 5 }); }
  if (sw > 0.3) line([[-25, 30], [0, 18], [25, 30]], { lw: 6 }); else line([[-25, 20], [0, 36], [25, 20]], { lw: 6 });
  if (sw > 0) for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; ell(70 + k * 10, -110 + u * 120, 10, 14, "#8fd8ff", { lw: 3 }); }
  ctx.restore(); }
function blood(t, dil = 0) { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc("#b8323a", "#d88a96", dil)); g.addColorStop(1, mixc("#7a1a24", "#b8687a", dil)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 18; k++) { const x = ((hash(k, 1) * W + t * (120 + hash(k, 2) * 160)) % (W + 300)) - 150, y = hash(k, 3) * H; ctx.save(); ctx.globalAlpha = 0.85; ell(x, y, 70, 30, "#e2464e", { lw: 5, rot: hash(k, 4) * 3 }); ell(x, y, 34, 12, "#b8323a", { lw: 0, rot: hash(k, 4) * 3 }); ctx.restore(); } }
function salt(x, y, s, sad = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.15); rrect(-50, -50, 100, 100, 14, "#ffffff", { lw: 6 });
  ell(-18, -10, 8, 10, "#1a0f10", { lw: 0 }); ell(18, -10, 8, 10, "#1a0f10", { lw: 0 }); if (sad) line([[-16, 28], [0, 18], [16, 28]], { lw: 5 }); else line([[-16, 18], [0, 28], [16, 18]], { lw: 5 }); ctx.restore(); }
function drop(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape([[0, -60], [30, -10], [34, 20], [0, 45], [-34, 20], [-30, -10]], "#6ac4f4", { lw: 5 }); ell(-10, 0, 8, 14, "#ffffff", { lw: 0 }); ctx.restore(); }
function cell(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y); const w = 1 + 0.03 * Math.sin(t * 4 + x);
  ell(0, 0, r * w, r / w, o.col || "#f2a0b4", { lw: 7 }); ell(r * 0.25, -r * 0.2, r * 0.28, r * 0.26, "#c8607a", { lw: 4 });
  for (const d of [-1, 1]) { ell(d * r * 0.25 - r * 0.1, r * 0.1, 12, 15, "#1a0f10", { lw: 0 }); } if (o.worried) ell(-r * 0.1, r * 0.4, 14, 10, "#1a0f10", { lw: 0 }); else line([[-r * 0.3, r * 0.35], [-r * 0.1, r * 0.45], [r * 0.1, r * 0.35]], { lw: 5 });
  ctx.restore(); }
function brain(x, y, s, t, o = {}) { const sw = o.swell || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 290, "#f2ead8", { lw: 10 }); ell(0, 0, 300, 262, "#e0d4bc", { lw: 0 });
  const k = 0.72 + 0.28 * sw + (sw > 0.6 ? 0.015 * Math.sin(t * 20) : 0); ctx.save(); ctx.scale(k * 1.05, k);
  ell(0, 0, 280, 240, "#f4a0b0", { lw: 7 }); line([[0, -240], [0, 240]], { lw: 6 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 120 + (i % 3) * 40; line([[Math.cos(a) * r, Math.sin(a) * r * 0.8], [Math.cos(a + 0.4) * (r - 50), Math.sin(a + 0.4) * (r - 50) * 0.8], [Math.cos(a + 0.8) * r, Math.sin(a + 0.8) * r * 0.8]], { lw: 5, stroke: "#c8607a" }); }
  for (const d of [-1, 1]) { ell(d * 80, -20, 30, 36, "#fff", { lw: 5 }); ell(d * 80, -14, 14, 18, "#1a0f10", { lw: 0 }); line([[d * 120, -80 - sw * 20], [d * 45, -70 + sw * 15]], { lw: 6 }); }
  if (sw > 0.5) ell(0, 90, 30, 24, "#1a0f10", { lw: 0 }); else line([[-40, 80], [0, 100], [40, 80]], { lw: 6 }); ctx.restore();
  if (sw > 0.85) { ctx.save(); ctx.globalAlpha = 0.6; for (const d of [-1, 1]) line([[d * 300, -80], [d * 340, -130]], { lw: 8, stroke: "#ff3a3a" }); ctx.restore(); }
  ctx.restore(); }

// ===== Vulkan-Welt (Weltkoordinaten: Lava-Oberfläche bei y = 0) =====
const LAVA = { hot: "#ffcf3a", mid: "#ff7a1a", deep: "#c8321a", crust: "#3a1e1a", rock: "#4a3430", rock2: "#2e2220" };
function volcSky(t, dark = 0) { const g = ctx.createLinearGradient(0, -3000, 0, 400); g.addColorStop(0, mixc("#4a2a5a", "#1a1028", dark)); g.addColorStop(0.6, mixc("#e8743a", "#6a2a2a", dark)); g.addColorStop(1, "#ffb05a"); ctx.fillStyle = g; ctx.fillRect(-4000, -4000, 8000, 4400);
  for (let k = 0; k < 6; k++) { const x = -1600 + k * 640 + Math.sin(t * 0.3 + k) * 60, y = -1900 - hash(k, 7) * 500; ctx.save(); ctx.globalAlpha = 0.35; ell(x, y, 380, 150, "#5a4a52", { lw: 0 }); ctx.restore(); } }
function lavaBack(t, wide = 2600) { const g = ctx.createLinearGradient(0, -40, 0, 900); g.addColorStop(0, LAVA.hot); g.addColorStop(0.25, LAVA.mid); g.addColorStop(1, LAVA.deep); ctx.fillStyle = g; ctx.fillRect(-wide, -20, wide * 2, 1400);
  for (let k = 0; k < 14; k++) { const x = ((hash(k, 1) * 3600 + t * 18 * (k % 2 ? 1 : -1)) % 3600) - 1800, y = 40 + hash(k, 2) * 500, w = 140 + hash(k, 3) * 160;
    shape([[x - w, y], [x - w * 0.5, y - 26], [x + w * 0.6, y - 18], [x + w, y + 8], [x + w * 0.4, y + 34], [x - w * 0.6, y + 28]], LAVA.crust, { lw: 6, stroke: LAVA.hot }); }
  for (let k = 0; k < 6; k++) { const u = (t * 0.7 + hash(k, 5)) % 1, x = -900 + hash(k, 4) * 1800, y = 80 + hash(k, 6) * 400; if (u < 0.8) { ctx.save(); ctx.globalAlpha = 1 - u; ell(x, y - u * 30, 20 + u * 50, 10 + u * 25, LAVA.hot, { lw: 4, stroke: LAVA.deep }); ctx.restore(); } } }
// vorderes Lava-Band: verdeckt die Füße einer Figur, die ein Stück einsinkt
function lavaFront(t, x, sink = 0, w = 260) { if (sink <= 0) return; const y = -sink; shape([[x - w, y + 8 * Math.sin(t * 3)], [x - w * 0.3, y - 10], [x + w * 0.3, y + 6], [x + w, y - 6 * Math.sin(t * 3)], [x + w, 60], [x - w, 60]], LAVA.mid, { lw: 6, stroke: LAVA.hot });
  ctx.save(); ctx.globalAlpha = 0.5; ell(x, y, w * 0.8, 26, LAVA.hot, { lw: 0 }); ctx.restore(); }
function craterWalls(t, glow = 1) { for (const d of [-1, 1]) { shape([[d * 4000, -2600], [d * 900, -2600], [d * 820, -1700], [d * 980, -1100], [d * 760, -500], [d * 860, 40], [d * 4000, 40]], LAVA.rock, { lw: 8 });
    for (let k = 0; k < 5; k++) line([[d * (840 + k * 30), -2300 + k * 420], [d * (1000 + k * 40), -2200 + k * 430]], { lw: 6, stroke: LAVA.rock2 }); }
  ctx.save(); ctx.globalAlpha = 0.25 * glow; const g = ctx.createLinearGradient(0, 0, 0, -1400); g.addColorStop(0, "#ff8a2a"); g.addColorStop(1, "rgba(255,138,42,0)"); ctx.fillStyle = g; ctx.fillRect(-3000, -1400, 6000, 1400); ctx.restore(); }
function craterScene(t, o = {}) { volcSky(t, o.dark || 0); craterWalls(t); lavaBack(t); }
// Kraterrand: Fels links, Abgrund rechts mit glühendem See tief unten
function rimScene(t) { volcSky(t); shape([[150, -60], [700, -150], [1500, -110], [3000, -160], [3000, 600], [150, 600]], LAVA.rock2, { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.rect(150, 0, 4000, 3000); ctx.clip(); ctx.translate(0, 560); lavaBack(t, 4000); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.3; ell(900, 560, 900, 200, "#ffb02a", { lw: 0 }); ctx.restore();
  shape([[-4000, 0], [80, 0], [160, 40], [230, 500], [190, 1400], [-4000, 1400]], LAVA.rock, { lw: 8 }); shape([[-4000, -20], [100, -8], [140, 12], [-4000, 24]], LAVA.rock2, { lw: 0 }); }
function aura(x, t, a = 1, y = -280) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a * (0.35 + 0.1 * Math.sin(t * 6)); ell(x, y, 250, 380, "#7fe8ff", { lw: 10, stroke: "#bff6ff" }); ctx.restore(); }
function steam(x, y, t, a = 1) { ctx.save(); for (let k = 0; k < 5; k++) { const u = (t * 0.9 + k / 5) % 1; ctx.globalAlpha = a * 0.5 * (1 - u); ell(x + Math.sin(k * 3 + t) * 60, y - u * 260, 40 + u * 70, 30 + u * 50, "#d8d0cc", { lw: 0 }); } ctx.restore(); }
// Giftgas (Bildschirmraum)
function gas(t, a = 1) { if (a <= 0) return; screen(); ctx.save(); for (let k = 0; k < 9; k++) { const x = ((hash(k, 1) * 1400 + t * 40 * (1 + k % 3)) % 1500) - 200, y = 700 + hash(k, 2) * 1100; ctx.globalAlpha = a * 0.33; ell(x, y, 260, 130, k % 2 ? "#c8d84a" : "#a8b87a", { lw: 0 }); } ctx.restore(); }
function thermo(x, y, val, fill, a = 1) { if (a <= 0) return; screen(); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); rrect(-40, -320, 80, 560, 40, "#ffffff", { lw: 7 }); ell(0, 270, 80, 80, "#e3262b", { lw: 7 });
  rect(-18, 260 - 520 * fill, 36, 520 * fill, "#e3262b", { lw: 0 }); text(val, 0, -360, 70, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#1a0f10", lw: 10 }); ctx.restore(); }
// Waage: Würfel Wasser vs Lava (Bildschirmraum)
function balance(t, tilt, a = 1) { screen(); ctx.save(); ctx.globalAlpha *= a; ctx.translate(540, 1000); rect(-14, -40, 28, 420, "#6a5a52", { lw: 6 }); shape([[-120, 380], [120, 380], [80, 330], [-80, 330]], "#6a5a52", { lw: 6 });
  ctx.rotate(tilt); rect(-420, -60, 840, 26, "#8a7a72", { lw: 6 });
  for (const [d, col, lab] of [[-1, "#6ac4f4", "WASSER"], [1, LAVA.mid, "LAVA"]]) { ctx.save(); ctx.translate(d * 330, -60); ctx.rotate(-tilt); rrect(-110, -220, 220, 220, 20, col, { lw: 7 }); text(lab, 0, -90, 44, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#1a0f10", lw: 8 }); ctx.restore(); }
  ctx.restore(); }
// Kinoleinwand mit Film-Szene
function cinema(t, fn) { screen(); ctx.fillStyle = "#14101a"; ctx.fillRect(0, 0, W, H); rrect(60, 420, 960, 1000, 20, "#000", { lw: 10, stroke: "#c8a83a" });
  ctx.save(); ctx.beginPath(); ctx.rect(70, 430, 940, 980); ctx.clip(); fn(); ctx.restore(); for (let k = 0; k < 9; k++) { rect(70 + k * 110, 380, 60, 30, "#3a3440", { lw: 0 }); rect(70 + k * 110, 1440, 60, 30, "#3a3440", { lw: 0 }); } }
// Lavasee-Karte (Bildschirmraum)
function lakeCard(x, y, name, where, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); rrect(-230, -80, 460, 160, 24, "#2a1a1a", { lw: 6, stroke: "#ff8a2a" }); emoji("🌋", -160, 0, 90);
  text(name, 50, -14, 46, { font: "Nunito", weight: "900", fill: "#ffcf3a" }); text(where, 50, 40, 34, { font: "Nunito", weight: "800", fill: "#ffffff" }); ctx.restore(); }
const melted = (x, t) => { ell(x, 8, 150, 26, "#2a2a2e", { lw: 5 }); for (let k = 0; k < 4; k++) { const u = (t * 1.2 + k / 4) % 1; ell(x - 90 + k * 60, 20 + u * 60, 14, 22, "#2a2a2e", { lw: 4 }); } steam(x, -10, t, 0.7); };
function hud(t) { if (t < T.s2 || t > T.s18) return;
  if (t < T.s6) hudBox("LAVA", "1.150 °C", "#ff8a2a");
  else if (t >= T.s8 && t < T.s15) { const air = t < T.schwind ? 100 : Math.round(lerp(100, 25, ramp(t, T.schwind, T.s14 + 1.5))); hudBox("FEUERIMMUN 🛡️  LUFT", air + " %", air < 50 ? "#ff5a5a" : "#7fe8ff"); }
  else if (t >= T.s15 && t < T.s16) hudBox("LUFT", "100 % 😮‍💨", "#4aff9a"); }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
