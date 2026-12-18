// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Freibad, Pommes, will springen ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const splash = (t, t0, x, y) => { if (t < t0 || t > t0 + 1.2) return; const f = ramp(t, t0, t0 + 1.2); ctx.save(); ctx.globalAlpha = 1 - f; for (let k = 0; k < 16; k++) ell(x + Math.cos(k * 2.4) * f * 260, y - Math.sin(k * 1.3 + 1) * 300 * f + f * f * 300, 22, 22, "#e0f6ff", { lw: 4, stroke: "#3ab8e8" }); ctx.restore(); };
S(0, T.s1, (t) => { freibad(t); view(0, -560, 1); const go = t > T.springen; P(t, -120, ICH97, { smile: 0.9, teeth: 1, turn: go ? 0.6 : 0.2, look: go ? [1, 0.2] : [0.3, 0.3], pose: (c) => { c.armR = { a: 0.9, b: 1.7, h: "open" }; if (go) { c.lean = 0.2; c.armL = { a: -2.4, b: -0.4, h: "open" }; } } }); screen(); pommesTuete(560, 1180, 1.2); if (t > T.pommes) emoji("🍟", 820, 600, 120, pop(t, T.pommes)); if (go) emoji("🏊", 860, 760, 110, pop(t, T.springen)); });
// --- s1: Mama schreit ---
S(T.s1, T.s2, (t) => { freibad(t); view(0, -560, 1); P(t, -220, ICH97, { turn: 0.5, look: [0.8, 0], smile: -0.6, pose: (c) => { c.browUp = 1; c.armR = { a: 0.9, b: 1.7, h: "open" }; } }); P(t, 230, MAMA, { seed: 6, turn: -0.5, look: [-0.8, 0], smile: -1, pose: (c) => { c.open = 1.3; c.browUp = -1; c.armL = { a: -2.0 + 0.2 * Math.sin(t * 12), b: -0.3, h: "point" }; } }); screen(); pommesTuete(340, 1180, 0.9);
  if (t > T.hurensohn) emoji("🤬", 960, 820, 110, pop(t, T.hurensohn)); ebub(640, 560, 360, 220, pop(t, T.stunde - 0.2), 120, 300, () => { emoji("⏰", -80, 0, 110, 1); if (t > T.ertrinkst) emoji("🚫", 80, 0, 110, pop(t, T.ertrinkst)); else emoji("🏊", 80, 0, 100, 1); }); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Darf man nach dem Essen nicht schwimmen?", (t) => { freibad(t); view(0, -560, 1); P(t, 0, ICH97, { turn: 0.1, look: [0, 0.3], smile: -0.2, pose: (c) => { c.armR = { a: 2.4, b: 0.9, h: "open" }; } }); P(t, 330, MAMA, { seed: 6, turn: -0.4, look: [-0.6, 0], smile: -0.8, pose: (c) => { c.armL = { a: -2.2, b: -0.2, h: "point" }; } }); screen(); emoji("🤔", 540, 760, 100, pop(t, T.mythos2)); }, 2));
// --- s3: Nein – Sprung ins Wasser ---
S(T.s3, T.s4, (t) => { freibad(t); const f = ramp(t, T.s3, T.s3 + 0.9); view(0, -560, 1); ctx.save(); ctx.translate(lerp(-250, 150, f), -Math.sin(f * Math.PI) * 300 + f * f * 380); if (f < 1) P(t, 0, ICH97, { smile: 1, teeth: 1, turn: 0.5, pose: (c) => { c.armL = { a: -2.8, b: 0, h: "open" }; c.armR = { a: 2.8, b: 0, h: "open" }; c.legL = { a: -0.5, b: 0.8 }; c.legR = { a: 0.5, b: 0.8 }; } }); ctx.restore(); if (f >= 1) { screen(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1170); ctx.clip(); view(0, -560, 1); ctx.translate(150, 100); P(t, 0, ICH97, { smile: 1, teeth: 1, look: [0, 0.2] }); ctx.restore(); } screen(); splash(t, T.s3 + 0.9, 690, 1150); if (t > T.nein) stamp("NEIN!", 540, 600, pop(t, T.nein), "#2ac85a"); });
// --- s4: Blut zum Magen ---
const freiBg = (t) => freibad(t, { noTowel: 1 });
S(T.s4, T.s5, (t) => tafel(t, freiBg, () => { koerper(t, { full: 1 }); blutFluss(t, ramp(t, T.blut4 - 0.3, T.blut4), "magen"); if (t > T.magen) emoji("🍟", 760, 820, 110, pop(t, T.magen)); }));
// --- s5: Arme/Beine ohne Blut – Krampf ---
S(T.s5, T.s6, (t) => tafel(t, freiBg, () => { koerper(t, { full: 1, pale: 1 }); blutFluss(t, 1, "magen"); if (t > T.krampf) { emoji("⚡", 470 + Math.sin(t * 30) * 8, 1300, 120, pop(t, T.krampf)); emoji("⚡", 700, 800, 90, pop(t, T.krampf + 0.2)); } }));
// --- s6: Teaser – altes Buch ---
S(T.s6, T.s7, (t) => { freibad(t); screen(); ctx.save(); ctx.translate(540, 1560); ctx.rotate(-0.08); rrect(-200, -140, 400, 280, 14, "#6a3a1e", { lw: 8 }); rrect(-170, -110, 340, 220, 8, "#8a5a2e", { lw: 4 }); text("?", 0, 30, 150, { font: "Lilita One", fill: "#ffe14a" }); ctx.restore(); emoji("👀", 860, 600, 120, pop(t, T.gleich6)); });
// --- s7: genug Blut für beides ---
S(T.s7, T.s8, (t) => tafel(t, freiBg, () => { koerper(t, { full: 1 }); blutFluss(t, 1, "beide"); if (t > T.beides) stamp("GENUG FÜR BEIDES", 540, 1500, pop(t, T.beides), "#2ac85a", 0); }));
// --- s8: Rettungsschwimmer suchen, kein Fall ---
S(T.s8, T.s9, (t) => { freibad(t); view(0, -560, 1); P(t, -200, CAST["lehrer"], { seed: 5, turn: 0.3, look: [0.3, 0.4], smile: -0.2, pose: (c) => { c.armR = { a: 1.2, b: 1.2, h: "open" }; } }); P(t, 200, { ...CAST["max"], top: "#e8403a" }, { seed: 8, turn: -0.2, look: [-0.2, 0.5], smile: 0, pose: (c) => { c.armL = { a: -1.0, b: -1.4, h: "open" }; } }); screen(); emoji("🔍", 300 + Math.sin(t * 3) * 40, 1100, 120, pop(t, T.gesucht)); emoji("📋", 760, 1060, 100, pop(t, T.gesucht + 0.2)); if (t > T.keinen) stamp("0 FÄLLE", 540, 600, pop(t, T.keinen)); });
// --- s9: Seitenstechen ---
const imWasser = (t, x, cast, o) => { freibad(t, { noTowel: 1, noKiosk: 1 }); schwimmer(t, x, cast, o); wasser(t, 1250, "#3ab8e8"); };
S(T.s9, T.s10, (t) => { imWasser(t, 0, ICH97, { smile: -0.8, pose: (c) => { c.browUp = 1; c.mo = 0.6; c.armL = { a: -0.5, b: -1.8, h: "open" }; } }); screen(); if (t > T.seiten) { emoji("⚡", 430 + Math.sin(t * 25) * 6, 1130, 100, pop(t, T.seiten)); emoji("😣", 820, 600, 110, pop(t, T.seiten)); } });
// --- s10: müde wie ein Wal ---
S(T.s10, T.s11, (t) => { imWasser(t, -170, ICH97, { smile: -0.3, pose: (c) => { c.eyeS = 0.5; } }); screen(); if (t > T.wal - 0.3) emoji("🐋", 760, 1180 + Math.sin(t * 2) * 15, 260, pop(t, T.wal - 0.3)); emoji("😴", 360, 640, 100, pop(t, T.s10 + 0.4)); });
// --- s11: Pfadfinder-Handbuch 1908 ---
const buch = (t, draw) => { freibad(t, { noTowel: 1 }); screen(); ctx.save(); ctx.translate(540, 1020); ctx.rotate(-0.04); rrect(-440, -560, 880, 1120, 20, "#5a2e14", { lw: 10 }); rrect(-410, -530, 405, 1060, 8, "#f0e0b8", { lw: 4 }); rrect(5, -530, 405, 1060, 8, "#f0e0b8", { lw: 4 }); line([[0, -530], [0, 530]], { lw: 6, stroke: "#5a2e14" }); draw(); ctx.restore(); };
S(T.s11, T.s12, (t) => buch(t, () => { text("PFADFINDER", -205, -400, 52, { font: "Lilita One", fill: "#5a2e14" }); text("HANDBUCH", -205, -330, 52, { font: "Lilita One", fill: "#5a2e14" }); text("1908", -205, -170, 110, { font: "Lilita One", fill: "#a8301a" }); shape([[-330, 120], [-80, 120], [-140, 70], [-270, 70]], "#8a6a3a", { lw: 6 }); shape([[-270, 70], [-205, -40], [-140, 70]], "#a8884a", { lw: 6 }); for (let k = 0; k < 7; k++) line([[60, -380 + k * 80], [350, -380 + k * 80]], { lw: 5, stroke: "#b8a080" }); if (t > T.pfadfinder) emoji("📜", 205, 300, 140, pop(t, T.pfadfinder)); }));
// --- s12: Buch: Krämpfe ---
S(T.s12, T.s13, (t) => buch(t, () => { for (let k = 0; k < 9; k++) line([[-350, -400 + k * 80], [-60, -400 + k * 80]], { lw: 5, stroke: "#b8a080" }); ctx.save(); ctx.globalAlpha = 0.9; for (let k = 0; k < 4; k++) line([[40 + k * 90, 140 + Math.sin(k + t * 2) * 10], [130 + k * 90, 140 - Math.sin(k + t * 2) * 10]], { lw: 6, stroke: "#3a6a9a" }); ctx.restore(); ell(205, 60, 40, 40, "#f0e0b8", { lw: 6, stroke: "#3a2a1a" }); line([[205, 100], [205, 140]], { lw: 6, stroke: "#3a2a1a" }); line([[150, 30], [120, -40]], { lw: 6, stroke: "#3a2a1a" }); line([[260, 30], [290, -40]], { lw: 6, stroke: "#3a2a1a" }); if (t > T.kraempfe) { text("KRÄMPFE!", 205, -250, 70, { font: "Lilita One", fill: "#a8301a" }); emoji("⚡", 300, 60, 90, pop(t, T.kraempfe)); } }));
// --- s13: über hundert Jahre weitererzählt ---
S(T.s13, T.s14, (t) => { freibad(t); view(0, -560, 0.82); const L = [[-380, CAST["oma"], "1950"], [0, MAMA, "1990"], [380, ICH97, "HEUTE"]]; L.forEach(([x, c, y], i) => P(t, x, c, { seed: 4 + i, turn: i < 2 ? 0.5 : -0.2, look: [0.6, 0], smile: i < 2 ? -0.5 : -0.3, pose: (q) => { if (i < 2) { q.open = 0.8 + 0.4 * Math.sin(t * 9 + i); q.armL = { a: -1.6, b: -0.5, h: "point" }; } } })); screen(); L.forEach(([x, c, y], i) => { const a = pop(t, T.eltern + i * 0.5); if (a > 0) { rrect(540 + x * 0.82 - 90, 1600, 180, 70, 12, "#ffffff", { lw: 5 }); text(y, 540 + x * 0.82, 1648, 44, { font: "Lilita One", fill: "#2a2a2a" }); } }); if (t > T.hundert) stamp("100+ JAHRE", 540, 560, pop(t, T.hundert)); });
// --- s14: Alkohol ---
S(T.s14, T.s15, (t) => tafel(t, freiBg, () => { emoji("🍺", 540, 880, 420, pop(t, T.alkohol - 0.2)); if (t > T.alkohol) emoji("⚠️", 800, 560, 220, pop(t, T.alkohol + 0.2)); }));
// --- s15: Badeunfälle mit Alkohol, nicht Pommes ---
S(T.s15, T.s16, (t) => { freibad(t); view(0, -560, 1); P(t, -150, CAST["bernd"], { seed: 9, turn: 0.4, look: [0.5, 0.2], smile: 0.6, pose: (c) => { c.armR = { a: 1.0, b: 1.6, h: "open" }; c.tilt = 0.12 * Math.sin(t * 2); c.eyeS = 0.4; c.blush = 1; } }); screen(); emoji("🍺", 520, 1180, 100, 1); if (t > T.badeunfaellen) emoji("⚠️", 800, 600, 120, pop(t, T.badeunfaellen)); if (t > T.pommes15) { emoji("🍟", 820, 1000, 110, 1); emoji("✅", 900, 920, 70, pop(t, T.pommes15)); } });
// --- s16: kurz chillen ---
S(T.s16, T.s17, (t) => { freibad(t, { noTowel: 1 }); screen(); rrect(140, 1560, 800, 170, 14, "#2a8ad8", { lw: 5 }); for (let k = 0; k < 5; k++) rect(170 + k * 160, 1560, 70, 170, "#ffffff", { lw: 0 }); ctx.save(); ctx.translate(540, 1600); ctx.scale(1.6, 1.6); ctx.translate(-540, -1600); lying(t, 680, 1530, ICH97, { smile: 0.7, look: [0, -0.3] }); ctx.restore(); if (t > T.chillen) emoji("😎", 820, 600, 110, pop(t, T.chillen)); if (t > T.warten) { emoji("⏰", 300, 600, 110, 1); emoji("❌", 360, 650, 80, pop(t, T.warten)); } });
// --- s17: Snacks kein Problem ---
S(T.s17, T.s18, (t) => { freibad(t); view(0, -560, 1); P(t, 0, ICH97, { smile: 0.9, teeth: 1, turn: 0.3, pose: (c) => { c.armR = { a: 1.0, b: 1.5, h: "open" }; } }); screen(); emoji("🍎", 600, 1180, 80, 1); if (t > T.snacks) { emoji("🍌", 820, 640, 100, pop(t, T.snacks)); emoji("✅", 900, 560, 70, pop(t, T.snacks + 0.3)); } });
// --- s18: Sorry Mama ---
S(T.s18, T.s19, (t) => { freibad(t); view(0, -560, 1); P(t, 230, MAMA, { seed: 6, turn: -0.3, look: [-0.5, 0], smile: -0.7, pose: (c) => { c.armL = { a: -2.6, b: -1.2, h: "open" }; c.eyeS = 0.6; } }); P(t, -220, ICH97, { smile: 1, teeth: 1, turn: 0.3, look: [0.2, 0.1], pose: (c) => { c.armR = { a: 2.3, b: 0.9, h: "thumb" }; } }); screen(); if (t > T.sorry) emoji("🤦‍♀️", 780, 560, 110, pop(t, T.sorry)); if (t > T.recht) stamp("RECHT!", 300, 620, pop(t, T.recht), "#2ac85a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { freibad(t); view(0, -560, 1); P(t, 0, ICH97, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });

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
