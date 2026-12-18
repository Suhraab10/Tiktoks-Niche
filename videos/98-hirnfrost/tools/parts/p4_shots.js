// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç fordert Kumpel heraus ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const kopfT = (t, o, extra) => tafel(t, park, () => { kopf(t, o); if (extra) extra(); });
S(0, T.s1, (t) => { park(t); view(0, -560, 1); P(t, 230, PIC, { seed: 4, turn: -0.5, look: [-0.8, 0], smile: 0.8, teeth: 1, pose: (c) => { c.open = 0.5 + 0.5 * Math.sin(t * 9); c.armL = { a: -1.8, b: -0.4, h: "point" }; } }); P(t, -230, KUMPEL, { seed: 7, turn: 0.5, look: [0.8, 0], smile: 0, pose: (c) => { c.armR = { a: 0.9, b: 1.7, h: "open" }; } }); screen(); eis(410, 1120, 1.1, 3, 0); eis(820, 1120, 0.9, 2, 0.1);
  ebub(700, 560, 380, 220, pop(t, T.eier - 0.3), -60, 260, () => { emoji("🥚", -90, 0, 100); emoji("🥚", 0, 0, 100); if (t > T.biss0) emoji("👄", 100, 0, 100, pop(t, T.biss0)); }); });
// --- s1: ein Biss, Eis weg ---
S(T.s1, T.s2, (t) => { park(t); view(0, -560, 1); const b = t > T.biss1; P(t, -120, KUMPEL, { seed: 7, turn: 0.2, look: [0.3, 0], smile: b ? -0.2 : 0.3, pose: (c) => { c.armR = { a: b ? 1.0 : 2.2, b: b ? 1.7 : 1.4, h: "open" }; if (b) { c.blush = 1; c.mo = 0.2; } } }); P(t, 300, PIC, { seed: 4, turn: -0.5, look: [-0.8, 0], smile: 0.6, pose: (c) => { c.browUp = 1; c.open = 0.8; } }); screen(); if (!b) eis(520, 960, 1.2, 3, -0.3); else { eis(520, 1120, 1.1, 0, 0); emoji("😳", 860, 600, 110, pop(t, T.biss1)); } if (t > T.weg) stamp("WEG!", 300, 600, pop(t, T.weg)); });
// --- s2: Hirnfrost ---
S(T.s2, T.s3, (t) => { park(t); view(0, -560, 1.25); P(t, 0, KUMPEL, { seed: 7, smile: -1, pose: (c) => { const f = t > T.stirn2 - 0.3; if (f) { c.armL = { a: -2.6, b: -1.4, h: "open" }; c.armR = { a: 2.6, b: 1.4, h: "open" }; c.browUp = 1; c.open = 1.3; c.eyeS = 0.3; } } }); screen(); if (t < T.stirn2 - 0.3) { const n = 3 - Math.min(2, Math.floor((t - T.s2) / 0.6)); text(String(n), 860, 640, 140, { font: "Lilita One", fill: "#ffffff" }); }
  if (t > T.stirn2) for (let k = 0; k < 6; k++) emoji("❄️", 540 + Math.cos(k + t * 2) * 300, 640 + Math.sin(k * 1.7 + t * 2) * 120, 70, pop(t, T.stirn2 + k * 0.08)); if (t > T.gehirn) emoji("🧠", 540, 420, 130, pop(t, T.gehirn)); });
// --- s3: Frage ---
S(T.s3, T.s4, fq("Was passiert bei einem Hirnfrost im Kopf?", (t) => kopfT(t, { kalt: 1, eis: 1 }, () => { if (t > T.s3 + 0.6) emoji("❓", 520, 600, 160, pop(t, T.s3 + 0.6)); }), 3));
// --- s4: friert nicht ein ---
S(T.s4, T.s5, (t) => kopfT(t, {}, () => { emoji("❄️", 500, 600, 150); if (t > T.friert) emoji("❌", 500, 600, 220, pop(t, T.friert)); }));
// --- s5: Gehirn hat keine Schmerzsensoren ---
S(T.s5, T.s6, (t) => kopfT(t, {}, () => { if (t > T.schmerzen) emoji("⚡", 500, 600, 130, pop(t, T.schmerzen)); if (t > T.sensoren) { emoji("❌", 500, 600, 200, pop(t, T.sensoren)); stamp("0 SENSOREN", 540, 1350, pop(t, T.sensoren)); } }));
// --- s6: Teaser – warum Stirn ---
S(T.s6, T.s7, (t) => { park(t); view(0, -560, 1.25); P(t, 0, KUMPEL, { seed: 7, smile: -0.6, look: [0, 0.2], pose: (c) => { c.armR = { a: 2.9, b: 1.6, h: "point" }; c.browUp = 1; } }); screen(); if (t > T.stirn6) { ctx.save(); ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 10); ell(540, 945, 80, 32, "rgba(255,40,40,0.5)", { lw: 0 }); ctx.restore(); } emoji("👀", 860, 560, 120, pop(t, T.gleich)); });
// --- s7: Gaumen kühlt ab ---
S(T.s7, T.s8, (t) => kopfT(t, { kalt: ramp(t, T.gaumen - 0.4, T.gaumen + 0.6), eis: 1, gef: 1 }, () => { if (t > T.gaumen) emoji("🥶", 900, 1250, 110, pop(t, T.gaumen)); }));
// --- s8: Blutgefäße ---
S(T.s8, T.s9, (t) => kopfT(t, { kalt: 1, gef: 1, flow: 0.6 }, () => { if (t > T.blutgefaesse) emoji("🩸", 300, 1250, 110, pop(t, T.blutgefaesse)); }));
// --- s9: ziehen sich zusammen ---
S(T.s9, T.s10, (t) => kopfT(t, { kalt: 1, eis: 1, gef: 1 - 0.8 * ramp(t, T.zusammen - 0.3, T.zusammen + 0.4), flow: 0.2 }, () => { if (t > T.zusammen) { emoji("➡️", 600, 820, 70, 1); emoji("⬅️", 820, 820, 70, 1); } }));
// --- s10: weit aufreißen ---
S(T.s10, T.s11, (t) => kopfT(t, { kalt: 0.6, gef: 0.2 + 1.6 * ramp(t, T.weit - 0.3, T.weit + 0.3), flow: 1.4 }, () => { if (t > T.weit) emoji("💥", 560, 820, 110, pop(t, T.weit)); }));
// --- s11: Nerven spüren das ---
S(T.s11, T.s12, (t) => kopfT(t, { kalt: 0.6, gef: 1 + 0.7 * Math.sin(t * 8), flow: 1, nerv: ramp(t, T.nerven - 0.3, T.nerven + 0.3) }, () => { if (t > T.weh) emoji("⚡", 700 + Math.sin(t * 30) * 6, 760, 110, pop(t, T.weh)); }));
// --- s12: Nerv fürs ganze Gesicht ---
S(T.s12, T.s13, (t) => kopfT(t, { gef: 1, nerv: 1, ast: t > T.ganzen - 0.3 }, () => { if (t > T.ganzen) emoji("🙂", 980, 640, 100, pop(t, T.ganzen)); }));
// --- s13: Schmerz in der Stirn statt im Mund ---
S(T.s13, T.s14, (t) => kopfT(t, { gef: 1.4, nerv: 1, ast: 1, kalt: 1, stirn: ramp(t, T.stirn13 - 0.3, T.stirn13 + 0.3) }, () => { if (t > T.mund) { ctx.save(); ctx.globalAlpha = 0.8; ell(760, 1000, 120, 70, "rgba(0,0,0,0)", { lw: 10, stroke: "#2ac85a" }); ctx.restore(); emoji("👄", 980, 1000, 90, pop(t, T.mund)); } if (t > T.stirn13) emoji("🤕", 980, 500, 110, pop(t, T.stirn13)); }));
// --- s14: Fachbegriff ---
S(T.s14, T.s15, (t) => tafel(t, park, () => { emoji("🤓", 540, 400, 220, pop(t, T.fachbegriff)); if (t > T.fachbegriff + 0.6) { text("Spheno-", 540, 800, 120, { font: "Lilita One", fill: "#2a6ad8" }); text("palatine", 540, 940, 120, { font: "Lilita One", fill: "#2a6ad8" }); text("Ganglio-", 540, 1120, 120, { font: "Lilita One", fill: "#e8304a" }); text("neuralgie", 540, 1260, 120, { font: "Lilita One", fill: "#e8304a" }); } }));
// --- s15: nach einer halben Minute vorbei ---
S(T.s15, T.s16, (t) => { park(t); view(0, -560, 1); P(t, -150, KUMPEL, { seed: 7, smile: lerp(-0.6, 0.8, ramp(t, T.halben, T.halben + 1)), turn: 0.2, pose: (c) => { c.armR = { a: 0.8, b: 0.6, h: "open" }; } }); screen(); const f = ramp(t, T.s15 + 0.3, T.halben + 0.4); rrect(640, 460, 340, 340, 170, "#ffffff", { lw: 10 }); ctx.save(); ctx.beginPath(); ctx.moveTo(810, 630); ctx.arc(810, 630, 140, -Math.PI / 2, -Math.PI / 2 + f * Math.PI); ctx.closePath(); ctx.fillStyle = "#ffc83a"; ctx.fill(); ctx.restore(); text("30 s", 810, 650, 70, { font: "Lilita One", fill: "#2a2a2a" }); if (t > T.halben + 0.5) emoji("😮‍💨", 300, 600, 110, pop(t, T.halben + 0.5)); });
// --- s16: Zunge an den Gaumen ---
S(T.s16, T.s17, (t) => kopfT(t, { kalt: 1 - ramp(t, T.warm - 0.5, T.warm + 0.5), zunge: ramp(t, T.zunge - 0.3, T.zunge + 0.3), gef: 1 }, () => { if (t > T.zunge) emoji("👅", 980, 1080, 100, pop(t, T.zunge)); if (t > T.warm) emoji("🔥", 980, 900, 90, pop(t, T.warm)); }));
// --- s17: langsamer essen ---
S(T.s17, T.s18, (t) => { park(t); view(0, -560, 1); P(t, -100, KUMPEL, { seed: 7, smile: 0.6, turn: 0.2, look: [0.3, 0.3], pose: (c) => { c.armR = { a: 1.6, b: 1.6, h: "open" }; } }); screen(); eis(560, 1000, 1.0, 2, -0.2); if (t > T.langsamer) emoji("🐢", 860, 600, 120, pop(t, T.langsamer)); });
// --- s18: Piç leckt nur vorsichtig ---
S(T.s18, T.s19, (t) => { park(t); view(0, -560, 1); P(t, 200, PIC, { seed: 4, turn: -0.3, look: [-0.4, 0.3], smile: 0.4, pose: (c) => { c.armL = { a: -1.6, b: -1.6, h: "open" }; c.eyeS = 0.5; } }); P(t, -260, KUMPEL, { seed: 7, turn: 0.5, look: [0.8, 0], smile: -0.6, pose: (c) => { c.browUp = 1; } }); screen(); eis(670, 960, 1.1, 3, 0.2); if (t > T.angeleckt) { emoji("👅", 640, 860 + Math.sin(t * 6) * 10, 60, 1); emoji("😇", 860, 560, 110, pop(t, T.angeleckt)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { park(t); view(0, -560, 1); P(t, 0, PIC, { seed: 4, smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); eis(380, 1150, 0.9, 3, -0.1); });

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
