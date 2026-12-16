// ===== Shots Video 74: Warum kribbelt dein Fuß, wenn er einschläft? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// Zimmer mit Konsole: Fernseher rechts, Kind sitzt im Schneidersitz
function gameRoom(t, o = {}) { ctx.fillStyle = "#5a6ab8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#8a6a5a", 0); rect(-1500, -60, 3000, 60, "#a07a6a", { lw: 0 });
  rect(-900, -1300, 300, 420, "#2a3a6a", { lw: 6 }); text("🎮", -750, -1090, 140, {}); rect(300, -300, 520, 300, "#6a4a3a", { lw: 6 });
  rrect(260, -760, 600, 420, 20, "#1a1a1a", { lw: 8 }); const g = (Math.floor(t * 3) % 3); rect(290, -730, 540, 360, ["#3aa8ff", "#5ad85a", "#ff8a3a"][g], { lw: 0 }); text(["🏎️", "⚽", "👾"][g], 560, -550, 160, {}); }
const sitPose = (c) => { c.legL = { a: -1.45, b: 2.6 }; c.legR = { a: 1.45, b: -2.6 }; c.armL = { a: -0.5, b: -1.4, h: "fist" }; c.armR = { a: 0.5, b: 1.4, h: "fist" }; };
const pad = (R, AL, AR) => { rrect((AL.w[0] + AR.w[0]) / 2 - 70, (AL.w[1] + AR.w[1]) / 2 - 30, 140, 60, 24, "#2a2a2e", { lw: 5 }); };
function sitter(t, x, o = {}) { kid(t, x, 225, 1, { turn: 0.15, look: [0.5, -0.1], smile: 0.6, ...o, pose: (c) => { sitPose(c); if (o.pose) o.pose(c); } }); }
const ants = (t, x, y, n, a, sp = 120) => { for (let k = 0; k < n; k++) emoji("🐜", x + (hash(k, 2) - 0.5) * sp + Math.sin(t * 9 + k) * 14, y + (hash(k, 3) - 0.5) * sp * 1.6 + Math.cos(t * 8 + k) * 12, 48, a, Math.sin(t * 6 + k)); };

// Ego-Sicht nach unten: Schneidersitz mit Controller / stehend auf die Füße
function povSit(t) { screen(); ctx.fillStyle = "#8a6a5a"; ctx.fillRect(0, 0, W, H); const g = Math.floor(t * 3) % 3; ctx.save(); ctx.globalAlpha = 0.35; rect(0, 0, W, 500, ["#3aa8ff", "#5ad85a", "#ff8a3a"][g], { lw: 0 }); ctx.restore(); ctx.save(); bob(t, 0.5);
  for (const [a, b, c] of [[[380, 2000], [90, 1520], [640, 1420]], [[700, 2000], [990, 1520], [440, 1380]]]) { line([a, b, c], { lw: 210, stroke: "#1a0f10" }); line([a, b, c], { lw: 194, stroke: "#3f4f78" }); ell(c[0], c[1], 90, 60, "#f4f4f4", { lw: 7 }); }
  egoArm(-60, 1500, 420, 1120); egoArm(1140, 1500, 660, 1120); rrect(400, 1060, 280, 130, 50, "#2a2a2e", { lw: 7 }); ell(470, 1110, 22, 22, "#ff3a3a", { lw: 0 }); ell(610, 1110, 22, 22, "#3a8aff", { lw: 0 }); ctx.restore(); }
function povStand(t, fz = 0, rot = 0) { screen(); ctx.fillStyle = "#8a6a5a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) line([[0, 300 + k * 230], [W, 260 + k * 230]], { lw: 4, stroke: "#00000022" }); ctx.save(); bob(t, 1 + fz);
  for (const [x0, x1] of [[330, 420], [750, 660]]) { line([[x0, 2100], [x1, 1250]], { lw: 230, stroke: "#1a0f10" }); line([[x0, 2100], [x1, 1250]], { lw: 214, stroke: "#3f4f78" }); ell(x1, 1180, 110, 80, "#f4f4f4", { lw: 7 }); } ctx.restore();
  if (fz > 0) { tvStatic(t, fz, 520, 1000, 320, 420, {}); ants(t, 660, 1200, 8, fz, 200); } }
// --- s0 Hook: Rauschen → Kind hält Bein, Ameisen ---
S(0, T.s1, (t) => { head(t, [[0, -150, -480, 1.05], [T.s1, -150, -420, 1.3]]); gameRoom(t); kid(t, -150, 0, 1, { brow: 0.9, browUp: 1, open: 1.4, mo: 0.7, sweat: 1, pose: (c) => { c.lean = 0.15; c.legR = { a: 0.5, b: -0.3 }; c.armR = { a: 0.4, b: 0.6, h: "open" }; } });
  ants(t, -40, -160, 9, ramp(t, 0.6, 1.2)); tvStatic(t, 1 - ramp(t, 0.5, 0.9), 0, 0, W, H, { label: "KEIN SIGNAL" }); glitch(t, 1 - ramp(t, 0.6, 1.4));
  screen(); comic("🦶 KRIBBEL?!", 540, 640, 110, -0.05, pop(t, 0.9), "#ffe14a"); });
// --- s1: Schneidersitz, eine Stunde zocken ---
S(T.s1, T.s2, (t) => { if (t < T.stunde - 0.1) { head(t, [[T.s1, 100, -560, 0.85], [T.stunde, -100, -480, 1.05]]); gameRoom(t); sitter(t, -150, { extra: pad }); } else povSit(t);
  screen(); comic("🎮 ZOCKEN…", 540, 640, 90, -0.04, pop(t, T.s1 + 0.2), "#ffffff"); if (t > T.stunde) comic("⏰ 1 STUNDE SPÄTER", 540, 1540, 74, 0.03, pop(t, T.stunde), "#ffe14a"); });
// --- s2: aufstehen, Bein weg, umknicken ---
S(T.s2, T.s3, (t) => { if (t < T.knick - 0.25) { const fz = ramp(t, T.spuerst - 0.2, T.spuerst + 0.3); povStand(t, fz, -0.08 * fz * Math.sin(t * 9));
    screen(); if (t > T.spuerst) comic("BEIN? 😳", 540, 640, 100, -0.05, pop(t, T.spuerst), "#ffffff"); return; }
  head(t, [[T.knick - 0.25, -150, -440, 1.15], [T.s3, -150, -360, 1.35]]); gameRoom(t); const k = ramp(t, T.knick - 0.2, T.knick + 0.3);
  if (t < T.spuerst - 0.4) sitter(t, -150, { smile: 0.2 }); else kid(t, -150, 0, 1, { brow: 0.8, browUp: 1, open: 1.4, mo: 0.6, pose: (c) => { c.lean = 0.25 * k; c.tilt = -0.15 * k; c.legR = { a: 0.3 * k, b: -0.9 * k }; c.armL = { a: -1.6, b: -0.3, h: "open" }; c.armR = { a: 1.6, b: 0.3, h: "open" }; } });
  ants(t, -60, -150, 10, ramp(t, T.ameisen - 0.1, T.ameisen + 0.4));
  screen(); if (t > T.spuerst) comic("BEIN? 😳", 540, 640, 100, -0.05, pop(t, T.spuerst), "#ffffff"); if (t > T.ameisen) comic("🐜 DIE AMEISEN!", 540, 1540, 84, 0.03, pop(t, T.ameisen), "#ff7ab8"); SHAKE = flash(t, T.knick, 0.4, 0.4); });
// --- s3: tausend Stiche wie Brause ---
S(T.s3, T.s4, (t) => { legXray(t, { ants: 1 }); for (let k = 0; k < 18; k++) { const u = (t * 0.8 + hash(k, 1)) % 1; ell(450 + hash(k, 2) * 300, 1700 - u * 900, 10, 10, "#ffffff", { lw: 3, stroke: "#7fe8ff", alpha: 1 - u }); }
  comic("TAUSENDE STICHE", 540, 580, 80, -0.03, pop(t, T.s3 + 0.1), "#ff7ab8"); if (t > T.brause) { emoji("🥤", 860, 760, 150, pop(t, T.brause)); comic("WIE BRAUSE!", 300, 900, 70, -0.08, pop(t, T.brause + 0.2), "#7fe8ff"); } });
// --- s4: Blut weg? nur ein Teil ---
S(T.s4, T.s5, (t) => { screen(); ctx.fillStyle = "#2a1a2a"; ctx.fillRect(0, 0, W, H); emoji("🩸", 540, 900, 300, pop(t, T.blut - 0.3)); comic("BLUT WEG?", 540, 560, 110, -0.04, pop(t, T.blut), "#ff5a5a");
  if (t > T.teil) { comic("NUR EIN TEIL", 540, 1380, 96, 0.05, pop(t, T.teil), "#ffe14a"); SHAKE = flash(t, T.teil, 0.3, 0.4); } });
// --- s5: ein Kabel ohne Empfang ---
S(T.s5, T.s6, (t) => { screen(); ctx.fillStyle = "#1a1a24"; ctx.fillRect(0, 0, W, H); const g = ramp(t, T.empfang - 0.3, T.empfang + 0.2);
  line([[80, 1000], [300, 960], [480, 1040], [520 - 40 * g, 1000]], { lw: 26, stroke: "#ffe14a" }); line([[560 + 40 * g, 1000], [700, 960], [880, 1040], [1000, 1000]], { lw: 26, stroke: "#ffe14a" });
  if (g > 0) { emoji("⚡", 540, 1000, 110, Math.sin(t * 20) > 0 ? 1 : 0.3); } comic("🔌 EIN KABEL…", 540, 600, 96, -0.04, pop(t, T.kabel), "#ffe14a");
  tvStatic(t, g * 0.85, 140, 1200, 800, 450, { label: "📡 KEIN EMPFANG", size: 54 }); });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, -100, -480, 1.0], [T.s7, -100, -440, 1.35]]); gameRoom(t); sitter(t, -150, { extra: pad }); screen(); emoji("🐜", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("KRIBBELN WEG?", 540, 640, 90, -0.04, pop(t, T.teaser), "#ffe14a"); comic("TIPP AM ENDE 👀", 540, 1540, 84, 0.04, pop(t, T.teaser + 0.6), "#ffffff"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Nerven = Kabel, Signale zum Gehirn ---
S(T.s7, T.s8, (t) => { legXray(t, {}); comic("NERV = KABEL 🔌", 820, 820, 60, 0.06, pop(t, T.nerven), "#ffe14a"); if (t > T.signale) comic("📨 SIGNALE ⬆️", 260, 1300, 62, -0.06, pop(t, T.signale), "#ffffff"); });
// --- s8: abgedrückt, Signal bricht ab ---
S(T.s8, T.s9, (t) => { const p = eout(ramp(t, T.drueckst - 0.3, T.drueckst + 0.4)); legXray(t, { press: p }); if (t > T.bricht) { comic("SIGNAL WEG ❌", 540, 1480, 90, 0.04, pop(t, T.bricht), "#ff5a5a"); glitch(t, flash(t, T.bricht, 0.6)); }
  comic("SITZEN = DRUCK ⬇️", 540, 580, 76, -0.03, pop(t, T.drueckst), "#c8a8ff"); });
// --- s9: Gehirn bekommt nur Rauschen, alter Fernseher ---
S(T.s9, T.s10, (t) => { screen(); ctx.fillStyle = "#2a2a3a"; ctx.fillRect(0, 0, W, H); rect(0, 1300, W, 620, "#5a4a42", { lw: 0 });
  crt(560, 1010, 1.35, t, (x, y, w, h) => tvStatic(t, 1, x, y, w, h, { label: "KEIN SIGNAL", size: 44 })); emoji("🧠", 200, 1520, 150); comic("?!", 290, 1400, 90, 0.1, pop(t, T.rauschen), "#ffe14a");
  comic("📺 RAUSCHEN", 540, 420, 100, -0.04, pop(t, T.rauschen), "#ffffff"); });
// --- s10: taub – Leitung blockiert ---
S(T.s10, T.s11, (t) => { legXray(t, { press: 1, numb: ramp(t, T.s10, T.taub) }); comic("TAUB 😶", 540, 580, 110, -0.04, pop(t, T.taub), "#7fe8ff");
  if (t > T.blockiert) comic("🚧 BLOCKIERT", 540, 1480, 90, 0.04, pop(t, T.blockiert), "#ffd24a"); });
// --- s11: Druck weg, Neustart ---
S(T.s11, T.s12, (t) => { const up = eout(ramp(t, T.druck - 0.2, T.druck + 0.5)); legXray(t, { press: up < 1 ? 1 - up : 0, numb: 1 - ramp(t, T.neu, T.neu + 1) });
  if (t > T.neu) { comic("🔄 NEUSTART…", 540, 580, 96, -0.04, pop(t, T.neu), "#4aff9a"); const p = ramp(t, T.neu, T.s12); rrect(240, 1470, 600, 50, 25, "#1a2a3a", { lw: 5 }); rrect(240, 1470, 600 * p, 50, 25, "#4aff9a", { lw: 0 }); }
  else comic("AUFSTEHEN ⬆️", 540, 580, 90, -0.04, pop(t, T.s11 + 0.1), "#ffffff"); });
// --- s12: feuern wild durcheinander ---
S(T.s12, T.s13, (t) => { legXray(t, { chaos: t > T.sauber }); glitch(t, t > T.wild ? 0.7 : 0.2); tvStatic(t, t > T.wild ? 0.18 : 0); comic("NICHT SAUBER…", 540, 580, 84, -0.03, pop(t, T.sauber), "#ffffff");
  if (t > T.wild) { comic("⚡ ALLE AUF EINMAL!", 540, 1480, 80, 0.04, pop(t, T.wild), "#ff7ab8"); SHAKE = 0.12; } });
// --- s13: Gehirn versteht Chaos nicht: Kribbeln! Stechen! Ameisen! ---
S(T.s13, T.s14, (t) => { legXray(t, { chaos: 1, ants: ramp(t, T.kribbeln + 0.6, T.kribbeln + 1) }); tvStatic(t, 0.15 + 0.1 * Math.sin(t * 9)); glitch(t, 0.4); comic("😵‍💫", 660, 330, 80, 0, pop(t, T.chaos), "#fff");
  comic("KRIBBELN!", 300, 600, 80, -0.1, pop(t, T.kribbeln), "#ffe14a"); comic("STECHEN!", 760, 820, 80, 0.1, pop(t, T.kribbeln + 0.35), "#ff7ab8"); comic("AMEISEN!", 340, 1080, 80, -0.06, pop(t, T.kribbeln + 0.7), "#7fe8ff"); });
// --- s14: sortiert – Bild wieder klar ---
S(T.s14, T.s15, (t) => { const c = ramp(t, T.sortiert - 0.3, T.klar); legXray(t, { chaos: c < 0.5 }); tvStatic(t, 0.6 * (1 - c)); glitch(t, 0.5 * (1 - c)); comic("⏱️ SEKUNDEN BIS MINUTEN", 540, 580, 62, -0.03, pop(t, T.s14 + 0.1), "#ffffff");
  if (t > T.klar) { comic("📺 BILD KLAR ✔", 540, 1480, 96, 0.04, pop(t, T.klar), "#4aff9a"); WHITE = flash(t, T.klar, 0.3, 0.5); } });
// --- s15: nachts schläft der Arm ein ---
S(T.s15, T.s16, (t) => { head(t, [[T.s15, 0, -560, 0.9], [T.s16, -150, -430, 1.3]]); room(t, {}); bedSide(0); sleeper(t, -10, -360, { armL: { a: 1.4, b: 0.3, h: "open" }, blanketCol: "#5a7ad8" }); zzz(-330, -520, t);
  const a = ramp(t, T.arm - 0.2, T.arm + 0.3); screen(); if (a > 0) { tvStatic(t, a * 0.85, 300, 1060, 380, 220, { label: "ARM 😴", size: 48 }); comic("ARM EINGESCHLAFEN", 540, 640, 70, -0.03, pop(t, T.arm), "#ffe14a"); } });
// --- s16: Musikantenknochen ---
S(T.s16, T.s17, (t) => { const hit = ramp(t, T.musik - 0.2, T.musik + 0.1) * (1 - 0.5 * ramp(t, T.finger + 1, T.s17)); armXray(t, hit);
  if (t > T.musik - 0.2) { comic("BONK!", 590, 820, 110, 0.08, pop(t, T.musik - 0.2), "#ff5a8a"); SHAKE = flash(t, T.musik - 0.2, 0.4, 0.6); } comic("🎵 MUSIKANTENKNOCHEN", 540, 520, 58, -0.03, pop(t, T.musik), "#ffe14a");
  if (t > T.finger) comic("…BIS IN DEN KLEINEN FINGER ⚡", 540, 1450, 56, 0.03, pop(t, T.finger), "#ffffff"); });
// --- s17: Tipp – Zehen wackeln, herumlaufen ---
S(T.s17, T.s18, (t) => { const w = t > T.lauf; head(t, [[T.s17, -150, -480, 1.05], [T.s18, w ? 150 : -150, -480, 1.0]]); gameRoom(t); const x = w ? -150 + (t - T.lauf) * 160 : -150;
  const c = pose({ x, y: 0, s: 1, turn: 0.45, blinkSeed: 3, look: [0.3, 0], smile: 0.9, teeth: 1 }); if (w) walkPose(c, t, 1); else idle(c, t, 3); drawChar(c, CAST.ich); if (!w) emoji("🦶", x + 80, -40, 70, 1, Math.sin(t * 14) * 0.3);
  screen(); comic("💡 TIPP:", 540, 560, 90, -0.04, pop(t, T.s17 + 0.1), "#ffe14a"); if (t > T.zehen) comic("ZEHEN WACKELN 🦶", 540, 1480, 80, 0.03, pop(t, T.zehen), "#ffffff"); if (w) comic("🚶 HERUMLAUFEN", 540, 1600, 80, 0.03, pop(t, T.lauf), "#4aff9a"); });
// --- s18: Fuß schläft nie – nur kurz kein Empfang ---
S(T.s18, T.s19, (t) => { screen(); ctx.fillStyle = "#2a2a3a"; ctx.fillRect(0, 0, W, H); rect(0, 1300, W, 620, "#5a4a42", { lw: 0 });
  const cl = t > T.empf18; crt(560, 1010, 1.35, t, (x, y, w, h) => { if (!cl) tvStatic(t, 1, x, y, w, h); else { rect(x, y, w, h, "#4ac8ff", { lw: 0 }); emoji("🦶", x + w / 2, y + h / 2, 160); } });
  comic("FUSS SCHLÄFT NIE 😴❌", 540, 420, 76, -0.03, pop(t, T.nie), "#ffffff"); if (cl) comic("📶 NUR KURZ KEIN EMPFANG", 540, 1560, 62, 0.03, pop(t, T.empf18), "#4aff9a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); gameRoom(t); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[450, 900], [450, 900], [450, 900], [540, 1000], [540, 900], [540, 1000], [450, 900], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 1000], [540, 900], [540, 1000], [540, 900], [540, 1000], [450, 900], [540, 1000], [450, 900]];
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
