// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Ego – Gruppenchat, Stimmen trudeln ein ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.6); softBg(t); const n = Math.min(7, Math.floor(ramp(t, 0.3, T.sieben + 0.2) * 7.99));
  egoPhone(t, () => { bub("Mia", FR8[0][1], "Wochenende was machen? 🥳", -380, pop(t, 0.1)); poll(-200, n, t, pop(t, 0.3)); for (let k = 0; k < 3; k++) bub(FR8[k + 1][0], FR8[k + 1][1], ["Bin dabei!! 🙌", "Safe 💯", "Jaaa 🔥"][k], 160 + k * 110, pop(t, T.abgest + 0.25 * k), false, 30); }, { title: "Wochenende 🎉", sub: "8 Mitglieder" });
  comic("7 VON 8 ✅", 540, 1700, 80, -0.04, pop(t, T.sieben), "#ffffff"); });
// --- s1: Nur einer nicht – Lukas ---
S(T.s1, T.s2, (t) => { softBg(t, "#ffe0b0", "#ffb0a0"); egoPhone(t, () => { poll(-380, 7, t, 1); bub("", "", "@Lukas ??? 👀", 30, pop(t, T.einer), true); bub("", "", "LUKAS!!! 😤", 140, pop(t, T.lukas1 + 0.3), true); }, { title: "Wochenende 🎉", sub: "Lukas hat nicht abgestimmt" });
  comic("SCHON WIEDER LUKAS 🙄", 540, 200, 74, 0.04, pop(t, T.lukas1), "#ffe14a"); });
// --- s2: Die Frage ---
S(T.s2, T.s3, (t) => { softBg(t, "#2a3a6a", "#5a4a8a"); lukas(t, 540, { s: 1.15, y: 1880, smile: 0.6, look: [0.4, 0.2], pose: (c) => { c.armR = { a: 1.0, b: 1.9, h: "fist" }; } });
  comic("WARUM ANTWORTET ER", 540, 300, 74, -0.03, pop(t, T.warum), "#ffffff"); comic("IN DER GRUPPE NIE? 🤔", 540, 420, 74, 0.03, pop(t, T.nie), "#ffe14a"); });
// --- s3: privat um 3 Uhr nachts – sofort ---
S(T.s3, T.s4, (t) => { bedroomN(t, 0.65); screen(); egoPhone(t, () => { bub("", "", "Bist du wach? 😅", -360, pop(t, T.privat), true); if (t > T.sofort3) bub("Lukas", LUK, "Klar, was los? 😄", -230, pop(t, T.sofort3)); }, { title: "Lukas", sub: t > T.sofort3 ? "online" : "zuletzt online 03:00", barAva: LUK, barCh: "L", bar: "#3a3f5a" });
  comic("03:00 🌙", 540, 200, 80, -0.04, pop(t, T.drei3), "#bcd0ff"); if (t > T.sofort3) comic("SOFORT ⚡", 540, 1700, 80, 0.04, pop(t, T.sofort3), "#ffe14a"); });
// --- s4: Anruf – erstes Klingeln ---
S(T.s4, T.s5, (t) => { softBg(t, "#1e2a4a", "#3a4a7a"); const up = t > T.klingeln + 0.25;
  egoPhone(t, () => { ctx.fillStyle = "#24304e"; ctx.fillRect(-272, -548, 544, 1100); ava(0, -200, 110, LUK, "L"); text("Lukas", 0, -30, 56, { font: "Nunito", weight: 900, fill: "#ffffff" }); text(up ? "00:01 📞" : "Ruft an …", 0, 40, 36, { font: "Nunito", weight: 800, fill: up ? "#7aff9a" : "#c8d0e8" });
    ell(0, 330, 60, 60, up ? "#3ac06a" : "#ff4a4a", { lw: 5 }); emoji("📞", 0, 330, 60, 1); }, { scr: "#24304e" });
  if (up) comic("ERSTES KLINGELN 🔔", 540, 200, 74, -0.04, pop(t, T.klingeln + 0.25), "#7aff9a"); });
// --- s5: in der Gruppe verschluckt ---
S(T.s5, T.s6, (t) => { softBg(t, "#c8d0d8", "#8a9aa8"); egoPhone(t, () => { for (let k = 0; k < 6; k++) bub(FR8[k][0], FR8[k][1], ["Hallo??", "Lukas lebst du?", "Erde an Lukas 🌍", "👀👀👀", "Vermisstenanzeige?", "😭"][k], -400 + k * 150, pop(t, T.s5 + 0.3 * k), false, 30); }, { title: "Wochenende 🎉", sub: "Lukas: zuletzt online vor 3 Wochen" });
  if (t > T.weg5) { comic("SPURLOS WEG", 540, 200, 80, 0.04, pop(t, T.weg5), "#ffffff"); } });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { softBg(t, "#ffe14a", "#ffb43a"); emoji("🔑", 540, 860, 280, pop(t, T.s6 + 0.15), Math.sin(t * 3) * 0.15); comic("DER TRICK", 540, 400, 80, -0.04, pop(t, T.trick6), "#ffffff"); comic("AM ENDE 👀", 540, 1450, 80, 0.04, pop(t, T.trick6 + 0.4), "#2a2228"); WHITE = flash(t, T.s6, 0.3, 0.5); });
// --- s7: Theorie 1 – Batman ---
S(T.s7, T.s8, (t) => { city(t, ramp(t, T.batman - 0.2, T.batman + 0.3)); screen(); ctx.save(); ctx.translate(0, Math.sin(t * 2) * 10);
  lukas(t, 540, { s: 1.0, y: 1950, smile: 0.7, cast: { ...LUKAS, top: "#2a2a3a", cape: "#1a1a2a" }, look: [0.2, -0.3], pose: (c) => { lukasMask(c); c.armR = { a: 2.7, b: 0.2, h: "fist" }; } }); ctx.restore(); screen();
  comic("THEORIE 1️⃣", 540, 200, 76, -0.04, pop(t, T.eins), "#ffffff"); if (t > T.batman) comic("ER IST BATMAN 🦇", 540, 1720, 80, 0.04, pop(t, T.batman), "#ffe14a"); });
// --- s8: Theorie 2 – Zeitreisender ---
S(T.s8, T.s9, (t) => { softBg(t, "#1a0a3a", "#3a1a6a"); spiral(540, 900, 420, t); ctx.save(); ctx.translate(540, 900); ctx.rotate(Math.sin(t * 1.5) * 0.15); ctx.translate(-540, -900);
  lukas(t, 540, { s: 0.85, y: 1400, smile: 0.5, look: [0, -0.2], pose: (c) => { c.armL = { a: 2.4, b: 0.6, h: "open" }; c.armR = { a: 2.4, b: 0.6, h: "open" }; } }); ctx.restore(); screen();
  comic("THEORIE 2️⃣", 540, 200, 76, -0.04, pop(t, T.zwei), "#ffffff"); if (t > T.zeit) comic("ZEITREISENDER ⏳", 540, 1600, 76, 0.04, pop(t, T.zeit), "#7affea"); if (t > T.jahr) comic("LIEST ES 2027", 540, 1740, 70, -0.03, pop(t, T.jahr), "#ffe14a"); });
// --- s9: Theorie 3 – Omas Handy ---
S(T.s9, T.s10, (t) => { bgRoom({}); view(0, -620, 0.95); person(t, 0, CAST.oma, { s: 1.15, smile: -0.1, look: [0, 0.5], seed: 4, pose: (c) => { c.armR = { a: 0.9, b: 1.8, h: "fist" }; c.armL = { a: 0.9, b: 1.8, h: "fist" }; c.brow = 0.4; } }); screen();
  emoji("📱", 540, 1020, 140, 1, Math.sin(t * 2) * 0.1); thought(780, 520, 340, 200, "Wo ist\ndie Gruppe?", 46, pop(t, T.findet));
  comic("THEORIE 3️⃣", 540, 200, 76, -0.04, pop(t, T.drei9), "#ffffff"); if (t > T.oma) comic("OMAS HANDY 👵", 540, 1720, 80, 0.04, pop(t, T.oma), "#ffe14a"); });
// --- s10: echte Antwort ---
S(T.s10, T.s11, (t) => { softBg(t, "#ffffff", "#e0ecff"); emoji("🔬", 540, 900, 300, pop(t, T.s10 + 0.1)); comic("DIE ECHTE ANTWORT", 540, 380, 78, -0.04, pop(t, T.echt), "#3a8ae8"); comic("NOCH LUSTIGER 😂", 540, 1500, 76, 0.04, pop(t, T.lustig), "#2a2228"); });
// --- s11: jeder denkt, ein anderer antwortet ---
S(T.s11, T.s12, (t) => { softBg(t, "#dff3ff", "#b8e0f5"); emoji("📱", 540, 560, 160, 1, Math.sin(t * 8) * 0.12 * (Math.sin(t * 3) > 0)); comic("„Wer bringt Snacks?“", 540, 380, 60, 0, 1, "#2a2228");
  for (let k = 0; k < 7; k++) { const x = 140 + k * 133, y = 1050 + (k % 2) * 120; ava(x, y, 58, FR8[k][1], FR8[k][0][0]); if (t > T.anderer) emoji("👉", x + 20, y - 90, 60, pop(t, T.anderer + 0.08 * k), k % 2 ? 0.4 : -0.4 + Math.PI * 0); }
  if (t > T.anderer) comic("„MACHT SCHON WER ANDERS“", 540, 1580, 56, 0.03, pop(t, T.anderer + 0.3), "#ff5a5a"); });
// --- s12: Zuschauer-Effekt ---
S(T.s12, T.s13, (t) => { softBg(t, "#fff4d8", "#ffd8a8"); const n = 1 + Math.floor(ramp(t, T.s12 + 0.3, T.weniger) * 30); for (let k = 0; k < n; k++) { const x = 140 + (k % 6) * 160, y = 700 + Math.floor(k / 6) * 140; emoji("👀", x, y, 90, 1); }
  comic("ZUSCHAUER-EFFEKT", 540, 380, 78, -0.04, pop(t, T.effekt), "#e8603a"); if (t > T.weniger) comic("JE MEHR LEUTE, DESTO WENIGER", 540, 1560, 54, 0.03, pop(t, T.weniger), "#2a2228"); });
// --- s13: privat – nur du und er ---
S(T.s13, T.s14, (t) => { softBg(t, "#d8ffe0", "#a8e8b8"); ava(330, 900, 140, "#3f86d8", "🙂"); ava(750, 900, 140, LUK, "L"); line([[480, 900], [600, 900]], { lw: 12, stroke: "#2a2228" }); emoji("💬", 540, 760, 110, pop(t, T.privat13 + 0.2));
  comic("NUR DU & ER", 540, 400, 80, -0.04, pop(t, T.privat13), "#2a2228"); if (t > T.klar) comic("SONNENKLAR ☀️", 540, 1450, 80, 0.04, pop(t, T.klar), "#e89a1a"); });
// --- s14: 200 ungelesene ---
S(T.s14, T.s15, (t) => { softBg(t, "#ffe0e0", "#ffb0b0"); const n = Math.floor(lerp(3, 200, eio(ramp(t, T.s14 + 0.2, T.zweih + 0.6))));
  egoPhone(t, () => { for (let k = 0; k < 9; k++) bub(FR8[k % 7][0], FR8[k % 7][1], ["😂😂😂", "Wer kommt?", "Ich nicht", "Doch!", "🍕?", "Lol", "Sticker", "🔥🔥", "Hä?"][k], -420 + k * 105 - ((t * 400) % 105), 1, false, 26); }, { title: "Wochenende 🎉", sub: "tippt …" });
  screen(); badge(870, 330, n, 1.3); if (t > T.zweih) comic("200 UNGELESEN 😵", 540, 1740, 78, 0.04, pop(t, T.zweih + 0.4), "#ff3a4a"); });
// --- s15: stumm schalten, rutscht nach unten ---
S(T.s15, T.s16, (t) => { softBg(t, "#e8eef5", "#c8d4e0"); const u = eio(ramp(t, T.unten - 0.4, T.unten + 0.3));
  egoPhone(t, () => { const L = [["Mama ❤️", "#ff7a9a"], ["Lukas & Du", LUK], ["Fußball", "#3aa85a"], ["Oma", "#9a6aef"], ["Schule", "#e8603a"]]; for (let k = 0; k < 5; k++) { const y = -380 + k * 150; rrect(-250, y, 500, 130, 20, "#ffffff", { lw: 3 }); ava(-180, y + 65, 45, L[k][1], L[k][0][0]); text(L[k][0], -110, y + 65, 34, { font: "Nunito", weight: 800, fill: "#2a2228", align: "left" }); }
    const gy = lerp(-530, 380, u); rrect(-250, gy, 500, 130, 20, "#fff4d8", { lw: 4 }); ava(-180, gy + 65, 45, "#ffb43a", "🎉"); text("Wochenende-Crew", -110, gy + 45, 32, { font: "Nunito", weight: 900, fill: "#2a2228", align: "left" }); text("🔕 stumm", -110, gy + 90, 26, { font: "Nunito", weight: 800, fill: "#9a9aa8", align: "left" }); }, { title: "Chats", sub: "Lukas' Handy", barAva: LUK, barCh: "L", bar: "#3a3f5a" });
  comic("STUMM 🔕", 540, 200, 80, -0.04, pop(t, T.stumm), "#2a2228"); });
// --- s16: Sticker und Sprachnachrichten ---
S(T.s16, T.s17, (t) => { softBg(t, "#f0e0ff", "#d0b8f0"); egoPhone(t, () => { for (let k = 0; k < 4; k++) emoji(["🐸", "🤡", "🦆", "💅"][k], k % 2 ? 120 : -120, -330 + k * 140, 110, pop(t, T.sticker + 0.15 * k)); for (let k = 0; k < 3; k++) voiceMsg(240 + k * 95, pop(t, T.sprach + 0.2 * k), ["4:37", "7:12", "12:58"][k]); }, { title: "Wochenende 🎉", sub: "Jonas nimmt Audio auf …" });
  comic("NÖ. 🙅", 540, 200, 80, -0.04, pop(t, T.s17 - 0.6), "#2a2228"); });
// --- s17: Trick – mit Namen ---
S(T.s17, T.s18, (t) => { softBg(t, "#fff8c0", "#ffe080"); egoPhone(t, () => { poll(-400, 7, t, 1); bub("", "", "Lukas, bist du Samstag dabei? 🎳", 0, pop(t, T.samstag), true, 30); if (t > T.sofort17) bub("Lukas", LUK, "Klar!! Bin dabei 👍", 130, pop(t, T.sofort17)); }, { title: "Wochenende 🎉", sub: "8 Mitglieder" });
  comic("MIT NAMEN 📛", 540, 200, 80, -0.04, pop(t, T.namen), "#2a2228"); if (t > T.sofort17) comic("ES KLAPPT! ✅", 540, 1740, 80, 0.04, pop(t, T.sofort17), "#3ac06a"); });
// --- s18: Twist – drei Wochen später ---
S(T.s18, T.s19, (t) => { const late = t > T.dabei - 0.2; softBg(t, "#c8d0d8", "#8a9aa8");
  egoPhone(t, () => { text("— 3 Wochen später —", 0, -380, 30, { font: "Nunito", weight: 900, fill: "#7a7a8a" }); if (late) bub("Lukas", LUK, "Bin dabei, Leute! 🙌", -300, pop(t, T.dabei)); if (t > T.bloed) { bub("Mia", FR8[0][1], "Das war letzte Woche 💀", -150, pop(t, T.bloed)); bub("Ben", FR8[1][1], "LUKAS 😭😭😭", 0, pop(t, T.letzte + 0.2)); } }, { title: "Wochenende 🎉", sub: "8 Mitglieder" });
  comic("3 WOCHEN SPÄTER ⏳", 540, 200, 74, -0.04, pop(t, T.wochen), "#ffffff"); });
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
