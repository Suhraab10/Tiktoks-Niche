// ===== Shots Video 68: Was passiert, wenn du zu viel Wasser trinkst? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const sip = (t, f = 1.2) => 0.6 + 0.4 * Math.sin(t * f * 6);  // Trink-Bewegung
const rowBottles = (n, t, t0, x0 = -120, gap = 75) => { for (let k = 0; k < n; k++) { const a = t0 == null ? 1 : pop(t, t0 + k * 0.08); if (a > 0) { ctx.save(); ctx.translate(x0 + k * gap, -340); ctx.scale(a, a); bottle(0, 0, 0.55, 1); ctx.restore(); } } };

// --- s0 Hook: Flash-Forward – Riesenflasche, Kopf pocht ---
S(0, T.s1, (t) => { view(0, -560, 1.25); kitchen(t); table(330, 700); rowBottles(6, t, null, 120, 75);
  for (let k = 0; k < 7; k++) bottle(-560 + k * 90, 0, 0.6, 0, 1.57 + k * 0.3);
  kid(t, -130, 0, 1, { drink: sip(t, 2), lvl: 0.4, brow: 0.8, sweat: 1, pulse: 1, green: 0.4 }); SHAKE = 0.35; });
// --- s1: Wasser ist gesund … je mehr, desto besser ---
S(T.s1, T.s2, (t) => { head(t, [[T.s1, 0, -470, 0.95], [T.s2, -60, -500, 1.1]]); kitchen(t); table(330, 700); glass(250, -340, 1);
  kid(t, -150, 0, 1, { smile: 0.9, teeth: 1, look: [0.4, -0.1], pose: t > T.gesund ? thumbs : null });
  if (t > T.gesund && t < T.mehr) { screen(); comic("💧 GESUND!", 700, 660, 84, -0.05, pop(t, T.gesund), "#6ac4f4"); }
  if (t > T.mehr) { screen(); thought(560, 640, 640, 260, "", 10, pop(t, T.mehr)); for (let k = 0; k < 5; k++) emoji("🧴", 340 + k * 110, 640, 90, pop(t, T.mehr + 0.1 + k * 0.06)); comic("JE MEHR, DESTO BESSER!", 540, 820, 56, 0.03, pop(t, T.mehr + 0.4), "#ffffff"); } });
// --- s2: zehn Flaschen, die erste geht leicht ---
S(T.s2, T.s3, (t) => { head(t, [[T.s2, 150, -400, 1.0], [T.erste, 60, -460, 1.15]]); kitchen(t); table(300, 900); rowBottles(10, t, T.zehn, -40, 78);
  const d = t > T.erste ? sip(t) : 0; kid(t, -330, 0, 1, { drink: d, hold: 1, lvl: 1 - ramp(t, T.erste, T.s3) * 0.9, smile: 0.7, look: [0.6, 0] });
  if (t > T.zehn) { screen(); comic("10 FLASCHEN", 700, 690, 80, -0.04, pop(t, T.zehn), "#6ac4f4"); } if (t > T.erste + 0.5) { screen(); comic("EASY 😎", 300, 820, 74, 0.05, pop(t, T.erste + 0.5)); } });
// --- s3: Körper aus Wasser + Nieren als Filter ---
S(T.s3, T.s4, (t) => { screen(); ctx.fillStyle = "#123a5a"; ctx.fillRect(0, 0, W, H); const u = eio(ramp(t, T.s3 + 0.2, T.haelfte + 0.6));
  ctx.save(); ctx.translate(540, 1650); ctx.save(); ctx.beginPath(); ctx.rect(-600, -1500 * 0.6 * u, 1200, 1500); ctx.clip(); ctx.globalAlpha = 0.95; kid(t, 0, 0, 2.2, { smile: 0.6 }); ctx.restore();
  ctx.globalAlpha = 0.28; kid(t, 0, 0, 2.2, { smile: 0.6 }); ctx.restore(); ctx.globalAlpha = 1;
  if (t > T.haelfte) comic("ÜBER 50 % WASSER", 540, 680, 82, -0.03, pop(t, T.haelfte), "#6ac4f4");
  if (t > T.nieren) { const a = pop(t, T.nieren); ctx.save(); ctx.translate(540, 1050); ctx.scale(a, a); rrect(-420, -260, 840, 520, 50, "#fff5e8", { lw: 8 }); kidney(-170, 0, 1, t); kidney(170, 0, 1, t, { flip: 1 }); emoji("🧹", 0, 170, 90); ctx.restore(); comic("DEINE NIEREN = FILTER", 540, 1420, 64, 0.03, a, "#ffd24a"); } });
// --- s4: nur ca. 1 Liter pro Stunde ---
S(T.s4, T.s5, (t) => { screen(); ctx.fillStyle = "#fff5e8"; ctx.fillRect(0, 0, W, H); kidney(330, 1050, 1.3, t); kidney(750, 1050, 1.3, t, { flip: 1 });
  const a = pop(t, T.liter - 0.2); ctx.save(); ctx.translate(540, 560); ctx.scale(a, a); rrect(-380, -110, 760, 220, 30, "#ffd24a", { lw: 8 }); text("MAX. 1 LITER / STUNDE", 0, 6, 60, { font: "Nunito", weight: "900", fill: "#1a0f10" }); ctx.restore();
  ctx.save(); ctx.translate(540, 1500); ell(0, 0, 120, 120, "#ffffff", { lw: 8 }); const h = t * 1.5; line([[0, 0], [Math.sin(h) * 90, -Math.cos(h) * 90]], { lw: 8 }); line([[0, 0], [Math.sin(h / 12) * 60, -Math.cos(h / 12) * 60]], { lw: 10 }); ctx.restore();
  glass(540, 1760, 0.9, 0.9); });
// --- s5: du trinkst schneller – Nieren kommen nicht hinterher ---
S(T.s5, T.s6, (t) => { const late = t > T.hinter - 0.2;
  if (!late) { head(t, [[T.s5, -80, -520, 1.2], [T.vier, -60, -540, 1.35]]); kitchen(t); table(330, 700); rowBottles(t < T.drei ? 8 : t < T.vier ? 7 : 6, t, null, 120, 75);
    kid(t, -150, 0, 1, { drink: sip(t, 2.4), lvl: 0.5, brow: 0.4, sweat: 0.6, look: [0.3, -0.4] }); screen();
    if (t > T.drei) comic("FLASCHE 3", 300, 780, 80, -0.06, pop(t, T.drei), "#6ac4f4"); if (t > T.vier) comic("FLASCHE 4", 760, 680, 80, 0.06, pop(t, T.vier), "#ff8a5a"); SHAKE = 0.15; }
  else { screen(); ctx.fillStyle = "#fff5e8"; ctx.fillRect(0, 0, W, H); rect(0, 1240, W, 60, "#7a8794", { lw: 6 });
    for (let k = 0; k < 8; k++) { const x = ((k * 190 + t * 520) % 1400) - 200; drop(x, 1170, 1.1); }
    kidney(330, 900, 1.2, t, { sweat: 1 }); kidney(750, 900, 1.2, t, { flip: 1, sweat: 1 }); comic("STOPP! 🛑", 540, 1520, 110, -0.04, pop(t, T.hinter), "#ff4a4a"); SHAKE = 0.3; } });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { view(-60, -560, 1.2); kitchen(t); table(330, 700); rowBottles(6, T.s6, null, 120, 75); GRAY = 1 - ramp(t, T.weiter - 0.2, T.weiter + 0.1);
  kid(t, -150, 0, 1, { turn: 0, smile: 0.9, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 1.1, b: 1.2, h: "point" }; } }); aboCard(t, T.s6);
  WHITE = flash(t, T.s6, 0.3, 0.9) + flash(t, T.weiter, 0.3, 0.8); });
// --- s7: Reise ins Blut – Salz (Natrium) ---
S(T.s7, T.s8, (t) => { const z = ramp(t, T.s7, T.s7 + 0.6); if (z < 1) { view(-150, -520, lerp(1.2, 6, eio(z))); kitchen(t); kid(t, -150, 0, 1, { smile: 0.2 }); WHITE = z > 0.8 ? (z - 0.8) * 4 : 0; return; }
  blood(t, 0); for (let k = 0; k < 6; k++) { const x = 200 + (k % 3) * 340 + Math.sin(t * 2 + k) * 30, y = 820 + Math.floor(k / 3) * 300 + Math.cos(t * 2.4 + k) * 25; if (t > T.salz) salt(x, y, 1, 0); }
  if (t > T.salz) comic("SALZ 🧂", 540, 640, 96, -0.04, pop(t, T.salz)); if (t > T.natrium) comic("= NATRIUM", 540, 1480, 90, 0.04, pop(t, T.natrium), "#ffffff"); });
// --- s8: verdünnt ---
S(T.s8, T.s9, (t) => { const u = ramp(t, T.s8, T.s9); blood(t, u); const sp = 1 + u * 1.6;
  for (let k = 0; k < 6; k++) { const bx = 200 + (k % 3) * 340, by = 820 + Math.floor(k / 3) * 300; salt(540 + (bx - 540) * sp, 960 + (by - 960) * sp, 1, u > 0.4); }
  for (let k = 0; k < 18; k++) { const a = pop(t, T.s8 + k * 0.12); if (a > 0) drop(hash(k, 9) * W, 400 + hash(k, 8) * 1200 + Math.sin(t * 3 + k) * 20, a * 1.3); }
  if (t > T.verd) comic("VERDÜNNT!", 540, 640, 100, -0.04, pop(t, T.verd), "#6ac4f4"); });
// --- s9: Zellen saugen sich voll, Ballons ---
S(T.s9, T.s10, (t) => { screen(); ctx.fillStyle = "#fde2ea"; ctx.fillRect(0, 0, W, H); const u = eio(ramp(t, T.voll - 0.3, T.ballon + 0.6));
  for (let k = 0; k < 5; k++) { const x = [270, 810, 540, 250, 830][k], y = [700, 760, 1100, 1450, 1430][k]; cell(x, y, 120 + 90 * u, t, { worried: u > 0.5 }); }
  for (let k = 0; k < 6; k++) { const v = ((t * 0.8 + k / 6) % 1); drop(lerp(100, 540, v) + k * 120, lerp(300, 1100, v), 0.8); }
  if (t > T.ballon) { emoji("🎈", 880, 420, 140, pop(t, T.ballon)); comic("WIE BALLONS", 420, 680, 84, -0.05, pop(t, T.ballon)); } });
// --- s10: meisten Zellen egal – aber Gehirn! ---
S(T.s10, T.s11, (t) => { screen(); if (t < T.gehirn - 0.15) { ctx.fillStyle = "#fde2ea"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 4; k++) cell(270 + (k % 2) * 540, 700 + Math.floor(k / 2) * 600 + Math.abs(Math.sin(t * 6 + k)) * -60, 200, t); comic("EGAL 🤷", 540, 1000, 90, 0.04, pop(t, T.s10 + 0.3)); }
  else { ctx.fillStyle = "#2a2440"; ctx.fillRect(0, 0, W, H); brain(540, 1000, 1.25, t, { swell: 0.2 }); comic("⚠️ ABER: GEHIRN", 540, 740, 90, -0.03, pop(t, T.gehirn), "#ffd24a"); } });
// --- s11: harter Schädel, kein Platz ---
S(T.s11, T.s12, (t) => { screen(); ctx.fillStyle = "#2a2440"; ctx.fillRect(0, 0, W, H); const sw = eio(ramp(t, T.s11, T.platz + 0.5)); brain(540, 1000, 1.25, t, { swell: sw });
  if (t > T.schaedel) comic("HARTER SCHÄDEL", 540, 1560, 80, -0.03, pop(t, T.schaedel), "#f2ead8"); if (t > T.platz) { comic("ENG HIER!", 540, 640, 100, 0.04, pop(t, T.platz), "#ff5a5a"); SHAKE = 0.25; } });
// --- s12: Kopfschmerzen, übel, schwindelig ---
S(T.s12, T.s13, (t) => { head(t, [[T.s12, -150, -540, 1.5], [T.s13, -150, -560, 1.8]]); kitchen(t); const d = ramp(t, T.uebel - 0.3, T.klar);
  kid(t, -150, 0, 1, { pulse: 1, green: t > T.uebel ? 1 : 0, dizzy: d, brow: 1, smile: -0.7, mo: 0.4, sweat: 1, open: 0.8 }); WOB = d * 0.8;
  screen(); if (t > T.kopfs) comic("AUA!", 260, 780, 90, -0.1, pop(t, T.kopfs), "#ff5a5a"); if (t > T.klar) comic("???", 800, 880, 100, 0.1, pop(t, T.klar), "#ffffff"); });
// --- s13: Arzt: Wasservergiftung, lebensgefährlich ---
S(T.s13, T.s14, (t) => { view(0, -520, 1.05); ctx.fillStyle = "#e4f2f0"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8d6d4", 0); rect(-700, -1350, 520, 360, "#ffffff", { lw: 6 }); text("➕", -440, -1170, 160, {});
  const c = pose({ x: 160, y: 0, s: 1.05, turn: -0.3, blinkSeed: 11, look: [-0.4, 0], brow: 0.7, smile: -0.3, mo: 0.2 }); idle(c, t, 11); c.armR = { a: 0.9, b: 1.6, h: "fist" }; c.armL = { a: -0.6, b: -1.2, h: "point" };
  c.extra = (R, AL, AR) => { rrect(AR.w[0] - 90, AR.w[1] - 120, 180, 240, 14, "#d8b890", { lw: 6 }); rrect(AR.w[0] - 70, AR.w[1] - 95, 140, 190, 8, "#ffffff", { lw: 3 }); text("💧⚠️", AR.w[0], AR.w[1], 50, {}); }; drawChar(c, CAST.arzt);
  screen(); if (t > T.wasserv) comic("WASSERVERGIFTUNG", 540, 680, 76, -0.03, pop(t, T.wasserv), "#6ac4f4"); if (t > T.lebens) { comic("⚠️ LEBENSGEFÄHRLICH", 540, 820, 70, 0.03, pop(t, T.lebens), "#ff4a4a"); } });
// --- s14: Trinkwettbewerb + Marathon ---
S(T.s14, T.s15, (t) => { if (t < T.mara - 0.2) { view(0, -520, 1.05); ctx.fillStyle = "#ffe3a8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8945a", 0); for (let k = 0; k < 8; k++) emoji("🎉", -520 + k * 150, -1300 + Math.sin(t * 3 + k) * 20, 70);
    rect(-560, -340, 1120, 44, "#b8784a", { lw: 6 }); for (const [x, k] of [[-260, 0], [260, 1]]) { const c = pose({ x, y: 0, s: 0.95, turn: k ? -0.3 : 0.3, blinkSeed: 30 + k, smile: -0.2, brow: 0.6, sweat: 1 }); c.armR = { a: 2.2, b: 1.8, h: "fist" }; c.tilt = -0.2;
      c.extra = (R, AL, AR) => bottle(AR.w[0], AR.w[1] + 40, 0.5, 0.5, 2.2); drawChar(c, k ? CAST.lisa : CAST.kalle); }
    screen(); emoji("🏆", 540, 900, 150, pop(t, T.wett)); comic("TRINK-WETTBEWERB", 540, 730, 72, -0.03, pop(t, T.wett), "#ffd24a"); }
  else { setCam(lerp(-300, 300, ramp(t, T.mara, T.s15)), -620, 0.85, 0, 0.1); applyCam(); bgTrack({ cheer: true }); const c = runPose(pose({ x: lerp(-300, 300, ramp(t, T.mara, T.s15)), y: 0, s: 1, turn: 0.4, blinkSeed: 40, sweat: 1, smile: 0.2 }), t);
    drawChar(c, CAST.laeufer); for (let k = 0; k < 5; k++) glass(-200 + k * 160, -260, 0.6, 0.8);
    screen(); comic("MARATHON 🏃", 540, 730, 80, -0.03, pop(t, T.mara), "#ffffff"); comic("VIEL ZU VIEL GETRUNKEN", 540, 1520, 58, 0.03, pop(t, T.mara + 0.6), "#ff6a5a"); } });
// --- s15: gute Nachricht ---
S(T.s15, T.s16, (t) => { head(t, [[T.s15, -80, -480, 1.0], [T.s16, -120, -500, 1.15]]); kitchen(t); table(330, 700); glass(250, -340, 1, 0.6);
  kid(t, -150, 0, 1, { smile: 0.9, teeth: 1, blush: 0.4, look: [0.3, 0], pose: thumbs }); screen(); comic("😌 PUH!", 260, 760, 90, -0.05, pop(t, T.s15 + 0.2), "#6ac4f4");
  if (t > T.nie) comic("PRAKTISCH NIE", 700, 640, 84, 0.04, pop(t, T.nie), "#4aff9a"); });
// --- s16: Warnsystem Durst ---
S(T.s16, T.s17, (t) => { head(t, [[T.s16, -150, -560, 1.4], [T.s17, -150, -600, 1.8]]); kitchen(t); kid(t, -150, 0, 1, { lamp: t > T.warn ? 1 : 0, look: [0, -0.5], browUp: 0.6, smile: 0.2, open: 1.2 });
  screen(); if (t > T.durst) comic("DURST!", 540, 780, 120, -0.04, pop(t, T.durst), "#ff4a3a"); });
// --- s17: trinken bei Durst, Hitze, Sport – nicht auf Ex ---
S(T.s17, T.s18, (t) => { screen(); ctx.fillStyle = "#bfe3f5"; ctx.fillRect(0, 0, W, H); const L = [[T.s17, "💧", "BEI DURST", "#3a8ad8"], [T.hitze, "☀️", "+ HITZE", "#ff9a2a"], [T.sport, "⚽", "+ SPORT", "#4ac87a"], [T.ex, "🚫", "NICHT AUF EX!", "#ff4a4a"]];
  L.forEach(([t0, e, s, col], k) => { if (t < t0) return; const a = pop(t, t0), y = 420 + k * 330; ctx.save(); ctx.translate(540, y); ctx.scale(a, a); rrect(-430, -130, 860, 260, 40, "#ffffff", { lw: 7 }); emoji(e, -300, 0, 130); text(s, 90, 6, 72, { font: "Nunito", weight: "900", fill: col }); ctx.restore(); });
  if (t > T.ex) { ctx.save(); ctx.translate(880, 1410); ctx.rotate(0.3); bottle(0, 80, 0.7, 1); ctx.restore(); } });
// --- s18: Die Menge macht das Gift (Waage) ---
S(T.s18, T.s19, (t) => { screen(); ctx.fillStyle = "#fff5e8"; ctx.fillRect(0, 0, W, H); const tilt = 0.25 * eio(ramp(t, T.menge - 0.3, T.gift));
  rect(520, 900, 40, 700, "#9a6038", { lw: 6 }); rect(380, 1600, 320, 40, "#9a6038", { lw: 6 }); ctx.save(); ctx.translate(540, 900); ctx.rotate(tilt); rect(-420, -15, 840, 30, "#c89a5a", { lw: 6 });
  ctx.save(); ctx.translate(-380, 0); ctx.rotate(-tilt); rect(-120, 140, 240, 20, "#c89a5a", { lw: 5 }); glass(0, 140, 0.9, 0.7); emoji("✅", 0, -60, 90); ctx.restore();
  ctx.save(); ctx.translate(380, 0); ctx.rotate(-tilt); rect(-150, 140, 300, 20, "#c89a5a", { lw: 5 }); for (let k = 0; k < 7; k++) bottle(-110 + (k % 4) * 72, 140 - Math.floor(k / 4) * 150, 0.5, 1); emoji("⚠️", 0, -230, 90); ctx.restore(); ctx.restore();
  if (t > T.gift) comic("DIE MENGE MACHT DAS GIFT", 540, 680, 54, -0.03, pop(t, T.gift), "#1a6ab8"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -520, 1.0); kitchen(t); table(330, 700); glass(250, -340, 1, 0.5);
  kid(t, -150, 0, 1, { smile: 1, teeth: 1, look: [0, 0.1], turn: 0, pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[400, 880], [400, 900], [300, 900], [540, 1050], [540, 900], [450, 900], [430, 900], [540, 1000], [540, 960], [540, 1000], [540, 1000], [540, 1000], [540, 820], [600, 900], [540, 900], [400, 900], [540, 700], [540, 900], [540, 950], [400, 900]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0], [1.22, -0.02], [1.08, 0.015], [1.32, 0]][bk % 4], bz = FR[0] * (1 + 0.05 * bu), ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy, fy - sa * fx - ca * fy];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
