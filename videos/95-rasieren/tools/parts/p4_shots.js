// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: kleiner Bruder rasiert drei Barthaare ---
S(0, T.s1, (t) => { bad(t); view(0, -560, 1.0); const k = Math.sin(t * 6); person(t, -120, PIC, { s: 0.85, turn: 0.4, look: [0.7, 0], smile: 0.3, seed: 3, pose: (c) => { c.armR = { a: 2.6 + 0.15 * k, b: 1.2, h: "fist" }; } }); bart3(-104, -392, 0.85); rasierer(-40 + 10 * k, -400, 0.7, -0.9); screen(); if (t > T.drei) for (let i = 0; i < 3; i++) emoji("☝️", 280 + i * 70, 520, 70, pop(t, T.drei + i * 0.15)); });
// --- s1: glaubt, sie wachsen dicker und dunkler ---
S(T.s1, T.s2, (t) => { bad(t); view(0, -560, 1.0); person(t, -120, PIC, { s: 0.85, turn: 0.2, look: [0.3, -0.5], smile: 1, teeth: 1, seed: 3, pose: (c) => { c.armR = { a: 1.2, b: 1.8, h: "fist" }; } }); screen();
  ebub(620, 560, 360, 300, pop(t, T.dicker - 0.3), 60, 200, () => { ell(0, 0, 90, 100, "#ffd0b0", { lw: 5 }); const d = t > T.dunkler ? "#1a0a06" : "#6a4a30"; ctx.save(); ctx.beginPath(); ctx.ellipse(0, 40, 100, 90, 0, 0, Math.PI); ctx.fillStyle = d; ctx.fill(); ctx.restore(); ell(-30, -10, 10, 10, "#1a0f10", { lw: 0 }); ell(30, -10, 10, 10, "#1a0f10", { lw: 0 }); if (t > T.dicker) emoji("💪", 110, -80, 70, pop(t, T.dicker)); }); });
// --- s2: Mythos? ---
S(T.s2, T.s3, fq("Wachsen Haare nach dem Rasieren dicker nach?", (t) => { bad(t); view(0, -560, 1.0); person(t, -230, ICH, { turn: 0.4, look: [0.6, 0], smile: 0.2, seed: 4, pose: (c) => { c.armR = { a: 1.2, b: 1.0, h: "open" }; } }); person(t, 220, PIC, { s: 0.85, turn: -0.3, look: [-0.5, 0], smile: 0.8, seed: 3 }); screen(); rasierer(800, 1060, 1.0, 0.4); emoji("❓", 540, 520, 150, pop(t, T.mythos)); }));
// --- s3: Nein, wissenschaftlich getestet ---
S(T.s3, T.s4, (t) => { tafel(t, bad, () => { rasierer(380, 820, 2.2, -0.3); emoji("🔬", 720, 860, 240, pop(t, T.getestet)); emoji("❌", 380, 860, 220, pop(t, T.nein)); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.4, seed: 3 }); person(t, 380, PIC, { s: 0.75, turn: -0.5, look: [-0.4, -0.5], smile: -0.4, seed: 4 }); }); });
// --- s4: vor fast 100 Jahren, gemessen ---
S(T.s4, T.s5, (t) => { laborAlt(t); view(0, -560, 1.0); person(t, -260, { ...CAST["lehrer"], top: "#f4f0e8", topStyle: "coat" }, { turn: 0.4, look: [0.6, -0.1], smile: 0.2, seed: 3, pose: (c) => { c.armR = { a: 1.5, b: 0.3, h: "open" }; } }); person(t, 220, { ...CAST["bernd"], top: "#8a8a7a" }, { turn: -0.3, look: [-0.5, 0], smile: 0, seed: 4 }); screen();
  if (t > T.gemessen) { ell(650, 1000, 80, 80, "#e8f4ff", { lw: 8 }); line([[600, 1000], [700, 1000]], { lw: 6, stroke: "#3a2418" }); line([[600, 975], [600, 1025]], { lw: 3, stroke: "#a8202a" }); line([[700, 975], [700, 1025]], { lw: 3, stroke: "#a8202a" }); } sepia(); });
// --- s5: genau gleich dick, gleich schnell ---
S(T.s5, T.s6, (t) => { tafel(t, laborAlt, () => { const g = ramp(t, T.s5, T.gleich); haarQ(360, 1300, 300 + g * 300, { w: 50 }); haarQ(720, 1300, 300 + g * 300, { w: 50 }); text("=", 540, 1050, 200, { font: "Lilita One", fill: "#2a2228" }); if (t > T.gleich) emoji("✅", 540, 700, 140, pop(t, T.gleich)); }, null); sepia(); });
// --- s6: Teaser – warum fühlt es sich dicker an ---
S(T.s6, T.s7, (t) => { bad(t); view(0, -560, 1.0); person(t, -120, PIC, { s: 0.85, turn: 0.1, look: [0.2, 0.3], smile: -0.2, seed: 3, pose: (c) => { c.armR = { a: 0.6, b: 2.4, h: "open" }; c.browUp = 1; } }); screen(); emoji("🤔", 540, 520, 130, pop(t, T.dicker6)); });
// --- s7: Wurzel tief in der Haut ---
S(T.s7, T.s8, (t) => { tafel(t, bad, () => { hautQ(t); haarQ(540, 1300, 900, { w: 56 }); if (t > T.wurzel) { ell(540, 1300, 110, 110, "rgba(0,0,0,0)", { lw: 10, stroke: "#ffe14a" }); } }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.3, seed: 3 }); }); });
// --- s8: Klinge schneidet oben ab, Wurzel bleibt ---
S(T.s8, T.s9, (t) => { tafel(t, bad, () => { hautQ(t); const c = t > T.klinge + 0.4; haarQ(540, 1300, 900, { w: 56, cut: c ? 0.34 : 1 }); const rx = lerp(1000, 80, ramp(t, T.klinge, T.klinge + 0.8)); rasierer(rx, 960, 2.0, -Math.PI / 2); if (c) { const f = ramp(t, T.klinge + 0.4, T.klinge + 1.6); ctx.save(); ctx.translate(-f * 300, -f * 200); ctx.rotate(-f * 0.5); ctx.globalAlpha = 1 - f * 0.7; ctx.beginPath(); ctx.rect(0, 0, W, 994); ctx.clip(); haarQ(540, 1300, 900, { w: 56 }); ctx.restore(); } if (t > T.bleibt) emoji("✅", 760, 1300, 110, pop(t, T.bleibt)); }, (t) => { view(0, -560, 1.0); person(t, 380, PIC, { s: 0.75, turn: -0.5, look: [-0.4, -0.5], smile: 0, seed: 4 }); }); });
// --- s9: der Trick liegt in der Form ---
S(T.s9, T.s10, (t) => { tafel(t, bad, () => { haarQ(540, 1350, 950, { w: 70 }); ell(540, 900, 300, 500, "rgba(0,0,0,0)", { lw: 8, stroke: "#3a8ae8" }); emoji("🔍", 800, 700, 160, pop(t, T.form)); }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.5, seed: 3 }); person(t, 380, PIC, { s: 0.75, turn: -0.5, look: [-0.4, -0.5], smile: 0, seed: 4 }); }); });
// --- s10: unten dick, oben spitz wie eine Nadel ---
S(T.s10, T.s11, (t) => { tafel(t, bad, () => { haarQ(400, 1350, 950, { w: 90 }); if (t > T.nadel) { ctx.save(); ctx.translate(760, 900); ctx.rotate(0.05); shape([[-30, 420], [30, 420], [4, -460], [-4, -460]], "#c8d0d8", { lw: 5 }); ell(0, 360, 10, 30, "#ffffff", { lw: 3 }); ctx.restore(); } }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.5, seed: 3 }); }); });
// --- s11: mitten im dicken Teil abgeschnitten ---
S(T.s11, T.s12, (t) => { tafel(t, bad, () => { const c = t > T.mitten + 0.3; haarQ(540, 1350, 950, { w: 90, cut: c ? 0.3 : 1 }); line([[300, 1065], [780, 1065]], { lw: 8, stroke: "#e8303a" }); rasierer(lerp(1000, 120, ramp(t, T.mitten - 0.2, T.mitten + 0.6)), 1050, 2.0, -Math.PI / 2); }, (t) => { view(0, -560, 1.0); person(t, 380, PIC, { s: 0.75, turn: -0.5, look: [-0.4, -0.5], smile: -0.3, seed: 4 }); }); });
// --- s12: stumpfe Kante wächst nach, fühlt sich kratzig an ---
S(T.s12, T.s13, (t) => { tafel(t, bad, () => { hautQ(t, { root: false }); for (let k = 0; k < 4; k++) { const g = ramp(t, T.stumpf - 0.5, T.stumpf + 1); rect(250 + k * 180 - 24, 1000 - 60 - g * 120, 48, 60 + g * 120, "#3a2418", { lw: 4 }); } if (t > T.kratzig) { emoji("🖐️", 540, 720, 180, pop(t, T.kratzig)); emoji("⚡", 700, 830, 100, pop(t, T.kratzig + 0.2)); } }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.3, seed: 3 }); }); });
// --- s13: warum dunkler? ---
S(T.s13, T.s14, (t) => { bad(t); view(-60, -300, 2.4); person(t, -120, PIC, { s: 0.85, turn: 0.4, look: [0.7, 0], smile: -0.2, seed: 3, pose: (c) => { c.browUp = 1; } }); bart3(-104, -392, 0.85); screen(); emoji("❓", 860, 560, 140, pop(t, T.dunkler13)); });
// --- s14: Sonne und Wasser bleichen die Spitzen ---
S(T.s14, T.s15, (t) => { tafel(t, bad, () => { const b = ramp(t, T.sonne, T.spitzen + 0.5); haarQ(540, 1350, 950, { w: 70, bleach: b }); if (t > T.sonne) { emoji("☀️", 260, 620, 160, pop(t, T.sonne)); emoji("💧", 820, 640, 120, pop(t, T.sonne + 0.4)); } }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.3, seed: 3 }); }); });
// --- s15: frisches Haar war nie in der Sonne ---
S(T.s15, T.s16, (t) => { tafel(t, bad, () => { haarQ(340, 1350, 950, { w: 70, bleach: 1 }); haarQ(740, 1350, 320, { w: 70, cut: 1, col: "#1a0a06" }); if (t > T.nie) { emoji("☀️", 740, 820, 120, pop(t, T.nie)); emoji("🚫", 740, 820, 170, pop(t, T.nie + 0.2)); } }, (t) => { view(0, -560, 1.0); person(t, 380, PIC, { s: 0.75, turn: -0.5, look: [-0.4, -0.5], smile: 0, seed: 4 }); }); });
// --- s16: kurze Stoppeln stehen gerade ab ---
S(T.s16, T.s17, (t) => { tafel(t, bad, () => { rect(140, 1000, 380, 300, "#ffc8a8", { lw: 5 }); rect(560, 1000, 380, 300, "#ffc8a8", { lw: 5 }); for (let k = 0; k < 6; k++) line([[170 + k * 55, 1000], [260 + k * 55, 960]], { lw: 6, stroke: "#8a6a48" }); for (let k = 0; k < 9; k++) rect(590 + k * 38, 940, 12, 60, "#1a0a06", { lw: 0 }); if (t > T.gerade) { emoji("👁️", 750, 760, 130, pop(t, T.gerade)); } }, (t) => { view(0, -560, 1.0); person(t, -380, ICH, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0.3, seed: 3 }); }); });
// --- s17: Rasieren ändert nichts ---
S(T.s17, T.s18, (t) => { bad(t); view(0, -560, 1.0); person(t, -230, ICH, { turn: 0.4, look: [0.6, 0], smile: 0.5, seed: 4, pose: (c) => { c.armL = { a: -1.0, b: -1.2, h: "open" }; c.armR = { a: 1.0, b: 1.2, h: "open" }; } }); person(t, 220, PIC, { s: 0.85, turn: -0.3, look: [-0.5, 0], smile: -0.5, seed: 3 }); screen(); rasierer(800, 1060, 1.0, 0.4); if (t > T.gar) emoji("🟰", 540, 520, 130, pop(t, T.gar)); });
// --- s18: drei Barthaare bleiben drei ---
S(T.s18, T.s19, (t) => { bad(t); view(-80, -300, 2.2); person(t, -120, PIC, { s: 0.85, turn: 0.2, look: [0.3, 0.2], smile: -0.9, seed: 3, pose: (c) => { c.browUp = 1; c.blue = 0.3; } }); bart3(-112, -392, 0.85); screen(); if (t > T.drei18) for (let i = 0; i < 3; i++) emoji("☝️", 760 + i * 80, 480, 80, pop(t, T.drei18 + i * 0.15)); emoji("😢", 300, 480, 110, pop(t, T.drei18 + 0.8)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { bad(t); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
