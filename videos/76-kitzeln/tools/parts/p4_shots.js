// ===== Shots Video 76: Warum kannst du dich nicht selbst kitzeln? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const selfTickle = (t) => (c) => { c.armR = { a: -0.05 + 0.06 * Math.sin(t * 20), b: -0.2, h: "open" }; c.armL = { a: -0.2, b: -0.3, h: "open" }; };
const haha = (t, x, y, a = 1) => { for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; comic(k % 2 ? "HAHA" : "😂", x + Math.sin(k * 2.3) * 200, y - u * 300, 60, 0.1 * Math.sin(k), a * Math.sin(u * Math.PI), "#ffe14a"); } };
// Ego-Sicht: eigene Hand kitzelt den eigenen Bauch
function povBelly(t, wig = 1) { screen(); ctx.fillStyle = "#e2cfa8"; ctx.fillRect(0, 0, W, H); rect(0, 1500, W, 420, "#b0916e", { lw: 0 }); ctx.save(); bob(t, 0.5);
  rrect(120, 760, 840, 1400, 260, "#3f86d8", { lw: 10 }); line([[540, 780], [540, 1150]], { lw: 8, stroke: "#2a5a9a" }); rrect(330, 1250, 420, 200, 50, "#3576c0", { lw: 7 }); egoArm(1180, 1700, 520 + 40 * Math.sin(t * 22) * wig, 1080, { sleeve: "#3f86d8" }); ctx.restore(); }

// --- s0 Hook: probier's – klappt nicht ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.7); SHAKE = flash(t, 0.05, 0.4, 0.6); head(t, [[0, -150, -520, 1.2], [T.s1, -150, -480, 1.6]]); bgRoom(); kid(t, -150, 0, 1, { turn: 0, smile: t > T.klappt ? -0.3 : 0.3, brow: t > T.klappt ? 0.8 : 0, look: [0, 0.1], pose: selfTickle(t) });
  screen(); comic("PROBIER'S! 🤭", 540, 1500, 96, 0.04, pop(t, T.probier), "#ffe14a"); if (t > T.klappt) comic("KLAPPT NICHT 😐", 540, 1650, 84, -0.03, pop(t, T.klappt), "#ff5a5a"); });
// --- s1: jemand anderes kitzelt – Lachanfall ---
S(T.s1, T.s2, (t) => { head(t, [[T.s1, 0, -520, 0.95], [T.s2, -100, -500, 1.3]]); bgRoom(); kid(t, -150, 0, 1, { turn: 0.2, pose: laughPose(t, ramp(t, T.s1 + 0.3, T.s1 + 0.6)) }); person(t, 200, CAST.tim, { turn: -0.4, smile: 1, look: [-0.5, 0.2], pose: tickleArms(t) });
  haha(t, -150, -700, ramp(t, T.zappelst, T.zappelst + 0.3)); screen(); if (t > T.lachst) comic("KEINE LUFT! 😂", 540, 1560, 90, 0.04, pop(t, T.lachst), "#ff7ab8"); });
// --- s2: selbst – nichts (Ego-Sicht) ---
S(T.s2, T.s3, (t) => { if (t < T.nichts - 0.2) { povBelly(t); screen(); comic("SELBST 🫵", 540, 640, 100, -0.04, pop(t, T.selbst), "#ffffff"); }
  else { head(t, [[T.nichts - 0.2, -150, -470, 1.8], [T.s3, -150, -470, 2.1]]); bgRoom(); kid(t, -150, 0, 1, { turn: 0, smile: -0.2, brow: 0.3, open: 0.7, look: [0, 0.1], pose: selfTickle(t) }); screen(); comic("…NICHTS 😐", 540, 1560, 100, 0.04, pop(t, T.nichts), "#9ab0c8"); } });
// --- s3: gleiche Haut, gleiche Finger – was ist anders? ---
S(T.s3, T.s4, (t) => { screen(); ctx.fillStyle = "#2a3048"; ctx.fillRect(0, 0, W, H); const I = [["✋", T.s3 + 0.2], ["🤚", T.finger]]; I.forEach(([e, t0], k) => { emoji(e, 300 + k * 480, 950, 260, pop(t, t0)); text(k ? "FREMD" : "DU", 300 + k * 480, 1160, 64, { font: "Nunito", weight: "900", fill: "#fff" }); });
  if (t > T.haut) text("=", 540, 950, 160, { font: "Nunito", weight: "900", fill: "#7ac85a" }); comic("GLEICHE HAUT", 540, 600, 90, -0.04, pop(t, T.haut), "#ffffff"); if (t > T.anders) comic("WAS IST ANDERS? 🤔", 540, 1500, 80, 0.04, pop(t, T.anders), "#ffe14a"); });
// --- s4: Antwort im Kopf ---
S(T.s4, T.s5, (t) => { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); const z = 0.9 + 0.3 * ramp(t, T.s4, T.s5); brain(540, 980, z, t, {}); sparkles(540, 980, 330 * z, t, ramp(t, T.genial - 0.2, T.genial + 0.2));
  comic("🧠 IM KOPF", 540, 560, 100, -0.04, pop(t, T.kopf), "#ff9ad8"); if (t > T.genial) comic("GENIAL! ✨", 540, 1560, 100, 0.04, pop(t, T.genial), "#ffe14a"); });
// --- s5: Spoiler-Alarm ---
S(T.s5, T.s6, (t) => { screen(); ctx.fillStyle = "#2a1a3a"; ctx.fillRect(0, 0, W, H); brain(540, 1000, 0.8, t, {}); const on = Math.sin(t * 12) > 0; ell(540, 640, 80, 80, on ? "#ff3a3a" : "#7a2a2a", { lw: 7 }); if (on) { ctx.save(); ctx.globalAlpha = 0.3; ell(540, 640, 220, 220, "#ff3a3a", { lw: 0 }); ctx.restore(); }
  comic("🚨 SPOILER-ALARM", 540, 460, 86, -0.04, pop(t, T.spoiler), "#ff5a5a"); if (t > T.voraus) comic("WEISS ALLES VORHER", 540, 1560, 72, 0.04, pop(t, T.voraus), "#ffffff"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, 300, -400, 1.3], [T.s7, 300, -380, 1.7]]); ctx.fillStyle = "#1a2030"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#2a3040", 0); robot(t, 300, 0, 0, -330 + 20 * Math.sin(t * 3)); emoji("❓", 300, -700, 160, pop(t, T.s6 + 0.2), Math.sin(t * 4) * 0.2);
  screen(); comic("🤖 AUSGETRICKST?!", 540, 640, 88, -0.04, pop(t, T.robo6), "#ffe14a"); if (t > T.gleich) comic("GLEICH MEHR 👀", 540, 1560, 90, 0.04, pop(t, T.gleich), "#ffffff"); });
// --- s7: Kleinhirn plant Bewegungen ---
S(T.s7, T.s8, (t) => { sideHead(t, { kh: ramp(t, T.kleinhirn - 0.2, T.kleinhirn + 0.3) }); comic("KLEINHIRN 🧠", 380, 1380, 80, -0.04, pop(t, T.kleinhirn), "#ffe14a"); if (t > T.plant) comic("PLANT JEDE BEWEGUNG", 540, 1620, 64, 0.03, pop(t, T.plant), "#ffffff"); });
// --- s8: Kopie des Plans ---
S(T.s8, T.s9, (t) => { sideHead(t, { kh: 1 }); const u = ramp(t, T.kopie, T.kopie + 0.8); paper(340, 1040, 0.35, ["✋ → BAUCH"], -0.1); paper(lerp(340, 600, u), lerp(1040, 760, u), 0.35, ["✋ → BAUCH"], 0.1, ramp(t, T.kopie, T.kopie + 0.1));
  comic("📠 KOPIE!", 540, 520, 96, -0.04, pop(t, T.kopie), "#ffe14a"); });
// --- s9: Plan im Detail ---
S(T.s9, T.s10, (t) => { screen(); ctx.fillStyle = "#3a4a6a"; ctx.fillRect(0, 0, W, H); const rows = []; if (t > T.bauch) rows.push("✋ → BAUCH"); if (t > T.hier) rows.push("📍 GENAU HIER"); if (t > T.stark) rows.push("💪 SO STARK"); paper(540, 1000, 1.5, rows, -0.03);
  comic("DER PLAN:", 540, 480, 90, -0.04, pop(t, T.s9 + 0.1), "#ffffff"); });
// --- s10: Gehirn weiß Bescheid, dreht leiser ---
S(T.s10, T.s11, (t) => { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); brain(330, 1000, 0.55, t, {}); const v = 1 - 0.85 * ramp(t, T.leiser - 0.2, T.leiser + 0.6); slider(800, 1050, v, "GEFÜHL");
  comic("✔ BESCHEID", 330, 700, 70, -0.04, pop(t, T.bescheid), "#7ac85a"); if (t > T.leiser) comic("LEISER 🔉", 330, 1400, 80, 0.04, pop(t, T.leiser), "#ffe14a"); });
// --- s11: nur mit Überraschung ---
S(T.s11, T.s12, (t) => { const k = t > T.kein - 0.2; head(t, [[T.s11, -150, -520, 1.1], [T.s12, -150, -480, 1.35]]); bgRoom(); kid(t, -150, 0, 1, k ? { smile: -0.2, turn: 0, brow: 0.4 } : { turn: 0.1, pose: laughPose(t, 0.8) });
  if (!k) { emoji("🎁", 250, -300, 200, 1); emoji("❗", 250, -520 - 30 * Math.abs(Math.sin(t * 8)), 140, pop(t, T.ueberraschung)); } else emoji("📦", 250, -300, 200, 1);
  screen(); comic(k ? "OHNE: KEIN KITZELN ❌" : "ÜBERRASCHUNG! 🎉", 540, 640, k ? 66 : 92, -0.04, pop(t, k ? T.kein : T.ueberraschung), k ? "#ff5a5a" : "#ffe14a"); });
// --- s12: fremde Hand (Ego-Sicht) – Alarm ---
S(T.s12, T.s13, (t) => { if (t < T.alarm - 0.2) { head(t, [[T.s12, 200, -520, 1.5], [T.alarm, 200, -500, 1.9]]); bgRoom(); person(t, 200, CAST.tim, { turn: 0, smile: 1, look: [0, 0.1], pose: (c) => { c.armL = { a: -0.6 + 0.1 * Math.sin(t * 20), b: -1.2, h: "open" }; c.armR = { a: 0.6 + 0.1 * Math.sin(t * 22), b: 1.2, h: "open" }; } });
    screen(); emoji("❓", 200, 700 + 20 * Math.sin(t * 6), 120); emoji("❓", 880, 820 + 20 * Math.cos(t * 6), 120); comic("WANN? WO?", 540, 1560, 100, 0.04, pop(t, T.fremden), "#ffffff"); }
  else { head(t, [[T.alarm - 0.2, -150, -480, 1.6], [T.s13, -150, -480, 1.9]]); bgRoom(); kid(t, -150, 0, 1, { lamp: 1, pose: laughPose(t, 1) }); screen(); comic("🚨 ALARM!", 540, 1560, 110, 0.04, pop(t, T.alarm), "#ff5a5a"); SHAKE = flash(t, T.alarm, 0.4, 0.5); } });
// --- s13: Forscher-Test mit Roboter ---
S(T.s13, T.s14, (t) => { head(t, [[T.s13, 0, -500, 0.9], [T.s14, 50, -480, 1.1]]); ctx.fillStyle = "#e8eef4"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8d0d8", 0); kid(t, -250, 0, 1, { turn: 0.3, look: [0.5, 0.2], pose: (c) => { c.armR = { a: 0.9, b: 0.5, h: "fist" }; } });
  rect(-60, -420, 160, 30, "#5a5a6a", { lw: 5 }); line([[20, -420], [40 + 30 * Math.sin(t * 3), -520]], { lw: 14, stroke: "#3a3a4a" }); robot(t, 380, 0, 80, -330 + 20 * Math.sin(t * 3));
  screen(); comic("🔬 DER TEST", 540, 640, 96, -0.04, pop(t, T.s13 + 0.1), "#ffffff"); if (t > T.roboter) comic("SELBST GESTEUERT 🕹️", 540, 1560, 72, 0.04, pop(t, T.roboter), "#ffe14a"); });
// --- s14: synchron kaum, mit Verzögerung kitzelig ---
S(T.s14, T.s15, (t) => { const d = t > T.verz - 0.1, lag = d ? 0.35 : 0; head(t, [[T.s14, -50, -480, 1.2], [T.s15, -100, -460, 1.4]]); ctx.fillStyle = "#e8eef4"; ctx.fillRect(-3000, -3000, 6000, 3200); ground("#c8d0d8", 0);
  kid(t, -250, 0, 1, d ? { turn: 0.3, pose: (c) => { laughPose(t, 0.8)(c); c.armR = { a: 0.9, b: 0.5, h: "fist" }; } } : { turn: 0.3, smile: -0.1, look: [0.5, 0.2], pose: (c) => { c.armR = { a: 0.9, b: 0.5, h: "fist" }; } });
  line([[20, -420], [40 + 30 * Math.sin(t * 3), -520]], { lw: 14, stroke: "#3a3a4a" }); robot(t, 380, 0, 80, -330 + 20 * Math.sin((t - lag) * 3));
  screen(); if (!d) comic("SYNCHRON: KAUM 😐", 540, 640, 76, -0.04, pop(t, T.kaum), "#9ab0c8"); else { comic("⏱️ VERZÖGERUNG", 540, 640, 80, -0.04, pop(t, T.verz), "#ffe14a"); if (t > T.kitzelig) comic("KITZELIG! 😂", 540, 1560, 100, 0.04, pop(t, T.kitzelig), "#ff7ab8"); } });
// --- s15: Vorhersage lag daneben ---
S(T.s15, T.s16, (t) => { screen(); ctx.fillStyle = "#1e2a44"; ctx.fillRect(0, 0, W, H); const u = ramp(t, T.vorhersage, T.gepasst); emoji("🎯", 540, 980, 360); emoji("🏹", lerp(140, 760 + 120 * u, u), lerp(700, 760, u), 140, 1, 0.6);
  comic("VORHERSAGE: DANEBEN", 540, 520, 70, -0.04, pop(t, T.vorhersage), "#ff5a5a"); if (t > T.gepasst) comic("SPOILER FALSCH ❌", 540, 1500, 84, 0.04, pop(t, T.gepasst), "#ffe14a"); });
// --- s16: Ratten lachen ---
S(T.s16, T.s17, (t) => { screen(); ctx.fillStyle = "#f4e8d0"; ctx.fillRect(0, 0, W, H); emoji("🐀", 540, 980, 340, 1, 0.08 * Math.sin(t * 15)); emoji("🫳", 700, 760 + 20 * Math.sin(t * 20), 160);
  for (let k = 0; k < 4; k++) { const u = (t * 1.2 + k / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - u; ell(380, 900, 60 + 300 * u, 60 + 300 * u, null, { lw: 8, stroke: "#c87aff" }); ctx.restore(); }
  comic("🐀 RATTEN LACHEN!", 540, 520, 86, -0.04, pop(t, T.ratten), "#ffe14a"); if (t > T.hoeren) { emoji("👂", 540, 1480, 140); comic("🔇 ZU HOCH", 540, 1680, 80, 0.04, pop(t, T.hoeren), "#c87aff"); } });
// --- s17: Schutz: echte Gefahr vs. eigene Bewegung ---
S(T.s17, T.s18, (t) => { const g = t > T.gefahr - 0.3; head(t, [[T.s17, -150, -520, 1.1], [T.s18, -150, -480, 1.4]]); bgPark(); kid(t, -150, 0, 1, g ? { brow: 1, browUp: 1, open: 1.5, mo: 0.7, lamp: 1, pose: (c) => { c.armL = { a: -1.2, b: -0.4, h: "open" }; } } : { smile: 0.4, pose: (c) => { c.armR = { a: -0.2, b: 2.0, h: "open" }; } });
  if (g) emoji("🕷️", -40, -330 + 10 * Math.sin(t * 9), 110, 1, Math.sin(t * 5) * 0.3);
  screen(); comic(g ? "🚨 ECHTE GEFAHR" : "EIGENE HAND: EGAL ✔", 540, 640, g ? 90 : 62, -0.04, pop(t, g ? T.gefahr - 0.3 : T.s17 + 0.2), g ? "#ff5a5a" : "#7ac85a"); });
// --- s18: Fazit ---
S(T.s18, T.s19, (t) => { head(t, [[T.s18, -150, -520, 1.0], [T.s19, -150, -480, 1.4]]); bgRoom(); kid(t, -150, 0, 1, { turn: 0, smile: 0.9, teeth: 1, look: [0, 0.1], pose: selfTickle(t) }); thought(-150, -900, 520, 200, "🧠🙈 SPOILER", 56, pop(t, T.s18 + 0.3), [-0.5, 1]);
  screen(); if (t > T.ueberraschen) comic("SICH SELBST ÜBERRASCHEN? ❌", 540, 1560, 62, 0.03, pop(t, T.ueberraschen), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); bgRoom(); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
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
