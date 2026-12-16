// ===== Shots Video 69: Was passiert, wenn du 1348 die Pest bekommst? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0, SEPIA = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const SEP = 0.75;
const sickRoom = (t, o = {}) => { room(t, o); bed(0, 0); sickKid(t, 0, 0, o.kid || {}); blanket(0, 0, t, o.shiver || 0); };

// --- s0 Hook: krank im Bett, 1348 ---
S(0, T.s1, (t) => { SEPIA = SEP; head(t, [[0, -150, -520, 1.15], [T.s1, -200, -500, 1.35]]); sickRoom(t, { kid: { brow: 0.8, smile: -0.6, sweat: 1, pulse: 1, open: 0.7 }, shiver: 1 });
  screen(); comic("1348", 760, 1520, 150, -0.05, pop(t, 0.4), "#ffd24a"); });
// --- s1: mittelalterliche Stadt, Ratten, Gestank ---
S(T.s1, T.s2, (t) => { SEPIA = SEP; head(t, [[T.s1, 0, -700, 0.62], [T.s2, 150, -560, 0.85]]); town(t, { stink: 1 }); const c = walkPose(pose({ x: lerp(-500, 200, ramp(t, T.s1, T.s2)), y: 0, s: 1, turn: 0.4, blinkSeed: 3, smile: -0.3, brow: 0.4 }), t); drawChar(c, CAST.ich);
  rat(lerp(700, -700, ((t - T.s1) * 0.35) % 1), 40, 0.9, t, { run: 1, flip: 1 }); rat(lerp(-900, 900, ((t - T.s1) * 0.28 + 0.5) % 1), 120, 0.7, t, { run: 1 });
  screen(); if (t > T.s1 + 2.2) comic("PFUI! 🤢", 760, 700, 96, 0.06, pop(t, T.s1 + 2.2), "#9ac85a"); });
// --- s2: Händler erzählen vom Schwarzen Tod ---
S(T.s2, T.s3, (t) => { SEPIA = SEP; head(t, [[T.s2, 0, -560, 0.9], [T.s3, 60, -600, 1.1]]); town(t); rect(-450, -380, 900, 40, "#8a5a3a", { lw: 6 }); for (let k = 0; k < 5; k++) ell(-360 + k * 180, -420, 60, 40, ["#c84a3a", "#e8a03a", "#8ab04a"][k % 3], { lw: 5 });
  const h = pose({ x: 0, y: 0, s: 1, turn: 0.1, blinkSeed: 21, brow: 0.6, smile: -0.4, mo: 0.4 + 0.3 * Math.sin(t * 12) }); idle(h, t, 21); h.armR = { a: 1.4, b: 1.2, h: "open" }; drawChar(h, CAST.haendler);
  kid(t, -480, 0, 0.95, { turn: 0.5, look: [0.5, 0], browUp: 0.8, open: 1.3 }); const m = pose({ x: 470, y: 0, s: 1, turn: -0.4, blinkSeed: 22, look: [-0.5, 0], browUp: 0.6, open: 1.2 }); idle(m, t, 22); drawChar(m, CAST.oma);
  screen(); if (t > T.s3 - 1.6) comic("DER SCHWARZE TOD", 540, 680, 84, -0.03, pop(t, T.s3 - 1.6), "#1a1416"); });
// --- s3: Flohstich am Bein ---
S(T.s3, T.s4, (t) => { SEPIA = SEP; const u = ramp(t, T.s3, T.s3 + 1.5);
  if (u < 1) { view(-60, -300, 2.2); town(t); kid(t, 0, 0, 1, { smile: 0.2 }); flea(lerp(250, 40, eio(u)), lerp(-600, -150, eio(u)) - Math.sin(u * Math.PI) * 300, 0.5, t, { grin: 1 }); screen(); if (u > 0.85) comic("PIEKS!", 700, 1100, 100, 0.08, pop(t, T.s3 + 1.3), "#ff5a5a"); }
  else { view(0, -540, 1.1); town(t); kid(t, 0, 0, 1, { smile: 0.3, look: [0.3, 0], pose: (c) => { c.armL = { a: -1.4, b: -1.4, h: "open" }; c.armR = { a: 1.4, b: 1.4, h: "open" }; } }); ell(-40, -140, 12, 12, "#e3262b", { lw: 0 }); screen(); comic("NUR EIN FLOH 🤷", 540, 700, 80, -0.03, pop(t, T.s3 + 1.6), "#ffffff"); } });
// --- s4: der Floh saß auf einer kranken Ratte ---
S(T.s4, T.s5, (t) => { SEPIA = SEP; screen(); ctx.fillStyle = "#e8dcc4"; ctx.fillRect(0, 0, W, H); const u = ramp(t, T.s4 + 1.4, T.s5 - 0.6);
  rat(330, 1150, 1.6, t, { sick: 1 }); if (t > T.s4 + 0.3) comic("KRANKE RATTE", 330, 760, 64, -0.05, pop(t, T.s4 + 0.3), "#8a8a80");
  ctx.save(); ctx.translate(840, 1500); ctx.scale(0.55, 0.55); kid(t, 0, 0, 1, { turn: -0.3, look: [-0.6, -0.2], browUp: u > 0.9 ? 0.8 : 0 }); ctx.restore();
  flea(lerp(380, 820, u), lerp(1000, 1350, u) - Math.sin(u * Math.PI) * 500, 0.7, t, { grin: 1, rot: u * 6.28 });
  if (u >= 1) { bact(840, 900, 80, t); comic("🦠 PEST!", 840, 700, 90, 0.05, pop(t, T.s5 - 0.6), "#7ac85a"); } });
// --- s5: Tag 3 – Fieber, Schüttelfrost ---
S(T.s5, T.s6, (t) => { SEPIA = SEP; head(t, [[T.s5, 0, -560, 0.95], [T.s6, -150, -520, 1.25]]); sickRoom(t, { kid: { brow: 0.8, smile: -0.6, sweat: 1, pulse: 1, open: 0.6, mo: 0.3 }, shiver: 1 }); SHAKE = 0.12;
  screen(); thermo(880, 1200, 1.3, lerp(0.3, 0.95, ramp(t, T.s5 + 0.5, T.s6 - 0.5))); if (t > T.s5 + 1.2) comic("🔥 FIEBER", 300, 700, 86, -0.05, pop(t, T.s5 + 1.2), "#ff6a4a"); });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { SEPIA = SEP; view(-120, -520, 1.15); room(t); bed(0, 0); sickKid(t, 0, 0, { smile: 0.6, look: [0.4, 0.3], pose: (c) => { c.armR = { a: 1.6, b: 0.4, h: "point" }; } }); blanket(0, 0, t);
  GRAY = 1 - ramp(t, T.weiter - 0.2, T.weiter + 0.1); aboCard(t, T.s6); WHITE = flash(t, T.s6, 0.3, 0.9) + flash(t, T.weiter, 0.3, 0.8); });
// --- s7: Tag 4 – Beule unter dem Arm ---
S(T.s7, T.s8, (t) => { SEPIA = SEP; head(t, [[T.s7, -60, -620, 1.2], [T.beule, -60, -620, 1.6], [T.s8, -60, -640, 1.7]]); room(t); const b = eio(ramp(t, T.beule - 0.3, T.ei + 0.3));
  kid(t, -60, 0, 1, { smile: -0.5, brow: 0.7, look: [-0.5, 0.2], bump: 0.4 + b * 0.9, pose: (c) => { c.armR = { a: 2.4, b: 0.3, h: "open" }; } });
  screen(); if (t > T.ei) emoji("🥚", 820, 820, 110, pop(t, T.ei)); if (t > T.beulenp) comic("BEULENPEST", 540, 1560, 96, -0.03, pop(t, T.beulenp), "#ff6a4a"); });
// --- s8: Arzt kommt – kennt keine Bakterien ---
S(T.s8, T.s9, (t) => { SEPIA = SEP; head(t, [[T.s8, 200, -560, 0.95], [T.s9, 250, -600, 1.15]]); sickRoom(t, { kid: { brow: 0.6, smile: -0.4 } });
  const m = pose({ x: 500, y: 0, s: 1.05, turn: -0.3, blinkSeed: 31, look: [-0.5, 0.2], brow: 0.3, smile: 0.1 }); idle(m, t, 31); m.armR = { a: 0.6, b: 1.5, h: "fist" }; m.extra = (R, AL, AR, hx, hy) => { rect(hx - 70, hy - 160, 140, 110, "#1a1416", { lw: 5 }); rect(hx - 120, hy - 60, 240, 24, "#1a1416", { lw: 5 }); }; drawChar(m, CAST.medicus);
  screen(); if (t > T.bakt) { thought(780, 640, 420, 300, "", 10, pop(t, T.bakt)); bact(780, 640, 80, t); comic("???", 900, 520, 70, 0.1, pop(t, T.bakt + 0.3), "#ffffff"); } });
// --- s9: stinkende Luft, Kräuter, Aderlass ---
S(T.s9, T.s10, (t) => { SEPIA = SEP; head(t, [[T.s9, 200, -600, 1.05], [T.s10, 160, -620, 1.25]]); sickRoom(t, { kid: { brow: 0.6, smile: -0.5 } });
  const m = pose({ x: 500, y: 0, s: 1.05, turn: -0.3, blinkSeed: 31, look: [-0.5, 0.2], smile: 0.3 }); idle(m, t, 31); m.armR = { a: 1.8, b: 0.6, h: "fist" }; drawChar(m, CAST.medicus);
  if (t > T.kraeuter) { rect(300, -360, 120, 60, "#5a3a26", { lw: 5 }); for (let k = 0; k < 4; k++) { const y = -380 - ((t * 140 + k * 100) % 400); ctx.save(); ctx.globalAlpha = 0.6; ell(350 + Math.sin(t * 3 + k) * 40, y, 50, 30, "#d8d0c0", { lw: 0 }); ctx.restore(); } }
  screen(); if (t > T.luft) comic("„SCHLECHTE LUFT!“", 540, 680, 74, -0.03, pop(t, T.luft), "#9ac85a"); if (t > T.ader) comic("🩸 ADERLASS", 540, 1560, 80, 0.03, pop(t, T.ader), "#e3262b"); });
// --- s10: hilft nichts – Bakterien lachen ---
S(T.s10, T.s11, (t) => { SEPIA = SEP; screen(); ctx.fillStyle = "#2a3a2a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 7; k++) bact(160 + (k % 3) * 380 + (k > 5 ? 190 : 0), 620 + Math.floor(k / 3) * 380, 110, t * 1.3);
  comic("HAHA! 😂", 540, 1560, 110, -0.04, pop(t, T.s10 + 0.2), "#9ac85a"); });
// --- s11: Vogelmaske erst viel später ---
S(T.s11, T.s12, (t) => { SEPIA = SEP; head(t, [[T.s11, 0, -560, 1.0], [T.s12, 0, -620, 1.3]]); town(t);
  const m = pose({ x: 0, y: 0, s: 1.1, turn: 0.15, blinkSeed: 41 }); idle(m, t, 41); m.extra = (R, AL, AR, hx, hy) => { rect(hx - 80, hy - 190, 160, 120, "#1a1416", { lw: 5 }); rect(hx - 140, hy - 80, 280, 26, "#1a1416", { lw: 5 }); ell(hx, hy - 10, 105, 110, "#2a2226", { lw: 6 }); for (const d of [-1, 1]) ell(hx + d * 40, hy - 30, 30, 30, "#c8d8e0", { lw: 6 }); shape([[hx - 30, hy + 20], [hx + 40, hy + 10], [hx + 230, hy + 170], [hx, hy + 70]], "#d8c8a8", { lw: 6 }); }; drawChar(m, CAST.medicus);
  screen(); if (t > T.maske) { ctx.save(); ctx.translate(820, 640); ctx.rotate(-0.15); const a = pop(t, T.maske); ctx.scale(a, a); rrect(-170, -70, 340, 140, 20, "#ffffff00", { lw: 10, stroke: "#e3262b" }); text("1348 ✖", 0, 6, 70, { font: "Nunito", weight: "900", fill: "#e3262b" }); ctx.restore(); }
  if (t > T.spaeter) { ctx.save(); ctx.translate(260, 1500); ctx.rotate(0.1); const a = pop(t, T.spaeter); ctx.scale(a, a); rrect(-170, -70, 340, 140, 20, "#ffffff00", { lw: 10, stroke: "#3a9a4a" }); text("1619 ✔", 0, 6, 70, { font: "Nunito", weight: "900", fill: "#3a9a4a" }); ctx.restore(); } });
// --- s12: Tag 6 – die Hälfte (Münzwurf) ---
S(T.s12, T.s13, (t) => { SEPIA = SEP; head(t, [[T.s12, -250, -480, 1.4], [T.s13, -250, -470, 1.7]]); room(t, { night: 1 }); DARK = 0.3; bed(0, 0); sickKid(t, 0, 0, { brow: 0.4, smile: -0.4, open: 0.4, sweat: 0.5 }); blanket(0, 0, t);
  screen(); const a = pop(t, T.haelfte - 0.3); if (a > 0) { ctx.save(); ctx.translate(540, 700); ctx.scale(a * Math.abs(Math.cos(t * 9)), a); ell(0, 0, 130, 130, "#e8c04a", { lw: 8 }); text("50 %", 0, 6, 70, { font: "Nunito", weight: "900", fill: "#6a4a1a" }); ctx.restore(); } });
// --- s13: leere Straßen ---
S(T.s13, T.s14, (t) => { SEPIA = SEP; head(t, [[T.s13, -200, -700, 0.6], [T.s14, 200, -700, 0.72]]); town(t); DARK = 0.15;
  for (const [x, y] of [[-590, -930], [-350, -1050], [560, -940]]) { ell(x + 45, y + 55, 28, 28, "#f0c8a0", { lw: 4 }); ell(x + 38, y + 50, 6, 8, "#1a0f10", { lw: 0 }); ell(x + 56, y + 50, 6, 8, "#1a0f10", { lw: 0 }); }
  for (let k = 0; k < 3; k++) { const u = ((t * 0.4 + k / 3) % 1); emoji("🍂", lerp(-900, 900, u), -200 + Math.sin(u * 12) * 60, 60); }
  screen(); if (t > T.leer) comic("LEER…", 540, 700, 110, -0.03, pop(t, T.leer), "#ffffff"); });
// --- s14: jeder dritte Mensch in Europa ---
S(T.s14, T.s15, (t) => { SEPIA = SEP; screen(); ctx.fillStyle = "#e8dcc4"; ctx.fillRect(0, 0, W, H); const g = ramp(t, T.dritte - 0.2, T.dritte + 0.8);
  people(t, 30, 6, (k) => (k % 3 === 2 ? g : 0), 190, 620, 140); if (t > T.europa) comic("GANZ EUROPA", 540, 470, 80, -0.03, pop(t, T.europa), "#6a4a1a"); if (t > T.dritte) comic("JEDER DRITTE", 540, 1580, 100, 0.03, pop(t, T.dritte), "#e3262b"); });
// --- s15: du überlebst ---
S(T.s15, T.s16, (t) => { SEPIA = SEP * (1 - 0.3 * ramp(t, T.ueberl - 0.5, T.s16)); head(t, [[T.s15, 0, -560, 1.0], [T.s16, -120, -560, 1.25]]); room(t); bed(0, 0); const up = ramp(t, T.ueberl - 0.6, T.ueberl);
  if (up < 1) { sickKid(t, 0, 0, { smile: 0.2, open: 0.8 }); blanket(0, 0, t); } else { blanket(0, 0, t); kid(t, -200, -300, 0.95, { smile: 1, teeth: 1, pose: thumbs }); }
  screen(); thermo(880, 1200, 1.3, lerp(0.95, 0.35, ramp(t, T.s15 + 0.3, T.s15 + 2))); if (t > T.ueberl) comic("ÜBERLEBT! 🎉", 540, 700, 100, -0.04, pop(t, T.ueberl), "#4ac87a"); });
// --- s16: Heute – weißer Blitz, moderne Klinik ---
S(T.s16, T.s17, (t) => { WHITE = flash(t, T.s16, 0.5, 1); head(t, [[T.s16, 0, -560, 1.0], [T.s17, 60, -600, 1.15]]); ctx.fillStyle = "#dff2f8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8dce4", 0);
  rect(-700, -1350, 520, 360, "#ffffff", { lw: 6 }); text("➕", -440, -1170, 160, {}); const d = pose({ x: 260, y: 0, s: 1.05, turn: -0.3, blinkSeed: 51, look: [-0.4, 0], smile: 0.7 }); idle(d, t, 51); d.armR = { a: 1.2, b: 1.6, h: "thumb" }; drawChar(d, CAST.aerztin);
  kid(t, -260, 0, 1, { sp: CAST.heute, smile: 0.8, look: [0.4, 0] }); screen(); comic("HEUTE", 540, 680, 120, -0.04, pop(t, T.s16 + 0.2), "#3a8ad8"); if (t > T.todes) comic("KEIN TODESURTEIL", 540, 1560, 80, 0.03, pop(t, T.todes), "#4ac87a"); });
// --- s17: Antibiotika gegen Bakterien ---
S(T.s17, T.s18, (t) => { screen(); ctx.fillStyle = "#e8f6ff"; ctx.fillRect(0, 0, W, H); const hit = t > T.anti + 0.4;
  capsule(lerp(200, 420, ramp(t, T.anti, T.anti + 0.4)), 1100, 1.5, t, { punch: hit, rot: 0.2 }); bact(760, 1000, 150, t, { dead: hit }); if (hit) comic("POW!", 680, 760, 110, 0.1, pop(t, T.anti + 0.4), "#ff9a2a");
  if (t > T.anti) comic("💊 ANTIBIOTIKA", 540, 1600, 88, -0.03, pop(t, T.anti), "#3a8ad8"); });
// --- s18: gibt es noch, sehr selten ---
S(T.s18, T.s19, (t) => { screen(); ctx.fillStyle = "#123a5a"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 1000); ctx.rotate(t * 0.15); ell(0, 0, 360, 360, "#3a8ad8", { lw: 8 });
  for (const [a, r] of [[0.5, 180], [2.2, 240], [4, 120], [5.2, 260]]) ell(Math.cos(a) * r, Math.sin(a) * r, 110, 80, "#4ac87a", { lw: 6, rot: a }); ctx.restore();
  for (const [x, y, k] of [[640, 1120, 0], [400, 860, 1]]) { if (t > T.selten + k * 0.4) { ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 8); ell(x, y, 18, 18, "#ff4a3a", { lw: 4 }); ctx.restore(); } }
  if (t > T.selten) comic("SEHR SELTEN", 540, 1560, 96, -0.03, pop(t, T.selten), "#ffd24a"); });
// --- s19: damals vs. heute ---
S(T.s19, T.s20, (t) => { screen(); const u = eio(ramp(t, T.s19, T.tabl)); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 540, H); ctx.clip(); ctx.filter = "sepia(0.8)"; ctx.save(); ctx.translate(270, 1500); ctx.scale(0.35, 0.35); town(t); ctx.restore(); ctx.filter = "none"; ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(540, 0, 540, H); ctx.clip(); ctx.fillStyle = "#e8f6ff"; ctx.fillRect(540, 0, 540, H); ctx.restore(); line([[540, 0], [540, H]], { lw: 10 });
  comic("DAMALS", 270, 640, 76, -0.04, pop(t, T.s19 + 0.2), "#c8a070"); comic("HEUTE", 810, 640, 76, 0.04, pop(t, T.tabl - 0.4), "#3a8ad8");
  if (t > T.tabl) { const a = pop(t, T.tabl); ctx.save(); ctx.translate(810, 1150); ctx.scale(a, a); rrect(-200, -130, 400, 260, 26, "#ffffff", { lw: 7 }); for (let k = 0; k < 6; k++) ell(-120 + (k % 3) * 120, -50 + Math.floor(k / 3) * 100, 40, 30, "#e3262b", { lw: 4 }); ctx.restore(); } });
// --- s20: Outro ---
S(T.s20, T.ende + 1, (t) => { view(0, -560, 1.0); ctx.fillStyle = "#dff2f8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8dce4", 0);
  kid(t, 0, 0, 1, { sp: CAST.heute, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[400, 880], [540, 1000], [540, 900], [540, 1000], [540, 1100], [400, 950], [400, 950], [540, 900], [540, 950], [540, 950], [540, 1000], [540, 900], [400, 900], [540, 900], [540, 1000], [540, 900], [540, 900], [540, 1000], [540, 1000], [540, 1000], [540, 900]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0; SEPIA = 0;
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
  if (SEPIA > 0) main.filter = (main.filter === "none" ? "" : main.filter + " ") + `sepia(${SEPIA.toFixed(2)}) saturate(0.85)`;
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
