// ===== Shots Video 73: Warum gähnen wir – und warum steckt es an? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const ROW = [CAST.ich, CAST.tim, CAST.lisa, CAST.max, CAST.emma];
// Klasse: Gähnen springt von links nach rechts über (Dominoeffekt) ab t0
function chain(t, t0, gap = 0.55, o = {}) { ROW.forEach((c, k) => person(t, -800 + k * 400, c, { seed: k + 2, turn: 0.1 * (2 - k), yawn: yawnU(t, t0 + k * gap, 1.5), look: [k < 2 ? 0.4 : -0.4, 0.1], s: 0.95 })); }

// --- s0 Hook: Kind gähnt direkt in die Kamera ---
S(0, T.s1, (t) => { head(t, [[0, 0, -560, 1.25], [T.s1, 0, -540, 1.55]]); classroom(t); kid(t, 0, 0, 1, { turn: lerp(0.7, 0, ramp(t, 0.1, 0.6)), look: [0, 0.1], pose: yawnPose(yawnU(t, T.gaehnen0 - 0.3, 1.8)) });
  screen(); ctx.save(); bob(t, 0.6); rect(-40, 1480, W + 80, 500, "#c89a6a", { lw: 9 }); rect(380, 1560, 300, 260, "#fff", { lw: 6, rot: -0.05 }); for (let k = 0; k < 5; k++) line([[410, 1610 + k * 40], [650, 1600 + k * 40]], { lw: 4, stroke: "#8aa0c8" });
  egoArm(120, 2100, 300, 1640, { sleeve: "#ff8a3a" }); egoArm(980, 2100, 760, 1640, { sleeve: "#ff8a3a" }); line([[730, 1600], [640, 1700]], { lw: 16, stroke: "#ffcc2a" }); ctx.restore();
  comic("ACHTUNG ⚠️", 540, 640, 96, -0.04, pop(t, 0.2), "#ff5a5a"); if (t > T.wetten) comic("WETTEN? 😏", 540, 1360, 100, 0.04, pop(t, T.wetten), "#ffe14a"); });
// --- s1: jeder gähnt, 5–10× am Tag ---
S(T.s1, T.s2, (t) => { head(t, [[T.s1, 0, -620, 0.62], [T.s2, 0, -560, 0.72]]); classroom(t); chain(t, T.s1 + 0.4, 0.35);
  screen(); comic("JEDER GÄHNT", 540, 640, 90, -0.04, pop(t, T.s1 + 0.2), "#ffffff"); if (t > T.tag) comic("5–10× AM TAG", 540, 1540, 96, 0.03, pop(t, T.tag), "#ffe14a"); });
// --- s2: warum? und warum steckt es an? ---
S(T.s2, T.s3, (t) => { head(t, [[T.s2, -150, -520, 1.2], [T.s3, -150, -520, 1.45]]); bgPark(); kid(t, -150, 0, 1, { brow: 0.6, browUp: 1, look: [0.3, -0.4], smile: 0, pose: (c) => { c.armR = { a: 1.2, b: 2.4, h: "point" }; } });
  screen(); comic("WARUM? 🤔", 540, 640, 120, -0.05, pop(t, T.warum), "#ffffff"); if (t > T.steckt) comic("…UND WARUM STECKT ES AN? 🦠", 540, 1520, 50, 0.03, pop(t, T.steckt), "#ff7ab8"); });
// --- s3: Sauerstoff-Theorie ---
S(T.s3, T.s4, (t) => { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); const k = ramp(t, T.sauer - 0.2, T.sauer + 0.5);
  ctx.save(); ctx.translate(540, 1000); ctx.scale(k, k); rrect(-130, -360, 260, 620, 120, "#5ab8ff", { lw: 9 }); rect(-50, -440, 100, 90, "#8a8a92", { lw: 7 }); text("O₂", 0, -60, 150, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore();
  comic("ZU WENIG SAUERSTOFF?", 540, 640, 64, -0.04, pop(t, T.sauer), "#7fe8ff"); if (t > T.logisch) comic("KLINGT LOGISCH 👍", 540, 1560, 80, 0.03, pop(t, T.logisch), "#ffffff"); });
// --- s4: Test – mehr Sauerstoff, trotzdem gegähnt ---
S(T.s4, T.s5, (t) => { head(t, [[T.s4, 100, -560, 0.85], [T.s5, 0, -540, 1.0]]); classroom(t); const g = ramp(t, T.getestet - 0.2, T.getestet + 0.3);
  person(t, 450, CAST.arzt, { seed: 11, turn: -0.3, look: [-0.4, 0], pose: (c) => { c.armL = { a: -0.6, b: -1.2, h: "point" }; } }); ctx.save(); ctx.globalAlpha = g; rrect(650, -620, 130, 320, 60, "#5ab8ff", { lw: 7 }); text("O₂", 715, -460, 70, { font: "Nunito", weight: "900", fill: "#fff" }); ctx.restore();
  person(t, -250, CAST.ich, { seed: 3, turn: 0.3, yawn: yawnU(t, T.trotzdem - 0.2, 1.7) }); emoji("🫧", -120, -620, 90, g);
  screen(); comic("🔬 GETESTET", 540, 640, 90, -0.04, pop(t, T.getestet), "#ffffff"); if (t > T.trotzdem) comic("TROTZDEM GEGÄHNT 🥱", 540, 1540, 76, 0.03, pop(t, T.trotzdem), "#ff7ab8"); });
// --- s5: Theorie falsch – Wahrheit verrückter ---
S(T.s5, T.s6, (t) => { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 950); rrect(-130, -360, 260, 620, 120, "#5ab8ff", { lw: 9 }); text("O₂", 0, -60, 150, { font: "Nunito", weight: "900", fill: "#ffffff" }); ctx.restore();
  if (t > T.falsch) { comic("❌", 540, 950, 520, 0, pop(t, T.falsch), "#ff3a3a"); comic("FALSCH!", 540, 560, 120, -0.05, pop(t, T.falsch + 0.1), "#ff5a5a"); SHAKE = flash(t, T.falsch, 0.4, 0.5); }
  if (t > T.verrueckt) comic("DIE WAHRHEIT IST VERRÜCKTER 👀", 540, 1560, 54, 0.03, pop(t, T.verrueckt), "#ffe14a"); });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, 0, -560, 0.72], [T.s7, 0, -560, 1.0]]); classroom(t); chain(t, 99); screen(); emoji("🐾", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("WELCHES TIER?", 540, 640, 90, -0.04, pop(t, T.teaser), "#ffe14a"); comic("…AM ENDE 👀", 540, 1540, 90, 0.04, pop(t, T.teaser + 0.5), "#ffffff"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Gähnen kühlt das Gehirn – Ventilator ---
S(T.s7, T.s8, (t) => { headCut(t, 1 - ramp(t, T.kuehlt, T.kuehlt + 2.5) * 0.7, {}); comic("🧠 KÜHLUNG!", 540, 560, 100, -0.04, pop(t, T.kuehlt), "#7fe8ff");
  if (t > T.ventilator) { ctx.save(); ctx.translate(260, 700); ctx.rotate(t * 12); emoji("🌀", 0, 0, 160); ctx.restore(); comic("WIE EIN VENTILATOR", 540, 1620, 70, 0.03, pop(t, T.ventilator), "#ffffff"); } });
// --- s8: Mund auf, kühle Luft, Kiefer pumpt Blut ---
S(T.s8, T.s9, (t) => { const m = ramp(t, T.mund - 0.3, T.mund + 0.3); headCut(t, 0.6 - 0.4 * ramp(t, T.luft, T.s9), { mouth: m, air: t > T.luft, blood: t > T.blut });
  comic("MUND AUF 😮", 540, 560, 96, -0.04, pop(t, T.mund), "#ffffff"); if (t > T.luft) comic("❄️ KÜHLE LUFT", 300, 1640, 64, -0.03, pop(t, T.luft), "#7fe8ff"); if (t > T.blut) comic("🩸 FRISCHES BLUT ⬆️", 760, 1720, 58, 0.03, pop(t, T.blut), "#ff7ab8"); });
// --- s9: Gehirn wie Computer – zu warm = langsam → müde/Langeweile ---
S(T.s9, T.s10, (t) => { if (t < T.muede - 0.3) { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); emoji("💻", 540, 980, 420); const hot = ramp(t, T.warm - 0.3, T.warm + 0.5);
    for (let k = 0; k < 3; k++) emoji("🔥", 380 + k * 160, 760 - Math.sin(t * 8 + k) * 20, 90, hot); if (hot > 0) { rrect(300, 1250, 480, 40, 20, "#1a2a3a", { lw: 5 }); rrect(300, 1250, 480 * (0.2 + 0.05 * Math.sin(t * 2)), 40, 20, "#ffd24a", { lw: 0 }); text("LÄDT… 🐌", 540, 1350, 50, { font: "Nunito", weight: "900", fill: "#ffffff" }); }
    comic("GEHIRN = COMPUTER", 540, 560, 84, -0.04, pop(t, T.computer), "#7fe8ff"); }
  else { head(t, [[T.muede - 0.3, 0, -560, 0.72], [T.s10, 0, -560, 0.8]]); classroom(t); chain(t, T.muede, 0.3); screen(); comic("MÜDE 😴  LANGWEILIG 😐", 540, 1540, 66, 0.03, pop(t, T.muede), "#ffe14a"); } });
// --- s10: eiskalte Luft → seltener gähnen ---
S(T.s10, T.s11, (t) => { head(t, [[T.s10, -150, -520, 1.1], [T.s11, -150, -480, 1.3]]); ctx.fillStyle = "#cfe6f5"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#f4f8fc", 0);
  for (let k = 0; k < 30; k++) { const u = (t * 0.25 + hash(k, 1)) % 1; ell(-900 + hash(k, 2) * 1800, -1500 + u * 1600, 9, 9, "#ffffff", { lw: 2, stroke: "#9ab8d8" }); }
  kid(t, -150, 0, 1, { smile: 0.6, pose: (c) => { c.armL = { a: -0.6, b: -1.6, h: "fist" }; c.armR = { a: 0.6, b: 1.6, h: "fist" }; } }); screen(); comic("❄️ EISKALT", 540, 640, 100, -0.04, pop(t, T.eiskalt), "#3a8ad8");
  if (t > T.seltener) comic("WENIGER GÄHNEN ⬇️", 540, 1540, 84, 0.03, pop(t, T.seltener), "#ffffff"); });
// --- s11: das große Rätsel: Warum steckt Gähnen an? ---
S(T.s11, T.s12, (t) => { screen(); ctx.fillStyle = "#2a1a3a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + t * 0.6; emoji("🥱", 540 + Math.cos(a) * 330, 980 + Math.sin(a) * 330, 110, pop(t, T.s11 + k * 0.12)); }
  comic("?", 540, 980, 260, 0, pop(t, T.raetsel), "#ffe14a"); comic("DAS GROSSE RÄTSEL", 540, 600, 70, -0.04, pop(t, T.raetsel), "#ffffff"); comic("WARUM STECKT ES AN?", 540, 1560, 74, 0.03, pop(t, T.raetsel + 0.4), "#ff7ab8"); });
// --- s12: sehen, hören, sogar lesen ---
S(T.s12, T.s13, (t) => { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); const I = [["👀", "SEHEN", T.sehen], ["👂", "HÖREN", T.hoeren], ["📱", "LESEN", T.lesen]];
  I.forEach(([e, l, t0], k) => { const a = pop(t, t0), y = 660 + k * 360; emoji(e, 330, y, 170, a); comic(l, 700, y, 90, -0.03, a, "#ffe14a"); });
  if (t > T.lesen + 0.4) { ctx.fillStyle = "#2a2a3a"; ctx.fillRect(0, 0, W, H); ctx.save(); bob(t); const z = 1 + 0.15 * ramp(t, T.lesen + 0.4, T.s13); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
    rrect(300, 520, 480, 900, 50, "#111", { lw: 9 }); rect(330, 590, 420, 760, "#f4f4f8", { lw: 0 }); for (let k = 0; k < 6; k++) text(k % 2 ? "🥱 gähnen…" : "gähnen… gähnen…", 540, 680 + k * 110, 44, { font: "Nunito", weight: "900", fill: "#1a0f10" });
    egoArm(60, 2000, 330, 1250, { sleeve: "#ff8a3a" }); egoArm(1020, 2000, 750, 1250, { sleeve: "#ff8a3a" }); ctx.restore(); comic("SO WIE JETZT 😏", 540, 1600, 84, 0.03, pop(t, T.lesen + 0.5), "#ff7ab8"); } });
// --- s13: Mitgefühl – wir spiegeln andere ---
S(T.s13, T.s14, (t) => { head(t, [[T.s13, 0, -560, 0.95], [T.s14, 0, -520, 1.1]]); bgPark(); const y1 = yawnU(t, T.mitgefuehl - 0.4, 1.6), y2 = yawnU(t, T.spiegeln - 0.2, 1.6);
  person(t, -300, CAST.tim, { seed: 4, turn: 0.35, look: [0.5, 0], yawn: y1 }); person(t, 300, CAST.ich, { seed: 3, turn: -0.35, look: [-0.5, 0], yawn: y2 }); emoji("💞", 0, -760, 120, pop(t, T.mitgefuehl));
  screen(); comic("MITGEFÜHL 💞", 540, 640, 96, -0.04, pop(t, T.mitgefuehl), "#ff7ab8"); if (t > T.spiegeln) comic("🪞 WIR SPIEGELN", 540, 1540, 84, 0.03, pop(t, T.spiegeln), "#7fe8ff"); });
// --- s14: Familie/Freunde stärker als Fremde ---
S(T.s14, T.s15, (t) => { head(t, [[T.s14, -200, -560, 0.8], [T.s15, 200, -560, 0.8]]); bgPark(); const f = T.familie;
  person(t, -600, CAST.oma, { seed: 6, turn: 0.2, yawn: yawnU(t, f + 0.4, 1.5) }); person(t, -250, CAST.ich, { seed: 3, turn: 0.1, yawn: yawnU(t, f, 1.5) }); person(t, 600, CAST.kalle, { seed: 8, turn: -0.3, smile: 0, yawn: yawnU(t, T.fremden + 0.2, 1.2) * 0.25 });
  line([[-250, -900], [-600, -900]], { lw: 22, stroke: "#ff7ab8" }); ctx.save(); ctx.setLineDash([20, 26]); line([[-250, -900], [600, -900]], { lw: 7, stroke: "#8a8a92", alpha: ramp(t, T.fremden - 0.3, T.fremden) }); ctx.restore();
  screen(); comic("FAMILIE & FREUNDE 💪", 540, 640, 64, -0.04, pop(t, T.familie), "#ff7ab8"); if (t > T.fremden) comic("FREMDE: KAUM", 540, 1560, 84, 0.03, pop(t, T.fremden), "#9aa0aa"); });
// --- s15: Kinder erst mit 4–5 Jahren ---
S(T.s15, T.s16, (t) => { head(t, [[T.s15, 0, -460, 1.0], [T.s16, 0, -420, 1.2]]); bgPark(); person(t, -280, CAST.ich, { seed: 3, turn: 0.3, yawn: yawnU(t, T.s15 + 0.2, 1.6) });
  person(t, 260, CAST.lisa, { s: 0.6, seed: 9, turn: -0.3, smile: 0.9, look: [-0.4, 0] }); emoji("🤷", 260, -420, 80, pop(t, T.s15 + 1.2));
  screen(); if (t > T.vier) { emoji("🎂", 760, 900, 150, pop(t, T.vier)); comic("ERST AB 4–5 JAHREN", 540, 640, 78, -0.04, pop(t, T.vier), "#ffe14a"); } });
// --- s16: Hunde gähnen mit ---
S(T.s16, T.s17, (t) => { head(t, [[T.s16, 0, -420, 1.0], [T.s17, 150, -360, 1.25]]); bgPark(); person(t, -250, CAST.ich, { seed: 3, turn: 0.3, yawn: yawnU(t, T.hunde - 0.5, 1.5) });
  const dy = yawnU(t, T.hunde + 0.7, 1.4); emoji("🐕", 330, -170, 300, 1, 0); if (dy > 0) { ell(400, -200, 30 * dy, 34 * dy, "#3a1a1a", { lw: 4 }); emoji("🥱", 430, -440, 90, dy); }
  screen(); comic("🐶 SOGAR HUNDE!", 540, 640, 96, -0.04, pop(t, T.hunde), "#ffe14a"); });
// --- s17: Babys gähnen im Bauch ---
S(T.s17, T.s18, (t) => { ultrasound(t, yawnU(t, T.bauch, 1.8)); comic("IM BAUCH 🤰", 540, 1560, 96, -0.04, pop(t, T.bauch - 0.3), "#9adfff"); if (t > T.geburt) comic("SCHON VOR DER GEBURT", 540, 1700, 60, 0.03, pop(t, T.geburt), "#ffffff"); });
// --- s18: Hast du gegähnt? → Kommentare ---
S(T.s18, T.s19, (t) => { head(t, [[T.s18, -150, -560, 1.3], [T.s19, -150, -560, 1.7]]); bgPark(); kid(t, -150, 0, 1, { turn: 0, look: [0, 0.1], smile: 0.8, teeth: 1, pose: (c) => { c.armR = { a: 0.9, b: 2.0, h: "point" }; } });
  screen(); comic("HAST DU GEGÄHNT? 🥱", 540, 640, 66, -0.04, pop(t, T.s18 + 0.2), "#ffe14a"); if (t > T.kommentare) comic("💬 SCHREIB'S UNTEN REIN!", 540, 1540, 66, 0.03, pop(t, T.kommentare), "#ffffff"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); bgPark(); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[450, 900], [540, 900], [450, 900], [540, 1000], [540, 900], [540, 1000], [540, 900], [540, 1000], [540, 1000], [540, 1000], [450, 900], [540, 1000], [540, 1000], [540, 900], [540, 900], [540, 900], [540, 900], [540, 1000], [450, 900], [450, 900]];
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
