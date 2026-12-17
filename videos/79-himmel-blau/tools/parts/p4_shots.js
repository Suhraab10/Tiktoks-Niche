// ===== Shots Video 78: Warum ist der Himmel blau? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: blauer Himmel → schwarzes All ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.25, 0.7); SHAKE = flash(t, 0.05, 0.4, 0.6);
  if (t < T.weltall0 - 0.1) { head(t, [[0, -150, -600, 1.0], [T.weltall0, -150, -640, 1.3]]); bgPark(); kid(t, -150, 0, 1, { turn: 0, look: [0.1, -1], smile: 0, browUp: 1, open: 1.2, pose: (c) => { c.armR = { a: 2.8, b: 0.2, h: "open" }; } }); screen(); comic("WARUM BLAU? 🤔", 540, 640, 100, -0.05, pop(t, 0.2), "#3ac8ff"); }
  else { spaceBg(t); sunG(780, 520, 90, t); earthArc(); screen(); comic("HIER SCHWARZ?! 🌌", 540, 640, 84, 0.04, pop(t, T.weltall0), "#ffffff"); WHITE = Math.max(WHITE, flash(t, T.weltall0, 0.3, 0.6)); } });
// --- s1: weißes Licht = versteckter Regenbogen ---
S(T.s1, T.s2, (t) => { screen(); ctx.fillStyle = "#0b1030"; ctx.fillRect(0, 0, W, H); stars(t, 60); sunG(220, 420, 110, t); const u = eio(ramp(t, T.s1, T.s1 + 0.6)); beam(220, 420, lerp(220, 560, u), lerp(420, 900, u), "#ffffff", 46);
  if (t > T.regen1) { const v = eio(ramp(t, T.regen1, T.regen1 + 0.5)); RB.forEach((c, k) => beam(560, 900, lerp(560, 1080, v), lerp(900, 960 + (k - 2.5) * 110, v), c, 34)); }
  screen(); comic("WEISS? 🤍", 540, 640, 100, -0.04, pop(t, T.weiss1), "#ffffff"); if (t > T.regen1) comic("🌈 VERSTECKT!", 540, 1540, 90, 0.04, pop(t, T.regen1), "#ffe14a"); });
// --- s2: Farben mischen = Weiß ---
S(T.s2, T.s3, (t) => { screen(); ctx.fillStyle = "#14182a"; ctx.fillRect(0, 0, W, H); const C = [["#ff4a4a", T.rot], ["#ffe14a", T.gelb], ["#5ad86a", T.gruen], ["#3a8aff", T.blau2]]; const m = eio(ramp(t, T.weiss2 - 0.4, T.weiss2 + 0.2));
  C.forEach(([c, tt], k) => { const a = pop(t, tt); if (a <= 0) return; const x = lerp(180 + k * 240, 540, m); ctx.save(); ctx.globalCompositeOperation = "lighter"; ell(x, 860, 150 * a, 150 * a, c, { lw: 0 }); ctx.restore(); });
  if (m > 0.9) { ell(540, 860, 170, 170, "#ffffff", { lw: 6 }); sparkles(540, 860, 220, t); comic("= WEISS ✨", 540, 1540, 100, 0.04, pop(t, T.weiss2), "#ffffff"); } });
// --- s3: Prisma ---
S(T.s3, T.s4, (t) => { screen(); ctx.fillStyle = "#101428"; ctx.fillRect(0, 0, W, H); const u = eio(ramp(t, T.s3, T.prisma)); beam(0, 1000, lerp(0, 430, u), lerp(1000, 940, u), "#ffffff", 40);
  if (u >= 1) { const v = eio(ramp(t, T.prisma, T.prisma + 0.6)); RB.forEach((c, k) => beam(600, 930, lerp(600, 1080, v), lerp(930, 700 + k * 100, v), c, 30)); } prism(540, 940, 1.3); comic("🔺 PRISMA", 540, 560, 100, -0.04, pop(t, T.prisma), "#9ad8ff"); });
// --- s4: Licht fliegt zur Erde ---
S(T.s4, T.s5, (t) => { spaceBg(t); sunG(160, 300, 80, t); const u = eio(ramp(t, T.s4, T.s4 + 0.9)); beam(160, 300, lerp(160, 620, u), lerp(300, 1220, u), "#ffffff", 26); earthArc(t > T.luft4 ? "rgba(150,215,255,0.95)" : "rgba(110,180,255,0.6)"); screen(); comic("🌍 LUFT!", 540, 640, 100, -0.04, pop(t, T.luft4), "#9ad8ff"); });
// --- s5: winzige Teilchen ---
S(T.s5, T.s6, (t) => { airBg(); const n = Math.floor(lerp(4, 26, ramp(t, T.s5, T.winzig + 0.6))); for (let i = 0; i < n; i++) mol(80 + hash(i, 1) * 920, 300 + hash(i, 2) * 1300, 1.1, t, i); emoji("🔍", 820, 380, 200, 1, -0.2); comic("WINZIGE TEILCHEN", 540, 1600, 84, 0.03, pop(t, T.winzig), "#3a8aff"); });
// --- s6: Teaser Mars ---
S(T.s6, T.s7, (t) => { spaceBg(t); const s = lerp(0.85, 1.1, ramp(t, T.s6, T.s7)); ell(540, 950, 300 * s, 300 * s, "#c8643a", { lw: 7 }); ell(450, 860, 60 * s, 40 * s, "#a84a2a", { lw: 0 }); ell(640, 1050, 80 * s, 50 * s, "#a84a2a", { lw: 0 });
  emoji("❓", 540, 480, 160, pop(t, T.planet6), Math.sin(t * 4) * 0.2); comic("HIMMEL ANDERSRUM?!", 540, 1500, 68, -0.04, pop(t, T.anders6), "#ffe14a"); comic("AM ENDE 👀", 540, 1650, 80, 0.04, pop(t, T.anders6 + 0.5), "#ffffff"); WHITE = flash(t, T.s6, 0.3, 0.6); });
// --- s7: Flipper ---
S(T.s7, T.s8, (t) => { airBg(); mol(540, 1000, 3, t, 1); const h = T.prallt, u = clamp((t - T.s7) / Math.max(0.1, h - T.s7)); let x, y; if (t < h) { x = lerp(0, 420, u); y = lerp(450, 960, u); } else { const v = (t - h) * 900; x = 420 + v * 0.8; y = 960 - v * 0.9; } photon(x, y, "#ffffff", 28);
  if (t > h) { comic("PLING! 💥", 540, 560, 110, -0.05, pop(t, h), "#ffe14a"); SHAKE = flash(t, h, 0.3, 0.4); } if (t > T.flipper) emoji("🕹️", 820, 1550, 150, pop(t, T.flipper)); });
// --- s8: Rot fliegt durch ---
S(T.s8, T.s9, (t) => { airBg(); for (let i = 0; i < 10; i++) mol(150 + hash(i, 5) * 780, 500 + hash(i, 6) * 900, 1.3, t, i); for (let k = 0; k < 5; k++) { const x = ((t - T.s8) * 700 + k * 260) % 1300 - 100, y = 600 + k * 180; beam(x - 160, y, x, y, "#ff4a4a", 14, 0.8); photon(x, y, "#ff4a4a", 18); } comic("ROT: EINFACH DURCH ➡️", 540, 380, 74, -0.04, pop(t, T.rot8), "#ff5a5a"); });
// --- s9: Blau wird überallhin geschleudert ---
S(T.s9, T.s10, (t) => { airBg(); for (let i = 0; i < 8; i++) { const mx = 150 + hash(i, 5) * 780, my = 500 + hash(i, 6) * 900; mol(mx, my, 1.3, t, i); for (let k = 0; k < 6; k++) { const ph = ((t - T.s9) * 1.5 + hash(i, k)) % 1, an = k * 1.05 + i, r = ph * 260; photon(mx + Math.cos(an) * r, my + Math.sin(an) * r, "#3a8aff", 12); } }
  comic("BLAU: ÜBERALL! 💥", 540, 380, 78, -0.04, pop(t, T.blau9), "#3a8aff"); SHAKE = flash(t, T.blau9, 0.3, 0.3); });
// --- s10: deshalb blau ---
S(T.s10, T.s11, (t) => { head(t, [[T.s10, -150, -650, 1.0], [T.s11, -150, -620, 1.2]]); bgPark(); for (let k = 0; k < 14; k++) { const an = -0.3 - k * 0.2, ph = (t * 0.8 + hash(k, 3)) % 1, r = lerp(1400, 300, ph); photon(-150 + Math.cos(an) * r, -650 + Math.sin(an) * r, "#3a8aff", 14); }
  kid(t, -150, 0, 1, { turn: 0, look: [0, -1], smile: 0.8, open: 1.1 }); screen(); if (t > T.deshalb) comic("DESHALB BLAU ✔", 540, 640, 90, -0.04, pop(t, T.deshalb), "#3a8aff"); });
// --- s11: abends ---
S(T.s11, T.s12, (t) => { head(t, [[T.s11, 0, -500, 0.8], [T.s12, 0, -480, 1.0]]); bgPark({ evening: true }); kid(t, -250, 0, 1, { turn: 0.4, look: [0.6, -0.3], smile: 0.6 }); screen(); comic("ABENDS? 🌇", 540, 640, 100, -0.04, pop(t, T.s11 + 0.2), "#ff8a4a"); if (t > T.flach) comic("FLACHES LICHT ↘️", 540, 1560, 80, 0.04, pop(t, T.flach), "#ffe14a"); });
// --- s12: langer Weg durch die Luft ---
S(T.s12, T.s13, (t) => { spaceBg(t); const cx = 540, cy = 2300, R = 1100, oy = cy - R; ctx.save(); ctx.globalAlpha = 0.45; ell(cx, cy, R + 260, R + 260, "#6ab8ff", { lw: 0 }); ctx.restore(); ell(cx, cy, R, R, "#2a6ad8", { lw: 6 }); emoji("🧍", 540, oy - 45, 90, 1);
  beam(540, 300, 540, oy - 100, "#ffffff", 18, 0.5); text("MITTAGS", 690, 420, 52, { font: "Nunito", weight: "900", fill: "#ffffff" });
  const u = eio(ramp(t, T.s12, T.s12 + 1.2)); beam(-100, 860, lerp(-100, 500, u), lerp(860, oy - 60, u), "#ffb46a", 22); for (let k = 1; k < 7; k++) { const f = k / 7, d = clamp((t - T.s12 - f * 1.2) * 1.5); if (d > 0) photon(lerp(-100, 540, f) + d * 40, lerp(860, oy, f) - d * 260, "#3a8aff", 12); }
  text("ABENDS", 230, 760, 52, { font: "Nunito", weight: "900", fill: "#ffb46a" }); comic("BLAU GEHT VERLOREN", 540, 1560, 76, 0.04, pop(t, T.verloren), "#3a8aff"); });
// --- s13: Sonnenuntergang ---
S(T.s13, T.s14, (t) => { head(t, [[T.s13, 300, -700, 0.7], [T.s14, 200, -650, 0.85]]); bgPark({ evening: true }); kid(t, 0, 0, 1, { turn: 0.7, look: [0.8, -0.2], smile: 1 }); screen(); comic("ROT + ORANGE 🌅", 540, 640, 96, -0.04, pop(t, T.s13 + 0.2), "#ff8a4a"); });
// --- s14: im All keine Luft ---
S(T.s14, T.s15, (t) => { spaceBg(t); sunG(850, 380, 70, t); head(t, [[T.s14, 0, -500, 0.9], [T.s15, 0, -500, 1.05]]); ctx.rotate(Math.sin(t) * 0.12); kid(t, 0, Math.sin(t * 1.5) * 30, 1, { turn: 0, look: [0, 0], smile: 0.3, browUp: 1, extra: helmet }); screen(); comic("KEINE LUFT ❌", 540, 640, 100, -0.04, pop(t, T.keine14), "#ff5a5a"); });
// --- s15: Licht nur geradeaus ---
S(T.s15, T.s16, (t) => { spaceBg(t); sunG(880, 620, 90, t); beam(880, 620, 260, 1480, "#ffffff", 12, 0.2); const ph = ((t - T.s15) * 0.9) % 1; photon(lerp(880, 260, ph), lerp(620, 1480, ph), "#ffffff", 18); emoji("👀", 230, 1530, 150, 1, 0.5);
  comic("NUR GERADEAUS ➡️", 540, 380, 84, -0.04, pop(t, T.s15 + 0.2), "#ffffff"); if (t > T.direkt) { WHITE = 0.35 * (1 - clamp((t - T.direkt) / 0.8)); comic("NUR DIREKT ☀️", 540, 1700, 80, 0.04, pop(t, T.direkt), "#ffe14a"); } });
// --- s16: Astronaut, schwarzer Himmel ---
S(T.s16, T.s17, (t) => { spaceBg(t); head(t, [[T.s16, -100, -560, 1.0], [T.s17, -100, -530, 1.2]]); sunG(450, -1150, 110, t); ground("#8a8a90", 0); for (let k = -5; k <= 5; k++) ell(k * 420 + 100, 70 + hash(k, 2) * 80, 90, 24, "#6a6a70", { lw: 4 });
  kid(t, -150, 0, 1, { turn: 0.2, look: [0.5, -0.6], smile: 0.6, extra: helmet }); screen(); comic("PECHSCHWARZ! 🌑", 540, 640, 86, -0.04, pop(t, T.astro), "#ffffff"); });
// --- s17: Mars ---
S(T.s17, T.s18, (t) => { const d = eio(ramp(t, T.blau17 - 0.7, T.blau17)); marsScene(t, d); comic(d < 0.5 ? "MARS: ORANGE 🟠" : "ABENDS: BLAU 🔵", 540, 520, 80, -0.04, pop(t, d < 0.5 ? T.mars : T.blau17 - 0.3), d < 0.5 ? "#ff9a4a" : "#7ac8ff"); });
// --- s18: Staub ---
S(T.s18, T.s19, (t) => { marsScene(t, 0.25); screen(); ctx.save(); for (let k = 0; k < 90; k++) { const x = (hash(k, 1) * 1300 + t * (80 + 120 * hash(k, 2))) % 1300 - 100, y = 200 + hash(k, 3) * 1100 + Math.sin(t * 2 + k) * 30; ctx.globalAlpha = 0.6; ell(x, y, 6 + 8 * hash(k, 4), 6 + 8 * hash(k, 4), "#d88a5a", { lw: 0 }); } ctx.restore(); comic("FEINER STAUB 🌪️", 540, 520, 96, -0.04, pop(t, T.staub), "#ffcf9a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); bgPark(); kid(t, -150, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); sparkles(-150, -900, 220, t); });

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
  const BD = (sh.b - sh.a) / Math.max(1, Math.round((sh.b - sh.a) / 1.8)), bk = Math.floor(lt / BD), bu = (lt - bk * BD) / BD, [fx, fy] = sh.f || [540, 900];
  const FR = [[1, 0, 0, 0], [1.24, -0.035, 70, 0], [1.1, 0.03, 0, -60], [1.34, 0, -70, 20], [1.16, -0.025, 0, 50]][(bk + SHOTS.indexOf(sh)) % 5], bz = FR[0] * (1 + 0.06 * bu), pnx = (bu - 0.5) * FR[2], pny = (bu - 0.5) * FR[3], ca = bz * Math.cos(FR[1]), sa = bz * Math.sin(FR[1]);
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
    { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { const tz = ty === 1 ? 1.4 - 0.4 * te : ty === 2 ? 1.45 - 0.45 * te : 1.2 - 0.2 * te, tr = ty === 2 ? (1 - te) * 0.22 * (si % 8 < 4 ? 1 : -1) : 0; main.translate(W / 2, H / 2); main.rotate(tr); main.scale(tz, tz); main.translate(-W / 2, -H / 2); } }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); // Übergang am Shot-Anfang: Wischer / Zoom-Stoß / Dreh / Kran – im Wechsel
  { const si = SHOTS.indexOf(sh), tu = clamp(lt / 0.34), te = 1 - Math.pow(1 - tu, 3), ty = si % 4; if (si > 0 && tu < 1) { main.save(); main.globalAlpha = 0.3; for (const k of [-2, -1, 1, 2]) { if (ty === 0) main.drawImage(buf, k * 70 * (1 - te), 0); else if (ty === 3) main.drawImage(buf, 0, k * 90 * (1 - te)); else { const z = 1 + k * 0.05 * (1 - te); main.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } } main.restore(); } } main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const blt = lt - bk * BD, cut = blt < 0.1 ? 1 - blt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
