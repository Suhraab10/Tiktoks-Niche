// ===== Shots Video 34: Was passiert, wenn dich ein Blitz trifft? =====
const SHOTS = [];
const S = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0;
function head(t, K, shake = 0) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0;
  view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u), shake); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
const GL = (x, y, h = "open") => { povArm(-1, 540 - x, y, h, GLOVE); povArm(1, 540 + x, y, h, GLOVE); };
function skyPOV(t, st) { pitchPOV(t, st, { hz: 2400 }); }
function mateRing(t, smile, bob) { screen(); [[-1, 150, 1980, 1.9, 1], [1, 930, 2000, 1.9, 2]].forEach(([d, x, y, s, k]) => player(t, k, x, y, s, 0, { turn: -d * 0.3, look: [-d * 0.4, 0.7], smile, brow: smile > 0.3 ? 0 : 0.7 }));
  player(t, 0, 540, 2520 + bob, 2.4, 0, { look: [0, 0.8], smile, brow: smile > 0.3 ? 0 : 0.8, pose: (c) => { c.armL = { a: 0.35, b: -0.1, h: "fist" }; c.armR = { a: -0.35, b: 0.1, h: "fist" }; c.tilt = 0; } }); }

// --- Hook: Flash-Forward ---
S(0, 1.15, (t, lt) => { skyPOV(t, 1); const up = eout(ramp(t, 0, 0.35)); screen(); bolt(620, -100, 540, 880, 7, t > 0.38 ? 1 - ramp(t, 0.9, 1.15) * 0.6 : 0); GL(230, lerp(1900, 1000, up)); if (t > 0.38) sparks(t, 540, 960, 300); rain(t, 1);
  WHITE = flash(t, 0.38, 0.45, 0.95); SHAKE = t > 0.38 ? 1 : 0; });
S(1.15, T.s1, (t, lt) => { screen(); ctx.fillStyle = "#2a2e3a"; ctx.fillRect(0, 0, W, H); lichtArm(t, eout(ramp(t, 1.15, 2.0))); WHITE = flash(t, 1.15, 0.3, 0.6); });
// --- Sonntag, Kreisliga ---
S(T.s1, T.tor - 0.05, (t, lt) => { head(t, [[T.s1, 700, -300, 0.55], [T.tor, -250, -260, 0.7]]); pitchSide(t, 0.12, { cheer: 1 }); goalSide(-760, 220, 1);
  ich(t, -560, 220, 1.0, { ready: 1, turn: 0.5, look: [0.5, 0], smile: 0.3 });
  for (let k = 0; k < 5; k++) player(t, k, 300 + k * 330 + Math.sin(t + k) * 60, 160 + (k % 2) * 90, 0.95, k % 2, { run: 0.9, turn: k % 2 ? -1 : 1 });
  ball(700 + Math.sin(t * 1.3) * 200, 190, 34, t * 6); });
S(T.tor - 0.05, T.s2, (t, lt) => { pitchPOV(t, 0.2); screen(); for (let k = 0; k < 6; k++) player(t, k, 160 + k * 160 + Math.sin(t * 1.2 + k) * 50, 900 + (k % 3) * 40, 0.32, k % 2, { run: 0.8, turn: k % 2 ? 1 : -1 });
  ball(560 + Math.sin(t * 1.3) * 120, 915, 12, t * 6); goalFrame(); const cl = Math.abs(Math.sin((t - T.tor) * 6)); GL(150 + 60 * cl, 1820, "fist");
  if (t > T.letzte) comic("90. MINUTE", 540, 560, 96, -0.05, pop(t, T.letzte), "#ffe14a"); });
// --- Es wird dunkel ---
S(T.s2, T.x1, (t, lt) => { const st = clamp(0.25 + 0.75 * ramp(t, T.s2, T.dunkel + 0.6)); pitchPOV(t, st, { hz: lerp(760, 1700, eio(ramp(t, T.s2, T.dunkel))) }); screen();
  if (t > T.donner) bolt(860, -100, 980, 900, 3, 1 - ramp(t, T.donner + 0.25, T.donner + 0.6), 0.6); goalFrame(); rain(t, ramp(t, T.dunkel, T.donner));
  WHITE = flash(t, T.donner, 0.5, 0.8); SHAKE = t > T.donner ? 1 - ramp(t, T.donner, T.donner + 0.8) : 0; DARK = 0.1 * st; });
// --- Trainer ---
S(T.x1, T.s3, (t, lt) => { head(t, [[T.x1, -120, -250, 1.05], [T.s3, -60, -260, 1.2]]); pitchSide(t, 0.85); trainer(t, 0, 220, 1.1, { shout: 1, turn: -0.35, look: [-0.3, 0] }); rain(t, 0.9); });
// --- Höchster Punkt ---
S(T.s3, T.s4, (t, lt) => { head(t, [[T.s3, 300, -650, 0.42], [T.hoechst, -300, -450, 0.55], [T.s4, -400, -380, 0.62]]); pitchSide(t, 0.95); goalSide(-760, 220, 1);
  const c = ich(t, -560, 220, 1.0, { ready: 1, turn: 0.4, look: [0.3, -0.3], brow: 0.4 });
  for (let k = 0; k < 6; k++) player(t, k, 0 + k * 330, 200 + (k % 2) * 60, 0.95, k % 2, { turn: -0.4, look: [-0.4, 0] });
  if (t > T.hoechst - 0.3) { const a = pop(t, T.hoechst - 0.3); ctx.save(); ctx.globalAlpha = a; const y = -720 - 30 * Math.sin(t * 6); shape([[-560, y + 120], [-620, y], [-590, y], [-590, y - 160], [-530, y - 160], [-530, y], [-500, y]], "#ff4a4a", { lw: 8 });
    text("HÖCHSTER PUNKT", -560, y - 230, 70, { font: "Nunito", weight: "900", fill: "#ff4a4a", stroke: "#1a0a0a", sw: 12 }); ctx.restore(); }
  rain(t, 1); DARK = 0.12; });
// --- Elfmeter (Ich-Perspektive) ---
S(T.s4, T.s5, (t, lt) => { const j = eio(ramp(t, T.springst, T.springst + 0.5)), hz = lerp(760, 1900, j); screen(); ctx.save(); ctx.translate(540, 960); ctx.rotate(-0.25 * j); ctx.translate(-540, -960);
  pitchPOV(t, 0.95, { hz }); screen(); ctx.translate(540, 960); ctx.rotate(-0.25 * j); ctx.translate(-540, -960);
  const run = ramp(t, T.laeuft, T.springst), sy = hz - 760; player(t, 0, 540 + 60 * run, 1080 + sy + 220 * run, lerp(0.5, 0.95, run), 1, run > 0 && run < 1 ? { run: 1.2, turn: 0.2 } : { turn: 0.2, look: [0, 0.2], brow: -0.5 });
  if (t < T.springst) ball(540, 1100 + sy, 16, 0); else { const b = ramp(t, T.springst, T.s5); ball(lerp(540, 200, b), lerp(1100 + sy, 300, b), lerp(16, 120, b), t * 10); }
  ctx.restore(); goalFrame(1 + 0.15 * j); screen(); GL(lerp(220, 170, j), lerp(1820, 760, eout(j))); rain(t, 1); DARK = 0.15; });
// --- Treffer ---
S(T.s5, T.s6, (t, lt) => { skyPOV(t, 1); screen(); ball(200, 420, 120, 0); GL(170, 760); const on = t > T.trifft; if (on) { bolt(600, -100, 540, 650, 11, 1); sparks(t, 540, 720, 360); }
  rain(t, 1); WHITE = flash(t, T.trifft, 0.6, 1); SHAKE = on ? 1.5 : 0; });
// --- Superzeitlupe von außen ---
const MEAIR = (t, o = {}) => ich(t, 0, 220, 1.0, { up: 1, hop: 170, turn: 0.15, look: [0, -0.6], open: 0.4, mo: 0.4, brow: 0.6, wind: 1, ...o });
function frozen(t, st = 1) { pitchSide(t, st); goalSide(-420, 260, 1); }
S(T.s6, T.s7, (t, lt) => { head(t, [[T.s6, 0, -500, 0.75], [T.grad, 0, -180, 0.95], [T.s7, 0, -170, 1.05]]); frozen(t); const c = MEAIR(t); glowBody(c, CAST.ich, 0.35 + 0.15 * Math.sin(t * 9), t);
  bolt(150, -3200, 0, -560, 21, 1, 1.4); sparks(t * 0.2, 0, -580, 260); ball(150, -640, 40, 0.3);
  if (t > T.sonne) comic("☀️ × 5", 330, -480, 120, 0.06, pop(t, T.sonne), "#ffb03a"); DARK = 0.2; });
// --- Strom vs. Steckdose ---
S(T.s7, T.s8, (t, lt) => { screen(); ctx.fillStyle = "#14161f"; ctx.fillRect(0, 0, W, H); bolt(320, -100, 300, 1300, 31, 1, 1.2); text("30.000 A", 300, 1420, 90, { font: "Nunito", weight: "900", fill: "#9fc0ff", stroke: "#000", sw: 12 });
  if (t > T.steck - 0.2) { const a = pop(t, T.steck - 0.2); ctx.save(); ctx.translate(790, 860); ctx.scale(a, a); rrect(-170, -170, 340, 340, 50, "#f4f2ee", { lw: 7 }); ell(0, 0, 120, 120, "#e4e0d8", { lw: 5 }); ell(-45, 0, 18, 18, "#2a2a2a", { lw: 3 }); ell(45, 0, 18, 18, "#2a2a2a", { lw: 3 });
    text("16 A", 0, 280, 90, { font: "Nunito", weight: "900", fill: "#ffe14a", stroke: "#000", sw: 12 }); ctx.restore(); } });
// --- Strom fließt außen über die Haut ---
S(T.s8, T.s9, (t, lt) => { head(t, [[T.s8, 0, -220, 1.0], [T.haut, 0, -190, 1.1], [T.s9, 0, -190, 1.12]]); frozen(t); DARK = 0; ctx.save(); ctx.globalAlpha = 0.5; screen(); ctx.fillStyle = "#06080e"; ctx.fillRect(0, 0, W, H); ctx.restore(); head(t, [[T.s8, 0, -220, 1.0], [T.haut, 0, -190, 1.1], [T.s9, 0, -190, 1.12]]);
  const c = MEAIR(t); glowBody(c, CAST.ich, 0.25, t); bolt(150, -3200, 0, -560, 21, 0.8, 1.1);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 40; k++) { const side = k % 2 ? 1 : -1, u = ((t * 0.9 + k / 60) % 1), y = lerp(-560, 200, u), x = side * (lerp(130, 70, u) + 18 * Math.sin(u * 20 + k)); flatEll(x, y, 9, 9, "#dfe8ff", 0.9); flatEll(x, y, 22, 22, "#6a8aff", 0.2); } ctx.restore();
  if (t > T.retten - 0.2) comic("❤️ GERETTET", 0, -760, 90, -0.04, pop(t, T.retten - 0.2), "#ff5a6a"); });
// --- Dampf, Trikot, Schuhe ---
S(T.s9, T.s10, (t, lt) => { head(t, [[T.s9, 0, -230, 1.05], [T.schuhe, 0, -90, 0.8], [T.s10, 0, -60, 0.72]]); frozen(t); const off = t > T.schuhe;
  const c = MEAIR(t, { sp: off ? { ...CAST.ich, shoes: "#f4f4f4" } : CAST.ich }); glowBody(c, CAST.ich, 0.15, t); steam(t, 0, -300, ramp(t, T.wasser - 0.2, T.wasser + 0.4));
  if (t > T.trikot) { const u = ramp(t, T.trikot, T.trikot + 1.5); line([[-50, -560], [-20, -470], [-60, -400], [-25, -330]], { lw: 8, stroke: "#123a22" }); line([[50, -580], [30, -480], [70, -410]], { lw: 8, stroke: "#123a22" });
    for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate((k - 2) * 60 + (k - 2) * 300 * u, -480 - 200 * u + 400 * u * u); ctx.rotate(u * 6 + k); shape([[-30, -20], [25, -28], [30, 20], [-22, 25]], "#2ab36a", { lw: 5 }); ctx.restore(); } }
  if (off) { const u = ramp(t, T.schuhe, T.s10 + 0.5); for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * (60 + 900 * u), 160 - 500 * u + 900 * u * u); ctx.rotate(d * u * 9); shape([[-40, -18], [30, -24], [52, 12], [-44, 18]], "#f0e030", { lw: 6 }); ctx.restore(); } } });
// --- Herzstillstand ---
S(T.s10, T.s11, (t, lt) => { screen(); ctx.fillStyle = "#06070a"; ctx.fillRect(0, 0, W, H); ecg(t, 720, 1, "#ff3a4a", 1); heartIcon(540, 1200, 3 * (1 - 0.05 * ramp(t, T.herz, T.herz + 0.6)), mixc("#ff3a4a", "#5a5a60", ramp(t, T.herz, T.herz + 0.6))); });
// --- Herzdruckmassage (Ich liege, Blick nach oben) ---
S(T.s11, T.s12, (t, lt) => { skyPOV(t, 0.8); const bob = 40 * Math.max(0, Math.sin((t - T.druck) * Math.PI * 2 * 1.8)) * (t > T.druck ? 1 : 0); mateRing(t, -0.4, bob); rain(t, 0.6);
  screen(); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, 140 + bob); ctx.fillRect(0, H - 140 - bob, W, 140 + bob); ctx.restore(); SHAKE = bob / 80;
  if (t > T.anfassen - 0.2) comic("✅ ANFASSEN ERLAUBT", 540, 520, 76, -0.04, pop(t, T.anfassen - 0.2), "#3effa0"); });
// --- Herzschlag ---
S(T.s12, T.s13, (t, lt) => { skyPOV(t, 0.6); mateRing(t, t > T.noch ? 0.9 : -0.2, 0); rain(t, 0.3); const on = t > T.schlag;
  ecg(t, 560, 1.2, "#3effa0", on ? 0 : 1); if (on) { const b = 1 + 0.15 * Math.max(0, Math.sin((t - T.schlag) * Math.PI * 2 * 1.2)); heartIcon(900, 820, 1.3 * b); } });
// --- Lichtenberg-Figur ---
S(T.s13, T.s14, (t, lt) => { screen(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a4a5a"); g.addColorStop(1, "#1e2630"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  lichtArm(t, eout(ramp(t, T.arm, T.lichten + 0.3)), ramp(t, T.tage - 0.2, T.tage + 0.8), { rot: lerp(-0.08, -0.16, ramp(t, T.s13, T.s14)) });
  if (t > T.farn) comic("🌿", 860, 560, 140, 0.1, pop(t, T.farn)); if (t > T.tage) comic("⏳", 220, 560, 120, -0.1, pop(t, T.tage)); });
// --- Überleben & runter vom Platz ---
S(T.s14, T.x2, (t, lt) => { const go = t > T.donnert; head(t, go ? [[T.donnert, -300, -350, 0.55], [T.x2, 400, -350, 0.5]] : [[T.s14, -200, -170, 0.75], [T.donnert, -100, -200, 0.68]]); pitchSide(t, go ? 0.9 : 0.55);
  if (!go) { ich(t, -100, 220, 1.0, { turn: 0.3, smile: 0.5, look: [0.4, 0], pose: (c) => { c.armR = { a: 1.0, b: 1.6, h: "open" }; } }); for (let k = 0; k < 3; k++) player(t, k, 260 + k * 280, 200 + (k % 2) * 60, 0.95, 0, { turn: -0.5, smile: 0.6, look: [-0.4, 0] }); }
  else { const u = t - T.donnert; for (let k = 0; k < 6; k++) player(t, k, -900 + k * 260 + u * 700, 180 + (k % 3) * 60, 0.95, k % 2, { run: 1.3, turn: 1, brow: 0.6 }); ich(t, -1100 + u * 700, 240, 1.0, { pose: (c) => runPose(c, t, 1.3), turn: 1, brow: 0.5, noGloves: 1 });
    if (t > T.platz - 0.2) comic("RUNTER VOM PLATZ!", u * 300 - 200, -1250, 96, -0.05, pop(t, T.platz - 0.2), "#ff4a4a"); }
  rain(t, go ? 1 : 0.4); if (go) WHITE = flash(t, T.donnert, 0.35, 0.6); });
// --- Trainer: Elfer gehalten ---
S(T.x2, T.s16, (t, lt) => { head(t, [[T.x2, 0, -240, 1.15], [T.s16, 0, -260, 1.25]]); pitchSide(t, 0.3); trainer(t, 0, 220, 1.1, { thumb: 1, smile: 1, teeth: 1, brow: 0.2, turn: -0.15, look: [-0.1, 0] }); });
// --- Outro ---
S(T.s16, T.ende + 1, (t, lt) => { head(t, [[T.s16, -350, -250, 0.72], [T.ende, -350, -300, 0.62]]); pitchSide(t, 0.0, { cheer: 1 });
  ctx.save(); ctx.globalAlpha = 0.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-200, 200, 1900 - k * 45, Math.PI, 2 * Math.PI); ctx.lineWidth = 45; ctx.strokeStyle = ["#ff5a4a", "#ffa63a", "#ffe14a", "#3ec97a", "#3a8aff", "#8a5aff"][k]; ctx.stroke(); } ctx.restore();
  goalSide(-760, 220, 1); ich(t, -480, 220, 1.0, { turn: 0.3, smile: 0.9, look: [0.3, 0], pose: (c) => { c.armL = { a: -2.6, b: -0.2, h: "open" }; c.armR = { a: 2.6, b: 0.2, h: "open" }; } }); ball(-480, -640, 44, 0); });

// ===== Rendern =====
let ready = false, pending = 0;
function renderAt(t) {
  TNOW = t; BOIL = Math.floor(t * 12); SID = 0; BLACK = 0; WHITE = 0; DARK = 0; SHAKE = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#2a2d33"; ctx.fillRect(0, 0, W, H);
  const sh = SHOTS.find((s) => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - sh.a;
  ctx.save(); sh.fn(t, lt, sh.b - sh.a); ctx.restore();
  screen();
  const g = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(10,10,14,0)"); g.addColorStop(1, "rgba(10,10,14,0.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (DARK > 0) { ctx.fillStyle = `rgba(0,0,0,${DARK})`; ctx.fillRect(0, 0, W, H); }
  if (WHITE > 0) { ctx.fillStyle = "#fff"; ctx.globalAlpha = Math.min(1, WHITE); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (BLACK > 0) { ctx.fillStyle = `rgba(0,0,0,${BLACK})`; ctx.fillRect(0, 0, W, H); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.fillStyle = "#000"; main.fillRect(0, 0, W, H);
  const dx = SHAKE * noise(t * 23, 31) * 26, dy = SHAKE * noise(t * 23, 37) * 26; main.drawImage(buf, dx - 30 * Math.min(1, SHAKE), dy - 30 * Math.min(1, SHAKE), W + 60 * Math.min(1, SHAKE), H + 60 * Math.min(1, SHAKE));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); hud(t); main.drawImage(buf, 0, 0);
  const cut = lt < 0.1 ? 1 - lt / 0.1 : 0;
  if (cut > 0) { main.globalAlpha = 0.35 * cut; main.fillStyle = "#fff"; main.fillRect(0, 0, W, H); main.globalAlpha = 1; }
}
window.renderAt = renderAt;
window.addEventListener("hf-seek", (e) => { pending = e.detail.time; if (ready) renderAt(e.detail.time); });
export const ready$ = (async () => { await document.fonts.load("40px PatrickHand"); await document.fonts.load("900 40px Nunito"); await document.fonts.load('40px "Noto Color Emoji"'); await document.fonts.ready; ready = true; renderAt(pending); })();
