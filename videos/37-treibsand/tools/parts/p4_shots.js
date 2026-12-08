// ===== Shots Video 37: Was passiert, wenn du in Treibsand trittst? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, ZM = 1, ROT = 0, HAND = 0.35, BRE = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const jolt = (t, t0, d = 0.6, a = 2) => (t >= t0 && t < t0 + d ? a * (1 - (t - t0) / d) : 0);
const cy = (hy, z) => hy + 310 / z;
const PUNCH = [T.pudding, T.zack, T.beton, T.fluessig, T.sackt, T.auto, T.huefte, T.flut, T.erste, T.zweite, T.genau, T.schuh];
const FACE = -306 + GY - 220;
// eingesunkene Figur: d = Tiefe in px (0 = steht)
function sunk(t, x, d, o = {}) { const c = ich(t, x, GY + d, 1, o); mudFront(t, x, 230, o.wob ?? 0.4); return c; }

// --- Hook: festgesteckt ---
S(0, T.s1, (t, lt) => { wattPOV(t, { hz: 640, legs: 0.85, flood: 0.35 }); screen(); povArm(-1, 330 + Math.sin(t * 7) * 25, 1300, "open", JACKET); povArm(1, 750 - Math.sin(t * 7) * 25, 1300, "open", JACKET); HAND = 2.2; SHAKE = 0.7 + jolt(t, 1.0, 0.5, 1.4); BRE = 2.2; WHITE = flash(t, 0, 0.3, 0.8); });
// --- Nordsee, Ebbe ---
S(T.s1, T.x1, (t, lt) => { head(t, [[T.s1, -500, cy(FACE, 0.5), 0.5], [T.x1, 200, cy(FACE, 0.6), 0.6]]); wattSide(t); const u = (t - T.s1) * 120; ich(t, -300 + u, GY, 1, { walk: 0.8, turn: 1, smile: 0.6 }); kumpel(t, 0 + u, GY + 10, 1, { walk: 0.8, turn: 1, look: [0.4, 0], smile: 0.7 }); HAND = 0.4; });
S(T.x1, T.s2, (t, lt) => { head(t, [[T.x1, 300, cy(FACE, 1.2), 1.2], [T.s2, 330, cy(FACE, 1.3), 1.3]]); wattSide(t); kumpel(t, 380, GY + 10, 1, { turn: -0.4, smile: 0.9, teeth: 1, pose: (c) => { c.armR = { a: 2.3, b: 0.5, h: "point" }; } }); ich(t, -40, GY, 1, { turn: 0.5, look: [0.4, 0] }); HAND = 0.5; });
S(T.s2, T.s3, (t, lt) => { const sink = ramp(t, T.schritt + 0.3, T.pudding + 0.5); wattPOV(t, { hz: 680 }); povFeet(t, sink > 0 ? 0 : 1, sink); if (t > T.pudding - 0.2) { screen(); for (let k = 0; k < 3; k++) { const u = (t * 1.2 + k / 3) % 1; ell(690, 1880, 200 * (1 + u), 50 * (1 + u), null, { lw: 5 * (1 - u) + 0.01, stroke: "#4a3e34" }); } }
  HAND = 0.6 + sink; SHAKE = jolt(t, T.pudding - 0.1, 0.6, 1.2); BRE = 0.6 + sink; if (t > T.pudding) comic("🍮", 830, 620, 130, 0.08, pop(t, T.pudding)); });
S(T.s3, T.s4, (t, lt) => { const d = lerp(0, 200, eout(ramp(t, T.zack - 0.05, T.zack + 0.35))) + lerp(0, 50, ramp(t, T.zack + 0.4, T.s4)); head(t, [[T.s3, 0, cy(FACE + 200, 1.05), 1.05], [T.s4, 0, cy(FACE + 250, 1.2), 1.2]]); wattSide(t);
  sunk(t, 0, d, { pose: panicArms(t), brow: 1, smile: -0.7, mo: 0.6, open: 1.3, sweat: 1, wob: 1 }); kumpel(t, 420, GY + 10, 1, { turn: -0.6, brow: 1, smile: -0.5, look: [-0.5, 0.2], pose: (c) => { c.armL = { a: -1.2, b: -0.6, h: "open" }; } }); HAND = 1.6; SHAKE = jolt(t, T.zack, 0.6, 2); BRE = 2; });
S(T.s4, T.s5, (t, lt) => { wattPOV(t, { hz: 520, legs: 0.6 }); screen(); const p = Math.abs(Math.sin((t - T.bein4) * 8)); povArm(-1, 400, 1320 - p * 40, "fist", JACKET); povArm(1, 690, 1320 - p * 40, "fist", JACKET); HAND = 2; SHAKE = t > T.bein4 ? 0.9 : 0.3; BRE = 2.4; if (t > T.beton) comic("🧱", 840, 560, 140, 0.08, pop(t, T.beton)); });
S(T.s5, T.s6, (t, lt) => { grains(t, ramp(t, T.fluessig - 0.3, T.fluessig + 0.2) * (1 - ramp(t, T.sackt - 0.2, T.sackt + 0.2)), ramp(t, T.sackt - 0.2, T.sackt + 0.5)); HAND = 0.15; });
S(T.s6, T.s7, (t, lt) => { carLift(t, eout(ramp(t, T.auto - 0.6, T.auto + 0.3))); HAND = 0.15; });
S(T.s7, T.huefte - 0.3, (t, lt) => { beakers(t, eout(ramp(t, T.s7 + 0.4, T.dicht + 0.4))); HAND = 0.15; });
S(T.huefte - 0.3, T.s8, (t, lt) => { const d = 330; head(t, [[T.huefte - 0.3, 0, cy(FACE + d, 1.1), 1.1], [T.s8, 0, cy(FACE + d, 1.2), 1.2]]); wattSide(t); sunk(t, 0, d, { brow: 0.4, smile: 0.2, pose: (c) => { c.armL = { a: -1.3, b: -0.2, h: "open" }; c.armR = { a: 1.3, b: 0.2, h: "open" }; } }); HAND = 0.6; BRE = 1; });
// --- Die Flut ---
S(T.s8, T.x2, (t, lt) => { const f = 0.08 + 0.42 * ramp(t, T.glitzert - 0.5, T.x2); wattPOV(t, { hz: lerp(700, 760, ramp(t, T.s8, T.x2)), flood: f, legs: 0.85 }); ZM = lerp(1, 1.2, eio(ramp(t, T.flut - 0.3, T.x2))); HAND = 1.4; BRE = 2; SHAKE = jolt(t, T.flut, 0.5, 1); });
S(T.x2, T.s9, (t, lt) => { head(t, [[T.x2, 500, cy(FACE, 1.15), 1.15], [T.s9, 520, cy(FACE, 1.25), 1.25]]); wattSide(t, { flood: -1800 }); kumpel(t, 560, GY + 10, 1, { turn: -0.6, brow: 0.9, smile: -0.4, mo: 0, pose: (c) => { c.armL = { a: -2.3, b: -0.4, h: "open" }; c.armR = { a: 2.3, b: 0.4, h: "open" }; } }); sunk(t, 0, 330, { brow: 1, smile: -0.6, turn: 0.4, look: [0.5, 0] }); HAND = 1; });
// --- Befreiung ---
S(T.s9, T.s10, (t, lt) => { head(t, [[T.s9, 0, cy(FACE + 330, 1.0), 1.0], [T.s10, 0, cy(FACE + 330, 1.1), 1.1]]); wattSide(t, { flood: lerp(-1700, -1300, ramp(t, T.s9, T.s10)) }); const w = Math.sin(t * 5);
  sunk(t, w * 6, 330, { wob: 1, brow: 0.6, smile: -0.2, pose: (c) => { c.armL = { a: -1.2, b: -0.3, h: "open" }; c.armR = { a: 1.2, b: 0.3, h: "open" }; c.lean = 0.05 * w; } }); if (t > T.wasser9) for (let k = 0; k < 4; k++) flatEll(-140 + k * 90, GY + 10, 40, 10, "#9ab8cc", 0.8 * ramp(t, T.wasser9, T.wasser9 + 0.5)); HAND = 0.8; BRE = 1.4; });
S(T.s10, T.s11, (t, lt) => { const l = eio(ramp(t, T.lehnst, T.treiben)); head(t, [[T.s10, -60, cy(FACE + 330, 0.95) + 60, 0.95], [T.s11, -120, cy(FACE + 330, 0.95) + 140, 0.95]]); wattSide(t, { flood: lerp(-1300, -1000, ramp(t, T.s10, T.s11)) });
  sunk(t, 0, lerp(330, 290, l), { pose: (c) => { c.lean = -1.15 * l; c.armL = { a: -1.6 - l * 0.4, b: 0, h: "open" }; c.armR = { a: 1.6, b: 0, h: "open" }; }, brow: 0.4, smile: 0, look: [0, -0.4] }); HAND = 0.7; BRE = 1.2; });
S(T.s11, T.s12, (t, lt) => { const a = eio(ramp(t, T.erste - 0.6, T.erste + 0.4)), b = eio(ramp(t, T.zweite - 0.6, T.zweite + 0.3)); head(t, [[T.s11, -120, cy(FACE + 330, 0.95) + 140, 0.95], [T.s12, -160, cy(FACE + 330, 0.95) + 140, 0.95]]); wattSide(t, { flood: lerp(-1000, -800, ramp(t, T.s11, T.s12)) });
  sunk(t, 0, 290 - 120 * b, { sp: SOCK, pose: (c) => { c.lean = -1.15; c.armL = { a: -2.0, b: 0, h: "open" }; c.armR = { a: 1.6, b: 0, h: "open" }; c.legL = { a: -0.3 - 1.0 * a, b: 0.6 * a }; c.legR = { a: 0.1 - 0.9 * b, b: 0.5 * b }; }, brow: 0.2, smile: 0.4 * b, look: [0, -0.4] }); HAND = 0.6; BRE = 1.2; if (t > T.zweite) comic("🧦", 260, -260, 110, 0.1, pop(t, T.zweite)); });
S(T.s12, T.genau, (t, lt) => { const u = ramp(t, T.s12, T.genau); head(t, [[T.s12, -300, cy(FACE + 120, 0.8), 0.8], [T.genau, -700, cy(FACE + 120, 0.8), 0.8]]); wattSide(t, { flood: -800 + 300 * u }); ich(t, lerp(-100, -700, u), GY + 120, 1, { sp: SOCK, pose: (c) => { c.lean = -1.45; c.armL = { a: -2.4 + Math.sin(t * 6) * 0.4, b: 0, h: "open" }; c.armR = { a: 2.6, b: 0, h: "open" }; c.hop = -40; }, brow: 0.5, smile: 0 }); shoeInMud(0, GY + 10, 1.2); HAND = 0.8; BRE = 1.6; });
S(T.genau, T.s13, (t, lt) => { const u = ramp(t, T.genau, T.wasser12 + 0.3); head(t, [[T.genau, 300, cy(FACE, 0.5), 0.5], [T.s13, 200, cy(FACE, 0.55), 0.55]]); wattSide(t, { flood: lerp(-300, 900, eio(u)) }); shoeInMud(0, GY + 10, 1.2);
  ich(t, 750, GY - 100, 1, { sp: SOCK, turn: -0.5, look: [-0.5, 0], brow: 0.8, mo: 0.4, open: 1.3 }); kumpel(t, 1000, GY - 100, 1, { turn: -0.5, brow: 0.8, smile: -0.2, open: 1.3 }); HAND = 0.5; BRE = 1; });
// --- Sicher ---
S(T.s13, T.x3, (t, lt) => { head(t, [[T.s13, 100, cy(FACE, 0.75), 0.75], [T.x3, 150, cy(FACE, 0.82), 0.82]]); wattSide(t, { evening: 0.6, flood: 2000 }); ctx.fillStyle = "#c8b48a"; ctx.fillRect(-6000, -10, 12000, 3000); signPost(520, GY - 10);
  ich(t, -150, GY, 1, { sp: SOCK, turn: 0.3, smile: 0.3, brow: 0.5, look: [0.3, 0] }); kumpel(t, 200, GY + 10, 1, { turn: -0.4, smile: 0.6 }); HAND = 0.35; });
S(T.x3, T.s16, (t, lt) => { head(t, [[T.x3, 200, cy(FACE, 1.2), 1.2], [T.s16, 220, cy(FACE, 1.3), 1.3]]); wattSide(t, { evening: 0.7, flood: 2000 }); ctx.fillStyle = "#c8b48a"; ctx.fillRect(-6000, -10, 12000, 3000);
  kumpel(t, 200, GY + 10, 1, { turn: -0.5, smile: 0.9, teeth: 1, pose: (c) => { c.armL = { a: -1.6, b: -0.5, h: "point" }; } }); if (t > T.schuh) { screen(); ctx.save(); ctx.translate(820, 520); const a = pop(t, T.schuh); ctx.scale(a, a); ell(0, 0, 170, 170, "#5a8ab0", { lw: 7 }); shoeInMud(0, 0, 1.4); ctx.restore(); } HAND = 0.35; });
S(T.s16, T.ende + 1, (t, lt) => { head(t, [[T.s16, 0, cy(FACE, 0.6), 0.6], [T.ende, 0, cy(FACE, 0.55), 0.55]]); wattSide(t, { evening: 0.85, flood: 2000 }); ctx.fillStyle = "#c8b48a"; ctx.fillRect(-6000, -10, 12000, 3000); const u = (t - T.s16) * 90;
  ich(t, -200 - u, GY, 1, { sp: SOCK, walk: 0.7, turn: -1, smile: 0.4 }); kumpel(t, 100 - u, GY + 10, 1, { walk: 0.7, turn: -1, smile: 0.8 }); HAND = 0.3; });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0; ZM = 1; ROT = 0; HAND = 0.35; BRE = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (TUN > 0) { const r0 = lerp(1300, 80, TUN), tg = ctx.createRadialGradient(W / 2, H / 2, r0 * 0.4, W / 2, H / 2, r0); tg.addColorStop(0, "rgba(0,0,0,0)"); tg.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H); }
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H); main.filter = HUE > 0 ? `hue-rotate(${Math.round(HUE * 160 * (0.6 + 0.4 * Math.sin(t * 2)))}deg) saturate(${1 + HUE * 0.6})` : WOB > 0 ? `blur(${(WOB * 2.5 * (0.5 + 0.5 * Math.sin(t * 3))).toFixed(1)}px)` : "none";
  { HAND *= 0.3; BRE = 0; const pk = PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.45 ? Math.exp(-(t - p) * 9) : 0), 0); ZM *= 1 + 0.16 * pk; const hx = HAND * (noise(t * 1.9, 41) * 16 + noise(t * 6.5, 43) * 5), hy = HAND * (noise(t * 1.7, 47) * 16 + noise(t * 6.1, 53) * 5) + BRE * 10 * Math.sin(t * 2 * Math.PI * (0.45 + 0.25 * BRE)), z = ZM * (1.02 + 0.02 * Math.min(1, HAND) + BRE * 0.008 * Math.sin(t * 2 * Math.PI * (0.45 + 0.25 * BRE)));
    main.translate(W / 2 + hx, H / 2 + hy); main.rotate(ROT + HAND * 0.006 * noise(t * 1.3, 59)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = Math.max(lt < 0.1 ? 1 - lt / 0.1 : 0, PUNCH.reduce((m, p) => Math.max(m, t >= p && t < p + 0.12 ? 1 - (t - p) / 0.12 : 0), 0));
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
