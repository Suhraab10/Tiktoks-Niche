// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: es klopft, Tür geht auf ---
S(0, T.s1, (t) => { screen(); rect(0, 0, W, H, "#3a2a22", { lw: 0 }); for (let k = 0; k < 9; k++) line([[k * 130, 0], [k * 130, H]], { lw: 4, stroke: "#2a1a14" }); const o = ramp(t, T.klopft + 0.6, T.schnabel);
  ctx.save(); ctx.beginPath(); ctx.rect(240, 420, 600, 1180); ctx.clip(); altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, 0, 0, lerp(0.8, 1.05, ramp(t, T.schnabel, T.s1)), { glow: t > T.schnabel }); grusel(t, [[120, 860]]); ctx.restore();
  screen(); ctx.save(); ctx.translate(240, 420); ctx.scale(1 - 0.85 * o, 1); rect(0, 0, 600, 1180, "#5a3a22", { lw: 8 }); for (let k = 0; k < 4; k++) rect(40, 40 + k * 280, 520, 240, "#4a2e1a", { lw: 4 }); ell(520, 620, 20, 20, "#c8a040", { lw: 4 }); ctx.restore(); rect(240, 420, 600, 1180, "rgba(0,0,0,0)", { lw: 14, stroke: "#1a0e08" });
  if (t > T.klopft && t < T.klopft + 0.9) { const k = Math.floor((t - T.klopft) * 4); emoji("✊", 540 + (k % 2) * 20, 900, 90, 1); } });
// --- s1: Mantel, Hut, Glasaugen, Stock ---
S(T.s1, T.s2, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, 0, 0, 1.0, { shine: t > T.mantel && t < T.hut }); grusel(t); screen();
  const ring = (x, y, r, a) => { if (a > 0) ell(x, y, r * a, r * a, "rgba(0,0,0,0)", { lw: 8, stroke: "#ffe14a" }); };
  ring(540, 1300, 200, pop(t, T.mantel) * (t < T.hut ? 1 : 0)); ring(540, 860, 140, pop(t, T.hut) * (t < T.glas ? 1 : 0)); ring(545, 1000, 90, pop(t, T.glas) * (t < T.stock ? 1 : 0)); ring(700, 1420, 120, pop(t, T.stock) * (t < T.pestarzt ? 1 : 0)); });
// --- s2: Frage – warum Schnabelmaske ---
S(T.s2, T.s3, fq("Warum trugen Pestärzte Schnabelmasken?", (t) => { altstadt(t, { year: "1656" }); view(70, -540, 2.0); pestarzt(t, 0, 0, 1.0, { stick: false }); grusel(t, [[960, 880]]); screen(); emoji("❓", 860, 420, 150, pop(t, T.maske)); }));
// --- s3: Pest – Kranke ---
S(T.s3, T.s4, (t) => { room2(t); screen(); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = "#2a2a3a"; ctx.fillRect(0, 0, W, H); ctx.restore(); kranker(t, 540, 1350, 1.5); view(0, -560, 1.0); pestarzt(t, 330, 0, 0.9, { flip: 1 }); grusel(t, [[300, 900, 500]], { tint: "#8a8aa0" }); screen(); if (t > T.pest3) emoji("💀", 300, 560, 120, pop(t, T.pest3)); });
// --- s4: ein Drittel Europas ---
S(T.s4, T.s5, (t) => { pergament(t, (t) => altstadt(t, { year: "1656" }), () => { for (let i = 0; i < 9; i++) { const x = 300 + (i % 3) * 240, y = 650 + Math.floor(i / 3) * 280, gone = i % 3 === 2 && t > T.drittel + Math.floor(i / 3) * 0.25; ctx.save(); ctx.globalAlpha = gone ? 0.2 : 1; ell(x, y - 70, 40, 40, "#3a2a1a", { lw: 0 }); shape([[x - 60, y + 80], [x - 40, y - 20], [x + 40, y - 20], [x + 60, y + 80]], "#3a2a1a", { lw: 0 }); ctx.restore(); if (gone) emoji("✝️", x, y, 70, 1); } }, (t) => { view(0, -560, 1.0); pestarzt(t, -400, 0, 0.75); }); grusel(t, [[540, 700, 700]]); });
// --- s5: niemand wusste woher ---
S(T.s5, T.s6, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); for (const [x, c, sd] of [[-300, MA[0], 1], [300, MA[1], 2]]) person(t, x, c, { turn: x < 0 ? 0.4 : -0.4, smile: -0.5, seed: sd, pose: (c) => { c.armL = { a: -1.0, b: -1.2, h: "open" }; c.armR = { a: 1.0, b: 1.2, h: "open" }; c.browUp = 1; } }); pestarzt(t, 0, -60, 0.8); grusel(t); screen(); emoji("🤷", 540, 560, 120, pop(t, T.niemand)); });
// --- s6: Teaser – was steckt im Schnabel ---
S(T.s6, T.s7, (t) => { altstadt(t, { year: "1656" }); view(90, -540, 2.0); pestarzt(t, 0, 0, 1.0, { stick: false, glow: 1 }); grusel(t, [[960, 880]]); screen(); const p = 0.5 + 0.5 * Math.sin(t * 6); ctx.save(); ctx.globalAlpha = 0.5 * p * pop(t, T.schnabel6); ell(760, 900, 140, 60, "#ffe14a", { lw: 0 }); ctx.restore(); emoji("👀", 760, 620, 110, pop(t, T.schnabel6)); });
// --- s7: giftige Luft ---
S(T.s7, T.s8, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, -200, 0, 0.9); person(t, 250, MA[2], { turn: -0.3, smile: -0.8, seed: 4, pose: (c) => { c.armR = { a: 0.3, b: 2.4, h: "open" }; c.browUp = 1; } }); screen(); miasma(t, ramp(t, T.luft - 0.8, T.luft + 0.4)); grusel(t, undefined, { tint: "#7a8a90" }); screen(); if (t > T.luft) emoji("🤢", 860, 560, 110, pop(t, T.luft)); });
// --- s8: Kräuter in den Schnabel ---
S(T.s8, T.s9, (t) => { pergament(t, (t) => altstadt(t, { year: "1656" }), () => { shape([[200, 760], [900, 900], [200, 1040]], "#e8dcc8", { lw: 10 }); const n = Math.floor(ramp(t, T.kraeuter, T.rosen + 0.8) * 14); for (let i = 0; i < n; i++) kraut(270 + (i % 7) * 75 + (i > 6 ? 30 : 0), 860 + (i > 6 ? 100 : 0) + Math.sin(i) * 20, t > T.rosen ? i % 3 : t > T.lavendel ? i % 2 : 0, 1.6); }, (t) => { view(0, -560, 1.0); pestarzt(t, -400, 0, 0.75); person(t, 380, MA[3], { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: 0.2, seed: 4 }); }); grusel(t, [[540, 700, 700]]); });
// --- s9: Luft durch Kräuter filtern ---
S(T.s9, T.s10, (t) => { pergament(t, (t) => altstadt(t, { year: "1656" }), () => { shape([[200, 760], [900, 900], [200, 1040]], "#e8dcc8", { lw: 10 }); for (let i = 0; i < 12; i++) kraut(400 + (i % 6) * 60, 870 + (i > 5 ? 70 : 0), i % 3, 0.9); for (let k = 0; k < 4; k++) { const f = (t * 0.6 + k / 4) % 1, x = lerp(960, 160, f); ctx.save(); ctx.globalAlpha = 0.8; ell(x, 900 + Math.sin(f * 9 + k) * 30, 40, 26, x > 760 ? "#7ab83a" : x < 380 ? "#bfe6ff" : "#a8c88a", { lw: 3 }); ctx.restore(); } emoji("👃", 160, 900, 110); }, (t) => { view(0, -560, 1.0); pestarzt(t, -400, 0, 0.75); }); grusel(t, [[540, 700, 700]]); });
// --- s10: Wachsmantel ---
S(T.s10, T.s11, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, 0, 0, 1.05, { shine: t > T.wachs - 0.3 }); grusel(t); screen(); for (let k = 0; k < 6; k++) { const f = ((t - T.s10) * 1.2 + k / 6) % 1, x = 400 + k * 50; const y = f < 0.5 ? lerp(500, 1150, f * 2) : 1150 - Math.sin((f - 0.5) * 2 * Math.PI) * 160; ell(x + (f > 0.5 ? (f - 0.5) * 400 * (k % 2 ? 1 : -1) : 0), y, 16, 22, "#8ab8e8", { lw: 3 }); } });
// --- s11: mit Stock untersuchen ---
S(T.s11, T.s12, (t) => { altstadt(t, { year: "1656" }); screen(); kranker(t, 700, 1480, 1.1); view(0, -560, 1.0); pestarzt(t, -320, 0, 0.95); screen(); const p = Math.sin(t * 3) * 20; line([[330 + p, 1140], [560 + p, 1350]], { lw: 10, stroke: "#5a3a1a" }); if (t > T.anfassen) { emoji("🖐️", 300, 560, 100, pop(t, T.anfassen)); emoji("🚫", 300, 560, 150, pop(t, T.anfassen + 0.2)); } grusel(t); });
// --- s12: Pest kam nicht aus der Luft ---
S(T.s12, T.s13, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, 0, 0, 0.95); screen(); miasma(t, 1 - ramp(t, T.luft12, T.luft12 + 0.8)); grusel(t); screen(); if (t > T.luft12) emoji("❌", 860, 560, 150, pop(t, T.luft12)); });
// --- s13: Flöhe auf Ratten ---
S(T.s13, T.s14, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); person(t, 260, MA[1], { turn: -0.3, smile: -0.6, seed: 5, pose: (c) => { if (t > T.gebissen) { c.browUp = 1; c.open = 1; c.armL = { a: -0.4, b: -2.0, h: "open" }; } } }); screen(); const rx = lerp(-200, 360, ramp(t, T.s13, T.ratten)); ratte(t, rx, 1530, 2.0); grusel(t); screen();
  if (t > T.floehe) for (let k = 0; k < 6; k++) { const f = t > T.gebissen ? ramp(t, T.gebissen - 0.5 + k * 0.08, T.gebissen + k * 0.08) : 0; floh(lerp(rx - 80 + k * 35, 760 + k * 8, f), lerp(1440 - (k % 2) * 20, 1300 - k * 15, f) - Math.sin(f * Math.PI) * 200, 2.2); } if (t > T.gebissen) emoji("💥", 780, 1250, 90, pop(t, T.gebissen)); });
// --- s14: Kräuter halfen nicht, nur weniger Gestank ---
S(T.s14, T.s15, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, -120, 0, 0.95); grusel(t); screen(); for (let k = 0; k < 5; k++) floh(300 + k * 120 + Math.sin(t * 6 + k) * 30, 1500 - Math.abs(Math.sin(t * 4 + k)) * 120, 2.2); emoji("🌿", 300, 560, 100); emoji("❌", 300, 560, 140, pop(t, T.s14 + 0.4)); if (t > T.gestunken) emoji("👃", 800, 560, 100, pop(t, T.gestunken)), emoji("👍", 900, 640, 80, pop(t, T.gestunken + 0.2)); });
// --- s15: Wachsmantel hält Flöhe ab ---
S(T.s15, T.s16, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); pestarzt(t, 0, 0, 1.05, { shine: 1 }); grusel(t); screen(); for (let k = 0; k < 6; k++) { const f = ((t - T.s15) * 0.9 + k / 6) % 1, sd = k % 2 ? 1 : -1; floh(540 + sd * (lerp(400, 120, Math.min(f * 2, 1)) + Math.max(0, f - 0.5) * 600), 1500 - Math.sin(Math.min(f * 2, 1) * Math.PI * 0.5) * 300 - Math.max(0, f - 0.5) * 200, 2.2); } if (t > T.floehe15) emoji("🛡️", 860, 560, 110, pop(t, T.floehe15)); });
// --- s16: Schnabelanzug erst 300 Jahre später ---
S(T.s16, T.s17, (t) => { pergament(t, (t) => altstadt(t, { year: "1656" }), () => { line([[150, 1000], [930, 1000]], { lw: 10, stroke: "#3a2a1a" }); for (const [x, y] of [[230, "1350"], [850, "1650"]]) { line([[x, 980], [x, 1020]], { lw: 8, stroke: "#3a2a1a" }); text(y, x, 1090, 60, { font: "Lilita One", fill: "#3a2a1a" }); } emoji("💀", 230, 880, 110); const a = ramp(t, T.dreihundert - 0.5, T.dreihundert + 0.8); ctx.save(); ctx.globalAlpha = 1; line([[230, 940], [lerp(230, 850, a), 940]], { lw: 8, stroke: "#a8202a" }); ctx.restore(); if (a >= 1) { pestarzt(t, 850, 940, 0.4, { stick: false }); } }, (t) => { view(0, -560, 1.0); person(t, 380, MA[3], { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: -0.2, seed: 4, pose: (c) => { c.browUp = 1; } }); }); grusel(t, [[540, 700, 700]]); });
// --- s17: heute – Bakterium und Antibiotika ---
S(T.s17, T.s18, (t) => { room2(t); view(0, -560, 1.0); person(t, -260, { ...CAST["lisa"], top: "#ffffff", topStyle: "coat" }, { turn: 0.4, look: [0.5, -0.2], smile: 0.6, seed: 3, pose: (c) => { c.armR = { a: 1.4, b: 0.4, h: "open" }; } }); screen(); if (t > T.bakterium) { ell(720, 820, 170, 170, "#e8f4ff", { lw: 10 }); for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(660 + (k % 3) * 60, 780 + Math.floor(k / 3) * 80); ctx.rotate(k + t * 0.5); rrect(-30, -12, 60, 24, 12, "#3ac06a", { lw: 3 }); ctx.restore(); } }
  if (t > T.antibiotika) { emoji("💊", 720, 1150, 130, pop(t, T.antibiotika)); ctx.save(); ctx.globalAlpha = ramp(t, T.antibiotika + 0.3, T.antibiotika + 1.2); ell(720, 820, 170, 170, "#e8f4ff", { lw: 10 }); ctx.restore(); } });
// --- s18: Nachbar Piç mit Halloween-Maske ---
S(T.s18, T.s19, (t) => { altstadt(t, { year: "2026" }); screen(); for (const x of [160, 920]) { ell(x, 1500, 70, 56, "#ff8a1a", { lw: 6 }); shape([[x - 30, 1480], [x - 14, 1460], [x, 1490]], "#ffe14a", { lw: 0 }); shape([[x + 30, 1480], [x + 14, 1460], [x, 1490]], "#ffe14a", { lw: 0 }); }
  view(0, -560, 1.0); person(t, -260, CAST["tim"], { turn: 0.4, look: [0.6, 0], smile: -0.6, seed: 4, pose: (c) => { c.armR = { a: 0.3, b: 2.3, h: "open" }; c.browUp = 1; } }); if (t < T.halloween) pestarzt(t, 230, 0, 0.95, { flip: 1, coat: "#2a2a3a" }); else { person(t, 230, PIC, { turn: -0.4, look: [-0.6, 0], smile: 0.9, seed: 3, pose: (c) => { c.armR = { a: 2.4, b: 0.6, h: "open" }; } }); ctx.save(); ctx.translate(230, -335); pestMaske(t); ctx.restore(); }
  screen(); if (t > T.lavendel18) for (let k = 0; k < 6; k++) { const f = (t * 0.7 + k / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - f; kraut(640 + Math.sin(f * 8 + k) * 60 - f * 260, 1100 - f * 300, 0, 0.8); ctx.restore(); } grusel(t, [[160, 1450, 300], [920, 1450, 300], [120, 860], [960, 880]]); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { altstadt(t, { year: "1656" }); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); grusel(t, [[120, 860], [960, 880], [540, 1100, 600]]); });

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
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
