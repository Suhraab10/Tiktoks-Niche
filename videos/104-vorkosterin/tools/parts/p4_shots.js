// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Vorkosterinnen am Tisch ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const HH = (t, x, o = {}, z = 1) => { hitler(t, x, o); screen(); hitlerGesicht(540 + x * z, 960, z); };
const frauen = (t, cry = 0, o = {}) => { view(0, -560, 1); [[-320, FRAUEN[0]], [0, MARGOT], [320, FRAUEN[1]]].forEach(([x, c], i) => P(t, x, c, { seed: 20 + i, turn: (i - 1) * -0.2, look: [0, 0.5], smile: cry ? -1 : -0.5, pose: (q) => { q.browUp = 1; q.mo = 0.3 + 0.2 * Math.sin(t * 7 + i); if (cry) q.eyeS = 0.5; } })); screen(); if (cry) [220, 540, 860].forEach((x) => traenenM(t, x, 975)); };
const traenenM = (t, x, y) => { for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const f = (t * 1.2 + k / 2) % 1; ell(x + sd * 34, y + 20 + f * 150, 9, 13, "#7ac8ff", { lw: 3, stroke: "#2a7ad8" }); } };
const tafW = (t, draw) => tafel(t, (t) => { baracke(t); tisch(t); }, draw, null, { fill: "#fbf6ea" });
S(0, T.s1, (t) => { baracke(t); frauen(t); tisch(t); if (t > T.stirbt) emoji("☠️", 860, 600, 110, pop(t, T.stirbt)); if (t > T.essen0) emoji("🍽️", 220, 600, 100, pop(t, T.essen0)); });
// --- s1: Margot Wölk ---
S(T.s1, T.s2, (t) => { baracke(t); view(0, -560, 1.3); P(t, 0, MARGOT, { seed: 21, look: [0, 0.2], smile: -0.4, pose: (q) => { q.browUp = 1; } }); tisch(t); if (t > T.margot) { rrect(240, 300, 600, 130, 20, "#ffffff", { lw: 8 }); text("MARGOT WÖLK", 540, 385, 74, { font: "Lilita One", fill: "#2a2a2a" }); } if (t > T.einzige) emoji("👭", 860, 600, 110, pop(t, T.einzige)); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Warum brauchte Hitler Vorkosterinnen?", (t) => { baracke(t); view(0, -560, 1); HH(t, 0, { smile: -0.6, look: [0, 0.6], pose: (c) => { c.browUp = 1; c.sweat = 1; } }); tisch(t); }, 2));
// --- s3: 15 Frauen, nicht freiwillig ---
S(T.s3, T.s4, (t) => { baracke(t); screen(); for (let k = 0; k < 15; k++) { const a = pop(t, T.s3 + 0.2 + k * 0.07); if (a <= 0) continue; ctx.save(); ctx.translate(140 + (k % 5) * 200, 900 + Math.floor(k / 5) * 330); ctx.scale(0.32 * a, 0.32 * a); person(t, 0, k === 7 ? MARGOT : FRAUEN[k % 3], { seed: 30 + k, smile: -0.6 }); ctx.restore(); } if (t > T.vierzehn) text("15", 860, 520, 130, { font: "Lilita One", fill: "#ffffff" }); if (t > T.freiwillig) stamp("NICHT FREIWILLIG", 540, 720, pop(t, T.freiwillig)); });
// --- s4: Wolfsschanze, Polen ---
S(T.s4, T.s5, (t) => { wald(t); screen(); if (t > T.polen) { emoji("📍", 860, 520, 110, pop(t, T.polen)); text("HEUTE POLEN", 760, 660, 60, { font: "Lilita One", fill: "#ffffff" }); } });
// --- s5: panische Angst vor Gift ---
S(T.s5, T.s6, (t) => { baracke(t); view(0, -560, 1.2); HH(t, 0, { smile: -0.9, look: [Math.sin(t * 5) * 0.9, 0], pose: (c) => { c.sweat = 1; c.browUp = 1; c.tilt = 0.05 * Math.sin(t * 12); } }, 1.2); for (let k = 0; k < 4; k++) if (t > T.angst + k * 0.2) emoji(["🧪", "☠️", "🍄", "💀"][k], 540 + Math.cos(k * 1.6 + t) * 380, 700 + Math.sin(k * 1.6 + t) * 260, 90, pop(t, T.angst + k * 0.2)); });
// --- s6: Teaser – was er selbst geschluckt hat ---
S(T.s6, T.s7, (t) => { baracke(t); tisch(t, 0); dose(540, 1080, 1.0, "???"); emoji("👀", 860, 600, 110, pop(t, T.gleich)); });
// --- s7: Essen probieren ---
S(T.s7, T.s8, (t) => { baracke(t); frauen(t); tisch(t, 1 + Math.floor(ramp(t, T.spargel, T.obst) * 2)); if (t > T.spargel) emoji("🥬", 220, 600, 100, pop(t, T.spargel)); if (t > T.obst) emoji("🍐", 860, 600, 100, pop(t, T.obst)); });
// --- s8: kein Fleisch ---
S(T.s8, T.s9, (t) => { baracke(t); view(0, -560, 1); HH(t, 0, { smile: 0.4, look: [0, 0.5], pose: (c) => { c.armR = { a: 1.0, b: 1.5, h: "open" }; } }); tisch(t, 0); emoji("🥦", 640, 1200, 110, 1); if (t > T.fleisch) { emoji("🥩", 220, 600, 100, 1); emoji("❌", 220, 600, 130, pop(t, T.fleisch)); } if (t > T.gemuese) emoji("🥕", 860, 600, 100, pop(t, T.gemuese)); });
// --- s9: eine Stunde warten ---
S(T.s9, T.s10, (t) => { baracke(t); frauen(t); tisch(t, 0); if (t > T.warten) { rrect(320, 320, 440, 160, 30, "#ffffff", { lw: 8 }); text(String(Math.min(60, Math.floor((t - T.warten) * 15))) + " MIN", 540, 430, 100, { font: "Lilita One", fill: "#e8303a" }); } });
// --- s10: erst dann durfte das Essen zu Hitler ---
S(T.s10, T.s11, (t) => { baracke(t); view(0, -560, 1); const g = ramp(t, T.hitler10 - 0.3, T.hitler10 + 0.8); P(t, -260, WACHE, { seed: 12, turn: 0.5, look: [0.8, 0], smile: 0, pose: (c) => { c.armR = { a: 1.5, b: 1.5, h: "open" }; } }); HH(t, 280, { smile: 0.6, turn: -0.4, look: [-0.6, 0.3], pose: (c) => { c.armL = { a: -1.2, b: -1.2, h: "open" }; } }); screen(); ellTablett(lerp(330, 760, g), 1150); if (t > T.umgekippt) emoji("✅", 220, 600, 110, pop(t, T.umgekippt)); });
// --- s11: Frauen weinen ---
S(T.s11, T.s12, (t) => { baracke(t); frauen(t, t > T.geweint - 0.2); tisch(t, 0); if (t > T.letztes) emoji("💔", 860, 600, 110, pop(t, T.letztes)); });
// --- s12: Hitler hat Blähungen ---
S(T.s12, T.s13, (t) => { baracke(t); view(0, -560, 1); HH(t, 0, { smile: -0.5, turn: 0.4, look: [0.6, 0], pose: (c) => { c.blush = 1; c.browUp = 1; c.eyeS = t > T.blaehungen ? 0.4 : 0; } }); screen(); pupsWolke(t, 470, 1300, ramp(t, T.blaehungen - 0.3, T.blaehungen + 0.3)); if (t > T.blaehungen) { emoji("💨", 300, 1200, 120, pop(t, T.blaehungen)); emoji("😳", 860, 600, 110, pop(t, T.blaehungen + 0.3)); } });
// --- s13: Leibarzt gibt Pillen ---
S(T.s13, T.s14, (t) => { baracke(t); view(0, -560, 1); P(t, -260, MORELL, { seed: 13, turn: 0.5, look: [0.8, 0], smile: 0.6, pose: (c) => { c.armR = { a: 1.4, b: 0.6, h: "open" }; } }); HH(t, 270, { smile: 0.3, turn: -0.4, look: [-0.6, 0.2] }); screen(); dose(540, 1150, 0.55, "ANTI-GAS"); if (t > T.leibarzt) text("DR. MORELL", 280, 1700, 60, { font: "Lilita One", fill: "#ffffff" }); if (t > T.sechzehn) text("16× AM TAG", 540, 560, 100, { font: "Lilita One", fill: "#ffd23a" }); });
// --- s14: Strychnin = Rattengift ---
S(T.s14, T.s15, (t) => tafW(t, () => { dose(540, 820, 1.6, t > T.strychnin ? "STRYCHNIN" : "ANTI-GAS", t > T.strychnin); if (t > T.ratten) { emoji("🐀", 300, 1400, 160, pop(t, T.ratten)); text("RATTENGIFT", 640, 1420, 80, { font: "Lilita One", fill: "#e8303a" }); } }));
// --- s15: 15 Frauen testen, er schluckt Gift ---
S(T.s15, T.s16, (t) => { baracke(t); screen(); line([[540, 0], [540, 1920]], { lw: 10, stroke: "#ffffff" }); for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(90 + (k % 3) * 150, 1050 + Math.floor(k / 3) * 330); ctx.scale(0.32, 0.32); person(t, 0, FRAUEN[k % 3], { seed: 40 + k, smile: -0.7 }); ctx.restore(); } text("15× GIFT-TEST", 270, 560, 60, { font: "Lilita One", fill: "#ffffff" }); view(0, -560, 1); HH(t, 270, { smile: 0.9, teeth: 1, look: [0, 0], pose: (c) => { c.armR = { a: 2.2, b: 1.8, h: "open" }; } }); if (t > T.tablette) { emoji("💊", 880, 1030, 60, pop(t, T.tablette)); emoji("🤡", 810, 560, 120, pop(t, T.tablette + 0.3)); } });
// --- s16: Flucht nach Berlin ---
S(T.s16, T.s17, (t) => { wald(t); screen(); const f = ramp(t, T.s16, T.berlin + 1); emoji("🚂", lerp(-100, 1200, f), 1500, 220, 1); if (t > T.berlin) { rrect(560, 300, 420, 130, 14, "#1a5aa8", { lw: 6, stroke: "#ffffff" }); text("BERLIN", 770, 385, 74, { font: "Lilita One", fill: "#ffffff" }); } if (t > T.einzige16) text("NUR SIE ÜBERLEBTE", 540, 620, 70, { font: "Lilita One", fill: "#ffd23a" }); });
// --- s17: mit 95 erzählt sie es ---
S(T.s17, T.s18, (t) => { room2(t); P(t, 0, OMA_M, { seed: 22, look: [0, 0.1], smile: -0.2, pose: (c) => { c.mo = t > T.fuenfundneunzig ? 0.3 + 0.3 * Math.sin(t * 8) : 0; } }); screen(); emoji("🎤", 760, 1150, 110, 1); if (t > T.geschwiegen) { emoji("🤫", 220, 600, 110, pop(t, T.geschwiegen)); text("70 JAHRE", 220, 760, 60, { font: "Lilita One", fill: "#ffffff" }); } if (t > T.fuenfundneunzig) text("95", 860, 600, 140, { font: "Lilita One", fill: "#ffd23a" }); });
// --- s18: Hitler mit Rattengift-Pillen gegen Fürze ---
S(T.s18, T.s19, (t) => { baracke(t); view(0, -560, 1.15); HH(t, 0, { smile: 0.9, teeth: 1, look: [0, 0], pose: (c) => { c.armR = { a: 2.2, b: 1.8, h: "open" }; } }, 1.15); screen(); emoji("💊", 640, 1000, 70, 1); pupsWolke(t, 440, 1450, ramp(t, T.fuerze - 0.3, T.fuerze + 0.3)); if (t > T.rattengift) emoji("🐀", 220, 600, 110, pop(t, T.rattengift)); if (t > T.fuerze) { emoji("💨", 300, 1500, 120, pop(t, T.fuerze)); emoji("🤡", 860, 600, 130, pop(t, T.fuerze + 0.3)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { baracke(t); frauen(t); tisch(t, 0); });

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
