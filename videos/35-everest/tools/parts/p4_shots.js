// ===== Shots Video 35: Was passiert, wenn du ohne Sauerstoff auf dem Mount Everest stehst? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const cy = (hy, z) => hy + 310 / z; // Kamera-y, damit ein Gesicht bei Welt-y hy auf ~650 px liegt
const FACE = -306, FACE_SIT = -626;
const hug = (c) => { c.armL = { a: 0.5, b: 1.9, h: "fist" }; c.armR = { a: -0.5, b: -1.9, h: "fist" }; };
const SNOWY = { ...CAST.ich, hair: "#c8ccd4" };

// --- Hook: Flash-Forward auf den Gipfel ---
S(0, T.s1, (t, lt) => { summitPOV(t, { hz: lerp(1100, 950, ramp(t, 0, T.s1)) }); screen(); const wob = Math.sin(t * 9) * 20; povArm(1, 780 + wob, 1250, "fist", HOOD); chips(800 + wob, 1150, 1.2, 0.2 + Math.sin(t * 8) * 0.1);
  breath(430, 1150, t, 0.2, 1.3); snowWind(t, 1); SHAKE = 0.25; });
// --- Samstagabend auf dem Sofa ---
S(T.s1, T.x1, (t, lt) => { sofaPOV(t); screen(); chips(330, 1330, 1.3, -0.15); povArm(-1, 300, 1420, "fist", HOOD); const u = (Math.sin((t - T.s1) * 3) + 1) / 2; povArm(1, lerp(760, 600, u), lerp(1500, 1150, u), "fist", HOOD); ell(lerp(740, 590, u), lerp(1440, 1100, u), 26, 18, "#f0c060", { lw: 3 }); });
S(T.x1, T.s2, (t, lt) => { head(t, [[T.x1, 200, cy(FACE_SIT, 1.25), 1.25], [T.s2, 230, cy(FACE_SIT, 1.35), 1.35]]); livingRoom(t, { night: 1 });
  ich(t, -280, -100, 1, { pose: sit, turn: 0.3, look: [0.4, 0], smile: 0.1 }); kumpel(t, 260, -100, 1, { pose: (c) => { sit(c); c.armR = { a: 1.5 + 0.2 * Math.sin(t * 5), b: 1.2, h: "point" }; }, smile: 0.8, teeth: 1, brow: 0.3 }); sofaFront([[-280, CAST.ich], [260, KUMPEL]]); chips(-150, -380, 0.6, 0.2); });
S(T.s2, T.ruck + 0.12, (t, lt) => { head(t, [[T.s2, -280, cy(FACE_SIT, 1.4), 1.4], [T.ruck, -280, cy(FACE_SIT, 1.6), 1.6]]); livingRoom(t, { night: 1 }); ich(t, -280, -100, 1, { pose: sit, turn: 0.2, smile: 0.3, look: [0.3, 0] }); sofaFront([[-280, CAST.ich]]); WHITE = flash(t, T.ruck - 0.05, 0.25, 0.9) ; SHAKE = t > T.ruck - 0.05 ? 2 : 0; });
// --- Auf dem Gipfel ---
S(T.ruck + 0.12, T.s3, (t, lt) => { summitPOV(t, { hz: lerp(1900, 900, eout(ramp(t, T.ruck + 0.12, T.gipfel + 0.4))) }); snowWind(t, 0.7); WHITE = flash(t, T.ruck + 0.12, 0.5, 1);
  if (t > T.hoehe + 1.2) comic("🏔️", 860, 700, 120, 0.08, pop(t, T.hoehe + 1.2)); });
S(T.s3, T.jogging - 0.15, (t, lt) => { head(t, [[T.s3, 0, cy(FACE, 0.62), 0.62], [T.wind, 0, cy(FACE, 0.85), 0.85], [T.jogging, 30, cy(FACE, 1.0), 1.0]]); summitSide(t, { wind: 1.6 });
  ich(t, Math.sin(t * 40) * 3, 220, 1, { pose: hug, brow: 0.8, smile: -0.6, open: 0.8, wind: 1, look: [-0.3, 0] }); breath(40, -330, t, T.s3, 0.8); snowWind(t, 1, 1.5); });
S(T.jogging - 0.15, T.s4, (t, lt) => { head(t, [[T.jogging - 0.15, 0, 60, 1.6], [T.s4, 0, 40, 1.8]]); summitSide(t, { wind: 1.6 }); ich(t, Math.sin(t * 40) * 3, 220, 1, { pose: hug, brow: 0.8, smile: -0.6, wind: 1 });
  comic("👖❄️", 230, 60, 110, -0.06, pop(t, T.jogging - 0.1)); snowWind(t, 1, 1.5); });
// --- Atmen ---
S(T.s4, T.s5, (t, lt) => { summitPOV(t, { hz: 900 }); screen(); povArm(-1, 380, 1350, "open", HOOD); povArm(1, 700, 1350, "open", HOOD); breath(470, 1000, t, T.atmest, 1.6); snowWind(t, 0.5); });
S(T.s5, T.s6, (t, lt) => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0e2a6a"); g.addColorStop(1, "#4a86c0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(290, 900); ctx.scale(pop(t, T.s5), pop(t, T.s5)); o2Jar(0, 0, "ZUHAUSE 🛋️", 21, t, "#3a9aff"); ctx.restore();
  ctx.save(); ctx.translate(790, 900); const a = pop(t, T.drittel - 0.5); ctx.scale(a, a); o2Jar(0, 0, "GIPFEL 🏔️", 7, t, "#ff8a3a"); ctx.restore(); });
S(T.s6, T.s7, (t, lt) => { head(t, [[T.s6, 0, cy(FACE, 1.5), 1.5], [T.s7, 0, cy(FACE, 1.75), 1.75]], 0.4); summitSide(t, { wind: 1.4 }); const pant = 0.5 + 0.5 * Math.sin(t * 16);
  ich(t, 0, 220, 1, { pose: (c) => { hug(c); c.hdy = -4 * pant; }, mo: 0.4 + 0.5 * pant, brow: 1, smile: -0.5, sweat: 1, wind: 1, look: [0, -0.2] }); breath(30, -320, t, T.s6, 0.8); snowWind(t, 0.8, 1.4);
  heartIcon(870, 560, 1.1 * (1 + 0.18 * Math.max(0, Math.sin(t * 15)))); if (t > T.stroh) comic("🥤", 200, 560, 130, -0.1, pop(t, T.stroh)); });
S(T.s7, T.s8, (t, lt) => { WOB = 0.4 + 0.6 * ramp(t, T.s7, T.s8); summitPOV(t, { hz: 900 + Math.sin(t * 2) * 40 }); const blue = ramp(t, T.finger - 0.3, T.finger + 0.8), sk = mixc(SK, "#b8c6e6", blue); screen();
  povArm(-1, 360, 1250, "open", { sleeve: "#8a8f9a", skin: sk }); povArm(1, 720, 1250, "open", { sleeve: "#8a8f9a", skin: sk }); snowWind(t, 0.6); });
S(T.s8, T.s9, (t, lt) => { WOB = 0.6; head(t, [[T.s8, 0, cy(FACE, 1.4), 1.4], [T.s9, 0, cy(FACE, 1.55), 1.55]]); summitSide(t, { wind: 0.4 }); ich(t, 0, 220, 1, { pose: hug, open: 0.45, mo: 0.15, brow: 0.2, smile: 0, wind: 0.5, look: [0.2, -0.3] });
  const dots = ".".repeat(1 + Math.floor((t * 1.5) % 3)); thought(0, -600, 480, 190, "2 + 2 = " + dots, 70, pop(t, T.gedanken)); snowWind(t, 0.4, 0.3); });
S(T.s9, T.s10, (t, lt) => { WOB = 1; HUE = ramp(t, T.s9, T.dinge) * 1; summitPOV(t, { hz: 900 }); screen();
  if (t > T.dinge - 0.3) { const a = pop(t, T.dinge - 0.3); ctx.save(); ctx.translate(540, 1250); ctx.scale(0.55 * a, 0.55 * a); ctx.translate(0, 0); rrect(-760, -560, 1520, 260, 60, "#4a6a9a", { lw: 7 }); rrect(-700, -330, 1400, 230, 40, "#56789f", { lw: 7 }); rrect(-860, -520, 200, 520, 50, "#3e5a86", { lw: 7 }); rrect(660, -520, 200, 520, 50, "#3e5a86", { lw: 7 }); ctx.restore(); }
  if (t > T.dinge) { const a = pop(t, T.dinge); ctx.save(); ctx.globalAlpha = 0.75; kumpel(t, 540, 1150, 0.9 * a, { pose: (c) => { c.armR = { a: 2.4 + 0.3 * Math.sin(t * 6), b: 0.4, h: "open" }; }, turn: 0, look: [0, 0] }); ctx.restore(); }
  ctx.save(); ctx.translate(840, 560 + Math.sin(t * 2) * 40); chips(0, 0, 1.6 * pop(t, T.gehirn), Math.sin(t) * 0.4); ctx.restore(); });
S(T.s10, T.s11, (t, lt) => { WOB = 1; summitPOV(t, { hz: 900 }); TUN = ramp(t, T.s10, T.schwarz + 0.5); BLACK = ramp(t, T.schwarz + 0.2, T.s11); });
// --- Todeszone ---
S(T.s11, T.s12, (t, lt) => { profile(t, ramp(t, T.todes - 0.6, T.todes)); BLACK = 1 - ramp(t, T.s11, T.s11 + 0.4); });
// --- Echte Bergsteiger ---
S(T.s12, T.s13, (t, lt) => { head(t, [[T.s12, -650, cy(FACE, 0.75) + 400, 0.75], [T.s13, -500, cy(FACE, 0.8) + 300, 0.8]]); summitSide(t, { wind: 0.6 });
  for (let k = 0; k < 3; k++) { const u = clamp(0.15 + k * 0.28 + (t - T.s12) * 0.02), x = lerp(-1000, -260, u), y = lerp(900, 228, u); const c = pose({ x, y, s: 0.95, turn: 0.6, blinkSeed: 30 + k, lean: -0.15, look: [0.4, -0.2], smile: 0.4 }); walkPose(c, t * 0.5 + k, 0.5); drawChar(c, CLIMB[k]); }
  if (t > T.blut - 0.4) bloodCells(t, T.blut - 0.4, 14); });
// --- Zurück auf dem Sofa ---
S(T.s13, T.x2, (t, lt) => { const t0 = T.ruck2 - 0.05; if (t < t0) { summitPOV(t, { hz: 900 }); snowWind(t, 0.6); } else { head(t, [[t0, -280, cy(FACE_SIT, 1.3), 1.3], [T.x2, -280, cy(FACE_SIT, 1.4), 1.4]]); livingRoom(t, { night: 1 });
  ich(t, -280 + Math.sin(t * 40) * 3, -100, 1, { sp: SNOWY, pose: (c) => { sit(c); hug(c); }, brow: 0.8, smile: -0.3, open: 1.1, mo: 0.4 }); sofaFront([[-280, CAST.ich]]); chips(-150, -380, 0.6, 0.2); }
  WHITE = flash(t, t0, 0.4, 1); SHAKE = t > t0 ? 1.5 * (1 - ramp(t, t0, t0 + 0.6)) : 0; });
S(T.x2, T.s14, (t, lt) => { head(t, [[T.x2, 260, cy(FACE_SIT, 1.4), 1.4], [T.s14, 260, cy(FACE_SIT, 1.5), 1.5]]); livingRoom(t, { night: 1 }); kumpel(t, 260, -100, 1, { pose: sit, smile: 0.9, teeth: 1, brow: 0.4 }); sofaFront([[260, KUMPEL]]); });
S(T.s14, T.s16, (t, lt) => { head(t, [[T.s14, -280, cy(FACE_SIT, 1.5), 1.5], [T.s16, -280, cy(FACE_SIT, 1.75), 1.75]]); livingRoom(t, { night: 1 }); const br = Math.sin(clamp((t - T.tief + 0.3) / 2.4) * Math.PI);
  ich(t, -280, -100, 1, { sp: SNOWY, pose: (c) => { sit(c); c.hdy = -10 * br; }, open: t > T.tief - 0.3 ? 0.08 : 1, smile: 0.5 + 0.3 * br, mo: t > T.aus ? 0.3 : 0 }); sofaFront([[-280, CAST.ich]]); });
// --- Outro ---
S(T.s16, T.ende + 1, (t, lt) => { head(t, [[T.s16, 0, cy(FACE_SIT, 0.8), 0.8], [T.ende, 0, cy(FACE_SIT, 0.72), 0.72]]); livingRoom(t, { night: 1 });
  ich(t, -280, -100, 1, { sp: SNOWY, pose: sit, smile: 0.8, turn: 0.3, look: [0.3, 0] }); kumpel(t, 260, -100, 1, { pose: (c) => { sit(c); c.armL = { a: -1.2, b: -1.2, h: "fist" }; }, smile: 0.9 }); sofaFront([[-280, CAST.ich], [260, KUMPEL]]); chips(0, -380, 0.6, 0.1); });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0; WOB = 0; HUE = 0; TUN = 0;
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
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
