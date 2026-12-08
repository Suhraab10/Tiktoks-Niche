// ===== Shots Video 36: Was passiert, wenn du im Flugzeug in 11 km Höhe die Tür aufmachst? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, ZM = 1, ROT = 0, HAND = 0.35, BRE = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const jolt = (t, t0, d = 0.6, a = 2) => (t >= t0 && t < t0 + d ? a * (1 - (t - t0) / d) : 0);
const maskPOV = (t) => { screen(); ctx.save(); ctx.globalAlpha = 0.95; ell(540, 2050, 520, 330, "#f0d23a", { lw: 10 }); ell(540, 2080, 400, 240, "#e2c02a", { lw: 6 }); ctx.restore(); const u = (t * 0.9) % 1; flatEll(540, 1760 - u * 60, 200 + u * 60, 50, "#ffffff", 0.25 * (1 - u)); };
function lapBelt(t, click) { screen(); ctx.fillStyle = "#2a4a8a"; ctx.fillRect(0, 1300, W, 620); for (const d of [-1, 1]) tube([[540 + d * 220, 2100], [540 + d * 200, 1450]], 300, 280, "#c8b48a", { lw: 7 });
  const u = eout(ramp(t, click - 0.6, click)); shape([[0, 1560], [lerp(330, 470, u), 1560], [lerp(330, 470, u), 1640], [0, 1640]], "#5a6070", { lw: 5 }); shape([[W, 1560], [610, 1560], [610, 1640], [W, 1640]], "#5a6070", { lw: 5 });
  rrect(lerp(300, 440, u), 1545, 120, 110, 16, "#c8ccd4", { lw: 6 }); rrect(580, 1540, 150, 120, 18, "#d8dce4", { lw: 6 }); povArm(-1, lerp(330, 470, u), 1700, "fist", SHIRT); if (t > click) comic("KLICK ✅", 540, 1220, 90, -0.04, pop(t, click), "#3effa0"); }

// --- Hook: Flash-Forward ins Chaos ---
S(0, T.s1, (t, lt) => { cabinPOV(t, { fog: 0.8, masks: 1.6, maskOn: 1, panic: 1, red: 1, light: 0.7 }); debris(t, 0, 0.9); screen(); povArm(1, 760 + Math.sin(t * 5) * 30, 1300, "fist", SHIRT); ell(760, 1180, 60, 48, "#f0d23a", { lw: 5 });
  WHITE = flash(t, 0, 0.35, 1); HAND = 2.2; SHAKE = 0.8 + jolt(t, 1.2, 0.5, 1.5) + jolt(t, 2.6, 0.5, 1.5); BRE = 1.6; });
// --- Flug nach Mallorca ---
S(T.s1, T.notaus - 0.1, (t, lt) => { head(t, [[T.s1, -300, 0, 0.42], [T.notaus, 100, 0, 0.5]]); skyOut(t); plane(0, 0, 1, 0.02 * Math.sin(t), 0, t); HAND = 0.4; });
S(T.notaus - 0.1, T.tuer1 - 0.25, (t, lt) => { cabinPOV(t, { light: 1 }); HAND = 0.35; ZM = lerp(1, 1.06, ramp(t, T.notaus, T.tuer1)); });
S(T.tuer1 - 0.25, T.s2, (t, lt) => { doorView(t); HAND = 0.4; ZM = lerp(1.0, 1.05, ramp(t, T.tuer1 - 0.25, T.s2)); });
S(T.s2, T.denkst, (t, lt) => { cabinPOV(t, { light: 0.9 }); screen(); person(t, CAST.nachbar, 700, 2250, 2.3, { turn: -0.5, open: 0, mo: 0.35 + 0.1 * Math.sin(t * 2), smile: 0, look: [-0.3, 0.2], pose: (c) => { c.tilt = -0.2; c.hdx = -10; } }); zzz(t, 580, 620); HAND = 0.35; });
S(T.denkst, T.s3, (t, lt) => { doorView(t); screen(); const r = eout(ramp(t, T.ziehe - 0.9, T.s3)); povArm(-1, lerp(150, 470, r), lerp(2000, 1140, r), "open", SHIRT); ZM = lerp(1.0, 1.18, ramp(t, T.denkst, T.s3)); HAND = 0.6; BRE = 0.8; });
S(T.s3, T.s4, (t, lt) => { const pl = t > T.ziehst - 0.1 ? Math.abs(Math.sin((t - T.ziehst) * 9)) * (t < T.nichts ? 1 : 0.2) : 0; doorView(t, { pull: pl * 0.3 }); screen(); povArm(-1, 470 + pl * 15, 1140 + pl * 40, "fist", SHIRT); ZM = 1.18;
  SHAKE = t > T.ziehst - 0.1 && t < T.nichts ? 0.9 : 0.1; HAND = 0.8; BRE = 1.2; if (t > T.nichts) comic("🔒", 830, 700, 150, 0.08, pop(t, T.nichts)); });
S(T.s4, T.y1, (t, lt) => { pressureDiagram(t, ramp(t, T.kabine4, T.tonnen)); HAND = 0.15; if (t > T.autos - 0.1) comic("🚗🚗🚗🚗🚗", 540, 1720, 96, 0, pop(t, T.autos - 0.1)); });
S(T.y1, T.s5, (t, lt) => { cabinPOV(t, { light: 1 }); screen(); person(t, CAST.stew, 620, 1980, 2.0, { turn: 0.15, brow: -0.8, mo: talk("F", t), smile: -0.5, look: [0, 0.1], seed: 9, pose: (c) => { c.armR = { a: 2.0 + 0.25 * Math.sin(t * 7), b: 0.7, h: "point" }; c.armL = { a: -0.6, b: -0.8, h: "open" }; } }); HAND = 0.9; SHAKE = jolt(t, T.y1 + 0.05, 0.4, 1.2); });
// --- Gedankenspiel ---
S(T.s5, T.s6, (t, lt) => { const rat = t > T.trotzdem ? 1 : 0; doorView(t, { pull: rat * Math.abs(Math.sin(t * 30)) * 0.1 }); ZM = lerp(1.0, 1.3, eio(ramp(t, T.s5, T.s6))); HAND = 0.6; BRE = 1.2; SHAKE = rat * 0.4; DARK = 0.15 * ramp(t, T.s5, T.s6); });
S(T.s6, T.luft6, (t, lt) => { const op = eout(ramp(t, T.knall, T.knall + 0.35)); doorView(t, { open: op }); debris(t, T.knall + 0.15); WHITE = flash(t, T.knall, 0.45, 1); SHAKE = t > T.knall ? 2.5 : 0; HAND = 2; BRE = 2; });
S(T.luft6, T.s7, (t, lt) => { cabinPOV(t, { fog: ramp(t, T.luft6, T.s7) * 0.7, panic: 1, light: 0.85 }); debris(t, T.luft6 - 0.6); streaks(t, 0.5); SHAKE = 1.4; HAND = 2; BRE = 2; });
S(T.s7, T.minus - 0.3, (t, lt) => { cabinPOV(t, { fog: 1, panic: 1, light: 0.75, out: 1 }); streaks(t, 0.4); SHAKE = 1; HAND = 1.6; BRE = 2; });
S(T.minus - 0.3, T.s8, (t, lt) => { head(t, [[T.minus - 0.3, -150, -20, 0.9], [T.s8, -120, -20, 1.0]], 0.6); skyOut(t, { deep: 1, speed: 1300 }); plane(0, 0, 1, 0.03 * Math.sin(t * 3), 1, t); HAND = 1; });
S(T.s8, T.s9, (t, lt) => { const m = t < T.plopp - 0.05 ? 0 : Math.min(1.6, 1.6 * eout(ramp(t, T.plopp - 0.05, T.plopp + 0.3))); cabinPOV(t, { fog: 0.8, masks: m, panic: 1, light: 0.7, red: 0.6 }); SHAKE = 1 + jolt(t, T.plopp, 0.4, 1); HAND = 1.6; BRE = 2.2; });
S(T.s9, T.helfen - 0.2, (t, lt) => { cabinPOV(t, { fog: 0.7, masks: 1.6, panic: 1, light: 0.7, red: 0.6 }); screen(); const g = eio(ramp(t, T.s9 + 0.5, T.deine)); povArm(1, lerp(820, 600, g), lerp(1200, 1600, g), "fist", SHIRT); ell(lerp(800, 590, g), lerp(1100, 1500, g), 60, 48, "#f0d23a", { lw: 5 });
  if (t > T.deine) maskPOV(t); SHAKE = 1; HAND = 1.6; BRE = t > T.deine ? 1.2 : 2.4; });
S(T.helfen - 0.2, T.p1, (t, lt) => { cabinPOV(t, { fog: 0.6, masks: 1.6, panic: 1, light: 0.7, red: 0.5 }); screen(); person(t, CAST.nachbar, 700, 2250, 2.3, { turn: -0.5, open: 1.3, brow: 1, mo: 0.6, sweat: 1, look: [-0.4, 0], mask: ramp(t, T.helfen, T.helfen + 0.6) > 0.99 });
  const g = eio(ramp(t, T.helfen - 0.2, T.helfen + 0.6)); povArm(-1, lerp(200, 640, g), lerp(1500, 1250, g), "fist", SHIRT); if (g < 0.99) ell(lerp(220, 650, g), lerp(1400, 1180, g), 60, 48, "#f0d23a", { lw: 5 }); maskPOV(t); SHAKE = 1; HAND = 1.6; BRE = 1.2; });
// --- Cockpit ---
S(T.p1, T.s10, (t, lt) => { screen(); ctx.fillStyle = "#1e2028"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(540, 500); ctx.rotate(0.12 * Math.sin(t * 0.8)); const g = ctx.createLinearGradient(0, -500, 0, 400); g.addColorStop(0, "#2a6ad0"); g.addColorStop(1, "#cfe8f8"); ctx.fillStyle = g; ctx.fillRect(-900, -700, 1800, 1300);
  for (let k = 0; k < 6; k++) cloud(((k * 380 - t * 300) % 1800 + 1800) % 1800 - 900, 250 + (k % 2) * 60 + (t - T.p1) * 120, 2.6, "#f6f8fc"); ctx.restore();
  shape([[0, 0], [W, 0], [W, 160], [0, 160]], "#2a2c34", { lw: 0 }); for (const x of [0, 540, 1080]) rect(x - 30, 0, 60, 900, "#2a2c34", { lw: 5 }); rect(0, 860, W, 1060, "#2e3038", { lw: 6 });
  for (let k = 0; k < 6; k++) { rrect(60 + k * 165, 920, 140, 120, 12, "#0a0c10", { lw: 4 }); ell(130 + k * 165, 980, 40, 40, ["#3a9aff", "#3effa0", "#ffb03a"][k % 3], { lw: 3 }); }
  const bl = Math.sin(t * 12) > 0; rrect(300, 740, 480, 90, 16, bl ? "#ff2a2a" : "#5a1a1a", { lw: 5 }); text("CABIN ALTITUDE", 540, 786, 44, { font: "Nunito", weight: "900", fill: "#fff" });
  person(t, CAST.pilot, 540, 2350, 2.1, { turn: 0, brow: 0.8, mo: talk("P", t), look: [0, -0.2], seed: 14, mask: true, pose: (c) => { c.armL = { a: 0.5, b: 1.2, h: "fist" }; c.armR = { a: -0.5, b: -1.2, h: "fist" }; } }); SHAKE = 0.8; HAND = 1; });
S(T.s10, T.dreitausend + 0.2, (t, lt) => { const pt = 0.38 * eio(ramp(t, T.s10, T.nase + 0.5)); head(t, [[T.s10, 0, 0, 0.5], [T.dreitausend, 0, 0, 0.62]], 1); skyOut(t, { speed: 1100, cy: -(t - T.s10) * 260 }); plane(0, 0, 1, pt, 1, t); HAND = 1; });
S(T.dreitausend + 0.2, T.s11, (t, lt) => { ROT = -0.12; cabinPOV(t, { maskOn: 1, panic: 1, light: 0.7, red: 0.6, fog: 0.3 }); SHAKE = 1.4; HAND = 1.8; BRE = 1.6; });
S(T.s11, T.s12, (t, lt) => { ROT = -0.14 + 0.06 * Math.sin(t * 2); cabinPOV(t, { maskOn: 1, panic: 1.5, brace: 1, light: 0.6, red: 1, fog: 0.25 }); maskPOV(t);
  SHAKE = 1.4 + jolt(t, T.ruckelt, 0.5, 2) + jolt(t, T.schreien, 0.4, 1.5) + jolt(t, T.herz, 0.5, 1.5); HAND = 2.4; BRE = 2.4; if (t > T.herz) heartIcon(880, 620, 1.2 * (1 + 0.2 * Math.max(0, Math.sin(t * 16)))); });
S(T.s12, T.s13, (t, lt) => { const c = ramp(t, T.s12, T.ruhe + 0.4); ROT = -0.06 * (1 - c); cabinPOV(t, { maskOn: 1, panic: 0.3 * (1 - c), light: lerp(0.7, 1, c), red: 0.5 * (1 - c) }); screen();
  person(t, CAST.nachbar, 720, 2250, 2.3, { turn: -0.5, open: 1, smile: t > T.leben ? 0.9 : 0.2, brow: 0.3, look: [-0.4, 0], mask: true, pose: t > T.leben ? (cc) => { cc.armL = { a: -2.0, b: -0.6, h: "thumb" }; } : null }); SHAKE = 0.3 * (1 - c); HAND = lerp(1.2, 0.5, c); BRE = lerp(1.6, 0.6, c); });
S(T.s13, T.s14, (t, lt) => { cabinPOV(t, { light: 0.85 }); DARK = 0.3; newsPhone(t, ramp(t, T.s13, T.s13 + 0.8)); screen(); povArm(-1, 290, 1640, "open", SHIRT); povArm(1, 790, 1640, "open", SHIRT); HAND = 0.4;
  if (t > T.handys) comic("📱💨", 820, 420, 110, 0.06, pop(t, T.handys)); if (t > T.ueberlebt) comic("✅", 250, 420, 120, -0.06, pop(t, T.ueberlebt)); });
// --- Zurück in der Realität ---
S(T.s14, T.gurt - 0.7, (t, lt) => { doorView(t); WHITE = flash(t, T.s14, 0.5, 1); screen(); povArm(-1, 470, 1140, "open", SHIRT); ZM = 1.18; HAND = 0.35; const r = eio(ramp(t, T.real, T.gurt - 0.8)); if (r > 0) { screen(); ctx.save(); ctx.globalAlpha = 0; ctx.restore(); } });
S(T.gurt - 0.7, T.x2, (t, lt) => { cabinPOV(t, { light: 1 }); lapBelt(t, T.gurt); HAND = 0.3; });
S(T.x2, T.s16, (t, lt) => { cabinPOV(t, { light: 1 }); screen(); person(t, CAST.nachbar, 700, 2250, 2.3, { turn: -0.5, open: 0.6, mo: talk("K", t), smile: 0.1, brow: 0.4, browUp: 0.5, look: [-0.4, 0], pose: (c) => { c.armR = { a: -2.6, b: 0.3, h: "fist" }; } }); HAND = 0.3; });
// --- Outro ---
S(T.s16, T.ende + 1, (t, lt) => { head(t, [[T.s16, -200, 100, 0.45], [T.ende, 200, 100, 0.4]]); skyOut(t, { speed: 600 }); plane(0, 0, 0.9, -0.03, 0, t); HAND = 0.3; });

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
  { const hx = HAND * (noise(t * 1.9, 41) * 16 + noise(t * 6.5, 43) * 5), hy = HAND * (noise(t * 1.7, 47) * 16 + noise(t * 6.1, 53) * 5) + BRE * 10 * Math.sin(t * 2 * Math.PI * (0.45 + 0.25 * BRE)), z = ZM * (1.02 + 0.02 * Math.min(1, HAND) + BRE * 0.008 * Math.sin(t * 2 * Math.PI * (0.45 + 0.25 * BRE)));
    main.translate(W / 2 + hx, H / 2 + hy); main.rotate(ROT + HAND * 0.006 * noise(t * 1.3, 59)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  if (WOB > 0) { const z = 1.06 + 0.03 * Math.sin(t * 1.7); main.translate(W / 2, H / 2); main.rotate(WOB * 0.05 * Math.sin(t * 1.3)); main.scale(z, z); main.translate(-W / 2, -H / 2); }
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE)); main.filter = "none"; main.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
