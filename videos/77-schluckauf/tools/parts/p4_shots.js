// ===== Shots Video 77: Warum bekommst du Schluckauf? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const hk = (t, L) => (c) => hickPose(hickU(t, L))(c);
const holding = (e) => (R, AL, AR) => emoji(e, AR.w[0], AR.w[1] - 40, 110);
function tunnel(t, u) { screen(); ctx.fillStyle = "#0a2a3a"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 960); ctx.rotate(t * 2 * (0.3 + u)); for (let k = 0; k < 18; k++) { ctx.rotate(0.35); ell(0, 0, 900 - k * 48, 900 - k * 48, k % 2 ? "#1a6a7a" : "#2a8aa8", { lw: 0, alpha: 0.8 }); } ctx.restore(); }

// --- s0 Hook: Hick! … Kaulquappen? ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.7); SHAKE = flash(t, 0.05, 0.4, 0.6); const L = [0.5, 1.4, 2.3]; if (t < T.kaul0 - 0.2) { head(t, [[0, -150, -500, 1.3], [T.kaul0, -150, -480, 1.7]]); kitchen(t); kid(t, -150, 0, 1, { turn: 0, look: [0, 0.1], brow: 0.5, pose: hk(t, L) }); screen(); hickText(t, 540, 1500, L); }
  else { pond(t); tadpole(t, 540 + 60 * Math.sin(t * 2), 980, 2.2, 0.1 * Math.sin(t * 3)); comic("KAULQUAPPEN?! 🐸", 540, 640, 80, -0.04, pop(t, T.kaul0), "#ffe14a"); } });
// --- s1: zu schnell essen, Cola, lachen → Hick ---
S(T.s1, T.s2, (t) => { const ph = t < T.cola - 0.1 ? 0 : t < T.lachst - 0.1 ? 1 : 2; head(t, [[T.s1, -150, -520, 1.1], [T.s2, -150, -480, 1.4]]); kitchen(t);
  kid(t, -150, 0, 1, { turn: 0.1, mo: ph === 0 ? 0.5 + 0.4 * Math.sin(t * 18) : 0, extra: ph < 2 ? holding(ph ? "🥤" : "🍔") : null, pose: (c) => { if (ph === 2) laugh(t)(c); else c.armR = { a: 0.9, b: 2.4, h: "fist" }; hk(t, [T.hick1])(c); } });
  screen(); comic(["🍔 ZU SCHNELL", "🥤 COLA", "😂 LACHEN"][ph], 540, 640, 92, -0.04, pop(t, [T.schnell, T.cola, T.lachst][ph]), "#ffffff"); hickText(t, 540, 1500, [T.hick1]); SHAKE = flash(t, T.hick1, 0.3, 0.5); });
const laugh = (t) => (c) => { c.open = 0.08; c.mo = 0.8 + 0.2 * Math.sin(t * 20); c.smile = 1; c.teeth = 1; c.tilt = 0.1 * Math.sin(t * 9); };
// --- s2: immer wieder, nicht steuerbar ---
S(T.s2, T.s3, (t) => { head(t, [[T.s2, -150, -470, 1.6], [T.s3, -150, -470, 2.0]]); kitchen(t); kid(t, -150, 0, 1, { turn: 0, look: [0, 0.1], brow: 0.8, smile: -0.3, pose: hk(t) });
  screen(); hickText(t, 540, 1500); comic("NICHT STEUERBAR ❌", 540, 640, 66, -0.04, pop(t, T.steuern), "#ff5a5a"); if (t > T.stoppt) comic("WIE STOPPEN? 🤷", 540, 1700, 70, 0.03, pop(t, T.stoppt), "#ffe14a"); });
// --- s3: was passiert da? ---
S(T.s3, T.s4, (t) => { torso(t, {}); ctx.save(); ctx.globalAlpha = 0.5 * (1 - ramp(t, T.s3, T.s3 + 0.6)); ctx.fillStyle = "#e2cfa8"; ctx.fillRect(0, 0, W, H); ctx.restore(); emoji("🔍", 760, 1000, 260, 1, -0.3);
  comic("WAS PASSIERT DA?", 540, 1560, 84, -0.04, pop(t, T.passiert), "#ffffff"); if (t > T.reflex) comic("WOZU? 🤔", 540, 1720, 84, 0.04, pop(t, T.reflex), "#ffe14a"); });
// --- s4: völlig nutzlos – Rätsel ---
S(T.s4, T.s5, (t) => { head(t, [[T.s4, -150, -520, 1.0], [T.s5, -150, -470, 1.5]]); kitchen(t); kid(t, -150, 0, 1, { brow: 0.6, browUp: 1, look: [0.5, -0.4], smile: -0.1, pose: (c) => { c.armR = { a: 0.9, b: 2.6, h: "point" }; } }); thought(150, -900, 340, 200, "❓❓❓", 70, pop(t, T.s4 + 0.3), [-0.5, 1]);
  screen(); comic("NUTZLOS? 🗑️", 540, 1500, 96, 0.04, pop(t, T.nutzlos), "#ffffff"); if (t > T.raetsel) comic("RÄTSELHAFT", 540, 1660, 80, -0.03, pop(t, T.raetsel), "#ffe14a"); });
// --- s5: Spur Millionen Jahre zurück ---
S(T.s5, T.s6, (t) => { const u = ramp(t, T.millionen - 0.3, T.s6); tunnel(t, u); emoji("⏳", 540, 960, 200 + 200 * u, 1, Math.sin(t * 3) * 0.3); comic("🐾 DIE SPUR…", 540, 640, 96, -0.04, pop(t, T.grund), "#ffffff"); if (t > T.millionen) comic("⏪ MILLIONEN JAHRE", 540, 1560, 80, 0.03, pop(t, T.millionen), "#ffe14a"); TUN = u * 0.5; });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { screen(); ctx.fillStyle = "#3a2a1a"; ctx.fillRect(0, 0, W, H); const z = 1 + 0.15 * Math.sin(t * 5); emoji("🏆", 540, 960, 380 * z); emoji("❓", 260, 700, 140, 1, -0.3); emoji("❓", 820, 760, 140, 1, 0.3); sparkles(540, 960, 350, t, 1);
  comic("UNGLAUBLICHER REKORD", 540, 560, 56, -0.04, pop(t, T.rekord6), "#ffe14a"); comic("…AM ENDE 👀", 540, 1500, 90, 0.04, pop(t, T.rekord6 + 0.5), "#ffffff"); });
// --- s7: Zwerchfell ---
S(T.s7, T.s8, (t) => { torso(t, {}); comic("ZWERCHFELL", 540, 1500, 90, -0.04, pop(t, T.zwerchfell), "#ff7a5a"); if (t > T.zwerchfell) { line([[540, 1420], [540, 1260]], { lw: 8, stroke: "#fff" }); } if (t > T.atmen) comic("🫁 HILFT BEIM ATMEN", 540, 1700, 64, 0.03, pop(t, T.atmen), "#ffffff"); });
// --- s8: zuckt → blitzschnell einatmen ---
S(T.s8, T.s9, (t) => { const z = ramp(t, T.zuckt, T.zuckt + 0.12) * (1 - ramp(t, T.zuckt + 0.5, T.zuckt + 0.9)); torso(t, { d: z, breath: 0.5 }); if (t > T.zuckt) for (let k = 0; k < 4; k++) { const u = ((t - T.zuckt) * 2 + k / 4) % 1; emoji("⬇️", 500 + (k % 2) * 80, 140 + u * 380, 60, z); }
  comic("ZUCK! ⚡", 540, 1620, 110, -0.04, pop(t, T.zuckt), "#ffe14a"); SHAKE = flash(t, T.zuckt, 0.3, 0.5); if (t > T.ein8) comic("💨 BLITZSCHNELL REIN", 540, 1780, 60, 0.03, pop(t, T.ein8), "#9adfff"); });
// --- s9: Klappe zu → HICK ---
S(T.s9, T.s10, (t) => { screen(); ctx.fillStyle = "#3a1a2a"; ctx.fillRect(0, 0, W, H); const f = ramp(t, T.klappe, T.klappe + 0.15); rrect(340, 200, 400, 1700, 120, "#c8606a", { lw: 10 }); rrect(400, 200, 280, 1700, 100, "#7a2a3a", { lw: 0 });
  ctx.save(); ctx.translate(400, 900); ctx.rotate(-1.3 * (1 - f)); rrect(0, -24, 290, 48, 20, "#ffd24a", { lw: 7 }); ctx.restore(); for (let k = 0; k < 5; k++) { const u = (t * 2 + k / 5) % 1, y = lerp(1800, t > T.klappe ? 960 : 200, u); emoji("💨", 540 + 40 * Math.sin(k * 3), y, 70, t > T.knallt ? 1 - u : 1); }
  text("HALS", 860, 420, 50, { font: "Nunito", weight: "900", fill: "#ffd0d8" }); comic("KLAPPE ZU!", 540, 640, 96, -0.04, pop(t, T.klappe), "#ffe14a"); if (t > T.knallt) { comic("💥", 540, 1000, 200, 0, pop(t, T.knallt), "#fff"); SHAKE = flash(t, T.knallt, 0.4, 0.7); }
  hickText(t, 540, 1500, [T.hick9]); });
// --- s10: gereizter Nerv, voller Magen ---
S(T.s10, T.s11, (t) => { torso(t, { nerve: 1, zap: t > T.nerv, stomach: ramp(t, T.magen - 0.2, T.magen + 0.3), d: t > T.magen + 0.4 ? 0.5 * Math.max(0, Math.sin(t * 9)) : 0 }); comic("⚡ NERV GEREIZT", 540, 1620, 80, -0.04, pop(t, T.nerv), "#ffd24a"); if (t > T.magen) comic("🍔 MAGEN ZU VOLL", 540, 1780, 64, 0.03, pop(t, T.magen), "#ffffff"); });
// --- s11: Forscher finden Muster bei Kaulquappen ---
S(T.s11, T.s12, (t) => { pond(t); tadpole(t, 380 + 80 * Math.sin(t), 1050, 1.3, 0.2); tadpole(t, 760, 800 + 40 * Math.sin(t * 2), 1.0, -0.2); emoji("🔍", 620, 1100, 300, pop(t, T.s11 + 0.3), -0.3);
  comic("JETZT WIRD'S VERRÜCKT 🤯", 540, 520, 56, -0.04, pop(t, T.s11 + 0.1), "#ffffff"); if (t > T.kaul11) comic("🐸 KAULQUAPPEN!", 540, 1560, 92, 0.04, pop(t, T.kaul11), "#ffe14a"); });
// --- s12: Kiemen, Wasser durch den Mund, Klappe schützt Lunge ---
S(T.s12, T.s13, (t) => { pond(t); const f = t > T.klappe12 ? 0.5 + 0.5 * Math.sin(t * 6) : 0; ctx.save(); ctx.translate(540, 980); ctx.scale(3.2, 3.2); tadpole(t, 0, 0, 1, 0); ctx.restore();
  for (let k = 0; k < 4; k++) { const u = (t * 1.5 + k / 4) % 1; emoji("💧", lerp(80, 380, u), 960 + 30 * Math.sin(k), 60, t > T.pumpen ? 1 : 0); } for (const y of [860, 1060]) line([[470, y], [560, y + 20]], { lw: 12, stroke: "#ff7a8a" });
  if (t > T.klappe12) { ctx.save(); ctx.translate(500, 1120); ctx.rotate(-0.9 * (1 - f)); rrect(0, -12, 140, 24, 10, "#ffd24a", { lw: 5 }); ctx.restore(); }
  comic("KIEMEN 🫧", 540, 520, 96, -0.04, pop(t, T.kiemen), "#9adfff"); if (t > T.lunge) comic("KEIN WASSER IN DIE LUNGE", 540, 1560, 56, 0.03, pop(t, T.lunge), "#ffe14a"); });
// --- s13: Vergleich: gleich wie Schluckauf ---
S(T.s13, T.s14, (t) => { screen(); ctx.fillStyle = "#2a3048"; ctx.fillRect(0, 0, W, H); rrect(60, 520, 440, 760, 30, "#2a7a6a", { lw: 7 }); rrect(580, 520, 440, 760, 30, "#d8a878", { lw: 7 }); tadpole(t, 280, 900, 1.2, 0); emoji("😮", 800, 900, 230);
  text("=", 540, 900, 160, { font: "Nunito", weight: "900", fill: "#ffe14a" }); comic("EINATMEN + KLAPPE ZU", 540, 440, 66, -0.03, pop(t, T.s13 + 0.1), "#ffffff"); if (t > T.genau) comic("GENAU GLEICH! 🤯", 540, 1500, 90, 0.04, pop(t, T.genau), "#ffe14a"); });
// --- s14: Vorfahren im Wasser – altes Programm ---
S(T.s14, T.s15, (t) => { screen(); ctx.fillStyle = "#1e3a5a"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#3a8ab8"; ctx.fillRect(0, 1000, W, 920); const E = ["🐟", "🐸", "🦎", "🐒", "🧒"]; E.forEach((e, k) => emoji(e, 140 + k * 200, 1000 - (k > 0 ? 80 : -60), 150, pop(t, T.s14 + 0.2 + k * 0.35)));
  for (let k = 0; k < 4; k++) text("➜", 240 + k * 200, 940, 60, { font: "Nunito", weight: "900", fill: "#fff" }); comic("VORFAHREN IM WASSER 🌊", 540, 520, 56, -0.04, pop(t, T.wasser14), "#9adfff"); if (t > T.programm) { emoji("💾", 540, 1450, 200, pop(t, T.programm)); comic("ALTES PROGRAMM", 540, 1680, 80, 0.03, pop(t, T.programm), "#ffe14a"); } });
// --- s15: Babys im Bauch haben Schluckauf ---
S(T.s15, T.s16, (t) => { const L = [T.s15 + 0.6, T.s15 + 1.6, T.s15 + 2.6, T.trainieren + 0.3]; ultra(t, hickU(t, L)); hickText(t, 540, 760, L); comic("SCHON IM BAUCH 🤰", 540, 1560, 84, -0.04, pop(t, T.babys), "#9adfff"); if (t > T.trainieren) comic("🏋️ TRAINING?", 540, 1720, 80, 0.03, pop(t, T.trainieren), "#ffe14a"); });
// --- s16: Rekord 68 Jahre ---
S(T.s16, T.s17, (t) => { screen(); ctx.fillStyle = "#3a2a1a"; ctx.fillRect(0, 0, W, H); const y = Math.round(lerp(1922, 1990, ramp(t, T.s16 + 0.3, T.jahre + 0.6))); rrect(290, 560, 500, 420, 30, "#f4f0e8", { lw: 8 }); rect(290, 560, 500, 110, "#e3262b", { lw: 8 });
  text(String(y), 540, 830, 140, { font: "Nunito", weight: "900", fill: "#1a0f10" }); emoji("👴", 540, 1300, 300, 1); const L = [T.s16 + 0.8, T.s16 + 1.8, T.s16 + 2.8, T.leben]; ctx.save(); ctx.translate(0, -40 * hickU(t, L)); ctx.restore(); hickText(t, 760, 1180, L);
  comic("🏆 REKORD", 540, 440, 96, -0.04, pop(t, T.s16 + 0.1), "#ffe14a"); if (t > T.jahre) comic("68 JAHRE!", 540, 1620, 120, 0.04, pop(t, T.jahre), "#ff5a5a"); });
// --- s17: Tipps: Luft anhalten, Wasser trinken ---
S(T.s17, T.s18, (t) => { const w = t > T.wasser17 - 0.2; head(t, [[T.s17, -150, -480, 1.4], [T.s18, -150, -470, 1.7]]); kitchen(t);
  kid(t, -150, 0, 1, w ? { turn: 0.1, drink: 0.6 + 0.2 * Math.sin(t * 2), lvl: 0.7 } : { turn: 0, blush: ramp(t, T.luft, T.luft + 1), smile: -0.2, open: 0.08, pose: (c) => { c.mo = 0; } });
  if (!w && t > T.luft) emoji("😤", 120, -950, 1, 0); screen(); comic(w ? "💧 LANGSAM TRINKEN" : "🫁 LUFT ANHALTEN", 540, 640, 66, -0.04, pop(t, w ? T.wasser17 : T.luft), "#9adfff"); if (!w && t > T.luft) { const s = Math.min(10, Math.floor(t - T.luft) + 1); comic("⏱️ " + s, 540, 1560, 96, 0.03, 1, "#ffffff"); } });
// --- s18: Fazit: Überbleibsel aus dem Wasser ---
S(T.s18, T.s19, (t) => { head(t, [[T.s18, 0, -500, 0.9], [T.s19, 0, -480, 1.05]]); ctx.fillStyle = "#5ab8a8"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#3a8a6a", 0); kid(t, 250, 0, 1, { smile: 1, teeth: 1, turn: -0.2, pose: hk(t, [T.s18 + 1.0, T.wasser18 + 0.3]) });
  tadpole(t, -300, -400 + 20 * Math.sin(t * 2), 1.3, 0.1); hickText(t, 760, 1300, [T.s18 + 1.0, T.wasser18 + 0.3]); screen(); comic("ÜBERBLEIBSEL 🐸➡️🧒", 540, 640, 70, -0.04, pop(t, T.ueber), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); kitchen(t); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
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
