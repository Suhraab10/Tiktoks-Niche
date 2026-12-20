// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Aufzug, Chaya ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const ER = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const CH = (t, x, o = {}) => P(t, x, CHAYA, { seed: 9, ...o });
const sag = (str, x, y, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = "60px 'Lilita One'"; const w = ctx.measureText(str).width + 70; rrect(x - w / 2, y - 60, w, 110, 40, "#ffffff", { lw: 6 }); shape([[x - 30, y + 48], [x + 10, y + 48], [x - 40, y + 100]], "#ffffff", { lw: 6 }); rect(x - 32, y + 40, 44, 12, "#ffffff", { lw: 0 }); text(str, x, y + 14, 60, { font: "Lilita One", fill: "#2a2a2a" }); ctx.restore(); };
S(0, T.s1, (t) => { aufzug(t, { floor: 0 }); view(0, -560, 1); CH(t, 200, { turn: -0.3, look: [0.3, 0.5], smile: 0.2, pose: (c) => { c.armR = { a: 2.4, b: 1.9, h: "open" }; } }); const wx = lerp(-700, -220, ramp(t, 0, 1.2)); ER(t, wx, { turn: t < 1.2 ? 0.8 : 0.4, look: [0.8, 0], smile: t > T.chaya ? 1 : 0.3, teeth: t > T.chaya ? 1 : 0, pose: (c) => { if (t < 1.2) walkPose(c, t); if (t > T.chaya) c.browUp = 1; } }); screen(); if (t > T.chaya) { emoji("😍", 300, 560, 120, pop(t, T.chaya)); for (let k = 0; k < 4; k++) emoji("💗", 260 + k * 60, 480 - ((t * 120 + k * 60) % 200), 50); } });
// --- s1: dreißigster Stock, cooler Spruch ---
S(T.s1, T.s2, (t) => { aufzug(t, { floor: Math.floor(lerp(0, 29, ramp(t, T.dreissigsten, T.s2 + 1.5))), lit: t > T.dreissigsten }); view(0, -560, 1.05); CH(t, 230, { turn: -0.3, look: [0.3, 0.5], smile: t > T.oben ? -0.5 : 0.1, pose: (c) => { c.armR = { a: 2.4, b: 1.9, h: "open" }; if (t > T.oben) c.browUp = 1; } }); ER(t, -230, { turn: 0.4, look: [0.8, 0], smile: 0.9, pose: (c) => { c.lean = t > T.cool ? -0.12 : 0; c.armL = { a: -0.6, b: -2.2, h: "fist" }; c.armR = { a: 0.9, b: 1.6, h: "point" }; c.browUp = 0.6; } }); screen(); if (t > T.cool) emoji("😎", 200, 520, 110, pop(t, T.cool)); if (t > T.oben - 0.8) sag("Na, auch nach oben? 😏", 400, 420, ramp(t, T.oben - 0.8, T.oben - 0.5)); if (t > T.oben + 0.4) emoji("🙄", 860, 600, 110, pop(t, T.oben + 0.4)); });
// --- s2: Knall, Seil reißt ---
S(T.s2, T.s3, (t) => { if (t < T.reisst) { const k = t > T.knall ? 1 : 0, [sx, sy] = shake(t, 30 * k); aufzug(t, { floor: 30, alarm: k }); view(sx, -560 + sy, 1.05); CH(t, 230, { turn: -0.3, look: [-0.4, -0.4], smile: -1, pose: (c) => { c.mo = k ? 0.8 : 0; c.browUp = k; } }); ER(t, -230, { turn: 0.4, look: [0.4, -0.4], smile: -1, pose: (c) => { c.mo = k ? 0.9 : 0; c.browUp = k; } }); screen(); if (k) pow(540, 400, 1.3, pop(t, T.knall), "KNALL!"); } else { schacht(t, lerp(0.05, 0.4, ramp(t, T.reisst, T.s3) ** 2), { cut: 1, speed: t > T.rast }); if (t > T.rast) zahlBox("FREIER FALL!", 540, 1660, "#e8303a"); } });
// --- s3: Panik, Idee: springen ---
S(T.s3, T.s4, (t) => { const [sx, sy] = shake(t, 14); aufzug(t, { floor: Math.max(1, Math.round(lerp(28, 6, ramp(t, T.s3, T.s4)))), alarm: 1 }); view(sx, -620 + sy, 1.1); CH(t, 250, { y: -50 - 20 * Math.sin(t * 3), turn: -0.2, look: [-0.3, -0.5], smile: -1, pose: (c) => { c.mo = 0.9; c.browUp = 1; c.armL = { a: -2.6, b: -0.4, h: "open" }; c.armR = { a: 2.6, b: 0.4, h: "open" }; } }); const id = t > T.springe; ER(t, -230, { y: -60 - 20 * Math.sin(t * 3 + 1), turn: 0.3, look: id ? [0.2, -0.8] : [0.5, -0.3], smile: id ? 0.4 : -1, pose: (c) => { c.sweat = 1; c.mo = id ? 0 : 0.9; c.browUp = 1; c.armL = { a: -2.6, b: -0.3, h: "open" }; c.armR = id ? { a: 2.9, b: 2.0, h: "point" } : { a: 2.6, b: 0.3, h: "open" }; } }); screen(); if (t > T.panik) emoji("😱", 200, 500, 120, pop(t, T.panik)); if (id) { emoji("💡", 380, 380, 120, pop(t, T.springe)); LBL("SPRINGEN?!", 700, 420, 100, "#ffe14a"); } });
// --- s4: Frage ---
S(T.s4, T.s5, fq("Rettet dich ein Sprung kurz vor dem Aufprall?", (t) => schacht(t, 0.7 + 0.15 * ramp(t, T.s4, T.s5), { cut: 1, speed: 1 })));
// --- s5: Teaser ---
S(T.s5, T.s6, (t) => { const [sx, sy] = shake(t, 10); aufzug(t, { floor: "?", alarm: 1 }); view(sx, -560 + sy, 1.3); ER(t, 0, { y: -40, look: [0, -0.2], smile: -1, pose: (c) => { c.sweat = 1; c.mo = 0.7; c.browUp = 1; c.armL = { a: -2.4, b: -1.6, h: "open" }; c.armR = { a: 2.4, b: 1.6, h: "open" }; } }); screen(); emoji("🛟", 860, 460, 130, pop(t, T.s5 + 0.3)); });
// --- s6: 90 m, 150 km/h ---
S(T.s6, T.s7, (t) => { const y = ramp(t, T.s6, T.s7); schacht(t, 0.05 + 0.88 * y * y, { cut: 1, speed: 1 }); if (t > T.neunzig) LBL("90 m", 920, 900, 90, "#ffffff"); if (t > T.hundertfuenfzig) zahlBox("≈ 150 km/h", 540, 1660, "#e8303a"); });
// --- s7: Sprung nach oben ---
S(T.s7, T.s8, (t) => { aufzug(t, { floor: 3 }); view(0, -560, 1); const j = t > T.hochspringst ? Math.abs(Math.sin((t - T.hochspringst) * 3.5)) : 0; ER(t, 0, { y: -180 * j, look: [0, -0.4], smile: 0.6, teeth: 1, pose: (c) => { c.armL = { a: -2.8, b: 0, h: "fist" }; c.armR = { a: 2.8, b: 0, h: "fist" }; c.legL = { a: -0.2, b: 0.6 * (1 - j) }; c.legR = { a: 0.2, b: 0.6 * (1 - j) }; } }); screen(); if (t > T.zehn) zahlBox("↑ nur 10 km/h", 540, 1660, "#5ab8f0"); });
// --- s8: 140 statt 150 ---
S(T.s8, T.s9, (t) => { softBg(t, "#2a1a3a", "#4a2a4a"); screen(); const k = ramp(t, T.s8, T.s8 + 0.6); rect(240, 1250 - 700 * k, 220, 700 * k, "#e8303a", { lw: 6 }); text("150", 350, 1320, 70, { font: "Lilita One", fill: "#ffffff" }); text("ohne", 350, 1400, 50, { font: "Lilita One", fill: "#ffffff" }); if (t > T.hundertvierzig) { const k2 = ramp(t, T.hundertvierzig, T.hundertvierzig + 0.5); rect(620, 1250 - 653 * k2, 220, 653 * k2, "#ff8a3a", { lw: 6 }); text("140", 730, 1320, 70, { font: "Lilita One", fill: "#ffffff" }); text("mit Sprung", 730, 1400, 50, { font: "Lilita One", fill: "#ffffff" }); } LBL("km/h", 540, 380, 80, "#ffffff"); if (t > T.nichts) emoji("🤷", 540, 1600, 140, pop(t, T.nichts)); });
// --- s9: Timing im Dunkeln ---
S(T.s9, T.s10, (t) => { aufzug(t, { floor: "?", alarm: 1 }); view(0, -560, 1.2); ER(t, 0, { look: [Math.sin(t * 2), -0.2], smile: -0.8, pose: (c) => { c.sweat = 1; c.browUp = 1; } }); screen(); ctx.save(); const g = ctx.createRadialGradient(540, 900, 140, 540, 900, 620); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.9)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); if (t > T.timing) LBL("Wann springen?!", 540, 420, 96, "#ffe14a"); if (t > T.dunklen) emoji("❓", 860, 620, 120, pop(t, T.dunklen)); });
// --- s10: Stahlseile ---
S(T.s10, T.s11, (t) => { schacht(t, 0.35, {}); screen(); rrect(140, 300, 800, 560, 30, "rgba(10,14,40,0.85)", { lw: 6 }); for (let k = 0; k < 6; k++) { const x = 240 + k * 120, ok = t > T.allein && t > T.allein + k * 0.12; line([[x, 330], [x, 820]], { lw: 16, stroke: ok ? "#7aff5a" : "#c8ced6" }); for (let j = 0; j < 10; j++) line([[x - 8, 340 + j * 48], [x + 8, 370 + j * 48]], { lw: 3, stroke: "#6a727c" }); } if (t > T.stahlseilen) zahlBox("4–8 Stahlseile"); if (t > T.allein) LBL("jedes hält allein ✅", 540, 250, 70, "#7aff5a"); });
// --- s11: Fangbremse ---
S(T.s11, T.s12, (t) => { fangbremse(t - T.s11, t > T.fangbremse); if (t > T.fangbremse) LBL("Fangbremse", 540, 400, 100, "#ffe14a"); if (t > T.siebzig) zahlBox("seit 1853"); });
// --- s12: Puffer ---
S(T.s12, T.s13, (t) => { schacht(t, lerp(0.8, 0.94, ramp(t, T.s12, T.puffer)), { buffer: 1 }); if (t > T.puffer) { LBL("Puffer", 900, 1600, 80, "#ffe14a"); emoji("👇", 900, 1700, 90); } });
// --- s13: Betty Lou Oliver 1945 ---
S(T.s13, T.s14, (t) => { empire(t, ramp(t, T.fuenfundsiebzig - 0.5, T.ueberlebt)); if (t > T.s13) LBL("1945", 540, 220, 110, "#6a3a1a"); if (t > T.betty) LBL("Betty Lou Oliver", 540, 340, 80, "#ffffff"); if (t > T.fuenfundsiebzig) zahlBox("75 Stockwerke"); if (t > T.ueberlebt) stamp("ÜBERLEBT", 540, 880, pop(t, T.ueberlebt), "#2a9a4a", -0.15); });
// --- s14: Seile + Luft ---
S(T.s14, T.s15, (t) => { empire(t, 0.95, { coil: ramp(t, T.seile14 - 0.3, T.seile14 + 0.6) }); if (t > T.seile14) LBL("Seile 🌀", 280, 1400, 80, "#ffffff"); if (t > T.luft) LBL("Luftpolster 💨", 800, 1400, 80, "#ffffff"); });
// --- s15: flach hinlegen ---
S(T.s15, T.s16, (t) => { aufzug(t, { floor: 5 }); view(0, -560, 1); const f = t > T.flach; if (f) lying(t, 200, -330, PIC, { look: [0, -0.3], smile: 0.3, seed: 4 }); else ER(t, 0, { look: [0, 0], smile: 0.2 }); screen(); if (f) LBL("flach hinlegen ✅", 540, 420, 90, "#7aff5a"); if (t > T.koerper) zahlBox("Aufprall verteilt sich"); });
// --- s16: Chaya-Ende ---
S(T.s16, T.s17, (t) => { aufzug(t, { floor: 28 }); view(0, -560, 1.05); CH(t, 230, { turn: -0.3, look: [-0.6, 0], smile: -0.6, pose: (c) => { c.armR = { a: 2.4, b: 1.9, h: "open" }; if (t > T.nummer) c.armL = { a: -1.6, b: -0.3, h: "open" }; } }); ER(t, -230, { turn: 0.3, look: [0.6, -0.1], smile: -1, pose: (c) => { c.sweat = 1; c.blue = t > T.baby ? 0.4 : 0; c.mo = t > T.baby ? 0.6 + 0.3 * Math.sin(t * 12) : 0; c.eyeS = t > T.baby ? 0.4 : 1; } }); screen(); if (t > T.zwei16) zahlBox("nach 2 m gestoppt ✅", 540, 1660, "#7aff5a"); if (t > T.baby) emoji("😭", 220, 520, 120, pop(t, T.baby)); if (t > T.nummer) { emoji("📱", 860, 560, 110); emoji("🚫", 860, 560, 150, pop(t, T.nummer)); } });
// --- s17: Outro ---
S(T.s17, T.ende + 1, (t) => { aufzug(t, { floor: 0 }); view(0, -560, 1); ER(t, 0, { look: [0, 0], smile: -0.4, pose: (c) => { c.armR = { a: 2.5, b: 0.4, h: "open" }; } }); });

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
