// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Weide, roter Pulli (Ego) ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); arena(t); bull(760, 1250, 0.8, t, { angry: 1, ring: 1 }); const b = Math.sin(t * 6) * 20; shape([[220, 1760 + b], [860, 1760 - b], [820 + Math.sin(t * 5) * 20, 2000], [260 + Math.sin(t * 5 + 1) * 20, 2000]], "#e8303a", { lw: 7 }); egoArm(-80, 2200, 200, 1780 + b, { sleeve: "#3a3a44" }); egoArm(1160, 2200, 880, 1780 - b, { sleeve: "#3a3a44" });
  comic("🏟️ TAUSENDE FANS", 540, 1560, 70, -0.04, pop(t, T.fans), "#ffffff"); if (t > T.tuch0) comic("ROTES TUCH 🔴", 540, 1690, 68, 0.04, pop(t, T.tuch0), "#ff5a5a"); });
// --- s1: Kumpel schreit ---
S(T.s1, T.s2, (t) => { arena(t); bull(760, 1300, 0.8, t, { ring: 1, flip: 0 }); view(0, -560, 1.0); person(t, -250, KUMPEL, { y: -520, s: 0.7, turn: 0.3, look: [0.6, 0], smile: -0.6, seed: 8, pose: (c) => { c.mo = t > T.schreit ? 0.5 + 0.5 * Math.abs(Math.sin(t * 12)) : 0.1; c.browUp = 1; c.armR = { a: 2.4, b: 0.4, h: "open" }; c.armL = { a: -2.4, b: -0.4, h: "open" }; } });
  screen(); if (t > T.rot1) comic("BULLEN HASSEN ROT!", 540, 1700, 72, 0.04, pop(t, T.rot1), "#e8303a"); });
// --- s2: Frage ---
S(T.s2, T.s3, (t) => { softBg(t, "#fff0d8", "#ffc890"); bull(560, 900, 1.6, t, { ring: 1 }); emoji("❓", 820, 520, 180, pop(t, T.stimmt), Math.sin(t * 3) * 0.1); comic("STIMMT DAS? 🤔", 540, 300, 78, -0.04, pop(t, T.stimmt), "#2a2228"); if (t > T.wuetend) comic("ODER WAS ANDERES?", 540, 1560, 70, 0.04, pop(t, T.wuetend), "#e8303a"); });
// --- s3: kann Rot nicht sehen ---
S(T.s3, T.s4, (t) => { softBg(t, "#e8f0ff", "#c0d4f0"); bull(560, 760, 1.3, t, { ring: 1 }); const g = ramp(t, T.rot3, T.rot3 + 0.8); rrect(290, 1150, 500, 260, 30, `rgb(${lerp(232, 110, g)},${lerp(48, 112, g)},${lerp(58, 96, g)})`, { lw: 8 }); comic("ROT? 🔴", 540, 300, 80, -0.04, pop(t, T.rot3), "#e8303a"); if (t > T.rot3 + 0.8) comic("SIEHT ER KAUM", 540, 1560, 72, 0.04, pop(t, T.rot3 + 0.8), "#2a2228"); });
// --- s4: 2 vs 3 Farbzellen ---
S(T.s4, T.s5, (t) => { softBg(t, "#f4f4f4", "#dcdcdc"); rect(540, 400, 6, 1200, "#1a0f10", { lw: 0 }); emoji("🧑", 270, 560, 150); emoji("🐂", 810, 560, 150); const a = pop(t, T.zwei), b = pop(t, T.drei);
  cone(810 - 70, 950, 70, "#3a8ae8", a); cone(810 + 70, 950, 70, "#3ac06a", a); cone(270 - 120, 950, 60, "#3a8ae8", b); cone(270, 950, 60, "#3ac06a", b); cone(270 + 120, 950, 60, "#e8303a", b);
  if (t > T.zwei) comic("BULLE: 2", 810, 1250, 70, 0.04, a, "#2a2228"); if (t > T.drei) comic("MENSCH: 3", 270, 1250, 70, -0.04, b, "#2a2228"); comic("FARBZELLEN IM AUGE 👁️", 540, 280, 64, -0.04, pop(t, T.s4), "#2a2228"); });
// --- s5: so sieht er Rot ---
S(T.s5, T.s6, (t) => { softBg(t, "#f4f4f4", "#dcdcdc"); rrect(120, 640, 400, 520, 30, "#e8303a", { lw: 8 }); rrect(560, 640, 400, 520, 30, "#6e7060", { lw: 8 }); text("DU", 320, 600, 56, { font: "Nunito", weight: 900, fill: "#2a2228" }); text("BULLE", 760, 600, 56, { font: "Nunito", weight: 900, fill: "#2a2228" });
  comic("ROT FEHLT", 540, 300, 78, -0.04, pop(t, T.fehlt), "#e8303a"); if (t > T.grau) comic("NUR GRAUGRÜN 🫤", 540, 1420, 70, 0.04, pop(t, T.grau), "#2a2228"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { softBg(t, "#ffe0d0", "#ff9a7a"); bull(540, 900, 1.5, t, { angry: 1, ring: 1 }); comic("WAS MACHT IHN WÜTEND? 😤", 540, 320, 62, -0.04, pop(t, T.s6), "#2a2228"); comic("GLEICH 👀", 540, 1500, 72, 0.04, pop(t, T.palme), "#ffffff"); });
// --- s7: Test mit drei Tüchern ---
S(T.s7, T.s8, (t) => { arena(t); cloth(150, 1350, "#e8303a", t); cloth(450, 1350, "#3a6ae8", t); cloth(750, 1350, "#ffffff", t); comic("DER TEST 🧪", 540, 380, 80, -0.04, pop(t, T.getestet), "#ffffff"); });
// --- s8: auf alle gleich los ---
S(T.s8, T.s9, (t) => { arena(t); cloth(150, 1350, "#e8303a", t); cloth(450, 1350, "#3a6ae8", t); cloth(750, 1350, "#ffffff", t); const u = ((t - T.s8) * 0.45) % 1; bull(lerp(1300, -300, u), 1500, 0.8, t, { run: 1, down: 1, angry: 1 });
  comic("AUF ALLE GLEICH LOS", 540, 380, 66, -0.04, pop(t, T.s8 + 0.3), "#ffffff"); if (t > T.egal) comic("FARBE EGAL 🤷", 540, 1720, 72, 0.04, pop(t, T.egal), "#e8303a"); });
// --- s9: rote Puppe steht, Mensch bewegt sich ---
S(T.s9, T.s10, (t) => { arena(t); view(0, -560, 1.0); person(t, -260, { ...CAST["kalle"], top: "#e8303a", pants: "#e8303a", skin: "#d8c8b8" }, { turn: 0, look: [0, 0], smile: 0, seed: 1, pose: (c) => { c.blink = 0; } });
  if (t > T.mensch9) person(t, 260 + Math.sin(t * 5) * 40, CAST["bernd"], { turn: -0.2, smile: 0.5, seed: 3, pose: (c) => { c.armR = { a: 2.2 + 0.5 * Math.sin(t * 9), b: 0.6, h: "open" }; c.armL = { a: -2.2 - 0.5 * Math.sin(t * 9), b: -0.6, h: "open" }; } });
  screen(); comic("ROTE PUPPE 🔴", 270, 1700, 58, -0.04, pop(t, T.puppe), "#e8303a"); if (t > T.mensch9) comic("MENSCH 🏃", 810, 1700, 58, 0.04, pop(t, T.mensch9), "#3a8ae8"); });
// --- s10: Bulle auf den Menschen ---
S(T.s10, T.s11, (t) => { arena(t); view(0, -560, 1.0); person(t, -260, { ...CAST["kalle"], top: "#e8303a", pants: "#e8303a", skin: "#d8c8b8" }, { turn: 0, look: [0, 0], smile: 0, seed: 1 }); const u = ramp(t, T.sofort, T.sofort + 2.5);
  person(t, lerp(260, 900, u), CAST["bernd"], { turn: -0.6, smile: -0.8, seed: 3, pose: (c) => { if (u > 0) runPose(c, t, 1.5); c.browUp = 1; } }); screen(); if (u > 0) bull(lerp(-300, 1400, u), 1450, 0.9, t, { run: 1, down: 1, angry: 1, flip: 1 });
  if (t > T.ignoriert) comic("PUPPE IGNORIERT", 540, 380, 66, -0.04, pop(t, T.ignoriert), "#ffffff"); });
// --- s11: Bewegung, nicht Rot ---
S(T.s11, T.s12, (t) => { softBg(t, "#e8ffe8", "#b8f0b8"); comic("BEWEGUNG ✅", 540, 760, 86, -0.04, pop(t, T.bewegung), "#1a8a3a"); if (t > T.rot11) comic("ROT ❌", 540, 1180, 86, 0.04, pop(t, T.rot11), "#e8303a"); });
// --- s12: Stierkampf: Tradition, gestresst ---
S(T.s12, T.s13, (t) => { softBg(t, "#ffe8c0", "#e8b878"); cloth(250, 900, "#e8303a", t, 1); bull(720, 1050, 1.0, t, { angry: t > T.gestresst ? 1 : 0, flip: 0 }); comic("ROT = TRADITION", 540, 320, 72, -0.04, pop(t, T.tradition), "#2a2228"); if (t > T.gestresst) comic("GEREIZT & GESTRESST 😤", 540, 1560, 64, 0.04, pop(t, T.gestresst), "#e8303a"); });
// --- s13: Herdentier, Revier ---
S(T.s13, T.s14, (t) => { meadow(t); bull(330, 1300, 0.7, t, { col: "#f4eedc", horns: 0, down: 1 }); bull(560, 1420, 0.6, t, { col: "#2a2228", horns: 0, down: 1, flip: 1 }); bull(800, 1260, 0.9, t, { ring: 1, flip: 1 }); comic("HERDENTIERE 🐄", 540, 380, 74, -0.04, pop(t, T.herden), "#2a2228"); if (t > T.revier) comic("VERTEIDIGEN IHR REVIER", 540, 1730, 60, 0.04, pop(t, T.revier), "#e8303a"); });
// --- s14: Rumfuchteln = Bedrohung ---
S(T.s14, T.s15, (t) => { arena(t); bull(800, 1300, 0.8, t, { angry: t > T.bedrohung ? 1 : 0, ring: 1 }); view(0, -560, 1.0); kid(t, -250 + 60 * ramp(t, T.rennst, T.rennst + 1.5), 0, 1, { turn: 0.4, smile: 0.6, teeth: 1, pose: (c) => { runPose(c, t, 1.2); c.armR = { a: 2.4 + 0.6 * Math.sin(t * 12), b: 0.5, h: "open" }; } });
  screen(); if (t > T.bedrohung) comic("BEDROHUNG ⚠️", 540, 380, 78, -0.04, pop(t, T.bedrohung), "#e8303a"); });
// --- s15: ruhig, langsam, Abstand ---
S(T.s15, T.s16, (t) => { softBg(t, "#e8f4ff", "#c0dcf0"); comic("😌 RUHIG BLEIBEN", 540, 620, 72, -0.03, pop(t, T.ruhig), "#2a2228"); comic("🐢 LANGSAM GEHEN", 540, 920, 72, 0.03, pop(t, T.langsam), "#2a2228"); comic("↔️ ABSTAND HALTEN", 540, 1220, 72, -0.03, pop(t, T.abstand), "#2a2228"); });
// --- s16: nie zwischen Kuh und Kalb ---
S(T.s16, T.s17, (t) => { meadow(t); bull(260, 1300, 0.8, t, { col: "#f4eedc", horns: 0, angry: t > T.gefaehrlicher ? 1 : 0, flip: 1 }); bull(860, 1380, 0.45, t, { col: "#f4eedc", horns: 0, down: 1 }); emoji("🚶", 560, 1300, 160); if (t > T.kalb) emoji("❌", 560, 1300, 230, pop(t, T.kalb));
  comic("KUH 🐄 + KALB", 540, 380, 74, -0.04, pop(t, T.s16 + 0.3), "#2a2228"); if (t > T.gefaehrlicher) comic("NIEMALS DAZWISCHEN", 540, 1720, 66, 0.04, pop(t, T.gefaehrlicher), "#e8303a"); });
// --- s17: Tuch egal ---
S(T.s17, T.s18, (t) => { softBg(t, "#ffe8e8", "#ffc0c0"); cloth(380, 1000, "#e8303a", t, 1); comic("DEIN ROTES TUCH?", 540, 320, 72, -0.04, pop(t, T.s17), "#2a2228"); if (t > T.egal17) comic("KOMPLETT EGAL ✅", 540, 1480, 74, 0.04, pop(t, T.egal17), "#1a8a3a"); });
// --- s18: Kumpel wedelt – Bulle kommt ---
S(T.s18, T.s19, (t) => { arena(t); const u = ramp(t, T.wedelt, T.wedelt + 1.8); bull(lerp(1100, 760, u), 1400, 0.8, t, { run: u > 0 && u < 1 ? 1 : 0, angry: 1, ring: 1, down: u > 0 ? 1 : 0 }); view(0, -560, 1.0);
  const jp = ramp(t, T.springt - 0.2, T.springt + 0.6); person(t, -150, KUMPEL, { y: lerp(-520, 0, jp) - 200 * Math.sin(jp * Math.PI), s: lerp(0.7, 1, jp), turn: 0.3, look: [0.6, 0], smile: u > 0.5 ? -0.9 : 0.6, seed: 8, pose: (c) => { c.armR = { a: 2.4 + 0.7 * Math.sin(t * 14), b: 0.6, h: "open" }; c.armL = { a: -2.4 - 0.7 * Math.sin(t * 14), b: -0.6, h: "open" }; if (u > 0.5) c.browUp = 1; c.mo = 0.5; } });
  screen(); comic("GEFÄHRLICH IST…", 540, 340, 72, -0.04, pop(t, T.kumpel), "#ffffff"); if (t > T.wedelt) comic("DER PIÇ, DER WEDELT 🙆", 540, 1700, 64, 0.04, pop(t, T.wedelt), "#e8303a"); if (t > T.springt && t < T.wedelt) comic("ER SPRINGT REIN 😱", 540, 1700, 64, 0.04, pop(t, T.springt), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { arena(t); bull(840, 1300, 0.6, t, { down: 1, ring: 1 }); view(0, -560, 1.0); kid(t, -100, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
  const BD = sh.b - sh.a, bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0, 0, 0], [1.04, 0, 0, 0]][(bk + SHOTS.indexOf(sh)) % 2], bz = FR[0] * (1 + 0.02 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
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
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = 1.05 - 0.05 * te, tr = 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.12; for (const k of [-1, 1]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.15 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
