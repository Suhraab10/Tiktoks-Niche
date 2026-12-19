// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Zahnschmerzen hinten ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const ZA = (t, x, o = {}) => P(t, x, ZAHNARZT, { seed: 12, ...o });
const hell = (t) => softBg(t, "#fff4e0", "#ffd8b0");
S(0, T.s1, (t) => { praxis(t); view(0, -560, 1); PICp(t, 0, { look: [0, 0.1], smile: -1, pose: (c) => { c.armR = { a: 2.6, b: 2.0, h: "open" }; c.eyeS = 0.4; c.browUp = 1; } }); screen(); if (t > T.hinten) { emoji("🦷", 860, 620, 110, pop(t, T.hinten)); emoji("⚡", 760 + Math.sin(t * 20) * 5, 540, 80, pop(t, T.hinten + 0.2)); } });
// --- s1: Weisheitszähne! Endlich schlau! ---
S(T.s1, T.s2, (t) => { praxis(t); view(0, -560, 1); ZA(t, -260, { turn: 0.5, look: [0.8, 0], smile: 0.4, pose: (c) => { c.armR = { a: 1.5, b: 0.4, h: "point" }; } }); const j = t > T.schlau; PICp(t, 200, { y: j ? -Math.abs(Math.sin(t * 8)) * 40 : 0, turn: -0.3, look: [-0.5, 0], smile: j ? 1 : -0.6, teeth: j ? 1 : 0, pose: (c) => { if (j) { c.armL = { a: -2.8, b: -0.3, h: "fist" }; c.armR = { a: 2.8, b: 0.3, h: "fist" }; } } }); screen(); if (t > T.weisheitszaehne1) LBL("WEISHEITSZÄHNE", 540, 420, 90, "#2a6ad8"); if (j) { emoji("🎓", 740, 560, 120, pop(t, T.schlau)); emoji("🧠", 900, 700, 90, pop(t, T.schlau + 0.2)); } });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Warum haben wir Weisheitszähne, wenn sie nicht reinpassen?", (t) => { hell(t); gebiss(t, { y: 1150, weis: 1, glow: 1, platz: 0.4, x2: 1 }); }));
// --- s3: hinterste Backenzähne ---
S(T.s3, T.s4, (t) => { hell(t); gebiss(t, { y: 1100, weis: 1, glow: t > T.hintersten, platz: 1 }); if (t > T.hintersten) { emoji("👇", 160, 1030, 80); emoji("👇", 920, 1030, 80); LBL("ganz hinten", 540, 420, 100, "#ff9a1a"); } });
// --- s4: 17 bis 25, angeblich weise ---
S(T.s4, T.s5, (t) => { hell(t); LBL("17 – 25", 540, 620, 200 * pop(t, T.siebzehn), "#2a6ad8"); LBL("Jahre", 540, 800, 90, "#2a6ad8"); if (t > T.weise) { emoji("🦉", 540, 1450, 200, pop(t, T.weise)); emoji("🎓", 540, 1300, 110, pop(t, T.weise + 0.2)); } });
// --- s5: schlauer wirst du nicht ---
S(T.s5, T.s6, (t) => { praxis(t); view(0, -560, 1.2); PICp(t, 0, { look: [0, 0.1], smile: -0.4, pose: (c) => { c.browUp = 1; } }); screen(); emoji("🎓", 540, 640, 120); if (t > T.schlauer) emoji("❌", 540, 640, 180, pop(t, T.schlauer)); });
// --- s6: Teaser – liegt am Essen ---
S(T.s6, T.s7, (t) => { hell(t); emoji("🍔", 540, 800, 300 + 10 * Math.sin(t * 4)); if (t > T.essen6) { emoji("❓", 820, 520, 140, pop(t, T.essen6)); emoji("🦷", 260, 520, 120, pop(t, T.essen6 + 0.2)); } });
// --- s7: Steinzeit – größere Kiefer ---
S(T.s7, T.s8, (t) => { hoehle(t); view(0, -560, 1); P(t, -100, STEINZEIT, { seed: 21, look: [0.3, 0.1], smile: 0.6, teeth: 1, pose: (c) => { c.armR = { a: 0.8, b: 0.6, h: "fist" }; } }); screen(); if (t > T.kiefer7) { ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8); ell(440, 1040, 110, 60, "rgba(0,0,0,0)", { lw: 9, stroke: "#ffe14a" }); ctx.restore(); LBL("großer Kiefer", 760, 600, 80, "#ffe14a"); } });
// --- s8: hartes Essen kauen ---
S(T.s8, T.s9, (t) => { hoehle(t); view(0, -560, 1); P(t, -100, STEINZEIT, { seed: 21, look: [0.3, 0.1], smile: 0.2, pose: (c) => { c.armR = { a: 2.6, b: 2.2, h: "fist" }; c.mo = 0.3 * Math.abs(Math.sin(t * 9)); } }); screen(); emoji("🥕", 560, 960, 80); if (t > T.wurzeln) emoji("🌰", 760, 620, 100, pop(t, T.wurzeln)); if (t > T.fleisch) emoji("🍖", 900, 800, 110, pop(t, T.fleisch)); });
// --- s9: genug Platz ---
S(T.s9, T.s10, (t) => { hell(t); gebiss(t, { y: 1100, weis: 1, platz: 1, ok: t > T.platz9 }); LBL("Steinzeit", 540, 420, 100, "#8a5a2a"); });
// --- s10: weiches Essen heute ---
S(T.s10, T.s11, (t) => { hell(t); if (t > T.nudeln) emoji("🍝", 260, 700, 180, pop(t, T.nudeln)); if (t > T.nudeln + 0.4) emoji("🍞", 540, 700, 180, pop(t, T.nudeln + 0.4)); if (t > T.burger) emoji("🍔", 820, 700, 180, pop(t, T.burger)); LBL("HEUTE", 540, 420, 100, "#e8603a"); if (t > T.burger) LBL("weich", 540, 1450, 100, "#e8603a"); });
// --- s11: Kiefer wächst kleiner ---
S(T.s11, T.s12, (t) => { hell(t); const k = ramp(t, T.kleiner - 0.4, T.kleiner + 0.8); gebiss(t, { y: 1100, platz: 1 - 0.7 * k }); if (t > T.kleiner) { emoji("➡️", 120, 900, 90); emoji("⬅️", 960, 900, 90); LBL("kleiner", 540, 420, 100, "#e8303a"); } });
// --- s12: kein Platz ---
S(T.s12, T.s13, (t) => { hell(t); gebiss(t, { y: 1100, weis: 1, platz: 0.3, x2: t > T.platz12, glow: 1 }); if (t > T.platz12) LBL("kein Platz!", 540, 420, 110, "#e8303a"); });
// --- s13: schief, drückt, steckt fest ---
S(T.s13, T.s14, (t) => { roentgen(t, { tilt: t > T.schief ? 0.9 : 0.2, hl: 1, push: t > T.schief }); LBL("Röntgenbild", 540, 300, 70, "#8ab0d8"); if (t > T.stecken) stamp("STECKT FEST", 540, 1450, pop(t, T.stecken)); });
// --- s14: gezogen – nur bei Problemen ---
S(T.s14, T.s15, (t) => { praxis(t); const g = ramp(t, T.gezogen, T.gezogen + 0.8); emoji("🦷", 540, lerp(900, 640, g), 200); emoji("🔧", 700, lerp(820, 560, g), 120, ramp(t, T.gezogen - 0.3, T.gezogen)); if (t > T.probleme) { rrect(160, 1330, 760, 180, 40, "#ffffff", { lw: 8 }); text("nur bei Problemen", 540, 1422, 66, { font: "Lilita One", fill: "#2a8a3a" }); } });
// --- s15: jedem Vierten fehlt einer ---
S(T.s15, T.s16, (t) => { hell(t); for (let k = 0; k < 4; k++) { const x = 180 + k * 240; emoji("🧑", x, 800, 170); if (t > T.vierten && k === 3) { emoji("🍀", x, 600, 100, pop(t, T.vierten)); ctx.save(); ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8); ell(x, 800, 120, 120, "rgba(0,0,0,0)", { lw: 9, stroke: "#2ac85a" }); ctx.restore(); } } if (t > T.vierten) LBL("1 von 4", 540, 420, 120, "#2a8a3a"); });
// --- s16: Überbleibsel aus der Steinzeit ---
S(T.s16, T.s17, (t) => { hoehle(t); emoji("🦷", 540, 800, 260); if (t > T.steinzeit) { emoji("🪨", 820, 560, 120, pop(t, T.steinzeit)); LBL("Überbleibsel", 540, 1450, 100, "#ffe14a"); } });
// --- s17: Steißbein ---
S(T.s17, T.s18, (t) => { hell(t); for (let k = 0; k < 9; k++) rrect(480 + Math.sin(k * 0.5) * 20, 330 + k * 90, 120, 70, 24, "#fffbea", { lw: 6 }); for (let k = 0; k < 4; k++) rrect(510 + k * 6, 1150 + k * 50, 60 - k * 10, 40, 14, t > T.steissbein ? "#ffd8a0" : "#fffbea", { lw: 6, stroke: t > T.steissbein ? "#ff9a1a" : "#1a0f10" }); if (t > T.steissbein) LBL("Steißbein", 820, 1200, 70, "#ff9a1a"); if (t > T.schwanz) { emoji("🐒", 240, 1400, 150, pop(t, T.schwanz)); } });
// --- s18: Piç Hamsterbacken ---
S(T.s18, T.s19, (t) => { praxis(t); view(0, -560, 1.3); PICp(t, 0, { look: [0, 0.1], smile: -0.3, pose: (c) => { c.blush = 1; c.eyeS = 0.3; } }); screen(); if (t > T.hamsterbacken) { const p = pop(t, T.hamsterbacken); ell(540 - 48 * 1.3, 1050, 40 * p, 34 * p, "#ffc8b0", { lw: 5 }); ell(540 + 48 * 1.3, 1050, 40 * p, 34 * p, "#ffc8b0", { lw: 5 }); emoji("🐹", 860, 520, 120, p); } if (t > T.schlauer18) { emoji("🎓", 220, 520, 100); emoji("❌", 220, 520, 140, pop(t, T.schlauer18)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { praxis(t); view(0, -560, 1); PICp(t, 0, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); });
// ===== Gruppenchat =====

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
