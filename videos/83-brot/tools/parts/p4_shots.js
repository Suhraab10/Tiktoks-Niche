// ===== Shots Video 78: Was wäre, wenn der Mond verschwindet? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Brot fällt in Zeitlupe, Neeeein ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); const u = eio(ramp(t, 0.25, T.s1 + 0.1)), sl = t > 0.35;
  view(220, -470, 1.15); kitchenT(t);
  kid(t, -150, 0, 1, { turn: 0.35, look: [0.7, 0.5], smile: -0.6, mo: sl ? 1.25 : 0.3, open: sl ? 1.35 : 1, browUp: sl ? 1 : 0, teeth: 0, pose: (c) => { c.armR = { a: lerp(0.4, 1.5, clamp(u * 3)), b: 0.2, h: "open" }; c.armL = { a: -0.3, b: 0.6, h: "open" }; c.lean = 0.12 * clamp(u * 3); } });
  toast(lerp(470, 530, u), lerp(-380, -90, u * u), 0.75, Math.PI * 0.95 * u);
  screen(); if (sl) { ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = "#3a6ad8"; ctx.fillRect(0, 0, W, H); ctx.restore(); comic("NEEEEIN! 😱", 540, 1560, 80, -0.04, pop(t, T.nein), "#ffffff"); comic("⏱ ZEITLUPE", 540, 1700, 56, 0.03, pop(t, 0.6), "#bcd0ff"); } });
// --- s1: Landung – war ja klar ---
S(T.s1, T.s2, (t) => { const L = T.landet + 0.15, down = t > L; view(220, -470, 1.15); kitchenT(t);
  kid(t, -150, 0, 1, { turn: 0.35, look: [0.7, 0.6], smile: down ? -0.5 : -0.6, mo: down ? 0.1 : 1.0, open: down ? 0.55 : 1.3, brow: down ? 0.6 : 0, pose: (c) => { c.armR = { a: down ? 0.2 : 1.5, b: 0.2, h: "open" }; } });
  if (!down) toast(530, lerp(-110, -50, ramp(t, T.s1, L)), 0.75, Math.PI * 0.97); else { splat(540, -38, 0.6, 1); toast(540, -55, 0.75, Math.PI); }
  screen(); SHAKE = flash(t, L, 0.35, 0.5); if (down) emoji("💥", 900, 1280, 140, pop(t, L)); comic("WAR JA KLAR 🙄", 540, 300, 80, -0.04, pop(t, T.klar), "#ffe14a"); });
// --- s2: Warum? Hat dein Brot was gegen dich? ---
S(T.s2, T.s3, (t) => { diag(t, 1400, 2000, 2100, { top: "#ffeccc", bot: "#ffc8a0" }); toast(540, 900, 2.2, Math.sin(t * 2) * 0.06, { face: ramp(t, T.gegen - 0.2, T.gegen + 0.2) });
  comic("ABER WARUM? 🤔", 540, 330, 80, -0.04, pop(t, T.warum), "#2a2228"); if (t > T.gegen) comic("BÖSES BROT? 😈", 540, 1450, 76, 0.04, pop(t, T.gegen), "#e8603a"); });
// --- s3: 10.000 Brote getestet ---
S(T.s3, T.s4, (t) => { diag(t, 1400, 2000, 1750, { top: "#e8f4ff", bot: "#c8e0f8" }); for (let k = 0; k < 14; k++) { const x = 80 + hash(k, 1) * 920, y = ((t - T.s3) * 500 + hash(k, 2) * 1700) % 1700, r = t * (2 + hash(k, 3) * 3); toast(x, y, 0.45, r); }
  comic("🔬 GETESTET", 540, 330, 80, -0.04, pop(t, T.getestet), "#2a2228"); if (t > T.zehntausend) comic("10.000 BROTE", 540, 1500, 80, 0.04, pop(t, T.zehntausend), "#e8603a"); });
// --- s4: Ergebnis 62 % ---
S(T.s4, T.s5, (t) => { diag(t, 1400, 2000, 1750, { top: "#fff6e6", bot: "#ffe8c8" }); const u = eio(ramp(t, T.s4 + 0.3, T.sechzig + 0.5));
  for (const [x, p, col, lab, plain] of [[330, 62, "#5a2e1a", "UNTEN", false], [750, 38, "#e8c070", "OBEN", false]]) { rect(x - 110, 1500 - 9 * p * u, 220, 9 * p * u, col, { lw: 6 }); text(`${Math.round(p * u)} %`, x, 1450 - 9 * p * u, 70, { font: "Nunito", weight: 900, fill: "#2a2228" }); toast(x, 1620, 0.7, lab === "UNTEN" ? Math.PI : 0); text(lab === "UNTEN" ? "🍫 unten" : "🍫 oben", x, 1700, 40, { font: "Nunito", weight: 900, fill: "#2a2228" }); }
  comic("NUTELLA-SEITE UNTEN", 540, 330, 66, -0.04, pop(t, T.butter4), "#e8603a"); });
// --- s5: Teaser ---
S(T.s5, T.s6, (t) => { diag(t, 1400, 2000, 2100, { top: "#ffe14a", bot: "#ffb43a" }); toast(540, 880, 2.0, Math.sin(t * 3) * 0.08); emoji("🛟", 540, 880, 300, pop(t, T.s5 + 0.3), 0.2);
  comic("BROT RETTEN", 540, 400, 80, -0.04, pop(t, T.rettest - 0.3), "#ffffff"); comic("AM ENDE 👀", 540, 1450, 80, 0.04, pop(t, T.rettest + 0.2), "#2a2228"); WHITE = flash(t, T.s5, 0.3, 0.4); });
// --- s6: nicht Pech, sondern Tisch ---
S(T.s6, T.s7, (t) => { const tb = t > T.tisch6 - 0.1; if (!tb) { diag(t, 1400, 2000, 2100, { top: "#e0f5e0", bot: "#b8e0b8" }); emoji("🍀", 540, 900, 300, 1); if (t > T.pech) emoji("❌", 540, 900, 420, pop(t, T.pech)); comic("KEIN PECH", 540, 400, 80, -0.04, pop(t, T.pech), "#2a2228"); }
  else { diag(t, 900, 1100, 1600, { top: "#fff6e6", bot: "#ffe0c0" }); toast(560, 1060, 0.8, 0); comic("DEIN TISCH! 🪑", 540, 400, 80, -0.04, pop(t, T.tisch6), "#e8603a"); } });
// --- s7: rutscht über die Kante ---
S(T.s7, T.s8, (t) => { const ex = 700, ey = 1000, fy = 1700; diag(t, ex, ey, fy); const u = ramp(t, T.rutscht, T.kippt + 0.3), sx = lerp(480, ex + 20, Math.min(1, u * 1.4)), tilt = clamp((u - 0.6) / 0.4) * 0.5;
  toast(sx, ey - 30 + tilt * 40, 0.9, tilt); if (u > 0.55) arcArrow(ex + 30, ey + 20, 110, -1.2, 0.4);
  comic("ÜBER DIE KANTE ↘️", 540, 400, 76, -0.04, pop(t, T.kante), "#2a2228"); });
// --- s8: dreht sich wie ein Rad ---
S(T.s8, T.s9, (t) => { diag(t, 1400, 2000, 2100, { top: "#e8f0ff", bot: "#c8d8f5" }); toast(540, 950, 1.6, (t - T.s8) * 1.3); arcArrow(540, 950, 300, -2.4, -0.6); arcArrow(540, 950, 300, 0.7, 2.5);
  comic("DREHT SICH 🔄", 540, 400, 80, -0.04, pop(t, T.drehen), "#3a8ae8"); if (t > T.rad) comic("WIE EIN RAD 🛞", 540, 1500, 76, 0.04, pop(t, T.rad), "#2a2228"); });
// --- s9: Nutella zeigt nach oben ---
S(T.s9, T.s10, (t) => { const ex = 700, ey = 1000, fy = 1700; diag(t, ex, ey, fy); toast(520, ey - 30, 1.0, 0); line([[520, 900], [520, 700]], { lw: 12, stroke: "#e8603a" }); shape([[490, 710], [550, 710], [520, 650]], "#e8603a", { lw: 4 });
  comic("NUTELLA OBEN ⬆️", 540, 400, 80, -0.04, pop(t, T.oben9), "#5a2e1a"); });
// --- s10: 1 Meter, halbe Sekunde ---
S(T.s10, T.s11, (t) => { const ex = 620, ey = 900, fy = 1700; diag(t, ex, ey, fy); meter(860, ey, fy, "1 m", pop(t, T.meter)); toast(ex - 160, ey - 30, 0.8, 0);
  if (t > T.halbe10) { emoji("⏱️", 300, 1300, 160, pop(t, T.halbe10)); comic("< 0,5 SEKUNDEN", 540, 1820, 70, 0.04, pop(t, T.halbe10), "#e8603a"); } comic("TISCH = 1 METER", 540, 400, 76, -0.04, pop(t, T.meter), "#2a2228"); });
// --- s11: nur halbe Drehung ---
S(T.s11, T.s12, (t) => { const ex = 620, ey = 900, fy = 1700; diag(t, ex, ey, fy); for (let k = 0; k <= 4; k++) { const u = k / 4, [x, y] = fallPos(ex, ey, fy, u, 260); ctx.save(); ctx.globalAlpha = k === 4 ? 1 : 0.35; toast(x, y, 0.7, Math.PI * u); ctx.restore(); }
  comic("NUR ½ DREHUNG", 540, 400, 80, -0.04, pop(t, T.halbe11), "#e8603a"); });
// --- s12: klatsch – Teppich ---
S(T.s12, T.s13, (t) => { const L = T.klatsch; diag(t, 1400, 2000, 1250, { top: "#fff0e0", bot: "#ffd8b8" }); rect(-20, 1250, W + 40, 700, "#7a5ab8", { lw: 6 }); for (let k = 0; k < 12; k++) line([[k * 100, 1260], [k * 100 + 40, 1900]], { lw: 4, stroke: "#6a4aa8" });
  if (t < L) toast(540, lerp(700, 1200, ramp(t, T.s12, L) ** 2), 1.4, lerp(Math.PI * 0.6, Math.PI, ramp(t, T.s12, L))); else { splat(540, 1250, 1.2, 1); toast(540, 1215, 1.4, Math.PI); }
  SHAKE = flash(t, L, 0.4, 0.6); if (t > L) comic("KLATSCH! 💥", 540, 400, 80, -0.04, pop(t, L), "#e8603a"); if (t > T.teppich) comic("AUF DEM TEPPICH 😩", 540, 1700, 70, 0.04, pop(t, T.teppich), "#ffffff"); });
// --- s13: 3 Meter für ganze Drehung ---
S(T.s13, T.s14, (t) => { const ex = 560, ey = 380, fy = 1750; diag(t, ex, ey, fy, { top: "#e8f4ff", bot: "#cfe4f8" }); meter(880, ey, fy, "3 m", pop(t, T.drei13)); const v = ramp(t, T.s13 + 0.2, T.drei13 + 1.2);
  for (let k = 0; k <= 6; k++) { const u = k / 6; if (u > v + 0.01) break; const [x, y] = fallPos(ex, ey, fy, u, 200); ctx.save(); ctx.globalAlpha = Math.abs(u - Math.floor(v * 6) / 6) < 0.01 ? 1 : 0.3; toast(x, y, 0.6, Math.PI * 2 * u); ctx.restore(); }
  comic("GANZE DREHUNG = 3 M", 540, 260, 70, -0.04, pop(t, T.drei13), "#3a8ae8"); });
// --- s14: Leiter zum Frühstück ---
S(T.s14, T.s15, (t) => { diag(t, 880, 520, 1750, { top: "#fff6e6", bot: "#ffe0c0" }); toast(700, 490, 0.6, 0); ladder(260, 1750, 560); ctx.save(); ctx.translate(260, 760); ctx.scale(0.7, 0.7); kid(t, 0, 0, 1, { turn: 0.4, smile: -0.2, look: [0.6, -0.3], sweat: 0.6, pose: (c) => { c.armR = { a: 2.2, b: 0.6, h: "open" }; } }); ctx.restore();
  comic("LEITER-FRÜHSTÜCK 🪜", 540, 300, 74, -0.04, pop(t, T.leiter), "#2a2228"); });
// --- s15: Nutella ist nicht schuld ---
S(T.s15, T.s16, (t) => { diag(t, 1400, 2000, 2100, { top: "#f0ffe8", bot: "#d0f0c0" }); toast(540, 950, 1.8, 0); ell(540, 780, 110, 26, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffd84a" });
  comic("NUTELLA = UNSCHULDIG 😇", 540, 400, 64, -0.04, pop(t, T.schuld), "#2a2228"); if (t > T.leicht) comic("VIEL ZU LEICHT 🪶", 540, 1450, 76, 0.04, pop(t, T.leicht), "#3aa85a"); });
// --- s16: Trick – schnell wegschubsen ---
S(T.s16, T.s17, (t) => { const ex = 620, ey = 900, fy = 1700; diag(t, ex, ey, fy, { top: "#fff8c0", bot: "#ffe080" }); const go = ramp(t, T.schubsen, T.zeit16 + 0.6);
  for (let k = 0; k <= 4; k++) { const u = k / 4; if (u > go + 0.01) break; const [x, y] = fallPos(ex, ey, fy, u, 360); ctx.save(); ctx.globalAlpha = k === Math.floor(go * 4) ? 1 : 0.3; toast(x, y, 0.7, 0.35 * u); ctx.restore(); }
  if (go > 0 && go < 0.3) speedLines(t, 700, 870, 10, "#ffffff", 0.7, true); egoArm(-80, 1100, 420 + 200 * clamp(go * 4), 870, {});
  comic("SCHNELL WEGSCHUBSEN 👉", 540, 330, 66, -0.04, pop(t, T.trick), "#2a2228"); if (go >= 1) comic("BLEIBT OBEN ✅", 540, 1820, 70, 0.04, pop(t, T.zeit16 + 0.6), "#3aa85a"); });
// --- s17: oder aufessen ---
S(T.s17, T.s18, (t) => { view(-100, -560, 1.15); kitchenT(t); kid(t, -150, 0, 1, { turn: 0.15, smile: 0.9, open: 0.6, mo: 0.35 + 0.3 * Math.abs(Math.sin(t * 9)), pose: (c) => { c.armR = { a: 2.3, b: 1.9, h: "fist" }; }, extra: (R, AL, AR, hx, hy) => toast(AR.w[0] + 20, AR.w[1] - 30, 0.45, -0.3) });
  screen(); comic("ODER AUFESSEN 😋", 540, 300, 78, -0.04, pop(t, T.isst), "#e8603a"); });
// --- s18: Tisch zu niedrig ---
S(T.s18, T.s19, (t) => { view(60, -520, 1.0); kitchenT(t); kid(t, -250, 0, 1, { turn: 0.2, smile: 0.5, look: [0.4, 0.3], brow: -0.3, pose: (c) => { c.armL = { a: -1.2, b: -1.6, h: "open" }; c.armR = { a: 1.2, b: 1.6, h: "open" }; } });
  screen(); comic("NICHT DAS UNIVERSUM 🌌", 540, 300, 66, -0.04, pop(t, T.universum), "#2a2228"); if (t > T.niedrig) comic("TISCH ZU NIEDRIG 😅", 540, 1720, 74, 0.04, pop(t, T.niedrig), "#e8603a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-100, -520, 1.0); kitchenT(t); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
