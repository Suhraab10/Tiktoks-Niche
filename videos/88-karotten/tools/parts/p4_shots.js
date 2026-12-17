// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Oma mit Karotten ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); kueche(t); person(t, 0, CAST["oma"], { turn: 0, look: [0, 0.3], smile: 0.8, seed: 4, pose: (c) => { c.mo = t < T.augen + 0.6 ? 0.25 + 0.5 * Math.abs(Math.sin(t * 10)) : 0.1; c.armR = { a: 0.9 + 0.3 * Math.sin(t * 4), b: 1.2, h: "open" }; } }); tisch(t, 10);
  comic("🥕 ISS!", 540, 1620, 80, -0.04, pop(t, 0.3), "#ffffff"); if (t > T.augen) comic("GUT FÜR DIE AUGEN 👀", 540, 1750, 64, 0.04, pop(t, T.augen), "#ffe14a"); });
// --- s1: Bruder frisst alles, sieht im Dunkeln ---
S(T.s1, T.s2, (t) => { kueche(t); person(t, 0, BRO, { turn: 0, look: [0, 0.2], smile: 0.9, seed: 6, pose: (c) => { c.mo = t < T.frisst + 2 ? 0.2 + 0.4 * Math.abs(Math.sin(t * 14)) : 0.3; c.armR = { a: 2.2, b: 1.4, h: "fist" }; } }); tisch(t, Math.max(0, 10 - Math.floor(ramp(t, T.frisst, T.frisst + 1.8) * 10)));
  if (t > T.dunkeln) { screen(); ctx.save(); ctx.globalAlpha = 0.85 * ramp(t, T.dunkeln, T.dunkeln + 0.3); ctx.fillStyle = "#050814"; ctx.fillRect(0, 0, W, H); ctx.restore(); emoji("😎", 540, 800, 200, pop(t, T.dunkeln)); comic("ICH SEH IM DUNKELN!", 540, 1650, 70, 0.04, pop(t, T.dunkeln), "#ffe14a"); } });
// --- s2: Frage ---
S(T.s2, T.s3, (t) => { softBg(t, "#fff0d8", "#ffc890"); carrot(380, 800, 2.0, 0.3); eye(700, 900, 0.9); comic("STIMMT DAS? 🤔", 540, 360, 80, -0.04, pop(t, T.stimmt), "#2a2228"); if (t > T.luege) comic("ODER EINE LÜGE?", 540, 1550, 72, 0.04, pop(t, T.luege), "#e8303a"); });
// --- s3: Lüge, absichtlich ---
S(T.s3, T.s4, (t) => { softBg(t, "#ffe0e0", "#ffb0b0"); carrot(540, 760, 2.4, 0); stamp("LÜGE", 540, 960, pop(t, T.luege3)); if (t > T.absichtlich) comic("ABSICHTLICH ERFUNDEN 🤥", 540, 1600, 64, 0.04, pop(t, T.absichtlich), "#2a2228"); });
// --- s4: WW2, Bomber über London ---
S(T.s4, T.s5, (t) => { city(t, 0); searchlights(t); screen(); for (let k = 0; k < 3; k++) plane(((t - T.s4) * 140 + k * 300) % 1400 - 200, 380 + k * 150, 0.8, 0, "#3a3a44");
  comic("ZWEITER WELTKRIEG", 540, 1450, 70, -0.04, pop(t, T.s4), "#ffffff"); if (t > T.london) comic("LONDON, NACHTS 🌙", 540, 1580, 66, 0.04, pop(t, T.london), "#ffe14a"); });
// --- s5: Abschüsse im Dunkeln ---
S(T.s5, T.s6, (t) => { city(t, 0); searchlights(t); screen(); const u = ramp(t, T.abschiessen, T.abschiessen + 1.6); plane(lerp(300, 600, u), lerp(500, 1100, u), 0.8, u * 0.9, "#3a3a44"); if (u > 0 && u < 1) for (let k = 0; k < 6; k++) ell(lerp(300, 600, u) - k * 40, lerp(500, 1100, u) - k * 60, 30 + k * 6, 30 + k * 6, "#5a5a60", { lw: 0 });
  plane(200 + (t - T.s5) * 160, 400, 0.6, 0.1, "#6a8a5a"); comic("EINER NACH DEM ANDEREN 💥", 540, 1600, 62, 0.04, pop(t, T.abschiessen), "#ffffff"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { softBg(t, "#e8e0ff", "#a8a0e0"); emoji("🕵️", 540, 860, 300 * (1 + 0.04 * Math.sin(t * 6)), pop(t, T.s6)); comic("DER ECHTE TRICK?", 540, 360, 76, -0.04, pop(t, T.trick), "#2a2228"); comic("GLEICH 👀", 540, 1500, 72, 0.04, pop(t, T.gleich), "#ffffff"); });
// --- s7: Katzenauge ---
S(T.s7, T.s8, (t) => { softBg(t, "#e8e0d0", "#c8b8a0"); paper(540, 900, 760, 980, "DAILY NEWS", () => { rrect(-240, -280, 480, 380, 10, "#d8d0c0", { lw: 5 }); text("👨‍✈️", 0, -80, 220, { font: "Noto Color Emoji" }); text("John Cunningham", 0, 180, 52, { font: "PatrickHand", fill: "#2a2228" }); }, -0.03);
  if (t > T.katzenauge) comic("„KATZENAUGE“ 🐱", 540, 1500, 76, 0.04, pop(t, T.katzenauge), "#e8303a"); comic("DER BESTE PILOT", 540, 280, 72, -0.04, pop(t, T.s7), "#2a2228"); });
// --- s8: offizielle Story: Karotten ---
S(T.s8, T.s9, (t) => { softBg(t, "#fff0d8", "#ffc890"); emoji("👨‍✈️", 540, 760, 260); for (let k = 0; k < 7; k++) carrot(200 + k * 115, 1150 + Math.sin(t * 3 + k) * 10, 0.8, 0.2 * Math.sin(k)); comic("OFFIZIELL: KAROTTEN 🥕", 540, 340, 66, -0.04, pop(t, T.karotten8), "#2a2228"); if (t > T.nachts) comic("DARUM SIEHT ER NACHTS", 540, 1600, 64, 0.04, pop(t, T.nachts), "#e8303a"); });
// --- s9: in Wahrheit: Radar ---
S(T.s9, T.s10, (t) => { nightBg2(t); plane(540, 880, 2.0, -0.05, "#6a8a5a", { radar: 1 }); if (t > T.radar) { ctx.save(); ctx.globalAlpha = 0.5; for (let k = 1; k < 4; k++) ell(860, 830, 60 * k + (t * 120) % 60, 60 * k + (t * 120) % 60, "rgba(0,0,0,0)", { lw: 5, stroke: "#5aff7a" }); ctx.restore(); }
  comic("IN WAHRHEIT…", 540, 340, 76, -0.04, pop(t, T.wahrheit), "#ffffff"); if (t > T.radar) stamp("GEHEIMES RADAR", 540, 1450, pop(t, T.radar), "#ffe14a", -0.08); });
// --- s10: orten ohne sehen ---
S(T.s10, T.s11, (t) => { nightBg2(t, "#04060e", "#0a1428"); radar(540, 900, 380, t, pop(t, T.orten)); comic("ORTEN 📡", 540, 340, 80, -0.04, pop(t, T.orten), "#5aff7a"); if (t > T.sehen) comic("OHNE ZU SEHEN", 540, 1520, 72, 0.04, pop(t, T.sehen), "#ffffff"); });
// --- s11: geheim halten ---
S(T.s11, T.s12, (t) => { softBg(t, "#e8e0d0", "#b8a888"); rrect(240, 560, 600, 760, 20, "#d8b878", { lw: 8 }); rrect(240, 500, 260, 90, 20, "#d8b878", { lw: 8 }); emoji("📡", 540, 900, 200); stamp("STRENG GEHEIM", 540, 1150, pop(t, T.s11 + 0.3), "#e8303a", -0.15); if (t > T.keinenfall) comic("NIEMAND DARF'S WISSEN 🤫", 540, 1600, 64, 0.04, pop(t, T.keinenfall), "#2a2228"); });
// --- s12: auf die Karotten geschoben, Welt glaubt es ---
S(T.s12, T.s13, (t) => { softBg(t, "#e0f0ff", "#a8d0f0"); emoji("🌍", 540, 900, 380, 1, t * 0.2); carrot(540 + Math.cos(t * 2) * 300, 900 + Math.sin(t * 2) * 300, 0.9, t * 2 + 1.6); comic("SCHULD: DIE KAROTTEN 🥕", 540, 340, 64, -0.04, pop(t, T.karotten12), "#2a2228"); if (t > T.glaubte) comic("ALLE GLAUBEN ES", 540, 1600, 74, 0.04, pop(t, T.glaubte), "#e8303a"); });
// --- s13: Plakate, Karotte am Stiel ---
S(T.s13, T.s14, (t) => { softBg(t, "#fff4d8", "#ffd890"); paper(320, 820, 440, 640, "ESST KAROTTEN!", () => carrot(0, -40, 1.3, 0.2), -0.06); if (t > T.stiel) { ctx.save(); ctx.translate(780, 860); line([[0, 60], [0, 260]], { lw: 14, stroke: "#c8a070" }); carrot(0, -60, 1.1, 0); ctx.restore(); emoji("🍦", 780, 1340, 120, pop(t, T.eis)); emoji("❌", 780, 1340, 160, pop(t, T.eis + 0.2)); }
  comic("PLAKATE & REZEPTE", 540, 280, 70, -0.04, pop(t, T.plakate), "#2a2228"); if (t > T.stiel) comic("KAROTTE STATT EIS 😭", 540, 1620, 66, 0.04, pop(t, T.stiel), "#e8303a"); });
// --- s14: Vitamin A ---
S(T.s14, T.s15, (t) => { softBg(t, "#fff0d8", "#ffc890"); carrot(540, 760, 2.4, 0); sparkles(540, 860, 300, t, pop(t, T.vitamin)); if (t > T.vitamin) { rrect(330, 1260, 420, 140, 70, "#ffffff", { lw: 7 }); text("VITAMIN A", 540, 1336, 64, { font: "Nunito", weight: 900, fill: "#ff7a1a" }); } comic("EIN BISSCHEN WAHRHEIT", 540, 300, 66, -0.04, pop(t, T.s14), "#2a2228"); });
// --- s15: ohne Vitamin A schlechter im Dunkeln ---
S(T.s15, T.s16, (t) => { nightBg2(t, "#04060e", "#141a34"); eye(540, 900, 1.6, 0.6 * ramp(t, T.ohne, T.ohne + 1)); comic("OHNE VITAMIN A", 540, 340, 72, -0.04, pop(t, T.ohne), "#ffffff"); if (t > T.schlechter) comic("IM DUNKELN SCHLECHTER 🌑", 540, 1520, 64, 0.04, pop(t, T.schlechter), "#ffe14a"); });
// --- s16: genug = extra bringt nichts ---
S(T.s16, T.s17, (t) => { softBg(t, "#e8f4e8", "#b8e0b8"); rrect(190, 820, 700, 140, 70, "#ffffff", { lw: 8 }); rrect(200, 830, 680 * ramp(t, T.s16, T.genug + 0.4), 120, 60, "#3ac06a", { lw: 0 }); text("VOLL ✅", 540, 896, 60, { font: "Nunito", weight: 900, fill: "#2a2228" });
  if (t > T.extra) for (let k = 0; k < 4; k++) { const f = ((t - T.extra) * 0.8 + k / 4) % 1; carrot(300 + k * 160, 600 - 300 * Math.sin(f * Math.PI) + 200 * f, 0.6, f * 6); } comic("GENUG IST GENUG", 540, 340, 72, -0.04, pop(t, T.genug), "#2a2228"); if (t > T.nichts) comic("EXTRA BRINGT NICHTS", 540, 1450, 66, 0.04, pop(t, T.nichts), "#e8303a"); });
// --- s17: Haut wird orange ---
S(T.s17, T.s18, (t) => { softBg(t, "#fff0e0", "#ffd0a0"); const o = ramp(t, T.orange - 0.6, T.orange + 0.4); egoArm(-140, 1650, 900, 1000, { bare: 1, skin: o > 0.5 ? "#f0902a" : "#f2c4a4" }); egoArm(1220, 1650, 760, 1180, { bare: 1, skin: o > 0.5 ? "#f0902a" : "#f2c4a4" }); comic("ÜBERTREIBEN? 🥕🥕🥕", 540, 340, 66, -0.04, pop(t, T.uebertreibst), "#2a2228"); if (t > T.orange) comic("HAUT WIRD ORANGE 🍊", 540, 1720, 70, 0.04, pop(t, T.orange), "#ff7a1a"); });
// --- s18: Bruder orange, Piç ---
S(T.s18, T.s19, (t) => { kueche(t); screen(); ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = "#050814"; ctx.fillRect(0, 0, W, H); ctx.restore(); view(0, -560, 1.0); person(t, 0, BRO_OR, { turn: 0, look: [0.6, 0], smile: -0.5, seed: 6, pose: (c) => { c.armR = { a: 0.6, b: 0.4, h: "open" }; c.armL = { a: -0.6, b: -0.4, h: "open" }; } });
  screen(); if (t > T.dunkeln18) emoji("❌", 540, 560, 150, pop(t, T.dunkeln18)); if (t > T.orange18) comic("NUR ORANGE 🍊", 540, 1600, 76, 0.04, pop(t, T.orange18), "#ff7a1a"); if (t > T.pic18) comic("DU PIÇ 😂", 540, 1740, 70, -0.04, pop(t, T.pic18), "#ffffff"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { kueche(t); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
