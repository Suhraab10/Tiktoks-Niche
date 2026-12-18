// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Piç will schnellere Erde ---
const P = (t, x, cast, o = {}) => person(t, x, cast, { seed: 3, ...o });
const PICp = (t, x, o = {}) => P(t, x, PIC, { seed: 4, ...o });
const G = (t, rot, blur) => globus(t, 780, 1120, 1, rot, { blur });
S(0, T.s1, (t) => { klasse(t); view(0, -560, 1); PICp(t, -160, { turn: 0.3, look: [0.5, 0.1], smile: 0.9, teeth: 1, pose: (c) => { c.armR = { a: 1.4, b: 0.6, h: "point" }; c.open = 0.4 + 0.4 * Math.sin(t * 9); } }); screen(); G(t, t * 0.2, 0); ebub(560, 760, 400, 200, pop(t, T.schneller0 - 0.2), -120, 200, () => { emoji("🌍", -110, 0, 100); emoji("⏩", 0, 0, 80); emoji("🏫", 110, 0, 100, pop(t, T.schule)); }); });
// --- s1: Globus-Schubs ---
S(T.s1, T.s2, (t) => { klasse(t, { night: t > T.doppelt ? 0.5 + 0.5 * Math.sin(t * 6) : 0 }); view(0, -560, 1); const p = ramp(t, T.schubs - 0.2, T.schubs + 0.1); PICp(t, -120, { turn: 0.5, look: [0.7, 0.3], smile: 0.9, teeth: 1, pose: (c) => { c.armR = { a: lerp(0.8, 1.9, p), b: 0.2, h: "open" }; c.lean = 0.1 * p; } }); screen(); const sp = t > T.schubs ? 0.2 + 30 * ramp(t, T.schubs, T.schubs + 0.8) : 0.2; G(t, t * sp, t > T.schubs ? 1 : 0); if (t > T.schubs) emoji("💨", 960, 900, 90, pop(t, T.schubs)); if (t > T.doppelt) LBL("2 × SCHNELLER", 540, 760, 100, "#ffe14a"); });
// --- s2: Frage ---
S(T.s2, T.s3, fq("Was passiert, wenn sich die Erde doppelt so schnell dreht?", (t) => { weltall(t); erde(540, 1050, 280, t * 1.2); for (let k = 0; k < 5; k++) { ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(540, 1050, 330 + k * 22, -0.5 + k * 1.3 + t * 3, 0.3 + k * 1.3 + t * 3); ctx.lineWidth = 8; ctx.strokeStyle = "#bfe6ff"; ctx.stroke(); ctx.restore(); } }));
// --- s3: 12-Stunden-Tag ---
S(T.s3, T.s4, (t) => { weltall(t); const z = t > T.zwoelf; uhr24(540, 760, 280, z ? 4 : 2, t, z ? "12 STUNDEN" : "24 STUNDEN"); if (t > T.hell) LBL("6 h ☀️", 260, 1460, 80, "#ffd84a"); if (t > T.dunkel) LBL("6 h 🌙", 820, 1460, 80, "#8ab0ff"); });
// --- s4: alles im Turbo ---
S(T.s4, T.s5, (t) => { const n = 0.5 + 0.5 * Math.sin(t * 8); klasse(t, { night: n }); view(0, -560, 1); PICp(t, 0, { look: [Math.sin(t * 8) * 0.6, 0], smile: -0.2, pose: (c) => { c.armL = { a: -1 + Math.sin(t * 16) * 0.8, b: -0.5, h: "open" }; c.armR = { a: 1 - Math.sin(t * 16) * 0.8, b: 0.5, h: "open" }; c.browUp = 1; c.open = 0.6; } }); screen(); ctx.save(); ctx.globalAlpha = 0.25 * n; ctx.fillStyle = "#0a1040"; ctx.fillRect(0, 0, W, H); ctx.restore(); if (t > T.turbo) { emoji("⏩", 820, 760, 140, pop(t, T.turbo)); LBL("TURBO", 820, 620, 90, "#ff5a3a"); } });
// --- s5: 1.600 → 3.300 km/h ---
S(T.s5, T.s6, (t) => { weltall(t); erde(540, 1750, 520, t * 0.6, { shade: 0 }); const v = t < T.waeren ? 1670 * ramp(t, T.s5 + 0.1, T.rast + 0.5) : lerp(1670, 3340, ramp(t, T.waeren - 0.2, T.waeren + 0.8)); tacho(540, 700, 300, v, 4000); if (t > T.waeren) emoji("🔥", 860 + Math.sin(t * 30) * 5, 420, 100, pop(t, T.waeren + 0.5)); });
// --- s6: Teaser Wasser ---
S(T.s6, T.s7, (t) => { haeuser(t, lerp(1500, 1100, ramp(t, T.s6, T.s7))); emoji("😨", 860, 560, 120, pop(t, T.wasser)); if (t > T.wasser) emoji("🌊", 260, 560, 140, pop(t, T.wasser)); });
// --- s7: leichter am Äquator ---
S(T.s7, T.s8, (t) => { klasse(t); view(0, -560, 1); const l = ramp(t, T.leichter - 0.2, T.leichter + 0.8); PICp(t, -60, { y: -70, look: [0.3, 0.6], smile: lerp(0, 0.9, l), pose: (c) => { c.browUp = l; } }); screen(); waage(480, 1450, (60 - 0.7 * l).toFixed(1) + " kg"); if (t > T.leichter) emoji("🪶", 820, 760, 110, pop(t, T.leichter)); if (t > T.prozent) LBL("– 1 %", 820, 600, 100, "#2ac85a"); });
// --- s8: auch fürs Wasser ---
S(T.s8, T.s9, (t) => { weltall(t); erde(540, 900, 300, t * 0.8); for (const s of [-1, 1]) { const f = (t * 1.2) % 1; ctx.save(); ctx.globalAlpha = 1 - f; emoji(s < 0 ? "⬅️" : "➡️", 540 + s * (370 + f * 80), 900, 90); ctx.restore(); } if (t > T.meere) { emoji("🌊", 300, 1400, 120, pop(t, T.meere)); emoji("🌊", 780, 1400, 120, pop(t, T.meere + 0.15)); } });
// --- s9: Ozeane türmen sich am Äquator ---
S(T.s9, T.s10, (t) => { weltall(t); const b = ramp(t, T.aequator9 - 0.3, T.tuermen + 0.4); ctx.save(); ctx.globalAlpha = 0.85; ell(540, 900, 300 + 120 * b, 300 - 10 * b, "#2a7ad8", { lw: 6, stroke: "#bfe6ff" }); ctx.restore(); erde(540, 900, 290, t * 0.8, { shade: 0.3 }); if (t > T.aequator9) { line([[120, 900], [960, 900]], { lw: 5, stroke: "#ffe14a" }); LBL("Äquator", 540, 520, 80, "#ffe14a"); } if (t > T.tuermen) { emoji("⬆️", 120, 760, 80, pop(t, T.tuermen)); emoji("⬆️", 960, 760, 80, pop(t, T.tuermen)); } });
// --- s10: Brasilien, Indonesien überflutet ---
S(T.s10, T.s11, (t) => { haeuser(t, lerp(1420, 980, ramp(t, T.ueberflutet - 0.6, T.ueberflutet + 1))); if (t > T.brasilien) emoji("🇧🇷", 300, 420, 140, pop(t, T.brasilien)); if (t > T.indonesien) emoji("🇮🇩", 780, 420, 140, pop(t, T.indonesien)); if (t > T.ueberflutet) emoji("🛟", 540 + Math.sin(t * 2) * 40, 1000, 110); });
// --- s11: Pole – neues Land ---
S(T.s11, T.s12, (t) => { weltall(t); const nl = ramp(t, T.land - 0.4, T.land + 0.8); erde(540, 1000, 340, t * 0.6, { newland: nl }); if (t > T.polen) { LBL("NORDPOL", 540, 520, 76, "#ffffff"); emoji("⬇️", 540, 600, 60); } if (t > T.land) { emoji("🐧", 420, 650, 90, pop(t, T.land)); emoji("🏝️", 680, 640, 90, pop(t, T.land + 0.2)); LBL("neues Land!", 540, 1520, 90, "#c8a86a"); } });
// --- s12: Winde und Stürme ---
S(T.s12, T.s13, (t) => { haeuser(t, 2100); view(0, -560, 1); PICp(t, -40, { turn: -0.2, look: [-0.5, 0], smile: -0.6, pose: (c) => { c.lean = -0.25; c.armL = { a: -2.2, b: -0.6, h: "open" }; c.armR = { a: 2.6, b: 1.6, h: "open" }; c.browUp = 1; c.open = 0.6; } }); screen(); const a = t > T.winde ? 1 : 0.3; for (let i = 0; i < 24; i++) { const f = (t * 1.5 + hash(i, 91)) % 1; ctx.save(); ctx.globalAlpha = a * Math.sin(f * Math.PI) * 0.8; line([[W - f * 1300, 300 + hash(i, 92) * 1200], [W - f * 1300 + 140, 300 + hash(i, 92) * 1200]], { lw: 6, stroke: "#ffffff" }); ctx.restore(); } if (t > T.stuerme) emoji("🌪️", 860, 620, 160, pop(t, T.stuerme)); });
// --- s13: Hurrikans ---
S(T.s13, T.s14, (t) => { weltall(t); erde(540, 960, 420, t * 0.4, { shade: 0.2 }); ctx.save(); ctx.globalAlpha = 0.9 * ramp(t, T.s13, T.hurrikans); spiral(560, 900, 220, t * 3, "#ffffff"); spiral(560, 900, 150, t * 3 + 1, "#e8f0ff"); ctx.restore(); if (t > T.hurrikans) emoji("🌀", 860, 460, 130, pop(t, T.hurrikans)); });
// --- s14: früher schneller ---
S(T.s14, T.s15, (t) => { weltall(t); erde(540, 960, 300, t * 1.5, { hot: 0.15 }); if (t > T.frueher) { emoji("🦕", 300, 520, 140, pop(t, T.frueher)); emoji("⏪", 780, 520, 120, pop(t, T.frueher + 0.2)); LBL("FRÜHER", 540, 1460, 100, "#ffe14a"); } });
// --- s15: 19 Stunden, Mond bremst ---
S(T.s15, T.s16, (t) => { weltall(t); const br = t > T.mond15; erde(380, 760, 220, t * (br ? 0.6 : 1.4)); if (t > T.stunden15) LBL("Tag = 19 h", 380, 1060, 90, "#ffe14a"); mond(860, 520, 80, ramp(t, T.mond15 - 0.5, T.mond15)); if (br) { ctx.save(); ctx.setLineDash([20, 14]); line([[600, 700], [790, 560]], { lw: 8, stroke: "#bfe6ff" }); ctx.restore(); emoji("🛑", 860, 720, 90, pop(t, T.mond15 + 0.2)); LBL("bremst", 860, 360, 70, "#bfe6ff"); } });
// --- s16: 17× – schweben ---
S(T.s16, T.s17, (t) => { klasse(t); const f = ramp(t, T.schweben - 0.3, T.schweben + 1.2); view(0, -560, 1); PICp(t, -40, { y: -260 * f + Math.sin(t * 2) * 20 * f, look: [0, -0.5], smile: 0.9, teeth: 1, pose: (c) => { c.armL = { a: -2.4, b: -0.3, h: "open" }; c.armR = { a: 2.4, b: 0.3, h: "open" }; c.legL = { a: -0.4, b: 0.6 }; c.legR = { a: 0.3, b: 0.5 }; } }); screen(); for (let k = 0; k < 3; k++) emoji(["📚", "✏️", "🎒"][k], 220 + k * 320, 1400 - 500 * f - k * 60 + Math.sin(t * 2 + k) * 20, 90); if (t > T.siebzehn) LBL("17 × schneller", 540, 1640, 100, "#ffe14a"); });
// --- s17: anderthalb Stunden ---
S(T.s17, T.s18, (t) => { weltall(t); uhr24(540, 760, 280, 30, t, "≈ 1,5 STUNDEN"); if (t > T.anderthalb) emoji("😵‍💫", 860, 380, 110, pop(t, T.anderthalb)); });
// --- s18: Piç – halb so viel Schlaf ---
S(T.s18, T.s19, (t) => { klasse(t, { night: 0.5 + 0.5 * Math.sin(t * 4) }); view(0, -560, 1); PICp(t, -40, { look: [0, 0.6], smile: -0.6, pose: (c) => { c.eyeS = 0.9; c.tilt = 0.25; c.armL = { a: -0.3, b: -0.2, h: "open" }; } }); screen(); rect(240, 1260, 600, 40, "#a8744a", { lw: 6 }); for (let k = 0; k < 3; k++) { const f = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - f; text("Z", 700 + f * 120, 820 - f * 260, 50 + 40 * f, { font: "Lilita One", fill: "#ffffff", stroke: "#1a2450", sw: 10 }); ctx.restore(); } if (t > T.schulstunden) emoji("📚", 260, 760, 110, pop(t, T.schulstunden)); if (t > T.schlaf) stamp("½ SCHLAF", 540, 560, pop(t, T.schlaf)); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { klasse(t); view(0, -560, 1); PICp(t, -160, { smile: 1, teeth: 1, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); G(t, t * 0.3, 0); });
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
