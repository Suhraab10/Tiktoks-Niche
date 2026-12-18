// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç will Mond gegen Sonne tauschen ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
S(0, T.s1, (t) => { nachtPark(t); view(0, -560, 1); PICp(t, -120, { turn: 0.4, look: [0.6, -0.8], smile: t > T.tausch ? 0.9 : -0.3, teeth: t > T.tausch ? 1 : 0, pose: (c) => { c.armR = { a: 2.6, b: 0.2, h: "point" }; c.open = 0.4 + 0.4 * Math.sin(t * 9); } }); screen();
  if (t > T.dunkel) emoji("😒", 760, 560, 90, pop(t, T.dunkel)); ebub(330, 520, 380, 220, pop(t, T.tausch - 0.2), 80, 230, () => { emoji("🌙", -100, 0, 100); emoji("🔄", 0, 0, 70); emoji("☀️", 100, 0, 100, pop(t, T.sonne0)); }); });
// --- s1: roter Knopf, alles weiß ---
S(T.s1, T.s2, (t) => { nachtPark(t); view(0, -560, 1); const p = ramp(t, T.drueckt, T.drueckt + 0.15); PICp(t, -200, { turn: 0.5, look: [0.6, 0.4], smile: 0.9, teeth: 1, pose: (c) => { c.armR = { a: lerp(1.2, 0.5, p), b: 0.4, h: "open" }; } }); screen(); knopf(560, 1180, 1.3, p);
  if (t > T.drueckt) emoji("💥", 560, 960, 110, pop(t, T.drueckt)); const w = ramp(t, T.weiss - 0.3, T.weiss + 0.2); if (w > 0) { ctx.save(); ctx.globalAlpha = w; const g = ctx.createRadialGradient(800, 380, 50, 800, 380, 1600 * w + 100); g.addColorStop(0, "#ffffff"); g.addColorStop(0.7, "#fff8d0"); g.addColorStop(1, "rgba(255,248,208,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); } });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Was passiert, wenn Mond und Sonne die Plätze tauschen?", (t) => { weltall(t); const f = (1 - Math.cos(ramp(t, T.s2 + 0.8, T.s3 - 0.3) * Math.PI)) / 2, a = f * Math.PI; erde(540, 1000, 120, t * 0.15, { face: "angst" }); const mx = 540 - Math.cos(a) * 340, my = 1000 + Math.sin(a) * 260, sx = 540 + Math.cos(a) * 340, sy = 1000 - Math.sin(a) * 260; sonne(sx, sy, 110, t); mond(mx, my, 45); }));
// --- s3: 400x größer ---
S(T.s3, T.s4, (t) => tafS(t, () => { sonne(380, 900, 330 * pop(t, T.s3 + 0.1), t); mond(960, 900, 40, pop(t, T.s3 + 0.4)); LBL("SONNE", 380, 1320, 80, "#ffc83a"); LBL("MOND", 960, 1000, 60); if (t > T.v400a) LBL("400 × größer", 540, 480, 110, "#ffe14a"); }));
// --- s4: 400x weiter, gleich groß ---
S(T.s4, T.s5, (t) => { weltall(t); erde(110, 860, 80, t * 0.2); mond(330, 860, 34); line([[190, 950], [300, 950]], { lw: 10, stroke: "#8ad8ff" }); const d = ramp(t, T.s4 + 0.2, T.weiter); line([[110, 1000], [lerp(110, 960, d), 1000]], { lw: 10, stroke: "#ffc83a" }); sonne(1040, 860, 170, t, ramp(t, T.weiter - 0.3, T.weiter)); if (t > T.weiter) LBL("400 × weiter", 540, 720, 100, "#ffc83a");
  if (t > T.gleich) { ctx.save(); ctx.globalAlpha = pop(t, T.gleich); rrect(140, 260, 800, 360, 40, "#1a2450", { lw: 8, stroke: "#ffffff" }); ell(360, 440, 120, 120, "#ffc83a", { lw: 8 }); mond(720, 440, 120); LBL("=", 540, 440, 140); ctx.restore(); } });
// --- s5: Entfernungen ---
S(T.s5, T.s6, (t) => { weltall(t); erde(120, 800, 90, t * 0.2); mond(380, 800, 34, pop(t, T.s5 + 0.2)); line([[210, 900], [360, 900]], { lw: 8, stroke: "#8ad8ff" }); if (t > T.s5 + 0.5) LBL("384.000 km", 300, 980, 64, "#8ad8ff"); const f = ramp(t, T.sonne5 - 0.3, T.sonne5 + 0.8); line([[120, 1400], [lerp(120, 1000, f), 1400]], { lw: 10, stroke: "#ffc83a" }); sonne(1080, 1400, 260, t, f); if (t > T.sonne5) LBL("150.000.000 km", 520, 1520, 80, "#ffc83a"); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { weltall(t); const n = ramp(t, T.s6, T.s7); sonne(1160 - n * 160, 520, 420, t); erde(380, 1100, 220, t * 0.2, { face: "angst", hot: 0.25 * n, shade: 0 }); if (t > T.wahnsinn) emoji("😱", 760, 1460, 140, pop(t, T.wahnsinn)); });
// --- s7: Sonne da, wo der Mond war ---
S(T.s7, T.s8, (t) => { weltall(t); erde(300, 960, 110, t * 0.2); const s = ramp(t, T.sonne7 - 0.2, T.sonne7 + 0.4); mond(800, 960, 36, 1 - s); if (s > 0) { ctx.save(); ctx.setLineDash([16, 14]); ell(800, 960, 40, 40, "rgba(0,0,0,0)", { lw: 5, stroke: "#ffffff" }); ctx.restore(); sonne(800, 960, 50 + 90 * s, t, s); } if (t > T.mond7) { LBL("hier war der Mond", 760, 700, 64); emoji("👇", 800, 790, 70, pop(t, T.mond7)); } });
// --- s8: Radius 700.000 km ---
S(T.s8, T.s9, (t) => { weltall(t); sonne(540, 900, 380, t); const f = ramp(t, T.radius - 0.2, T.radius + 0.5); line([[540, 900], [540 + 380 * f, 900]], { lw: 12, stroke: "#1a0f10" }); line([[540, 900], [540 + 380 * f, 900]], { lw: 6, stroke: "#ffffff" }); ell(540, 900, 12, 12, "#ffffff", { lw: 4 }); if (t > T.km8) LBL("≈ 700.000 km", 640, 560, 96); });
// --- s9: größer als der Abstand Erde–Mond ---
S(T.s9, T.s10, (t) => tafS(t, () => { const a = ramp(t, T.s9 + 0.1, T.s9 + 0.7), b = ramp(t, T.groesser9 - 0.2, T.groesser9 + 0.5); LBL("Sonnen-Radius", 540, 480, 120, "#ffc83a"); rrect(-80, 580, 1240 * b, 150, 50, "#ffc83a", { lw: 8 }); if (b > 0.5) LBL("700.000 km", 540, 655, 90); LBL("Erde ↔ Mond", 540, 1000, 120, "#8ad8ff"); rrect(-80, 1100, 680 * a, 150, 50, "#8ad8ff", { lw: 8 }); if (a > 0.6) LBL("384.000 km", 260, 1175, 80); if (t > T.abstand) emoji("🤯", 900, 1175, 200, pop(t, T.abstand)); }));
// --- s10: Erde mitten in der Sonne ---
S(T.s10, T.s11, (t) => { weltall(t); const g = ramp(t, T.s10 + 0.2, T.drin); erde(400, 960, 100, t * 0.2, { face: "angst" }); sonne(760, 960, lerp(150, 560, g), t, 1); if (g > 0.95) { ctx.save(); ctx.globalAlpha = 0.6; erde(400, 960, 100, t * 0.2, { hot: 0.8, shade: 0 }); ctx.restore(); ctx.save(); ctx.setLineDash([18, 14]); ell(400, 960, 125, 125, "rgba(0,0,0,0)", { lw: 7, stroke: "#ffffff" }); ctx.restore(); LBL("ERDE", 400, 780, 70); } if (t > T.drin) emoji("😵", 760, 520, 120, pop(t, T.drin)); });
// --- s11: Millionen Grad ---
S(T.s11, T.s12, (t) => { weltall(t); sonne(540, 2000, 900, t); const a = t > T.sechstausend, b = t > T.millionen; thermo(320, 1200, a ? 0.45 : 0.1, a ? "6.000°" : "", "#ffa82a"); thermo(760, 1200, b ? 1 + 0.02 * Math.sin(t * 30) : 0.05, b ? "MILLIONEN °" : "", "#e8303a"); if (b) emoji("🔥", 760 + Math.sin(t * 25) * 6, 520, 110, pop(t, T.millionen)); });
// --- s12: Erde verdampft ---
S(T.s12, T.s13, (t) => { screen(); ctx.fillStyle = "#c8380a"; ctx.fillRect(0, 0, W, H); sonne(540, 2300, 1300, t); const v = ramp(t, T.verdampfen - 0.4, T.verdampfen + 1.2); erde(540, 820, 280 * (1 - 0.6 * v), t * 0.3, { hot: Math.min(1, v * 2), shade: 0, face: v < 0.3 ? "angst" : 0 }); for (let i = 0; i < 24; i++) { const f = (t * 0.6 + hash(i, 51)) % 1; ctx.save(); ctx.globalAlpha = v * (1 - f) * 0.8; ell(540 + (hash(i, 52) - 0.5) * 500 * (0.4 + f), 820 - f * 600, 30 + 40 * f, 30 + 40 * f, "#fff2d0", { lw: 0 }); ctx.restore(); } if (t > T.verdampfen) emoji("💨", 820, 560, 120, pop(t, T.verdampfen)); });
// --- s13: Mond 150 Mio km weit draußen ---
S(T.s13, T.s14, (t) => { weltall(t); const f = ramp(t, T.s13 + 0.2, T.draussen + 0.6); sonne(-200, 960, 600, t); mond(lerp(500, 980, f), lerp(960, 820, f), lerp(60, 8, f)); line([[420, 1100], [lerp(420, 980, f), 1100]], { lw: 8, stroke: "#8ad8ff" }); if (t > T.draussen) LBL("150 Mio km", 720, 1180, 80, "#8ad8ff"); if (t > T.mond13) emoji("🌑", 760, 520, 90, pop(t, T.mond13)); });
// --- s14: winziger Punkt ---
S(T.s14, T.s15, (t) => { nightBg2(t, "#070a22", "#1a2458"); for (let k = 0; k < 8; k++) ell(k * 160 - 30, 1250, 120, 150, "#14402f", { lw: 5 }); rect(0, 1250, W, H - 1250, "#24583a", { lw: 0 }); ell(700, 560, 4, 4, "#ffffff", { lw: 0 }); if (t > T.punkt) { ell(700, 560, 90, 90, "rgba(0,0,0,0)", { lw: 10, stroke: "#ffe14a" }); line([[764, 624], [880, 740]], { lw: 22, stroke: "#ffe14a" }); emoji("🔍", 700, 560, 0); LBL("Mond?", 700, 420, 70, "#ffe14a"); } if (t > T.teleskop) { emoji("🔭", 320, 800, 150); emoji("❌", 320, 800, 180, pop(t, T.teleskop)); } });
// --- s15: ein paar Prozent näher, Ozeane verdampfen ---
S(T.s15, T.s16, (t) => { weltall(t); sonne(-260, 960, 560, t); const n = ramp(t, T.naeher - 0.2, T.naeher + 1); erde(lerp(820, 700, n), 960, 130, t * 0.2, { hot: 0.35 * ramp(t, T.ozeane, T.ozeane + 1) }); if (t > T.naeher) { LBL("ein paar % näher", 560, 560, 80, "#ffc83a"); emoji("⬅️", 880, 760, 80); } if (t > T.ozeane) { for (let i = 0; i < 10; i++) { const f = (t * 0.7 + hash(i, 61)) % 1; ctx.save(); ctx.globalAlpha = (1 - f) * 0.8; ell(640 + hash(i, 62) * 120, 820 - f * 260, 22 + 20 * f, 22 + 20 * f, "#ffffff", { lw: 0 }); ctx.restore(); } emoji("🌊", 720, 1460, 100); emoji("♨️", 860, 1460, 100, pop(t, T.ozeane)); } });
// --- s16: genau richtig ---
S(T.s16, T.s17, (t) => { weltall(t); sonne(-260, 960, 560, t); erde(760, 960, 150, t * 0.2, { face: "gut" }); if (t > T.glueck) emoji("🍀", 760, 700, 90, pop(t, T.glueck)); if (t > T.heiss) { emoji("🥵", 380, 560, 100, pop(t, T.heiss)); emoji("❌", 380, 560, 120, pop(t, T.heiss + 0.2)); } if (t > T.kalt) { emoji("🥶", 960, 560, 100, pop(t, T.kalt)); emoji("❌", 960, 560, 120, pop(t, T.kalt + 0.2)); } });
// --- s17: habitable Zone ---
S(T.s17, T.s18, (t) => tafS(t, () => { const a = ramp(t, T.s17, T.s17 + 0.6); ctx.save(); ctx.beginPath(); ctx.rect(-140, 210, 1360, 1380); ctx.clip(); ctx.globalAlpha = a; const Z = [[1150, "#3a6ad8"], [880, "#2ac85a"], [640, "#e8603a"]]; for (const [r, c] of Z) { ctx.save(); ctx.globalAlpha *= 0.45; ell(-260, 900, r, r, c, { lw: 0 }); ctx.restore(); } ctx.restore(); sonne(-260, 900, 300, t); erde(510 + Math.cos(t * 0.4) * 10, 760, 80, t * 0.2); LBL("zu heiß", 230, 1280, 60, "#ff9a6a"); LBL("zu kalt", 1000, 1280, 60, "#8ab0ff"); if (t > T.zone) LBL("habitable Zone", 520, 1000, 70, "#9aff7a"); if (t > T.gold) { LBL("Goldlöckchen-Zone", 540, 420, 90, "#ffd21a"); emoji("👱‍♀️", 520, 560, 90, pop(t, T.gold)); } }));
// --- s18: Piç Hausarrest im Universum ---
S(T.s18, T.s19, (t) => { weltall(t); erde(820, 1500, 260, t * 0.05); ctx.save(); ctx.translate(540, 0); ctx.rotate(0.04 * Math.sin(t)); ctx.translate(-540, 0); view(0, -560, 1); PICp(t, -80, { y: -60, turn: 0.1, look: [0, 0.3], smile: -0.8, pose: (c) => { c.armL = { a: -0.4 + 0.2 * Math.sin(t * 1.5), b: -0.3, h: "open" }; c.armR = { a: 0.4 - 0.2 * Math.sin(t * 1.5), b: 0.3, h: "open" }; c.browUp = 1; } }); ctx.restore(); screen(); if (t > T.hausarrest) stamp("HAUSARREST", 540, 520, pop(t, T.hausarrest)); if (t > T.universum) { emoji("🌌", 860, 300, 100, pop(t, T.universum)); emoji("😤", 220, 300, 100, pop(t, T.universum + 0.2)); } });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { nachtPark(t); view(0, -560, 1); PICp(t, 0, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); });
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
