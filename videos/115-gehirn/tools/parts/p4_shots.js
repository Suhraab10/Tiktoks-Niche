// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: 10 % ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const ER = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const brainBg = (t) => softBg(t, "#2a1a4a", "#5a2a6a");
S(0, T.s1, (t) => { brainBg(t); screen(); gehirn(t, 540, 760, 1.2, { lit: 0.12 }); if (t > T.zehn0) { LBL("10 %", 540, 380, 160, "#ffe14a"); prozentBar(0.1); } });
// --- s1: 90 % freischalten = Genie? ---
S(T.s1, T.s2, (t) => { brainBg(t); const v = lerp(0.1, 1, ramp(t, T.freischalten - 0.3, T.genie)); screen(); gehirn(t, 540, 700, 1.05, { lit: v, glow: v }); prozentBar(v, 1640, v > 0.95 ? "#7aff5a" : "#ffe14a"); if (t > T.genie) { emoji("🤓", 860, 360, 130, pop(t, T.genie)); LBL("Genie?", 260, 360, 100, "#ffffff"); } });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Nutzen wir wirklich nur 10\u00a0% unseres Gehirns?", (t) => { brainBg(t); screen(); gehirn(t, 540, 860, 1.1, { lit: 0.12 }); emoji("🤔", 860, 1200, 120); }));
// --- s3: Nein ---
S(T.s3, T.s4, (t) => { brainBg(t); screen(); gehirn(t, 540, 760, 1.1, { lit: 0.12 }); if (t > T.nein) stamp("FALSCH", 540, 760, pop(t, T.nein)); });
// --- s4: Scanner ---
S(T.s4, T.s5, (t) => { softBg(t, "#d8e8f0", "#a8c0d0"); screen(); mrt(t, 540, 820); gehirn(t, 540, 800, 0.62, { lit: ramp(t, T.scanner, T.bereiche), random: 1 }); if (t > T.scanner) LBL("Gehirn-Scan", 540, 300, 90, "#2a4a8a"); if (t > T.bereiche) zahl("fast alles aktiv ✅"); });
// --- s5: Schlaf ---
S(T.s5, T.s6, (t) => { nightBg2(t, "#0a0e24", "#1a2050"); moonD(820, 300, 80); screen(); gehirn(t, 540, 800, 1, { lit: 0.6, random: 1 }); if (t > T.schlaefst) emoji("😴", 220, 400, 130, pop(t, T.schlaefst)); if (t > T.hochtouren) LBL("Hochtouren!", 540, 1220, 100, "#ffe14a"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { brainBg(t); screen(); gehirn(t, 540, 800, 1.1 + 0.05 * Math.sin(t * 8), { lit: 0.5, random: 1 }); emoji("⚡", 200, 500, 120, pop(t, T.s6 + 0.2)); emoji("🤯", 880, 500, 120, pop(t, T.verrueckt)); });
// --- s7: 2 % Gewicht, 20 % Energie ---
S(T.s7, T.s8, (t) => { softBg(t, "#fff2d8", "#ffd8a8"); screen(); gehirn(t, 540, 460, 0.6, { lit: 0.5 }); if (t > T.zwei) { emoji("⚖️", 280, 900, 140, pop(t, T.zwei)); LBL("2 %", 280, 1100, 120, "#3a8ae8"); LBL("Gewicht", 280, 1210, 60, "#3a8ae8"); } if (t > T.zwanzig) { emoji("🔋", 800, 900, 140, pop(t, T.zwanzig)); LBL("20 %", 800, 1100, 120, "#e8303a"); LBL("Energie", 800, 1210, 60, "#e8303a"); } });
// --- s8: teures Organ ---
S(T.s8, T.s9, (t) => { softBg(t, "#fff2d8", "#ffd8a8"); screen(); gehirn(t, 540, 760, 0.9, { lit: 0.6 }); for (let k = 0; k < 6; k++) { const u = (t * 0.6 + k / 6) % 1; emoji("💶", lerp(100 + k * 160, 540, u), lerp(1500, 820, u), 90); } if (t > T.teures) LBL("teuer!", 540, 300, 110, "#e8303a"); if (t > T.nutzlos) stamp("NICHT NUTZLOS", 540, 1300, pop(t, T.nutzlos), "#2a9a4a"); });
// --- s9: kleiner Schaden ---
S(T.s9, T.s10, (t) => { brainBg(t); screen(); gehirn(t, 540, 760, 1.1, { lit: 0.7, crack: t > T.schaden }); if (t > T.schaden) emoji("⚠️", 820, 420, 120, pop(t, T.schaden)); if (t > T.unbenutzten) zahl("kein Teil ist unbenutzt"); });
// --- s10: alle gleichzeitig ---
S(T.s10, T.s11, (t) => { brainBg(t); screen(); const k = t > T.gleichzeitig; gehirn(t, 540, 780, 1.1, { lit: k ? 1 : 0.4, random: !k, glow: k ? 1 : 0 }); if (k) LBL("100 % gleichzeitig?", 540, 340, 84, "#ffe14a"); });
// --- s11: Anfall ---
S(T.s11, T.s12, (t) => { brainBg(t); screen(); gehirn(t, 540 + Math.sin(t * 40) * 8, 780, 1.1, { flash: 1, rot: 1 }); if (t > T.anfall) { stamp("ANFALL", 540, 1280, pop(t, T.anfall)); emoji("⚡", 220, 400, 120); emoji("⚡", 860, 400, 120); } });
// --- s12: Stadt bei Nacht ---
S(T.s12, T.s13, (t) => { nachtStadt(t); screen(); if (t > T.stadt) LBL("wie eine Stadt bei Nacht", 540, 300, 70, "#ffe14a"); gehirn(t, 860, 520, 0.35, { lit: 0.5, random: 1 }); });
// --- s13: woher? ---
S(T.s13, T.s14, (t) => { brainBg(t); screen(); emoji("❓", 540, 760, 260, pop(t, T.s13 + 0.1)); LBL("Woher kommt das?", 540, 380, 90, "#ffe14a"); });
// --- s14: Zitate + Film ---
S(T.s14, T.s15, (t) => { softBg(t, "#1a1a24", "#2a2a3a"); screen(); if (t > T.zitaten) { rrect(130, 360, 380, 460, 16, "#f2e2b8", { lw: 6, stroke: "#8a6a3a" }); text("„…nur ein", 320, 520, 50, { font: "Lilita One", fill: "#5a3a1a" }); text("kleiner Teil…“", 320, 590, 50, { font: "Lilita One", fill: "#5a3a1a" }); emoji("❌", 430, 760, 90, pop(t, T.falsch14)); } if (t > T.filmen) { rrect(560, 360, 400, 560, 16, "#1a1a2a", { lw: 7, stroke: "#ffe14a" }); text("LUCY", 760, 520, 90, { font: "Lilita One", fill: "#ffffff" }); text("100 %", 760, 680, 100, { font: "Lilita One", fill: "#ffe14a" }); emoji("🍿", 760, 840, 80); } });
// --- s15: Werbung ---
S(T.s15, T.s16, (t) => { softBg(t, "#ffd8e8", "#ffa8c8"); screen(); werbung(t); if (t > T.freischalten15) stamp("ABZOCKE", 540, 1380, pop(t, T.freischalten15)); });
// --- s16: was hilft ---
S(T.s16, T.s17, (t) => { softBg(t, "#d8f8e8", "#a8e8c8"); screen(); [["😴", "Schlaf", T.schlaf16], ["🏃", "Bewegung", T.bewegung], ["📚", "Lernen", T.lernen]].forEach(([e, l, tt], k) => { if (t > tt) { const a = pop(t, tt); rrect(70 + k * 320, 620, 300, 380, 30, "#ffffff", { lw: 7 }); emoji(e, 220 + k * 320, 760, 130 * a); text(l, 220 + k * 320, 930, 54, { font: "Lilita One", fill: "#2a2a2a" }); } }); LBL("Was wirklich hilft", 540, 400, 90, "#2a9a4a"); });
// --- s17: Kumpel, der Piç ---
S(T.s17, T.s18, (t) => { klasse0(t); view(0, -560, 1); P(t, 200, KUMPEL, { seed: 7, turn: -0.2, look: [0.4, -0.5], smile: 0.6, teeth: 1, pose: (c) => { c.armR = { a: 2.6, b: 1.6, h: "thumb" }; c.eyeS = 0.85; } }); ER(t, -220, { turn: 0.3, look: [0.6, 0], smile: -0.4, pose: (c) => { if (t > T.glaub) { c.armL = { a: -2.7, b: -2.0, h: "open" }; } } }); screen(); gehirn(t, 760, 420, 0.3, { lit: 0.1 }); if (t > T.zehn17) LBL("10 %", 760, 560, 80, "#ffe14a"); if (t > T.glaub) emoji("🤦", 260, 520, 120, pop(t, T.glaub)); });
// --- s18: Outro ---
S(T.s18, T.ende + 1, (t) => { brainBg(t); screen(); gehirn(t, 540, 760, 1.1, { lit: 0.8, random: 1, glow: 0.6 }); });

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
