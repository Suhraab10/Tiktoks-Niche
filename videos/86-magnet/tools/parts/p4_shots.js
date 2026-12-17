// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Fake-Piercing ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); const L = t > T.lachen ? 1 : 0; mouth(t, { tongue: 1, laugh: L, open: 1 }); magBall(540, 1210, 44); magBall(540, 1300, 40);
  comic("😎 FAKE-PIERCING", 540, 1600, 72, -0.04, pop(t, 0.3), "#ffffff"); if (L) comic("BIS DU LACHEN MUSST 😂", 540, 1730, 64, 0.04, pop(t, T.lachen), "#ffe14a"); });
// --- s1: schluck ---
S(T.s1, T.s2, (t) => { const u1 = ramp(t, T.schluck, T.schluck + 0.5), u2 = ramp(t, T.zweite, T.zweite + 0.6); mouth(t, { tongue: lerp(1, 0.3, u1), open: 1 });
  if (u1 < 1) magBall(540, lerp(1210, 960, u1), 34 * (1 - u1 * 0.7)); if (u2 < 1) magBall(540, lerp(1290, 960, u2), 30 * (1 - u2 * 0.7));
  SHAKE = flash(t, T.schluck, 0.3, 0.5); if (t > T.schluck) comic("SCHLUCK 😳", 540, 360, 80, -0.04, pop(t, T.schluck), "#ffffff"); if (t > T.zweite) comic("DER ZWEITE HINTERHER", 540, 1720, 64, 0.04, pop(t, T.zweite), "#e8303a"); });
// --- s2: Frage ---
S(T.s2, T.s3, (t) => { belly(t); emoji("❓", 540, 900, 300, pop(t, T.bauch), Math.sin(t * 3) * 0.1); comic("WAS PASSIERT IM BAUCH?", 540, 360, 68, -0.04, pop(t, T.bauch), "#2a2228"); if (t > T.zwei2) comic("1 MAGNET vs. 2", 540, 1550, 76, 0.04, pop(t, T.zwei2), "#e8303a"); });
// --- s3: ein Magnet ---
S(T.s3, T.s4, (t) => { belly(t); gut(t); const p = gutAt(ramp(t, T.s3, T.s4) * 0.3); magBall(p[0], p[1], 30); comic("EIN MAGNET 👍", 540, 340, 76, -0.04, pop(t, T.einzelner), "#1a8a3a"); comic("MEIST KEIN PROBLEM", 540, 1700, 64, 0.04, pop(t, T.einzelner + 0.6), "#2a2228"); });
// --- s4: kommt wieder raus ---
S(T.s4, T.s5, (t) => { belly(t); gut(t); const u = ramp(t, T.s4, T.raus); const p = gutAt(0.3 + 0.7 * u); if (u < 1) magBall(p[0], p[1], 30); if (t > T.raus) emoji("🚽", 540, 1700, 200, pop(t, T.raus)); comic("WANDERT EINFACH DURCH", 540, 340, 64, -0.04, pop(t, T.s4), "#2a2228"); if (t > T.raus) comic("WIEDER RAUS ✅", 540, 1450, 70, 0.04, pop(t, T.raus), "#1a8a3a"); });
// --- s5: zwei = gefährlich ---
S(T.s5, T.s6, (t) => { softBg(t, "#ffe8a0", "#ffb84a"); magBall(400, 900, 90); magBall(680, 900, 90); emoji("⚠️", 540, 1300, 200, pop(t, T.gefaehrlich)); comic("ZWEI MAGNETE", 540, 360, 78, -0.04, pop(t, T.s5), "#2a2228"); if (t > T.gefaehrlich) comic("RICHTIG GEFÄHRLICH", 540, 1600, 70, 0.04, pop(t, T.gefaehrlich), "#e8303a"); });
// --- s6: Schlingen, mehrere Meter ---
S(T.s6, T.s7, (t) => { belly(t); ctx.save(); const u = ramp(t, T.s6, T.schlingen + 0.5); ctx.beginPath(); ctx.rect(0, 0, W, 520 + 1100 * u); ctx.clip(); gut(t); ctx.restore(); comic("KEIN GERADER SCHLAUCH", 540, 340, 64, -0.04, pop(t, T.s6), "#2a2228"); if (t > T.meter) comic("MEHRERE METER 📏", 540, 1720, 70, 0.04, pop(t, T.meter), "#e8303a"); });
// --- s7: verschiedene Schlingen ziehen sich an ---
S(T.s7, T.s8, (t) => { belly(t); gut(t); const a = ramp(t, T.ziehen, T.ziehen + 1.5); magBall(540, lerp(830, 900, a), 34); magBall(540, lerp(1040, 970, a), 34); if (t > T.ziehen) for (let k = 0; k < 3; k++) { const f = ((t * 1.5 + k / 3) % 1); ctx.save(); ctx.globalAlpha = 1 - f; ell(540, 935, 60 + 80 * f, 30 + 40 * f, "rgba(0,0,0,0)", { lw: 6, stroke: "#3a8ae8" }); ctx.restore(); }
  comic("VERSCHIEDENE SCHLINGEN", 540, 340, 62, -0.04, pop(t, T.verschiedenen), "#2a2228"); if (t > T.ziehen) comic("ZIEHEN SICH AN ⚡", 540, 1720, 72, 0.04, pop(t, T.ziehen), "#3a8ae8"); });
// --- s8: Klack – Zange ---
S(T.s8, T.s9, (t) => { softBg(t, "#ffe8ec", "#ffc0cc"); const k = ramp(t, T.klack - 0.3, T.klack); rect(0, 700, W, 160, "#ff9aa8", { lw: 8 }); rect(0, 1060, W, 160, "#ff9aa8", { lw: 8 }); const pin = lerp(0, 100, k);
  ctx.save(); ctx.globalAlpha = 0.9; shape([[440, 860], [640, 860], [600, 860 + pin], [480, 860 + pin]], "#ff9aa8", { lw: 6 }); shape([[440, 1060], [640, 1060], [600, 1060 - pin], [480, 1060 - pin]], "#ff9aa8", { lw: 6 }); ctx.restore();
  magBall(540, lerp(640, 860, k), 70); magBall(540, lerp(1280, 1060, k), 70); SHAKE = flash(t, T.klack, 0.3, 0.6); if (t > T.klack) pow(820, 520, 0.9, pop(t, T.klack), "KLACK!"); if (t > T.zange) comic("WIE EINE ZANGE 🗜️", 540, 1640, 72, 0.04, pop(t, T.zange), "#e8303a"); });
// --- s9: kein Blut, stirbt ab ---
S(T.s9, T.s10, (t) => { softBg(t, "#e8e8ee", "#c0c0cc"); const d = ramp(t, T.blut, T.stirbt + 0.5); rect(0, 700, W, 160, "#ff9aa8", { lw: 8 }); rect(0, 1060, W, 160, "#ff9aa8", { lw: 8 }); ell(540, 960, 170, 130, `rgb(${lerp(255, 150, d)},${lerp(154, 150, d)},${lerp(168, 150, d)})`, { lw: 8 }); magBall(540, 900, 60); magBall(540, 1020, 60);
  comic("KEIN BLUT MEHR 🩸", 540, 340, 72, -0.04, pop(t, T.blut), "#2a2228"); if (t > T.stirbt) comic("STIRBT AB 💀", 540, 1640, 74, 0.04, pop(t, T.stirbt), "#e8303a"); });
// --- s10: Löcher, Darminhalt läuft aus ---
S(T.s10, T.s11, (t) => { belly(t); gut(t); ell(540, 935, 90, 70, "#9a9a9a", { lw: 6 }); if (t > T.loecher) { ell(500, 930, 18, 14, "#2a1a14", { lw: 0 }); ell(580, 950, 14, 12, "#2a1a14", { lw: 0 }); }
  if (t > T.darminhalt) for (let k = 0; k < 16; k++) { const f = ((t - T.darminhalt) * 0.6 + k / 16) % 1; ell(540 + Math.cos(k * 2.4) * 400 * f, 940 + Math.sin(k * 2.4) * 300 * f, 14, 12, "#8a5a2a", { lw: 0 }); }
  comic("LÖCHER IM DARM", 540, 340, 74, -0.04, pop(t, T.loecher), "#2a2228"); if (t > T.darminhalt) comic("LÄUFT IN DEN BAUCH 🤢", 540, 1720, 66, 0.04, pop(t, T.darminhalt), "#e8303a"); });
// --- s11: lebensgefährlich, Entzündung ---
S(T.s11, T.s12, (t) => { belly(t, 1); gut(t, { col: "#ff6a6a" }); if (t > T.entzuendet) for (let k = 0; k < 5; k++) emoji("🔥", 200 + k * 170, 1500 + Math.sin(t * 6 + k) * 20, 110, pop(t, T.entzuendet + k * 0.1)); comic("LEBENSGEFÄHRLICH 🚨", 540, 340, 70, -0.04, pop(t, T.lebens), "#e8303a"); });
// --- s12: nur bisschen Bauchweh ---
S(T.s12, T.s13, (t) => { softBg(t, "#e8f4ff", "#c0dcf0"); view(0, -560, 1.0); kid(t, 0, 0, 1, { turn: 0, smile: -0.2, brow: 0.2, pose: (c) => { c.armR = { a: -0.3, b: 2.0, h: "open" }; c.armL = { a: 0.3, b: -2.0, h: "open" }; } }); screen(); if (t > T.bauchweh) comic("NUR BISSCHEN BAUCHWEH 🤏", 540, 360, 62, -0.04, pop(t, T.bauchweh), "#2a2228"); comic("DAS TÜCKISCHE", 540, 1720, 70, 0.04, pop(t, T.s12), "#e8303a"); });
// --- s13: Magnetkugeln aus Spielzeug ---
S(T.s13, T.s14, (t) => { softBg(t, "#fff0f8", "#f0c8e0"); for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) magBall(330 + i * 70, 640 + j * 70 + Math.sin(t * 2 + i) * 4, 32); emoji("🧸", 840, 1300, 160, pop(t, T.spielzeug)); comic("SUPERSTARKE MAGNETKUGELN", 540, 340, 58, -0.04, pop(t, T.magnetkugeln), "#2a2228"); if (t > T.spielzeug) comic("AUS SPIELZEUG ⚠️", 540, 1650, 72, 0.04, pop(t, T.spielzeug), "#e8303a"); });
// --- s14: Röntgenbild ---
S(T.s14, T.s15, (t) => { xrayBg(t); const g = 0.7 + 0.3 * Math.sin(t * 5); ctx.save(); ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 40 * g; ell(520, 1180, 40, 40, "#ffffff", { lw: 0 }); ell(560, 1180, 40, 40, "#ffffff", { lw: 0 }); ctx.restore();
  comic("RÖNTGENBILD 🩻", 540, 220, 72, -0.04, pop(t, T.roentgen), "#ffffff"); if (t > T.kugeln) comic("KLEBEN ZUSAMMEN", 540, 1880 - 160, 66, 0.04, pop(t, T.kugeln), "#ffe14a"); });
// --- s15: Operation ---
S(T.s15, T.s16, (t) => { softBg(t, "#e0f8f0", "#a8e0d0"); gut(t); if (t > T.genaeht) for (let k = 0; k < 5; k++) line([[500 + k * 20, 900], [510 + k * 20, 970]], { lw: 6, stroke: "#1a3a8a" }); emoji("🩺", 860, 420, 150, pop(t, T.operation)); comic("OPERATION 🏥", 540, 340, 76, -0.04, pop(t, T.operation), "#2a2228"); if (t > T.genaeht) comic("LÖCHER GENÄHT 🪡", 540, 1720, 70, 0.04, pop(t, T.genaeht), "#1a8a3a"); });
// --- s16: sofort zum Arzt ---
S(T.s16, T.s17, (t) => { softBg(t, "#ffe0e0", "#ff9a9a"); emoji("🏥", 540, 860, 320, pop(t, T.arzt)); comic("2 MAGNETE VERSCHLUCKT?", 540, 340, 64, -0.04, pop(t, T.s16), "#2a2228"); if (t > T.arzt) comic("SOFORT ZUM ARZT", 540, 1450, 74, 0.04, pop(t, T.arzt), "#e8303a"); if (t > T.ohne) comic("AUCH OHNE SCHMERZEN", 540, 1620, 62, -0.03, pop(t, T.ohne), "#ffffff"); });
// --- s17: Pech vs Notfall ---
S(T.s17, T.s18, (t) => { softBg(t, "#f4f4f4", "#dcdcdc"); rect(540, 0, 6, H, "#1a0f10", { lw: 0 }); magBall(270, 800, 70); if (t > T.pech) { emoji("🍀", 270, 1100, 140, pop(t, T.pech)); comic("PECH", 270, 1320, 72, -0.04, pop(t, T.pech), "#1a8a3a"); }
  magBall(760, 800, 70); magBall(840, 800, 70); if (t > T.notfall) { emoji("🚑", 810, 1100, 150, pop(t, T.notfall)); comic("NOTFALL", 810, 1320, 72, 0.04, pop(t, T.notfall), "#e8303a"); } });
// --- s18: echtes Piercing oder keins ---
S(T.s18, T.s19, (t) => { mouth(t, { tongue: 1, open: 1 }); if (t < T.keins) { ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = "#d8b84a"; ctx.beginPath(); ctx.arc(540, 1260, 34, 0, 7); ctx.stroke(); ctx.restore(); } comic("ECHTES PIERCING 💍", 540, 360, 72, -0.04, pop(t, T.echtes), "#ffffff"); if (t > T.keins) comic("ODER GAR KEINS 😅", 540, 1650, 74, 0.04, pop(t, T.keins), "#ffe14a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { softBg(t, "#e8f4ff", "#c0dcf0"); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
