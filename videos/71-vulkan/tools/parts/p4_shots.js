// ===== Shots Video 71: Was passiert, wenn du in einen Vulkan fällst? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const armsUp = (t) => (c) => { c.armL = { a: -2.6, b: -0.2 + 0.2 * Math.sin(t * 9), h: "open" }; c.armR = { a: 2.6, b: 0.2 - 0.2 * Math.sin(t * 9), h: "open" }; };
const scared = { brow: 0.8, browUp: 1, open: 1.5, mo: 0.8, smile: -0.6 };
// Figur auf der Lava: sink = wie tief die Füße drin sind
function onLava(t, x, sink, o = {}) { aura(x, t, o.aura || 0, -280 + sink); kid(t, x, sink, 1, o); lavaFront(t, x, sink); }

// --- s0 Hook: Sturz in den Krater ---
S(0, T.s1, (t) => { if (t < 1.0) { volcanoExt(t, { z: lerp(1, 3.2, eio(ramp(t, 0, 1.0))) }); embers(t); comic("🌋 1.150 °C", 540, 640, 96, -0.04, pop(t, 0.3), "#ffcf3a"); return; } const u = ramp(t, 1.0, T.s1 - 0.3); view(0, lerp(-1500, -600, u), 0.62); craterScene(t); const y = lerp(-2300, 0, u * u);
  kid(t, 0, y, 1, { ...scared, pose: armsUp(t), turn: 0 }); if (u >= 1) { lavaFront(t, 0, 20); SHAKE = flash(t, T.s1 - 0.4, 0.4, 0.6); }
  embers(t); comic("🌋 1.150 °C", 540, 640, 96, -0.04, pop(t, 0.4), "#ffcf3a"); });
// --- s1: am Kraterrand, unten brodelt Lava ---
S(T.s1, T.s2, (t) => { if (t < T.see - 0.4) { volcanoExt(t, { z: lerp(2.6, 5.5, eio(ramp(t, T.s1, T.see - 0.4))), kid: 1 }); embers(t); comic("AM KRATERRAND 😬", 540, 1500, 68, -0.03, pop(t, T.s1 + 0.2), "#ffcf3a"); return; } head(t, [[T.s1, -200, -520, 1.0], [T.see - 0.3, -200, -520, 1.0], [T.s2, 350, -200, 0.75]]); rimScene(t); kid(t, -100, 0, 1, { look: [0.6, 0.5], smile: 0.1, turn: 0.5 });
  steam(700, 600, t, 0.7); embers(t); if (t > T.see) comic("LAVASEE 🔥", 540, 1500, 90, -0.03, pop(t, T.see), "#ffcf3a"); });
// --- s2: über 1000 Grad, vorbeugen, abrutschen ---
S(T.s2, T.s3, (t) => { const fall = ramp(t, T.slip, T.s3 - 0.1); view(-60, -520 + fall * 500, 1.05); rimScene(t);
  const lean = ramp(t, T.beug, T.beug + 0.8) * 0.35; kid(t, -100 + fall * 400, fall * fall * 1400, 1, t < T.slip ? { look: [0.6, 0.6], turn: 0.5, sweat: 1, pose: (c) => { c.lean += lean; } } : { ...scared, pose: armsUp(t), turn: 0 });
  thermo(860, 1000, "1.150 °C", ramp(t, T.s2, T.s2 + 1.2), 1 - ramp(t, T.beug - 0.2, T.beug + 0.2));
  embers(t); if (t > T.slip) { comic("AUSGERUTSCHT! 😱", 540, 680, 90, -0.05, pop(t, T.slip), "#ff5a5a"); SHAKE = flash(t, T.slip, 0.4, 0.4); } });
// --- s3: Film-Klischee vs. Realität ---
S(T.s3, T.s4, (t) => { cinema(t, () => { ctx.save(); ctx.filter = "sepia(0.7)"; ctx.translate(540, 1180); ctx.scale(0.55, 0.55); const k = ramp(t, T.s3 + 0.3, T.stimmt);
    ctx.fillStyle = "#e8843a"; ctx.fillRect(-900, -1200, 1800, 1200); kid(t, 0, k * 520, 1, { ...scared, pose: armsUp(t), turn: 0 }); ctx.fillStyle = "#e8642a"; ctx.fillRect(-900, 0, 1800, 600); ctx.restore(); });
  comic("🎬 IM FILM", 540, 560, 70, -0.03, pop(t, T.s3 + 0.2), "#ffcf3a"); if (t > T.stimmt) { comic("❌", 540, 920, 380, 0, pop(t, T.stimmt), "#ff3a3a"); comic("STIMMT NICHT!", 540, 1560, 96, 0.03, pop(t, T.stimmt + 0.15), "#ffffff"); } });
// --- s4: Lava = geschmolzener Stein, 3x schwerer als Wasser ---
S(T.s4, T.s5, (t) => { if (t < T.dreimal - 0.2) { magmaCut(t, ramp(t, T.stein - 0.2, T.stein + 0.6)); comic("🪨 + 🔥 = LAVA", 540, 480, 80, -0.03, pop(t, T.s4 + 0.2), "#ffcf3a"); if (t > T.stein) comic("GESCHMOLZENER STEIN", 540, 1600, 70, 0.03, pop(t, T.stein), "#ffffff"); }
  else { screen(); ctx.fillStyle = lin(0, 0, 0, H, [[0, "#1a0a12"], [1, "#6a1a10"]]); ctx.fillRect(0, 0, W, H); embers(t, 20); balance(t, -0.32 * back(clamp((t - T.dreimal) / 0.6)) * -1); comic("3× SCHWERER", 540, 620, 110, -0.04, pop(t, T.dreimal + 0.3), "#ffcf3a"); } });
// --- s5: du landest obendrauf ---
S(T.s5, T.s6, (t) => { head(t, [[T.s5, 0, -700, 0.8], [T.oben, 0, -450, 1.0], [T.s6, 0, -400, 1.15]]); craterScene(t); const land = T.oben - 0.4;
  if (t < land) { const u = eio(ramp(t, T.s5, land)); aerialCrater(t); topKidV(540, 1050, lerp(3.2, 0.5, u), t, { arms: 1 }); embers(t); comic("VIEL LEICHTER 🪶", 540, 560, 80, -0.03, pop(t, T.leichter), "#7fe8ff"); }
  else { const b = 40 * Math.exp(-(t - land) * 3) * Math.abs(Math.sin((t - land) * 9)); onLava(t, 0, 25 - b, { open: 1.3, brow: 0.5, browUp: 1, turn: 0, pose: (c) => { c.armL = { a: -1.3, b: -0.2, h: "open" }; c.armR = { a: 1.3, b: 0.2, h: "open" }; } });
    embers(t); comic("PLUMPS!", 540, 680, 110, -0.05, pop(t, land), "#ffcf3a"); if (t > T.matratze) comic("🛏️ ZÄHE MATRATZE", 540, 1520, 80, 0.03, pop(t, T.matratze), "#ff8a2a"); } });
// --- s6: Abo-Pause ---
S(T.s6, T.s7, (t) => { head(t, [[T.s6, 0, -460, 1.0], [T.s7, 0, -420, 1.4]]); craterScene(t); onLava(t, 0, 25, { turn: 0, sweat: 1, smile: -0.5 }); screen(); emoji("☠️", 540, 440, 170, pop(t, T.teaser), Math.sin(t * 4) * 0.15); comic("GEFÄHRLICHER?!", 540, 640, 90, -0.04, pop(t, T.teaser), "#ff5a5a"); comic("GLEICH 👀", 540, 1540, 90, 0.04, pop(t, T.teaser + 0.6), "#ffe14a"); WHITE = flash(t, T.s6, 0.3, 0.6); SHAKE = flash(t, T.teaser, 0.4, 0.4); });
// --- s7: Problem Hitze – keine Chance ---
S(T.s7, T.s8, (t) => { head(t, [[T.s7, 0, -480, 1.05], [T.s8, 0, -560, 1.35]]); craterScene(t); onLava(t, 0, 25, { sweat: 1, brow: 0.9, browUp: 1, open: 1.3, smile: -0.7, turn: 0 }); steam(-80, -40, t); steam(80, -40, t + 0.4);
  screen(); ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 8); ctx.fillStyle = "#ff2a00"; ctx.fillRect(0, 0, W, H); ctx.restore();
  comic("🔥 HITZE", 540, 660, 100, -0.04, pop(t, T.hitze), "#ffcf3a"); if (t > T.chance) comic("KEINE CHANCE ❌", 540, 1540, 86, 0.03, pop(t, T.chance), "#ffffff"); });
// --- s8: stell dir vor: feuerimmun ---
S(T.s8, T.s9, (t) => { head(t, [[T.s8, 0, -480, 1.2], [T.s9, 0, -480, 1.0]]); craterScene(t); const a = ramp(t, T.feuer, T.feuer + 0.5);
  onLava(t, 0, 25, a > 0.5 ? { smile: 1, teeth: 1, turn: 0, pose: thumbs, aura: a } : { sweat: 1, smile: -0.5, turn: 0, aura: a }); WHITE = flash(t, T.feuer, 0.4, 0.7);
  embers(t); if (t > T.feuer) { comic("FEUERIMMUN 🛡️", 540, 660, 100, -0.04, pop(t, T.feuer), "#7fe8ff"); sparkles(540, 1000, 300, t, a); } });
// --- s9: aufstehen, zäh wie Honig, Wasserbett ---
S(T.s9, T.s10, (t) => { const w = ramp(t, T.stehst + 0.3, T.s10); head(t, [[T.s9, -400, -260, 1.45], [T.s10, w * 500 - 100, -300, 1.25]]); craterScene(t); const x = -200 + w * 500, ph = (t - T.s9) * 3.4;
  onLava(t, x, 30 + 25 * Math.sin(ph), { aura: 1, smile: 0.8, turn: 0.35, pose: (c) => { if (w > 0) { c.armL = { a: -0.5 + 0.3 * Math.sin(ph), b: -0.3, h: "fist" }; c.armR = { a: 0.5 + 0.3 * Math.sin(ph), b: 0.3, h: "fist" }; c.lean = 0.08; } } });
  embers(t); if (t > T.honig) emoji("🍯", 860, 700, 150, pop(t, T.honig)); if (t > T.honig) comic("ZÄH WIE HONIG", 460, 700, 70, -0.03, pop(t, T.honig), "#ffcf3a"); if (t > T.wbett) comic("🌊 WASSERBETT", 540, 1540, 86, 0.03, pop(t, T.wbett), "#7fe8ff"); });
// --- s10: abtauchen? wird hochgedrückt ---
S(T.s10, T.s11, (t) => { head(t, [[T.s10, 0, -500, 1.0], [T.s11, 0, -360, 1.3]]); craterScene(t); const ph = clamp((t - T.abtauch) / 1.6) ; const cyc = (t - T.abtauch) % 1.4;
  const dive = t < T.abtauch ? 30 : 30 + 90 * Math.sin(Math.PI * clamp(cyc / 0.9));
  onLava(t, 0, dive, { aura: 1, turn: 0, brow: 0.6, mo: 0.4, smile: -0.2, pose: (c) => { c.armL = { a: -2.6, b: -0.1, h: "fist" }; c.armR = { a: 2.6, b: 0.1, h: "fist" }; } });
  embers(t); if (t < T.drueckt) comic("ABTAUCHEN! 🤿", 540, 660, 90, -0.04, pop(t, T.abtauch), "#7fe8ff"); else { comic("⬆️ DRÜCKT HOCH", 540, 660, 90, -0.04, pop(t, T.drueckt), "#ffcf3a"); } });
// --- s11: nur ein paar Zentimeter ---
S(T.s11, T.s12, (t) => { view(0, -200, 1.6); craterScene(t); const p = 40 + 30 * Math.abs(Math.sin(t * 5)); onLava(t, 0, p, { aura: 1, turn: 0, brow: 1, mo: 0.6, smile: -0.4, sweat: 1, pose: (c) => { c.armL = { a: -0.3, b: -1.4, h: "fist" }; c.armR = { a: 0.3, b: 1.4, h: "fist" }; } });
  rect(300, -260, 40, 300, "#ffe14a", { lw: 5 }); for (let k = 0; k < 6; k++) line([[300, -230 + k * 50], [330, -230 + k * 50]], { lw: 4 });
  embers(t); comic("💪 VOLLE KRAFT", 540, 660, 80, -0.04, pop(t, T.s11 + 0.2), "#ffffff"); if (t > T.zenti) comic("📏 NUR PAAR ZENTIMETER", 540, 1540, 70, 0.03, pop(t, T.zenti), "#ffcf3a"); });
// --- s12: schwindelig, giftige Gase ---
S(T.s12, T.s13, (t) => { head(t, [[T.s12, 0, -480, 1.0], [T.s13, 0, -560, 1.25]]); craterScene(t, { dark: 0.3 }); const g = ramp(t, T.gift - 0.5, T.gift + 1);
  for (let k = 0; k < 5; k++) { const u = (t * 0.4 + k / 5) % 1; ctx.save(); ctx.globalAlpha = g * 0.5 * (1 - u); ell(-600 + k * 300, 100 - u * 900, 120 + u * 150, 70 + u * 80, "#c8d84a", { lw: 0 }); ctx.restore(); }
  onLava(t, 0, 30, { aura: 1, dizzy: ramp(t, T.schwind, T.schwind + 0.6), green: g, turn: 0, smile: -0.5 }); gas(t, g * 0.6);
  embers(t); if (t > T.schwind) comic("SCHWINDELIG 😵‍💫", 540, 660, 80, -0.04, pop(t, T.schwind), "#ffffff"); if (t > T.schwefel) comic("☠️ SCHWEFEL + CO₂", 540, 1540, 80, 0.03, pop(t, T.schwefel), "#c8d84a"); });
// --- s13: feuerimmun ≠ giftimmun, Luft! ---
S(T.s13, T.s14, (t) => { view(0, -560, 1.35); craterScene(t, { dark: 0.3 }); onLava(t, 0, 30, { aura: 1, dizzy: 1, green: 1, turn: 0, smile: -0.7, open: 1.3 }); gas(t, 0.7);
  embers(t); comic("FEUERIMMUN ≠ GIFTIMMUN", 540, 660, 62, -0.03, pop(t, T.giftimm - 0.3), "#ffcf3a"); if (t > T.luft) { comic("LUFT! 🫁", 540, 1540, 110, 0.04, pop(t, T.luft), "#ff5a5a"); SHAKE = 0.08; } });
// --- s14: hüpfen wie Trampolin, Kraterwand hochklettern ---
S(T.s14, T.s15, (t) => { const h = ramp(t, T.huepf, T.kletter); const cl = ramp(t, T.kletter, T.s15 - 0.1);
  head(t, [[T.s14, 300, -700, 0.75], [T.kletter, 600, -600, 0.75], [T.s15, 700, -1300, 0.75]]); craterScene(t, { dark: 0.2 });
  const x = lerp(0, 700, h), hop = Math.abs(Math.sin(h * Math.PI * 4)) * 320 * (h > 0 && h < 1 ? 1 : 0);
  if (cl <= 0 && t > T.wand) { aerialCrater(t); ctx.save(); ctx.setLineDash([18, 16]); line([[540, 1050], [700, 980], [820, 1020], [905, 1000]], { lw: 6, stroke: "#ffffff", alpha: 0.7 }); ctx.restore(); const q = Math.abs(Math.sin(h * Math.PI * 4)); topKidV(lerp(540, 900, h), lerp(1050, 1000, h), 0.55 + 0.35 * q, t, { aura: 1, arms: q > 0.5 }); }
  else if (cl <= 0) onLava(t, x, hop > 0 ? -hop : 30, { aura: 1, turn: 0.4, smile: 0.4, pose: hop > 0 ? armsUp(t) : undefined });
  else { aura(780, t, 1, -280 - cl * 1600); kid(t, 780, -cl * 1600, 1, { turn: -0.8, smile: 0, brow: 0.6, pose: (c) => { const s = Math.sin(t * 8); c.armL = { a: -2.6 + s * 0.3, b: -0.4, h: "fist" }; c.armR = { a: 2.6 - s * 0.3, b: 0.4, h: "fist" }; } }); }
  embers(t); if (t < T.huepf) comic("DA! DIE WAND 👉", 540, 660, 80, -0.04, pop(t, T.wand), "#ffffff"); else if (t < T.kletter) comic("🦘 HOPP! HOPP!", 540, 660, 90, -0.04, pop(t, T.huepf), "#ffcf3a"); else comic("KLETTERN! 🧗", 540, 1540, 90, 0.03, pop(t, T.kletter), "#7fe8ff"); gas(t, 0.3); });
// --- s15: oben, frische Luft, Schuhe geschmolzen ---
S(T.s15, T.s16, (t) => { if (t < T.schuhe - 0.15) { head(t, [[T.s15, -200, -520, 1.0], [T.schuhe, -150, -520, 1.1]]); rimScene(t); kid(t, -120, 0, 1, { smile: 1, teeth: 1, turn: 0.1, mo: 0.6 + 0.3 * Math.sin(t * 4), pose: (c) => { c.armL = { a: -1.3, b: -0.2, h: "open" }; c.armR = { a: 1.3, b: 0.2, h: "open" }; } });
    embers(t); comic("FRISCHE LUFT 😮‍💨", 540, 660, 86, -0.04, pop(t, T.frisch), "#4aff9a"); }
  else { view(-120, -150, 2.2); rimScene(t); kid(t, -120, 0, 1, { turn: 0.1 }); melted(-120, t); embers(t); comic("SCHUHE? 🫠", 540, 660, 110, -0.04, pop(t, T.schuhe), "#ff8a2a"); comic("GESCHMOLZEN", 540, 1540, 90, 0.03, pop(t, T.schuhe + 0.5), "#ffffff"); } });
// --- s16: die meisten Vulkane: kein Lavasee ---
S(T.s16, T.s17, (t) => { volcanoExt(t, { calm: 1, z: lerp(1.0, 1.5, ramp(t, T.s16, T.s17)) }); comic("DIE MEISTEN VULKANE…", 540, 360, 76, -0.03, pop(t, T.meisten), "#ffffff"); if (t > T.meisten + 1.2) comic("KEIN LAVASEE ❌", 540, 1560, 96, 0.03, pop(t, T.meisten + 1.2), "#ffcf3a"); });
// --- s17: nur wenige: Afrika, Antarktis ---
S(T.s17, T.s18, (t) => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1028"); g.addColorStop(1, "#3a1a1a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  emoji("🌍", 540, 760, 300, pop(t, T.s17)); comic("NUR SEHR WENIGE", 540, 520, 80, -0.03, pop(t, T.wenige), "#ffcf3a");
  ctx.save(); ctx.translate(540, 1150); ctx.scale(1.5, 1.5); ctx.translate(-540, -1150); lakeCard(540, 1080, "NYIRAGONGO", "Kongo, Afrika", pop(t, T.afrika)); lakeCard(540, 1330, "EREBUS", "Antarktis ❄️", pop(t, T.antarktis)); ctx.restore(); });
// --- s18: nicht versinken – aber nicht überleben ---
S(T.s18, T.s19, (t) => { view(0, -420, 0.9); craterScene(t); kid(t, 0, 25, 1, { turn: 0, smile: -0.2, pose: (c) => { c.armL = { a: -0.9, b: -1.6, h: "open" }; c.armR = { a: 0.9, b: 1.6, h: "open" }; } }); lavaFront(t, 0, 25);
  embers(t); if (t > T.versinken - 0.3) comic("VERSINKEN ❌", 540, 660, 90, -0.04, pop(t, T.versinken - 0.3), "#7fe8ff"); if (t > T.ueberleben - 0.3) comic("ÜBERLEBEN ❌", 540, 1540, 90, 0.03, pop(t, T.ueberleben - 0.3), "#ff5a5a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { view(-60, -500, 1.0); rimScene(t); kid(t, -120, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); });
const FOC = [[540, 900], [540, 900], [540, 900], [540, 1000], [540, 1000], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 900], [540, 1000], [540, 1000], [540, 900], [450, 900]];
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
  WHITE = Math.max(WHITE, flash(t, 0, 0.25, 0.7)); SHAKE = Math.max(SHAKE, flash(t, 0.05, 0.4, 0.6)); // Hook-Punch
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
