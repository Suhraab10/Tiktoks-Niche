// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Mama und die Mütze ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const ER = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const NASS = { ...PIC, style: "short", hair: "#2f2a26" };
S(0, T.s1, (t) => { view(0, -560, 1); bgRoom({}); P(t, 220, MAMA, { seed: 8, turn: -0.3, look: [-0.6, 0], smile: -0.6, pose: (c) => { c.brow = 1; c.armL = { a: -1.5, b: -0.15, h: "point" }; c.armR = { a: 0.6, b: 1.9, h: "fist" }; c.mo = 0.3 + 0.3 * Math.abs(Math.sin(t * 9)); } }); P(t, -220, NASS, { seed: 4, turn: 0.3, look: [0.6, 0], smile: -0.3, pose: (c) => { c.eyeS = 0.85; } }); screen(); tropfen(t, 320, 900); if (t > T.muetze) emoji("🧢", 760, 520, 120, pop(t, T.muetze)); if (t > T.krank0) emoji("🤧", 300, 520, 120, pop(t, T.krank0)); });
// --- s1: minus zwei Grad, nasse Haare ---
S(T.s1, T.s2, (t) => { winter(t); view(0, -560, 1); P(t, lerp(-500, 0, ramp(t, T.s1, T.s1 + 1.5)), NASS, { seed: 4, turn: 0.6, look: [0.3, 0], smile: 0.6, pose: (c) => walkPose(c, t) }); screen(); tropfen(t, 540 + lerp(-500, 0, ramp(t, T.s1, T.s1 + 1.5)), 900); if (t > T.grad) thermo2(820, 420, "−2 °C"); if (t > T.nassen) LBL("klatschnass 💦", 300, 420, 70, "#3a8ae8"); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Machen nasse Haare im Winter wirklich krank?", (t) => { winter(t); view(0, -560, 1); P(t, 0, NASS, { seed: 4, look: [0, -0.3], smile: -0.2, pose: (c) => { c.sweat = 0; } }); screen(); tropfen(t, 540, 900); }));
// --- s3: Viren statt Kälte ---
S(T.s3, T.s4, (t) => { softBg(t, "#e8f8e8", "#b8e8c8"); screen(); if (t > T.kaelte) { emoji("🥶", 280, 760, 180, pop(t, T.kaelte)); emoji("❌", 280, 760, 240, pop(t, T.kaelte + 0.3)); } if (t > T.viren) { virus(t, 800, 760, 1.6 * pop(t, T.viren)); emoji("✅", 800, 1000, 110, pop(t, T.viren + 0.2)); } LBL("Erkältung = Viren", 540, 400, 90, "#2a6a1a"); });
// --- s4: ohne Virus kein Schnupfen ---
S(T.s4, T.s5, (t) => { winter(t); view(0, -560, 1); P(t, lerp(-300, 300, ramp(t, T.s4, T.s5)), NASS, { seed: 4, turn: 0.6, look: [0.3, 0], smile: 1, teeth: 1, pose: (c) => walkPose(c, t) }); screen(); if (t > T.kein) { virus(t, 860, 420, 0.8, "#6ac84a"); emoji("🚫", 860, 420, 170, pop(t, T.kein)); } if (t > T.trotzdem) LBL("gesund ✅", 300, 420, 90, "#2a9a4a"); });
// --- s5: Teaser ---
S(T.s5, T.s6, (t) => { softBg(t, "#2a1a4a", "#5a2a6a"); screen(); emoji("🔬", 540, 760, 220, pop(t, T.s5 + 0.2)); if (t > T.ueberraschendes) emoji("😳", 820, 500, 130, pop(t, T.ueberraschendes)); LBL("Nicht ganz …", 540, 420, 96, "#ffe14a"); });
// --- s6: Versuch in Wales ---
S(T.s6, T.s7, (t) => { view(0, -560, 1); bgRoom({}); P(t, 0, CAST["tim"], { seed: 11, look: [0, 0.4], smile: -0.6, pose: (c) => { c.sweat = 0; c.browUp = 1; } }); screen(); eimer(t, 540, 1480); if (t > T.wales) LBL("Versuch in Wales 🏴󠁧󠁢󠁷󠁬󠁳󠁿", 540, 380, 80, "#ffffff"); if (t > T.zwanzig) zahl("20 Minuten 🧊"); });
// --- s7: fast dreimal so viele ---
S(T.s7, T.s8, (t) => { softBg(t, "#fff2d8", "#ffd8a8"); screen(); const k = ramp(t, T.s7, T.s7 + 0.6); rect(220, 1250 - 200 * k, 240, 200 * k, "#3a8ae8", { lw: 6 }); text("9 %", 340, 1320, 70, { font: "Lilita One", fill: "#2a2a2a" }); text("ohne", 340, 1400, 50, { font: "Lilita One", fill: "#2a2a2a" }); if (t > T.dreimal) { const k2 = ramp(t, T.dreimal, T.dreimal + 0.5); rect(620, 1250 - 640 * k2, 240, 640 * k2, "#e8303a", { lw: 6 }); text("29 %", 740, 1320, 70, { font: "Lilita One", fill: "#2a2a2a" }); text("kaltes Fußbad", 740, 1400, 46, { font: "Lilita One", fill: "#2a2a2a" }); emoji("🤧", 740, 500, 110, pop(t, T.dreimal + 0.3)); } LBL("Erkältet danach", 540, 330, 80, "#2a2a2a"); });
// --- s8: Blutgefäße ziehen sich zusammen ---
S(T.s8, T.s9, (t) => { softBg(t, "#ffe8e0", "#ffc8c0"); screen(); kopf(t, { gef: 1 - 0.7 * ramp(t, T.blutgefaesse, T.zusammen + 0.5), flow: 1 }); if (t > T.auskuehlst) emoji("🥶", 900, 380, 110, pop(t, T.auskuehlst)); if (t > T.zusammen) LBL("eng!", 240, 400, 100, "#e8303a"); });
// --- s9: weniger Abwehrzellen ---
S(T.s9, T.s10, (t) => { softBg(t, "#ffe8e0", "#ffc8c0"); screen(); kopf(t, { gef: 0.3, flow: 0.6 }); const n = t > T.abwehrzellen ? 1 : 3; for (let k = 0; k < n; k++) ell(560 + k * 70, 900, 26, 26, "#ffffff", { lw: 5 }); if (t > T.viren9) for (let k = 0; k < 4; k++) virus(t, 720 + (k % 2) * 90, 820 + Math.floor(k / 2) * 110, 0.45 * pop(t, T.viren9 + k * 0.1), "#6ac84a", k); if (t > T.spiel) LBL("leichtes Spiel 😈", 540, 300, 80, "#2a6a1a"); });
// --- s10: viele tragen Viren mit sich ---
S(T.s10, T.s11, (t) => { winter(t); for (let k = 0; k < 4; k++) { view(0, -560, 0.6); P(t, -750 + k * 500, [CAST["tim"], CAST["lisa"], CAST["bernd"], CAST["emma"]][k], { seed: 20 + k, turn: 0.5, look: [0.3, 0], smile: 0.4, pose: (c) => walkPose(c, t + k) }); } screen(); if (t > T.herum) for (let k = 0; k < 4; k++) virus(t, 90 + k * 300, 760, 0.35, "#6ac84a", k); if (t > T.merken) LBL("unbemerkt 👀", 540, 400, 90, "#ffffff"); });
// --- s11: Winter drinnen, Heizungsluft ---
S(T.s11, T.s12, (t) => { view(0, -560, 0.6); bgRoom({}); for (let k = 0; k < 5; k++) P(t, -720 + k * 360, [CAST["tim"], CAST["lisa"], CAST["bernd"], CAST["emma"], CAST["oma"]][k], { seed: 30 + k, look: [0, 0], smile: 0.3 }); screen(); if (t > T.drinnen) LBL("alle drinnen", 540, 360, 90, "#2a2a2a"); if (t > T.heizungsluft) { rrect(760, 1380, 260, 200, 16, "#f2f2f2", { lw: 6 }); for (let k = 0; k < 6; k++) line([[790 + k * 38, 1400], [790 + k * 38, 1560]], { lw: 6, stroke: "#c8c8c8" }); emoji("🏜️", 890, 1260, 90); virus(t, 220, 1300, 0.5, "#6ac84a", 2); } });
// --- s12: Urteil ---
S(T.s12, T.s13, (t) => { winter(t); view(0, -560, 1); P(t, 0, NASS, { seed: 4, look: [0, -0.1], smile: 0.2 }); screen(); stamp("HALB WAHR", 540, 420, pop(t, T.urteil), "#e8903a"); if (t > T.auskuehlst12) emoji("🥶", 220, 700, 110, pop(t, T.auskuehlst12)); if (t > T.wartet) virus(t, 860, 700, 0.7, "#6ac84a"); });
// --- s13: Mama hatte recht ---
S(T.s13, T.s14, (t) => { view(0, -560, 1.15); bgRoom({}); P(t, 0, MAMA, { seed: 8, look: [0, 0], smile: 1, teeth: 1, pose: (c) => { c.armR = { a: 1.0, b: 1.8, h: "thumb" }; } }); screen(); if (t > T.recht) { emoji("😌", 220, 520, 120, pop(t, T.recht)); LBL("ein bisschen recht", 540, 380, 80, "#2a9a4a"); } });
// --- s14: Kumpel mit gefrorenen Haaren ---
S(T.s14, T.s15, (t) => { winter(t); view(0, -560, 1.1); P(t, 0, { ...KUMPEL, style: "short" }, { seed: 7, look: [0, -0.4], smile: -0.5, pose: (c) => { c.blue = 0.6; if (t > T.gefroren) c.extra = eisHaar; c.browUp = 1; } }); screen(); if (t > T.minus) thermo2(820, 420, "−10 °C"); if (t > T.besen) emoji("🧹", 240, 520, 120, pop(t, T.besen)); if (t > T.pic) emoji("🤦", 860, 640, 110, pop(t, T.pic)); });
// --- s15: Outro ---
S(T.s15, T.ende + 1, (t) => { winter(t); view(0, -560, 1); P(t, 0, { ...PIC }, { seed: 4, look: [0, 0], smile: 0.6 }); });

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
