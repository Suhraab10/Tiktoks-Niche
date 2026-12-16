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
const LAVA = { hot: "#ffcf3a", mid: "#ff7a1a", deep: "#c8321a", crust: "#2a120e", rock: "#3a2422", rock2: "#1e1416" };
const lin = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rad = (x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
function glowLine(pts, w, t, o = {}) { line(pts, { lw: w * 2.6, stroke: "rgba(255,110,20,0.28)", wob: 0 }); line(pts, { lw: w, stroke: o.col || "#ff6a10", wob: 0.6 });
  ctx.save(); ctx.setLineDash([w * 2.2, w * 1.6]); ctx.lineDashOffset = -t * (o.speed || 90); line(pts, { lw: w * 0.45, stroke: "#ffe08a", wob: 0 }); ctx.restore(); }
// Nachthimmel mit Aschewolken, von unten rot angeleuchtet
function volcSky(t, dark = 0) { ctx.fillStyle = lin(0, -3200, 0, 300, [[0, "#0c0610"], [0.5, mixc("#3a0e18", "#1e0810", dark)], [0.85, mixc("#8a2a16", "#4a1410", dark)], [1, mixc("#e8641a", "#7a2410", dark)]]); ctx.fillRect(-4000, -4000, 8000, 4400);
  for (let k = 0; k < 8; k++) { const x = -2000 + k * 560 + Math.sin(t * 0.25 + k) * 80, y = -1700 - hash(k, 7) * 900, w = 420 + hash(k, 8) * 300;
    ell(x, y, w, w * 0.38, "#24161c", { lw: 0, alpha: 0.9 }); ell(x + 30, y + w * 0.22, w * 0.8, w * 0.14, "#c8461a", { lw: 0, alpha: 0.22 }); } }
// Lavasee: heiße Grundschicht, dunkle Krustenplatten (Lücken = glühende Risse), Hitzeflecken, Spritzer
function lavaBack(t, wide = 2600) { ctx.fillStyle = lin(0, -10, 0, 900, [[0, "#fff0b0"], [0.06, "#ffc23a"], [0.35, "#ff6a10"], [1, "#a81a08"]]); ctx.fillRect(-wide, -10, wide * 2, 1600);
  let y = 4; for (let r = 0; r < 10; r++) { const h = 12 + r * r * 5, w0 = 80 + r * 52, sp = (r % 2 ? 16 : -12) * (0.6 + hash(r, 9));
    let x = -wide - w0 * 2 + (((t * sp + r * 177) % w0) + w0) % w0, i = 0;
    while (x < wide) { const j = hash(r * 131 + i, 3, 1), w = w0 * (0.55 + j * 0.9), g = 7 + h * 0.2, dy = (hash(r, i, 4) - 0.5) * h * 0.35; i++;
      if (j > 0.2) shape([[x + g, y + g * 0.6 + dy], [x + w * (0.3 + j * 0.3), y + dy * 0.5], [x + w - g, y + g + dy], [x + w - g * 0.4, y + h * (0.4 + j * 0.3)], [x + w - g * 1.2, y + h - g * 0.4], [x + w * (0.65 - j * 0.3), y + h + dy * 0.4], [x + g * 0.5, y + h - g], [x, y + h * 0.45]],
        j > 0.85 ? "#5a1e10" : LAVA.crust, { lw: 2 + r * 0.4, stroke: "#ff8a2a", wob: 0.8 });
      x += w; }
    y += h * 0.92; }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 8; k++) { const x = -1200 + hash(k, 4) * 2400, yy = 30 + hash(k, 6) * 420, p = (t * 0.45 + hash(k, 5)) % 1, r = 80 + yy * 0.3;
    ctx.globalAlpha = 0.55 * Math.sin(p * Math.PI); ctx.fillStyle = rad(x, yy, 0, r, [[0, "#fff2b0"], [0.4, "#ffa020"], [1, "rgba(255,90,10,0)"]]); ctx.fillRect(x - r, yy - r, r * 2, r * 2);
    if (p > 0.55) { const q = (p - 0.55) / 0.45; ctx.globalAlpha = 1 - q * 0.6; for (let d = 0; d < 6; d++) { const an = -Math.PI / 2 + (d - 2.5) * 0.3, v = 140 + d * 25; ell(x + Math.cos(an) * v * q, yy + Math.sin(an) * v * q * 1.6 + 420 * q * q, 10, 10, "#ffd24a", { lw: 0 }); } } }
  ctx.globalAlpha = 0.5; ctx.fillStyle = lin(0, 0, 0, -700, [[0, "rgba(255,120,30,0.9)"], [1, "rgba(255,120,30,0)"]]); ctx.fillRect(-wide, -700, wide * 2, 700); ctx.restore(); }
// vorderes Lava-Band: verdeckt die Füße einer Figur, die ein Stück einsinkt
function lavaFront(t, x, sink = 0, w = 260) { if (sink <= 0) return; const ry = sink / 2 + 26, cy = -sink / 2 + 14;
  ell(x, cy, w * 0.78, ry, lin(0, cy - ry, 0, cy + ry, [[0, "#fff0b0"], [0.25, "#ffb02a"], [1, "#ff6a10"]]), { lw: 0, wob: 0.8 });
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI + t * 0.4; ell(x + Math.cos(a) * w * 0.55, cy + Math.sin(a) * ry * 0.5 + 8, 34, 10, LAVA.crust, { lw: 2, stroke: "#ff8a2a" }); }
  line(ellPts(x, cy - ry * 0.55, w * 0.62, 12, 0, 18).slice(9, 18), { lw: 5, stroke: "#fff6c8", alpha: 0.8 });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.45; ell(x, -sink, w, 40, "#ffb02a", { lw: 0 }); ctx.restore(); }
// Kraterwände: Basalt, von unten glühend angeleuchtet, Lavaadern + Lavafall
function craterWalls(t) { for (const d of [-1, 1]) { const P = [[d * 4000, -2600], [d * 900, -2600], [d * 820, -1900], [d * 960, -1500], [d * 800, -1050], [d * 900, -600], [d * 740, -240], [d * 860, 40], [d * 4000, 40]];
    shape(P, lin(0, 40, 0, -2400, [[0, "#d8561a"], [0.1, "#6a2618"], [0.35, "#2e1816"], [1, "#120c10"]]), { lw: 8, stroke: "#0e0808" });
    for (let k = 0; k < 7; k++) { const y = -2300 + k * 330; line([[d * (870 + hash(k, d + 3) * 60), y], [d * (1300 + k * 40), y + 60], [d * 2200, y + 20]], { lw: 5, stroke: "#0e0808" }); }
    glowLine([[d * 900, -1480], [d * 1000, -1250], [d * 960, -1020], [d * 1080, -760]], 9, t, { speed: 40 }); }
  // Lavafall an der linken Wand
  const fx = -870; shape([[fx - 40, -1100], [fx + 30, -1100], [fx + 70, -620], [fx + 60, -250], [fx + 90, 0], [fx - 90, 0], [fx - 50, -250], [fx - 70, -620]], lin(0, -1100, 0, 0, [[0, "#ff6a10"], [0.5, "#ffb02a"], [1, "#fff0b0"]]), { lw: 4, stroke: "#ffcf3a" });
  ctx.save(); ctx.setLineDash([60, 90]); ctx.lineDashOffset = -t * 260; line([[fx - 10, -1080], [fx + 30, -620], [fx + 20, -250], [fx + 20, 0]], { lw: 14, stroke: "#fff6c8", wob: 0 }); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35; ell(fx, -10, 260, 70, "#ffb02a", { lw: 0 }); ctx.restore(); }
function craterScene(t, o = {}) { volcSky(t, o.dark || 0); craterWalls(t); lavaBack(t); }
// Glutfunken (Bildschirmraum, über allem)
function embers(t, n = 34, a = 1) { screen(); ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < n; k++) { const sp = 0.08 + hash(k, 2) * 0.12, u = (t * sp + hash(k, 3)) % 1, x = hash(k, 1) * W + Math.sin(t * 1.3 + k) * 40, y = H * 1.05 - u * H * 1.15, r = 3 + hash(k, 4) * 6;
    ctx.globalAlpha = a * (1 - u) * (0.6 + 0.4 * Math.sin(t * 9 + k)); ell(x, y, r * 2.4, r * 2.4, "#ff6a10", { lw: 0, wob: 0 }); ell(x, y, r, r, "#ffe08a", { lw: 0, wob: 0 }); } ctx.restore(); }
// Kraterrand: Fels links, gegenüber die Kraterwand, unten der Lavasee
function rimScene(t) { volcSky(t);
  shape([[150, -80], [700, -170], [1500, -120], [3000, -180], [3000, 700], [150, 700]], lin(0, 600, 0, -180, [[0, "#c8481a"], [0.35, "#4a1c16"], [1, "#1a1214"]]), { lw: 8, stroke: "#0e0808" });
  ctx.save(); ctx.beginPath(); ctx.rect(150, 0, 4000, 3000); ctx.clip(); ctx.translate(0, 600); lavaBack(t, 4000); ctx.restore();
  glowLine([[900, -140], [960, 120], [900, 380], [980, 600]], 8, t, { speed: 40 });
  shape([[-4000, 0], [80, 0], [160, 40], [230, 500], [190, 1400], [-4000, 1400]], lin(300, 0, -400, 0, [[0, "#7a2c18"], [0.3, "#3a2422"], [1, "#24181a"]]), { lw: 8, stroke: "#0e0808" });
  line([[-600, 2], [80, 2], [160, 42], [230, 500]], { lw: 7, stroke: "#ff8a2a", alpha: 0.7 }); }
// Vulkan von außen (Bildschirmraum), z = Zoom auf den Krater, calm = ohne Lava
function volcanoExt(t, o = {}) { screen(); const z = o.z || 1; ctx.fillStyle = lin(0, 0, 0, H, [[0, "#0a0610"], [0.55, "#3a1020"], [0.8, "#8a2a18"], [1, "#2a1010"]]); ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 30; k++) ell(hash(k, 1) * W, hash(k, 2) * 600, 2.5, 2.5, "#fff", { lw: 0, alpha: 0.5 + 0.5 * Math.sin(t * 2 + k) });
  ctx.save(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760); const cx = 540, cy = 760;
  shape([[-200, 1500], [-40, 1180], [160, 1260], [300, 1500]], "#1a0e14", { lw: 0 }); shape([[760, 1500], [980, 1150], [1200, 1300], [1300, 1500]], "#1a0e14", { lw: 0 });
  if (!o.calm) for (let k = 0; k < 7; k++) { const u = (t * 0.12 + k / 7) % 1, x = cx + Math.sin(k * 2.3) * 80 * u + (k - 3) * 30 * u, y = cy - 60 - u * 900, r = 90 + u * 330;
    ell(x, y, r, r * 0.75, "#2a1a1e", { lw: 0, alpha: 0.95 * (1 - u * 0.5) }); ell(x, y + r * 0.45, r * 0.75, r * 0.2, "#e8501a", { lw: 0, alpha: 0.35 * (1 - u) }); }
  else for (let k = 0; k < 4; k++) { const u = (t * 0.15 + k / 4) % 1; ell(cx + u * 120, cy - 40 - u * 500, 60 + u * 160, 40 + u * 100, "#6a6064", { lw: 0, alpha: 0.6 * (1 - u) }); }
  shape([[-120, 1600], [150, 1300], [380, 960], [470, cy], [610, cy], [700, 960], [930, 1300], [1200, 1600]], lin(0, cy, 0, 1600, [[0, o.calm ? "#4a3a3a" : "#5a2418"], [0.25, "#2e1a1a"], [1, "#160e12"]]), { lw: 8, stroke: "#0a0608" });
  if (!o.calm) { ell(cx, cy, 72, 18, "#ffd24a", { lw: 4, stroke: "#ff6a10" }); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = rad(cx, cy, 0, 260, [[0, "rgba(255,190,60,0.9)"], [1, "rgba(255,80,10,0)"]]); ctx.fillRect(cx - 260, cy - 260, 520, 520); ctx.restore();
    glowLine([[cx - 40, cy + 10], [cx - 90, cy + 220], [cx - 70, cy + 420], [cx - 200, cy + 640], [cx - 260, cy + 840]], 16, t);
    glowLine([[cx + 30, cy + 10], [cx + 110, cy + 260], [cx + 240, cy + 480], [cx + 300, cy + 760]], 13, t);
    for (let k = 0; k < 6; k++) { const u = (t * 0.7 + k / 6) % 1, d = (k % 2 ? 1 : -1) * (150 + k * 40); ell(cx + d * u, cy - 520 * u + 640 * u * u, 13, 13, "#ffcf3a", { lw: 3, stroke: "#ff6a10" }); } }
  if (o.kid) { ctx.save(); ctx.translate(cx + 60, cy - 6); ctx.scale(0.07, 0.07); kid(t, 0, 0, 1, { turn: 0.4 }); ctx.restore(); }
  ctx.restore(); ctx.fillStyle = lin(0, 1500, 0, H, [[0, "rgba(10,6,8,0)"], [1, "#0a0608"]]); ctx.fillRect(0, 1500, W, H - 1500); }
// Querschnitt: Magmakammer → Schlot → Krater (Bildschirmraum)
function magmaCut(t, hi = 0) { screen(); ctx.fillStyle = lin(0, 0, 0, 700, [[0, "#0a0610"], [1, "#5a1a1a"]]); ctx.fillRect(0, 0, W, 700);
  const cone = [[-100, 1100], [330, 640], [470, 470], [610, 470], [750, 640], [1180, 1100]];
  ctx.fillStyle = "#2a1a18"; ctx.fillRect(0, 1060, W, H); shape([...cone, [1180, 1120], [-100, 1120]], "#3a2422", { lw: 8, stroke: "#0a0608" });
  for (let k = 0; k < 8; k++) { const y = 1150 + k * 105; line([[0, y + Math.sin(k) * 10], [W, y - Math.sin(k) * 14]], { lw: 5, stroke: k % 2 ? "#1a1012" : "#4a3028" }); }
  shape([[510, 480], [570, 480], [585, 900], [560, 1300], [600, 1480], [480, 1480], [520, 1300], [495, 900]], lin(0, 480, 0, 1500, [[0, "#ffe08a"], [0.5, "#ff7a1a"], [1, "#ff4a10"]]), { lw: 5, stroke: "#ffcf3a" });
  const ch = 1 + 0.03 * Math.sin(t * 2); ell(540, 1600, 330 * ch, 170 * ch, rad(540, 1600, 20, 360, [[0, "#fff0b0"], [0.35, "#ff9a20"], [1, "#b82008"]]), { lw: 7, stroke: "#ffcf3a" });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35 + 0.25 * hi; ctx.fillStyle = rad(540, 1600, 0, 520, [[0, "rgba(255,160,40,0.9)"], [1, "rgba(255,80,10,0)"]]); ctx.fillRect(0, 1080, W, 840); ctx.restore();
  for (let k = 0; k < 8; k++) { const u = (t * 0.35 + k / 8) % 1; ell(540 + Math.sin(k * 3 + t) * 14, 1480 - u * 1000, 9, 9, "#fff6c8", { lw: 0, alpha: 1 - u }); }
  ell(540, 478, 76, 14, "#ffd24a", { lw: 4, stroke: "#ff6a10" }); }
// Luftaufnahme in den Krater (Bildschirmraum)
function aerialCrater(t, o = {}) { screen(); const cx = 540, cy = o.cy || 1050, R = 470; ctx.fillStyle = rad(cx, cy, R, 1300, [[0, "#3a2420"], [1, "#120a0c"]]); ctx.fillRect(0, 0, W, H);
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; ell(cx + Math.cos(a) * (R + 60), cy + Math.sin(a) * (R + 60), 50 + hash(k, 3) * 40, 34, "#2a1a1a", { lw: 5, stroke: "#0a0608" }); }
  ell(cx, cy, R, R, rad(cx, cy, R * 0.7, R, [[0, "#6a2418"], [1, "#24161a"]]), { lw: 8, stroke: "#0a0608" });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = rad(cx, cy, 0, R * 0.8, [[0, "#ffe08a"], [0.5, "#ff8a1a"], [1, "#d8400e"]]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.translate(cx, cy); ctx.rotate(t * 0.03); for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const h = hash(i + 9, j + 9, 2); if (h < 0.12) continue; const x = i * 90 + (j % 2) * 45 + (h - 0.5) * 30, y = j * 80;
    shape([[x - 44, y - 34], [x + 12, y - 42], [x + 46, y - 8], [x + 38, y + 36], [x - 14, y + 40], [x - 46, y + 8]], h > 0.85 ? "#5a1e10" : LAVA.crust, { lw: 3, stroke: "#ff8a2a", wob: 0.8 }); } ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.4; ctx.fillStyle = rad(cx, cy, 0, R, [[0, "rgba(255,170,50,0.8)"], [1, "rgba(255,80,10,0)"]]); ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore(); }
// Kind von oben (für Luftaufnahme)
function topKidV(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.aura) ell(0, 20, 120, 160, "rgba(127,232,255,0.35)", { lw: 6, stroke: "#bff6ff" });
  rrect(-55, -30, 110, 150, 30, "#3f86d8", { lw: 6 }); for (const d of [-1, 1]) { line([[d * 50, -10], [d * 110, o.arms ? -70 : 30]], { lw: 22, stroke: "#3f86d8" }); line([[d * 30, 110], [d * 50, 190]], { lw: 24, stroke: "#3a4a6a" }); }
  ell(0, -60, 50, 50, CAST.ich.skin, { lw: 6 }); ell(0, -72, 46, 36, CAST.ich.hair, { lw: 5 }); ctx.restore(); }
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
