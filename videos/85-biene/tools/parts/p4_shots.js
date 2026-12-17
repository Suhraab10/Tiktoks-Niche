// ===== Shots Video 78: Warum antwortet Lukas nie? =====
const SHOTS = [];
const S = (a, b, fn) => SHOTS.push({ a, b, fn });
let BLACK = 0, WHITE = 0, DARK = 0, SHAKE = 0, WOB = 0, HUE = 0, TUN = 0, GRAY = 0;
function head(t, K) { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; const u = B[0] > A[0] ? eio(clamp((t - A[0]) / (B[0] - A[0]))) : 0; view(lerp(A[1], B[1], u), lerp(A[2], B[2], u), lerp(A[3], B[3], u)); }
const flash = (t, t0, d = 0.5, a = 1) => (t >= t0 ? a * (1 - clamp((t - t0) / d)) : 0);
// --- s0 Hook: Biene landet auf dem Arm (Ego) ---
S(0, T.s1, (t) => { WHITE = flash(t, 0, 0.2, 0.5); picnic(t); egoBareArm(t); const u = ramp(t, 0.3, T.arm + 0.2);
  bee(lerp(1100, 560, u) + 40 * Math.sin(t * 7) * (1 - u), lerp(300, 1250, u) + 50 * Math.sin(t * 5) * (1 - u), 1.1, t, { rot: (1 - u) * 0.3, still: u >= 1 });
  comic("🐝 PICKNICK IM PARK", 540, 1600, 70, -0.04, pop(t, 0.3), "#ffffff"); if (t > T.arm) comic("AUF DEINEM ARM 😨", 540, 1730, 66, 0.04, pop(t, T.arm), "#ff5a5a"); });
// --- s1: nicht bewegen ... und zu ---
S(T.s1, T.s2, (t) => { const Z = T.zu, hit = t > Z; picnic(t); egoBareArm(t, hit ? ramp(t, Z, Z + 1.2) * 0.6 : 0); bee(560, 1250, 1.1, t, { still: !hit, rot: hit ? -0.4 : 0 });
  screen(); WHITE = flash(t, Z, 0.15, 0.7); SHAKE = flash(t, Z, 0.4, 0.8); comic("NICHT BEWEGEN 🥶", 540, 360, 74, -0.04, pop(t, T.bewegen), "#ffffff"); if (hit) pow(820, 900, 1.0, pop(t, Z), "AUA!"); });
// --- s2: was passiert im Körper? ---
S(T.s2, T.s3, (t) => { picnic(t); egoBareArm(t, 0.7); ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = "#1a1030"; ctx.fillRect(0, 0, W, H); ctx.restore(); egoBareArm(t, 0.7); emoji("🔍", 700, 1150, 260, pop(t, T.koerper));
  comic("WAS PASSIERT JETZT? 🤔", 540, 420, 74, -0.04, pop(t, T.s2), "#ffe14a"); });
// --- s3: Widerhaken wie Harpune ---
S(T.s3, T.s4, (t) => { softBg(t, "#e8f0ff", "#c0d4f0"); stinger(540, 900, 2.4, 0); if (t > T.widerhaken) { ctx.save(); ctx.globalAlpha = pop(t, T.widerhaken); ell(620, 720, 120, 120, "rgba(0,0,0,0)", { lw: 10, stroke: "#e8303a" }); ctx.restore(); }
  comic("WIDERHAKEN 🪝", 540, 300, 76, -0.04, pop(t, T.widerhaken), "#2a2228"); if (t > T.harpune) comic("WIE EINE HARPUNE", 540, 1640, 72, 0.04, pop(t, T.harpune), "#e8303a"); });
// --- s4: bleibt stecken, Biene reißt sich los ---
S(T.s4, T.s5, (t) => { softBg(t, "#e8f0ff", "#c0d4f0"); skin(1000); const R = T.reisst, u = ramp(t, R, R + 3); stinger(540, 960, 1.6, 0);
  if (t < R) bee(540, 640, 1.5, t, { rot: Math.PI / 2, flip: 0 }); else bee(540 + 300 * u, 640 - 700 * u, 1.5, t, { rot: Math.PI / 2 - u, noButt: 1 });
  comic("BLEIBT STECKEN 📌", 540, 300, 72, -0.04, pop(t, T.stecken), "#2a2228"); if (t > R) comic("HINTERLEIB AB 😱", 540, 1700, 70, 0.04, pop(t, R), "#e8303a"); });
// --- s5: Biene stirbt ---
S(T.s5, T.s6, (t) => { softBg(t, "#e0e0e8", "#b0b0c0"); bee(540, 950, 2.2, t, { rot: Math.PI, dead: 1, noButt: 1, still: 1 }); ell(540, 700, 110, 26, "rgba(0,0,0,0)", { lw: 10, stroke: "#ffe14a" });
  comic("FÜR DIE BIENE: ENDE 😵", 540, 360, 70, -0.04, pop(t, T.s5), "#2a2228"); if (t > T.stirbt) emoji("🪦", 540, 1450, 200, pop(t, T.stirbt)); });
// --- s6: Teaser ---
S(T.s6, T.s7, (t) => { softBg(t, "#ffe8a0", "#ffb84a"); emoji("⚠️", 540, 880, 300 * (1 + 0.05 * Math.sin(t * 8)), pop(t, T.s6)); comic("WANN WIRD'S GEFÄHRLICH?", 540, 360, 66, -0.04, pop(t, T.gefaehrlich), "#2a2228"); comic("AM ENDE 👀", 540, 1500, 70, 0.04, pop(t, T.gefaehrlich + 0.4), "#ffffff"); });
// --- s7: Giftblase pumpt ---
S(T.s7, T.s8, (t) => { softBg(t, "#f0ffe0", "#c8f0a8"); skin(1050); stinger(540, 1000, 1.8, 0, { sac: t > T.giftblase ? t : 0 }); if (t > T.pumpt) for (let k = 0; k < 6; k++) { const a = ((t - T.pumpt) * 0.8 + k / 6) % 1; ell(540 + (hash(k, 3) - 0.5) * 60, 1080 + a * 600, 16, 16, "#9ad84a", { lw: 3 }); }
  comic("GIFTBLASE 🟢", 540, 300, 74, -0.04, pop(t, T.giftblase), "#2a2228"); if (t > T.pumpt) comic("PUMPT WEITER", 540, 1760, 70, 0.04, pop(t, T.pumpt), "#e8303a"); });
// --- s8: schnell wegkratzen ---
S(T.s8, T.s9, (t) => { picnic(t); egoBareArm(t, 0.4); const F = T.fingernagel, u = ramp(t, F, F + 0.6); if (u < 1) stinger(560, 1230, 0.4, 0); else stinger(560 + 400 * ramp(t, F + 0.6, F + 1.2), 1230 - 500 * ramp(t, F + 0.6, F + 1.2), 0.4, t * 10);
  egoArm(1300, 300, lerp(820, 600, u), lerp(980, 1180, u), {}); comic("SCHNELL RAUS ⏱️", 540, 360, 74, -0.04, pop(t, T.schnell), "#ffffff"); if (t > F) comic("MIT DEM FINGERNAGEL 💅", 540, 1700, 64, 0.04, pop(t, F), "#ffe14a"); });
// --- s9: Melittin, Löcher in Zellen ---
S(T.s9, T.s10, (t) => { softBg(t, "#fff0f4", "#ffc8d8"); const h = ramp(t, T.loecher, T.loecher + 1); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) cellBlob(330 + i * 420, 700 + j * 330, 130, h, t);
  comic("GIFT: MELITTIN ☠️", 540, 340, 72, -0.04, pop(t, T.melittin), "#2a2228"); if (t > T.loecher) comic("LÖCHER IN DEN ZELLEN", 540, 1720, 64, 0.04, pop(t, T.loecher), "#e8303a"); });
// --- s10: Alarm, Histamin ---
S(T.s10, T.s11, (t) => { softBg(t, "#fff0e0", "#ffc0a0"); emoji("🚨", 540, 760, 260, pop(t, T.alarm), Math.sin(t * 12) * 0.1); if (t > T.histamin) for (let k = 0; k < 24; k++) { const a = ramp(t, T.histamin, T.histamin + 1.5); ell(540 + Math.cos(k) * 420 * a * hash(k, 2), 1150 + Math.sin(k * 1.7) * 300 * a, 18, 18, "#a85ae8", { lw: 4 }); }
  comic("ALARM! 🚨", 540, 340, 80, -0.04, pop(t, T.alarm), "#e8303a"); if (t > T.histamin) comic("HISTAMIN", 540, 1700, 76, 0.04, pop(t, T.histamin), "#7a2ac8"); });
// --- s11: Gefäße weit → rot, warm, dick ---
S(T.s11, T.s12, (t) => { softBg(t, "#fff0f0", "#ffd0c8"); const w = lerp(50, 130, ramp(t, T.weit, T.weit + 1)); line([[0, 820], [300, 760], [700, 880], [W, 800]], { lw: w + 14, stroke: "#1a0f10" }); line([[0, 820], [300, 760], [700, 880], [W, 800]], { lw: w, stroke: "#e8404a" });
  for (let k = 0; k < 8; k++) { const x = ((t * 200 + k * 140) % (W + 100)) - 50; ell(x, 820 + Math.sin(x / 200) * 40, 14, 10, "#ff8a8a", { lw: 0 }); }
  comic("GEFÄSSE WERDEN WEIT", 540, 340, 68, -0.04, pop(t, T.weit), "#2a2228"); if (t > T.rot) comic("ROT, WARM, DICK 🔴", 540, 1600, 72, 0.04, pop(t, T.rot), "#e8303a"); });
// --- s12: Nerven → Schmerz, Jucken ---
S(T.s12, T.s13, (t) => { softBg(t, "#fffbe0", "#ffe88a"); for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i < 12; i++) p.push([120 + i * 76, 700 + k * 260 + (i & 1 ? -40 : 40) * (t > T.nerven ? 1 + 0.3 * Math.sin(t * 20 + i) : 0.4)]); line(p, { lw: 12, stroke: "#e8a81a" }); }
  if (t > T.nerven) emoji("⚡", 540 + 300 * Math.sin(t * 3), 960, 140, pop(t, T.nerven)); comic("NERVEN GEREIZT", 540, 340, 72, -0.04, pop(t, T.nerven), "#2a2228"); if (t > T.juckt) comic("JUCKT TAGELANG 😖", 540, 1650, 72, 0.04, pop(t, T.juckt), "#e8303a"); });
// --- s13: Kühlen ---
S(T.s13, T.s14, (t) => { picnic(t); egoBareArm(t, lerp(0.7, 0.2, ramp(t, T.kaelte, T.kaelte + 2))); emoji("🧊", 600, 1160, 180, pop(t, T.kuehlen)); comic("KÜHLEN HILFT ❄️", 540, 360, 74, -0.04, pop(t, T.kuehlen), "#ffffff"); if (t > T.kaelte) comic("SCHWELLUNG GEHT ZURÜCK", 540, 1700, 62, 0.04, pop(t, T.kaelte), "#ffe14a"); });
// --- s14: Immunsystem dreht durch ---
S(T.s14, T.s15, (t) => { softBg(t, "#f0e0ff", "#c8a0f0"); spiral(540, 900, 380, t, "#ffffff"); emoji("🛡️", 540, 900, 220, 1, Math.sin(t * 9) * 0.25); comic("BEI MANCHEN…", 540, 340, 74, -0.04, pop(t, T.s14), "#2a2228"); if (t > T.durch) comic("DREHT DURCH 🤯", 540, 1600, 76, 0.04, pop(t, T.durch), "#e8303a"); });
// --- s15: ganzer Körper schwillt an ---
S(T.s15, T.s16, (t) => { softBg(t, "#ffe8e8", "#ffb8b8"); view(0, -560, 1.0); kid(t, 0, 0, 1, { turn: 0, smile: -0.8, open: 1.3, sweat: 1, blush: 1 }); screen(); const g = ramp(t, T.koerper15, T.hals);
  ctx.save(); ctx.globalAlpha = 0.55 * g; for (let k = 0; k < 14; k++) ell(380 + 320 * hash(k, 1), 700 + 900 * hash(k, 2), 30 + 20 * hash(k, 3), 24, "#ff4a4a", { lw: 0 }); ctx.restore();
  comic("GANZER KÖRPER 😰", 540, 340, 74, -0.04, pop(t, T.koerper15), "#2a2228"); if (t > T.hals) comic("SOGAR DER HALS", 540, 1760, 70, 0.04, pop(t, T.hals), "#e8303a"); });
// --- s16: Notruf ---
S(T.s16, T.s17, (t) => { softBg(t, "#ffe0e0", "#ff9a9a"); egoPhone(t, () => { text("112", 0, -120, 200, { font: "Nunito", weight: 900, fill: "#2a2228" }); if (t > T.notruf) ell(0, 220, 110, 110, "#3ac06a", { lw: 6 }); if (t > T.notruf) text("📞", 0, 224, 100, { font: "Noto Color Emoji" }); }, { y: 1000, s: 1.1 });
  comic("ALLERGISCHER SCHOCK 🚑", 540, 220, 64, -0.04, pop(t, T.schock), "#e8303a"); });
// --- s17: Adrenalin-Pen ---
S(T.s17, T.s18, (t) => { softBg(t, "#e0f4ff", "#a8d8f8"); const u = ramp(t, T.stoppt - 0.4, T.stoppt); ctx.save(); ctx.translate(540, lerp(700, 860, u)); ctx.rotate(0.2); rrect(-70, -380, 140, 560, 50, "#ffb02a", { lw: 7 }); rrect(-70, 120, 140, 80, 30, "#3a8ae8", { lw: 7 }); text("ADRENALIN", 0, -120, 34, { font: "Nunito", weight: 900, fill: "#2a2228", rot: Math.PI / 2 }); ctx.restore();
  rrect(140, 1150, 800, 300, 120, "#3a5ab8", { lw: 7 }); comic("ADRENALIN-PEN 💉", 540, 300, 74, -0.04, pop(t, T.pen), "#2a2228"); if (t > T.stoppt) comic("STOPPT DIE REAKTION ✅", 540, 1640, 64, 0.04, pop(t, T.stoppt), "#1a8a3a"); });
// --- s18: Wespen ---
S(T.s18, T.s19, (t) => { softBg(t, "#fff4d0", "#ffd88a"); bee(300, 700, 1.3, t, {}); stinger(300, 1100, 0.9, 0); const st = Math.abs(Math.sin(t * 6));
  ctx.save(); ctx.filter = "hue-rotate(-20deg) saturate(1.6)"; bee(780, 700 + 40 * st, 1.3, t, { flip: 1 }); ctx.restore(); shape([[770, 980 + 40 * st], [790, 980 + 40 * st], [780, 1200 + 40 * st]], "#3a3036", { lw: 5 });
  text("BIENE", 300, 520, 50, { font: "Nunito", weight: 900, fill: "#2a2228" }); text("WESPE", 780, 520, 50, { font: "Nunito", weight: 900, fill: "#2a2228" });
  comic("WESPEN: KEINE HAKEN", 540, 300, 70, -0.04, pop(t, T.wespen), "#2a2228"); if (t > T.wieder) comic("IMMER WIEDER 😬", 540, 1600, 74, 0.04, pop(t, T.wieder), "#e8303a"); });
// --- s19: Outro ---
S(T.s19, T.ende + 1, (t) => { picnic(t); view(0, -560, 1.0); kid(t, 0, 0, 1, { smile: 1, teeth: 1, turn: 0, look: [0, 0.1], pose: (c) => { c.armR = { a: 2.6 + 0.3 * Math.sin(t * 10), b: 0.3, h: "open" }; } }); screen(); bee(800 + 60 * Math.sin(t * 2), 500 + 40 * Math.sin(t * 3), 0.8, t, {}); });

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
