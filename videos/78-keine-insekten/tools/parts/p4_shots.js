// ===== Shots Video 78: Was wäre, wenn es keine Insekten gäbe? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const icecream = (R, AL, AR) => emoji("🍦", AR.w[0], AR.w[1] - 70, 120, 1, -0.2);
const swat = (t) => (c) => { c.armL = { a: -2.2 + 0.6 * Math.sin(t * 14), b: -0.6, h: "open" }; c.armR = { a: 0.6, b: 1.6, h: "fist" }; };
function bugsAll(t, cx, cy, a, n = 18, sp = 900) { for (let k = 0; k < n; k++) buzz(t, BUGS[k % 8], cx + (hash(k, 11) - 0.5) * sp, cy + (hash(k, 12) - 0.5) * sp * 1.6, 40, 80, a, k); }

// --- s0 Hook: Kind regt sich über Mücke auf ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.7); SHAKE = flash(t, 0.05, 0.4, 0.6); const w = t > T.wuensch - 0.3; head(t, w ? [[T.wuensch - 0.3, -150, -470, 1.9], [T.s1, -150, -470, 2.3]] : [[0, -150, -520, 1.0], [T.wuensch - 0.3, -150, -500, 1.3]]); bgPark();
  kid(t, -150, 0, 1, { brow: 1, browUp: w ? -0.5 : 0.6, mo: 0.6, teeth: 1, turn: w ? 0 : 0.25, look: w ? [0, 0] : [0.4, -0.4], extra: icecream, pose: w ? (c) => { c.armL = { a: -0.5, b: -1.8, h: "fist" }; c.armR = { a: 0.5, b: 1.8, h: "fist" }; } : swat(t) });
  buzz(t, "🦟", -60, -620, 120, 70, 1, 1); buzz(t, "🐝", 60, -420, 90, 70, t > 0.6 ? 1 : 0, 2);
  screen(); comic(w ? "😤 ICH WÜNSCHTE…" : "IIIH! 🦟", 540, 640, 100, -0.05, pop(t, w ? T.wuensch - 0.3 : 0.2), w ? "#ff5a5a" : "#ffffff"); if (w) comic("KEINE INSEKTEN!", 540, 1560, 90, 0.04, pop(t, T.wuensch + 0.5), "#ffe14a"); });
// --- s1: Puff – alle weg ---
S(T.s1, T.s2, (t) => { const u = clamp((t - T.puff) / 0.7), g = t > T.welt - 0.2; if (!g) { screen(); ctx.fillStyle = "#b6cfd8"; ctx.fillRect(0, 0, W, H); if (u <= 0) bugsAll(t, 540, 1000, 1, 24, 900); else for (let k = 0; k < 24; k++) puffCloud(540 + (hash(k, 11) - 0.5) * 900, 1000 + (hash(k, 12) - 0.5) * 1440, u, 1.3);
    sparkles(540, 1000, 500, t, ramp(t, T.puff - 0.3, T.puff)); comic("PUFF! 💨", 540, 640, 120, -0.05, pop(t, T.puff), "#ffffff"); WHITE = flash(t, T.puff, 0.4, 0.8); SHAKE = flash(t, T.puff, 0.4, 0.5); }
  else { screen(); ctx.fillStyle = "#0a0c1a"; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 60; k++) ell(hash(k, 1) * W, hash(k, 2) * H, 3, 3, "#fff", { lw: 0 }); emoji("🌍", 540, 1000, 520, 1, t * 0.3); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + t; puffCloud(540 + Math.cos(a) * 330, 1000 + Math.sin(a) * 330, (t * 1.2 + k / 8) % 1, 0.8); }
    comic("🌍 ÜBERALL WEG", 540, 640, 96, -0.04, pop(t, T.welt), "#ffe14a"); } });
// --- s2: keine Mücken, Wespen, Kakerlaken – perfekt? ---
S(T.s2, T.s3, (t) => { if (t < T.perfekt - 0.2) { screen(); ctx.fillStyle = "#2a3048"; ctx.fillRect(0, 0, W, H); const I = [["🦟", T.s2 + 0.1], ["🐝", T.wespen], ["🪳", T.kakerlaken]];
    I.forEach(([e, t0], k) => { const y = 560 + k * 380, a = pop(t, t0); emoji(e, 540, y, 230, a); if (t > t0 + 0.35) comic("❌", 540, y, 220, 0, pop(t, t0 + 0.35), "#ff3a3a"); }); }
  else { head(t, [[T.perfekt - 0.2, -150, -520, 1.0], [T.s3, -100, -540, 0.85]]); bgPark(); kid(t, -150, 0, 1, { smile: 1, teeth: 1, open: 0.08, extra: icecream, pose: (c) => { c.armL = { a: -2.6, b: -0.5, h: "open" }; } }); sparkles(-150, -500, 300, t, 0.6);
    screen(); comic("PERFEKT?! 😎", 540, 640, 110, -0.04, pop(t, T.perfekt), "#ffe14a"); } });
// --- s3: Tag 1 – wichtigstes Teil fehlt ---
S(T.s3, T.s4, (t) => { if (t < T.teil - 0.2) { head(t, [[T.s3, 0, -620, 0.6], [T.teil, 0, -600, 0.7]]); meadow(t); kid(t, 300, 0, 0.9, { smile: 0.9, turn: -0.3 }); screen(); comic("TAG 1: RUHE 😌", 540, 640, 90, -0.04, pop(t, T.s3 + 0.2), "#ffffff"); }
  else { screen(); ctx.fillStyle = "#2a3048"; ctx.fillRect(0, 0, W, H); const u = ramp(t, T.teil, T.teil + 0.8);
    for (let k = 0; k < 9; k++) { const x = 290 + (k % 3) * 250, y = 760 + Math.floor(k / 3) * 250, miss = k === 7; rrect(x - 115 + (miss ? 0 : 0), y - 115 + (miss ? 900 * u * u : 0), 230, 230, 24, miss ? "#ffd24a" : "#7ac85a", { lw: 8 }); emoji(miss ? "🐞" : ["🌳", "🐦", "🌸", "🐸", "🍎", "🦊", "🐟", "", "🌾"][k], x, y + (miss ? 900 * u * u : 0), 110); }
    comic("🧩 WICHTIGSTES TEIL", 540, 520, 84, -0.04, pop(t, T.teil), "#ffe14a"); } });
// --- s4: niemand hätte sich das gewünscht ---
S(T.s4, T.s5, (t) => { head(t, [[T.s4, -150, -480, 1.5], [T.s5, -150, -470, 2.1]]); bgPark({ evening: 1 }); kid(t, -150, 0, 1, { smile: -0.3, brow: 0.6, browUp: 1, look: [0.5, -0.4] }); DARK = 0.35 * ramp(t, T.s4, T.s5);
  screen(); comic("OH OH… 😬", 540, 640, 100, -0.04, pop(t, T.niemand), "#ff9a5a"); });
// --- s5: unsichtbare Arbeiter, keiner hat Dienst ---
S(T.s5, T.s6, (t) => { screen(); ctx.fillStyle = "#3a4a6a"; ctx.fillRect(0, 0, W, H); const off = t > T.dienst - 0.1; rrect(140, 560, 800, 900, 30, "#f4e8c8", { lw: 9 }); text("INSEKTEN GmbH", 540, 650, 64, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  const J = [["🐝", "BESTÄUBEN"], ["🪲", "AUFRÄUMEN"], ["🐜", "BODEN"], ["🦋", "FUTTER"]]; J.forEach(([e, l], k) => { const y = 790 + k * 165; emoji(off ? "" : e, 270, y, 100); text(l, 590, y, 52, { font: "Nunito", weight: "900", fill: off ? "#b0a890" : "#3a6a3a" }); if (off) comic("FREI", 820, y, 50, 0.1, pop(t, T.dienst + k * 0.1), "#ff5a5a"); });
  comic("UNSICHTBARE ARBEITER 👷", 540, 470, 54, -0.03, pop(t, T.arbeiter), "#ffe14a"); if (off) comic("KEINER HAT DIENST", 540, 1620, 80, 0.03, pop(t, T.dienst), "#ff5a5a"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { screen(); ctx.fillStyle = "#3a2a3a"; ctx.fillRect(0, 0, W, H); ["🍕", "🍫", "🍓", "🍎", "☕"].forEach((e, k) => { const a = k / 5 * Math.PI * 2 + t * 0.8; emoji(e, 540 + Math.cos(a) * 300, 980 + Math.sin(a) * 300, 150, pop(t, T.s6 + 0.1 + k * 0.1)); }); emoji("😳", 540, 980, 200, pop(t, T.essen6));
  comic("DEIN LIEBLINGSESSEN", 540, 560, 74, -0.04, pop(t, T.essen6), "#ffe14a"); });
// --- s7: Blumen warten auf Bienen ---
S(T.s7, T.s8, (t) => { const sad = ramp(t, T.niemand7 - 0.3, T.niemand7 + 0.5); head(t, [[T.s7, 0, -260, 1.5], [T.s8, 200, -260, 2.0]]); meadow(t, { sad });
  screen(); comic("🌸 WARTEN…", 540, 640, 96, -0.04, pop(t, T.s7 + 0.2), "#ffffff"); emoji("⏰", 900, 900, 130, pop(t, T.s7 + 0.4), Math.sin(t * 12) * 0.2); if (t > T.bienen) comic("🐝 ?", 300, 1500, 130, -0.06, pop(t, T.bienen), "#ffe14a"); });
// --- s8: keine Früchte ---
S(T.s8, T.s9, (t) => { head(t, [[T.s8, 0, -700, 0.7], [T.s9, 0, -650, 0.85]]); bgPark(); const u = ramp(t, T.fruechte, T.aepfel + 1.2); for (const x of [-450, 0, 450]) { tree(x, -150, 1.6); for (let k = 0; k < 5; k++) emoji(["🍎", "🍓", "🍒"][(x / 450 + 1) | 0], x - 120 + k * 60, -700 + (k % 2) * 80, 70, 1 - u); }
  screen(); comic("KEINE FRÜCHTE", 540, 640, 96, -0.04, pop(t, T.fruechte), "#ff5a5a"); if (t > T.aepfel) { ["🍎", "🍓", "🍒"].forEach((e, k) => { emoji(e, 300 + k * 240, 1500, 130, pop(t, T.aepfel + k * 0.35)); comic("❌", 300 + k * 240, 1500, 120, 0, pop(t, T.aepfel + k * 0.35 + 0.2), "#ff3a3a"); }); } });
// --- s9: Schokolade weg ---
S(T.s9, T.s10, (t) => { if (t < T.weg - 0.2) { screen(); ctx.fillStyle = "#4a2a1a"; ctx.fillRect(0, 0, W, H); const z = 1 + 0.5 * ramp(t, T.kakao, T.weg); ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); emoji("🌺", 0, 0, 360); buzz(t, "🦟", 0, -40, 80, 50 / z, ramp(t, T.muecken9, T.muecken9 + 0.3)); ctx.restore();
    comic("🍫 SCHOKOLADE?", 540, 560, 96, -0.04, pop(t, T.s9 + 0.1), "#ffe14a"); if (t > T.kakao) comic("KAKAOBLÜTE", 540, 1400, 80, 0.03, pop(t, T.kakao), "#ffffff"); if (t > T.muecken9) comic("NUR MINI-MÜCKEN 🦟", 540, 1560, 70, -0.03, pop(t, T.muecken9), "#ff9ad8"); }
  else { head(t, [[T.weg - 0.2, -150, -470, 1.8], [T.s10, -150, -470, 2.1]]); bgPark(); kid(t, -150, 0, 1, { brow: 1, browUp: 1, open: 1.5, mo: 1, teeth: 1, turn: 0, pose: (c) => { c.armL = { a: -0.4, b: -2.6, h: "open" }; c.armR = { a: 0.4, b: 2.6, h: "open" }; } });
    screen(); comic("SCHOKOLADE WEG 😱", 540, 1500, 70, 0.04, pop(t, T.weg), "#ff5a5a"); SHAKE = flash(t, T.weg, 0.5, 0.6); } });
// --- s10: Vögel finden kein Futter ---
S(T.s10, T.s11, (t) => { const q = ramp(t, T.still - 0.3, T.still + 0.4); head(t, [[T.s10, 0, -150, 1.4], [T.s11, 0, -120, 1.8]]); ctx.fillStyle = "#9fd0f0"; ctx.fillRect(-3000, -3000, 6000, 3200); for (let k = 0; k < 4; k++) ell(-500 + k * 350, -500, 260, 200, "#5a9a3a", { lw: 5 });
  nest(t, 0, 0, 1, 0, q); emoji("🐦", 300 - 40 * q, -230, 150, 1, -0.2); text("…", 380, -320, 80, { font: "Nunito", weight: "900", fill: "#1a0f10" });
  screen(); comic("HUNGER 🐦", 540, 640, 96, -0.04, pop(t, T.woche2), "#ffffff"); if (t > T.still) comic("🔇 STILL", 540, 1560, 100, 0.03, pop(t, T.still), "#9adfff"); });
// --- s11: Kette bricht ---
S(T.s11, T.s12, (t) => { screen(); ctx.fillStyle = "#2a3048"; ctx.fillRect(0, 0, W, H); const C = ["🐞", "🐸", "🦇", "🐟", "🦅"]; C.forEach((e, k) => { const t0 = T.s11 + 0.4 + k * 0.55, f = ramp(t, t0, t0 + 0.4); ctx.save(); ctx.translate(180 + k * 180, 1050); ctx.rotate(f * 1.3); rrect(-40, -260, 80, 260, 12, "#e8e0c8", { lw: 6 }); ctx.restore(); emoji(e, 180 + k * 180, 700, 110, k === 0 ? 0.3 : 1 - 0.6 * f); });
  for (let k = 0; k < 4; k++) { const br = t > T.kette + k * 0.3; text(br ? "⛓️‍💥" : "⛓️", 270 + k * 180, 1250, 60, {}); }
  comic("ALLE HUNGERN", 540, 560, 90, -0.04, pop(t, T.s11 + 0.2), "#ff5a5a"); if (t > T.kette) comic("KETTENREAKTION 💥", 540, 1520, 68, 0.03, pop(t, T.kette), "#ffe14a"); });
// --- s12: richtig eklig ---
S(T.s12, T.s13, (t) => { head(t, [[T.s12, -150, -470, 1.5], [T.s13, -150, -470, 2.2]]); bgPark(); kid(t, -150, 0, 1, { green: 1, brow: 0.8, mo: 0.4, smile: -0.6, turn: 0, pose: (c) => { c.armR = { a: 0.6, b: 2.4, h: "open" }; } });
  screen(); comic("🤢 EKLIG…", 540, 640, 110, -0.04, pop(t, T.s12 + 0.1), "#7ac83a"); });
// --- s13: Aufräumtrupp ---
S(T.s13, T.s14, (t) => { head(t, [[T.s13, 0, -300, 1.1], [T.s14, 150, -300, 1.3]]); bgPark(); const r = (t * 60) % 400;
  ell(-300 + r, -60, 70, 70, "#6a4a2a", { lw: 6 }); emoji("🪲", -400 + r, -60, 100); emoji("🦴", 250, -40, 120); for (let k = 0; k < 3; k++) buzz(t, "🪰", 250, -100, 70, 50, 1, k); for (let k = 0; k < 6; k++) emoji("🍂", 500 + k * 60, -20 - (k % 2) * 30, 60); emoji("🐜", 520 + (t * 80) % 200, -30, 50);
  screen(); comic("DIE MÜLLABFUHR 🧹", 540, 640, 86, -0.04, pop(t, T.s13 + 0.2), "#ffe14a"); if (t > T.kot) comic("💩 🦴 🍂", 540, 1560, 100, 0.03, pop(t, T.kot), "#ffffff"); });
// --- s14: alles bleibt liegen, stinkt ---
S(T.s14, T.s15, (t) => { const n = Math.floor(3 + 12 * ramp(t, T.liegen, T.stinkt)); head(t, [[T.s14, 0, -500, 0.8], [T.s15, -100, -480, 1.05]]); bgPark(); for (let k = 0; k < n; k++) poop(-900 + hash(k, 21) * 1800, 40 + hash(k, 22) * 100, 0.7, t + k, t > T.stinkt ? 1 : 0.3);
  kid(t, -100, 0, 1, { green: ramp(t, T.stinkt - 0.3, T.stinkt), brow: 0.8, smile: -0.5, pose: (c) => { c.armR = { a: 0.9, b: 2.6, h: "fist" }; } });
  screen(); comic("BLEIBT LIEGEN… 📆", 540, 640, 84, -0.04, pop(t, T.liegen), "#ffffff"); if (t > T.stinkt) { comic("ES STINKT! 🤮", 540, 1560, 100, 0.04, pop(t, T.stinkt), "#7ac83a"); } });
// --- s15: Boden wird hart ---
S(T.s15, T.s16, (t) => { soil(t, ramp(t, T.boden, T.wuehlt + 0.5)); screen(); comic("DER BODEN", 540, 520, 90, -0.04, pop(t, T.boden), "#ffffff"); if (t > T.wuehlt) comic("HART & TROCKEN", 540, 1700, 80, 0.03, pop(t, T.wuehlt), "#ff9a5a"); });
// --- s16: leere Supermarkt-Regale ---
S(T.s16, T.s17, (t) => { head(t, [[T.s16, 0, -900, 0.6], [T.s17, -100, -700, 0.85]]); shelves(t, ramp(t, T.regale, T.weg16 + 0.3) * 0.75); kid(t, -100, 0, 1, { brow: 0.7, browUp: 1, smile: -0.4, look: [0.3, -0.5] });
  screen(); if (t < T.weg16) comic("🛒 MONATE SPÄTER", 540, 1560, 80, -0.04, pop(t, T.s16 + 0.2), "#ffffff"); else comic("OBST: WEG", 540, 1560, 96, 0.03, pop(t, T.weg16), "#ff5a5a"); });
// --- s17: Natur bricht zusammen (Turm) ---
S(T.s17, T.s18, (t) => { const pull = ramp(t, T.s17 + 0.5, T.zusammen - 0.3), fall = ramp(t, T.zusammen - 0.3, T.zusammen + 0.6); head(t, [[T.s17, 0, -500, 0.9], [T.s18, 0, -450, 1.0]]); ctx.fillStyle = "#2a3048"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#4a4058", 0);
  jenga(t, fall, pull); emoji("👋", -380 - 1400 * pull, -110, 120); SHAKE = flash(t, T.zusammen, 0.6, 0.8);
  screen(); comic("🔬 FORSCHER SAGEN:", 540, 640, 80, -0.04, pop(t, T.s17 + 0.1), "#ffffff"); if (t > T.zusammen) comic("ALLES BRICHT ZUSAMMEN", 540, 1560, 58, 0.03, pop(t, T.zusammen), "#ff5a5a"); });
// --- s18: Insekten zurück – Mücke darf bleiben ---
S(T.s18, T.s19, (t) => { const back = t > T.zurueck + 0.4, b = t > T.sticht; head(t, b ? [[T.sticht, -150, -470, 1.7], [T.s19, -150, -470, 2.0]] : [[T.s18, -150, -520, 1.0], [T.sticht, -150, -500, 1.2]]); meadow(t);
  kid(t, -150, 0, 1, { smile: b ? 0.6 : 0.2, brow: b ? 0 : 0.5, browUp: 1, mo: b ? 0 : 0.7, teeth: b ? 1 : 0, turn: b ? 0 : 0.25, pose: (c) => { if (!b) { c.armL = { a: -2.6, b: -0.4, h: "open" }; c.armR = { a: 2.6, b: 0.4, h: "open" }; } } });
  if (back) for (let k = 0; k < 10; k++) buzz(t, ["🦋", "🐝", "🐞"][k % 3], -150 + (hash(k, 31) - 0.5) * 1200, -700 + (hash(k, 32) - 0.5) * 500, 60, 70, pop(t, T.zurueck + 0.4 + k * 0.08), k);
  if (b) { buzz(t, "🦟", -110, -520, 30, 60, 1, 5); emoji("❤️", 60, -700, 100, pop(t, T.bleiben)); }
  screen(); comic(b ? "OKAY… DU DARFST BLEIBEN 🦟" : "ZURÜCK! 🙏", 540, 640, b ? 64 : 110, -0.04, pop(t, b ? T.bleiben : T.zurueck), b ? "#ffe14a" : "#ffffff"); sparkles(540, 900, 400, t, flash(t, T.zurueck + 0.3, 1.0)); WHITE = flash(t, T.zurueck + 0.3, 0.4, 0.6); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); meadow(t); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); for (let k = 0; k < 4; k++) buzz(t, "🦋", -150 + (k - 1.5) * 300, -800, 60, 70, 1, k); });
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
