// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: ins Meer, Welle ins Gesicht ---
S(0, T.s1, (t) => { meerBg(t); const sp = ramp(t, T.welle - 0.4, T.welle); schwimmer(t, 0, ICH, { smile: t > T.welle ? -0.9 : 0.8, teeth: t < T.welle, pose: (c) => { if (t > T.welle) { c.browUp = 1; c.mo = 0.9; } } }); wasser(t, 1200);
  screen(); if (t > T.welle - 0.4 && t < T.welle + 1.2) { const f = ramp(t, T.welle - 0.4, T.welle + 1.2); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, f - 0.5) * 2; for (let k = 0; k < 14; k++) ell(540 + Math.cos(k) * f * 400, 1000 - Math.sin(k * 1.7) * f * 300 + f * f * 300, 30, 30, "#bfe6ff", { lw: 4, stroke: "#5ab8f0" }); ctx.restore(); } if (t > T.baeh) emoji("🤢", 840, 560, 120, pop(t, T.baeh)); });
// --- s1: Piç lacht – Fische pinkeln rein ---
S(T.s1, T.s2, (t) => { meerBg(t); schwimmer(t, -230, ICH, { turn: 0.4, look: [0.6, 0], smile: -0.6 }); schwimmer(t, 230, PIC, { turn: -0.4, look: [-0.6, 0], smile: 1, teeth: 1, seed: 4 }); wasser(t, 1200); screen(); fisch(t, 300 + Math.sin(t) * 60, 1560, 0.9, "#ffb81a");
  ebub(720, 560, 340, 220, pop(t, T.fische - 0.3), 100, 160, () => { fisch(t, -60, 0, 0.7, "#ff8a1a"); if (t > T.fische) { ctx.save(); ctx.globalAlpha = 0.9; for (let k = 0; k < 4; k++) ell(-130 - k * 22, 20 + k * 10, 8, 10, "#ffe14a", { lw: 0 }); ctx.restore(); } }); });
// --- s2: Frage – warum Meer salzig, Flüsse nicht ---
S(T.s2, T.s3, fq("Warum ist das Meer salzig, aber Flüsse nicht?", (t) => { landschaft(t); screen(); emoji("🧂", 540, 1640, 150, pop(t, T.s2 + 0.3)); if (t > T.fluesse) { emoji("🧂", 600, 1100, 90, pop(t, T.fluesse)); emoji("🚫", 600, 1100, 130, pop(t, T.fluesse + 0.2)); } emoji("❓", 820, 560, 150, pop(t, T.fluesse + 0.5)); }));
// --- s3: fängt beim Regen an ---
S(T.s3, T.s4, (t) => { landschaft(t); screen(); const a = ramp(t, T.regen - 0.3, T.regen + 0.4); for (let k = 0; k < 3; k++) wolke(200 + k * 260, 260 + (k % 2) * 40, 1.0, "#c8d0d8"); regen(t, 100, 900, 320, 900, a); });
// --- s4: Regen ist leicht sauer, löst Steine auf ---
S(T.s4, T.s5, (t) => { landschaft(t); screen(); const s = 1 - 0.25 * ramp(t, T.steine, T.s5); ctx.save(); ctx.translate(540, 1300); ctx.scale(s, s); shape([[-260, 120], [-200, -100], [-40, -180], [140, -140], [260, 0], [220, 120]], "#9a9aa8", { lw: 8 }); line([[-120, -60], [-40, 40]], { lw: 4, stroke: "#6a6a78" }); ctx.restore(); regen(t, 200, 900, 0, 1200, 1, t > T.sauer ? "#9ae85a" : "#5ab8f0"); if (t > T.sauer) emoji("🍋", 860, 520, 110, pop(t, T.sauer)); });
// --- s5: Salz und Mineralien werden ausgewaschen ---
S(T.s5, T.s6, (t) => { landschaft(t); screen(); shape([[280, 1420], [340, 1200], [500, 1120], [680, 1160], [800, 1300], [760, 1420]], "#9a9aa8", { lw: 8 }); regen(t, 200, 900, 0, 1100, 0.6);
  if (t > T.salz5) for (let i = 0; i < 10; i++) { const f = (t * 0.6 + i / 10) % 1; salzKorn(lerp(540 + (i % 3) * 60, 900, f), lerp(1200, 1800, f), 1.6); } });
// --- s6: Teaser – warum schmeckt der Fluss nicht salzig ---
S(T.s6, T.s7, (t) => { landschaft(t); view(0, -560, 1.0); person(t, -100, ICH, { y: -180, s: 0.8, turn: 0.2, look: [0.2, 0.2], smile: 0.8, seed: 3, pose: (c) => { c.armR = { a: 0.6, b: 2.2, h: "open" }; } }); screen(); emoji("😋", 300, 560, 110, pop(t, T.s6 + 0.5)); emoji("❓", 800, 560, 140, pop(t, T.fluss6)); });
// --- s7: Flüsse tragen Salz ins Meer, Millionen Jahre ---
S(T.s7, T.s8, (t) => { landschaft(t, { salt: Math.floor(ramp(t, T.s7, T.s8) * 30) }); screen(); for (let i = 0; i < 12; i++) { const u = (t * 0.25 + i / 12) % 1, [x, y] = flussPt(u); salzKorn(x, y, 1.3); } if (t > T.millionen) emoji("🕐", 860, 560, 120, 1, t * 6); });
// --- s8: so wenig Salz, dass du es nicht schmeckst ---
S(T.s8, T.s9, (t) => { tafel(t, landschaft, () => { shape([[360, 600], [720, 600], [680, 1250], [400, 1250]], "rgba(180,220,255,0.6)", { lw: 8 }); rect(380, 800, 320, 440, "rgba(90,184,240,0.5)", { lw: 0 }); salzKorn(540, 1100, 2.0); if (t > T.wenig) emoji("🤏", 820, 760, 150, pop(t, T.wenig)); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.6, seed: 3 }); }); });
// --- s9: Sonne lässt Wasser verdunsten ---
S(T.s9, T.s10, (t) => { landschaft(t, { salt: 30 }); screen(); const a = ramp(t, T.verdunsten - 0.4, T.verdunsten + 0.6); if (t > T.sonne) { ctx.save(); ctx.globalAlpha = 0.4 + 0.2 * Math.sin(t * 4); ell(900, 180, 160, 160, "#ffe14a", { lw: 0 }); ctx.restore(); } dampf(t, 80, 1000, 1500, 400, a); });
// --- s10: Dampf → Wolken, Salz bleibt ---
S(T.s10, T.s11, (t) => { landschaft(t, { salt: 40 }); screen(); dampf(t, 80, 1000, 1500, 400, 1); const w = ramp(t, T.wolken - 0.5, T.wolken + 0.8); for (let k = 0; k < 3; k++) wolke(200 + k * 280, 280 + (k % 2) * 40, w * 1.1, "#ffffff"); if (t > T.salz10) { ell(540, 1640, 200, 120, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffe14a" }); for (let i = 0; i < 6; i++) salzKorn(460 + (i % 3) * 80, 1600 + Math.floor(i / 3) * 70, 1.6); } });
// --- s11: Regen, Kreislauf beginnt neu ---
S(T.s11, T.s12, (t) => { landschaft(t, { salt: 45 }); screen(); for (let k = 0; k < 3; k++) wolke(200 + k * 280, 280 + (k % 2) * 40, 1.1, "#c8d0d8"); regen(t, 100, 800, 330, 880, 1); dampf(t, 600, 1040, 1500, 500, 0.8); if (t > T.kreislauf) { ctx.save(); ctx.translate(540, 1000); ctx.rotate(t * 1.5); ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 1.6); ctx.lineWidth = 14; ctx.strokeStyle = "#ffe14a"; ctx.stroke(); shape([[300, -30], [340, 30], [260, 30]], "#ffe14a", { lw: 0 }); ctx.restore(); } });
// --- s12: Salz sammelt sich über Millionen Jahre ---
S(T.s12, T.s13, (t) => { const n = Math.floor(50 + ramp(t, T.s12, T.s13) * 250); landschaft(t, { salt: n, sea: "#2a6ab8" }); screen(); for (let i = 0; i < 12; i++) { const u = (t * 0.35 + i / 12) % 1, [x, y] = flussPt(u); salzKorn(x, y, 1.3); } emoji("🕐", 860, 560, 120, 1, t * 10); });
// --- s13: Vulkane unter Wasser ---
S(T.s13, T.s14, (t) => { unterwasser(t); screen(); shape([[200, 1700], [460, 1180], [620, 1180], [880, 1700]], "#5a4a48", { lw: 8 }); ell(540, 1180, 80, 20, "#ff5a1a", { lw: 4 }); if (t > T.vulkane) for (let i = 0; i < 16; i++) { const f = (t * 0.5 + i / 16) % 1; ctx.save(); ctx.globalAlpha = 1 - f; ell(540 + Math.sin(i * 2.3) * f * 260, 1160 - f * 700, 20 + f * 40, 20 + f * 40, i % 3 ? "#e8e0d8" : "#ff8a3a", { lw: 3 }); ctx.restore(); } fisch(t, 200 + Math.sin(t * 0.7) * 80, 700, 0.9, "#ffb81a"); fisch(t, 860, 900, 0.7, "#e85a8a", -1); });
// --- s14: 35 Gramm pro Liter ---
S(T.s14, T.s15, (t) => { tafel(t, (t) => { meerBg(t); }, () => { rrect(220, 560, 260, 520, 40, "rgba(90,170,240,0.7)", { lw: 8 }); rect(300, 500, 100, 70, "#3a8ae8", { lw: 6 }); if (t > T.gramm) { rrect(560, 900, 360, 140, 20, "#e8e8f0", { lw: 8 }); rrect(600, 930, 280, 80, 10, "#1a2a1a", { lw: 4 }); text("35 g", 740, 975, 60, { font: "Lilita One", fill: "#5aff7a" }); shape([[600, 900], [740, 700], [880, 900]], "#ffffff", { lw: 6 }); } emoji("🧂", 350, 1180, 120, pop(t, T.liter)); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.4, seed: 3 }); }); });
// --- s15: Salz würde Kontinente 100 m hoch bedecken ---
S(T.s15, T.s16, (t) => { screen(); ctx.fillStyle = "#0a1030"; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) ell(hash(i, 1) * W, hash(i, 2) * H, 3, 3, "#ffffff", { lw: 0 }); ell(540, 960, 380, 380, "#2a7ad0", { lw: 8 }); const a = ramp(t, T.kontinente - 0.3, T.hundert + 0.5);
  for (const [x, y, rx, ry] of [[420, 800, 130, 170], [640, 760, 110, 120], [660, 1080, 90, 150], [400, 1140, 70, 90]]) { ell(x, y, rx, ry, "#5ab85a", { lw: 5 }); ctx.save(); ctx.globalAlpha = a; ell(x, y, rx, ry, "#ffffff", { lw: 5, stroke: "#c8d8e8" }); ctx.restore(); } if (t > T.hundert) emoji("📏", 860, 560, 130, pop(t, T.hundert)); });
// --- s16: Totes Meer – du gehst nicht unter ---
S(T.s16, T.s17, (t) => { beach(t); screen(); rect(0, 960, W, H - 960, "#4ab8c8", { lw: 0 }); for (let i = 0; i < 60; i++) ell(hash(i, 91) * W, 1000 + hash(i, 92) * 900, 6, 6, "#ffffff", { lw: 0 }); view(0, -560, 1.0); ctx.save(); ctx.translate(0, -80); lying(t, -60, -200 + Math.sin(t * 1.5) * 8, ICH, { smile: 0.9, seed: 3 }); ctx.restore(); wasser(t, 1380, "#4ab8c8"); screen(); if (t > T.toten) emoji("🔟", 860, 520, 110, pop(t, T.toten)); if (t > T.untergehen) emoji("😎", 300, 560, 110, pop(t, T.untergehen)); });
// --- s17: Meerwasser trinken ist gefährlich ---
S(T.s17, T.s18, (t) => { meerBg(t); screen(); rect(0, 1300, W, H - 1300, "#f4d89a", { lw: 0 }); view(0, -560, 1.0); person(t, 0, ICH, { turn: 0, look: [0, 0.2], smile: t > T.verliert ? -0.9 : 0.2, seed: 3, pose: (c) => { c.armR = { a: 0.6, b: 2.3, h: "fist" }; if (t > T.gefaehrlich) { c.sweat = 1; c.browUp = 1; } } }); screen(); if (t > T.verliert) for (let i = 0; i < 6; i++) { const f = (t * 0.8 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - f; ell(540 + Math.cos(i) * (100 + f * 300), 1200 + Math.sin(i * 2) * 200 - f * 200, 14, 20, "#5ab8f0", { lw: 3 }); ctx.restore(); } if (t > T.gefaehrlich) emoji("⚠️", 860, 560, 120, pop(t, T.gefaehrlich)); });
// --- s18: Piç – Meeresfische pinkeln kaum ---
S(T.s18, T.s19, (t) => { unterwasser(t); screen(); fisch(t, 300 + Math.sin(t) * 40, 900, 1.6, "#ff8a1a"); fisch(t, 800, 1250, 1.2, "#5ac8e8", -1); fisch(t, 400, 1450, 1.0, "#ffb81a"); if (t > T.pinkeln) { emoji("💦", 160, 920, 90, pop(t, T.pinkeln)); emoji("🚫", 160, 920, 130, pop(t, T.pinkeln + 0.2)); }
  ctx.save(); ctx.translate(0, 0); view(0, -560, 1.0); person(t, 260, PIC, { y: -900, s: 0.8, turn: -0.3, look: [-0.4, 0.4], smile: t > T.fischpipi ? -0.8 : 0.6, seed: 4, pose: (c) => { c.armL = { a: -1.6, b: -0.6, h: "open" }; c.armR = { a: 1.6, b: 0.6, h: "open" }; if (t > T.fischpipi) c.blush = 1; } }); ctx.restore(); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { beach(t); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.load("40px 'Lilita One'"); await document.fonts.ready; ready = true; renderAt(pending); })();
