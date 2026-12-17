// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Ego – du fragst Marvin ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.6); softBg(t, "#d8f0ff", "#a8d0f0"); egoPhone(t, () => { bub("", "", "Kommst du heute Abend mit? 🍕", -380, pop(t, 0.15), true); }, MCH("online"));
  comic("NUR EINE FRAGE 🙂", 540, 200, 74, -0.04, pop(t, T.kumpel), "#2a2228"); });
// --- s1: 7:12 Sprachnachricht ---
S(T.s1, T.s2, (t) => { softBg(t, "#ffe0e0", "#ffb0b0"); egoPhone(t, () => { bub("", "", "Kommst du heute Abend mit? 🍕", -380, 1, true); if (t < T.sprach1) text("🎤 Marvin nimmt Audio auf …", 0, -200, 30, { font: "Nunito", weight: 800, fill: "#7a7a8a" }); else voiceMsg(-230, pop(t, T.sprach1), "7:12"); }, MCH(t < T.sprach1 ? "nimmt Audio auf …" : "online"));
  if (t > T.sieben) comic("7 MINUTEN 12 😐", 540, 1720, 76, 0.04, pop(t, T.sieben), "#ff3a4a"); });
// --- s2: Warum redet dieser Piç so lange? ---
S(T.s2, T.s3, (t) => { softBg(t, "#2a3a6a", "#5a4a8a"); marvin(t, 540, 1880, 1.15, 1); screen(); for (let k = 0; k < 4; k++) { const a = ((t - T.s2) * 0.8 + k / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(a * Math.PI); text(["bla", "und dann", "also …", "ähm"][k], 300 + 480 * hash(k, 3), 900 - a * 400, 48, { font: "Nunito", weight: 900, fill: "#ffffff" }); ctx.restore(); }
  comic("WARUM REDET ER", 540, 300, 74, -0.03, pop(t, T.warum), "#ffffff"); comic("SO LANGE? 🤔", 540, 420, 74, 0.03, pop(t, T.lange), "#ffe14a"); });
// --- s3: Antwort „Ja“ nach 6:40 ---
S(T.s3, T.s4, (t) => { softBg(t, "#ffe8c8", "#ffc890"); const p = ramp(t, T.s3 + 0.2, T.sechs + 0.4); egoPhone(t, () => { voiceMsg(-300, 1, "7:12"); rrect(-180, -190, 360, 16, 8, "#e0dcd6", { lw: 0 }); rrect(-180, -190, 360 * 0.93 * p, 16, 8, "#3a8ae8", { lw: 0 }); text(`${Math.floor(400 * p / 60)}:${String(Math.floor(400 * p % 60)).padStart(2, "0")}`, 0, -130, 44, { font: "Nunito", weight: 900, fill: "#3a8ae8" });
    if (p >= 1) bub("Marvin", "#c84b3a", "„… also ja.“", -40, pop(t, T.sechs + 0.4)); }, MCH("online"));
  comic("DIE ANTWORT: JA", 540, 200, 74, -0.04, pop(t, T.ja3), "#2a2228"); if (p >= 1) comic("NACH 6:40 💀", 540, 1720, 80, 0.04, pop(t, T.sechs + 0.4), "#ff3a4a"); });
// --- s4: drei Erklärungen ---
S(T.s4, T.s5, (t) => { softBg(t, "#e8f0ff", "#c8d8f5"); comic("3 ERKLÄRUNGEN", 540, 330, 80, -0.03, pop(t, T.drei4), "#2a2228");
  for (const [x, e, lab, col, tt, rot] of [[200, "🎙️", "NAJA …", "#9a6aef", T.unwahr, -0.06], [540, "💸", "NAJA …", "#9a6aef", T.unwahr + 0.3, 0.03], [880, "🧠", "LOGISCH", "#3a8ae8", T.logisch4, 0.06]]) { const a = pop(t, tt); if (a <= 0) continue; screen(); ctx.save(); ctx.translate(x, 950); ctx.rotate(rot); ctx.scale(a, a); rrect(-150, -220, 300, 440, 36, "#ffffff", { lw: 8 }); emoji(e, 0, -50, 150, 1); text(lab, 0, 130, 46, { font: "Nunito", weight: 900, fill: col }); ctx.restore(); } });
// --- s5: Podcaster ---
S(T.s5, T.s6, (t) => { softBg(t, "#1a1a2a", "#3a2a4a"); rrect(330, 330, 420, 120, 30, "#ff3a4a", { lw: 6 }); text("ON AIR", 540, 392, 70, { font: "Nunito", weight: 900, fill: "#ffffff" }); marvin(t, 540, 1900, 1.1, 1); screen(); emoji("🎙️", 760, 1150, 200, 1, -0.2); emoji("🎧", 540, 700, 120, pop(t, T.podcaster));
  comic("PODCASTER 🎙️", 540, 1620, 80, 0.04, pop(t, T.podcaster), "#ffe14a"); if (t > T.show) comic("„MARVIN TALKS“", 540, 1760, 66, -0.03, pop(t, T.show), "#ffffff"); });
// --- s6: pro Minute bezahlt ---
S(T.s6, T.s7, (t) => { softBg(t, "#d8ffe0", "#a8e8b8"); for (let k = 0; k < 16; k++) emoji("💸", hash(k, 1) * W, ((t - T.s6) * 300 + hash(k, 2) * 1900) % 1900, 80, ramp(t, T.minute - 0.2, T.minute + 0.3), Math.sin(t * 3 + k) * 0.3); marvin(t, 540, 1880, 1.1, 1, { smile: 1, teeth: 1 }); screen();
  comic("PRO MINUTE BEZAHLT 💰", 540, 300, 70, -0.04, pop(t, T.minute), "#2a2228"); if (t > T.firma) comic("GEHEIME FIRMA 🕶️", 540, 1700, 76, 0.04, pop(t, T.firma), "#3aa85a"); });
// --- s7: logische Erklärung ---
S(T.s7, T.s8, (t) => { softBg(t, "#ffffff", "#e0ecff"); emoji("🔬", 540, 900, 300, pop(t, T.s7 + 0.1)); comic("DIE LOGISCHE ERKLÄRUNG", 540, 380, 70, -0.04, pop(t, T.logisch7), "#3a8ae8"); WHITE = flash(t, T.s7, 0.25, 0.4); });
// --- s8: Sprechen leicht, Schreiben schwer ---
S(T.s8, T.s9, (t) => { softBg(t, "#fff4d8", "#ffd8a8"); emoji("🧠", 540, 520, 200, 1); for (const [x, e, lab, col, tt, f] of [[300, "🗣️", "LEICHT", "#3aa85a", T.sprechen8, "😌"], [780, "✍️", "MÜHSAM", "#e8603a", T.schreiben, "😓"]]) { const a = pop(t, tt); if (a <= 0) continue; ctx.save(); ctx.translate(x, 1050); ctx.scale(a, a); emoji(e, 0, 0, 200, 1); emoji(f, 90, -90, 90, 1); text(lab, 0, 190, 64, { font: "Nunito", weight: 900, fill: col, stroke: "#ffffff", sw: 12 }); ctx.restore(); } });
// --- s9: Tippen – nachdenken, kürzen, korrigieren ---
S(T.s9, T.s10, (t) => { softBg(t, "#e8eef5", "#c8d4e0"); const str = "Ja komm mit, aber vllt später weil"; const n = Math.floor(ramp(t, T.s9, T.korrigieren) * str.length), del = t > T.korrigieren ? Math.floor(ramp(t, T.korrigieren, T.s10) * 26) : 0;
  egoPhone(t, () => { rrect(-250, 300, 500, 90, 30, "#ffffff", { lw: 4 }); text(str.slice(0, Math.max(0, n - del)) + (Math.sin(t * 10) > 0 ? "|" : ""), -225, 345, 28, { font: "Nunito", weight: 800, fill: "#2a2228", align: "left" }); rect(-272, 410, 544, 140, "#d0d4da", { lw: 0 }); for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) rrect(-255 + c * 57, 420 + r * 62, 50, 54, 8, "#ffffff", { lw: 2 }); }, MCH("online"));
  comic("NACHDENKEN 🤔", 540, 200, 74, -0.04, pop(t, T.tippen), "#2a2228"); if (t > T.korrigieren) comic("KORRIGIEREN ⌫", 540, 1700, 74, 0.04, pop(t, T.korrigieren), "#e8603a"); });
// --- s10: drauflos plappern ---
S(T.s10, T.s11, (t) => { softBg(t, "#ffe0f0", "#ffb8d8"); marvin(t, 540, 1880, 1.15, 1); screen(); for (let k = 0; k < 7; k++) { const a = ((t - T.s10) * 0.7 + k / 7) % 1; ctx.save(); ctx.globalAlpha = Math.sin(a * Math.PI); text(["und dann", "also", "warte", "ähm", "egal", "lol", "jedenfalls"][k], 200 + 680 * hash(k, 5), 1000 - a * 600, 44, { font: "Nunito", weight: 900, fill: "#2a2228" }); ctx.restore(); }
  comic("EINFACH DRAUFLOS 🌊", 540, 300, 74, -0.04, pop(t, T.plapperst), "#e8603a"); });
// --- s11: bequem für ihn, Arbeit für dich ---
S(T.s11, T.s12, (t) => { softBg(t, "#f0e8ff", "#d0c0f0"); emoji("⚖️", 540, 700, 220, 1); ava(300, 1080, 130, "#c84b3a", "M"); emoji("😌", 300, 1080, 130, 1); ava(780, 1080, 130, "#3f86d8", "D"); emoji("😩", 780, 1080, 130, 1);
  if (t > T.bequem) text("BEQUEM", 300, 1290, 60, { font: "Nunito", weight: 900, fill: "#3aa85a", stroke: "#ffffff", sw: 12 }); if (t > T.arbeit) text("ARBEIT", 780, 1290, 60, { font: "Nunito", weight: 900, fill: "#e8603a", stroke: "#ffffff", sw: 12 });
  comic("FÜR IHN vs. FÜR DICH", 540, 330, 66, -0.03, pop(t, T.s11 + 0.2), "#2a2228"); });
// --- s12: alles anhören ---
S(T.s12, T.s13, (t) => { softBg(t, "#e8f4ff", "#c8e0f8"); egoPhone(t, () => { voiceMsg(-300, 1, "7:12"); rrect(-180, -190, 360, 16, 8, "#e0dcd6", { lw: 0 }); rrect(-180, -190, 360 * 0.08 * ramp(t, T.s12, T.s13), 16, 8, "#3a8ae8", { lw: 0 }); emoji("🐌", 0, 0, 160, 1); }, MCH("online"));
  comic("ALLES ANHÖREN 🎧", 540, 200, 74, -0.04, pop(t, T.anhoeren), "#2a2228"); if (t > T.text12) comic("KEIN ÜBERFLIEGEN ❌", 540, 1700, 70, 0.04, pop(t, T.text12), "#e8603a"); });
// --- s13: Lesen doppelt so schnell ---
S(T.s13, T.s14, (t) => { softBg(t, "#fff8c0", "#ffe080"); const u = ramp(t, T.s13 + 0.2, T.s14);
  for (const [y, e, sp, col] of [[800, "📖", 1, "#3aa85a"], [1150, "👂", 0.5, "#e8603a"]]) { emoji(e, 150, y, 110, 1); rrect(250, y - 30, 700, 60, 30, "#ffffff", { lw: 5 }); rrect(250, y - 30, 700 * Math.min(1, u * sp), 60, 30, col, { lw: 0 }); }
  comic("LESEN = 2× SCHNELLER", 540, 380, 68, -0.04, pop(t, T.doppelt13), "#2a2228"); });
// --- s14: denkt laut ---
S(T.s14, T.s15, (t) => { softBg(t, "#2a3a6a", "#5a4a8a"); emoji("⏰", 820, 560, 160, 1, Math.sin(t * 8) * 0.2); marvin(t, 540, 1880, 1.15, 1); screen(); thought(330, 560, 360, 220, "hm …\nwo war ich?", 44, pop(t, T.laut));
  if (t > T.lange14) comic("MERKT ES NICHT ⏳", 540, 1720, 74, 0.04, pop(t, T.lange14), "#ffe14a"); });
// --- s15: Trick – 2x Geschwindigkeit ---
S(T.s15, T.s16, (t) => { softBg(t, "#d8ffe0", "#a8e8b8"); egoPhone(t, () => { voiceMsg(-300, 1, "7:12"); rrect(150, -180, 110, 70, 30, "#3a8ae8", { lw: 4 }); text("2×", 205, -144, 40, { font: "Nunito", weight: 900, fill: "#ffffff" }); if (t > T.eich) emoji("🐿️", 0, 60, 220, pop(t, T.eich), Math.sin(t * 14) * 0.15); }, MCH("online"));
  comic("2× SPEED ⏩", 540, 200, 80, -0.04, pop(t, T.trick), "#3aa85a"); if (t > T.fertig) comic("DOPPELT SO SCHNELL ✅", 540, 1720, 66, 0.04, pop(t, T.fertig), "#2a2228"); });
// --- s16: Rache – 8 Minuten zurück ---
S(T.s16, T.s17, (t) => { softBg(t, "#ffe0e0", "#ffb0b0"); egoPhone(t, () => { voiceMsg(-300, 1, "7:12"); ctx.save(); ctx.translate(70, 0); voiceMsg(-120, pop(t, T.acht), "8:00"); ctx.restore(); }, MCH("online"));
  comic("RACHE: 8 MINUTEN 😈", 540, 200, 72, -0.04, pop(t, T.acht), "#e8603a"); });
// --- s17: abends – 9 Minuten ---
S(T.s17, T.s18, (t) => { softBg(t, "#0e1430", "#2a3460"); egoPhone(t, () => { if (t > T.neun - 0.3) voiceMsg(-300, pop(t, T.neun - 0.3), "9:03"); else text("🎤 Marvin nimmt Audio auf …", 0, -260, 30, { font: "Nunito", weight: 800, fill: "#7a7a8a" }); }, MCH("online"));
  comic("AM ABEND 🌙", 540, 200, 76, -0.04, pop(t, T.abend), "#ffffff"); if (t > T.neun) comic("9 MINUTEN 💀", 540, 1720, 80, 0.04, pop(t, T.neun), "#ff3a4a"); });
// --- s18: am Ende – keine Zeit ---
S(T.s18, T.s19, (t) => { softBg(t, "#c8d0d8", "#8a9aa8"); egoPhone(t, () => { voiceMsg(-380, 1, "9:03"); rrect(-180, -295, 360 * 0.99, 16, 8, "#3a8ae8", { lw: 0 }); if (t > T.nicht18) bub("Marvin", "#c84b3a", "„… also ich komm doch nicht.“", -200, pop(t, T.nicht18)); if (t > T.zeit18) bub("Marvin", "#c84b3a", "„Keine Zeit 😅“", -70, pop(t, T.zeit18)); }, MCH("online"));
  if (t > T.zeit18) comic("KEINE ZEIT?! 🤡", 540, 200, 80, -0.04, pop(t, T.zeit18 + 0.2), "#ff3a4a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { softBg(t, "#bfe6ff", "#ffe0b0"); screen(); kid(t, 540, 1850, 1.35, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
