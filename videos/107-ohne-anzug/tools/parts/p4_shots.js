// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç öffnet die Luke ohne Anzug ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const KUMp = (t, x, o = {}) => P(t, x, KUMPEL, { seed: 7, ...o });
const schweb = (t, o = {}) => { weltall(t); erde(900, 2150, 700, t * 0.03); view(0, -560, 1); PICp(t, o.x ?? 0, { y: -80 + Math.sin(t * 1.2) * 25, look: o.look || [0, 0], smile: o.smile ?? 0, teeth: o.teeth, pose: (c) => { c.armL = { a: -1.2 + 0.2 * Math.sin(t * 1.3), b: -0.6, h: "open" }; c.armR = { a: 1.2 - 0.2 * Math.sin(t * 1.3), b: 0.6, h: "open" }; c.legL = { a: -0.2, b: 0.3 }; c.legR = { a: 0.25, b: 0.2 }; if (o.pose) o.pose(c); } }); screen(); };
S(0, T.s1, (t) => { station(t, { open: 0.12 * ramp(t, T.luke - 0.2, T.luke + 0.6) }); view(0, -560, 1); PICp(t, -230, { turn: 0.4, look: [0.6, 0.1], smile: 0.8, teeth: 1, pose: (c) => { c.armR = { a: 1.5, b: 0.3, h: "open" }; c.open = 0.4 + 0.4 * Math.sin(t * 9); } }); screen(); ebub(330, 520, 360, 200, pop(t, T.luft0 - 0.2), 0, 220, () => { emoji("🌬️", -70, 0, 100); emoji("😮‍💨", 70, 0, 100); }); if (t > T.anzug0) { emoji("🧑‍🚀", 820, 300, 100); emoji("❌", 820, 300, 130, pop(t, T.anzug0)); } });
// --- s1: Kumpel: Du explodierst! ---
S(T.s1, T.s2, (t) => { station(t, { open: 0.12 + 0.3 * ramp(t, T.s1, T.s2), alarm: 1, sog: 0.8 }); view(0, -560, 1); KUMp(t, -260, { turn: 0.5, look: [0.8, 0], smile: -1, pose: (c) => { c.armR = { a: 1.8, b: 0.2, h: "open" }; c.armL = { a: -2.6, b: -1.2, h: "open" }; c.browUp = 1; c.open = 0.6 + 0.5 * Math.abs(Math.sin(t * 10)); } }); PICp(t, 180, { turn: -0.4, look: [-0.8, 0], smile: 0.3, pose: (c) => { c.browUp = 1; } }); screen(); if (t > T.verrueckt) emoji("🤯", 280, 600, 100, pop(t, T.verrueckt)); if (t > T.explodierst) pow(300, 400, 1, pop(t, T.explodierst), "BUMM?!"); });
// --- s2: Mythos-Frage ---
S(T.s2, T.s3, fq("Explodiert man im Weltall ohne Raumanzug?", (t) => schweb(t, { smile: -0.4, pose: (c) => { c.browUp = 1; c.open = 0.5; } })));
// --- s3: Nein ---
S(T.s3, T.s4, (t) => { schweb(t, { smile: 0.4, look: [0, 0.2] }); if (t > T.nein) stamp("NEIN!", 540, 520, pop(t, T.nein), "#2ac85a"); });
// --- s4: Haut hält zusammen ---
S(T.s4, T.s5, (t) => { schweb(t, { smile: 0.3 }); const a = ramp(t, T.haut - 0.2, T.haut + 0.4); if (a > 0) { ctx.save(); ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(t * 6)); ctx.setLineDash([22, 16]); rrect(320, 620, 440, 960, 200, "rgba(0,0,0,0)", { lw: 12, stroke: "#5aff7a" }); ctx.restore(); LBL("HAUT", 540, 520, 100, "#5aff7a"); } if (t > T.zusammen) emoji("💪", 860, 760, 130, pop(t, T.zusammen)); });
// --- s5: nicht angenehm ---
S(T.s5, T.s6, (t) => { schweb(t, { smile: -1, pose: (c) => { c.eyeS = 0.6; c.browUp = 1; c.sweat = 1; } }); if (t > T.angenehm) { emoji("😖", 860, 600, 120, pop(t, T.angenehm)); emoji("👎", 220, 600, 110, pop(t, T.angenehm + 0.2)); } });
// --- s6: Teaser Spucke ---
S(T.s6, T.s7, (t) => { weltall(t); view(0, -560, 1.9); PICp(t, 0, { look: [0, 0.1], smile: 0, pose: (c) => { c.open = 1.2; c.browUp = 1; } }); screen(); if (t > T.spucke) { emoji("💦", 820, 860, 110, pop(t, T.spucke)); emoji("❓", 260, 600, 120, pop(t, T.spucke + 0.2)); } });
// --- s7: kein Luftdruck ---
S(T.s7, T.s8, (t) => { weltall(t); druck(300, 900, "Erde", 60, "Luftdruck ✅", t, "#8ad8ff"); druck(780, 900, "Weltall", t > T.luft7 ? 0 : 60, t > T.luftdruck ? "0" : "?", t, "#ff7a7a"); if (t > T.luft7) emoji("❌", 780, 900, 160, pop(t, T.luft7)); });
// --- s8: Luft nicht anhalten ---
S(T.s8, T.s9, (t) => { schweb(t, { smile: 0, pose: (c) => { c.blush = 1; c.mo = 0; c.eyeS = 0.3; } }); if (t > T.halt) { emoji("😤", 860, 700, 110, pop(t, T.halt)); stamp("NICHT ANHALTEN!", 540, 460, pop(t, T.halt), "#e8303a", -0.1); } if (t > T.lunge) { emoji("🫁", 220, 760, 120, pop(t, T.lunge)); emoji("⚠️", 220, 620, 80, pop(t, T.lunge + 0.15)); } });
// --- s9: Wasser kocht bei Körpertemperatur ---
S(T.s9, T.s10, (t) => { weltall(t); thermo(300, 1300, 0.85, "100 °C", "#ff9a2a"); LBL("Erde", 300, 1520, 70); emoji("💧", 300, 700, 0); const b = t > T.koerper; thermo(780, 1300, 0.33, "37 °C", "#2ac85a"); LBL("Weltall", 780, 1520, 70); if (t > T.wasser9) emoji("💧", 540, 640, 110, pop(t, T.wasser9)); if (b) { emoji("♨️", 780, 620, 120, pop(t, T.koerper)); emoji("🫧", 900, 520, 80, pop(t, T.koerper + 0.2)); } });
// --- s10: Spucke blubbert auf der Zunge ---
S(T.s10, T.s11, (t) => { mund(t, ramp(t, T.zunge - 0.3, T.zunge + 0.5)); if (t > T.kochtopf) emoji("🍲", 860, 420, 140, pop(t, T.kochtopf)); });
// --- s11: schwillt an, platzt nicht ---
S(T.s11, T.s12, (t) => { const sw = ramp(t, T.schwillt - 0.3, T.schwillt + 0.8); weltall(t); erde(900, 2150, 700, t * 0.03); view(0, -560, 1); P(t, 0, { ...PIC, bw: (PIC.bw || 1) * lerp(1, 1.45, sw) }, { seed: 4, y: -80 + Math.sin(t * 1.2) * 25, smile: -0.5, pose: (c) => { c.armL = { a: -1.3, b: -0.5, h: "open" }; c.armR = { a: 1.3, b: 0.5, h: "open" }; c.blush = sw; c.browUp = 1; } }); screen(); if (t > T.schwillt) { emoji("⬅️", 220, 1000, 80); emoji("➡️", 860, 1000, 80); } if (t > T.platzt) { emoji("💥", 860, 560, 110); emoji("❌", 860, 560, 150, pop(t, T.platzt)); } });
// --- s12: nicht sofort erfrieren ---
S(T.s12, T.s13, (t) => { weltall(t); thermo(540, 1300, lerp(0.4, 0.33, ramp(t, T.langsam, T.s13)), "37 °C", "#2ac85a"); if (t > T.erfrieren) { emoji("🥶", 860, 700, 120); emoji("❌", 860, 700, 150, pop(t, T.erfrieren)); } if (t > T.langsam) { emoji("🐢", 220, 760, 120, pop(t, T.langsam)); LBL("langsam", 220, 620, 70, "#8ad8ff"); } });
// --- s13: 15 Sekunden Sauerstoff ---
S(T.s13, T.s14, (t) => { schweb(t, { smile: -0.6, pose: (c) => { const o = t > T.ohnmaechtig; c.eyeS = o ? 1 : 0.2; c.tilt = o ? 0.4 : 0; } }); const f = ramp(t, T.sekunden - 0.3, T.ohnmaechtig); rrect(240, 300, 600, 80, 40, "#1a2450", { lw: 7, stroke: "#ffffff" }); rrect(250, 310, 580 * (1 - f) + 1, 60, 30, f > 0.7 ? "#ff3a4a" : "#5ad8ff", { lw: 0 }); LBL("O₂", 160, 340, 70, "#5ad8ff"); if (t > T.sekunden - 0.3) LBL(String(Math.ceil(15 * (1 - f))) + " s", 540, 480, 110, "#ffe14a"); if (t > T.ohnmaechtig) emoji("😵", 860, 700, 120, pop(t, T.ohnmaechtig)); });
// --- s14: 1966 NASA-Vakuumkammer ---
S(T.s14, T.s15, (t) => { kammer(t, () => { view(0, -560, 0.9); person(t, 0, ANZUG, { seed: 6, look: [0, 0.1], smile: t > T.leck ? -0.8 : 0.3, pose: (c) => { if (t > T.leck) { c.browUp = 1; c.open = 0.6; } } }); screen(); helm(540, 960 - 4, 96); if (t > T.leck) for (let i = 0; i < 12; i++) { const f = (t * 1.5 + hash(i, 21)) % 1; ctx.save(); ctx.globalAlpha = 1 - f; ell(640 + f * 160, 1180 - f * 120 + hash(i, 22) * 40, 8 + f * 14, 8 + f * 14, "#ffffff", { lw: 0 }); ctx.restore(); } }, { vak: 1 }); screen(); if (t > T.s14 + 0.2) LBL("1966", 540, 470 + 0 * t, 110, "#ffe14a"); if (t > T.nasa) LBL("NASA-Test", 540, 1440, 80); if (t > T.leck) { stamp("LECK!", 820, 620, pop(t, T.leck)); } });
// --- s15: Spucke blubbert als Letztes ---
S(T.s15, T.s16, (t) => { kammer(t, () => { view(0, -560, 1.6); person(t, 0, ANZUG, { seed: 6, look: [0, 0.2], smile: -0.4, pose: (c) => { c.open = 0.9; c.eyeS = ramp(t, T.blubbern, T.s16); } }); screen(); helm(540, 960, 160); for (let i = 0; i < 10 * ramp(t, T.blubbern - 0.3, T.blubbern + 0.3); i++) { const f = (t * 0.9 + hash(i, 31)) % 1; ctx.save(); ctx.globalAlpha = Math.sin(f * Math.PI); ell(500 + 80 * hash(i, 32), 1060 - f * 120, 8 + 10 * f, 8 + 10 * f, "rgba(220,240,255,0.5)", { lw: 3, stroke: "#ffffff" }); ctx.restore(); } }, { vak: 1 }); screen(); if (t > T.blubbern) emoji("🫧", 860, 560, 120, pop(t, T.blubbern)); });
// --- s16: Kammer gefüllt, überlebt ---
S(T.s16, T.s17, (t) => { kammer(t, () => { view(0, -560, 0.9); const u = t > T.ueberlebt; person(t, 0, ANZUG, { seed: 6, look: [0, 0.1], smile: u ? 1 : 0, teeth: u ? 1 : 0, pose: (c) => { if (u) c.armR = { a: 2.4, b: 1.2, h: "fist" }; } }); screen(); helm(540, 956, 96); if (t > T.luft16) for (let i = 0; i < 14; i++) { const f = (t * 1.2 + hash(i, 41)) % 1, s = i % 2 ? 1 : -1; ctx.save(); ctx.globalAlpha = Math.sin(f * Math.PI) * 0.8; line([[540 + s * (340 - f * 200), 700 + hash(i, 42) * 400], [540 + s * (300 - f * 200), 700 + hash(i, 42) * 400]], { lw: 6, stroke: "#5ab8ff" }); ctx.restore(); } }, { vak: t < T.luft16 + 0.6 }); screen(); if (t > T.ueberlebt) stamp("ÜBERLEBT", 540, 470, pop(t, T.ueberlebt), "#2ac85a"); });
// --- s17: schnell zurück = Chance ---
S(T.s17, T.s18, (t) => { const c = ramp(t, T.schnell - 0.2, T.schnell + 0.8); station(t, { open: 0.5 * (1 - c) }); view(0, -560, 1); PICp(t, lerp(260, -160, c), { turn: -0.6, look: [-0.8, 0], smile: -0.4, pose: (c2) => runPose(c2, t, 1.4) }); screen(); if (t > T.schnell) emoji("💨", lerp(920, 620, c), 1300, 100); if (t > T.chance) { emoji("✅", 860, 500, 130, pop(t, T.chance)); LBL("Chance!", 860, 360, 80, "#5aff7a"); } });
// --- s18: Piç mit blubbernder Spucke ---
S(T.s18, T.s19, (t) => { station(t); view(0, -560, 1); KUMp(t, -260, { turn: 0.5, look: [0.8, 0], smile: -0.8, pose: (c) => { c.browUp = 1; c.open = 0.5; } }); PICp(t, 160, { turn: -0.3, look: [-0.3, 0.1], smile: 0.6, teeth: 1, pose: (c) => { c.open = 0.5; c.browUp = 1; } }); screen(); if (t > T.sekunden18) LBL("2 s", 860, 420, 110, "#ffe14a"); if (t > T.spucke18) for (let i = 0; i < 8; i++) { const f = (t * 0.8 + hash(i, 51)) % 1; ctx.save(); ctx.globalAlpha = Math.sin(f * Math.PI); ell(690 + 40 * hash(i, 52), 1010 - f * 90, 7 + 9 * f, 7 + 9 * f, "rgba(220,240,255,0.5)", { lw: 3, stroke: "#ffffff" }); ctx.restore(); } if (t > T.spucke18) emoji("🫧", 900, 600, 100, pop(t, T.spucke18)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { station(t); view(0, -560, 1); KUMp(t, -280, { turn: 0.4, look: [0.6, 0], smile: 0.2 }); PICp(t, 120, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); });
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
