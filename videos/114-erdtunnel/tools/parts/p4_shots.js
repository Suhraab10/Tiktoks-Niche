// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç buddelt nach Neuseeland ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const GX = 540, GY = 700, GR = 360;
const inset = (t, d, hl) => { screen(); rrect(700, 160, 340, 340, 30, "rgba(10,14,40,0.8)", { lw: 6 }); quer(t, 870, 330, 140, { d, hl }); };
const graber = (t, x, o = {}) => PICp(t, x, { turn: 0.4, look: [0.5, 0.4], smile: o.smile ?? 0.2, pose: (c) => { grabPose(c, t); if (o.sweat) c.sweat = 1; } });
S(0, T.s1, (t) => { garten(t); screen(); loch(780, 1560, 120 + 40 * ramp(t, T.buddeln, T.s1)); view(0, -560, 1); graber(t, -140); screen(); if (t > T.neuseeland) { emoji("🇳🇿", 880, 820, 120, pop(t, T.neuseeland)); LBL("Neuseeland", 540, 700, 90, "#ffe14a"); } });
// --- s1: Plan – quer durch ---
S(T.s1, T.s2, (t) => { weltall(t); quer(t, GX, GY, GR, { tunnel: ramp(t, T.quer1, T.seite), d: 0, top: "Deutschland" }); if (t > T.seite) emoji("🇳🇿", 900, 1000, 110, pop(t, T.seite)); kmBox("Plan: einmal durch!"); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Könnte man einmal quer durch die Erde buddeln?", (t) => { weltall(t); quer(t, GX, GY + 40, GR, { tunnel: 1, d: 0.5 + 0.45 * Math.sin(t * 1.5) }); emoji("🔥", 200, 1000, 110); }));
// --- s3: 12.700 km ---
S(T.s3, T.s4, (t) => { weltall(t); quer(t, GX, GY, GR, { tunnel: 1, d: 0 }); if (t > T.strecke) { const k = ramp(t, T.strecke, T.km12700); line([[960, GY - GR], [960, GY - GR + 2 * GR * k]], { lw: 8, stroke: "#ffe14a" }); line([[930, GY - GR], [990, GY - GR]], { lw: 8, stroke: "#ffe14a" }); if (k >= 1) line([[930, GY + GR], [990, GY + GR]], { lw: 8, stroke: "#ffe14a" }); } if (t > T.km12700) kmBox("≈ 12.700 km"); });
// --- s4: tiefstes Loch 12 km (Zoom auf die Oberfläche) ---
S(T.s4, T.s5, (t) => { weltall(t); const z = ramp(t, T.s4, T.tiefste); const r = lerp(GR, 9000, z * z), cy = lerp(GY, 520 + r, z * z); quer(t, GX, cy, r, {}); const h = 12 / 12742 * 2 * r; if (t > T.zwoelf) { rect(GX - 4, cy - r, 8, Math.max(3, h), "#e8303a", { lw: 0 }); emoji("👇", GX, cy - r - 110, 110, pop(t, T.zwoelf)); LBL("12 km", GX, cy - r - 230, 100, "#e8303a"); } kmBox("12 von 12.700 km"); });
// --- s5: Russland, 20 Jahre, ein Tausendstel ---
S(T.s5, T.s6, (t) => { softBg(t, "#cfe8f8", "#f2e8d8"); screen(); rect(0, 1150, W, 800, "#e8eef2", { lw: 0 }); shape([[460, 1150], [540, 520], [620, 1150]], "rgba(0,0,0,0)", { lw: 9, stroke: "#c0453a" }); for (let k = 0; k < 6; k++) line([[470 + k * 12, 1100 - k * 100], [610 - k * 12, 1050 - k * 100]], { lw: 6, stroke: "#c0453a" }); rect(380, 1050, 320, 100, "#5a6a7a", { lw: 6 }); if (t > T.russland) { emoji("🇷🇺", 220, 520, 120, pop(t, T.russland)); emoji("❄️", 860, 420, 90); } if (t > T.zwanzig) LBL("20 Jahre", 540, 380, 110, "#ffe14a"); if (t > T.tausendstel) kmBox("< 1/1000 der Strecke", 540, 1660, "#e8303a"); });
// --- s6: Teaser Erdkern ---
S(T.s6, T.s7, (t) => { weltall(t); quer(t, GX, GY, GR * (1 + 0.15 * ramp(t, T.s6, T.s7)), { hl: 3 }); if (t > T.wahnsinn) emoji("🤯", 860, 340, 130, pop(t, T.wahnsinn)); kmBox("Erdkern: ???"); });
// --- s7: Erdkruste (Nah, mit Mini-Globus) ---
S(T.s7, T.s8, (t) => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8a6a4a"); g.addColorStop(1, "#5a3a22"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 18; k++) ell(hash(k, 1, 6) * W, hash(k, 2, 6) * H, 30 + hash(k, 3, 6) * 40, 20 + hash(k, 4, 6) * 20, "#7a5a3a", { lw: 4, stroke: "#4a2a18" }); rrect(260, 500, 560, 1200, 280, "#2a1a10", { lw: 8, stroke: "#4a2a18" }); view(0, -560, 1); graber(t, 0); inset(t, lerp(0, 0.006, ramp(t, T.s7, T.s8)), 0); if (t > T.kruste) kmBox("Kruste: 5–70 km"); });
// --- s8: Erdmantel (Globus) ---
S(T.s8, T.s9, (t) => { weltall(t); quer(t, GX, GY, GR, { hl: 1, d: lerp(0.006, 0.23, ramp(t, T.s8, T.s9)) }); if (t > T.mantel) { kmBox("Mantel: ≈ 2.900 km"); emoji("🔥", 200, 400, 110, pop(t, T.mantel)); } });
// --- s9: äußerer Kern, flüssiges Metall (Nah) ---
S(T.s9, T.s10, (t) => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ff8a1a"); g.addColorStop(1, "#ffd04a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 14; k++) { const u = (t * 0.4 + hash(k, 1, 7)) % 1; ell(hash(k, 2, 7) * W, H - u * H, 20 + hash(k, 3, 7) * 30, 20 + hash(k, 3, 7) * 30, "#ffe9a0", { lw: 4, stroke: "#e0602a" }); } view(0, -560, 1); graber(t, 0, { sweat: 1, smile: -0.6 }); inset(t, lerp(0.23, 0.4, ramp(t, T.s9, T.s10)), 2); if (t > T.metall) kmBox("flüssiges Metall"); });
// --- s10: innerer Kern, so heiß wie die Sonne ---
S(T.s10, T.s11, (t) => { weltall(t); quer(t, GX, GY, GR, { hl: 3, d: lerp(0.4, 0.5, ramp(t, T.s10, T.innen)) }); if (t > T.innen) kmBox("> 6.000 km tief"); if (t > T.sonne) { sonne(880, 330, 90, t, pop(t, T.sonne)); LBL("≈ 5.500 °C", 300, 330, 90, "#ffe14a"); } });
// --- s11: Druck ---
S(T.s11, T.s12, (t) => { screen(); ctx.fillStyle = "#ffcf6a"; ctx.fillRect(0, 0, W, H); rect(0, 0, 230, H, "#e0602a", { lw: 8 }); rect(850, 0, 230, H, "#e0602a", { lw: 8 }); view(0, -560, 1); PICp(t, 0, { look: [0, -0.3], smile: -0.8, pose: (c) => { c.browUp = 1; c.sweat = 1; c.armL = { a: -1.6, b: 0, h: "open" }; c.armR = { a: 1.6, b: 0, h: "open" }; } }); screen(); if (t > T.druck) { emoji("➡️", 150, 900, 110); emoji("⬅️", 930, 900, 110); } if (t > T.millionen) kmBox("3.000.000 × Druck", 540, 1660, "#e8303a"); });
// --- s12: Tunnel zerquetscht ---
S(T.s12, T.s13, (t) => { screen(); ctx.fillStyle = "#ffcf6a"; ctx.fillRect(0, 0, W, H); const k = ramp(t, T.zerquetscht - 0.2, T.zerquetscht + 0.3); rect(0, 0, 230 + 300 * k, H, "#e0602a", { lw: 8 }); rect(850 - 300 * k, 0, 230 + 300 * k, H, "#e0602a", { lw: 8 }); if (t > T.zerquetscht) { pow(540, 860, 1.4, pop(t, T.zerquetscht), "KNIRSCH!"); emoji("💥", 540, 500, 140, pop(t, T.zerquetscht + 0.1)); } });
// --- s13: Sprung ins Loch ---
S(T.s13, T.s14, (t) => { garten(t); screen(); ell(540, 1640, 300, 90, "#1a0e08", { lw: 7 }); const j = t > T.springst ? ramp(t, T.springst, T.springst + 0.8) : 0; view(0, -560, 0.9); PICp(t, 0, { y: -300 * Math.sin(j * Math.PI * 0.6) + 500 * j * j, smile: 1, teeth: 1, look: [0, 0.3], pose: (c) => { c.armL = { a: -2.8, b: 0, h: "open" }; c.armR = { a: 2.8, b: 0, h: "open" }; } }); screen(); rect(0, 1660, W, 300, "#6aa84a", { lw: 0 }); if (t > T.springst) LBL("JUHUU!", 540, 400, 110, "#ffe14a"); });
// --- s14: immer schneller ---
S(T.s14, T.s15, (t) => { weltall(t); const k = ramp(t, T.s14, T.s15); quer(t, GX, GY, GR, { tunnel: 1, d: 0.5 * k * k }); kmBox(fmtKm(28000 * Math.sin(Math.PI / 2 * Math.min(1, k * 1.2))) .replace(" km", " km/h")); if (t > T.schneller) emoji("💨", 880, 400, 110, pop(t, T.schneller)); });
// --- s15: langsamer, 42 Minuten ---
S(T.s15, T.s16, (t) => { weltall(t); const k = ramp(t, T.s15, T.minuten); quer(t, GX, GY, GR, { tunnel: 1, d: 0.5 + 0.5 * Math.sin(k * Math.PI / 2)}); kmBox(t > T.minuten ? "⏱️ 42 Minuten" : fmtKm(28000 * Math.cos(k * Math.PI / 2)).replace(" km", " km/h")); });
// --- s16: mit Luft: hin und her ---
S(T.s16, T.s17, (t) => { weltall(t); const u = Math.max(0, t - T.luft); quer(t, GX, GY, GR, { tunnel: 1, d: 0.5 + 0.45 * Math.exp(-u * 0.5) * Math.cos(u * 3) }); if (t > T.luft) emoji("💨", 200, 400, 110, pop(t, T.luft)); if (t > T.schaukeln) kmBox("hin und her …"); });
// --- s17: Pazifik statt Neuseeland ---
S(T.s17, T.s18, (t) => { weltall(t); quer(t, GX, GY, GR, { tunnel: 1, d: 1, top: t > T.deutschland ? "Deutschland 🇩🇪" : "" }); if (t > T.pazifik) { kmBox("Ankunft: Pazifik 🌊", 540, 1660, "#5ab8f0"); emoji("🇳🇿", 900, 980, 100); emoji("❌", 900, 980, 140, pop(t, T.pazifik + 0.3)); } });
// --- s18: Piç gibt auf, Wasserleitung ---
S(T.s18, T.s19, (t) => { garten(t); screen(); ell(560, 1600, 240, 76, "#3a2414", { lw: 7 }); view(0, -560, 1); PICp(t, 0, { y: 230, look: [0, -0.2], smile: -0.8, pose: (c) => { c.sweat = 1; c.blush = 0.5; c.armR = { a: 2.6, b: 0.4, h: "open" }; } }); screen(); rect(0, 1630, W, 300, "#6aa84a", { lw: 0 }); if (t > T.meter) LBL("1 Meter", 300, 400, 96, "#ffe14a"); if (t > T.aufgegeben) LBL("3 Std.", 800, 400, 96, "#ffffff"); if (t > T.wasserleitung) fontaene(t, 760, 1580, pop(t, T.wasserleitung)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { garten(t); screen(); loch(780, 1560, 160); view(0, -560, 1); graber(t, -140); inset(t, 0.0001, 0); });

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
