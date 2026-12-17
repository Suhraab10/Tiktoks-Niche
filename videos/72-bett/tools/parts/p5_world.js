// ===== Video 68: Zu viel Wasser – Helfer =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); if ([...str].length > 3) size = Math.min(size, 80); ctx.font = `900 ${size}px ${font}`; { const w = ctx.measureText(str).width * 1.15; if (w > 880) size *= 880 / w; } ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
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

// ===== Schlafzimmer bei Nacht (Seitenansicht, Weltkoordinaten) =====
function room(t, o = {}) { const day = o.day || 0, wall = mixc(o.hotel ? "#2a4a5a" : "#1e2a52", o.hotel ? "#e8d8b8" : "#c8d8f0", day);
  ctx.fillStyle = wall; ctx.fillRect(-3000, -3000, 6000, 3200); ground(mixc("#3a2e3a", "#b8987a", day), 0);
  rrect(-760, -1400, 420, 480, 16, mixc("#0e1638", "#a8d8f8", day), { lw: 8, stroke: "#f4efe4" }); line([[-550, -1400], [-550, -920]], { lw: 8, stroke: "#f4efe4" });
  if (day < 0.5) { ell(-650, -1290, 44, 44, "#fff6c8", { lw: 0 }); for (let k = 0; k < 4; k++) ell(-720 + k * 70, -1050 - hash(k, 2) * 200, 5, 5, "#ffffff", { lw: 0 }); }
  if (o.hotel) { emoji("🌴", -450, -1000, 170); emoji("🧳", 660, -110, 200); } else { rect(250, -1350, 260, 330, "#3a6a8a", { lw: 5 }); text("⚽", 380, -1185, 150, {}); } }
// Bett von der Seite; mattress top bei y = -300
function bedSide(x = 0, o = {}) { rect(x - 560, -620, 60, 620, "#8a5a3a", { lw: 6 }); rect(x + 500, -420, 60, 420, "#8a5a3a", { lw: 6 }); rect(x - 520, -300, 1050, 120, "#f4f0e8", { lw: 6 }); rect(x - 520, -180, 1050, 70, "#8a5a3a", { lw: 6 });
  if (o.rail) { rect(x - 500, -560, 1000, 22, "#e8c88a", { lw: 5 }); for (let k = 0; k <= 10; k++) rect(x - 500 + k * 98, -560, 16, 260, "#e8c88a", { lw: 4 }); } }
// liegende Figur: Kopf links; turn = Seitenlage
function sleeper(t, x, y, o = {}) { ctx.save(); ctx.translate(x + 263 * (o.s || 1), y); ctx.rotate(-Math.PI / 2 + (o.rot || 0)); const c = pose({ x: 0, y: 0, s: o.s || 1, turn: 0, blinkSeed: 3, look: [0, 0], open: o.awake ? 1 : 0.08, smile: o.smile ?? 0.3, mo: o.mo || 0, brow: o.brow || 0, browUp: o.browUp || 0, sweat: o.sweat || 0 });
  c.armL = o.armL || { a: -0.15, b: -0.1, h: "open" }; c.armR = o.armR || { a: 0.15, b: 0.1, h: "open" }; if (o.legs) o.legs(c); c.extra = o.extra || null; drawChar(c, o.cast || CAST.ich); ctx.restore();
  if (o.blanket !== false) { ctx.save(); ctx.translate(x, y); shape([[-150 * (o.s || 1), -80], [300 * (o.s || 1), -70], [310 * (o.s || 1), 40], [-160 * (o.s || 1), 40]], o.blanketCol || "#5a7ad8", { lw: 6 }); ctx.restore(); } }
function zzz(x, y, t, a = 1) { for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; text("Z", x + u * 80, y - u * 160, 40 + u * 40, { font: "Nunito", weight: "900", fill: `rgba(255,255,255,${a * (1 - u)})` }); } }
// Bett von oben (Bildschirmraum)
function bedTop(cx, cy, t, o = {}) { const w = o.w || 480, h = 850; rrect(cx - w / 2 - 30, cy - h / 2 - 60, w + 60, h + 90, 26, "#8a5a3a", { lw: 7 }); rrect(cx - w / 2, cy - h / 2, w, h, 20, "#f4f0e8", { lw: 6 });
  rrect(cx - w / 2 + 40, cy - h / 2 + 20, w - 80, 130, 40, "#ffffff", { lw: 5 });
  const m = o.map || 0; if (m > 0) { ctx.save(); ctx.globalAlpha = m * (o.blur ? 0.35 + 0.2 * Math.sin(t * 3) : 0.85);
    for (const d of [-1, 1]) { const g = ctx.createLinearGradient(cx + d * w / 2, 0, cx + d * (w / 2 - 110), 0); g.addColorStop(0, o.alarm ? "rgba(255,40,40,0.95)" : "rgba(255,90,90,0.8)"); g.addColorStop(1, "rgba(255,90,90,0)"); ctx.fillStyle = g; ctx.fillRect(Math.min(cx + d * w / 2, cx + d * (w / 2 - 110)), cy - h / 2, 110, h); }
    ctx.strokeStyle = "#3ac8ff"; ctx.lineWidth = 3; ctx.setLineDash([14, 12]); for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + k * w / 6, cy - h / 2); ctx.lineTo(cx - w / 2 + k * w / 6, cy + h / 2); ctx.stroke(); }
    for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - h / 2 + k * h / 9); ctx.lineTo(cx + w / 2, cy - h / 2 + k * h / 9); ctx.stroke(); } ctx.setLineDash([]); ctx.restore(); } }
function topKid(x, y, ang, t, o = {}) { const s = (o.s || 1) * 0.82; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); rrect(-140, -150, 280, 560, 60, o.col || "#5a7ad8", { lw: 7 });
  line([[-140, -60], [140, -60]], { lw: 6, stroke: "#3a5ab8" }); ell(0, -240, 80, 88, CAST.ich.skin, { lw: 7 }); shape([[-82, -250], [-70, -320], [0, -340], [70, -320], [82, -250], [40, -285], [-40, -285]], CAST.ich.hair, { lw: 6 });
  line([[-34, -225], [-14, -225]], { lw: 5 }); line([[14, -225], [34, -225]], { lw: 5 }); ctx.restore(); }
function hud(t) { if (t < T.s1 + 0.2 || t > T.s13) return; if (t >= T.s6 && t < T.s7) return;
  const u = clamp((t - T.s1) / (T.s13 - T.s1)), m = Math.round(22 * 60 + u * 8 * 60), hh = Math.floor(m / 60) % 24, mm = m % 60;
  hudBox("🌙 NACHT", String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + "   🔄 " + Math.round(u * 36) + "×", "#bfd8ff"); }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
