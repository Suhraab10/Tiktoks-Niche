// ===== Shots Video 75: Warum bekommst du Gänsehaut? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// Winterlandschaft
function winter(t, sky = "#8ab8e8") { ctx.fillStyle = sky; ctx.fillRect(-3000, -3000, 6000, 3200); for (let k = 0; k < 5; k++) shape([[-1600 + k * 700, 0], [-1250 + k * 700, -700 - 200 * hash(k, 4)], [-900 + k * 700, 0]], "#e8f2ff", { lw: 6 }); ground("#f4f8ff", 0, "#c8d8f018"); }
function snow(t, a = 1, n = 50) { screen(); ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < n; k++) { const x = (hash(k, 1) * W + Math.sin(t + k) * 40) % W, y = (hash(k, 2) * H + t * (120 + 80 * hash(k, 3))) % H; ell(x, y, 7, 7, "#fff", { lw: 0 }); } ctx.restore(); }
function jungle(t) { ctx.fillStyle = "#6ab86a"; ctx.fillRect(-3000, -3000, 6000, 3200); for (let k = 0; k < 7; k++) { const x = -1500 + k * 480; rect(x - 30, -900, 60, 900, "#6a4a2a", { lw: 5 }); ell(x, -950, 260, 200, k % 2 ? "#2a8a3a" : "#3aa84a", { lw: 6 }); } ground("#5a8a3a", 0); }
function room(t, dark = 0) { ctx.fillStyle = dark ? "#1a1a2e" : "#e8b86a"; ctx.fillRect(-3000, -3000, 6000, 3200); ground(dark ? "#2a2238" : "#8a5a3a", 0); }
const notes = (t, x, y, a) => { for (let k = 0; k < 5; k++) { const u = (t * 0.6 + k / 5) % 1; emoji(k % 2 ? "🎵" : "🎶", x + Math.sin(u * 6 + k) * 90, y - u * 500, 70, a * Math.sin(u * Math.PI)); } };
const phones = (R, AL, AR, hx, hy) => { line([[hx - 75, hy - 40], [hx, hy - 120], [hx + 75, hy - 40]], { lw: 16, stroke: "#2a2a3a" }); ell(hx - 80, hy - 20, 26, 40, "#ff3a6a", { lw: 6 }); ell(hx + 80, hy - 20, 26, 40, "#ff3a6a", { lw: 6 }); };
const shiver = (t, k) => (c) => { c.x += Math.sin(t * 60) * 6 * k; c.armL = { a: -0.6, b: -2.2, h: "fist" }; c.armR = { a: 0.6, b: 2.2, h: "fist" }; };
// Katze: fluff 0..1 macht sie größer und stachelig
function cat(t, x, y, s, fluff) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + 0.35 * fluff), s * (1 + 0.35 * fluff));
  for (let k = 0; k < 60; k++) { const a = Math.PI + k / 59 * Math.PI, L = 20 + 70 * fluff * (0.7 + 0.3 * hash(k, 5)); line([[Math.cos(a) * 200, -130 + Math.sin(a) * 120], [Math.cos(a) * (200 + L), -130 + Math.sin(a) * (120 + L)]], { lw: 10, stroke: "#2a2a2a" }); }
  ell(0, -130, 210, 125 + 30 * fluff, "#3a3a3a", { lw: 7 }); for (const d of [-150, -60, 60, 150]) rect(d - 18, -40, 36, 40, "#3a3a3a", { lw: 6 });
  const tl = 40 + 60 * fluff; line([[200, -170], [260, -280 - tl], [240, -380 - tl]], { lw: 26 + 30 * fluff, stroke: "#2a2a2a" });
  ell(-230, -230, 95, 85, "#3a3a3a", { lw: 7 }); for (const d of [-1, 1]) shape([[-230 + d * 30, -290], [-230 + d * 85, -360], [-230 + d * 80, -270]], "#3a3a3a", { lw: 6 });
  for (const d of [-1, 1]) { ell(-230 + d * 35, -240, 20, 22, "#ffe14a", { lw: 4 }); ell(-230 + d * 35, -240, 5, 17, "#111", { lw: 0 }); }
  if (fluff > 0.4) shape([[-260, -195], [-230, -175], [-200, -195], [-230, -160]], "#fff", { lw: 4 }); ctx.restore(); }
function oldButton(cx, cy, press, t, lab = "ALTER KNOPF") { rrect(cx - 200, cy - 60, 400, 140, 30, "#5a5a6a", { lw: 8 }); ell(cx, cy - 10 + 30 * press, 150, 60, "#c8303a", { lw: 8 }); text(lab, cx, cy + 160, 50, { font: "Nunito", weight: "900", fill: "#fff", stroke: "#1a0f10", sw: 10 });
  for (let k = 0; k < 6; k++) emoji("🕸️", cx - 230 + k * 92, cy + 80 + 30 * hash(k, 9), 40, 0.6); }

// --- s0 Hook: Makro Arm, Haare stellen sich auf ---
S(0, T.s1, (t) => { if (t < 1.5) { screen(); ctx.fillStyle = "#8ab8e8"; ctx.fillRect(0, 0, W, H); rect(0, 1300, W, 620, "#f4f8ff", { lw: 0 }); ctx.save(); bob(t); const z = 1 + 0.4 * ramp(t, 0.2, 1.5); ctx.translate(540, 1300); ctx.scale(z, z); ctx.translate(-540, -1300);
    egoArm(80, 2150, 760, 1000, { bare: 1, hair: ramp(t, 0.5, 1.3) }); ctx.restore(); snow(t, 0.6, 30); } else skinMacro(t, 1); screen(); comic("GÄNSEHAUT?! 🐔", 540, 1540, 92, -0.05, pop(t, 0.4), "#ffe14a"); if (t > T.millionen) comic("⏳ MILLIONEN JAHRE ALT", 540, 1690, 60, 0.04, pop(t, T.millionen), "#ffffff"); SHAKE = flash(t, 1.2, 0.4, 0.6); });
// --- s1: kalt / Lieblingslied ---
S(T.s1, T.s2, (t) => { const m = t > T.lied - 0.2; if (!m) { head(t, [[T.s1, -100, -520, 1.0], [T.lied, -100, -460, 1.2]]); winter(t); kid(t, -100, 0, 1, { brow: 0.6, browUp: 1, mo: 0.4, teeth: 1, pose: shiver(t, 1) }); snow(t); screen(); comic("🥶 KALT", 540, 640, 100, -0.05, pop(t, T.s1 + 0.2), "#bfe8ff"); }
  else { head(t, [[T.lied, -100, -520, 1.15], [T.s2, -100, -560, 0.95]]); room(t); kid(t, -100, 0, 1, { smile: 0.9, open: 0.08, extra: phones, pose: (c) => { c.tilt = 0.1 * Math.sin(t * 6); } }); notes(t, 150, -600, 1); screen(); comic("🎧 LIEBLINGSLIED", 540, 640, 84, 0.04, pop(t, T.lied), "#ff9ad8"); }
  if (t > T.haare) { skinMacro(t, ramp(t, T.haare, T.haare + 0.6)); screen(); comic("ZACK! ⚡", 540, 640, 110, -0.05, pop(t, T.haare), "#ffe14a"); } });
// --- s2: Hügel wie gerupfte Gans ---
S(T.s2, T.s3, (t) => { if (t < T.gans - 0.1) { skinMacro(t, 1); screen(); comic("HÜGEL ⛰️", 540, 640, 100, -0.04, pop(t, T.huegel), "#ffe14a"); }
  else { screen(); ctx.fillStyle = "#ffe8c8"; ctx.fillRect(0, 0, W, H); emoji("🪿", 540, 960, 420, 1, 0.05 * Math.sin(t * 4)); for (let k = 0; k < 14; k++) ell(380 + (k % 5) * 80, 900 + Math.floor(k / 5) * 70, 22, 18, "#f4c8a8", { lw: 4 }); comic("GERUPFTE GANS", 540, 640, 88, 0.04, pop(t, T.gans), "#ffffff"); comic("= GÄNSEHAUT 🐔", 540, 1460, 80, -0.03, pop(t, T.gans + 0.4), "#ffe14a"); } });
// --- s3: Wofür? wärmt doch nicht ---
S(T.s3, T.s4, (t) => { head(t, [[T.s3, 80, -560, 1.25], [T.s4, -60, -500, 1.0]]); winter(t); kid(t, -100, 0, 1, { brow: 0.7, browUp: 0.3, look: [0.6, 0.3], mo: 0.2, pose: (c) => { c.armR = { a: 1.2, b: 0.6, h: "open" }; c.tilt = 0.1; } }); snow(t, 0.7, 30);
  screen(); comic("WOFÜR? 🤔", 540, 640, 100, -0.05, pop(t, T.s3 + 0.1), "#ffffff"); if (t > T.waermen) comic("WÄRMT? ❌", 540, 1560, 96, 0.05, pop(t, T.waermen), "#ff5a5a"); });
// --- s4: Rätsel → Zeitreise-Spirale ---
S(T.s4, T.s5, (t) => { screen(); const u = ramp(t, T.vergangenheit - 0.3, T.s5); ctx.fillStyle = "#1a1040"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 960); ctx.rotate(t * 2 * (0.3 + u));
  for (let k = 0; k < 18; k++) { ctx.rotate(0.35); ell(0, 0, 900 - k * 48, 900 - k * 48, k % 2 ? "#5a2aa8" : "#2a4ad8", { lw: 0, alpha: 0.8 }); } ctx.restore(); emoji("⏳", 540, 960, 200 + 200 * u, 1, Math.sin(t * 3) * 0.3);
  comic("DAS RÄTSEL ❓", 540, 640, 100, -0.04, pop(t, T.s4 + 0.1), "#ffe14a"); if (t > T.vergangenheit) comic("⏪ ZURÜCK IN DIE ZEIT", 540, 1560, 76, 0.03, pop(t, T.vergangenheit), "#ffffff"); TUN = u * 0.5; });
// --- s5: Muskel an jedem Haar ---
S(T.s5, T.s6, (t) => { const p = t > T.aufgabe ? 0.5 + 0.5 * Math.sin(t * 8) : 0; skinCut(t, p, { label: pop(t, T.muskel) }); screen(); comic("IN DER HAUT 🔍", 540, 640, 90, -0.04, pop(t, T.s5 + 0.1), "#ffffff"); if (t > T.aufgabe) comic("AUFGABE VON FRÜHER?", 540, 1720, 66, 0.03, pop(t, T.aufgabe), "#ffe14a"); });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, -100, -480, 1.0], [T.s7, -100, -440, 1.35]]); winter(t); kid(t, -100, 0, 1, { smile: 0.4, browUp: 1 }); screen(); emoji("🐈", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("UND DIE KATZE? 🤔", 540, 640, 84, -0.04, pop(t, T.teaser), "#ffe14a"); comic("GLEICH 👀", 540, 1540, 90, 0.04, pop(t, T.teaser + 0.6), "#ffffff"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Vorfahren mit Fell ---
S(T.s7, T.s8, (t) => { head(t, [[T.s7, 0, -700, 0.7], [T.s8, 0, -520, 1.0]]); jungle(t); ancestor(t, 0, 0, 1, 0); if (t > T.affen) emoji("🐒", 420, -900, 160, pop(t, T.affen)); screen(); comic("DICHTES FELL 🦍", 540, 640, 90, -0.04, pop(t, T.fell), "#ffe14a"); WHITE = flash(t, T.s7, 0.5, 1); });
// --- s8: kalt → Muskeln ziehen → Fell flauschig ---
S(T.s8, T.s9, (t) => { const f = ramp(t, T.zogen, T.flauschig); head(t, [[T.s8, 0, -560, 0.95], [T.s9, 0, -620, 0.8]]); winter(t, "#7aa0d0"); ancestor(t, 0, 0, 1, f); snow(t, 0.8);
  screen(); comic("❄️ KALT", 540, 640, 96, -0.04, pop(t, T.s8 + 0.1), "#bfe8ff"); if (t > T.zogen) comic("💪 MUSKELN ZIEHEN", 540, 1420, 70, -0.03, pop(t, T.zogen), "#ffe14a");
  if (t > T.flauschig) comic("FLAUSCHIG ☁️", 300, 1560, 80, 0.05, pop(t, T.flauschig), "#ffffff"); });
// --- s9: warme Luft = Daunenjacke ---
S(T.s9, T.s10, (t) => { if (t < T.daunen - 0.1) { head(t, [[T.s9, 0, -500, 1.6], [T.daunen, 0, -520, 2.0]]); winter(t, "#7aa0d0"); ancestor(t, 0, 0, 1, 1);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; ell(Math.cos(a) * 250, -330 + Math.sin(a) * 340, 22, 22, "#ff8a3a", { lw: 4, alpha: 0.7 + 0.3 * Math.sin(t * 5 + k) }); } screen(); comic("WARME LUFT 🔥", 540, 640, 90, -0.04, pop(t, T.luft), "#ffb04a"); }
  else { view(-100, -520, 1.1); winter(t); kid(t, -100, 0, 1, { smile: 0.9, extra: (R) => { rrect(R.x - 150, R.y - 330, 300, 360, 90, "#ff7a2a", { lw: 8 }); for (let k = 1; k < 4; k++) line([[R.x - 140, R.y - 330 + k * 90], [R.x + 140, R.y - 330 + k * 90]], { lw: 6, stroke: "#c8501a" }); } }); snow(t, 0.6, 30); screen(); comic("🧥 DAUNENJACKE", 540, 640, 90, 0.04, pop(t, T.daunen), "#ffe14a"); } });
// --- s10: aufgestellt = größer ---
S(T.s10, T.s11, (t) => { const f = ramp(t, T.groesser - 0.3, T.groesser + 0.3); head(t, [[T.s10, 0, -500, 0.85], [T.s11, 0, -560, 0.7]]); jungle(t); ancestor(t, -260, 0, 0.8, 0); ancestor(t, 300, 0, 0.8, f);
  screen(); comic("TRICK NR. 2 ✌️", 540, 640, 90, -0.04, pop(t, T.s10 + 0.1), "#ffffff"); if (t > T.groesser) comic("GRÖSSER! ⬆️", 760, 1560, 90, 0.05, pop(t, T.groesser), "#ffe14a"); });
// --- s11: Katze plustert sich auf ---
S(T.s11, T.s12, (t) => { const f = ramp(t, T.plustert - 0.1, T.plustert + 0.4); head(t, [[T.s11, -100, -300, 1.2], [T.s12, 0, -360, 0.9]]); room(t); cat(t, -150, 0, 1, f); if (t > T.gefaehrlich - 0.6) { emoji("🐕", 600, -150, 300, 1); }
  screen(); comic("🐈 KATZE", 540, 640, 96, -0.04, pop(t, T.katze), "#ffffff"); if (t > T.plustert) { comic("PFFF! 💥", 300, 1500, 90, -0.06, pop(t, T.plustert), "#ffe14a"); SHAKE = flash(t, T.plustert, 0.4, 0.6); }
  if (t > T.gefaehrlich - 0.5) thought(760, 1320, 400, 180, "GEFÄHRLICH 😰", 50, pop(t, T.gefaehrlich - 0.5), [-0.4, 1]); });
// --- s12: Angst / Horrorfilm ---
S(T.s12, T.s13, (t) => { head(t, [[T.s12, -100, -520, 1.0], [T.s13, -100, -560, 1.35]]); room(t, 1); rrect(250, -760, 600, 420, 20, "#111", { lw: 8 }); rect(280, -730, 540, 360, "#203020", { lw: 0 }); emoji("👻", 550 + Math.sin(t * 7) * 60, -550, 200, 0.5 + 0.5 * Math.sin(t * 13));
  kid(t, -150, 0, 1, { brow: 1, browUp: 1, open: 1.5, mo: 0.6, sweat: 1, turn: 0.4, look: [0.8, 0], pose: shiver(t, 0.5) }); DARK = 0.3 + 0.2 * (Math.sin(t * 17) > 0.7);
  screen(); comic("😱 ANGST", 540, 640, 100, -0.04, pop(t, T.s12 + 0.1), "#ff5a5a"); if (t > T.horror - 0.1) { ctx.fillStyle = "#14121e"; ctx.fillRect(0, 0, W, H); ctx.save(); bob(t, 1.5); rrect(190, 480, 700, 500, 24, "#111", { lw: 9 }); rect(225, 515, 630, 430, "#203020", { lw: 0 }); emoji("👻", 540 + Math.sin(t * 7) * 120, 730, 260, 0.6 + 0.4 * Math.sin(t * 13));
    for (const x of [330, 750]) ell(x, 1820, 230, 170, "#3f4f78", { lw: 9 }); egoArm(-80, 1750, 620, 1500, { bare: 1, hair: ramp(t, T.horror + 0.2, T.horror + 0.8), skin: "#e8c0a0" }); ctx.restore();
    comic("GÄNSEHAUT 🐔", 540, 1250, 90, 0.04, pop(t, T.horror + 0.5), "#ffe14a"); } });
// --- s13: Körper denkt, er hätte Fell; Fell ist weg ---
S(T.s13, T.s14, (t) => { const u = ramp(t, T.weg - 0.4, T.weg + 0.5); head(t, [[T.s13, 0, -560, 0.85], [T.s14, 0, -520, 1.0]]); jungle(t); if (t < T.weg) ancestor(t, 0, 0, 1, 0.2); else kid(t, 0, 0, 1, { smile: 0.6, turn: 0 });
  if (t < T.weg) thought(760, 640, 420, 180, "ICH HAB FELL 😎", 46, pop(t, T.s13 + 0.2), [-0.4, 1]); screen(); if (t > T.weg) comic("FELL: WEG 💨", 540, 640, 96, -0.04, pop(t, T.weg), "#ffe14a"); WHITE = flash(t, T.weg, 0.4, 0.6); });
// --- s14: alter Knopf ohne Wirkung ---
S(T.s14, T.s15, (t) => { if (t < T.knopf - 0.1) { skinCut(t, 0.5 + 0.5 * Math.sin(t * 6)); screen(); comic("MUSKEL: NOCH DA ✔", 540, 640, 76, -0.04, pop(t, T.s14 + 0.1), "#ffffff"); }
  else { screen(); ctx.fillStyle = "#3a3048"; ctx.fillRect(0, 0, W, H); const pr = Math.sin(t * 7) > 0 ? 1 : 0; oldButton(540, 1000, pr, t); emoji("👆", 560, 820 + 30 * pr, 160, 1);
    comic("🔘 ALTER KNOPF", 540, 640, 90, -0.04, pop(t, T.knopf), "#ffe14a"); if (t > T.nichts) comic("…NICHTS PASSIERT 🤷", 540, 1520, 70, 0.03, pop(t, T.nichts), "#ffffff"); } });
// --- s15: Musik → Adrenalin ---
S(T.s15, T.s16, (t) => { head(t, [[T.s15, -100, -560, 1.0], [T.s16, -100, -500, 1.3]]); room(t); kid(t, -100, 0, 1, { smile: 1, open: 0.08, extra: phones, pose: (c) => { c.tilt = 0.12 * Math.sin(t * 7); c.armR = { a: 2.4, b: 0.4, h: "fist" }; } }); notes(t, 150, -600, 1);
  screen(); comic("🎵 UND MUSIK?", 540, 640, 90, -0.04, pop(t, T.musik), "#ff9ad8"); if (t > T.adrenalin) { emoji("💉", 820, 1420, 200, pop(t, T.adrenalin), 0.3); comic("ADRENALIN ⚡", 540, 1600, 90, 0.04, pop(t, T.adrenalin), "#ffe14a"); } });
// --- s16: Adrenalin drückt denselben Knopf ---
S(T.s16, T.s17, (t) => { if (t < T.schon - 0.1) { screen(); ctx.fillStyle = "#3a3048"; ctx.fillRect(0, 0, W, H); const pr = ramp(t, T.drueckt, T.drueckt + 0.2); oldButton(540, 1000, pr, t); emoji("⚡", 540, lerp(400, 870, pr), 200, 1); comic("ADRENALIN DRÜCKT", 540, 640, 76, -0.04, pop(t, T.s16 + 0.1), "#ffe14a"); WHITE = flash(t, T.drueckt + 0.2, 0.3, 0.6); }
  else { skinMacro(t, ramp(t, T.schon, T.schon + 0.5)); screen(); comic("GÄNSEHAUT! 🐔", 540, 640, 92, -0.05, pop(t, T.schon), "#ffe14a"); } });
// --- s17: nicht jeder ---
S(T.s17, T.s18, (t) => { head(t, [[T.s17, 0, -560, 0.75], [T.s18, 0, -520, 0.9]]); room(t); kid(t, -260, 0, 0.9, { smile: 1, open: 0.08, extra: phones }); person(t, 280, CAST.emma, { s: 0.9, smile: 0, look: [-0.3, 0], extra: phones });
  notes(t, -150, -650, 1); emoji("🐔", -260, -900, 120, pop(t, T.s17 + 0.3)); emoji("😐", 280, -900, 120, pop(t, T.s17 + 0.6));
  screen(); comic("NICHT JEDER 🤷", 540, 640, 90, -0.04, pop(t, T.s17 + 0.1), "#ffffff"); if (t > T.beruehrt) comic("💓 JE NACHDEM", 540, 1560, 80, 0.04, pop(t, T.beruehrt), "#ff9ad8"); });
// --- s18: Fazit: Überbleibsel ---
S(T.s18, T.s19, (t) => { head(t, [[T.s18, 0, -560, 0.7], [T.s19, 0, -520, 0.8]]); jungle(t); ancestor(t, -260, 0, 0.75, 0.6 + 0.4 * Math.sin(t * 3)); kid(t, 280, 0, 0.9, { smile: 1, teeth: 1, turn: -0.2 });
  screen(); comic("ÜBERBLEIBSEL 🦍➡️🧒", 540, 640, 70, -0.04, pop(t, T.s18 + 0.2), "#ffe14a"); if (t > T.fell18) comic("AUS DER FELL-ZEIT", 540, 1560, 74, 0.04, pop(t, T.fell18), "#ffffff"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); winter(t); kid(t, -100, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); snow(t, 0.5, 25); });
const FOC = [[540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000]];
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
  const FR = [[1, 0, 0, 0], [1.24, -0.035, 70, 0], [1.1, 0.03, 0, -60], [1.34, 0, -70, 20], [1.16, -0.025, 0, 50]][(bk + SHOTS.indexOf(sh)) % 5], bz = FR[0] * (1 + 0.06 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy + pnx, fy - sa * fx - ca * fy + pny];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  WHITE = Math.max(WHITE, flash(t, 0, 0.25, 0.7)); SHAKE = Math.max(SHAKE, flash(t, 0.05, 0.4, 0.6)); // Hook-Punch
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = ty === 1 ? 1.4 - 0.4 * te : ty === 2 ? 1.45 - 0.45 * te : 1.2 - 0.2 * te, tr = ty === 2 ? (1 - te) * 0.22 * (si % 8 < 4 ? 1 : -1) : 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.3; for (const k of [-2, -1, 1, 2]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
