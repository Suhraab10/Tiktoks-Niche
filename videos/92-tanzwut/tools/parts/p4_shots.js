// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Straßburg 1518, Frau tanzt ohne Musik ---
S(0, T.s1, (t) => { altstadt(t); fachTuer(t); view(0, -560, 1.0); const on = t > T.tanzen0 - 0.3; if (on) taenzer(t, 60, MA[0], { seed: 2, wild: ramp(t, T.tanzen0 - 0.3, T.tanzen0 + 1) }); else person(t, lerp(330, 60, ramp(t, 0.2, T.tanzen0 - 0.3)), MA[0], { turn: -0.4, seed: 2, smile: 0, pose: (c) => walkPose(c, t, 0.7) });
  grusel(t); if (t > T.musik) { screen(); emoji("🎵", 820, 520, 110, pop(t, T.musik) * 0.9); emoji("🚫", 820, 520, 160, pop(t, T.musik + 0.2)); } });
// --- s1: Tag, Nacht, Morgen ---
S(T.s1, T.s2, (t) => { const k = t < T.nacht ? 0.9 : t < T.morgen ? 0 : ramp(t, T.morgen, T.morgen + 1.2) * 0.8; altstadt(t, { k, sign: false }); view(0, -560, 1.0); taenzer(t, 0, MA[0], { seed: 2 }); grusel(t, [[120, 860], [960, 880]], { tint: k > 0.5 ? "#c8c0b8" : "#6a74a8" }); screen(); emoji("🕐", 860, 440, 100, 1, t * 4); });
// --- s2: Frage, Gesichter in den Fenstern ---
S(T.s2, T.s3, fq("Warum konnten sie nicht aufhören zu tanzen?", (t) => { altstadt(t, { sign: false }); screen(); for (const [x, y] of [[50, 830], [430, 870], [620, 830], [810, 870]]) { ell(x, y + 10, 26, 30, "#1a1418", { lw: 0 }); ell(x - 8, y + 4, 4, 4, "#ffe14a", { lw: 0 }); ell(x + 8, y + 4, 4, 4, "#ffe14a", { lw: 0 }); }
  view(0, -560, 1.0); taenzer(t, 0, MA[0], { seed: 2, cry: 1 }); grusel(t); screen(); emoji("❓", 540, 520, 150, pop(t, T.aufhoeren)); }));
// --- s3: Dutzende tanzen mit ---
S(T.s3, T.s4, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); const n = Math.floor(ramp(t, T.s3, T.dutzende + 0.4) * 14); menge(t, n, { s0: 0.45, ds: 0.35 }); taenzer(t, 0, MA[0], { seed: 2, s: 0.95 }); grusel(t); });
// --- s4: blutige Füße, Schreie ---
S(T.s4, T.s5, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); if (t > T.bluten) for (const x of [-290, -190, 90, 190, 310]) { ctx.save(); ctx.globalAlpha = ramp(t, T.bluten, T.bluten + 0.8); ell(x, 5, 70, 16, "#8a0a1a", { lw: 0 }); ctx.restore(); } taenzer(t, -240, MA[2], { seed: 5, cry: 1 }); taenzer(t, 200, MA[1], { seed: 8, cry: 1 });
  grusel(t, [[120, 860, 700]], { tint: "#8a7aa0" }); screen(); if (t > T.hilfe) { for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - ((t * 1.5 + k / 3) % 1)); ell(400, 520, 80 + ((t * 1.5 + k / 3) % 1) * 260, 60 + ((t * 1.5 + k / 3) % 1) * 200, "rgba(0,0,0,0)", { lw: 6, stroke: "#ffffff" }); ctx.restore(); } } });
// --- s5: hunderte Tänzer ---
S(T.s5, T.s6, (t) => { altstadt(t, { sign: false }); view(0, -900, 0.55); const n = Math.floor(ramp(t, T.s5, T.hundert + 0.5) * 60) + 10; for (let i = 0; i < n; i++) { const d = hash(i, 31); taenzer(t, (hash(i, 32) - 0.5) * 2000, MA[i % 5], { s: 0.5 + d * 0.4, y: -500 + d * 700, seed: i + 7 }); } grusel(t, [[120, 860], [960, 880], [540, 1500, 600]]); });
// --- s6: Teaser – Rathaus ---
S(T.s6, T.s7, (t) => { altstadt(t, { sign: false }); screen(); rect(240, 560, 600, 620, "#5a4a5a", { lw: 6, stroke: "#0a080a" }); shape([[210, 560], [540, 330], [870, 560]], "#2a1a22", { lw: 6, stroke: "#0a080a" }); rrect(360, 600, 360, 90, 10, "#3a2a20", { lw: 5 }); text("RATHAUS", 540, 648, 58, { font: "Lilita One", fill: "#f0d8a0" });
  for (let k = 0; k < 3; k++) rect(290 + k * 190, 760, 120, 170, k === 1 ? "#ffb84a" : "#141018", { lw: 5, stroke: "#0a080a" }); rect(470, 1000, 140, 180, "#2a1a14", { lw: 5 }); if (t > T.verrueckter) { ctx.save(); ctx.globalAlpha = ramp(t, T.verrueckter, T.verrueckter + 0.6); ell(540, 850, 30, 34, "#0a080a", { lw: 0 }); rect(512, 880, 56, 60, "#0a080a", { lw: 0 }); ctx.restore(); }
  view(0, -560, 1.0); menge(t, 6, { s0: 0.4, ds: 0.2 }); grusel(t, [[540, 840, 360], [120, 860]]); });
// --- s7: Ärzte – Blut zu heiß ---
S(T.s7, T.s8, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); taenzer(t, 250, MA[3], { seed: 4, s: 0.85 }); person(t, -220, ARZT, { turn: 0.4, look: [0.5, 0], smile: 0, seed: 6, pose: (c) => { c.armR = { a: 1.6, b: 0.3, h: "open" }; } });
  screen(); if (t > T.heiss) { const x = 560, y = 1020; rrect(x - 40, y - 140, 80, 50, 8, "#c8c8d0", { lw: 4 }); ell(x, y - 20, 70, 80, "#c8202a", { lw: 6 }); for (let k = 0; k < 4; k++) { const f = (t * 1.2 + k / 4) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - f); ell(x - 20 + k * 14 + Math.sin(f * 8 + k) * 12, y - 160 - f * 200, 18 + f * 20, 18 + f * 20, "#e8e8f0", { lw: 0 }); ctx.restore(); } }
  grusel(t, [[560, 1000, 380], [120, 860]]); if (t > T.tanzen7) { screen(); emoji("💃", 860, 520, 110, pop(t, T.tanzen7)); emoji("➕", 960, 440, 70, pop(t, T.tanzen7 + 0.2)); } });
// --- s8: Piç vom Stadtrat baut Bühne, Musiker ---
S(T.s8, T.s9, (t) => { altstadt(t, { sign: false }); screen(); const b = ramp(t, T.buehne - 0.2, T.buehne + 0.8); ctx.save(); ctx.translate(0, (1 - b) * 600); buehne(t); ctx.restore(); view(0, -560, 1.0);
  person(t, -300, PIC, { turn: 0.4, look: [0.5, 0], smile: 0.9, teeth: 1, seed: 3, pose: (c) => { c.armR = { a: 2.4, b: 0.4, h: "open" }; } }); screen(); for (let k = 0; k < 3; k++) { ell(140 + k * 30, 640, 14, 14, "#ffd84a", { lw: 3 }); } ell(165, 630, 56, 6, "rgba(0,0,0,0)", { lw: 0 });
  if (t > T.musiker) { view(0, -560, 1.0); person(t, 150, MA[1], { s: 0.75, y: -330, seed: 9, turn: 0, smile: 0.2, pose: (c) => { c.armL = { a: -0.9 - 0.3 * Math.abs(Math.sin(t * 9)), b: -1.4, h: "fist" }; c.armR = { a: 0.9 + 0.3 * Math.abs(Math.sin(t * 9 + 1.5)), b: 1.4, h: "fist" }; } }); person(t, 360, MA[3], { s: 0.75, y: -330, seed: 10, turn: -0.2, smile: 0.2, pose: (c) => { c.armL = { a: -1.2, b: -1.6, h: "fist" }; c.armR = { a: 1.2, b: 1.6, h: "fist" }; } });
    screen(); ell(615, 1090, 60, 40, "#a8302a", { lw: 5 }); line([[800, 1040], [900, 960]], { lw: 10, stroke: "#c8a060" }); emoji("🎶", 760, 640, 90, pop(t, T.musiker), Math.sin(t * 4) * 0.2); }
  grusel(t, [[120, 860], [960, 880], [540, 1150, 500]]); });
// --- s9: schlimmer ---
S(T.s9, T.s10, (t) => { altstadt(t, { sign: false }); screen(); buehne(t); view(0, -560, 1.0); for (let k = 0; k < 4; k++) taenzer(t, -300 + k * 200, MA[k], { s: 0.7, y: -330, seed: k + 20, wild: 1.4 }); menge(t, 10, { s0: 0.8, ds: 0.2, w: 1300 }); grusel(t, [[540, 1150, 600], [120, 860], [960, 880]]); screen(); emoji("📈", 860, 480, 110, pop(t, T.schlimmer)); });
// --- s10: zusammengebrochen ---
S(T.s10, T.s11, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); taenzer(t, -280, MA[0], { s: 0.85, seed: 30 }); const f = ramp(t, T.zusammen, T.zusammen + 0.5); if (f < 1) taenzer(t, 160, MA[2], { seed: 31, pose: (c) => { c.lean = f * 1.4; } }); else lying(t, 60, 0, MA[2]); taenzer(t, 380, MA[4], { s: 0.8, seed: 32, y: -60 }); grusel(t, [[120, 860], [960, 880]], { tint: "#5a6090" }); });
// --- s11: zwei Theorien (Pergament) ---
S(T.s11, T.s12, (t) => { pergament(t, (t) => altstadt(t, { sign: false }), () => { for (let k = 0; k < 2; k++) { const a = pop(t, T.zwei + k * 0.3); ctx.save(); ctx.translate(330 + k * 420, 900); ctx.scale(a, a); rrect(-140, -260, 280, 520, 30, "#d8c090", { lw: 8 }); ell(0, 160, 50, 50, "#a8202a", { lw: 6 }); text(String(k + 1), 0, -40, 220, { font: "Lilita One", fill: "#3a2a1a" }); ctx.restore(); } }, (t) => { view(0, -560, 1.0); person(t, -380, MA[1], { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: -0.2, seed: 3 }); person(t, 380, MA[2], { s: 0.85, turn: -0.5, look: [-0.4, -0.5], smile: -0.2, seed: 4 }); }); grusel(t, [[540, 700, 700]]); });
// --- s12: Mutterkorn ---
S(T.s12, T.s13, (t) => { pergament(t, (t) => altstadt(t, { sign: false }), () => { aehre(380, 900, 1.3, t > T.mutterkorn); if (t > T.pilz) emoji("🍄", 760, 640, 160, pop(t, T.pilz)); if (t > T.krampf) { emoji("😵‍💫", 760, 1150, 170, pop(t, T.krampf)); } }, (t) => { view(0, -560, 1.0); person(t, -380, ARZT, { s: 0.85, turn: 0.5, look: [0.4, -0.5], smile: 0, seed: 3 }); }); grusel(t, [[540, 700, 700]]); });
// --- s13: mit Krämpfen kein tagelanges Tanzen ---
S(T.s13, T.s14, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); person(t, -230, MA[3], { seed: 40, smile: -0.8, pose: (c) => { c.armL = { a: -0.3, b: -2.2, h: "fist" }; c.armR = { a: 0.3, b: 2.2, h: "fist" }; c.tilt = 0.08 * Math.sin(t * 40); c.lean = 0.3; c.browUp = 1; } }); taenzer(t, 230, MA[0], { seed: 41 }); grusel(t); screen(); emoji("❌", 310, 560, 150, pop(t, T.wenige)); });
// --- s14: die Angst selbst – Schatten über der Menge ---
S(T.s14, T.s15, (t) => { altstadt(t, { sign: false }); screen(); const a = ramp(t, T.angst - 0.6, T.angst + 1); ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = "#05040a"; ctx.beginPath(); ctx.ellipse(540, 620, 260, 300, 0, 0, 7); ctx.fill(); ctx.fillRect(280, 620, 520, 700); ctx.restore(); if (a > 0.5) { ell(460, 600, 22, 12, "#ff2a2a", { lw: 0 }); ell(620, 600, 22, 12, "#ff2a2a", { lw: 0 }); }
  view(0, -560, 1.0); menge(t, 9, { s0: 0.6, ds: 0.3 }); grusel(t, [[120, 860], [960, 880]], { tint: "#5a5a88" }); });
// --- s15: Hunger, Krankheit, Fluch ---
S(T.s15, T.s16, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); person(t, -260, MA[1], { turn: 0.2, smile: -0.8, seed: 3, pose: (c) => { c.armR = { a: 0.9, b: 1.4, h: "open" }; c.browUp = 1; } }); person(t, 260, MA[2], { turn: -0.2, smile: -0.8, seed: 4, pose: (c) => { c.sweat = 1; c.blue = 0.5; } });
  screen(); if (t > T.hunger) { ell(380, 1050, 70, 26, "#8a6a4a", { lw: 5 }); } if (t > T.krank) emoji("🤒", 830, 560, 110, pop(t, T.krank)); if (t > T.fluch) { ctx.save(); ctx.globalAlpha = ramp(t, T.fluch, T.fluch + 0.8); ctx.fillStyle = "#05040a"; ctx.beginPath(); ctx.moveTo(540, 380); ctx.lineTo(420, 900); ctx.lineTo(660, 900); ctx.closePath(); ctx.fill(); ell(540, 420, 60, 70, "#05040a", { lw: 0 }); ell(520, 430, 8, 5, "#ff2a2a", { lw: 0 }); ell(560, 430, 8, 5, "#ff2a2a", { lw: 0 }); ctx.restore(); }
  grusel(t); });
// --- s16: Kopf übernimmt den Körper – Marionettenfäden ---
S(T.s16, T.s17, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); const c = taenzer(t, 0, MA[4], { seed: 50, s: 1.1 }); screen(); const a = ramp(t, T.kopf - 0.3, T.kopf + 0.6); ctx.save(); ctx.globalAlpha = a; for (const [x, y] of [[330, 1060], [750, 1060], [450, 1560], [630, 1560], [540, 720]]) line([[540 + (x - 540) * 0.3, 280], [x + Math.sin(t * 5 + x) * 30, y]], { lw: 3, stroke: "#e8e8f0" }); rect(340, 260, 400, 30, "#4a2a1a", { lw: 4 }); ctx.restore(); grusel(t, [[120, 860], [960, 880], [540, 280, 300]]); });
// --- s17: Massenhysterie breitet sich aus ---
S(T.s17, T.s18, (t) => { altstadt(t, { sign: false }); screen(); const pts = []; for (let i = 0; i < 26; i++) pts.push([100 + hash(i, 41) * 880, 1100 + hash(i, 42) * 700]); const R = ramp(t, T.massen - 0.3, T.virus + 1) * 900;
  for (let i = 0; i < 26; i++) for (let j = i + 1; j < 26; j++) { const [a, b] = [pts[i], pts[j]]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 200) line([a, b], { lw: 3, stroke: Math.hypot(a[0] - 540, a[1] - 1450) < R ? "#c8202a" : "#5a5a6a" }); }
  view(0, -560, 1.0); for (let i = 0; i < 26; i++) { const [x, y] = pts[i], inf = Math.hypot(x - 540, y - 1450) < R; const wx = x - 540, wy = (y - 1520); if (inf) taenzer(t, wx, MA[i % 5], { s: 0.35, y: wy, seed: i + 60 }); else person(t, wx, MA[i % 5], { s: 0.35, y: wy, seed: i + 60, smile: 0 }); } grusel(t); });
// --- s18: Kapelle in den Bergen, Tanz hört auf ---
S(T.s18, T.s19, (t) => { const k = ramp(t, T.wochen - 0.5, T.s19) * 0.7; berge(t, k); view(0, -560, 1.0); for (let i = 0; i < 5; i++) { const d = i * 90; person(t, 320 - i * 140 + (t - T.s18) * 30, MA[i], { s: 0.55, y: -200 - i * 15, seed: i + 70, turn: 0.4, smile: 0, pose: (c) => walkPose(c, t + i, 0.5, 0.6) }); } grusel(t, [[730, 820, 300]], { tint: k > 0.3 ? "#b8a8b0" : "#6a74a8" }); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { altstadt(t, { sign: false }); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); grusel(t, [[120, 860], [960, 880], [540, 1100, 600]]); });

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
