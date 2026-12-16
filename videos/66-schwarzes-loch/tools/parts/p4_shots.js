// ===== Shots Video 66: Was passiert, wenn du in ein Schwarzes Loch fällst? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const GLOVE = { sleeve: "#eef0f5", skin: "#e2e5ec" };
const floaty = (t, k = 0) => Math.sin(t * 1.6 + k) * 18;
const crewIn = (t, o = {}) => () => { ctx.save(); ctx.translate(250, 30); ctx.scale(0.28, 0.28); kollegin(t, 0, 300, 1, o); ctx.restore(); };

// --- Hook: Flash-Forward – du fällst direkt aufs Loch zu ---
S(0, T.s1, (t) => { space(t); screen(); bhole(540, 820, 230 + 60 * t, t, { spin: 2 }); warp(t, 540, 820, 0.7); screen();
  povArm(-1, 330 + Math.sin(t * 7) * 25, 1450, "open", GLOVE); povArm(1, 750 - Math.sin(t * 7) * 25, 1450, "open", GLOVE); SHAKE = 0.4; });
// --- s1: Flug zum Zentrum der Milchstraße ---
S(T.s1, T.s2, (t) => { const u = ramp(t, T.s1, T.s2); space(t, { speed: 1.3 }); screen(); ctx.save(); ctx.translate(540, 760); ctx.rotate(t * 0.15); ctx.scale(0.6 + u * 1.4, (0.6 + u * 1.4) * 0.45);
    for (let k = 0; k < 2; k++) { ctx.save(); ctx.rotate(k * Math.PI); ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * 7, r = 40 + i * 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineWidth = 60; ctx.strokeStyle = "rgba(200,190,255,0.35)"; ctx.lineCap = "round"; ctx.stroke(); ctx.restore(); }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 160); g.addColorStop(0, "#fff6d8"); g.addColorStop(1, "rgba(255,220,160,0)"); ctx.fillStyle = g; ctx.fillRect(-160, -160, 320, 320); ctx.restore();
  screen(); ship(540 + Math.sin(t * 2) * 20, 1250 + floaty(t), 1.0, t, { flame: 1, rot: -0.05, crew: crewIn(t, { smile: 0.7 }) });
  if (t > T.lj) comic("🌌 26.000 Lichtjahre", 540, 1600, 74, -0.04, pop(t, T.lj));
  if (t > T.lj + 0.7) { cabin(t, { window: () => { space(t, { speed: 1.3 }); } }); screen(); kollegin(t, 250, 1850, 1.3, { turn: 0.4, look: [0.5, -0.3], smile: 0.8 });
    astro(t, 800, 1850, 1.3, { turn: -0.3, look: [-0.4, -0.3], smile: 0.9, teeth: 1, pose: thumbs }); comic("NOCH 26.000 LJ", 540, 1000, 70, -0.03, pop(t, T.lj + 0.7), "#9fd8ff"); } });
// --- s2: Sagittarius A* taucht auf ---
S(T.s2, T.s3, (t) => { space(t); const z = lerp(0.55, 1, eout(ramp(t, T.s2, T.loch + 0.8))); screen(); bhole(540, 900, 240 * z, t); screen(); ship(220, 1500, 0.35, t, { flame: 0.5 });
  if (t > T.s2 + 0.2) comic("SAGITTARIUS A*", 540, 470, 80, -0.03, pop(t, T.s2 + 0.2), "#ffd24a");
  if (t > T.mio) { comic("× 4.000.000", 560, 1420, 96, 0.04, pop(t, T.mio), "#ffffff"); } if (t > T.sonne) emoji("☀️", 880, 1300, 110, pop(t, T.sonne));
  if (t > T.mio + 0.2) for (let k = 0; k < 14; k++) { const u = clamp((t - T.mio - 0.2 - k * 0.08) / 1.4); if (u <= 0 || u >= 1) continue; const a = k * 2.4 + u * 5, r = 620 * (1 - u); emoji("☀️", 540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.6, 90 * (1 - u * 0.7), 1); } });
// --- s3: nicht mal Licht entkommt ---
S(T.s3, T.s4, (t) => { space(t); screen(); bhole(700, 820, 200, t); screen(); ship(170, 1350, 0.4, t, { rot: -0.4 });
  const u = ramp(t, T.licht - 0.4, T.s4 - 0.2), pts = []; for (let i = 0; i <= 30; i++) { const v = i / 30 * u, x = lerp(260, 700, v), y = lerp(1250, 820, v) + Math.sin(v * Math.PI) * -260 * v; pts.push([x, y]); }
  if (pts.length > 1) { ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#fff6a8"; ctx.lineWidth = 26; ctx.globalAlpha = 0.85; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore(); }
  if (t > T.s4 - 0.6) comic("💡 WEG!", 760, 1260, 90, 0.05, pop(t, T.s4 - 0.6), "#ff5a6a"); });
// --- s4: glühendes Gas ---
S(T.s4, T.s5, (t) => { space(t, { top: "#1a0a14", bot: "#3a1208" }); screen(); bhole(540, 980, 330, t * 2.2, { tilt: 0.42, spin: 2.5, hot: 1.4 }); if (t > T.grad) comic("🔥 MILLIONEN °C", 540, 1580, 90, -0.04, pop(t, T.grad), "#ffb03a"); SHAKE = 0.15; });
// --- s5: Weltraumspaziergang, Triebwerk fällt aus ---
S(T.s5, T.s6, (t) => { head(t, [[T.s5, 0, -260, 0.8], [T.kein, 40, -300, 1.0], [T.s6, 40, -300, 1.05]]); space(t); screen(); bhole(880, 420, 140, t); applyCam();
  ship(-560, -320, 0.9, t, { crew: crewIn(t) }); const off = t > T.aus; const p = off ? clamp((t - T.aus) / 0.8) : 0;
  astro(t, 60, 220 + floaty(t), 1, { jet: off ? 0 : 1, puff: off && p < 1 ? p : 0, turn: 0.2, smile: t > T.kein ? 0.8 : 0.2, brow: off && t < T.kein ? 0.6 : 0, look: [0.3, 0], pose: t > T.kein ? thumbs : null });
  if (off) comic("PUFF", 260, -120, 90, 0.1, pop(t, T.aus), "#c8ccd6"); if (t > T.kein) emoji("👍", -200, -700, 120, pop(t, T.kein)); });
// --- s6: Doch! Problem – du wirst angezogen ---
S(T.s6, T.s7, (t) => { const u = ramp(t, T.s6, T.s7); space(t, { speed: 0.3 + u * 1.5, dir: [-0.8, -0.6] }); screen(); bhole(760, 760, 220 + u * 160, t, { spin: 1.6 }); screen();
  ctx.save(); ctx.translate(lerp(250, 420, u), lerp(1450, 1150, u)); ctx.rotate(-0.6 + Math.sin(t * 3) * 0.2); astro(t, 0, 300, 0.75, { pose: panic, brow: 1, open: 1.3, mo: 0.8, smile: -0.8, sweat: 1, look: [0.6, -0.5] }); ctx.restore();
  if (t > T.problem) comic("PROBLEM!", 540, 1680, 110, -0.05, pop(t, T.problem), "#ff4a5a"); SHAKE = 0.2 + u * 0.6; });
// --- s7: Abo-Pause: Bild friert ein, du drehst dich zur Kamera ---
S(T.s7, T.s8, (t) => { const fr = T.s7 - 0.01; space(fr); screen(); bhole(760, 760, 380, fr); GRAY = 1 - ramp(t, T.weiter - 0.2, T.weiter + 0.1); screen();
  astro(t, 540, 1500, 1.25, { turn: 0, smile: 0.9, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 1.1, b: 1.2, h: "point" }; c.armL = { a: -0.5, b: 0.3, h: "open" }; } }); aboCard(t, T.s7);
  WHITE = flash(t, T.s7, 0.3, 0.9) + flash(t, T.weiter, 0.3, 0.8); });
// --- s8: Kollegin schaut aus dem Fenster ---
S(T.s8, T.s9, (t) => { cabin(t, { window: () => { space(t); screen(); bhole(620, 700, 150, t); screen(); ctx.save(); ctx.translate(560, 900); ctx.scale(0.18, 0.18); astro(t, 0, 0, 1, { pose: panic }); ctx.restore(); } }); screen();
  kollegin(t, 300, 1820, 1.5, { turn: 0.5, look: [0.6, -0.3], brow: 0.6, smile: -0.4, pose: (c) => { c.armR = { a: 2.3, b: 0.6, h: "open" }; } }); });
// --- s9: Von außen: du wirst langsam, rot, dunkel, bleibst stehen ---
S(T.s9, T.s10, (t) => { space(t); screen(); bhole(540, 760, 330, t); const red = ramp(t, T.rot - 0.2, T.dunkel), dk = ramp(t, T.dunkel - 0.1, T.stehen + 0.3), slow = 1 - eout(ramp(t, T.s9, T.stehen));
  const yy = lerp(1350, 1120, 1 - Math.pow(1 - ramp(t, T.s9, T.stehen + 0.4), 3)); ctx.save(); ctx.translate(540, yy); ctx.scale(0.75, 0.75); ctx.globalAlpha = 1 - dk * 0.6; astro(t * slow + T.s9 * (1 - slow), 0, 0, 1, { glow: red, pose: panic, look: [0, -0.5] }); ctx.restore();
  if (red > 0) { ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = red * 0.6 * (1 - dk); ctx.fillStyle = "#ff3a2a"; ctx.beginPath(); ctx.arc(540, yy - 160, 170, 0, 7); ctx.fill(); ctx.restore(); }
  if (t > T.stehen) emoji("⏸️", 860, 1420, 120, pop(t, T.stehen)); comic("SO SIEHT ES DEINE KOLLEGIN", 540, 1640, 52, -0.02, pop(t, T.s9 + 0.1), "#9fd8ff"); });
// --- s10: Deine Sicht: alles normal, Uhr tickt ---
S(T.s10, T.s11, (t) => { space(t); screen(); bhole(540, 600, 280 + 40 * ramp(t, T.s10, T.s11), t); screen(); povArm(-1, 300, 1500, "open", GLOVE); povArm(1, 780, 1380, "fist", GLOVE);
  watch(780, 1220, 1.3 + 0.2 * ramp(t, T.uhr - 0.3, T.uhr + 0.3), t, 1); if (t > T.uhr) comic("TICK TACK", 760, 950, 70, 0.06, pop(t, T.uhr), "#4aff9a"); });
// --- s11: Ereignishorizont ---
S(T.s11, T.s12, (t) => { const u = ramp(t, T.s11, T.zurueck); space(t); screen(); bhole(540, 900, lerp(330, 1400, eio(u)), t, { spin: 1.4 }); screen();
  astro(t, 540, 1700 + floaty(t), 0.9, { turn: 0, look: [0, -0.8], brow: 0.5, jet: t > T.trieb ? 1 : 0, pose: panic });
  if (t > T.horiz) comic("EREIGNISHORIZONT", 540, 640, 62, -0.03, pop(t, T.horiz), "#ffd24a"); if (t > T.zurueck) comic("⛔ KEIN ZURÜCK", 540, 790, 70, 0.03, pop(t, T.zurueck), "#ff4a5a");
  if (t > T.trieb) comic("…nützt nix", 800, 1420, 66, -0.05, pop(t, T.trieb + 0.4), "#c8ccd6"); });
// --- s12: drinnen – du spürst fast nichts ---
S(T.s12, T.s13, (t) => { screen(); const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1300); g.addColorStop(0, "#1a0e2a"); g.addColorStop(1, "#000000"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.5; for (let k = 0; k < 40; k++) { const a = hash(k, 1, 8) * 6.283 + t * 0.3, r = 500 + hash(k, 2, 8) * 500; ell(540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.6, 4, 4, "#ffc88a", { lw: 0 }); } ctx.restore();
  astro(t, 540, 1350 + floaty(t), 1.1, { smile: 0.9, look: [0.2, 0], pose: (c) => { thumbs(c); c.armL = { a: -0.9, b: -0.8, h: "open" }; c.legL = { a: -0.4, b: 0.8 }; } });
  if (t > T.fast) comic("😌 FAST NICHTS", 540, 520, 90, -0.04, pop(t, T.fast), "#9fd8ff"); });
// --- s13: kleines Schwarzes Loch ---
S(T.s13, T.s14, (t) => { space(t); screen(); bhole(300, 720, 220, t); text("RIESE", 300, 420, 60, { font: "Nunito", weight: "900", fill: "#ffd24a", stroke: "#000", sw: 10 });
  const a = pop(t, T.klein); ctx.save(); ctx.translate(800, 1150); ctx.scale(a, a); bhole(0, 0, 60, t * 3, { spin: 4 }); ctx.restore(); if (t > T.klein) comic("KLEIN", 800, 960, 70, 0.05, a, "#ff8a8a");
  if (t > T.klein + 0.5) comic("⚠️ GEFÄHRLICHER", 540, 1550, 84, -0.04, pop(t, T.klein + 0.5), "#ff4a5a"); });
// --- s14: Füße werden stärker gezogen als der Kopf ---
S(T.s14, T.s15, (t) => { space(t); screen(); bhole(540, 1750, 90, t * 3, { spin: 4 }); astro(t, 540, 1250, 1, { pose: panic, brow: 0.9, look: [0, 0.6], smile: -0.6 });
  const fa = pop(t, T.fuss), ka = pop(t, T.kopf); ctx.save(); ctx.globalAlpha = 1; if (fa > 0) { ctx.save(); ctx.translate(540, 1420); ctx.scale(fa, fa); shape([[-50, -60], [50, -60], [50, 60], [100, 60], [0, 200], [-100, 60], [-50, 60]], "#ff4a5a", { lw: 7 }); ctx.restore(); text("STARK", 780, 1480, 64, { font: "Nunito", weight: "900", fill: "#ff4a5a", stroke: "#000", sw: 10 }); }
  if (ka > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(ka, ka); shape([[-25, -40], [25, -40], [25, 30], [50, 30], [0, 100], [-50, 30], [-25, 30]], "#9fd8ff", { lw: 6 }); ctx.restore(); text("SCHWACH", 780, 560, 58, { font: "Nunito", weight: "900", fill: "#9fd8ff", stroke: "#000", sw: 10 }); } ctx.restore(); });
// --- s15: Spaghettifizierung (lustig) ---
S(T.s15, T.s16, (t) => { space(t, { speed: 0.6, dir: [0, 1] }); screen(); bhole(540, 1800, 110, t * 3, { spin: 4 }); const st = lerp(1, 2.5, eio(ramp(t, T.nudel - 0.4, T.spag)));
  ctx.save(); ctx.translate(540, 1640); ctx.rotate(Math.sin(t * 5) * 0.08); ctx.scale(1 / Math.sqrt(st), st); astro(t, 0, 0, 0.9, { smile: 0.5, teeth: 1, brow: -0.3, look: [0, 0.4] }); ctx.restore();
  if (t > T.nudel) emoji("🍝", 850, 700, 150, pop(t, T.nudel), 0.2); if (t > T.spag) comic("SPAGHETTIFIZIERUNG", 540, 190, 74, -0.03, pop(t, T.spag), "#ffd24a"); });
// --- s16: im Riesen erst tief drinnen ---
S(T.s16, T.s17, (t) => { screen(); ctx.fillStyle = "#06040c"; ctx.fillRect(0, 0, W, H); const d = ramp(t, T.s16, T.s17);
  for (let k = 0; k < 14; k++) { const r = ((k / 14 + t * 0.25) % 1); ctx.beginPath(); ctx.arc(540, 960, r * 900, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(160,120,255,${0.35 * (1 - r)})`; ctx.stroke(); }
  ell(540, 960, 18, 18, "#ffffff", { lw: 0 }); ctx.save(); ctx.translate(540, lerp(300, 760, d)); ctx.scale(lerp(0.7, 0.35, d), lerp(0.7, 0.35, d) * lerp(1, 1.8, ramp(t, T.tief, T.s17))); astro(t, 0, 0, 1, { look: [0, 0.6], brow: 0.6, smile: -0.3 }); ctx.restore();
  if (t > T.tief) comic("⬇️ GANZ TIEF DRINNEN", 540, 1550, 80, -0.03, pop(t, T.tief), "#c8a8ff"); });
// --- s17: niemand weiß es ---
S(T.s17, T.s18, (t) => { space(t); screen(); bhole(540, 760, 260, t); comic("?", 540, 770, 300 + 20 * Math.sin(t * 6), 0.05 * Math.sin(t * 3), pop(t, T.s17 + 0.1), "#ffffff");
  if (t > T.niemand) { for (const [x, k] of [[260, 0], [820, 1]]) { const c = pose({ x, y: 1880, s: 1.05, turn: k ? -0.3 : 0.3, blinkSeed: 20 + k, look: [k ? -0.3 : 0.3, 0], brow: 0.5, browUp: 1, smile: 0, mo: 0.3 }); c.armL = { a: -1.9, b: -1.6, h: "open" }; c.armR = { a: 1.9, b: 1.6, h: "open" }; drawChar(c, k ? CAST.lehrer : CAST.oma); }
    comic("🤷 NIEMAND WEISS ES", 540, 1180, 80, -0.03, pop(t, T.niemand), "#ffd24a"); } });
// --- s18: nächstes Schwarzes Loch weit weg ---
S(T.s18, T.s19, (t) => { space(t); screen(); earth(260, 1300, 170, t, { smile: 0.4 + 0.5 * ramp(t, T.lj2, T.lj2 + 0.5) }); ctx.save(); ctx.translate(880, 480); ctx.scale(0.45, 0.45); bhole(0, 0, 120, t); ctx.restore();
  ctx.setLineDash([24, 20]); line([[400, 1180], [820, 560]], { lw: 7, stroke: "#9fd8ff" }); ctx.setLineDash([]); if (t > T.lj2) comic("HUNDERTE LICHTJAHRE", 600, 900, 64, -0.95, pop(t, T.lj2), "#9fd8ff"); });
// --- s19: Erde sicher – und du hoffentlich auch (Gag: Nudel-Astronaut winkt) ---
S(T.s19, T.s20, (t) => { space(t); screen(); earth(540, 1150, 330, t, { smile: 1 }); if (t > T.hoff) { const a = pop(t, T.hoff); ctx.save(); ctx.translate(840, 640); ctx.scale(a / 1.6, a * 1.6); astro(t, 0, 150, 0.45, { smile: 1, teeth: 1, pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); ctx.restore(); emoji("👋", 960, 480, 80, a); } });
// --- s20: Outro ---
S(T.s20, T.ende + 1, (t) => { space(t); screen(); bhole(540, 1550, 200, t); });
const FOC = [[540, 820], [540, 1250], [540, 900], [520, 1000], [540, 980], [540, 900], [420, 1200], [540, 1100], [420, 1150], [540, 1100], [780, 1200], [540, 1300], [540, 1050], [800, 1150], [540, 1000], [540, 900], [540, 700], [540, 1250], [540, 900], [700, 900], [540, 1300]];
SHOTS.forEach((sh, i) => (sh.f = FOC[i]));
// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; GRAY = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  // Bildwechsel alle ~1,8 s: neuer Ausschnitt (Zoom/Schwenk um den Fokus) + leichte Fahrt – als Vektor-Transform
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0], [1.22, -0.02], [1.08, 0.015], [1.32, 0]][bk % 4], bz = FR[0] * (1 + 0.05 * bu), ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
  BASE = [ca, sa, -sa, ca, fx - ca * fx + sa * fy, fy - sa * fx - ca * fy];
  ctx.save(); screen(); sh.fn(t, lt, sh.b - sh.a); ctx.restore(); BASE = [1, 0, 0, 1, 0, 0];
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = GRAY > 0 ? `grayscale(${GRAY.toFixed(2)})` : HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
