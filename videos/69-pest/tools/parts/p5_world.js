// ===== Video 69: Pest 1348 – Helfer =====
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
// Kind; o.drink 0..1 = Flasche am Mund, o.dizzy = Schwindel
function kid(t, x, y, s, o = {}) { const c = pose({ x, y, s, turn: o.turn ?? 0.25, blinkSeed: 3, look: o.look || [0.2, 0], smile: o.smile ?? 0.4, brow: o.brow || 0, browUp: o.browUp || 0, open: o.open ?? 1, mo: o.mo || 0, teeth: o.teeth || 0, sweat: o.sweat || 0, blush: o.blush || 0 });
  idle(c, t, 3); if (o.drink) { const d = o.drink; c.armR = { a: lerp(0.3, 2.3, d), b: lerp(0.2, 1.9, d), h: "fist" }; c.tilt -= 0.25 * d; c.look = [0.3, -0.6 * d]; c.mo = 0.5; }
  if (o.dizzy) { c.tilt += Math.sin(t * 5) * 0.12 * o.dizzy; c.lean += Math.sin(t * 3.3) * 0.08 * o.dizzy; }
  if (o.pose) o.pose(c);
  c.extra = (R, AL, AR, hx, hy) => { if (o.bump) ell(AR.j[0] - 6, AR.j[1] + 50, 30 * o.bump, 24 * o.bump, "#d86a50", { lw: 5 }); if (o.hat) { rect(hx - 70, hy - 150, 140, 110, "#1a1416", { lw: 5 }); rect(hx - 120, hy - 50, 240, 24, "#1a1416", { lw: 5 }); }
    if (o.beak) { ell(hx, hy - 10, 105, 110, "#2a2226", { lw: 6 }); for (const d of [-1, 1]) { ell(hx + d * 40, hy - 30, 30, 30, "#c8d8e0", { lw: 6 }); } shape([[hx - 40, hy + 20], [hx + 40, hy + 20], [hx + 10 * (c.turn < 0 ? -1 : 1) + (c.turn < 0 ? -230 : 230), hy + 170], [hx, hy + 70]], "#d8c8a8", { lw: 6 }); }
    if (o.dizzy) for (let k = 0; k < 3; k++) { const a = t * 4 + k * 2.1; emoji("💫", hx + Math.cos(a) * 150, hy - 150 + Math.sin(a) * 40, 60, o.dizzy); }
    if (o.green) { ctx.save(); ctx.globalAlpha = 0.35 * o.green; ell(hx, hy + 10, 95, 105, "#7ac85a", { lw: 0 }); ctx.restore(); }
    if (o.lamp) { const on = Math.sin(t * 14) > 0; ell(hx, hy - 175, 34, 34, on ? "#ff4a3a" : "#7a2a2a", { lw: 5 }); if (on) { ctx.save(); ctx.globalAlpha = 0.35; ell(hx, hy - 175, 70, 70, "#ff4a3a", { lw: 0 }); ctx.restore(); } }
    if (o.pulse) { const p = 0.5 + 0.5 * Math.sin(t * 12); ctx.save(); ctx.globalAlpha = o.pulse * p; for (const d of [-1, 1]) line([[hx + d * 110, hy - 120], [hx + d * 160, hy - 160]], { lw: 10, stroke: "#ff3a3a" }); ctx.restore(); } };
  drawChar(c, o.sp || CAST.ich); return c; }
const thumbs = (c) => { c.armR = { a: 1.2, b: 1.7, h: "thumb" }; };
CAST.ich = { ...CAST.max, top: "#8a6a44", topStyle: "sweater", pattern: null, pants: "#5a4a3a", shoes: "#3a2a1a" };
CAST.heute = { ...CAST.max, top: "#3f86d8", topStyle: "hoodie", pattern: null, pants: "#3a4a6a" };
CAST.mutter = { ...CAST.emma, top: "#7a5a8a", topStyle: "coat", pants: "#5a4a5e" };
CAST.medicus = { ...CAST.lehrer, top: "#3a2a4a", topStyle: "coat", pants: "#2a2230" };
CAST.haendler = { ...CAST.guenther, top: "#a04a3a", topStyle: "coat" };
CAST.aerztin = { ...CAST.lisa, top: "#f4f6f8", topStyle: "jacket" };

// ===== Mittelalter-Stadt (Welt: Boden y=0) =====
function house(x, w, h, k) { const wall = ["#efe2c4", "#e8d4b0", "#f2e6cc", "#e4ceb0"][k % 4], beam = "#5a3a26";
  rect(x, -h, w, h, wall, { lw: 6 }); for (let y = -h + 140; y < -60; y += 170) line([[x, y], [x + w, y]], { lw: 12, stroke: beam });
  for (let i = 0; i <= 2; i++) line([[x + i * w / 2, -h], [x + i * w / 2, 0]], { lw: 12, stroke: beam }); line([[x, -h + 140], [x + w / 2, -h + 310]], { lw: 10, stroke: beam }); line([[x + w, -h + 140], [x + w / 2, -h + 310]], { lw: 10, stroke: beam });
  shape([[x - 40, -h], [x + w / 2, -h - 260], [x + w + 40, -h]], ["#a04a32", "#8a4a3a", "#b05a3a"][k % 3], { lw: 7 });
  rect(x + w * 0.62, -h + 380, 90, 110, "#6a8a9a", { lw: 6 }); rrect(x + w * 0.18, -230, 120, 230, 50, "#6a4428", { lw: 6 }); }
function town(t, o = {}) { sky("#c8dce8", "#f0e8d0", -3200, -600); for (let k = 0; k < 4; k++) cloud(-900 + k * 650 + (t * 20 % 600), -1900 + (k % 2) * 160, 0.6);
  house(-1500, 560, 1150, 0); house(-900, 520, 1300, 1); house(-340, 560, 1200, 2); house(260, 520, 1380, 3); house(820, 560, 1180, 0);
  ground("#a89a84", 0); for (let i = 0; i < 40; i++) ell(-1500 + (i % 20) * 160 + (i > 19 ? 80 : 0), 60 + (i > 19 ? 90 : 0), 60, 26, "#968870", { lw: 3 });
  if (o.stink) for (let k = 0; k < 5; k++) { const x = -600 + k * 300, y = -120 - ((t * 120 + k * 90) % 300); ctx.save(); ctx.globalAlpha = 0.7; line([[x, y], [x + 20, y - 40], [x - 10, y - 80], [x + 15, y - 120]], { lw: 8, stroke: "#8aa04a" }); ctx.restore(); } }
function rat(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.abs(Math.sin(t * 14)) * -8 * (o.run ? 1 : 0)); ctx.scale(s * (o.flip ? -1 : 1), s);
  line([[-90, -20], [-150, -30 + Math.sin(t * 8) * 20], [-200, -10]], { lw: 8, stroke: "#c89a8a" }); ell(0, -40, 95, 55, o.sick ? "#8a8a80" : "#8a7e76", { lw: 6 });
  ell(85, -60, 50, 40, o.sick ? "#8a8a80" : "#8a7e76", { lw: 6 }); ell(70, -100, 22, 26, "#e0a8a0", { lw: 5 }); ell(125, -55, 10, 10, "#e08a8a", { lw: 0 });
  ell(95, -70, 8, 10, "#1a0f10", { lw: 0 }); if (o.sick) { rect(120, -40, 60, 10, "#ffffff", { lw: 3 }); ctx.save(); ctx.globalAlpha = 0.5; ell(85, -60, 50, 40, "#9ac85a", { lw: 0 }); ctx.restore(); }
  for (const d of [-40, 40]) line([[d, -5], [d + 10, 10]], { lw: 7 }); ctx.restore(); }
function flea(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  for (let k = 0; k < 3; k++) line([[-20 + k * 25, 30], [-40 + k * 25, 80], [-30 + k * 25, 100]], { lw: 6 }); ell(0, 0, 70, 50, "#7a4a2a", { lw: 6 }); ell(60, -20, 34, 30, "#7a4a2a", { lw: 6 });
  ell(68, -28, 12, 14, "#fff", { lw: 3 }); ell(72, -26, 6, 8, "#1a0f10", { lw: 0 }); line([[85, -5], [120, 20]], { lw: 6 }); if (o.grin) line([[50, 0], [65, 8], [80, 0]], { lw: 4 }); ctx.restore(); }
function bact(x, y, r, t, o = {}) { ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 10); ctx.rotate(Math.sin(t * 2 + x) * 0.2);
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; line([[Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.6], [Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.85]], { lw: 6, stroke: "#3a6a2a" }); }
  ell(0, 0, r, r * 0.68, o.dead ? "#a8a890" : "#7ac85a", { lw: 6 }); for (const d of [-1, 1]) { ell(d * r * 0.3, -r * 0.1, r * 0.13, r * 0.15, "#fff", { lw: 3 }); ell(d * r * 0.3, -r * 0.08, r * 0.06, r * 0.08, "#1a0f10", { lw: 0 }); line([[d * r * 0.5, -r * 0.35], [d * r * 0.12, -r * 0.22]], { lw: 5 }); }
  if (o.dead) text("✖ ✖", 0, -r * 0.1, r * 0.3, { font: "Nunito", weight: "900", fill: "#1a0f10" }); else line([[-r * 0.25, r * 0.25], [0, r * 0.35], [r * 0.25, r * 0.25]], { lw: 5 }); ctx.restore(); }
function capsule(x, y, s, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0); rrect(-70, -150, 140, 150, 70, "#e3262b", { lw: 6 }); rrect(-70, -10, 140, 150, 70, "#ffffff", { lw: 6 });
  for (const d of [-1, 1]) { ell(d * 25, -60, 14, 18, "#fff", { lw: 3 }); ell(d * 25, -56, 7, 9, "#1a0f10", { lw: 0 }); line([[d * 45, -90], [d * 10, -78]], { lw: 5 }); } line([[-20, -25], [0, -15], [20, -25]], { lw: 5 });
  for (const d of [-1, 1]) line([[d * 70, -20], [d * 120, -60 - (o.punch && d > 0 ? 40 : 0)]], { lw: 9 }); ctx.restore(); }
// Innenraum mit Bett (Welt)
function room(t, o = {}) { ctx.fillStyle = "#d8c4a0"; ctx.fillRect(-3000, -3000, 6000, 3200); for (let x = -1500; x < 1500; x += 220) line([[x, -2400], [x, 0]], { lw: 6, stroke: "#b8a07a" });
  windowBox(400, -1500, 360, 420, o.night ? "#2a3048" : "#c8dce8", "#7a5a3a"); ground("#9a7a54", 0);
  rect(-760, -1050, 70, 220, "#f2e8d4", { lw: 4 }); if (!o.noCandle) { const f = 1 + 0.15 * Math.sin(t * 17); ell(-725, -1080, 18 * f, 34 * f, "#ffb84a", { lw: 0 }); ctx.save(); ctx.globalAlpha = 0.25; ell(-725, -1080, 160, 160, "#ffd27a", { lw: 0 }); ctx.restore(); } rect(-800, -830, 150, 20, "#6a4428", { lw: 4 }); }
function bed(x, y) { rect(x - 520, y - 300, 1040, 120, "#7a5030", { lw: 7 }); rect(x - 560, y - 520, 60, 520, "#6a4428", { lw: 6 }); rect(x + 500, y - 400, 60, 400, "#6a4428", { lw: 6 }); ell(x - 330, y - 340, 140, 60, "#f2ecdc", { lw: 6 }); }
function blanket(x, y, t, shiver = 0) { const d = shiver * Math.sin(t * 40) * 6; rrect(x - 140 + d, y - 400, 660, 160, 60, "#8aa0c0", { lw: 7 }); for (let k = 0; k < 3; k++) line([[x - 40 + k * 200 + d, y - 410], [x - 300 + k * 200 + d, y - 260]], { lw: 4, stroke: "#6a80a0" }); }
// Kind liegt im Bett (Kopf links)
function sickKid(t, x, y, o = {}) { ctx.save(); ctx.translate(x + 280, y - 330); ctx.rotate(-Math.PI / 2); kid(t, 0, 0, 0.9, { turn: 0, look: [0.6, 0], ...o }); ctx.restore(); }
function thermo(x, y, s, v) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(-30, -300, 60, 300, 30, "#ffffff", { lw: 6 }); ell(0, 10, 50, 50, "#e3262b", { lw: 6 }); rect(-14, -260 * v, 28, 260 * v, "#e3262b", { lw: 0 }); ctx.restore(); }
function people(t, n, cols, gone, x0, y0, gap) { for (let k = 0; k < n; k++) { const x = x0 + (k % cols) * gap, y = y0 + Math.floor(k / cols) * gap * 1.3, g = gone(k); ctx.save(); ctx.globalAlpha = 1 - 0.8 * g;
  ell(x, y - 60, 26, 26, g > 0.5 ? "#9a948a" : "#f0c8a0", { lw: 5 }); rrect(x - 30, y - 34, 60, 80, 20, g > 0.5 ? "#9a948a" : ["#8a6a44", "#7a5a8a", "#a04a3a", "#5a7a4a"][k % 4], { lw: 5 }); ctx.restore(); } }

function hud(t) { if (t < T.s3 || t >= T.s16) return;
  const d = t < T.s5 ? 1 : t < T.s7 ? 3 : t < T.s12 ? 4 : t < T.s15 ? 6 : 9; if (t >= T.s6 && t < T.s7) return; hudBox("JAHR 1348", "TAG " + d, d >= 6 ? "#ff6a5a" : "#ffd24a"); }
