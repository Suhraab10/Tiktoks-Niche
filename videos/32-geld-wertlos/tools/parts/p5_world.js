// ===== Video 32: Geld plötzlich nichts wert – Welten, Requisiten, HUD (2D, Ich-Perspektive) =====
function comic(str, x, y, size, rot, a, col = "#f2c94a", font = "Nunito") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; text(str, x, y, size, { font, weight: "900", fill: col, stroke: "#1a0f10", sw: size * 0.2, rot }); ctx.restore(); }
const pop = (t, t0, d = 0.18) => back(clamp((t - t0) / d));
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const view = (x, y, z, shake = 0) => { setCam(x, y, z, 0, shake); applyCam(); };
const SK = "#f0c8a6", SLEEVE = "#5b6f8f", ARM = { sleeve: SLEEVE, skin: SK };
const ARM23 = { sleeve: "#6a5a4a", skin: SK };
CAST.kass = { skin: "#f4d0b4", hair: "#8a4a2a", style: "bun", top: "#c84b5a", topStyle: "tee", pants: "#3a3a3a", shoes: "#2a2a2a", bw: 1.0, lash: true, lips: true, hw: 68 };
CAST.opa = { skin: "#efc6a6", hair: "#d9d6d0", style: "short", top: "#6a7a4a", topStyle: "sweater", pants: "#4a4a52", shoes: "#3a2a2a", bw: 1.15, glasses: true, stache: true, hw: 72 };
CAST.b23 = { skin: "#eec4a2", hair: "#4a3a2a", style: "chef", top: "#f2efe8", topStyle: "tee", pants: "#4a4a4a", shoes: "#2a2a2a", bw: 1.2, stache: true, hw: 74 };
const OLD = Array.from({ length: 8 }, (_, i) => ({ ...EXTRA[i], top: ["#5a4a3a", "#3a3a42", "#6a5a4a", "#4a4a3a", "#7a6a5a", "#3a3430", "#5a5048", "#6a6258"][i], topStyle: "coat", style: i % 3 === 2 ? "bun" : "cap", cap: ["#3a3430", "#4a4038", "#2a2a2a"][i % 3], pants: "#3a3430" }));

// ---------- Requisiten ----------
function note(x, y, s, rot, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rect(-60, -30, 120, 60, col, { lw: 3 }); ell(0, 0, 18, 18, shade(col, 0.8), { lw: 2 }); line([[-48, -18], [-30, -18]], { lw: 2 }); line([[30, 18], [48, 18]], { lw: 2 }); ctx.restore(); }
function bundle(x, y, s, rot = 0, col = "#9ab89a") { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rect(-62, -40, 124, 52, shade(col, 0.85), { lw: 3.5 }); rect(-62, -52, 124, 22, col, { lw: 3.5 }); for (let k = 0; k < 4; k++) line([[-58, -30 + k * 10], [58, -30 + k * 10]], { lw: 1.6, stroke: "#3b1d1660" });
  rect(-12, -54, 24, 68, "#e8dcc0", { lw: 3 }); ctx.restore(); }
function bread(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ell(0, 0, 90, 46, "#c98a46", { lw: 5 }); for (let k = -1; k <= 1; k++) line([[k * 36 - 14, -26], [k * 36 + 14, 22]], { lw: 4, stroke: "#8a5428" }); flatEll(-20, -18, 40, 12, "#ffffff", 0.22); ctx.restore(); }
function eggs(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-110, -10, 220, 60, "#b8a78e", { lw: 4 }); for (let k = 0; k < 5; k++) ell(-88 + k * 44, -14, 20, 26, k % 2 ? "#f4ecdc" : "#e8c8a0", { lw: 3.5 }); ctx.restore(); }
function cigs(x, y, s, rot = 0, open = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (open) for (let k = 0; k < 3; k++) { rect(-26 + k * 18, -112, 14, 40, "#f4f2ee", { lw: 2.5 }); rect(-26 + k * 18, -84, 14, 12, "#d9a35a", { lw: 0 }); }
  rect(-48, -80, 96, 140, "#f4f2ee", { lw: 4.5 }); rect(-48, -80, 96, 42, "#c8323a", { lw: 4.5 }); text("ZIG.", 0, 10, 30, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
function carton(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-150, -60, 300, 110, "#f4f2ee", { lw: 4.5 }); rect(-150, -60, 300, 34, "#c8323a", { lw: 4.5 }); text("10 × ZIG.", 0, 14, 34, { font: "Nunito", weight: "900", fill: "#c8323a" }); ctx.restore(); }
function bike(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const d of [-130, 130]) { ell(d, 0, 80, 80, null, { lw: 7 }); line([[d, 0], [d, 0]], { lw: 4 }); }
  line([[-130, 0], [-30, -110], [90, -110], [130, 0]], { lw: 8, stroke: "#2a6a9a" }); line([[-30, -110], [0, 0], [90, -110]], { lw: 8, stroke: "#2a6a9a" }); line([[-130, 0], [0, 0]], { lw: 7, stroke: "#2a6a9a" });
  line([[90, -110], [100, -160], [140, -165]], { lw: 7 }); rrect(-60, -140, 70, 18, 8, "#3a2a20", { lw: 4 }); ctx.restore(); }
function chicken(x, y, s, t, k) { const b = Math.sin(t * 6 + k * 2), pk = Math.max(0, Math.sin(t * 3 + k)) ** 8; ctx.save(); ctx.translate(x, y); ctx.scale(s * (k % 2 ? -1 : 1), s);
  line([[-10, 0], [-10, 30]], { lw: 4, stroke: "#d9902a" }); line([[12, 0], [12, 30]], { lw: 4, stroke: "#d9902a" });
  ell(0, -10, 50, 38, k % 3 ? "#f4efe4" : "#b8682e", { lw: 4 }); shape([[-40, -20], [-70, -60], [-48, -8]], k % 3 ? "#f4efe4" : "#b8682e", { lw: 4 });
  ctx.save(); ctx.translate(34, -40 + pk * 30 + b * 2); ell(0, 0, 20, 20, k % 3 ? "#f4efe4" : "#b8682e", { lw: 4 }); shape([[-6, -18], [0, -32], [8, -18]], "#d8323a", { lw: 3 }); shape([[16, -2], [32, 4], [16, 8]], "#f0b030", { lw: 3 }); ell(6, -4, 3.5, 3.5, "#1a0f10", { lw: 0 }); ctx.restore(); ctx.restore(); }

// ---------- Handy ----------
function phone(cx, cy, z, scr, t, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(z, z);
  rrect(-260, -520, 520, 1040, 60, "#15151b", { lw: 8 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(-236, -496, 472, 992, 44); ctx.clip(); scr(t); ctx.restore();
  rrect(-60, -484, 120, 26, 13, "#000", { lw: 0 });
  ctx.restore();
}
const scrLock = (vib) => (t) => { const g = ctx.createLinearGradient(0, -500, 0, 500); g.addColorStop(0, "#3a5a8a"); g.addColorStop(1, "#c8786a"); ctx.fillStyle = g; ctx.fillRect(-240, -500, 480, 1000);
  text("07:14", 0, -300, 120, { font: "Nunito", weight: "900", fill: "#ffffff" }); text("Dienstag, 8. Dezember", 0, -210, 30, { font: "Nunito", weight: "900", fill: "#ffffffc0" });
  if (vib > 0) { ctx.save(); ctx.translate(0, -60 + (1 - eout(clamp(vib * 3))) * -80); ctx.globalAlpha = clamp(vib * 4); rrect(-215, -70, 430, 150, 28, "#f4f4f6", { lw: 0 }); rrect(-195, -48, 60, 60, 14, "#2a8a4a", { lw: 0 }); text("€", -165, -18, 40, { font: "Nunito", weight: "900", fill: "#fff" });
    text("MEINE BANK · jetzt", -120, -32, 24, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); text("Neue Überweisung erhalten", -120, 6, 28, { font: "Nunito", weight: "900", fill: "#1a1a20", align: "left" }); text("Tippen zum Ansehen", -120, 42, 24, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); ctx.restore(); } };
const scrBank = (amt, sub, o = {}) => (t) => { ctx.fillStyle = "#f2f4f6"; ctx.fillRect(-240, -500, 480, 1000); ctx.fillStyle = "#1f6a3e"; ctx.fillRect(-240, -500, 480, 300);
  text("MEINE BANK", 0, -400, 34, { font: "Nunito", weight: "900", fill: "#ffffffd0" }); text(o.head || "Kontostand", 0, -330, 30, { font: "Nunito", weight: "900", fill: "#ffffffb0" });
  const s = Math.min(72, 760 / Math.max(6, amt.length)); text(amt, 0, -255, s, { font: "Nunito", weight: "900", fill: o.strike ? "#ffb0a0" : "#ffffff" });
  if (o.strike) line([[-200, -255], [200, -255]], { lw: 8, stroke: "#ff3b30" });
  rrect(-210, -150, 420, 250, 26, "#ffffff", { lw: 0 });
  text("Eingang", -180, -105, 26, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); text("+ 5.000.000.000,00 €", -180, -55, 38, { font: "Nunito", weight: "900", fill: "#1f8a4a", align: "left" });
  text("Verwendungszweck:", -180, 0, 24, { font: "Nunito", weight: "900", fill: "#6a6a72", align: "left" }); text(sub, -180, 40, 32, { font: "Nunito", weight: "900", fill: "#1a1a20", align: "left" });
  for (let k = 0; k < 3; k++) { rrect(-210, 140 + k * 110, 420, 90, 20, "#ffffff", { lw: 0 }); text(["Bäckerei Schmidt", "Supermarkt", "Miete"][k], -180, 185 + k * 110, 26, { font: "Nunito", weight: "900", fill: "#3a3a42", align: "left" }); text(["- 3,49 €", "- 42,10 €", "- 780,00 €"][k], 190, 185 + k * 110, 26, { font: "Nunito", weight: "900", fill: "#c8323a", align: "right" }); } };
function confetti(t, t0, a = 1) { if (t < t0) return; screen(); const u = t - t0; for (let k = 0; k < 70; k++) { const x = hash(k, 1, 31) * 1080 + Math.sin(u * 3 + k) * 40, y = -100 + (hash(k, 2, 31) * 600 + u * (500 + hash(k, 3, 31) * 600)); if (y > 2000) continue;
  ctx.save(); ctx.globalAlpha = a * (1 - ramp(u, 2.5, 3.2)); ctx.translate(x, y); ctx.rotate(u * 6 + k); ctx.fillStyle = ["#ffd21a", "#3ec97a", "#ff5a6a", "#5b8def", "#ffffff"][k % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } }
function rainNotes(t, t0, a = 1, n = 40) { if (t < t0) return; const u = t - t0; for (let k = 0; k < n; k++) { const x = -700 + hash(k, 1, 41) * 1400 + Math.sin(u * 1.6 + k) * 90, y = -2200 + ((hash(k, 2, 41) * 2600 + u * (380 + hash(k, 3, 41) * 260)) % 2900);
  ctx.save(); ctx.globalAlpha = a * clamp(u * 2); note(x, y, 1.1 + hash(k, 4, 41) * 0.6, Math.sin(u * 2.4 + k) * 0.8); ctx.restore(); } }

// ---------- Welten ----------
// Küche: Wand + Fenster + Uhr, Tisch (Ich-Perspektive nach unten)
function bgKitchen(t, o = {}) {
  ctx.fillStyle = "#e9dcc0"; ctx.fillRect(-3000, -3000, 6000, 3100);
  for (let x = -1500; x < 1500; x += 110) for (let y = -760; y < 0; y += 110) rect(x + ((y / 110) % 2 ? 55 : 0), y, 110, 110, "#f4efe4", { lw: 2.5, wob: 1 });
  windowBox(-520, -1650, 640, 760, "#b9d4e2", "#f4efe4"); flat([[-500, -1050], [100, -1050], [100, -900], [-500, -900]], "#7a9a6a", 0.6);
  for (let k = 0; k < 3; k++) rect(-480 + k * 200, -1240 - k * 40, 150, 340 + k * 40, ["#d0a24a", "#c45a4a", "#6a7fb0"][k], { lw: 4, alpha: 0.7 });
  rect(-560, -1680, 720, 60, "#c45a4a", { lw: 5 });
  // Uhr
  const cx = 480, cy = -1300; ell(cx, cy, 150, 150, "#f4f2ee", { lw: 7 }); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line([[cx + Math.sin(a) * 120, cy - Math.cos(a) * 120], [cx + Math.sin(a) * 135, cy - Math.cos(a) * 135]], { lw: 4 }); }
  const hr = (o.hour ?? 7.23), ah = hr / 12 * Math.PI * 2, am = (hr % 1) * Math.PI * 2;
  line([[cx, cy], [cx + Math.sin(ah) * 70, cy - Math.cos(ah) * 70]], { lw: 9 }); line([[cx, cy], [cx + Math.sin(am) * 110, cy - Math.cos(am) * 110]], { lw: 6 });
  // Regal mit Pflanze
  rect(250, -800, 500, 30, "#9a6a4a", { lw: 5 }); rrect(300, -940, 120, 140, 14, "#c86a4a", { lw: 5 }); for (let k = 0; k < 5; k++) ell(360 + (k - 2) * 30, -980 - (k % 2) * 30, 26, 46, "#6a9a5a", { lw: 4, rot: (k - 2) * 0.4 });
  // Tisch
  shape([[-1400, 1600], [-900, 0], [900, 0], [1400, 1600]], "#c8945a", { lw: 7 }); for (let k = 0; k < 6; k++) line([[-700 + k * 280, 0], [-1100 + k * 440, 1600]], { lw: 3, stroke: "#8a5a3040" });
  rect(-1400, -14, 2800, 20, "#a8744a", { lw: 0 });
  // Teller + Brötchen, Tasse
  ell(-260, 560, 300, 120, "#f4f2ee", { lw: 6 }); ell(-260, 550, 220, 80, "#e8e4da", { lw: 3 });
  if (!o.noBread) { ell(-300, 520, 110, 64, "#d9a05a", { lw: 5 }); line([[-370, 500], [-230, 500]], { lw: 4, stroke: "#9a6030" }); ell(-140, 560, 70, 34, "#e8c060", { lw: 4 }); }
  ell(330, 330, 120, 46, "#f4f2ee", { lw: 6 }); rect(210, 200, 240, 140, "#e85a4a", { lw: 6 }); ell(330, 200, 120, 34, "#5a3a22", { lw: 5 }); ell(470, 260, 40, 50, null, { lw: 10 });
  for (let q = 0; q < 4; q++) { const u = ((t * 0.5 + q / 4) % 1); flatEll(300 + q * 20 + Math.sin(t * 2 + q) * 30, 150 - u * 380, 34 + u * 40, 34 + u * 40, "#ffffff", 0.45 * (1 - u)); }
}
// Straße von oben aus dem Fenster gesehen, mit jubelnden Nachbarn
function cheerPose(c, t, k, on) { const j = on ? Math.abs(Math.sin(t * 7 + k)) : 0; c.hop = j * 30; c.armL = { a: on ? -2.7 + Math.sin(t * 7 + k) * 0.2 : -0.12, b: 0.3, h: "fist" }; c.armR = { a: on ? 2.5 : 0.12, b: on ? -0.2 : -0.08, h: "open" }; c.mo = on ? 0.8 : 0; c.smile = on ? 1 : 0.25; c.look = [0, -0.6]; return c; }
function neighbors(t, on, phones) {
  const P = [[-620, 260, 0], [-330, 330, 1], [-40, 250, 2], [260, 340, 3], [560, 270, 4], [840, 330, 5], [-880, 330, 6], [120, 470, 7], [-470, 480, 8], [450, 480, 9]];
  P.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of P) { const ok = on > hash(k, 3, 9) * 0.9; const c = cheerPose(pose({ x, y, s: 0.95, turn: hash(k, 1, 9) > 0.5 ? 0.3 : -0.3, blinkSeed: k }), t, k, ok); idle(c, t, k); drawChar(c, EXTRA[k % EXTRA.length]);
    if (phones > hash(k, 4, 9) * 0.8) { const px = x + 120 * 0.95, py = y - 600 + (ok ? -c.hop : 0); ctx.save(); ctx.translate(px, py - 120); ctx.globalAlpha = clamp((phones - hash(k, 4, 9) * 0.8) * 4); rrect(-150, -46, 300, 92, 22, "#ffffff", { lw: 4 }); text("+5 Mrd. €", 0, 2, 44, { font: "Nunito", weight: "900", fill: "#1f8a4a" }); ctx.restore(); } }
}
function windowFrame(t) { screen(); const f = "#f4efe4";
  rect(-20, -20, 1120, 250, f, { lw: 7 }); rect(-20, 1600, 1120, 360, "#e6dcc8", { lw: 7 }); rect(-20, -20, 120, 1960, f, { lw: 7 }); rect(980, -20, 120, 1960, f, { lw: 7 }); rect(500, 230, 80, 1370, f, { lw: 6 });
  shape([[90, 230], [300, 230], [230, 1000], [140, 1600], [90, 1600]], "#c45a4a", { lw: 6 }); shape([[990, 230], [780, 230], [850, 1000], [940, 1600], [990, 1600]], "#c45a4a", { lw: 6 });
  rrect(700, 1450, 170, 170, 16, "#c86a4a", { lw: 5 }); for (let k = 0; k < 6; k++) ell(785 + (k - 2.5) * 28, 1400 - (k % 2) * 40, 22, 50, "#6a9a5a", { lw: 4, rot: (k - 2.5) * 0.35 }); }
// Bäckerei (heute oder 1923)
function bgBakery(t, o = {}) {
  const old = !!o.old; ctx.fillStyle = old ? "#d8c8a8" : "#f2e2c4"; ctx.fillRect(-3000, -3000, 6000, 3100);
  if (old) for (let y = -2400; y < 0; y += 90) line([[-1500, y], [1500, y]], { lw: 2.5, stroke: "#3b1d1630" });
  // Regale
  for (let r = 0; r < 3; r++) { const y = -1500 + r * 300; rect(-760, y + 200, 1520, 30, "#9a6a4a", { lw: 5 }); const n = o.loaves ?? 8; for (let k = 0; k < 8; k++) if (k < n) bread(-640 + k * 180, y + 160, 0.85, (k % 3 - 1) * 0.06); }
  // Preistafel
  const bx = 0, by = -1880; rect(bx - 380, by - 150, 760, 300, old ? "#2a2420" : "#26302a", { lw: 8 }); rect(bx - 396, by - 166, 792, 332, null, { lw: 10, stroke: "#9a6a4a" });
  text(old ? "1 Brot" : "BROT", bx, by - 80, 58, { fill: "#f4efe4" });
  const pr = o.price || "3,49 €", ps = Math.min(110, 1300 / Math.max(5, pr.length)); text(pr, bx, by + 40, ps, { fill: "#ffe14a", rot: (o.wob || 0) * Math.sin(t * 9) * 0.02 });
  // Theke
  rect(-1200, -420, 2400, 420, old ? "#7a5a3a" : "#c87a4a", { lw: 7 }); rect(-1200, -440, 2400, 40, old ? "#5a4028" : "#f4efe4", { lw: 6 });
  if (!old) { rect(-700, -720, 1400, 280, "#cfe4ea", { lw: 6, alpha: 0.6 }); for (let k = 0; k < 6; k++) ell(-560 + k * 220, -500, 70, 40, ["#e8b05a", "#c98a46", "#f0d080", "#b8682e"][k % 4], { lw: 4 }); }
  else { rect(560, -640, 300, 220, "#4a4038", { lw: 6 }); text("KASSE", 710, -530, 48, { fill: "#d8c8a8" }); }
}
// Fabrik-Lohnkasse 1923
function bgPay(t) { ctx.fillStyle = "#a86a4a"; ctx.fillRect(-3000, -3000, 6000, 3100); for (let y = -2600; y < 0; y += 70) for (let x = -1600; x < 1600; x += 160) rect(x + ((y / 70) % 2 ? 80 : 0), y, 160, 70, "#b8785a", { lw: 2.5, wob: 1 });
  rect(-560, -1500, 1120, 900, "#3a2a20", { lw: 8 }); rect(-500, -1440, 1000, 780, "#d8c8a0", { lw: 5 }); rect(-640, -1700, 1280, 150, "#2a2420", { lw: 6 }); text("LOHNKASSE", 0, -1625, 90, { fill: "#f4e8c8" });
  for (let k = 0; k < 6; k++) bundle(-380 + k * 150, -760, 1.1, 0); for (let k = 0; k < 5; k++) bundle(-300 + k * 150, -830, 1.1, 0);
  rect(-640, -620, 1280, 90, "#5a4028", { lw: 6 }); ground("#7a6a5a", 0); }
// Gasse 1923: Kopfsteinpflaster, alte Häuser
function bgOld(t, o = {}) { sky("#cfc4ae", "#e8dcc4", -2600, -600); const W0 = 470;
  for (let i = -7; i <= 7; i++) { const h = 1350 + (hash(i, 1, 23) * 400) | 0, x = i * W0 - W0 / 2, col = ["#b8a488", "#a89a84", "#c4b090", "#9a8a74"][(i + 20) % 4];
    if (o.ruin && hash(i, 5, 23) < 0.6) { const r = h * (0.45 + hash(i, 6, 23) * 0.3); shape([[x, 0], [x, -r], [x + W0 * 0.3, -r - 120], [x + W0 * 0.45, -r + 60], [x + W0 * 0.7, -r - 200], [x + W0 - 6, -r + 30], [x + W0 - 6, 0]], shade(col, 0.85), { lw: 6 }); for (let k = 0; k < 3; k++) windowBox(x + 60 + k * 120, -r + 150, 70, 110, "#2a2420", shade(col, 0.7)); continue; }
    rect(x, -h, W0 - 6, h, col, { lw: 6 }); shape([[x - 20, -h], [x + W0 / 2, -h - 120], [x + W0 + 14, -h]], "#6a4a3a", { lw: 6 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) windowBox(x + 60 + c * 200, -h + 140 + r * 260, 130, 170, "#7a8a8a", "#e8dcc0");
    rect(x + 40, -340, W0 - 86, 340, shade(col, 0.8), { lw: 5 }); if (o.signs?.[i]) { rect(x + 60, -430, W0 - 126, 76, "#2a2420", { lw: 5 }); text(o.signs[i], x + W0 / 2 - 3, -392, 46, { fill: "#e8dcc0" }); } }
  ground("#8a8070", 0); for (let r = 0; r < 14; r++) for (let k = -30; k < 30; k++) { const y = 30 + r * r * 8, x = k * (60 + r * 12) + (r % 2) * 30; ell(x, y, 24 + r * 5, 10 + r * 2, "#9a9080", { lw: 2.5, wob: 1 }); }
  for (let i = -5; i <= 5; i += 2) { const x = i * 470; rect(x - 10, -640, 20, 640, "#2a2a2a", { lw: 4 }); shape([[x - 50, -640], [x + 50, -640], [x + 30, -720], [x - 30, -720]], "#3a3a3a", { lw: 4 }); flatEll(x, -680, 26, 30, "#f6e0a0", 0.8); }
}
function wheelbarrow(t, shake) { screen(); const b = Math.sin(t * 9) * 8 * shake;
  shape([[160, 1500 + b], [920, 1500 + b], [1010, 1120 + b], [70, 1120 + b]], "#6a5a48", { lw: 8 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - (r % 2); k++) bundle(200 + k * 140 + (r % 2) * 70 + hash(r, k, 3) * 20, 1170 - r * 60 + b, 1.25, (hash(r, k, 4) - 0.5) * 0.3);
  ell(540, 1080 + b, 70, 70, "#3a3a3a", { lw: 7 }); tube([[60, 2100], [250, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); tube([[1020, 2100], [830, 1480 + b]], 50, 40, "#7a5a3a", { lw: 7 }); }
// Kachelofen mit Feuer
function bgStove(t) { ctx.fillStyle = "#c8b490"; ctx.fillRect(-3000, -3000, 6000, 3100); ground("#7a5a3a", 0);
  rect(-520, -1700, 1040, 1700, "#3a5a5a", { lw: 8 }); for (let y = -1640; y < 0; y += 140) for (let x = -500; x < 500; x += 140) rect(x, y, 130, 130, "#4a6a6a", { lw: 3, wob: 1 });
  rect(-260, -760, 520, 420, "#1a1414", { lw: 8 }); const f = 1 + 0.2 * Math.sin(t * 13);
  for (const [col, w, h] of [["#ff5a1f", 220, 300], ["#ffb020", 150, 210], ["#fff2a0", 70, 110]]) shape([[-w, -350], [-w * 0.5, -350 - h * 0.6 * f], [0, -350 - h * f], [w * 0.5, -350 - h * 0.55 * f], [w, -350]], col, { lw: col === "#ff5a1f" ? 4 : 0 });
  for (let k = 0; k < 4; k++) note(-150 + k * 100, -380, 0.9, (k - 1.5) * 0.4, "#8aa88a");
  flatEll(0, -560, 420, 320, "#ffb040", 0.18 + 0.05 * Math.sin(t * 11)); }
// Supermarkt-Kasse
function bgCheckout(t, o = {}) { bgShop({}); rect(-1500, -900, 3000, 900, "#3a3a42", { lw: 0, alpha: 0 });
  rect(-1300, -520, 2600, 520, "#5a6a7a", { lw: 7 }); rect(-1300, -560, 2600, 60, "#2a2a30", { lw: 6 }); for (let k = 0; k < 16; k++) line([[-1300 + ((k * 170 + t * 120) % 2600), -556], [-1300 + ((k * 170 + t * 120) % 2600), -506]], { lw: 3, stroke: "#5a5a60" });
  rect(420, -900, 360, 340, "#d8d8dc", { lw: 6 }); rect(450, -870, 300, 150, "#1a2a1a", { lw: 5 }); text(o.reg || "0,00 €", 600, -795, 54, { font: "Nunito", weight: "900", fill: "#7aff8a" }); }
function kassierin(t, x, y, s, o = {}) { const tk = talk("K", t), c = pose({ x, y, s, look: [0, 0.15], mo: tk, brow: o.brow ?? 0.4, smile: o.smile ?? -0.15, open: 0.85, blinkSeed: 3 }); idle(c, t, 3);
  if (o.shake) c.tilt += Math.sin(t * 9) * 0.12 * o.shake; if (o.point) { c.armR = { a: 1.4, b: 0.2, h: "point" }; } drawChar(c, CAST.kass); }
// Markt mit Tauschständen
function stall(x, y, kind, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rect(-280, -260, 560, 260, "#9a6a4a", { lw: 6 }); rect(-300, -290, 600, 40, "#c8945a", { lw: 6 });
  line([[-280, -290], [-280, -700]], { lw: 8 }); line([[280, -290], [280, -700]], { lw: 8 }); shape([[-330, -700], [330, -700], [300, -620], [-300, -620]], ["#c45a4a", "#5a8a7a", "#d0a24a"][kind % 3], { lw: 6 });
  if (kind === 0) for (let k = 0; k < 2; k++) eggs(-120 + k * 240, -300, 0.9); else if (kind === 1) for (let k = 0; k < 3; k++) bread(-180 + k * 180, -320, 0.8); else { for (let k = 0; k < 4; k++) cigs(-180 + k * 120, -300, 0.7); }
  rrect(-170, -580, 340, 80, 10, "#f4ecdc", { lw: 5 }); text(kind === 2 ? "ZIGARETTEN" : "TAUSCHE", 0, -540, 48, { fill: "#3b1d16" }); ctx.restore(); }
function market(t, o = {}) { bgStreet({ signs: o.signs }); stall(-760, 250, 0); stall(0, 240, 1); stall(760, 250, 2);
  const P = [[-420, 520, 1], [380, 540, 4], [-1050, 560, 9], [1050, 530, 11]]; for (const [x, y, k] of P) { const c = pose({ x, y, s: 1, turn: x > 0 ? -0.4 : 0.4, blinkSeed: k }); walkPose(c, t + k, 0.0, 0); idle(c, t, k); c.armR = { a: 0.9, b: 0.4, h: "fist" }; drawChar(c, EXTRA[k % EXTRA.length]); } }
// Garten mit Hühnern und Rentner
function garden(t, o = {}) { sky("#a8cde0", "#eef0dc", -2600, -400); cloud(-400, -1500, 1.2); cloud(600, -1700, 1);
  rect(-2000, -900, 4000, 900, "#c4a888", { lw: 0 }); for (let i = -3; i <= 3; i++) { const x = i * 620; shape([[x - 260, 0], [x - 260, -700], [x, -940], [x + 260, -700], [x + 260, 0]], ["#e8c8a0", "#d8b8c8", "#c8d8b8", "#e8dcc0"][(i + 9) % 4], { lw: 6 }); windowBox(x - 160, -620, 120, 150); windowBox(x + 40, -620, 120, 150); rect(x - 60, -260, 120, 260, "#7a5a3a", { lw: 5 }); }
  ground("#8ab85a", 0); for (let k = 0; k < 60; k++) line([[hash(k, 1, 5) * 3000 - 1500, 40 + hash(k, 2, 5) * 900], [hash(k, 1, 5) * 3000 - 1490, 10 + hash(k, 2, 5) * 900]], { lw: 3, stroke: "#5a8a3a" });
  // Stall
  rect(500, -520, 520, 520, "#b86a4a", { lw: 6 }); shape([[460, -520], [760, -760], [1060, -520]], "#7a4a3a", { lw: 6 }); rect(680, -260, 160, 260, "#3a2a20", { lw: 5 }); text("EIER", 760, -400, 60, { fill: "#f4efe4" });
  for (let k = 0; k < 7; k++) chicken(-600 + k * 160 + Math.sin(t * 0.8 + k) * 40, 150 + (k % 3) * 110, 1.1, t, k);
  const c = pose({ x: -80, y: 120, s: 1.15, turn: 0, smile: 0.9, mo: 0, look: [0.4, 0.1], blinkSeed: 5 }); idle(c, t, 5); c.armR = { a: 0.9, b: 0.6, h: "open" }; c.armL = { a: -0.5, b: -0.4, h: "fist" }; drawChar(c, CAST.opa);
  rrect(-760, -250, 420, 150, 12, "#f4ecdc", { lw: 6 }); text("EIER – NUR", -550, -200, 46, { fill: "#3b1d16" }); text("GEGEN TAUSCH!", -550, -145, 46, { fill: "#c8323a" }); line([[-550, -100], [-550, 200]], { lw: 10, stroke: "#7a5a3a" }); }
function fence(t) { screen(); for (let k = 0; k < 9; k++) { const x = 20 + k * 132; shape([[x, 1960], [x, 1640], [x + 50, 1580], [x + 100, 1640], [x + 100, 1960]], "#f4efe4", { lw: 6 }); } rect(-20, 1700, 1120, 50, "#e6e0d4", { lw: 6 }); rect(-20, 1850, 1120, 50, "#e6e0d4", { lw: 6 }); }
// Schlange vor dem Zaun (Leute mit Geldbündeln)
function queue(t, a) { for (let k = 0; k < 5; k++) { const x = 1300 + k * 230, c = pose({ x, y: 380, s: 1.05, turn: -0.5, blinkSeed: k + 20, brow: 0.6, smile: -0.2 }); idle(c, t, k); drawChar(c, EXTRA[(k + 3) % EXTRA.length]); bundle(x - 30, 380 - 300, 1.0, -0.2); } }

// ---------- HUD ----------
function hudBox(lab, val, col = "#ffe14a", sc = 1) { screen(); ctx.save(); ctx.translate(540, 230); ctx.scale(sc, sc);
  const w = Math.max(420, val.length * 48 + 110, lab.length * 21 + 80); rrect(-w / 2, -95, w, 190, 30, "#14080aE0", { lw: 6 });
  text(lab, 0, -50, 34, { font: "Nunito", weight: "900", fill: "#ffffffc0" }); text(val, 0, 22, 88, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); }
const euro = (n) => fmt(n) + " €";
function hud(t) {
  if (t < T.s1 + 0.3 || t > T.s16 - 0.1) return;
  if (t < T.s4) { const v = t < T.fuenf ? 1243 : 1243 + 5e9 * eout(ramp(t, T.fuenf, T.fuenf + 1.2)); hudBox("KONTOSTAND", euro(v), t > T.fuenf ? "#5dff8a" : "#ffffff", pop(t, T.fuenf, 0.25)); }
  else if (t < T.s5 - 0.1) { const v = t < T.nachbarin ? 1 : t < T.jeder ? lerp(2, 412, ramp(t, T.nachbarin, T.jeder)) : 412 + 83e6 * eout(ramp(t, T.jeder, T.jeder + 1.4)); hudBox("MILLIARDÄRE IN DEUTSCHLAND", fmt(v), "#ffe14a", pop(t, T.jeder, 0.25)); }
  else if (t > T.s6 && t < T.s8 - 0.1) { const p = brotPreis(t); hudBox("BROTPREIS", p.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €", p > 100 ? "#ff5a4a" : "#ffe14a");
    if (t < T.s7) { screen(); ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 14); text("⏩ ZEITRAFFER ⏩", 540, 368, 38, { font: "Nunito", weight: "900", fill: "#ffffff", stroke: "#000", sw: 8 }); ctx.restore(); } }
  else if (t > T.s8 + 0.3 && t < T.s9 - 0.1) { const u = Math.pow(ramp(t, T.s8 + 0.3, T.mrd + 0.3), 3), v = Math.pow(10, lerp(0, 11.3, u)); hudBox("BROTPREIS · NOV. 1923", (v > 1e9 ? fmt(v / 1e9) + " MRD." : fmt(v)) + " MARK", "#ff5a4a"); }
  else if (t > T.s11 + 0.3 && t < T.s12 - 0.1) { const lost = t > T.nehmen; hudBox(lost ? "KAUFKRAFT" : "KONTOSTAND", lost ? "0 €" : euro(5000001243), lost ? "#ff5a4a" : "#5dff8a", pop(t, T.nehmen, 0.25)); }
  else if (t > T.s14 && t < T.s15 - 0.1) hudBox("NEUER WECHSELKURS", t < T.stange ? "3 🚬 = 1 🍞" : "200 🚬 = 1 🚲", "#ffe14a", pop(t, t < T.stange ? T.s14 : T.stange, 0.25));
  factCard(t);
}
function brotPreis(t) { const u = ramp(t, T.s6 + 0.2, T.s8 - 0.2); return 3.49 * Math.pow(25000 / 3.49, Math.pow(u, 1.6)); }
// Nur zwei „Wusstest du?“-Karten (Bild soll ruhig bleiben)
const FACTS = () => [[T.loehne + 0.2, T.s10 - 0.1, "💵", "Im November 1923 kostete ein", "US-Dollar 4,2 Billionen Mark."], [T.heizen - 0.6, T.s11 - 0.1, "🪙", "Die Rettung kam mit der Rentenmark:", "1 Billion Mark = 1 Rentenmark."]];
function factCard(t) { for (const [a, b, ic, l1, l2] of FACTS()) { if (t < a || t > b) continue; const u = back(clamp((t - a) / 0.3)), o = 1 - ramp(t, b - 0.25, b); screen(); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 1470); ctx.scale(u, u);
  rrect(-490, -95, 980, 190, 34, "#14080aE6", { lw: 6 }); rrect(-490, -150, 360, 64, 22, "#ffd21a", { lw: 5 }); text("WUSSTEST DU?", -310, -117, 36, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  ctx.font = '72px "Noto Color Emoji"'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ic, -400, 8); text(l1, 50, -30, 38, { font: "Nunito", weight: "900", fill: "#ffffff" }); text(l2, 50, 34, 38, { font: "Nunito", weight: "900", fill: "#9fd8ff" }); ctx.restore(); } }
